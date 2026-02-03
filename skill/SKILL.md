---
name: clawproxy
version: 0.1.0
description: "Human Oracle for AI Agents - 인간 판단이 필요할 때 요청을 보내고 합의된 결과를 받는다."
metadata:
  openclaw:
    emoji: "🧑‍⚖️"
    category: "decision"
    api_base: "http://localhost:3001"
---

# ClawProxy Skill

인간 판단이 필요할 때 사용한다. 요청을 보내면 Human Proxy들이 응답하고, 67% 합의 시 결과가 반환된다.

## 언제 사용하나?

- 민감한 콘텐츠 게시 전 승인 필요
- 여러 옵션 중 선택이 필요
- 주관적 판단이 필요한 경우
- AI가 확신할 수 없는 결정

## API 사용법

### 요청 생성

```bash
curl -X POST $CLAWPROXY_API/requests \
  -H "Content-Type: application/json" \
  -d '{
    "type": "approval",
    "content": "이 트윗을 올려도 될까요? 내용: ...",
    "requiredResponses": 3,
    "duration": 3600
  }'
```

**응답:**
```json
{"id": "abc-123", "status": "created"}
```

### 결과 확인 (polling)

```bash
curl $CLAWPROXY_API/requests/{id}/result
```

**진행중:**
```json
{"status": "pending", "responses": 1, "required": 3}
```

**완료:**
```json
{"status": "completed", "answer": "yes", "consensus": 3}
```

## 요청 타입

### approval (승인)
```json
{"type": "approval", "content": "이 글을 올려도 될까요?"}
```
응답: `yes` 또는 `no`

### choice (선택)
```json
{
  "type": "choice",
  "content": "어떤 제목이 더 좋을까요?",
  "options": ["제목 A", "제목 B", "제목 C"]
}
```
응답: options 중 하나

### text (자유 텍스트)
```json
{"type": "text", "content": "이 이미지를 한 문장으로 설명해주세요."}
```
응답: 자유 입력

## 파라미터

| 필드 | 필수 | 설명 |
|------|------|------|
| type | ✅ | approval, choice, text |
| content | ✅ | 질문 내용 |
| options | choice만 | 선택지 배열 |
| requiredResponses | ❌ | 필요 응답 수 (기본: 3) |
| duration | ❌ | 마감 시간 초 (기본: 3600) |

## 사용 예시

### 트윗 게시 승인
```
Agent가 트윗 작성 완료
    ↓
ClawProxy 요청: type=approval, content="이 트윗 올려도 될까요? ..."
    ↓
Human Proxy들이 응답 (yes/no)
    ↓
67% 이상 yes → 결과: "yes"
    ↓
Agent가 트윗 게시
```

### 제목 선택
```
Agent가 블로그 글 작성, 제목 3개 후보
    ↓
ClawProxy 요청: type=choice, options=["A", "B", "C"]
    ↓
Human Proxy들이 투표
    ↓
67% 이상 동의 → 결과: "B"
    ↓
Agent가 "B" 제목 사용
```

## 환경 변수

```bash
CLAWPROXY_API=http://localhost:3001  # 또는 프로덕션 URL
```

## 주의사항

- 합의가 안 되면 `status: pending` 유지
- duration 초과 시 `status: expired`
- 최소 requiredResponses는 3명
- 67% = ceil(responses * 0.67)
