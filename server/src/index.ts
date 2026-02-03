import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import requestsRouter from "./routes/requests.js";

const app = new Hono();

// Middleware
app.use("*", logger());
app.use("*", cors());

// Health check
app.get("/", (c) => c.json({ status: "ok", service: "clawproxy-server" }));
app.get("/health", (c) => c.json({ status: "healthy" }));

// Routes
app.route("/requests", requestsRouter);

// Start server
const port = 3001;
console.log(`🦞 ClawProxy Server running on http://localhost:${port}`);

serve({
  fetch: app.fetch,
  port,
});
