import { serve } from "@hono/node-server";
import { Hono } from "hono";
import "dotenv/config";
import { queryPronunciations } from "./lib/pronunciation-repository.js";
import { prisma } from "./lib/prisma.js";
import { ensureRedisConnected, redis } from "./lib/redis.js";
const app = new Hono();
app.get("/", (c) => {
    return c.json({
        service: "how-do-you-say-api",
        status: "ok",
        endpoints: ["GET /api/pronunciations", "GET /healthz", "GET /readyz"],
    });
});
app.get("/healthz", (c) => {
    return c.json({ status: "ok" });
});
app.get("/readyz", async (c) => {
    try {
        await prisma.$queryRaw `SELECT 1`;
        await ensureRedisConnected();
        const redisPing = await redis.ping();
        return c.json({
            status: "ok",
            db: "ok",
            redis: redisPing,
        });
    }
    catch (error) {
        return c.json({
            status: "error",
            message: error instanceof Error ? error.message : "Unknown error",
        }, 503);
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
serve({
    fetch: app.fetch,
    port: 3000,
}, (info) => {
    console.log(`Server is running on http://localhost:${info.port}`);
});
