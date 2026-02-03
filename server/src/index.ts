import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { requestIdMiddleware, requestLogger, errorHandler } from './middleware/index.js';
import { ok } from './lib/response.js';
import { logger } from './lib/logger.js';
import requestsRouter from './routes/requests.js';

const app = new Hono();

// Global Middleware
app.use('*', cors());
app.use('*', requestIdMiddleware);
app.use('*', requestLogger);
app.use('*', errorHandler);

// Health check
app.get('/', (c) => ok(c, { status: 'ok', service: 'clawproxy-server' }));
app.get('/health', (c) => ok(c, { status: 'healthy' }));

// Routes
app.route('/requests', requestsRouter);

// Start server
const port = Number(process.env.PORT) || 3001;
logger.info(`🦞 ClawProxy Server running on http://localhost:${port}`);

serve({
  fetch: app.fetch,
  port,
});
