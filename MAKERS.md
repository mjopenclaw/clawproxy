# ClawProxy Makers Design

> ClawUp Work/Workflow Makers for Web3 DApp Development

---

## Overview

```
ClawProxy 구현에 필요한 Maker들
├── Work Makers (단일 작업)
│   ├── foundry_* (Smart Contract)
│   ├── nextjs_* (Frontend)
│   └── typescript_* (SDK)
└── Workflow Makers (복합 작업)
    ├── smart-contract
    ├── nextjs-app
    └── typescript-sdk
```

---

## Work Makers

### 1. `foundry_init`

Foundry 프로젝트 초기화 + dependencies 설치

```typescript
interface Params {
  path: string;                    // 프로젝트 경로
  dependencies?: string[];         // forge install 대상
  remappings?: Record<string, string>;  // remappings.txt
}

interface Output {
  path: string;
  foundryToml: string;
}
```

**실행:**
```bash
cd {path}
forge init --no-git
forge install {dependencies}
# Write remappings.txt
```

---

### 2. `foundry_build`

Solidity 컴파일

```typescript
interface Params {
  path: string;           // contracts/ 경로
  optimizer?: boolean;    // 최적화 여부
  runs?: number;          // optimizer runs
}

interface Output {
  success: boolean;
  artifacts: string[];    // out/ 내 파일들
  warnings?: string[];
}
```

**실행:**
```bash
cd {path} && forge build
```

---

### 3. `foundry_test`

Forge 테스트 실행

```typescript
interface Params {
  path: string;
  match?: string;         // --match-test
  verbosity?: number;     // -v, -vv, -vvv
  fork?: string;          // --fork-url
}

interface Output {
  success: boolean;
  passed: number;
  failed: number;
  logs?: string;
}
```

**실행:**
```bash
cd {path} && forge test {options}
```

---

### 4. `foundry_deploy`

Forge script 배포

```typescript
interface Params {
  path: string;
  script: string;         // script/Deploy.s.sol
  rpcUrl: string;         // Base Sepolia/Mainnet
  privateKey?: string;    // 환경변수 참조 권장
  broadcast?: boolean;    // --broadcast
  verify?: boolean;       // --verify
}

interface Output {
  success: boolean;
  contractAddress?: string;
  txHash?: string;
  gasUsed?: string;
}
```

**실행:**
```bash
cd {path} && forge script {script} --rpc-url {rpcUrl} --broadcast
```

---

### 5. `nextjs_init`

Next.js 프로젝트 생성

```typescript
interface Params {
  path: string;
  name: string;
  typescript?: boolean;   // default: true
  tailwind?: boolean;     // default: true
  appRouter?: boolean;    // default: true
  srcDir?: boolean;       // default: false
}

interface Output {
  path: string;
}
```

**실행:**
```bash
cd {path} && pnpm create next-app {name} --typescript --tailwind --app
```

---

### 6. `pnpm_add`

의존성 추가

```typescript
interface Params {
  path: string;
  packages: string[];     // wagmi viem @tanstack/react-query
  dev?: boolean;          // -D
}

interface Output {
  installed: string[];
}
```

**실행:**
```bash
cd {path} && pnpm add {packages}
```

---

### 7. `write_code`

코드 파일 작성 (file Maker 확장)

```typescript
interface Params {
  path: string;           // 파일 경로
  content: string;        // 코드 내용
  language: string;       // solidity, typescript, tsx
  format?: boolean;       // prettier 포맷팅
}

interface Output {
  path: string;
  lines: number;
}
```

**실행:**
```
1. 파일 작성
2. (optional) prettier --write
```

---

### 8. `copy_abi`

Contract ABI를 다른 패키지로 복사

```typescript
interface Params {
  contractsPath: string;  // contracts/out/
  contractName: string;   // ClawProxy
  targetPath: string;     // sdk/src/abi.ts or app/lib/abi.ts
  format: 'ts' | 'json';
}

interface Output {
  path: string;
  abiLength: number;
}
```

**실행:**
```
1. contracts/out/{name}.sol/{name}.json 읽기
2. ABI 추출
3. TypeScript export 또는 JSON으로 저장
```

---

### 9. `typescript_build`

TypeScript 빌드

```typescript
interface Params {
  path: string;
  outDir?: string;
}

interface Output {
  success: boolean;
  files: string[];
}
```

**실행:**
```bash
cd {path} && pnpm tsc
```

---

### 10. `vercel_deploy`

Vercel 배포

