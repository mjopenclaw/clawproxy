// Port Interface - Get Oracle Request
import type { OracleRequest } from '../../domain/request.js';
import type { OracleResponse } from '../../domain/response.js';

export interface GetRequestPort {
  execute(input: GetRequestInput): Promise<GetRequestOutput>;
}

export interface GetRequestInput {
  id: string;
}

export interface GetRequestOutput extends OracleRequest {
  responses: OracleResponse[];
}
