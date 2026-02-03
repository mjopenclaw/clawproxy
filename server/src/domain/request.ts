// Domain Entity - Request
// 외부 의존성 없는 순수 비즈니스 모델

export type RequestType = 'approval' | 'choice' | 'text';
export type RequestStatus = 'open' | 'closed' | 'expired';

export interface OracleRequest {
  id: string;
  type: RequestType;
  content: string;
  options: string[] | null;
  requiredResponses: number;
  deadline: Date | null;
  status: RequestStatus;
  finalAnswer: string | null;
  createdAt: Date;
}

export interface NewOracleRequest {
  id: string;
  type: RequestType;
  content: string;
  options: string[] | null;
  requiredResponses: number;
  deadline: Date | null;
  status: RequestStatus;
  createdAt: Date;
}

// 도메인 로직
export function isRequestOpen(request: OracleRequest): boolean {
  return request.status === 'open';
}

export function isRequestExpired(request: OracleRequest): boolean {
  if (!request.deadline) return false;
  return new Date() > request.deadline;
}

export function validateAnswer(request: OracleRequest, answer: string): { valid: boolean; error?: string } {
  if (request.type === 'approval') {
    const normalizedAnswer = answer.toLowerCase();
    if (!['yes', 'no'].includes(normalizedAnswer)) {
      return { valid: false, error: "approval type requires 'yes' or 'no' answer" };
    }
    return { valid: true };
  }

  if (request.type === 'choice') {
    const options = request.options as string[];
    if (!options?.includes(answer)) {
      return { valid: false, error: `answer must be one of: ${options.join(', ')}` };
    }
    return { valid: true };
  }

  // text type - any answer is valid
  return { valid: true };
}

// 67% 합의 로직
export function checkConsensus(answers: string[]): string | null {
  if (answers.length === 0) return null;

  const counts: Record<string, number> = {};
  for (const answer of answers) {
    counts[answer] = (counts[answer] || 0) + 1;
  }

  const threshold = answers.length * 0.67;
  for (const [answer, count] of Object.entries(counts)) {
    if (count >= threshold) {
      return answer;
    }
  }

  return null;
}
