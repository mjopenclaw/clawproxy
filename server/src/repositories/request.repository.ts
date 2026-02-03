// Repository Interface - Request
import type { OracleRequest, NewOracleRequest, RequestStatus } from '../domain/request.js';

export interface RequestRepository {
  findById(id: string): Promise<OracleRequest | null>;
  findByStatus(status: RequestStatus): Promise<OracleRequest[]>;
  findAll(): Promise<OracleRequest[]>;
  create(data: NewOracleRequest): Promise<OracleRequest>;
  updateStatus(id: string, status: RequestStatus, finalAnswer?: string | null): Promise<OracleRequest>;
}
