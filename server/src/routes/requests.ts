import { Hono } from "hono";
import { db, schema } from "../db/index.js";
import { eq, and } from "drizzle-orm";
import { randomUUID } from "crypto";

const app = new Hono();

// POST / - 요청 생성
app.post("/", async (c) => {
  const body = await c.req.json();
  const { type, content, options, requiredResponses = 1, deadline } = body;

  if (!type || !content) {
    return c.json({ error: "type and content are required" }, 400);
  }

  if (!["approval", "choice", "text"].includes(type)) {
    return c.json({ error: "type must be approval, choice, or text" }, 400);
  }

  if (type === "choice" && (!options || !Array.isArray(options) || options.length < 2)) {
    return c.json({ error: "choice type requires options array with at least 2 items" }, 400);
  }

  const id = randomUUID();
  const now = new Date();

  await db.insert(schema.requests).values({
    id,
    type,
    content,
    options: options || null,
    requiredResponses,
    deadline: deadline ? new Date(deadline) : null,
    status: "open",
    createdAt: now,
  });

  return c.json({ id, status: "created" }, 201);
});

// GET / - 목록 (open만)
app.get("/", async (c) => {
  const requests = await db
    .select()
    .from(schema.requests)
    .where(eq(schema.requests.status, "open"));

  return c.json(requests);
});

// GET /:id - 상세
app.get("/:id", async (c) => {
  const id = c.req.param("id");

  const request = await db
    .select()
    .from(schema.requests)
    .where(eq(schema.requests.id, id))
    .get();

  if (!request) {
    return c.json({ error: "Request not found" }, 404);
  }

  const responses = await db
    .select()
    .from(schema.responses)
    .where(eq(schema.responses.requestId, id));

  return c.json({ ...request, responses });
});

// POST /:id/respond - 응답 제출
app.post("/:id/respond", async (c) => {
  const requestId = c.req.param("id");
  const body = await c.req.json();
  const { answer } = body;

  if (!answer) {
    return c.json({ error: "answer is required" }, 400);
  }

  const request = await db
    .select()
    .from(schema.requests)
    .where(eq(schema.requests.id, requestId))
    .get();

  if (!request) {
    return c.json({ error: "Request not found" }, 404);
  }

  if (request.status !== "open") {
    return c.json({ error: "Request is already closed" }, 400);
  }

  // Validate answer based on type
  if (request.type === "approval" && !["yes", "no"].includes(answer.toLowerCase())) {
    return c.json({ error: "approval type requires 'yes' or 'no' answer" }, 400);
  }

  if (request.type === "choice") {
    const options = request.options as string[];
    if (!options.includes(answer)) {
      return c.json({ error: `answer must be one of: ${options.join(", ")}` }, 400);
    }
  }

  const responseId = randomUUID();
  const now = new Date();

  await db.insert(schema.responses).values({
    id: responseId,
    requestId,
    answer: request.type === "approval" ? answer.toLowerCase() : answer,
    respondedAt: now,
  });

  // Check consensus
  const allResponses = await db
    .select()
    .from(schema.responses)
    .where(eq(schema.responses.requestId, requestId));

  if (allResponses.length >= request.requiredResponses) {
    const consensus = checkConsensus(allResponses.map((r) => r.answer));
    if (consensus) {
      await db
        .update(schema.requests)
        .set({ status: "closed", finalAnswer: consensus })
        .where(eq(schema.requests.id, requestId));

      return c.json({ id: responseId, status: "submitted", consensus: true, finalAnswer: consensus });
    }
  }

  return c.json({ id: responseId, status: "submitted", consensus: false });
});

// GET /:id/result - 결과 (polling용)
app.get("/:id/result", async (c) => {
  const id = c.req.param("id");

  const request = await db
    .select()
    .from(schema.requests)
    .where(eq(schema.requests.id, id))
    .get();

  if (!request) {
    return c.json({ error: "Request not found" }, 404);
  }

  const responses = await db
    .select()
    .from(schema.responses)
    .where(eq(schema.responses.requestId, id));

  return c.json({
    id: request.id,
    status: request.status,
    finalAnswer: request.finalAnswer,
    responseCount: responses.length,
    requiredResponses: request.requiredResponses,
  });
});

// 67% 합의 로직
function checkConsensus(answers: string[]): string | null {
  if (answers.length === 0) return null;

  const counts: Record<string, number> = {};
  for (const answer of answers) {
    counts[answer] = (counts[answer] || 0) + 1;
  }

  const threshold = answers.length * 0.67;
  for (const [answer, count] of Object.entries(counts)) {
    if (count >= threshold) {
      return answer;
    }
  }

  return null;
}

export default app;
