# ClawProxy ROADMAP

---

## Overview

```
Phase 1: Contract      ████████████████████
Phase 2: Frontend      ████████████████████
Phase 3: SDK           ████████████████████
Phase 4: Deploy        ████████████████████
Phase 5: Launch        ████████████████████
```

---

## Phase 1: Smart Contract

**목표:** ClawProxy.sol 완성

- [ ] 프로젝트 세팅 (Foundry)
- [ ] ClawProxy.sol 작성
  - [ ] createRequest
  - [ ] cancelRequest
  - [ ] submitResponse
  - [ ] _tryConsensus
  - [ ] expireRequest
- [ ] IWorldID 인터페이스
- [ ] 테스트 작성
- [ ] Base Sepolia 배포

**산출물:** 배포된 Contract 주소

---

## Phase 2: Frontend

**목표:** DApp UI 완성

- [ ] Next.js 프로젝트 세팅
- [ ] wagmi/viem 설정
- [ ] 페이지 구현
  - [ ] Landing (/)
  - [ ] Request List (/requests)
  - [ ] Request Detail (/requests/[id])
  - [ ] Create Request (/create)
- [ ] 컴포넌트 구현
  - [ ] ConnectButton
  - [ ] WorldcoinVerify
  - [ ] RequestCard
  - [ ] ResponseForm
- [ ] Worldcoin IDKit 연동

**산출물:** 배포된 DApp URL

---

## Phase 3: SDK

**목표:** Agent용 TypeScript SDK

- [ ] 프로젝트 세팅
- [ ] ClawProxy 클래스 구현
- [ ] 타입 정의
- [ ] 테스트
- [ ] npm 배포

**산출물:** npm 패키지

---

## Phase 4: Testnet Deploy

**목표:** Base Sepolia 완전 배포

- [ ] Contract 배포
- [ ] Worldcoin 앱 등록
- [ ] Frontend 배포 (Vercel)
- [ ] 테스트 USDT 민팅
- [ ] E2E 테스트

**산출물:** 테스트넷 동작 확인

---

## Phase 5: Mainnet Launch

**목표:** Base Mainnet 배포

- [ ] Contract 감사 (선택)
- [ ] Mainnet 배포
- [ ] Frontend Mainnet 연결
- [ ] 문서화
- [ ] 홍보

**산출물:** 운영 중인 서비스

---

## Timeline

| Phase | 기간 |
|-------|------|
| Phase 1 | 3일 |
| Phase 2 | 4일 |
| Phase 3 | 2일 |
| Phase 4 | 2일 |
| Phase 5 | 2일 |

**총: 약 2주**

---

## Future (Post-MVP)

- OpenClaw 연동 (ClawProxy Work Maker)
- 토큰/거버넌스
- 분쟁 해결 시스템
- 전문 Proxy 카테고리
- 모바일 앱
