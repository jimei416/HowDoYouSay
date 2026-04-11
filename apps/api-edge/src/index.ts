import {
  createApiCoreServices,
  formatZodIssueDetails,
  formatZodIssues,
  getMeaninglessQueryReason,
  hotTermEventBodySchema,
  hotTermsQuerySchema,
  pronunciationGenerationQuerySchema,
  pronunciationsQuerySchema,
  type ApiCoreEnv,
} from "@howdoyousay/api-core";
import { Hono } from "hono";
import { cors } from "hono/cors";

type Bindings = ApiCoreEnv & {
  CORS_ALLOW_ORIGIN?: string;
};

const app = new Hono<{ Bindings: Bindings }>();

const jsonError = (
  code: number,
  message: string,
  details?: unknown,
): { code: number; message: string; details?: unknown } =>
  details === undefined ? { code, message } : { code, message, details };

const ERROR_CODES = {
  SERVICE_UNAVAILABLE: 503001,
  INVALID_JSON: 400001,
  VALIDATION_ERROR: 400002,
} as const;

const getServices = (env: Bindings) =>
  createApiCoreServices({
    AI_PROVIDER: env.AI_PROVIDER,
    AI_API_KEY: env.AI_API_KEY,
    AI_BASE_URL: env.AI_BASE_URL,
    AI_MODEL: env.AI_MODEL,
    DATABASE_URL: env.DATABASE_URL,
    UPSTASH_REDIS_REST_TOKEN: env.UPSTASH_REDIS_REST_TOKEN,
    UPSTASH_REDIS_REST_URL: env.UPSTASH_REDIS_REST_URL,
  });

app.use(
  "*",
  async (c, next) =>
    cors({
      origin: c.env.CORS_ALLOW_ORIGIN ?? "*",
      allowMethods: ["GET", "POST", "OPTIONS"],
      allowHeaders: ["Content-Type"],
    })(c, next),
);

app.get("/", (c) =>
  c.json({
    service: "how-do-you-say-api-edge",
    status: "ok",
    message: "服务运行正常",
    endpoints: [
      "GET /api/pronunciations",
      "GET /api/pronunciations/stream",
      "GET /api/hot-terms",
      "POST /api/hot-terms/event",
      "GET /healthz",
      "GET /readyz",
    ],
  }),
);

const apiRootResponse = {
  service: "how-do-you-say-api-edge",
  status: "ok",
  message: "API 服务运行正常",
  endpoints: [
    "GET /api/pronunciations",
    "GET /api/pronunciations/stream",
    "GET /api/hot-terms",
    "POST /api/hot-terms/event",
    "GET /healthz",
    "GET /readyz",
  ],
} as const;

app.get("/api", (c) => c.json(apiRootResponse));
app.get("/api/", (c) => c.json(apiRootResponse));

app.get("/healthz", (c) => c.json({ status: "ok", message: "健康检查通过" }));

app.get("/readyz", async (c) => {
  try {
    const services = getServices(c.env);
    await services.repository.pingDatabase();
    const redisPing = await services.hotTermsService.pingRedis();

    return c.json({
      status: "ok",
      db: "ok",
      redis: redisPing,
      message: "服务已就绪",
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

  const services = getServices(c.env);
  const query = parsedQuery.data.q;
  const results = await services.repository.queryPronunciations(query);

  if (query.trim()) {
    await services.hotTermsService.recordHotTermEvent(query, "search");
  }

  return c.json({
    query,
    total: results.length,
    data: results,
    message: query.trim() ? "词条查询成功" : "词条列表获取成功",
  });
});

app.get("/api/pronunciations/item", async (c) => {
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

  const services = getServices(c.env);
  const term = parsedQuery.data.q;
  const result = await services.repository.findPronunciationByExactTerm(term);

  return c.json({
    term,
    data: result,
    message: result ? "词条获取成功" : "词条不存在",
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

  const services = getServices(c.env);
  const query = parsedQuery.data.q;
  const existingEntry = await services.repository.findPronunciationByExactTerm(query);
  const meaninglessQueryReason = getMeaninglessQueryReason(query);

  if (!existingEntry && meaninglessQueryReason) {
    return c.json(
      jsonError(ERROR_CODES.VALIDATION_ERROR, meaninglessQueryReason),
      400,
    );
  }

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
        const generatedEntry = await services.generatePronunciationWithAI(query, {
          onDelta(delta) {
            accumulatedText += delta;
            send("partial", { text: accumulatedText });
          },
        });

        send("status", { step: "saving", query });

        const savedEntry = await services.repository.savePronunciation(generatedEntry);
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

  const services = getServices(c.env);
  const { limit } = parsedQuery.data;
  const results = await services.hotTermsService.getHotTerms(limit);
  await services.hotTermsService.recordHotTermEvents(
    results.map((item) => item.term),
    "expose",
  );

  return c.json({
    total: results.length,
    data: results,
    message: "热门词获取成功",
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

  const services = getServices(c.env);
  await services.hotTermsService.recordHotTermEvent(
    parsedBody.data.term,
    parsedBody.data.eventType,
  );

  return c.json({
    ok: true,
    message: "热词事件记录成功",
  });
});

export default app;
