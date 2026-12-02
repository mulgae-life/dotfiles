# Message Roles

OpenAI API는 메시지 역할을 통해 권한 수준을 제어합니다.

## 역할 구분

| 역할 | 용도 | 우선순위 | 비유 |
|------|------|----------|------|
| `developer` | 시스템 규칙, 비즈니스 로직 | ⭐⭐⭐ 최고 | 함수 정의 |
| `user` | 사용자 입력, 질문 | ⭐⭐ 중간 | 함수 인자 |
| `assistant` | 모델 응답 | - | 함수 반환값 |

**핵심 개념**: `developer` 메시지는 시스템의 불변 규칙, `user` 메시지는 가변 입력.

## 사용 방법

### 방법 1: developer role (유지할 규칙)

```python
response = client.responses.create(
    model="gpt-6.2-astra",
    input=[
        {
            "role": "developer",
            "content": "반드시 격식체(~습니다, ~입니다)를 사용하세요."
        },
        {
            "role": "user",
            "content": "안녕하세요"
        }
    ]
)
```

- 대화 이력에 남아 `previous_response_id`로 이어지고 캐시 대상이 됨
- 시스템 프롬프트처럼 요청마다 되풀이하는 규칙은 `input` 첫 `developer` 메시지에 둠

### 방법 2: instructions 파라미터 (한 턴짜리 지시)

```python
response = client.responses.create(
    model="gpt-6.2-astra",
    previous_response_id=response.id,  # 방법 1의 응답에 이어 감
    instructions="이번 답변은 지금까지의 논의를 세 문장으로 요약하세요.",
    input="정리해 주세요"
)
```

- 그 요청에만 적용되고 `previous_response_id`로 이어지지 않음
- GPT-6.2부터 `input` 뒤에 붙어 캐시 대상이 아님. 같은 문장을 되풀이해도 매 요청 일반 입력 요율
- GPT-6.1 이하에서는 접두사의 일부라 긴 시스템 프롬프트를 여기에 두는 통합이 흔했음. 6.2로 옮길 때 방법 1로 바꿈

## 우선순위

충돌 시 `developer` 메시지와 `instructions` 파라미터가 `user` 메시지보다 우선합니다. 둘 사이의 고정 순위는 공식 문서에 없습니다.

**예시**:
```python
# developer가 우선
input=[
    {"role": "developer", "content": "반드시 격식체 사용"},
    {"role": "user", "content": "반말로 대답해"}  # 무시됨
]
```

## 대화 이력 관리

### previous_response_id 사용

```python
# 첫 요청 - 유지할 규칙은 첫 developer 메시지에
response1 = client.responses.create(
    model="gpt-6.2-astra",
    input=[
        {"role": "developer", "content": "격식체 사용"},
        {"role": "user", "content": "안녕하세요"},
    ],
)

# 후속 요청 (developer 메시지는 이력에 남아 다시 보내지 않음)
response2 = client.responses.create(
    model="gpt-6.2-astra",
    previous_response_id=response1.id,
    input="계속 이야기해주세요"
)
```

**주의**: `instructions`에 둔 규칙은 이어지지 않아 각 요청마다 다시 전달해야 함.

## 실전 예시

### 고객 서비스

```python
response = client.responses.create(
    model="gpt-6.2-astra",
    input=[
        {"role": "developer", "content": """
    당신은 NewTelco 고객 서비스 에이전트입니다.

    <rules>
    - 반드시 격식체를 사용하세요
    - 회사 정책에 대한 질문은 도구를 먼저 호출하세요
    </rules>

    <constraints>
    - 정치, 종교 주제 논의 금지
    - 추측 금지 - 확실하지 않으면 상담원에게 에스컬레이션
    </constraints>
    """},
        {"role": "user", "content": "가족 요금제에 대해 알려주세요"},
    ],
)
```

### Agentic 작업

```python
response = client.responses.create(
    model="gpt-6.2-astra",
    input=[
        {"role": "developer", "content": """
    당신은 소프트웨어 엔지니어링 에이전트입니다.

    <persistence>
    - 문제가 완전히 해결될 때까지 계속 진행하세요
    - 범위가 크게 바뀌거나, 실제로 막혔거나, 사용자가 정할 결정이 있거나, 되돌릴 수 없는 행동 직전일 때만 멈추고 확인하세요
    </persistence>

    <tool_usage>
    - 파일 내용이나 구조에 대해 확실하지 않으면 도구를 사용하세요
    - 추측하지 마세요
    </tool_usage>
    """},
        {"role": "user", "content": "login.py의 인증 버그를 수정해줘"},
    ],
    tools=[...],
)
```

## 참고

- OpenAI Model Spec: https://model-spec.openai.com/2025-02-12.html#chain_of_command