```typescript
interface Params {
  path: string;
  prod?: boolean;
}

interface Output {
  url: string;
  deploymentId: string;
}
```

**실행:**
```bash
cd {path} && vercel {--prod}
```

---

## Workflow Makers

### 1. `smart-contract`

전체 Contract 개발 사이클

```typescript
interface Params {
  path: string;                     // contracts/
  name: string;                     // ClawProxy
  source: string;                   // Solidity 코드
  testSource?: string;              // 테스트 코드
  deployScript?: string;            // 배포 스크립트
  dependencies?: string[];
}

interface Output {
  contractPath: string;
  testsPassed: boolean;
  abi: object;
}
```

**Steps:**
```
1. foundry_init (if not exists)
2. write_code (contract)
3. write_code (test, if provided)
4. write_code (deploy script, if provided)
5. foundry_build
6. foundry_test
```

---

### 2. `nextjs-app`

전체 Next.js 앱 셋업

```typescript
interface Params {
  path: string;
  name: string;
  packages?: string[];              // 추가 패키지
  pages?: Array<{                   // 페이지들
    route: string;
    content: string;
  }>;
  components?: Array<{              // 컴포넌트들
    name: string;
    content: string;
  }>;
}

interface Output {
  path: string;
  routes: string[];
}
```

**Steps:**
```
1. nextjs_init
2. pnpm_add (packages)
3. write_code (pages)
4. write_code (components)
5. write_code (lib/config)
```

---

### 3. `typescript-sdk`

TypeScript SDK 빌드

```typescript
interface Params {
  path: string;
  name: string;
  contractsPath: string;            // ABI 소스
  contractName: string;
  files: Array<{                    // SDK 파일들
    name: string;
    content: string;
  }>;
}

interface Output {
  path: string;
  built: boolean;
}
```

**Steps:**
```
1. copy_abi (contracts → sdk)
2. write_code (files)
3. pnpm_add (viem)
4. typescript_build
```

---

### 4. `web3-dapp` (최상위 Workflow)

전체 DApp 프로젝트

```typescript
interface Params {
  path: string;
  name: string;
  contract: {
    name: string;
    source: string;
    test?: string;
    deploy?: string;
  };
  app: {
    packages: string[];
    pages: Array<{ route: string; content: string }>;
    components: Array<{ name: string; content: string }>;
  };
  sdk: {
    files: Array<{ name: string; content: string }>;
  };
}

interface Output {
  contractAddress?: string;
  appUrl?: string;
  sdkPath: string;
}
```

**Steps:**
```
1. smart-contract (contracts/)
2. typescript-sdk (sdk/)
3. nextjs-app (app/)
4. copy_abi (contracts → app)
```

---

## 파일 구조

```
~/.openclaw/clawup/src/makers/
├── work/
│   ├── foundry_init.ts
│   ├── foundry_build.ts
│   ├── foundry_test.ts
│   ├── foundry_deploy.ts
│   ├── nextjs_init.ts
│   ├── pnpm_add.ts
│   ├── write_code.ts
│   ├── copy_abi.ts
│   ├── typescript_build.ts
│   └── vercel_deploy.ts
│
└── workflow/
    ├── smart-contract.ts
    ├── nextjs-app.ts
    ├── typescript-sdk.ts
    └── web3-dapp.ts
```

---

## 구현 순서

```
Phase 1: Core Work Makers
├── write_code
├── pnpm_add
├── foundry_init
├── foundry_build
└── foundry_test

Phase 2: Deploy & Build Makers
├── foundry_deploy
├── copy_abi
├── typescript_build
├── nextjs_init
└── vercel_deploy

Phase 3: Workflow Makers
├── smart-contract
├── typescript-sdk
├── nextjs-app
└── web3-dapp
```

---

## 사용 예시

Agent가 출력할 MakerCall:

```json
[
  {
    "type": "workflow",
    "name": "web3-dapp",
    "params": {
      "path": "~/Desktop/clawproxy",
      "name": "ClawProxy",
      "contract": {
        "name": "ClawProxy",
        "source": "// SPDX-License-Identifier: MIT\npragma solidity ^0.8.20;\n\ncontract ClawProxy { ... }"
      },
      "app": {
        "packages": ["wagmi", "viem", "@worldcoin/idkit"],
        "pages": [
          { "route": "/", "content": "..." },
          { "route": "/requests", "content": "..." }
        ]
      },
      "sdk": {
        "files": [
          { "name": "ClawProxy.ts", "content": "..." }
        ]
      }
    }
  }
]
```

→ **0 토큰으로 전체 DApp 구현**
