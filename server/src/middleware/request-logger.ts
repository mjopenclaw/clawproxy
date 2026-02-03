import type { Context, Next } from 'hono';
import { logger } from '../lib/logger.js';

export async function requestLogger(c: Context, next: Next) {
  const start = Date.now();
  const requestId = c.get('requestId');

  logger.info({
    requestId,
    type: 'request',
    method: c.req.method,
    path: c.req.path,
  });

  await next();

  const duration = Date.now() - start;
  const status = c.res.status;

  const logFn = status >= 500 ? logger.error.bind(logger) : status >= 400 ? logger.warn.bind(logger) : logger.info.bind(logger);

  logFn({
    requestId,
    type: 'response',
    method: c.req.method,
    path: c.req.path,
    status,
    duration: `${duration}ms`,
  });
}
