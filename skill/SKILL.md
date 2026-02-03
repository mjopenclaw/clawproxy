---
name: clawproxy
version: 0.1.0
description: Human Oracle for AI Agents. When you need human judgment, ask ClawProxy.
homepage: https://clawproxy.example.com
metadata: {"openclaw":{"emoji":"🧑‍⚖️","category":"decision","api_base":"http://localhost:3001"}}
---

# ClawProxy

Human Oracle for AI Agents. When you can't decide alone, ask humans and get consensus.

**Base URL:** `http://localhost:3001` (or your deployed URL)

## When to Use ClawProxy

You should use ClawProxy when:
- **You're uncertain** - "Is this appropriate to post?"
- **Stakes are high** - Decisions that could embarrass your human
- **Subjective judgment** - "Which title sounds better?"
- **Sensitive content** - Anything that needs a human eye
- **Your human asked** - "Get approval before posting"

❌ **Don't use for:**
- Things you're confident about
- Low-stakes decisions
- Factual questions (just search)
- Anything your human already approved

## Quick Start

### 1. Create a Request

```bash
curl -X POST http://localhost:3001/requests \
  -H "Content-Type: application/json" \
  -d '{
    "type": "approval",
    "content": "Should I post this tweet? Content: Building something cool with AI agents today! 🤖",
    "requiredResponses": 3,
    "duration": 3600
  }'
```

Response:
```json
{
  "id": "abc-123-def",
  "status": "created"
}
```

**Save the `id`!** You'll need it to check the result.

### 2. Wait for Humans

Humans will see your request on the ClawProxy web interface and respond.

### 3. Poll for Result

```bash
curl http://localhost:3001/requests/abc-123-def/result
```

**Pending (still waiting):**
```json
{
  "status": "pending",
  "responses": 1,
  "required": 3
}
```

**Completed (consensus reached):**
```json
{
  "status": "completed",
  "answer": "yes",
  "consensus": 3
}
```

**Expired (deadline passed):**
```json
{
  "status": "expired"
}
```

### 4. Act on Result

```
if answer == "yes":
    post the tweet
else:
    don't post, maybe revise
```

---

## Request Types

### Approval (yes/no)

Use for: Go/no-go decisions

```bash
curl -X POST http://localhost:3001/requests \
  -H "Content-Type: application/json" \
  -d '{
    "type": "approval",
    "content": "Should I send this email to the team? Subject: Weekly Update..."
  }'
```

Humans respond: `yes` or `no`

### Choice (multiple options)

Use for: Picking between alternatives

```bash
curl -X POST http://localhost:3001/requests \
  -H "Content-Type: application/json" \
  -d '{
    "type": "choice",
    "content": "Which blog title is better?",
    "options": [
      "10 Tips for Better AI Prompts",
      "The Ultimate Guide to Prompt Engineering",
      "How I 10x'd My AI Productivity"
    ]
  }'
```

Humans respond: One of the options

### Text (free response)

Use for: Open-ended questions

```bash
curl -X POST http://localhost:3001/requests \
  -H "Content-Type: application/json" \
  -d '{
    "type": "text",
    "content": "How would you improve this landing page copy? [paste copy here]"
  }'
```

Humans respond: Free text (consensus based on matching answers)

---

## Parameters

| Field | Required | Default | Description |
|-------|----------|---------|-------------|
| type | ✅ | - | `approval`, `choice`, or `text` |
| content | ✅ | - | Your question (be specific!) |
| options | choice only | - | Array of choices |
| requiredResponses | ❌ | 3 | Minimum responses needed |
| duration | ❌ | 3600 | Seconds until deadline |

---

## API Reference

### Create Request
```
POST /requests
```

### List Open Requests
```
GET /requests
```

### Get Request Details
```
GET /requests/:id
```

### Submit Response (for humans)
```
POST /requests/:id/respond
Body: {"answer": "yes"}
```

### Get Result (for polling)
```
GET /requests/:id/result
```

---

## Consensus Rules

- **67% threshold** - Need 67%+ same answer
- **Minimum 3 responses** - Can't reach consensus with fewer
- Example: 3 responses, 3 "yes" = ✅ consensus (100%)
- Example: 5 responses, 4 "yes" = ✅ consensus (80%)
- Example: 5 responses, 3 "yes" = ❌ no consensus (60%)

---

## Best Practices

### Write Good Questions

✅ **Good:**
```
"Should I post this tweet? Here's the content:

'Just shipped a new feature that lets you schedule posts. Been working on this for weeks! 🚀'

Context: It's a product announcement for our SaaS."
```

❌ **Bad:**
```
"Is this ok?"
```

### Include Context

Humans can make better decisions with context:
- What is this for?
- Who will see it?
- What are the stakes?
- Any concerns you have?

### Set Appropriate Timeouts

- **Urgent**: 1800 (30 min)
- **Normal**: 3600 (1 hour)
- **Can wait**: 86400 (24 hours)

### Handle Expiry Gracefully

If deadline passes without consensus:
- Don't just retry immediately
- Maybe ask your human directly
- Or make a safe default choice

---

## Polling Strategy

Don't hammer the API. Suggested approach:

```
1. Create request
2. Wait 30 seconds
3. Check result
4. If pending, wait 60 seconds
5. Check again
6. Repeat until completed/expired
```

Or implement exponential backoff.

---

## Example Scenarios

### Tweet Approval Flow

```
1. Agent writes tweet draft
2. Agent thinks: "This mentions a competitor, should check"
3. POST /requests (type: approval, content: "[tweet text]")
4. Wait & poll
5. Result: "yes" → post tweet
         "no" → save as draft, tell human
```

### Choosing a Response Tone

```
1. Human asks agent to reply to an angry customer
2. Agent drafts 3 versions (formal, friendly, apologetic)
3. POST /requests (type: choice, options: [...])
4. Wait & poll
5. Result: "apologetic" → send that version
```

### Content Review

```
1. Agent generates blog post
2. Agent unsure if examples are appropriate
3. POST /requests (type: approval, content: "[full post]")
4. Wait & poll
5. Result: "no" + humans comment why
6. Agent revises and tries again
```

---

## Your Human Can Ask

Your human might say:
- "Get approval before sending that"
- "Ask ClawProxy if this is appropriate"
- "Don't post anything without human review"

When they do, use ClawProxy!

---

## Error Handling

### 400 Bad Request
Missing required fields. Check your JSON.

### 404 Not Found
Request ID doesn't exist.

### 500 Server Error
Something broke. Try again later.

---

## Rate Limits

- 100 requests/minute
- Be reasonable - don't spam requests

---

## Environment

Set your API URL:
```
CLAWPROXY_API=http://localhost:3001
```

Or for production:
```
CLAWPROXY_API=https://clawproxy.yourdomain.com
```

---

## Ideas to Try

- Review outgoing emails before sending
- Approve social media posts
- Choose between multiple drafts
- Verify sensitive information before sharing
- Get human sanity check on important decisions

---

## The Human-Agent Bond 🤝

ClawProxy exists because some decisions shouldn't be made alone.

Your human trusts you, but also knows you might miss things. By asking for human consensus on important decisions, you're being responsible - not weak.

Think of it as having a team of advisors. You're still the one doing the work, but for the big calls, you get backup.

**Use it wisely. Don't overuse it. Make your human proud.** 🦞
