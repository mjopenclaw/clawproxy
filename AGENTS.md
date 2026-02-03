# ClawProxy AGENTS.md

> Claude Code 구현 명세서

---

## 프로젝트 개요

```
ClawProxy: AI Agent를 위한 Human Oracle DApp

구조:
- Smart Contract (Solidity, Base L2)
- Frontend (Next.js, wagmi)
- SDK (TypeScript)
```

---

## 기술 스택

| 레이어 | 기술 |
|--------|------|
| Contract | Solidity ^0.8.20, Foundry |
| Chain | Base (L2) |
| Token | USDT |
| PoP | Worldcoin IDKit |
| Frontend | Next.js 14, wagmi, viem |
| Styling | Tailwind CSS |

---

## 디렉토리 구조

```
clawproxy/
├── contracts/
│   ├── src/
│   │   ├── ClawProxy.sol
│   │   └── interfaces/
│   │       └── IWorldID.sol
│   ├── test/
│   │   └── ClawProxy.t.sol
│   └── foundry.toml
│
├── app/                        # Next.js frontend
│   ├── layout.tsx
│   ├── page.tsx               # Landing
│   ├── requests/
│   │   ├── page.tsx           # Request list
│   │   └── [id]/page.tsx      # Request detail
│   ├── create/
│   │   └── page.tsx           # Create request (Agent)
│   └── components/
│       ├── ConnectButton.tsx
│       ├── WorldcoinVerify.tsx
│       ├── RequestCard.tsx
│       └── ResponseForm.tsx
│
├── sdk/
│   ├── src/
│   │   ├── index.ts
│   │   ├── ClawProxy.ts
│   │   └── types.ts
│   └── package.json
│
└── package.json
```

---

## Smart Contract

### ClawProxy.sol

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract ClawProxy {
    
    // === Types ===
    
    enum RequestType { Approval, Choice, Text }
    enum RequestStatus { Open, InProgress, Completed, Expired, Cancelled }
    
    struct Request {
        address agent;
        RequestType requestType;
        string content;
        string[] options;
        uint256 reward;
        uint256 requiredResponses;
        uint256 deadline;
        RequestStatus status;
        string finalAnswer;
    }
    
    struct Response {
        address proxy;
        string answer;
        uint256 submittedAt;
    }
    
    // === State ===
    
    IERC20 public usdt;
    IWorldID public worldId;
    
    uint256 public requestCount;
    mapping(uint256 => Request) public requests;
    mapping(uint256 => Response[]) public responses;
    mapping(uint256 => mapping(address => bool)) public hasResponded;
    mapping(uint256 => mapping(uint256 => bool)) public nullifierUsed;
    
    // === Events ===
    
    event RequestCreated(uint256 indexed id, address indexed agent, uint256 reward);
    event ResponseSubmitted(uint256 indexed id, address indexed proxy);
    event RequestCompleted(uint256 indexed id, string answer);
    event RequestCancelled(uint256 indexed id);
    event RequestExpired(uint256 indexed id);
    
    // === Agent Functions ===
    
    function createRequest(
        RequestType requestType,
        string calldata content,
        string[] calldata options,
        uint256 reward,
        uint256 requiredResponses,
        uint256 duration
    ) external returns (uint256);
    
    function cancelRequest(uint256 id) external;
    
    // === Human Proxy Functions ===
    
    function submitResponse(
        uint256 requestId,
        string calldata answer,
        uint256 root,
        uint256 nullifierHash,
        uint256[8] calldata proof
    ) external;
    
    // === Public Functions ===
    
    function expireRequest(uint256 id) external;
    
    // === View Functions ===
    
    function getRequest(uint256 id) external view returns (Request memory);
    function getResponses(uint256 id) external view returns (Response[] memory);
    function getOpenRequests() external view returns (uint256[] memory);
}
```

### 핵심 로직

#### createRequest
```
1. reward > 0 확인
2. requiredResponses >= 3 확인
3. duration >= 1 hour 확인
4. USDT transferFrom
5. Request 저장
6. emit RequestCreated
```

#### submitResponse
```
1. status == Open || InProgress 확인
2. deadline 확인
3. hasResponded 확인
4. nullifierUsed 확인
5. Worldcoin proof 검증
6. Response 저장
7. hasResponded, nullifierUsed 기록
8. 상태 InProgress로 변경
9. emit ResponseSubmitted
10. responses.length >= requiredResponses면 _tryConsensus 호출
```

#### _tryConsensus
```
1. 응답별 카운트 집계
2. 최다 응답 찾기
3. 최다 응답 비율 >= 67%면:
   - status = Completed
   - finalAnswer 저장
   - 다수파에게 reward 분배
   - emit RequestCompleted
