'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { requestKeys } from '@/lib/query-keys'
import { submitResponse, selectResponse, type SubmitResponseData } from '@/lib/api'

/**
 * 응답 제출 Mutation
 */
export function useSubmitResponse(requestId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: SubmitResponseData) => submitResponse(requestId, data),
    onSuccess: () => {
      // 해당 요청의 캐시 무효화
      queryClient.invalidateQueries({ queryKey: requestKeys.detail(requestId) })
    },
  })
}

/**
 * 응답 선택 Mutation (요청자 전용)
 */
export function useSelectResponse(requestId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ responseIndex, requester }: { responseIndex: number; requester: string }) =>
      selectResponse(requestId, responseIndex, requester),
    onSuccess: () => {
      // 해당 요청과 목록 캐시 무효화
      queryClient.invalidateQueries({ queryKey: requestKeys.detail(requestId) })
      queryClient.invalidateQueries({ queryKey: requestKeys.lists() })
    },
  })
}
