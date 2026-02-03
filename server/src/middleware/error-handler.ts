import type { Context, Next } from 'hono';
import { AppError } from '../lib/errors.js';
import { error } from '../lib/response.js';
import { logger } from '../lib/logger.js';

export async function errorHandler(c: Context, next: Next) {
  try {
    await next();
  } catch (err) {
    const requestId = c.get('requestId');

    // AppError (의도된 에러)
    if (err instanceof AppError) {
      logger.warn({ requestId, error: err.code, message: err.message });
      return error(c, err.code, err.message, err.statusCode, err.details);
    }

    // 예상치 못한 에러
    logger.error({ requestId, error: err });
    return error(c, 'INTERNAL_ERROR', 'Internal server error', 500);
  }
}
