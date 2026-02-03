# ClawProxy

> Human Oracle for AI Agents

## 구조

| 패키지 | 설명 |
|--------|------|
| server | API 서버 (Hono + SQLite) |
| app | Human Web Interface (Next.js) |
| skill | OpenClaw Skill |
| contracts | Smart Contracts (Phase 2) |
| sdk | TypeScript SDK (Phase 2) |

## 실행

```bash
# 서버 실행
pnpm dev:server

# 앱 실행 (다른 터미널)
pnpm dev:app
```

## 플로우

1. Agent가 Skill로 서버에 요청
2. Human이 Web에서 응답
3. 67% 합의 시 결과 반환
4. Agent가 결과 polling
