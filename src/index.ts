import { serve } from "@hono/node-server";
import "dotenv/config";
import { Hono } from "hono";
import { getHotTerms, recordHotTermEvent } from "./lib/hot-terms-service.js";
import { prisma } from "./lib/prisma.js";
import { queryPronunciations } from "./lib/pronunciation-repository.js";
import { ensureRedisConnected, redis } from "./lib/redis.js";
import {
  formatZodIssues,
  hotTermEventBodySchema,
  hotTermsQuerySchema,
  pronunciationsQuerySchema,
} from "./lib/request-schemas.js";

const app = new Hono();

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
      {
        status: "error",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      503,
    );
  }
});

app.get("/api/pronunciations", async (c) => {
  const parsedQuery = pronunciationsQuerySchema.safeParse({
    q: c.req.query("q"),
  });

  if (!parsedQuery.success) {
    return c.json({ message: formatZodIssues(parsedQuery.error.issues) }, 400);
  }

  const query = parsedQuery.data.q;
  const results = await queryPronunciations(query);

  return c.json({
    query,
    total: results.length,
    data: results,
  });
});

app.get("/api/hot-terms", async (c) => {
  const parsedQuery = hotTermsQuerySchema.safeParse({
    limit: c.req.query("limit"),
  });

  if (!parsedQuery.success) {
    return c.json({ message: formatZodIssues(parsedQuery.error.issues) }, 400);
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
    return c.json({ message: "invalid json payload" }, 400);
  }

  const parsedBody = hotTermEventBodySchema.safeParse(body);
  if (!parsedBody.success) {
    return c.json({ message: formatZodIssues(parsedBody.error.issues) }, 400);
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
