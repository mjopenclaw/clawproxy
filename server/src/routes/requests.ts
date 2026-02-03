import { Hono } from 'hono';
import { container } from '../container.js';
import { ok, created } from '../lib/response.js';

const app = new Hono();

// POST / - 요청 생성
app.post('/', async (c) => {
  const body = await c.req.json();
  const result = await container.requests.create.execute({
    type: body.type,
    content: body.content,
    options: body.options,
    requiredResponses: body.requiredResponses,
    deadline: body.deadline ? new Date(body.deadline) : null,
  });
  return created(c, result);
});

// GET / - 목록 (open만)
app.get('/', async (c) => {
  const result = await container.requests.list.execute({ statusFilter: 'open' });
  return ok(c, result);
});

// GET /:id - 상세
app.get('/:id', async (c) => {
  const id = c.req.param('id');
  const result = await container.requests.get.execute({ id });
  return ok(c, result);
});

// POST /:id/respond - 응답 제출
app.post('/:id/respond', async (c) => {
  const requestId = c.req.param('id');
  const body = await c.req.json();
  const result = await container.requests.submitResponse.execute({
    requestId,
    answer: body.answer,
  });
  return ok(c, result);
});

// GET /:id/result - 결과 (polling용)
app.get('/:id/result', async (c) => {
  const id = c.req.param('id');
  const result = await container.requests.getResult.execute({ id });
  return ok(c, result);
});

export default app;
