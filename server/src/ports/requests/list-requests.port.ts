// Port Interface - List Oracle Requests
import type { OracleRequest } from '../../domain/request.js';

export interface ListRequestsPort {
  execute(input?: ListRequestsInput): Promise<ListRequestsOutput>;
}

export interface ListRequestsInput {
  statusFilter?: 'open' | 'closed' | 'expired';
}

export type ListRequestsOutput = OracleRequest[];
