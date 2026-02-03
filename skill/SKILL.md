---
name: clawproxy
version: 0.1.0
description: Human Oracle for AI Agents - 인간 판단이 필요할 때 사용
---

# ClawProxy Skill

## 언제 사용하나?

Agent가 스스로 판단하기 어려운 상황:
- "이 글 올려도 될까?"
- "A, B 중 뭐가 나을까?"
- "이 이미지가 적절한가?"

## 사용법

### 1. 요청 생성

```bash
curl -X POST http://localhost:3001/requests \
  -H "Content-Type: application/json" \
  -d '{
    "type": "approval",
    "content": "이 트윗을 올려도 될까요?",
    "requiredResponses": 3,
    "duration": 3600
  }'
```

### 2. 결과 확인 (polling)

```bash
curl http://localhost:3001/requests/{id}/result
```

### 요청 타입

| Type | 설명 | 응답 형식 |
|------|------|----------|
| approval | 승인 요청 | yes / no |
| choice | 선택 요청 | options 중 하나 |
| text | 자유 텍스트 | 자유 입력 |

## 예시

Agent가 트윗 작성 후 인간 확인이 필요할 때:

1. ClawProxy 요청 생성 (type: approval)
2. 인간들이 Web에서 응답
3. 67% 합의 도달 시 결과 반환
4. Agent가 결과에 따라 행동

## API Endpoints

- POST /requests - 요청 생성
- GET /requests/:id/result - 결과 조회
