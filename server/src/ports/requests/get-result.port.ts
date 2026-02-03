// Port Interface - Get Request Result (for polling)
import type { RequestStatus } from '../../domain/request.js';

export interface GetResultPort {
  execute(input: GetResultInput): Promise<GetResultOutput>;
}

export interface GetResultInput {
  id: string;
}

export interface GetResultOutput {
  id: string;
  status: RequestStatus;
  finalAnswer: string | null;
  responseCount: number;
  requiredResponses: number;
}
