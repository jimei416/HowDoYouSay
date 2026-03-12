import { serve } from "@hono/node-server";
import "dotenv/config";
import { Hono } from "hono";
import {
  getHotTerms,
  recordHotTermEvent,
  type HotTermEventType,
} from "./lib/hot-terms-service.js";
import { prisma } from "./lib/prisma.js";
import { queryPronunciations } from "./lib/pronunciation-repository.js";
import { ensureRedisConnected, redis } from "./lib/redis.js";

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
  const query = c.req.query("q") ?? "";
  const results = await queryPronunciations(query);

  return c.json({
    query,
    total: results.length,
    data: results,
  });
});

app.get("/api/hot-terms", async (c) => {
  const limitQuery = c.req.query("limit");
  const limit = limitQuery ? Number(limitQuery) : 10;
  const results = await getHotTerms(limit);

  return c.json({
    total: results.length,
    data: results,
  });
});

app.post("/api/hot-terms/event", async (c) => {
  let body: {
    term?: unknown;
    eventType?: unknown;
  };

  try {
    body = await c.req.json<{
      term?: unknown;
      eventType?: unknown;
    }>();
  } catch {
    return c.json({ message: "invalid json payload" }, 400);
  }

  const term = typeof body.term === "string" ? body.term : "";
  const eventType = body.eventType;

  const validEventTypes: HotTermEventType[] = [
    "search",
    "click",
    "expose",
    "play",
  ];

  if (!term.trim()) {
    return c.json({ message: "term is required" }, 400);
  }

  if (
    typeof eventType !== "string" ||
    !validEventTypes.includes(eventType as HotTermEventType)
  ) {
    return c.json(
      {
        message: "eventType must be one of: search, click, expose, play",
      },
      400,
    );
  }

  await recordHotTermEvent(term, eventType as HotTermEventType);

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
