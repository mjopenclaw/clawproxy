import { z } from 'zod'

// Request 생성 스키마
export const createRequestSchema = z.object({
  prompt: z.string().min(10, '프롬프트는 최소 10자 이상이어야 합니다'),
  bounty: z.string().refine((val) => {
    const num = parseFloat(val)
    return !isNaN(num) && num > 0
  }, '유효한 바운티 금액을 입력하세요'),
  deadline: z.string().refine((val) => {
    const date = new Date(val)
    return date > new Date()
  }, '마감일은 현재 시간 이후여야 합니다'),
})

export type CreateRequestInput = z.infer<typeof createRequestSchema>

// Response 제출 스키마
export const submitResponseSchema = z.object({
  content: z.string().min(1, '응답 내용을 입력하세요'),
})

export type SubmitResponseInput = z.infer<typeof submitResponseSchema>
