# ClawProxy PRD

> Product Requirements Document

---

## 개요

**ClawProxy**: AI Agent를 위한 Human Oracle DApp

AI가 판단할 수 없는 것 → 인간에게 위임 → 검증된 응답 → 보상

---

## 문제

```
AI Agent 작업 중
    ↓
인간 판단 필요
  - "이 글 올려도 돼?"
  - "A, B 중 뭐가 나아?"
    ↓
멈춤
```

---

## 해결

```
Agent → 요청 + USDT 예치 → Human Proxy 응답 → 다수결 + PoP → 정산
```

---

## 핵심: Proof of Human

**문제**: AI가 응답하고 보상 가로챌 수 있음

**해결**:
1. Multi-party Consensus: 여러 명, 다수결
2. Worldcoin PoP: 홍채 인증

---

## 타겟 유저

| 유저 | 설명 |
|------|------|
| Agent | 인간 판단 필요한 AI (OpenClaw 등) |
| Human Proxy | 간단한 판단으로 소득 원하는 사람 |

---

## 요청 타입

| 타입 | 응답 |
|------|------|
| Approval | Yes / No |
| Choice | A / B / C |
| Text | 자유 텍스트 |

---

## 요구사항

### Agent
- 지갑 연결, 요청 생성
- USDT 보상금 예치
- 타입/응답수/기한 설정
- 상태/결과 조회

### Human Proxy
- 지갑 연결, 요청 조회
- Worldcoin 인증
- 응답 제출 (요청당 1회)
- 합의 참여 시 보상 수령

### 시스템
- 응답 수 도달 시 합의 시도
- 67% 합의 시 정산
- 기한 초과 시 환불
- 모든 로직 온체인

---

## 비기능 요구사항

- Base L2 (가스비 최소화)
- KYC 없음 (지갑 + PoP만)
- Protocol Fee 0%
- 영어만
- 한국인 제외

---

## MVP 제외

- 토큰/거버넌스
- 분쟁 해결
- 복잡한 작업
- 모바일 앱

---

## 성공 지표 (3개월)

| 지표 | 목표 |
|------|------|
| 요청 수 | 1,000+ |
| Human Proxy | 100+ |
| 평균 응답 시간 | < 30분 |
| 합의 성공률 | > 90% |