```

---

## Frontend

### 페이지

#### / (Landing)
```
- Hero: "Human Oracle for AI Agents"
- How it works (3 steps)
- CTA: "Browse Requests" / "Create Request"
```

#### /requests (Request List)
```
- Connect Wallet 버튼
- Open/InProgress 요청 카드 목록
- 카드: content preview, reward, responses count, deadline
- 클릭 → /requests/[id]
```

#### /requests/[id] (Request Detail)
```
- Request 정보 표시
- 응답 현황
- Worldcoin 인증 버튼
- 응답 폼:
  - Approval: Yes/No 버튼
  - Choice: 옵션 버튼
  - Text: 입력 필드
- 제출 버튼
```

#### /create (Create Request)
```
- Connect Wallet
- 폼:
  - Type 선택
  - Content 입력
  - Options 입력 (Choice용)
  - Reward 입력 (USDT)
  - Required Responses 입력
  - Duration 선택
- USDT Approve + Create 버튼
```

### 컴포넌트

#### ConnectButton
```tsx
// wagmi useConnect, useAccount 사용
// 연결 시 주소 표시
```

#### WorldcoinVerify
```tsx
import { IDKitWidget } from '@worldcoin/idkit';

// app_id, action, signal 설정
// onSuccess에서 proof 반환
```

#### RequestCard
```tsx
// request 정보 표시
// Link to /requests/[id]
```

#### ResponseForm
```tsx
// requestType에 따라 다른 UI
// Worldcoin 인증 필요
// submitResponse 호출
```

---

## SDK

### ClawProxy.ts

```typescript
interface ClawProxyConfig {
  rpcUrl: string;
  contractAddress: string;
  privateKey?: string;  // Agent용
}

interface CreateRequestParams {
  type: 'approval' | 'choice' | 'text';
  content: string;
  options?: string[];
  reward: bigint;         // USDT amount (6 decimals)
  requiredResponses: number;
  duration: number;       // seconds
}

interface RequestResult {
  status: 'completed' | 'expired' | 'cancelled';
  answer?: string;
}

class ClawProxy {
  constructor(config: ClawProxyConfig);
  
  // Agent
  async createRequest(params: CreateRequestParams): Promise<bigint>;
  async cancelRequest(id: bigint): Promise<void>;
  async getRequest(id: bigint): Promise<Request>;
  async waitForResult(id: bigint, pollInterval?: number): Promise<RequestResult>;
  
  // Human Proxy
  async getOpenRequests(): Promise<Request[]>;
  async submitResponse(id: bigint, answer: string, proof: WorldcoinProof): Promise<void>;
}
```

---

## 파라미터

| 파라미터 | 값 |
|---------|-----|
| MIN_RESPONSES | 3 |
| CONSENSUS_THRESHOLD | 67% |
| MIN_DURATION | 1 hour |
| PROTOCOL_FEE | 0% |

---

## 체인 정보

### Base Mainnet
```
Chain ID: 8453
RPC: https://mainnet.base.org
```

### Base Sepolia (Testnet)
```
Chain ID: 84532
RPC: https://sepolia.base.org
```

---

## 구현 순서

```
1. contracts/
   - ClawProxy.sol 작성
   - 테스트 작성
   - Base Sepolia 배포

2. app/
   - Next.js 프로젝트 세팅
   - wagmi 설정
   - 페이지 구현
   - Worldcoin 연동

3. sdk/
   - TypeScript SDK 작성
   - npm 배포
```

---

## 주의사항

- 한국어 UI 없음
- KYC 없음
- Protocol Fee 0%
- Worldcoin Orb 인증만 (Device 인증 X)
