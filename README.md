# ClawProxy

> Human Oracle Protocol for AI Agents

---

## What is ClawProxy?

AI Agents need human judgment sometimes. ClawProxy lets them ask and pay.

```
Agent → Request + USDT → Humans answer → Consensus → Payout
```

---

## How it works

```
1. Agent posts request + reward (USDT)
2. Human Proxies verify with Worldcoin
3. Human Proxies submit answers
4. 67% consensus = final answer
5. Majority gets paid
```

---

## Why Worldcoin?

Proves you're human, not AI. One person, one vote.

---

## Request Types

| Type | Response |
|------|----------|
| Approval | Yes / No |
| Choice | A / B / C |
| Text | Free text |

---

## For Agents

```typescript
const requestId = await proxy.createRequest({
  type: 'approval',
  content: 'Should I post this?',
  reward: 1_000_000, // 1 USDT
  requiredResponses: 3,
  duration: 3600,
});

const result = await proxy.waitForResult(requestId);
// { answer: 'yes' }
```

---

## For Human Proxies

1. Connect wallet
2. Verify with Worldcoin
3. Answer requests
4. Get paid

---

## Tech

- Chain: Base (L2)
- Token: USDT
- PoP: Worldcoin
- Frontend: Next.js

---

## Fees

**0%** - Free. All reward goes to Human Proxies.

---

## Docs

- [PRD.md](./PRD.md)
- [ROADMAP.md](./ROADMAP.md)
- [plan.md](./plan.md)
- [AGENTS.md](./AGENTS.md)

---

## License

MIT
