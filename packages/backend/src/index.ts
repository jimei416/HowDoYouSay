import { serve } from "@hono/node-server";
import "dotenv/config";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { generatePronunciationWithAI } from "./lib/ai-pronunciation-service.js";
import { getHotTerms, recordHotTermEvent } from "./lib/hot-terms-service.js";
import { prisma } from "./lib/prisma.js";
import {
  findPronunciationByExactTerm,
  queryPronunciations,
  savePronunciation,
} from "./lib/pronunciation-repository.js";
import { ensureRedisConnected, redis } from "./lib/redis.js";
import {
  formatZodIssueDetails,
  formatZodIssues,
  hotTermEventBodySchema,
  hotTermsQuerySchema,
  pronunciationGenerationQuerySchema,
  pronunciationsQuerySchema,
} from "./lib/request-schemas.js";

const app = new Hono();

app.use(
  "*",
  cors({
    origin: "*",
    allowMethods: ["GET", "POST", "OPTIONS"],
    allowHeaders: ["Content-Type"],
  }),
);

function jsonError(
  code: number,
  message: string,
  details?: unknown,
): { code: number; message: string; details?: unknown } {
  return details === undefined ? { code, message } : { code, message, details };
}

const ERROR_CODES = {
  SERVICE_UNAVAILABLE: 503001,
  INVALID_JSON: 400001,
  VALIDATION_ERROR: 400002,
} as const;

app.get("/", (c) => {
  return c.json({
    service: "how-do-you-say-api",
    status: "ok",
    endpoints: [
      "GET /api/pronunciations",
      "GET /api/hot-terms",
      "POST /api/hot-terms/event",
      "GET /healthz",
      "GET /readyz",
    ],
  });
});

app.get("/healthz", (c) => {
  return c.json({ status: "ok" });
});

app.get("/readyz", async (c) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    await ensureRedisConnected();
    const redisPing = await redis.ping();

    return c.json({
      status: "ok",
      db: "ok",
      redis: redisPing,
    });
  } catch (error) {
    return c.json(
      jsonError(
        ERROR_CODES.SERVICE_UNAVAILABLE,
        "服务就绪检查失败",
        error instanceof Error ? { cause: error.message } : undefined,
      ),
      503,
    );
  }
});

app.get("/api/pronunciations", async (c) => {
  const parsedQuery = pronunciationsQuerySchema.safeParse({
    q: c.req.query("q"),
  });

  if (!parsedQuery.success) {
    return c.json(
      jsonError(
        ERROR_CODES.VALIDATION_ERROR,
        formatZodIssues(parsedQuery.error.issues),
        {
          issues: formatZodIssueDetails(parsedQuery.error.issues),
        },
      ),
      400,
    );
  }

  const query = parsedQuery.data.q;
  const results = await queryPronunciations(query);

  return c.json({
    query,
    total: results.length,
    data: results,
  });
});

app.get("/api/pronunciations/stream", async (c) => {
  const parsedQuery = pronunciationGenerationQuerySchema.safeParse({
    q: c.req.query("q"),
  });

  if (!parsedQuery.success) {
    return c.json(
      jsonError(
        ERROR_CODES.VALIDATION_ERROR,
        formatZodIssues(parsedQuery.error.issues),
        {
          issues: formatZodIssueDetails(parsedQuery.error.issues),
        },
      ),
      400,
    );
  }

  const query = parsedQuery.data.q;
  const existingEntry = await findPronunciationByExactTerm(query);
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: string, payload: unknown) => {
        controller.enqueue(
          encoder.encode(`event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`),
        );
      };

      try {
        if (existingEntry) {
          send("result", { entry: existingEntry, source: "db" });
          return;
        }

        send("status", { step: "generating", query });

        let accumulatedText = "";
        const generatedEntry = await generatePronunciationWithAI(query, {
          onDelta(delta) {
            accumulatedText += delta;
            send("partial", { text: accumulatedText });
          },
        });

        send("status", { step: "saving", query });

        const savedEntry = await savePronunciation(generatedEntry);
        send("result", { entry: savedEntry, source: "ai" });
        send("saved", { term: savedEntry.term });
      } catch (error) {
        send("error", {
          message: error instanceof Error ? error.message : "AI 生成词条失败",
        });
      } finally {
        controller.close();
      }
    },
  });

  return c.newResponse(stream, 200, {
    "Content-Type": "text/event-stream; charset=utf-8",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
  });
});

app.get("/api/hot-terms", async (c) => {
  const parsedQuery = hotTermsQuerySchema.safeParse({
    limit: c.req.query("limit"),
  });

  if (!parsedQuery.success) {
    return c.json(
      jsonError(
        ERROR_CODES.VALIDATION_ERROR,
        formatZodIssues(parsedQuery.error.issues),
        {
          issues: formatZodIssueDetails(parsedQuery.error.issues),
        },
      ),
      400,
    );
  }

  const { limit } = parsedQuery.data;
  const results = await getHotTerms(limit);

  return c.json({
    total: results.length,
    data: results,
  });
});

app.post("/api/hot-terms/event", async (c) => {
  let body: unknown;

  try {
    body = await c.req.json();
  } catch {
    return c.json(
      jsonError(ERROR_CODES.INVALID_JSON, "请求体 JSON 格式无效"),
      400,
    );
  }

  const parsedBody = hotTermEventBodySchema.safeParse(body);
  if (!parsedBody.success) {
    return c.json(
      jsonError(
        ERROR_CODES.VALIDATION_ERROR,
        formatZodIssues(parsedBody.error.issues),
        {
          issues: formatZodIssueDetails(parsedBody.error.issues),
        },
      ),
      400,
    );
  }

  await recordHotTermEvent(parsedBody.data.term, parsedBody.data.eventType);

  return c.json({
    ok: true,
  });
});

serve(
  {
    fetch: app.fetch,
    port: 3000,
  },
  (info) => {
    console.log(`Server is running on http://localhost:${info.port}`);
  },
);
