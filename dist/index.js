import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { pronunciationEntries, searchPronunciations, } from "./data/pronunciations.js";
const app = new Hono();
app.get("/", (c) => {
    return c.json({
        service: "how-do-you-say-api",
        status: "ok",
        endpoints: ["GET /api/pronunciations", "GET /healthz"],
    });
});
app.get("/healthz", (c) => {
    return c.json({ status: "ok" });
});
app.get("/api/pronunciations", (c) => {
    const query = c.req.query("q") ?? "";
    const results = query ? searchPronunciations(query) : pronunciationEntries;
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
