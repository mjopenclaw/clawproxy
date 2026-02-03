# ClawProxy Implementation Plan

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
│   ├── script/
│   │   └── Deploy.s.sol
│   └── foundry.toml
│
├── app/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── requests/
│   │   │   ├── page.tsx
│   │   │   └── [id]/page.tsx
│   │   ├── create/
│   │   │   └── page.tsx
│   │   └── providers.tsx
│   ├── components/
│   │   ├── ConnectButton.tsx
│   │   ├── WorldcoinVerify.tsx
│   │   ├── RequestCard.tsx
│   │   └── ResponseForm.tsx
│   ├── lib/
│   │   ├── contracts.ts
│   │   └── config.ts
│   ├── package.json
│   └── tailwind.config.js
│
├── sdk/
│   ├── src/
│   │   ├── index.ts
│   │   ├── ClawProxy.ts
│   │   ├── types.ts
│   │   └── abi.ts
│   ├── package.json
│   └── tsconfig.json
│
└── README.md
```

---

## Phase 1: Contract

### 1.1 프로젝트 세팅

```bash
mkdir contracts && cd contracts
forge init
forge install OpenZeppelin/openzeppelin-contracts
forge install worldcoin/world-id-contracts
```

### 1.2 foundry.toml

```toml
[profile.default]
src = "src"
out = "out"
libs = ["lib"]
solc = "0.8.20"

[rpc_endpoints]
base_sepolia = "https://sepolia.base.org"
base_mainnet = "https://mainnet.base.org"
```

### 1.3 ClawProxy.sol 구조

```solidity
// State Variables
IERC20 public usdt;
IWorldID public worldId;
uint256 public requestCount;
mapping(uint256 => Request) public requests;
mapping(uint256 => Response[]) public responses;
mapping(uint256 => mapping(address => bool)) public hasResponded;
mapping(uint256 => mapping(uint256 => bool)) public nullifierUsed;

// Constants
uint256 public constant MIN_RESPONSES = 3;
uint256 public constant CONSENSUS_THRESHOLD = 67;
uint256 public constant MIN_DURATION = 1 hours;
```

### 1.4 테스트

```solidity
// test/ClawProxy.t.sol
contract ClawProxyTest is Test {
    function test_CreateRequest() public {}
    function test_CancelRequest() public {}
    function test_SubmitResponse() public {}
    function test_Consensus() public {}
    function test_ExpireRequest() public {}
}
```

### 1.5 배포

```bash
forge script script/Deploy.s.sol --rpc-url base_sepolia --broadcast
```

---

## Phase 2: Frontend

### 2.1 프로젝트 세팅

```bash
npx create-next-app@latest app --typescript --tailwind --app
cd app
npm install wagmi viem @tanstack/react-query
npm install @worldcoin/idkit
```

### 2.2 wagmi 설정

```typescript
// lib/config.ts
import { createConfig, http } from 'wagmi';
import { base, baseSepolia } from 'wagmi/chains';

export const config = createConfig({
  chains: [baseSepolia, base],
  transports: {
    [baseSepolia.id]: http(),
    [base.id]: http(),
  },
});
```

### 2.3 Contract 연동

```typescript
// lib/contracts.ts
export const CLAWPROXY_ADDRESS = '0x...';
export const USDT_ADDRESS = '0x...';

export const clawProxyAbi = [...] as const;
```

### 2.4 페이지 구현

#### Landing (/)
```tsx
// Hero + How it works + CTA
```

#### Request List (/requests)
```tsx
// useReadContract로 getOpenRequests
// RequestCard 리스트 렌더링
```

#### Request Detail (/requests/[id])
```tsx
// useReadContract로 getRequest, getResponses
// WorldcoinVerify + ResponseForm
// useWriteContract로 submitResponse
```

#### Create Request (/create)
```tsx
// 폼 입력
// USDT approve → createRequest
```

### 2.5 Worldcoin 연동

```tsx
// components/WorldcoinVerify.tsx
import { IDKitWidget, VerificationLevel } from '@worldcoin/idkit';

export function WorldcoinVerify({ requestId, onSuccess }) {
  return (
    <IDKitWidget
      app_id="app_..."
      action={`respond_${requestId}`}
      verification_level={VerificationLevel.Orb}
      onSuccess={onSuccess}
    >
      {({ open }) => <button onClick={open}>Verify with World ID</button>}
    </IDKitWidget>
  );
}
```

---

## Phase 3: SDK

### 3.1 프로젝트 세팅

```bash
mkdir sdk && cd sdk
npm init -y
npm install viem typescript
```

### 3.2 ClawProxy.ts

```typescript
import { createPublicClient, createWalletClient, http } from 'viem';
import { base, baseSepolia } from 'viem/chains';
import { clawProxyAbi } from './abi';

export class ClawProxy {
  private publicClient;
  private walletClient?;
  private contractAddress;

  constructor(config: ClawProxyConfig) {
    this.publicClient = createPublicClient({
      chain: baseSepolia,
      transport: http(config.rpcUrl),
    });
    
    if (config.privateKey) {
      this.walletClient = createWalletClient({
        chain: baseSepolia,
        transport: http(config.rpcUrl),
        account: privateKeyToAccount(config.privateKey),
      });
    }
    
    this.contractAddress = config.contractAddress;
  }

  async createRequest(params: CreateRequestParams): Promise<bigint> {
    // approve USDT
    // call createRequest
  }

  async waitForResult(id: bigint): Promise<RequestResult> {
    // poll until completed/expired
  }
}
```

### 3.3 npm 배포

```bash
npm publish --access public
```

---

## Phase 4: Testnet

### 4.1 체크리스트

```
[ ] Contract 배포됨
[ ] Worldcoin 앱 등록됨
[ ] Frontend 배포됨
[ ] 테스트 USDT 있음
```

### 4.2 E2E 테스트

```
1. Agent가 요청 생성
2. Human Proxy 3명이 응답
3. 합의 달성 확인
4. 보상 분배 확인
```

---

## Phase 5: Mainnet

### 5.1 변경사항

```typescript
// lib/config.ts
const CHAIN = base; // baseSepolia → base

// lib/contracts.ts
export const CLAWPROXY_ADDRESS = '0x...'; // mainnet 주소
export const USDT_ADDRESS = '0x...'; // mainnet USDT
```

### 5.2 배포

```bash
# Contract
forge script script/Deploy.s.sol --rpc-url base_mainnet --broadcast --verify

# Frontend
vercel --prod
```

---

## 주소록

### Base Sepolia (Testnet)

| Contract | Address |
|----------|---------|
| ClawProxy | TBD |
| USDT (Test) | TBD |
| World ID | 0x... |

### Base Mainnet

| Contract | Address |
|----------|---------|
| ClawProxy | TBD |
| USDT | 0x... |
| World ID | 0x... |
