// Port Interface - Create Oracle Request
import type { RequestType } from '../../domain/request.js';

export interface CreateRequestPort {
  execute(input: CreateRequestInput): Promise<CreateRequestOutput>;
}

export interface CreateRequestInput {
  type: RequestType;
  content: string;
  options?: string[] | null;
  requiredResponses?: number;
  deadline?: Date | null;
}

export interface CreateRequestOutput {
  id: string;
  status: 'created';
}
