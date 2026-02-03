// Drizzle Implementation - Request Repository
import type { RequestRepository } from '../request.repository.js';
import type { OracleRequest, NewOracleRequest, RequestStatus } from '../../domain/request.js';
import { db, schema } from '../../db/index.js';
import { eq } from 'drizzle-orm';

export class DrizzleRequestRepository implements RequestRepository {
  async findById(id: string): Promise<OracleRequest | null> {
    const results = await db
      .select()
      .from(schema.requests)
      .where(eq(schema.requests.id, id));
    
    return results[0] ?? null;
  }

  async findByStatus(status: RequestStatus): Promise<OracleRequest[]> {
    return db
      .select()
      .from(schema.requests)
      .where(eq(schema.requests.status, status));
  }

  async findAll(): Promise<OracleRequest[]> {
    return db.select().from(schema.requests);
  }

  async create(data: NewOracleRequest): Promise<OracleRequest> {
    await db.insert(schema.requests).values(data);
    // Return the created request
    const results = await db
      .select()
      .from(schema.requests)
      .where(eq(schema.requests.id, data.id));
    
    return results[0];
  }

  async updateStatus(id: string, status: RequestStatus, finalAnswer?: string | null): Promise<OracleRequest> {
    await db
      .update(schema.requests)
      .set({ status, finalAnswer: finalAnswer ?? null })
      .where(eq(schema.requests.id, id));
    
    const results = await db
      .select()
      .from(schema.requests)
      .where(eq(schema.requests.id, id));
    
    return results[0];
  }
}
