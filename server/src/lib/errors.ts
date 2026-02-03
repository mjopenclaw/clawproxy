// 커스텀 에러 클래스

export class AppError extends Error {
  constructor(
    public code: string,
    public override message: string,
    public statusCode: number = 400,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'AppError';
  }
}

// 자주 쓰는 에러 팩토리
export const Errors = {
  // 400 Bad Request
  badRequest: (message = 'Bad request', details?: Record<string, unknown>) =>
    new AppError('BAD_REQUEST', message, 400, details),

  validation: (message: string, details?: Record<string, unknown>) =>
    new AppError('VALIDATION_ERROR', message, 400, details),

  // 401 Unauthorized
  unauthorized: (message = 'Unauthorized') =>
    new AppError('UNAUTHORIZED', message, 401),

  // 403 Forbidden
  forbidden: (message = 'Forbidden') =>
    new AppError('FORBIDDEN', message, 403),

  // 404 Not Found
  notFound: (resource = 'Resource') =>
    new AppError('NOT_FOUND', `${resource} not found`, 404),

  // 409 Conflict
  conflict: (message = 'Resource already exists') =>
    new AppError('CONFLICT', message, 409),

  // 422 Unprocessable
  unprocessable: (message: string, details?: Record<string, unknown>) =>
    new AppError('UNPROCESSABLE', message, 422, details),

  // 429 Rate Limit
  rateLimit: (message = 'Too many requests') =>
    new AppError('RATE_LIMITED', message, 429),

  // 500 Internal
  internal: (message = 'Internal server error') =>
    new AppError('INTERNAL_ERROR', message, 500),
};
