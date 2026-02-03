import type { Context } from 'hono';

// Response 타입 정의
export interface ApiResponse<T> {
  success: true;
  data: T;
  meta?: {
    requestId?: string;
    timestamp: string;
  };
}

export interface PaginatedResponse<T> {
  success: true;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  meta?: {
    requestId?: string;
    timestamp: string;
  };
}

export interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
  meta?: {
    requestId?: string;
    timestamp: string;
  };
}

// Response 헬퍼 함수들
export function ok<T>(c: Context, data: T, status: 200 | 201 = 200): Response {
  const response: ApiResponse<T> = {
    success: true,
    data,
    meta: {
      requestId: c.get('requestId'),
      timestamp: new Date().toISOString(),
    },
  };
  return c.json(response, status);
}

export function created<T>(c: Context, data: T): Response {
  return ok(c, data, 201);
}

export function paginated<T>(
  c: Context,
  data: T[],
  { page, limit, total }: { page: number; limit: number; total: number }
): Response {
  const totalPages = Math.ceil(total / limit);
  const response: PaginatedResponse<T> = {
    success: true,
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
    meta: {
      requestId: c.get('requestId'),
      timestamp: new Date().toISOString(),
    },
  };
  return c.json(response);
}

export function error(
  c: Context,
  code: string,
  message: string,
  status: number = 400,
  details?: Record<string, unknown>
): Response {
  const response: ErrorResponse = {
    success: false,
    error: { code, message, details },
    meta: {
      requestId: c.get('requestId'),
      timestamp: new Date().toISOString(),
    },
  };
  return c.json(response, status as Parameters<typeof c.json>[1]);
}
