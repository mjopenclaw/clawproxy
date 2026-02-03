// Repository Interface - Response
import type { OracleResponse, NewOracleResponse } from '../domain/response.js';

export interface ResponseRepository {
  findById(id: string): Promise<OracleResponse | null>;
  findByRequestId(requestId: string): Promise<OracleResponse[]>;
  create(data: NewOracleResponse): Promise<OracleResponse>;
  countByRequestId(requestId: string): Promise<number>;
}
