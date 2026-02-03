'use client'

import { useSuspenseQuery, useMutation, useQueryClient, useQuery } from '@tanstack/react-query'
import { requestKeys, type RequestFilters } from '@/lib/query-keys'
import { getRequests, getRequest, createRequest, type CreateRequestData, type Request } from '@/lib/api'

/**
 * 모든 요청 목록 조회 (Suspense)
 * Suspense boundary 내에서 사용
 */
export function useRequests(filters?: RequestFilters) {
  return useSuspenseQuery({
    queryKey: requestKeys.list(filters),
    queryFn: () => getRequests(),
  })
}

/**
 * 모든 요청 목록 조회 (Non-Suspense)
 * Suspense boundary 외부에서 사용할 때
 */
export function useRequestsQuery(filters?: RequestFilters) {
  return useQuery({
    queryKey: requestKeys.list(filters),
    queryFn: () => getRequests(),
  })
}

/**
 * 단일 요청 상세 조회 (Suspense)
 */
export function useRequest(id: string) {
  return useSuspenseQuery({
    queryKey: requestKeys.detail(id),
    queryFn: () => getRequest(id),
  })
}

/**
 * 단일 요청 상세 조회 (Non-Suspense)
 */
export function useRequestQuery(id: string) {
  return useQuery({
    queryKey: requestKeys.detail(id),
    queryFn: () => getRequest(id),
    enabled: !!id,
  })
}

/**
 * 요청 생성 Mutation
 */
export function useCreateRequest() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateRequestData) => createRequest(data),
    onSuccess: () => {
      // 요청 목록 캐시 무효화
      queryClient.invalidateQueries({ queryKey: requestKeys.lists() })
    },
  })
}
