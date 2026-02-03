// Drizzle Implementation - Response Repository
import type { ResponseRepository } from '../response.repository.js';
import type { OracleResponse, NewOracleResponse } from '../../domain/response.js';
import { db, schema } from '../../db/index.js';
import { eq, count } from 'drizzle-orm';

export class DrizzleResponseRepository implements ResponseRepository {
  async findById(id: string): Promise<OracleResponse | null> {
    const results = await db
      .select()
      .from(schema.responses)
      .where(eq(schema.responses.id, id));
    
    return results[0] ?? null;
  }

  async findByRequestId(requestId: string): Promise<OracleResponse[]> {
    return db
      .select()
      .from(schema.responses)
      .where(eq(schema.responses.requestId, requestId));
  }

  async create(data: NewOracleResponse): Promise<OracleResponse> {
    await db.insert(schema.responses).values(data);
    
    const results = await db
      .select()
      .from(schema.responses)
      .where(eq(schema.responses.id, data.id));
    
    return results[0];
  }

  async countByRequestId(requestId: string): Promise<number> {
    const results = await db
      .select({ total: count() })
      .from(schema.responses)
      .where(eq(schema.responses.requestId, requestId));
    
    return results[0]?.total ?? 0;
  }
}
