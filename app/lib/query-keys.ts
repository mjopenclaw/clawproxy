// Query Key Factory 패턴
// 계층 구조: all → lists/details → 개별
// invalidation 시 상위 키로 일괄 무효화

export interface RequestFilters {
  status?: 'open' | 'resolved' | 'expired'
  page?: number
  limit?: number
}

export const requestKeys = {
  all: ['requests'] as const,
  lists: () => [...requestKeys.all, 'list'] as const,
  list: (filters?: RequestFilters) => [...requestKeys.lists(), filters] as const,
  details: () => [...requestKeys.all, 'detail'] as const,
  detail: (id: string) => [...requestKeys.details(), id] as const,
}

export const responseKeys = {
  all: ['responses'] as const,
  byRequest: (requestId: string) => [...responseKeys.all, 'request', requestId] as const,
}
