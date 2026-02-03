// Unified schema that works with both SQLite and PostgreSQL
// The actual table definitions are driver-specific in index.ts

export interface Request {
  id: string;
  type: 'approval' | 'choice' | 'text';
  content: string;
  options: string[] | null;
  requiredResponses: number;
  deadline: Date | null;
  status: 'open' | 'closed' | 'expired';
  finalAnswer: string | null;
  createdAt: Date;
}

export interface Response {
  id: string;
  requestId: string;
  answer: string;
  respondedAt: Date;
}

export type NewRequest = Omit<Request, 'status' | 'finalAnswer'> & {
  status?: Request['status'];
  finalAnswer?: Request['finalAnswer'];
};

export type NewResponse = Response;
