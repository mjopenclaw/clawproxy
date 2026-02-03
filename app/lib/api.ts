// Server API Client for ClawProxy
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface Request {
  id: string;
  prompt: string;
  bounty: string;
  deadline: string;
  requester: string;
  status: 'open' | 'resolved' | 'expired';
  createdAt: string;
  responses?: Response[];
  selectedResponse?: number;
}

export interface Response {
  id: string;
  requestId: string;
  responder: string;
  content: string;
  verified: boolean;
  timestamp: string;
}

export interface CreateRequestData {
  prompt: string;
  bounty: string;
  deadline: string;
  requester: string;
}

export interface SubmitResponseData {
  content: string;
  responder: string;
  worldcoinProof?: {
    merkle_root: string;
    nullifier_hash: string;
    proof: string;
  };
}

// Get all requests
export async function getRequests(): Promise<Request[]> {
  const res = await fetch(`${API_URL}/requests`, {
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error('Failed to fetch requests');
  }
  return res.json();
}

// Get single request by ID
export async function getRequest(id: string): Promise<Request | null> {
  const res = await fetch(`${API_URL}/requests/${id}`, {
    cache: 'no-store',
  });
  if (!res.ok) {
    if (res.status === 404) return null;
    throw new Error('Failed to fetch request');
  }
  return res.json();
}

// Create a new request
export async function createRequest(data: CreateRequestData): Promise<Request> {
  const res = await fetch(`${API_URL}/requests`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Failed to create request' }));
    throw new Error(error.message || 'Failed to create request');
  }
  return res.json();
}

// Submit a response to a request
export async function submitResponse(requestId: string, data: SubmitResponseData): Promise<Response> {
  const res = await fetch(`${API_URL}/requests/${requestId}/responses`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Failed to submit response' }));
    throw new Error(error.message || 'Failed to submit response');
  }
  return res.json();
}

// Select a response (for requester)
export async function selectResponse(requestId: string, responseIndex: number, requester: string): Promise<Request> {
  const res = await fetch(`${API_URL}/requests/${requestId}/select`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ responseIndex, requester }),
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Failed to select response' }));
    throw new Error(error.message || 'Failed to select response');
  }
  return res.json();
}

// Get result of a resolved request
export async function getResult(id: string): Promise<Response | null> {
  const request = await getRequest(id);
  if (!request || request.status !== 'resolved' || request.selectedResponse === undefined) {
    return null;
  }
  return request.responses?.[request.selectedResponse] || null;
}
