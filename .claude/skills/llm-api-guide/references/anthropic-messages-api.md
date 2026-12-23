# Anthropic Messages API 상세 가이드

## 목차
- [API 버전과 SDK](#api-버전과-sdk)
- [기본 사용법](#기본-사용법)
- [Message 구조](#message-구조)
- [Thinking (추론 제어)](#thinking-추론-제어)
- [대화 이력 관리](#대화-이력-관리)
- [Tool Use (Function Calling)](#tool-use-function-calling)
- [스트리밍](#스트리밍)
- [Vision (이미지 분석)](#vision-이미지-분석)
- [에러 핸들링](#에러-핸들링)
- [모델 선택](#모델-선택)
- [Opus 5.6 주의사항](#opus-56-주의사항)
- [Sonnet 5.6 주의사항](#sonnet-56-주의사항)
- [Opus 5.5 주의사항](#opus-55-주의사항)
- [Fable 5.2 주의사항](#fable-52-주의사항)
- [Fable 5.1 주의사항](#fable-51-주의사항)
- [Opus 5 주의사항](#opus-5-주의사항)
- [Haiku 5.5 주의사항](#haiku-55-주의사항)
- [Usage 정보](#usage-정보)
- [참고 자료](#참고-자료)


Anthropic의 유일한 API로, Claude 모델과 상호작용합니다.

---

## API 버전과 SDK

요청의 API 버전은 `anthropic-version` 헤더가 정합니다. SDK는 메이저마다 기본 날짜를 자동으로 보내므로, SDK를 올릴 때는 이 기본값과 직접 지정한 헤더를 함께 확인합니다. 헤더를 구 날짜로 고정해도 새 SDK에서 빠진 인자·타입은 돌아오지 않습니다.

| SDK | `2026-10-21`이 기본인 버전 | `2023-06-01`이 기본인 버전 |
|-----|----------------------------|----------------------------|
| Python `anthropic` | 2.x | 1.x 이하 |
| TypeScript `@anthropic-ai/sdk` | 1.x | 0.x |

C# 13, Go 2, Java 3, PHP 1, Ruby 2, `ant` CLI 2부터도 `2026-10-21`이 기본입니다. `2023-06-01`도 계속 받고 종료 일정은 공지되지 않았습니다. Amazon Bedrock은 Claude 4.7 이상 모델에서만 `2026-10-21`을 받습니다.

### `2026-10-21`에서 400이 되는 Messages 요청

Messages, 토큰 계산, 이 버전으로 만든 배치의 개별 요청에 적용됩니다. Admin API와 Enterprise Analytics API의 응답 필드 이름 변경은 [이전 안내서](https://platform.claude.com/docs/en/api/migration-2026-10-21)를 봅니다.

| 요청 | 처리 |
|------|------|
| `temperature`·`top_p`·`top_k`를 보냄 (모델·사고 설정과 무관, 기본값이어도) | 뺍니다. 서버는 기본값으로 샘플링하고, 대신할 설정은 없습니다. 기본값이 아닌 값에 기대는 요청은 `2023-06-01`에 남깁니다 |
| assistant 메시지에 `document` 블록을 직접 넣음 | user 메시지로 옮깁니다. web fetch 결과처럼 다른 블록 안에 든 문서는 받습니다 |
| user 메시지 `text` 블록에 비어 있지 않은 `citations` (`search_result` 안 포함) | 인용을 지웁니다. assistant 응답의 인용 재전송과 `citations: {"enabled": true}` 설정은 받습니다 |

### SDK 메이저 변경 중 코드에 닿는 것

- 메시지를 dict·객체 리터럴로 쓰면 그대로 동작합니다. `MessageParam`은 역할별 유니언(`UserMessageParam`·`AssistantMessageParam`·`SystemMessageParam`)이 되어, Python에서 `MessageParam(...)`을 호출하면 `TypeError`입니다
- `client.models.list`·`retrieve`의 `betas`가 빠졌습니다(→ `client.beta.models`). 베타 Messages의 `betas=`는 그대로입니다
- 기본 클라이언트(Python `Anthropic`·`AsyncAnthropic`, TypeScript `Anthropic`)는 API 키를 `Authorization: Bearer`로 보내고 자격 증명을 하나만 받습니다(`api_key`와 `auth_token`을 함께 주면 Python `ValueError`, TypeScript `TypeError`. 환경변수는 `ANTHROPIC_API_KEY`를 먼저 찾습니다). `x-api-key`만 읽는 프록시·게이트웨이와 플랫폼 전용 클라이언트는 따로 확인합니다
- TypeScript 1.0은 Text Completions(`client.completions`)와 툴 러너 `compactionControl`을 뺐습니다(→ 서버 측 압축). Python은 1.0에서 이미 뺐고, 이때 Messages 메서드의 sampling 인자도 없어졌습니다(키워드로 넘기면 `TypeError`, `2023-06-01`에서 꼭 필요하면 `extra_body`). HTTP 계층도 이때 `httpx2`로 바뀌어, 직접 만드는 `Timeout`·HTTP 클라이언트는 `httpx2` 객체여야 합니다(`from anthropic import Timeout`)
- 최소 환경: Python 3.10, TypeScript 5.0, 지원 중인 Node.js 20 이상
- `langchain-anthropic`은 1.7.7부터 SDK 2.x와 함께 설치할 수 있습니다(1.7.6까지는 `anthropic<2.0.0`). `ChatAnthropic`은 SDK 버전과 관계없이 `2023-06-01`로 호출하고, `default_headers`로 바꿀 수 있습니다

Claude Code 2.1.307 이상에서는 `/claude-api api-version`이 기존 코드를 `2026-10-21`로 옮기는 일을 돕습니다. API 날짜 변경과 SDK 자체 변경을 함께 보고, 제안된 변경은 프로젝트 테스트로 확인합니다.

---

## 기본 사용법

### 단순 호출

```python
from anthropic import Anthropic

client = Anthropic()

response = client.messages.create(
    model="claude-opus-5-6",
    messages=[
        {"role": "user", "content": "Hello, world!"}
    ],
    max_tokens=1024
)

# text 블록만 추출 — content[0]을 직접 읽지 않기: Claude 5 세대는 thinking이
# 기본 on이거나 상시 on이라 첫 블록이 thinking일 수 있습니다
print("".join(b.text for b in response.content if b.type == "text"))
```

### System Prompt 사용

```python
response = client.messages.create(
    model="claude-opus-5-6",
    system="You are a helpful assistant that speaks Korean formally.",
    messages=[
        {"role": "user", "content": "What is the capital of Korea?"}
    ],
    max_tokens=1024
)
```

---

## Message 구조

### 역할

| Role | 용도 |
|------|------|
| `user` | 사용자 입력 |
| `assistant` | 모델 응답 (대화 이력용) |
| `system` | 지원 모델에서 대화 중 지시를 바꿉니다(메시지별 effort는 베타). 배치 제약은 [대화 중 시스템 메시지](https://platform.claude.com/docs/en/build-with-claude/mid-conversation-system-messages#limitations)를 따르고, 외부 자료는 넣지 않습니다. 다른 사람이 고칠 수 있는 `AGENTS.md`·`CLAUDE.md`나 저장된 메모리를 사용자가 Claude의 지침으로 여기지 않는다면, 그 내용은 시스템 메시지나 user 텍스트가 아니라 처음부터 `tool_result` 블록으로만 보내고 새 대화의 `system`에도 넣지 않습니다. 사용자가 Claude가 따르기를 기대하는 파일은 user 메시지로, 개발자만 고치는 지시 파일은 시스템 메시지로 보낼 수 있습니다. Sonnet 5는 미지원입니다 |

**참고**: OpenAI의 `developer` role에 해당하는 것은 `system` 파라미터.

### 메시지 형식

```python
messages = [
    {
        "role": "user",
        "content": "텍스트 또는 content blocks"
    }
]

# 또는 content blocks 사용
messages = [
    {
        "role": "user",
        "content": [
            {"type": "text", "text": "이 이미지를 분석해주세요"},
            {"type": "image", "source": {"type": "base64", "media_type": "image/png", "data": "..."}}
        ]
    }
]
```

---

## Thinking (추론 제어)

Claude의 추론 기능 (OpenAI의 reasoning과 유사). **모델 세대에 따라 설정 방법이 다릅니다.**

### Claude 5 세대 (Fable, Opus, Sonnet, Haiku 5.5): Adaptive Thinking

```python
response = client.messages.create(
    model="claude-opus-5-6",
    # 사고 시점·깊이는 Claude가 결정. display 기본값 "omitted"는 thinking 텍스트가 빈 문자열
    thinking={"type": "adaptive", "display": "summarized"},
    output_config={"effort": "high"},       # low | medium | high | xhigh | max (Opus 5.6 기본 medium)
    messages=[
        {"role": "user", "content": "복잡한 수학 문제..."}
    ],
    max_tokens=16000
)

# thinking 결과 접근 (위치가 아니라 type으로 고른다)
for block in response.content:
    if block.type == "thinking":
        print("Thinking:", block.thinking)
    elif block.type == "text":
        print("Output:", block.text)
```

- 추론 깊이는 `budget_tokens`가 아니라 **`output_config.effort`** 로 제어
- **Opus 5.6·5.5, Sonnet 5.6, Fable 5·5.1·5.2**: thinking이 항상 켜져 있음 — `thinking` 파라미터를 **생략**하거나 `{"type": "adaptive"}`로 보냄 (`enabled`·`disabled`·`budget_tokens` 모두 400). thinking 텍스트가 필요하면 `thinking={"type": "adaptive", "display": "summarized"}` (기본 `"omitted"`은 빈 문자열). `disabled`는 **어떤 effort에서도** 400이므로, Opus 5나 Sonnet 5에서 옮겨올 때 이 필드를 제거하고 effort를 낮춰 토큰을 제어합니다
- **Opus 5.6·5.5, Sonnet 5.6·5.5, Fable 5.1·5.2의 도구 사이 텍스트**: 도구 호출 사이에 모델이 쓰는 진행 문구가 `text`가 아니라 진행 업데이트 `thinking` 블록으로 옵니다(도구 호출 하나 앞에 최대 하나). 짧은 말은 `text`로 오거나 아예 없을 수도 있으므로 두 경우를 모두 처리합니다. 기본 `omitted`에서는 비어 있어 이를 사용자에게 스트리밍하던 앱에 아무것도 표시되지 않습니다. `display: "updates"`(beta `thinking-display-updates-2026-08-18`)는 추론은 숨기고 진행 업데이트만, `"summarized"`는 둘을 섞어 돌려줍니다. 비어 있지 않은 블록은 뒤따르는 `tool_use` 앞에 표시하고, 되돌려 보낼 때는 수정하지 않습니다. 도구 호출이나 도구 결과 직후에 `max_tokens`·`model_context_window_exceeded`·`stop_sequence`로 멈추면 끝내지 못한 작업 대신 진행 업데이트 블록이 마지막에 올 수 있습니다. 그 텍스트는 `"updates"`·`"summarized"`에서 `This part of the response was interrupted before it finished.`이고 `"omitted"`에서는 비어 있습니다. 스트리밍에서는 진행 업데이트 블록이 시작되기 전 몇 초 멈춥니다. effort가 높거나 도구 호출이 길게 이어지면 업데이트가 줄어듭니다
- **Opus 5.6·Sonnet 5.6의 사고 요약**: `"summarized"`의 요약이 추론이 끝난 뒤에 옵니다. 그동안 빈 `thinking_delta`가 오므로, 유휴 타임아웃은 텍스트가 아니라 모든 이벤트를 기준으로 초기화합니다. 지금 하는 일을 짧은 제목으로 받으려면 `display: "titles"`(beta `thinking-display-titles-2026-12-01`, Claude 4 이후 모델)를 씁니다
- **Opus 5**: thinking **기본 켜짐** — 생략 시 adaptive로 실행 (사고 없이 실행되던 Opus 4.8과 다름, `max_tokens`는 사고+응답 합산 리밋이라 재검토 필요). `disabled`는 effort `high` 이하에서만 허용 — `xhigh`/`max` 조합은 400
- **Opus 5·Sonnet 5**: `budget_tokens`는 400 에러
- **Sonnet 5.5**: `disabled`·`budget_tokens`는 400. 사전 사고(up-front thinking)를 끄려면 `{"type": "between_tools"}`를 보냅니다. effort `high` 이하에서만 받고 `xhigh`·`max`에서는 400이며, Sonnet 5.5 전용 값이라 Sonnet 5.6을 비롯한 다른 모델에서는 400입니다
- **Haiku 5.5**: thinking **기본 켜짐**(Haiku 4.5는 요청할 때만). `budget_tokens`는 400이고, `disabled`는 Opus 5처럼 effort `high` 이하에서만 받습니다 → [Haiku 5.5 주의사항](#haiku-55-주의사항)

### effort 가이드

| effort | 용도 |
|--------|------|
| `low` / `medium` | 루틴·저지연 작업, 서브에이전트. Opus 5.6·5.5, Sonnet 5.6, Haiku 5.5는 `medium`이 기본값 |
| `high` | 그 밖의 모델(Fable 5.2·5.1, Opus 5, Sonnet 5.5 등)의 기본값 — 대부분 작업의 균형점 (Claude Code에서는 Fable 5.2·Sonnet 5.5도 `medium`) |
| `xhigh` | 코딩·에이전트 고난도 작업 |
| `max` | 비용보다 정확성이 중요할 때 |

> **Opus 5.6·Sonnet 5.6은 기본값 `medium`에서 시작**하되 `effort`를 명시하고 `low`를 포함해 여러 레벨을 다시 측정합니다. 같은 이름의 레벨이 5.5와 같은 사고량을 뜻하지 않습니다. Sonnet 5.5는 `high`가 기본이었으므로 생략한 코드는 사고량이 줄어듭니다. Sonnet 5.6의 `max`는 이득 없이 토큰만 많이 쓸 수 있어 마지막에 시험합니다.
>
> **Opus 5.5도 기본값 `medium`에서 시작**하되 `effort`를 명시하고 스윕을 다시 돌립니다. 생략하면 `medium`으로 실행되므로(Opus 5는 `high`) 옮겨온 코드의 사고량이 줄어듭니다. 같은 effort에서도 Opus 5보다 턴당 사고가 많고(`xhigh`·`max`에서 특히) `max_tokens`에 사고 몫을 남겨야 합니다. 공식 권고는 "Reserve `xhigh` and `max` for work where you've measured a quality gain."입니다.
>
> **Opus 5는 `high`에서 시작**해 `low`/`medium`을 비용·지연 제어의 1차 수단으로 적극 활용합니다. 다른 모델에서 가져온 effort 설정은 재사용하지 말고 스윕을 다시 돌립니다.
>
> **Fable 5.2는 `high`에서 시작해 `medium`·`xhigh`도 측정합니다.** 5.1이나 Opus 5.5에서 맞춘 값을 옮기지 않습니다. Opus 5.5에서 옮기면 effort를 생략한 요청이 `medium`이 아니라 `high`로 돌고, `medium` 이상에서는 덜 생각하라는 지시가 듣지 않아 작은 `max_tokens`가 텍스트 없이 끝날 수 있습니다.
>
> **Fable 5.1도 `high`에서 시작하되 전 레벨을 다시 측정합니다.** effort 이름이 모델 간 같은 사고량을 뜻하지 않기 때문이며, 5.1의 `medium`이 Fable 5 성능에 근접합니다. 시스템 카드의 FrontierCode 평가에서는 `medium`이 정점이고 `high` 이상은 요청 범위 밖 파일까지 고치면서 점수가 떨어졌습니다. `xhigh`/`max`는 긴 산출물을 사고 안에서 먼저 초안 작성해 지연·토큰이 늘어나므로, 측정된 이득이 있을 때만 씁니다.

---

## 대화 이력 관리

Anthropic은 `previous_response_id`가 없으므로 수동으로 관리:

```python
messages = []

# 첫 요청
messages.append({"role": "user", "content": "안녕하세요"})
response1 = client.messages.create(
    model="claude-opus-5-6",
    system="격식체로 응답하세요",
    messages=messages,
    max_tokens=1024
)
messages.append({"role": "assistant", "content": response1.content})  # 블록 전체 보존 (thinking 포함)

# 후속 요청
messages.append({"role": "user", "content": "이전 대화를 요약해주세요"})
response2 = client.messages.create(
    model="claude-opus-5-6",
    system="격식체로 응답하세요",  # 매번 재전송
    messages=messages,
    max_tokens=1024
)
```

### 대화 이력 클래스

이력은 **append-only**로 다룹니다. 사고 블록 앞의 `system`·`tools`·이전 메시지가 바뀐 뒤 그 블록을 다시 보내면 Opus 5.6·Sonnet 5.6·Fable 5.2는 요청을 400으로 거절합니다([Opus 5.6 주의사항](#opus-56-주의사항) 2번, [Fable 5.2 주의사항](#fable-52-주의사항) 1번). Opus 5.5·Fable 5.1·Sonnet 5.5·Haiku 5.5는 400이 나거나, 오류 없이 낡은 사고 블록이 모델에 들어가 과금됩니다([Opus 5.5 주의사항](#opus-55-주의사항) 3번, [Fable 5.1 주의사항](#fable-51-주의사항) 3번). 지시나 도구를 바꿔야 하면 이력을 고치지 말고 대화 중 시스템 메시지로 보냅니다.

- 뒤의 네 모델(Opus 5.5·Fable 5.1·Sonnet 5.5·Haiku 5.5)은 결과가 하나로 정해지지 않으므로 두 경우를 모두 처리합니다. 릴리스 노트는 Fable 5.1이 2026-08-31 이후에 새로 만든 계정에서 400이라고 적습니다. Amazon Bedrock과 Google Cloud(Google managed)에서는 네 모델 모두 각 플랫폼에서 Claude를 2026-08-31 이후에 처음 쓴 계정·프로젝트는 400이고, 그 전에 처음 쓴 계정·프로젝트에서는 두 경우 중 어느 쪽이든 나올 수 있습니다
- 개별 요청이 어느 쪽으로 처리되는지는 시험으로 확인합니다. 네 모델 중 하나의 사고 블록이 든 대화에서 `system`을 바꾸고, beta `thinking-binding-controls-2026-08-01` 헤더를 붙여 `prefix_mismatch_behavior` 없이 같은 모델에 보냅니다. `bound to a different conversation` 400이면 그 요청은 검사에서 거절된 것이고, 200 응답의 `input_transformations`에 `thinking_mismatch_allowed` 항목이 있으면 오류 없이 지나간 것입니다. 200인데 `input_transformations`가 비어 있으면 검사에 걸린 블록이 없어 판정할 수 없으므로, 대화에 그 모델이 만든 사고 블록이 있는지 확인하고 다시 시험합니다. 시험 결과는 그 요청 하나에만 해당하고 이후 요청의 동작은 보장하지 않습니다
- 위 결과는 일반 Messages 요청에서 `prefix_mismatch_behavior`를 생략했을 때 기준입니다. Message Batches 항목은 생략하면 400 없이 블록이 빠지거나 일부 모델에서 그대로 통과하고, `"error"`를 명시하면 항목 결과가 `errored`입니다
- `prefix_mismatch_behavior`는 사고가 켜진 요청에서만 받습니다. 사고를 끈 요청(Sonnet 5.5의 `between_tools`, Haiku 5.5의 `disabled`)에 보내면 400입니다
- 릴리스로 `system`·`tools`가 바뀌어도 진행 중인 대화에는 마지막으로 성공한 요청의 값을 계속 보내고, 새 값은 새 대화부터 씁니다. 도구를 빼거나 안전 때문에 지시를 바꾸는 릴리스는 진행 중인 대화에도 적용하고, 이때도 이력을 고치지 않고 시스템 메시지를 덧붙입니다. 도구를 뺄 때는 그 메시지에 `tool_removal` 블록을 넣습니다. beta 헤더는 Amazon Bedrock과 Google Cloud(Google managed)에서는 `mid-conversation-tool-changes-2026-07-01`, 두 헤더를 모두 받는 플랫폼에서는 `inline-tools-2026-09-15`를 보냅니다
- 시크릿·개인정보·주입된 지시를 이력에서 지울 때는 그 글이 처음 나온 자리 뒤의 `thinking`·`redacted_thinking` 블록을 모두 지웁니다(`"drop_block"`은 저장된 이력에 블록을 남기므로 부족)

```python
class ConversationManager:
    def __init__(self, client: Anthropic, model: str, system: str):
        self.client = client
        self.model = model
        # system·tools는 세션 시작 시 동결 — 중간에 바꾸면 사고 블록 바인딩이 깨집니다
        self.system = system
        self.messages = []

    def send(self, user_message: str) -> str:
        # 기존 메시지는 수정·삭제하지 않고 추가만 합니다.
        # 턴별 리마인더가 필요하면 이력을 고치지 말고, user 턴 뒤에
        # 턴 한정 시스템 메시지({"role": "system", "clear_at": "next_user_message", ...},
        # beta 헤더 mid-conversation-system-clear-at-2026-08-21)를 덧붙입니다.
        self.messages.append({"role": "user", "content": user_message})

        response = self.client.messages.create(
            model=self.model,
            system=self.system,
            messages=self.messages,
            max_tokens=1024
        )

        self.messages.append({"role": "assistant", "content": response.content})
        return "".join(b.text for b in response.content if b.type == "text")

# 사용
conv = ConversationManager(client, "claude-opus-5-6", "격식체로 응답하세요")
print(conv.send("안녕하세요"))
print(conv.send("이전 대화를 요약해주세요"))
```

---

## Tool Use (Function Calling)

### 도구 정의

```python
tools = [
    {
        "name": "get_weather",
        "description": "Get the current weather for a location",
        "input_schema": {
            "type": "object",
            "properties": {
                "location": {
                    "type": "string",
                    "description": "City name"
                },
                "unit": {
                    "type": "string",
                    "enum": ["celsius", "fahrenheit"],
                    "description": "Temperature unit"
                }
            },
            "required": ["location"],
            "additionalProperties": False
        }
    }
]
```

### 기본 사용

```python
response = client.messages.create(
    model="claude-opus-5-6",
    messages=[{"role": "user", "content": "서울 날씨 알려줘"}],
    tools=tools,
    max_tokens=1024
)

# Tool use 처리 — stop_reason이 "tool_use"일 때만 실행한다.
# max_tokens·schema_enforcement_failed로 끝난 응답의 tool_use 블록은 입력이 불완전할 수 있다.
if response.stop_reason == "tool_use":
    # 한 assistant 턴에 tool_use 블록이 여러 개일 수 있다(병렬 도구 호출).
    # Anthropic 계약: 모든 tool_use의 결과(tool_result)를 '하나의 user 메시지'에 모아
    # 후속 호출을 1회만 한다. 블록마다 호출을 나누면 결과 누락으로 400이 난다.
    tool_results = []
    for block in response.content:
        if block.type == "tool_use":
            # 도구가 여러 개면 block.name으로 분기
            result = get_weather(**block.input)
            tool_results.append({
                "type": "tool_result",
                "tool_use_id": block.id,
                "content": json.dumps(result)
            })

    # 모든 tool_result를 하나의 user 메시지로 묶어 후속 호출 1회
    response2 = client.messages.create(
        model="claude-opus-5-6",
        messages=[
            {"role": "user", "content": "서울 날씨 알려줘"},
            {"role": "assistant", "content": response.content},
            {"role": "user", "content": tool_results}
        ],
        tools=tools,
        max_tokens=1024
    )
```

### Tool Choice

> ⚠️ **강제 `tool_choice`(`any`·`tool`)는 Opus 5.6·5.5, Sonnet 5.6·5.5, Fable·Mythos 5.1·5.2에서 400 `invalid_request_error`입니다.** Haiku 5.5, Fable 5, Opus 5, Sonnet 5와 그 이전 모델은 받습니다. Messages·Batches·토큰 카운트 엔드포인트 모두 해당합니다. 대안은 `auto` + 프롬프트에 쓸 도구를 명시 + 도구 정의에 `strict: true`이고, 스키마 준수 JSON만 필요하면 JSON outputs(`output_config.format`)를 씁니다. `strict: true`는 호출할 때 인자가 스키마를 따르게 할 뿐 호출 자체를 보장하지 않으므로, 도구를 써야 하는 조건은 지시문에 적습니다. CMEK 조직에서 Fable·Mythos 5.1·5.2는 structured outputs를 지원하지 않으므로 `strict`와 `output_config.format`을 빼고 지시문과 코드 검증으로 대신합니다. Opus 5.5는 CMEK 조직에서도 structured outputs를 지원하고, Opus 5.6·Sonnet 5.6은 CMEK 워크스페이스에서 JSON outputs의 스키마 컴파일 오류가 더 잦습니다([Opus 5.6 주의사항](#opus-56-주의사항) 3번). 특정 턴에만 도구 호출이 필수라면 최신 user 턴 뒤에 턴 한정 시스템 메시지로 요구하세요. `{"type": "none"}`은 이 모델들에서도 유효합니다.

```python
# 특정 도구 강제 — 위에 적은 모델은 400, Opus 5·Sonnet 5 이하와 Haiku 5.5 전용
response = client.messages.create(
    model="claude-opus-5",
    messages=[...],
    tools=tools,
    tool_choice={"type": "tool", "name": "get_weather"},
    max_tokens=1024
)

# 도구 사용 필수 — 위에 적은 모델은 400, Opus 5·Sonnet 5 이하와 Haiku 5.5 전용
response = client.messages.create(
    model="claude-opus-5",
    messages=[...],
    tools=tools,
    tool_choice={"type": "any"},  # 아무 도구나 사용해야 함
    max_tokens=1024
)

# 자동 (기본값) — 최신 모델에서 도구 사용을 유도하는 유일한 방법
response = client.messages.create(
    model="claude-fable-5-1",
    system="날씨를 물으면 get_weather 도구를 호출해 답하세요.",  # 쓸 도구를 지시문에 명시
    messages=[...],
    tools=tools,  # 스키마 준수 강제: 도구 정의에 "strict": True, 모든 객체에 "additionalProperties": False
    tool_choice={"type": "auto"},
    max_tokens=1024
)

# 도구 사용 금지 — 모든 모델에서 유효
response = client.messages.create(
    model="claude-fable-5-1",
    messages=[...],
    tools=tools,
    tool_choice={"type": "none"},
    max_tokens=1024
)
```

---

## 스트리밍

### 동기 스트리밍

```python
with client.messages.stream(
    model="claude-opus-5-6",
    messages=[{"role": "user", "content": "Hello"}],
    max_tokens=1024
) as stream:
    for text in stream.text_stream:
        print(text, end="", flush=True)
```

### 비동기 스트리밍

```python
from anthropic import AsyncAnthropic

client = AsyncAnthropic()

async def stream_response():
    async with client.messages.stream(
        model="claude-opus-5-6",
        messages=[{"role": "user", "content": "Hello"}],
        max_tokens=1024
    ) as stream:
        async for text in stream.text_stream:
            print(text, end="", flush=True)
```

### 이벤트 기반 스트리밍

```python
with client.messages.stream(
    model="claude-opus-5-6",
    messages=[{"role": "user", "content": "Hello"}],
    max_tokens=1024
) as stream:
    for event in stream:
        if event.type == "content_block_delta":
            if event.delta.type == "text_delta":
                print(event.delta.text, end="", flush=True)
        elif event.type == "message_stop":
            print("\n--- Done ---")
```

---

## Vision (이미지 분석)

### Base64 이미지

```python
import base64

with open("image.png", "rb") as f:
    image_data = base64.standard_b64encode(f.read()).decode("utf-8")

response = client.messages.create(
    model="claude-opus-5-6",
    messages=[
        {
            "role": "user",
            "content": [
                {"type": "text", "text": "이 이미지를 설명해주세요"},
                {
                    "type": "image",
                    "source": {
                        "type": "base64",
                        "media_type": "image/png",
                        "data": image_data
                    }
                }
            ]
        }
    ],
    max_tokens=1024
)
```

### URL 이미지

```python
response = client.messages.create(
    model="claude-opus-5-6",
    messages=[
        {
            "role": "user",
            "content": [
                {"type": "text", "text": "이 이미지를 설명해주세요"},
                {
                    "type": "image",
                    "source": {
                        "type": "url",
                        "url": "https://example.com/image.png"
                    }
                }
            ]
        }
    ],
    max_tokens=1024
)
```

---

## 에러 핸들링

```python
from anthropic import (
    APIError,
    APIStatusError,
    RateLimitError,
    APIConnectionError,
    AuthenticationError
)

try:
    response = client.messages.create(...)
except RateLimitError as e:
    # 재시도 로직
    logger.warning(f"Rate limited: {e}")
    raise
except AuthenticationError as e:
    # API 키 문제
    logger.error(f"Auth failed: {e}")
    raise
except APIConnectionError as e:
    # 네트워크 문제
    logger.error(f"Connection failed: {e}")
    raise
except APIStatusError as e:
    # 그 밖의 4xx·5xx 응답 (status_code는 여기에만 있음)
    logger.error(f"API error: {e.status_code} - {e.message}")
    raise
except APIError as e:
    # 기타 API 에러 (status_code가 없을 수 있음)
    logger.error(f"API error: {e.message}")
    raise
```

---

## 모델 선택

| 모델 | 가격 (입력/출력, MTok) | 용도 |
|------|----------------------|------|
| `claude-fable-5-2` | $8 / $40 | 최상위 — 최고 난도 추론·장기 자율 작업. 공식 권고는 "Opus 5.6의 높은 effort로도 평가 기준에 못 미칠 때". 캐시 읽기 $0.20(0.025배), 컨텍스트 1M / 출력 128K, API 기본 effort `high`(Claude Code는 `medium`), 컷오프 2026-06, 은퇴 하한 2027-11-09 ([주의사항](#fable-52-주의사항) 필독) |
| `claude-fable-5-1` | $10 / $50 | 이전 최상위(Active) — 캐시 읽기 $0.25, 컨텍스트 1M / 출력 128K, 컷오프 2026-06, 은퇴 하한 2027-09-01 ([주의사항](#fable-51-주의사항)) |
| `claude-fable-5` | $10 / $50 | 이전 버전(Active) — 캐시 읽기는 $1로 4배, 은퇴 하한 2027-06-09 |
| `claude-opus-5-6` | $4 / $20 | 기본 선택 — 장기 에이전틱 코딩·지식 작업. 공식 권고는 "대부분 워크로드는 Opus 5.6으로 시작". 캐시 읽기 $0.20(0.05배), 컨텍스트 1M / 출력 128K, 기본 effort `medium`, 컷오프 2026-10, 은퇴 하한 2027-12-21. 30일 데이터 보존 필수 ([주의사항](#opus-56-주의사항) 필독) |
| `claude-opus-5-5` | $4 / $20 | 이전 기본 선택(Active) — 30일 보존을 켤 수 없거나 Claude API의 Fast mode·300K 배치 출력이 필요할 때. 컷오프 2026-06, 은퇴 하한 2027-09-22 ([주의사항](#opus-55-주의사항)) |
| `claude-opus-5` | $5 / $25 | 이전 세대 — thinking을 끌 수 있고 강제 `tool_choice`가 되는 마지막 Opus ([주의사항](#opus-5-주의사항) 참조) |
| `claude-sonnet-5-6` | $2 / $10 | 균형 — 범위가 분명한 코딩·에이전트·기업 업무. 캐시 읽기 $0.10(0.05배), 컨텍스트 1M / 출력 128K, 기본 effort `medium`, 컷오프 2026-10, 은퇴 하한 2027-12-21. 사고를 끌 수 없음 ([주의사항](#sonnet-56-주의사항) 필독) |
| `claude-sonnet-5-5` | $2 / $10 | 이전 균형 모델(Active) — 사전 사고를 끄는 `between_tools`를 받는 유일한 모델([Thinking](#thinking-추론-제어) 참조). API 기본 effort `high`(Claude Code는 `medium`), 컷오프 2026-06, 은퇴 하한 2027-09-28 |
| `claude-sonnet-5` | $2 / $10 | 이전 세대 — 출시 할인가였으나 정가로 확정 (2026-08 확인, $3/$15 인상 미시행) |
| `claude-haiku-5-5` | $0.10 / $0.50 (프롬프트 10만 토큰 초과 시 $0.50 / $2.50) | 대량·저지연 — 분류·추출·라우팅·서브에이전트. 캐시 읽기 0.1배, 컨텍스트 1M / 출력 128K, 기본 effort `medium`, 컷오프 2026-06, 은퇴 하한 2027-10-07. Haiku 4.5와 요청 계약이 크게 다름([주의사항](#haiku-55-주의사항) 필독) |
| `claude-haiku-4-5` | $1 / $5 | 레거시 — 은퇴 하한 2026-10-15. 컨텍스트 200K / 출력 64K, effort 미지원 |

> 신규 코드는 위 표 기준. 레이트 리밋은 Opus 5.6과 5.5가 한 버킷을, Sonnet 5.6과 5.5가 한 버킷을 함께 씁니다. 다만 트래픽 증가 한도(ramp limit)는 모델마다 따로 있으므로 큰 트래픽은 나눠서 옮깁니다. Opus 5는 이들이나 Opus 4.x와 별도 버킷이고, Fable 5.2도 Fable 5.1·5가 함께 쓰는 한도와 별도입니다.

여러 모델을 오가는 시스템에서 지킬 것(Anthropic 모델 선택 글):

- 요청은 가장 엄격한 모델 기준으로 만듭니다: 이력 append-only, `tool_choice: auto` + strict 도구, 콘텐츠 블록은 `type`으로 읽기. 그러면 코드 수정 없이 단계를 상위·하위 모델로 옮길 수 있습니다
- 프롬프트 캐시는 모델마다 따로 쌓입니다. 대화 중 모델을 바꾸면 바꾼 첫 턴에 대화 전체의 캐시 쓰기 요금이 붙으므로, 전체 이력 대신 지금까지의 요약으로 새 모델의 대화를 엽니다
- 라우팅 규칙이 단순하면(단계 유형마다 모델 하나) 모델이 아니라 코드가 모델을 고릅니다

---

## Opus 5.6 주의사항

`claude-opus-5-6`(2026-12-21 출시)은 [Opus 5.5 주의사항](#opus-55-주의사항)의 계약(사고 끄기 불가, 강제 `tool_choice` 400, sampling·prefill 400)을 그대로 따르고, 5.5에서 모델 ID만 바꾸면 깨지는 변경이 여덟 가지 더 있습니다.

### 1. 30일 데이터 보존 필수

보존 요건을 못 맞추면 이 모델로 보내는 Claude API 요청이 모두 400입니다([데이터 보존 요건](#5-데이터-보존-요건)). Google Cloud(Google managed)는 무보존(ZDR) 사용을 승인받은 프로젝트가 아니면 데이터 공유를 켤 때까지 403입니다.

### 2. 이력 편집은 기본으로 400

사고 블록 앞의 `system`·`tools`·메시지가 바뀐 뒤 그 블록을 다시 보내면 400 `bound to a different conversation`입니다. 5.5에서 오류 없이 지나가던 요청도 걸리고, 빈 사고 블록을 빠뜨리거나 MCP 서버의 도구 목록이 바뀐 경우도 걸립니다. Message Batches 항목은 400 없이 그 블록이 빠질 수 있습니다. [대화 이력 관리](#대화-이력-관리)의 append-only 원칙으로 고칩니다. 당장 못 고치면 아래 설정으로 문제 블록만 버립니다. API가 설정을 저장하지 않으므로 그 대화의 이후 모든 요청에 헤더와 설정을 함께 보냅니다. 버린 블록의 추론이 사라져 출력 토큰이 늘 수 있습니다.

```python
response = client.beta.messages.create(
    model="claude-opus-5-6",
    betas=["thinking-binding-controls-2026-08-01"],
    thinking={"type": "adaptive", "block_binding": {"prefix_mismatch_behavior": "drop_block"}},
    messages=messages,
    max_tokens=16000
)
```

### 3. 구조화 출력의 `schema_enforcement_failed`

출력이 스키마와 어긋나면 드물게 HTTP 200 + `stop_reason: "schema_enforcement_failed"`가 옵니다(Amazon Bedrock은 400이나 스트림 `error` 이벤트). 과금되고 SDK가 재시도하지 않습니다.

```python
def extract(client: Anthropic, request: dict, retries: int = 1) -> dict:
    response = client.messages.create(**request)
    while response.stop_reason == "schema_enforcement_failed" and retries > 0:
        retries -= 1
        response = client.messages.create(**request)
    if response.stop_reason != "end_turn":
        # max_tokens·refusal 등은 같은 요청을 반복해도 풀리지 않는다
        raise RuntimeError(f"구조화 출력 실패: {response.stop_reason}")
    # 앞쪽 text 블록에는 끝나지 않은 JSON이 있을 수 있어 마지막 블록을 읽는다
    text = [b.text for b in response.content if b.type == "text"][-1]
    return json.loads(text)
```

- JSON 출력은 `end_turn`일 때만, strict 도구 호출은 `tool_use`일 때만 씁니다. 실패한 응답은 버리고 대화 이력에도 넣지 않습니다
- 다시 요청하면 이미 실행된 서버 도구가 또 실행될 수 있습니다. 위 재시도는 서버 도구가 없거나 다시 실행해도 되는 요청에만 씁니다
- 원문에 없을 수 있는 값은 필수로 두고 `null`을 허용합니다. `null`이 안 되면 모델이 지어내거나 스키마를 못 맞추고, 선택 필드로 두면 값이 있어도 건너뛸 수 있습니다
- `max_tokens`는 사고를 포함한 예상 출력의 약 2배로 잡습니다
- JSON 출력 스키마를 컴파일하는 단계에서 429(`schema_compilation_rate_limit_exceeded`)나 529가 날 수 있으므로 간격을 두고 재시도합니다. Google Cloud(Google managed)와 Amazon Bedrock은 429 대신 529를 돌려줍니다. 배치는 만료될 때까지 API가 재시도합니다
- 이 오류는 Google Cloud(Google managed)·Amazon Bedrock 요청, HIPAA 대응 설정을 켠 조직, CMEK 워크스페이스에서 더 잦으므로 요청 간격을 더 벌립니다
- 스트리밍은 이벤트 간격이 최대 30초까지 벌어지므로 짧은 유휴 타임아웃을 늘립니다

### 4. 비표준 스키마 키워드 400

JSON Schema에 없는 키워드는 대부분 400입니다. `nullable`은 `"type": ["string", "null"]`로 바꾸고, `enum`·`const`·`allOf`가 있으면 `anyOf`로 `{"type": "null"}`과 나눕니다. Pydantic `json_schema_extra`, Zod `.meta()`, MCP 서버 스키마가 넣는 키워드도 봅니다. Python·TypeScript SDK의 JSON 출력 도우미는 이런 키워드를 `description`으로 옮겨 주지만, strict 도구와 직접 쓴 스키마에는 그대로 남습니다.

### 5. `computer_20251124`는 Amazon Bedrock에서도 400

`computer_toolset_20260801`로 옮깁니다. 바꾸는 방법은 [Opus 5.5 주의사항](#4-computer_20251124-미지원-claude-apigoogle-cloud)과 같습니다.

### 6. 일부 MCP 서버 이름 400

MCP 커넥터에서 `localhost:8080`처럼 콜론 등이 든 이름은 거절됩니다. ASCII 영문·숫자·하이픈·밑줄로 된 짧은 이름은 안전합니다. `mcp_servers`와 `tools`의 이름을 함께 바꾸고, 진행 중인 대화라면 되돌려 보내는 `mcp_tool_use` 블록의 `server_name`도 바꿉니다(이력 편집에 해당).

### 7. Fast mode는 Google Cloud에서만

Claude Models on Google Cloud(Anthropic managed·Google managed) 밖에서 `speed: "fast"`를 보내면 오류입니다. $8 / $40이고 한도는 Opus 5.5와 함께 씁니다.

### 8. 배치 출력은 128K까지

`output-300k-2026-03-24` 헤더가 듣지 않아 `max_tokens`가 128,000을 넘으면 오류입니다.

### 요청은 성공하지만 결과가 바뀌는 것

- **사고 블록**: 5.6의 블록은 다른 모델이 읽지 못하고, 만든 계정이나 연결된 계정에서만 유효합니다. 5.6이 읽는 것은 Fable 5.2, Opus 5.5·5, Sonnet 5.6·5.5, Haiku 5.5, 그리고 Opus 4.8·Sonnet 5·Haiku 4.5와 그 이전 모델의 블록입니다(Fable 5.1·5는 못 읽음). 모델을 바꿨다 돌아올 수 있으면 이력을 그대로 보냅니다
- **서버 도구와 클라이언트 도구를 한 응답에서 부르는 일**이 늘었습니다. 이때 답하는 user 메시지는 `tool_result` 블록만으로 구성합니다
- **도구 결과 뒤의 시스템 메시지**는 소개하는 한 줄로 시작해야 무시되지 않습니다("This app received the following while you were working.", 사용자의 말이면 "The user sent the following message while you were working.")
- **압축 요약**이 5.5보다 깁니다. `max_tokens`를 16,000 이상(`xhigh`·`max`는 64,000 이상)으로 잡습니다
- **컨텍스트 편집**(beta)이 오래된 도구 결과를 지우기 전에 주던 경고가 없습니다
- **속도 메모**: API가 모델의 쓰기 속도를 알리는 문장을 시스템 프롬프트에 덧붙입니다. 끌 수 없고 과금되지 않지만 컨텍스트 창과 작업 예산에 들어갑니다

### 기타

- 요청당 strict 도구 256개까지(5.5는 20개)
- 안전장치 거절 범주는 `cyber`·`cryptanalysis`·`bio`·`frontier_llm`·`reasoning_extraction`·`general_harms`입니다([refusal 처리](#4-refusal-처리--fallback-구성)). 사전학습 연구, 암호·수학 연구, 일부 생물학 요청은 5.5보다 자주 거절됩니다. `general_harms`·`reasoning_extraction` 거절은 서버측 폴백이 재시도하지 않습니다
- Amazon Bedrock은 `bedrock-runtime`의 `global.anthropic.claude-opus-5-6`만 됩니다. Google Cloud(Google managed)는 전역이나 다중 리전 엔드포인트를 씁니다(리전 엔드포인트 미제공). Microsoft Foundry는 Anthropic 호스팅만 되고, 5.6 배포를 새로 만들어 배포 이름을 모델 ID로 보냅니다
- 프롬프트 캐시 최소 512 토큰, 5분 캐시 쓰기 $5·1시간 $8, 배치 $2 / $10. Priority Tier 미지원
- 프롬프트 작성 요령은 `writing-prompts` 스킬 참조

---

## Sonnet 5.6 주의사항

`claude-sonnet-5-6`(2026-12-21 출시)은 강제 `tool_choice`·sampling·prefill이 400인 점은 Sonnet 5.5와 같습니다. [Opus 5.6 주의사항](#opus-56-주의사항)의 2~6번과 8번이 그대로 적용되고, 30일 보존 의무는 없습니다. 여기에 세 가지가 더 다릅니다.

### 1. 사고 끄기 불가

`between_tools`도 400입니다. `thinking`을 생략하고 `low`에서 시작하며, 사고가 `max_tokens`에 포함되므로 여유를 더합니다(코딩·에이전트·문서 약 16,000, 분류기·채팅 약 1,024). SDK는 `max_tokens`가 21,333을 넘으면 스트리밍을 요구합니다. 그래도 느리면 Sonnet 5.5나 Haiku 5.5를 씁니다.

### 2. 사고 블록으로 시작하는 응답

사고를 끄고 쓰던 코드는 API 오류 없이 깨질 수 있습니다. 블록을 위치가 아니라 `type`으로 고릅니다.

### 3. 조언자 도구(beta)의 조합

Sonnet 5.5 조언자는 400입니다. Sonnet 5.6, Opus 5.6·5.5·5, Fable·Mythos 5 계열을 씁니다.

### 요청은 성공하지만 결과가 바뀌는 것

- **기본 effort**가 `high`에서 `medium`으로 내려갔습니다. `high`를 유지하려면 명시합니다
- **사고 블록**: 5.6의 블록은 Sonnet 5.6과 Opus 5.6만 읽고, 만든 계정이나 연결된 계정에서만 유효합니다. 5.6이 읽는 것은 Sonnet 5.5, Opus 5.5·5, Haiku 5.5, 그리고 Opus 4.8·Sonnet 5·Haiku 4.5와 그 이전 모델의 블록입니다(Opus 5.6·Fable 계열은 못 읽음)
- 컨텍스트 편집 경고와 속도 메모는 Opus 5.6과 같습니다

### 기타

- `fallbacks: "default"`는 `cyber`·`frontier_llm` 거절을 Sonnet 5로, `bio`·`cryptanalysis` 거절을 Sonnet 5.5로 보내고, `general_harms`·`reasoning_extraction`은 재시도하지 않습니다. 지원 플랫폼은 [refusal 처리](#4-refusal-처리--fallback-구성)에 있습니다
- Amazon Bedrock은 `bedrock-runtime`의 `global.anthropic.claude-sonnet-5-6`입니다. Google Cloud(Google managed)는 전역이나 다중 리전 엔드포인트를 씁니다(리전 엔드포인트 미제공). Microsoft Foundry는 배포할 때 호스팅 방식을 고르고, 기본값인 Azure 호스팅은 일부 기능을 지원하지 않습니다
- 5분 캐시 쓰기 $2.50·1시간 $4, 배치 $1 / $5
- 프롬프트 작성 요령은 `writing-prompts` 스킬 참조

---

## Opus 5.5 주의사항

`claude-opus-5-5`(2026-09-22 출시)는 Opus 5에서 모델 ID만 바꾸면 깨지는 변경이 네 가지입니다. 앞의 세 가지는 Fable 5.1과 같습니다.

### 1. thinking 끄기 불가

Opus 5는 effort `high` 이하에서 `thinking: {"type": "disabled"}`를 받았지만, Opus 5.5는 `disabled`와 `{"type": "enabled", "budget_tokens": N}` 모두 400입니다. 필드를 생략하거나 `{"type": "adaptive"}`를 보내고, 사고를 끄던 자리는 effort를 낮춥니다. 응답이 `thinking` 블록으로 시작할 수 있으므로 블록은 `type`으로 고르고, 도구 루프에서는 `thinking` 블록을 수정 없이 되돌려 보냅니다.

### 2. 강제 tool_choice 400

`tool_choice`의 `any`·`tool`은 400입니다(토큰 카운트 엔드포인트 포함). `auto`와 `none`만 됩니다. 대안은 [Tool Choice](#tool-choice) 절과 같습니다.

### 3. 사고 블록의 모델·대화 결합

- **읽을 수 있는 블록**: Opus 5.5는 Opus 5, Sonnet 5.5, Haiku 5.5, 그리고 Opus 4.8·Sonnet 5·Haiku 4.5와 그 이전 모델의 블록을 읽지만 Opus 5.6·Sonnet 5.6·Fable·Mythos 블록은 못 읽습니다. Opus 5.5 블록을 읽는 다른 모델은 Opus 5.6, Sonnet 5.6, Fable·Mythos 5.1과 5.2입니다. 못 읽는 블록은 API가 드롭하고 과금하지 않으며, beta `thinking-binding-controls-2026-08-01`을 보내면 드롭 내역이 `input_transformations`로 보고됩니다.
- **이력 편집 금지**: 사고 블록 앞의 `system`·`tools`·이전 메시지가 바뀐 뒤 그 블록을 다시 보내면 400이 나거나 오류 없이 지나갑니다(Fable 5.1·Sonnet 5.5·Haiku 5.5도 같음. 계정·플랫폼별 조건과 확인 방법은 [대화 이력 클래스](#대화-이력-클래스)). 오류가 없으면 그 블록이 모델에 들어가 과금됩니다. 결과를 하나로 고정하려면 같은 beta 헤더와 `thinking.block_binding.prefix_mismatch_behavior`를 매 요청에 명시합니다(`"error"`는 항상 400, `"drop_block"`은 드롭). 명시하지 않으면 400 오류를 처리하고, 헤더만 보낸 채(헤더는 모델이 받는 내용을 바꾸지 않음) 응답 `input_transformations`의 `thinking_mismatch_allowed` 항목으로 모델에 들어간 낡은 블록을 모니터링합니다.
- 실무 요건은 [대화 이력 관리](#대화-이력-관리)의 append-only 원칙이고, 지시·도구 변경은 대화 중 시스템 메시지로 합니다.

### 4. `computer_20251124` 미지원 (Claude API·Google Cloud)

Claude API와 Google Cloud에서는 `computer_toolset_20260801` 툴셋만 받고 `computer_20251124`를 선언하면 400입니다. beta 헤더를 빼고 `tools` 항목을 `{"type": "computer_toolset_20260801"}`로 바꾼 뒤, 에이전트 루프를 멤버 `tool_use` 블록·배치 액션·결과의 `toolset_name`에 맞게 고칩니다. Amazon Bedrock에서는 기존 도구가 Opus 5와 같이 계속 동작합니다.

### 5. 요청은 성공하지만 모양이 바뀌는 것

- **도구 사이 텍스트**: [Thinking](#thinking-추론-제어) 절의 진행 업데이트 설명대로 `thinking` 블록으로 옵니다. 기본 `omitted`에서 비어 있으므로 진행 문구를 보여 주던 앱은 `display`를 설정합니다.
- **기본 effort `medium`**: `effort`를 생략하면 Opus 5의 `high`가 아니라 `medium`으로 실행됩니다. 같은 effort에서도 사고가 더 많으니 `max_tokens`를 넉넉히 둡니다.
- **안전장치 범주 추가**: 사이버 분류기에 더해 생물 분류기가 돌고, 널리 쓰이는 암호를 깨려는 연구는 `cryptanalysis`로, 응답 본문에 내부 추론을 재현하라는 요청은 `reasoning_extraction`으로 거절될 수 있습니다. 거절은 HTTP 200 + `stop_reason: "refusal"`이고 `stop_details.category`에 범주가 옵니다. 출력 전 거절이라도 `bio`·`frontier_llm`·`reasoning_extraction` 범주는 과금되고, 레이트 리밋에는 범주와 관계없이 포함됩니다([과금 규칙](#4-refusal-처리--fallback-구성)). `fallbacks: "default"`(beta `server-side-fallback-2026-07-01`)로 범주별 권장 모델에 재시도하되, `reasoning_extraction` 거절은 서버 폴백이 재시도하지 않고 그대로 돌려줍니다. 추론이 필요하면 응답 안에 쓰게 하지 말고 `display: "summarized"`로 요약된 thinking을 읽습니다.

### 기타

- 프롬프트 캐시 최소 512 토큰, 캐시 읽기 $0.20/MTok(기본 입력의 0.05배), 5분 캐시 쓰기 $5·1시간 $8, 배치 $2 / $10
- `xhigh`·`max`에서는 `max_tokens`를 64K부터 잡는 것이 공식 권장 시작값입니다. `max_tokens`는 사고와 응답 텍스트를 합친 상한입니다
- Priority Tier 미지원(Opus 4.8은 지원)
- Message Batches API는 beta `output-300k-2026-03-24`로 출력 300K까지
- Fast mode는 2026-10-15부터 정식 제공: `speed: "fast"`만 보내고 beta 헤더는 불필요(보내도 동작). Messages API는 Claude API·Claude Models on Google Cloud(Anthropic managed)·Microsoft Foundry(Azure 호스팅. `claude-opus-5-5-fast` 모델을 배포하고 `speed`는 생략), Managed Agents는 Claude API와 Claude Models on Google Cloud(Anthropic managed). $8 / $40, Batch·Priority Tier와 병용 불가
- 메시지별 effort(beta), 대화 중 시스템 메시지, 작업 예산(task budgets), 요청 시 압축(beta `compact-2026-09-04`)을 지원합니다. 요청 시 압축은 남긴 턴의 사고 블록을 조건부로 유효하게 유지해 대화 결합 제약과 함께 쓰기 좋습니다. 작업 예산(`output_config.task_budget`)은 권고 값이라 API가 예산에서 멈추지 않습니다. 강제 상한은 `max_tokens`이고, 예산이 너무 빠듯하면 모델이 일찍 멈추거나 단계를 건너뜁니다
- 프롬프트 작성 요령은 `writing-prompts` 스킬 참조

---

## Fable 5.2 주의사항

`claude-fable-5-2`(2026-11-09 출시)는 [Fable 5.1 주의사항](#fable-51-주의사항)의 계약(thinking 상시 켜짐, 강제 `tool_choice` 400, refusal과 폴백, 30일 보존, prefill 400)을 그대로 따르고, 5.1에서 모델 ID만 바꾸면 깨지는 변경이 네 가지 더 있습니다.

### 1. 이력 편집 400이 모든 계정에 적용

사고 블록 앞의 `system`·`tools`·이전 메시지를 바꾼 뒤 블록을 다시 보내면, 5.1은 오류 없이 지나갈 수 있지만 5.2는 모든 계정에서 400 `The block is bound to a different conversation`입니다. 일반 Messages 요청에서 `prefix_mismatch_behavior`를 생략했을 때 기준이고, Message Batches 항목은 이 400이 나지 않습니다([대화 이력 클래스](#대화-이력-클래스)). 5.1에서 오류가 없었던 코드도 [대화 이력 관리](#대화-이력-관리)의 append-only 원칙으로 시험합니다. 고치는 동안의 임시방편은 beta `thinking-binding-controls-2026-08-01` + `thinking.block_binding.prefix_mismatch_behavior: "drop_block"`이고, 버려진 사고를 다시 하느라 출력 토큰이 늘어납니다.

### 2. 사고 블록은 5.2와 Opus 5.6만 읽음

5.2는 Fable 5.1·5, Opus 5.5·5, Sonnet 5.5, Haiku 5.5, 그리고 Opus 4.8·Sonnet 5·Haiku 4.5와 그 이전 모델의 블록을 읽지만 Opus 5.6·Sonnet 5.6의 블록은 못 읽습니다. 5.2 블록을 읽는 것은 Fable 5.2·Mythos 5.2·Opus 5.6뿐입니다. 라우터나 폴백(Fable 5.1·Opus 5·Opus 4.8)이 대화를 다른 모델로 옮기면 그 블록은 버려집니다. 요청은 성공하고 버려진 블록은 과금되지 않습니다. 5.2 블록은 만든 계정이나 연결된 계정에서만 쓰이고, 다른 계정이 보내면 같은 방식으로 버려집니다(Claude API·Google Cloud Google managed에서 위 beta 헤더를 쓰면 `input_transformations`에 `organization_binding_mismatch`).

### 3. `computer_20251124` 400 (Amazon Bedrock 제외)

`computer_toolset_20260801`로 옮깁니다. 바꾸는 방법은 [Opus 5.5 주의사항](#4-computer_20251124-미지원-claude-apigoogle-cloud)과 같습니다.

### 4. advisor 도구(beta)

실행자가 5.2·Mythos 5.2이면 조언자도 둘 중 하나여야 하고 그 밖은 400입니다. 조언은 암호화된 `advisor_redacted_result` 블록으로 오므로 조언 평문을 읽던 코드는 고칩니다. 도구 정의가 바뀌므로 새 대화에서 적용합니다.

### 기타

- 가격 $8 / $40, 5분 캐시 쓰기 $10·1시간 $16, 캐시 읽기 $0.20(0.025배), 배치 $4 / $20, 캐시 최소 512 토큰. Anthropic 운영 서비스에서 `inference_geo: "us"`는 1.1배
- effort 기본값 `high`(Opus 5.6·5.5는 `medium`) → [effort 가이드](#effort-가이드)
- Fast mode 정식 제공: `speed: "fast"`, $16 / $80, beta 헤더 불필요. Claude API·Google Cloud(Anthropic managed·Google managed)·Microsoft Foundry(Anthropic 호스팅, 모델 ID `claude-fable-5-2-fast`로 배포하고 `speed`는 생략). Bedrock에는 없고 Batch·Priority Tier와 병용 불가
- Priority Tier 미지원. 요청 한도는 Fable 5.1·5와 별도
- CMEK 조직은 structured outputs(`strict`·`output_config.format`)를 못 씁니다
- 프롬프트 작성 요령은 `writing-prompts` 스킬 참조

---

## Fable 5.1 주의사항

`claude-fable-5-1`은 API 동작이 Opus 계열과 다르고, Fable 5에서 옮겨올 때 깨지는 지점도 있습니다. 아래를 반드시 처리하세요.

### 1. thinking 파라미터 생략 (항상 켜짐)

```python
# ❌ 400 에러
thinking={"type": "disabled"}
thinking={"type": "enabled", "budget_tokens": 10000}

# ✅ 생략(기본 adaptive) 또는 명시적 adaptive + effort로 깊이 제어
response = client.messages.create(
    model="claude-fable-5-1",
    output_config={"effort": "high"},
    messages=[...],
    max_tokens=16000
)
```

`temperature`/`top_p`/`top_k`도 400 — 프롬프트로 제어합니다([API 버전과 SDK](#api-버전과-sdk)).

### 2. 강제 tool_choice 400 (Fable 5 → 5.1 파괴적 변경)

`tool_choice={"type": "any"}`와 `{"type": "tool", "name": ...}`은 400 `invalid_request_error`입니다. `auto` + 지시문 + `strict: true` 또는 JSON outputs(`output_config.format`)로 대체하세요. 자세한 내용은 [Tool Choice](#tool-choice) 절에 있습니다.

### 3. 사고 블록 바인딩 (Fable 5 → 5.1 파괴적 변경)

- **단방향 호환**: 5.1은 Opus 5.5·Opus 5·Fable 5·Mythos 5, 그리고 Opus 4.8·Sonnet 5·Haiku 4.5와 그 이전 모델의 블록을 읽습니다. 5.1의 블록을 읽는 것은 Fable·Mythos 5.1과 5.2뿐입니다. 못 읽는 블록은 API가 조용히 드롭하고 과금하지 않습니다.
- **이력 편집 금지**: 사고 블록 앞의 `system`·`tools`·이전 메시지를 바꾼 뒤 그 블록을 다시 보내면 400 `The block is bound to a different conversation`이거나, 400 없이 블록이 모델에 들어가 과금됩니다(계정·플랫폼별 조건과 확인 방법은 [대화 이력 클래스](#대화-이력-클래스)). 결과를 하나로 고정하려면 이력을 append-only로 유지하거나, beta `thinking-binding-controls-2026-08-01`과 `thinking.block_binding.prefix_mismatch_behavior`를 매 요청에 명시합니다. 어느 쪽도 적용하지 않으면 두 경우를 모두 처리합니다.
- 허용되는 조작은 선두 사고 블록 연속 제거, 서버측 compaction·context editing, `cache_control` 이동, effort 변경입니다.
- 실무 요건은 [대화 이력 관리](#대화-이력-관리)의 append-only 원칙입니다. 사고 블록은 받은 그대로(빈 블록 포함) 되돌려 보내세요.

### 4. refusal 처리 + fallback 구성

Safety classifier가 요청을 거절할 수 있습니다(HTTP 200 + `stop_reason: "refusal"`). `response.content[0]`를 무조건 읽는 코드는 깨집니다. `fallbacks="default"`로 거절 카테고리별 권장 모델 자동 재실행을 구성하세요. 폴백 대상은 **Opus 4.8과 Opus 5**입니다.

```python
response = client.beta.messages.create(
    model="claude-fable-5-1",
    max_tokens=16000,
    betas=["server-side-fallback-2026-07-01"],
    fallbacks="default",       # 거절 시 같은 호출 내 자동 재시도 (Opus 5)
    messages=[...],
)

if response.stop_reason == "refusal":
    handle_refusal()          # 체인 전체가 거절한 경우
else:
    print("".join(b.text for b in response.content if b.type == "text"))
```

출력 전 거절의 과금은 범주에 따라 다릅니다. `stop_details.category`가 `bio`·`frontier_llm`·`reasoning_extraction`이면 실행한 모델의 요율로 과금되고, `cyber`·`cryptanalysis`·`general_harms`·`null`이면 과금되지 않습니다. 레이트 리밋에는 어느 쪽이든 포함됩니다. 폴백을 쓰면 과금 대상 거절(위 세 범주이거나 스트리밍 도중의 거절)은 폴백 요청과 별도로 청구되고, 폴백 크레딧은 폴백 요청의 캐시 미스 비용만 보상합니다. 과금 범주는 바뀔 수 있으므로 [Refusals and fallback pricing](https://platform.claude.com/docs/en/build-with-claude/refusals-and-fallback/pricing)을 확인하세요.

서버측 폴백은 Claude API와 Claude Models on Google Cloud(Anthropic managed)의 베타입니다. 다른 플랫폼에서는 클라이언트가 다른 모델로 다시 보냅니다. 폴백으로 지정할 수 있는 모델은 요청한 모델마다 다르고, 목록에 없는 모델을 넣으면 요청이 거절됩니다.

| 요청한 모델 | 지정할 수 있는 폴백 |
|------|------|
| Fable 5.2 | Fable 5.1, Opus 5, Opus 4.8 |
| Fable 5.1·5 | Opus 5, Opus 4.8 |
| Opus 5.6 | Opus 5.5, Opus 5, Opus 4.8 |
| Opus 5.5 | Opus 5, Opus 4.8 |
| Opus 5 | Opus 4.8 |
| Sonnet 5.6 | Sonnet 5.5, Sonnet 5 |
| Sonnet 5.5 | Sonnet 5 |
| Haiku 5.5 | 없음 |

### 5. 데이터 보존 요건

Fable·Mythos 계열과 Opus 5.6은 30일 데이터 보존이 필수입니다. 표준 보존 조직은 할 일이 없고, 무보존(ZDR) 조직은 아래 중 하나를 갖추지 않으면 이 모델들로 보내는 Claude API 요청이 **모두 400**입니다. Google Cloud(Google managed)의 Opus 5.6은 무보존 사용을 승인받은 프로젝트가 아니면 데이터 공유를 켤 때까지 403입니다. 요청 본문에 문제가 없는데 400이 나면 오류 문구의 `data retention enabled`를 보고 보존 설정부터 확인합니다.

- 워크스페이스에 30일 보존을 켬. 설정은 그 워크스페이스의 모든 모델에 적용되므로 ZDR이 필요한 작업은 다른 워크스페이스에 둡니다
- Enterprise Frontier Safeguards(베타)의 ZDR을 승인받아 설정함
- 기존(Legacy) ZDR로 쓰도록 허용됨. Fable·Mythos는 Anthropic의 명시 승인이 필요하고, Opus 5.6은 조직의 자격을 확인합니다

### 6. 미지원 기능

- **Priority Tier 미지원** (Fable 5는 지원)
- **Fast mode 미지원** — Opus 5.5와 Fable·Mythos 5.2는 정식 제공, Opus 5.6은 Google Cloud에서만, Opus 5는 연구 프리뷰(beta `fast-mode-2026-02-01` 필요). Opus 4.8의 Fast mode는 2026-11-30에 제거되어 `speed: "fast"` 요청은 오류를 반환
- **300K 출력 배치 베타 미지원** — `output-300k-2026-03-24` 헤더의 지원 모델 목록에 없음

### 7. 신규 베타

| 기능 | 베타 헤더 | 용도 |
|------|----------|------|
| 메시지별 effort | `mid-conversation-output-config-2026-07-01` | `messages` 안 `role: "system"` 항목에 `output_config: {effort}`만 실어 보내면 다음 user 턴부터 적용. 프롬프트 캐시 유지 |
| 턴 한정 시스템 메시지 | `mid-conversation-system-clear-at-2026-08-21` | `role: "system"` + `clear_at: "next_user_message"`. 다음 user 메시지가 생기면 렌더링을 멈추되 배열에는 남겨 그대로 재전송 — 토큰 비용 0, 캐시·사고 블록 유지. 이력을 고치지 않고 턴별 리마인더를 주는 공식 수단 |
| 진행 업데이트 수신 | `thinking-display-updates-2026-08-18` | `thinking={"display": "updates"}` — 추론은 숨기고 도구 호출 직전 진행 업데이트만 텍스트로 받음 |

### 기타

- 마지막 assistant 턴 prefill 400
- raw chain of thought는 절대 반환 안 됨 — `display: "summarized"`로 요약만 수신
- 프롬프트 캐시 최소 512 토큰, 캐시 읽기 $0.25/MTok (기본 입력의 0.025배)
- 도구 호출 사이의 사용자 대상 텍스트는 Opus 5에서 `text` 블록이었으나 5.1은 진행 업데이트 `thinking` 블록으로 옵니다. 기본값 `omitted`이면 빈 블록입니다
- 프롬프트 작성 요령은 `writing-prompts` 스킬 참조

---

## Opus 5 주의사항

`claude-opus-5`(2026-07 GA)는 Opus 4.8의 요청 형태를 대부분 유지하지만, 다음을 확인하세요.

### 1. thinking 기본값 변경 (파괴적)

`thinking` 생략 시 Opus 4.8은 사고 없이 실행됐지만 **Opus 5는 adaptive thinking으로 실행**됩니다. `max_tokens`는 사고+응답 합산 하드 리밋이므로, 사고 없이 돌던 워크로드는 응답이 잘릴 수 있어 재검토가 필요합니다. `thinking: {"type": "disabled"}`는 effort `high` 이하에서만 허용되고 `xhigh`/`max` 조합은 400입니다(요청 단위 검증). 공식 권고는 끄는 대신 thinking을 켠 채 effort를 낮추는 것 — 끄면 도구 호출이 평문으로 유출되거나 `<thinking>` 태그가 새는 결함이 있습니다.

### 2. refusal 처리 + 기본 폴백

사이버보안 분류기가 탑재되어 거절 시 HTTP 200 + `stop_reason: "refusal"`이 반환됩니다. `fallbacks: "default"`(beta `server-side-fallback-2026-07-01`)를 쓰면 거절 카테고리별 권장 폴백 모델로 자동 재실행됩니다 — 모델 목록을 직접 유지하는 구형 배열(`server-side-fallback-2026-06-01`)보다 권장:

```python
response = client.beta.messages.create(
    model="claude-opus-5",
    max_tokens=16000,
    betas=["server-side-fallback-2026-07-01"],
    fallbacks="default",
    messages=[...],
)
```

### 3. 미지원 기능

- **web fetch 도구 미지원** — 사용 중이면 대안 필요 (web search는 지원)
- **Priority Tier 미지원**

### 기타

- 프롬프트 캐시 최소 512 토큰 (4.8은 1,024) — 짧은 프롬프트도 캐시 가능해짐
- 대화 중 도구 변경: beta `mid-conversation-tool-changes-2026-07-01` (`tool_addition`/`tool_removal` 블록 + `defer_loading`, 캐시 보존)
- 프롬프팅 요령(검증 지시 삭제, 위임 상한, 장황함 대응)은 `writing-prompts` 스킬 참조

---

## Haiku 5.5 주의사항

`claude-haiku-5-5`(2026-10-07 출시)는 Haiku 4.5에서 모델 ID만 바꾸면 깨지는 변경이 다섯 가지입니다. Haiku 4.5는 사고를 요청할 때만 생각했지만 5.5는 기본으로 생각하므로, 4.5용 코드는 대부분 이 절에 걸립니다.

### 1. 수동 사고 예산 400

`thinking={"type": "enabled", "budget_tokens": N}`은 400입니다. 생략하거나 `{"type": "adaptive"}`를 보내고 `output_config.effort`로 사고량을 정합니다(기본 `medium`). `thinking={"type": "disabled"}`는 effort `high` 이하에서만 받고, 사고를 끄면 메시지별 effort 변경과 `thinking.block_binding`이 400입니다.

```python
# ❌ Haiku 4.5 방식 — 5.5에서 400
thinking={"type": "enabled", "budget_tokens": 8000}

# ✅ 적응형 사고 + effort. 사고가 max_tokens에 포함되므로 짧은 분류도 여유를 둔다
response = client.messages.create(
    model="claude-haiku-5-5",
    max_tokens=1024,
    output_config={"effort": "low"},
    messages=[{"role": "user", "content": "긍정/부정/중립 중 한 단어로 분류: ..."}],
)
answer = next(b.text for b in response.content if b.type == "text")  # 첫 블록이 thinking일 수 있음
```

### 2. sampling 파라미터 400

`temperature`·`top_p`·`top_k`를 모두 뺍니다. API `2026-10-21`에서는 기본값을 보내도 400입니다([API 버전과 SDK](#api-버전과-sdk)). 분류 경로의 `temperature=0`은 구조화 출력이나 enum 필드 도구로 바꿉니다.

### 3. assistant prefill 400

사고를 끈 요청에서도 마지막 assistant 턴은 400입니다. 형식 강제는 구조화 출력(`output_config.format`, Amazon Bedrock은 미지원이라 도구), 서두 생략은 시스템 프롬프트, 이어 쓰기는 user 메시지로 옮깁니다.

### 4. `computer_20250124` 미지원 (Claude API·Google Cloud)

`computer_toolset_20260801` 툴셋만 받습니다. `computer-use-2025-01-24` 헤더를 빼고, 툴셋과 함께 보내면 400인 `fine-grained-tool-streaming-2025-05-14` 헤더도 지웁니다. 루프는 멤버 `tool_use` 블록의 `name`·`toolset_name`으로 분기합니다. 브라우저 사용 도구(`browser_toolset_20260801`)도 새로 지원합니다.

### 5. 이력 편집 시 사고 블록 무효

사고 블록 앞의 `system`·`tools`·이전 메시지를 바꾼 뒤 그 블록을 다시 보내면 400이 나거나, 오류 없이 그 블록이 모델에 들어가 과금됩니다(계정·플랫폼별 조건과 확인 방법은 [대화 이력 클래스](#대화-이력-클래스)). `thinking.block_binding.prefix_mismatch_behavior`를 명시한 요청은 어느 계정에서든 그 설정대로 검사합니다. 사고를 끈 요청(`disabled`)에 이 필드를 보내면 400입니다. [대화 이력 관리](#대화-이력-관리)의 append-only 원칙을 지키고 지시 변경은 대화 중 시스템 메시지(베타 헤더 불필요)로 합니다.

### 요청은 성공하지만 결과가 바뀌는 것

- 응답이 `thinking` 블록으로 시작할 수 있고, 사고 텍스트는 기본으로 비어 옵니다(4.5는 요약 반환). 블록은 `type`으로 고르고, 텍스트가 빈 블록도 지우지 않고 그대로 돌려보냅니다. 요약이 필요하면 `display: "summarized"`
- 같은 텍스트가 약 30% 많은 토큰이 됩니다. `count_tokens`를 `claude-haiku-5-5`로 다시 돌리고 `max_tokens`·비용 추정을 재검토합니다
- 사고 블록은 만든 계정(또는 연결된 계정)에서만 유효합니다. 다른 계정으로 재전송하면 API가 블록을 버리고 추론 없이 답합니다
- 강제 `tool_choice`(`any`·`tool`)는 받지만 응답이 도구 호출로 시작하고 `thinking` 블록이 없습니다

### 기타

- 가격은 프롬프트 길이로 갈립니다. 10만 토큰 이하 $0.10/$0.50, 초과 $0.50/$2.50, 캐시 읽기는 입력가의 0.1배
- 컨텍스트 1M / 출력 128K(4.5는 200K / 64K), 프롬프트 캐시 최소 512 토큰(4.5는 4,096)
- 안전 분류기 거절(`cyber`·`bio`·`frontier_llm`·`reasoning_extraction`·`general_harms`)이 새로 생겼고 **서버 측 폴백이 없습니다**. `fallbacks`를 보내지 말고 클라이언트에서 `stop_reason: "refusal"`을 처리합니다. 추론을 답변에 쓰라는 지시(`<thinking>`·`<reasoning>` 태그 등)는 `reasoning_extraction` 거절을 부르므로 지웁니다
- Priority Tier 미지원
- 프롬프팅 요령(검색 날짜, 조기 종료, 검증, 챗봇 지시 유지)은 `writing-prompts` 스킬 참조

---

## Usage 정보

```python
response = client.messages.create(...)

usage = response.usage
print(f"Input tokens: {usage.input_tokens}")
print(f"Output tokens: {usage.output_tokens}")
```

과금된 출력 토큰 가운데 사고에 쓴 양은 `usage.output_tokens_details.thinking_tokens`로 봅니다(`output_tokens`에 이미 포함).

---

## 참고 자료

- [Messages API Reference](https://platform.claude.com/docs/en/api/messages)
- [API 버전 2026-10-21 이전 안내서](https://platform.claude.com/docs/en/api/migration-2026-10-21) — Messages API의 파괴적 변경 3건과 SDK 메이저별 변경
- [API versions](https://platform.claude.com/docs/en/api/versioning) — 버전 선택과 플랫폼별 지원 범위
- [Adaptive Thinking Guide](https://platform.claude.com/docs/en/build-with-claude/thinking/adaptive)
- [Effort Parameter](https://platform.claude.com/docs/en/build-with-claude/effort)
- [Preserved Thinking](https://platform.claude.com/docs/en/build-with-claude/preserved-thinking) — 사고 블록의 모델 호환표와 이력 편집 검사
- [Structured Outputs on Later Models](https://platform.claude.com/docs/en/build-with-claude/structured-outputs/later-models) — Opus 5.6·Sonnet 5.6의 스키마 규칙
- [What's new in Claude Opus 5.6](https://platform.claude.com/docs/en/models/opus-5-6/whats-new-opus-5-6)
- [Opus 5.6 Migration Guide](https://platform.claude.com/docs/en/models/opus-5-6/migration-guide) — 출발 모델을 고르면 그 모델용 단계만 보여 줌
- [What's new in Claude Sonnet 5.6](https://platform.claude.com/docs/en/models/sonnet-5-6/whats-new-sonnet-5-6)
- [Sonnet 5.6 Migration Guide](https://platform.claude.com/docs/en/models/sonnet-5-6/migration-guide)
- [Claude Opus 5.5](https://platform.claude.com/docs/en/models/opus-5-5/overview)
- [What's new in Claude Fable 5.2](https://platform.claude.com/docs/en/models/fable-5-2/whats-new-fable-5-2)
- [Fable 5.2 Migration Guide](https://platform.claude.com/docs/en/models/fable-5-2/migration-guide)
- [What's new in Claude Fable 5.1](https://platform.claude.com/docs/en/models/fable-5-1/whats-new-fable-5-1)
- [Fable 5.1 Migration Guide](https://platform.claude.com/docs/en/models/fable-5-1/migration-guide)
- [Introducing Claude Fable 5](https://platform.claude.com/docs/en/about-claude/models/introducing-claude-fable-5)
- [Claude Opus 5](https://platform.claude.com/docs/en/models/opus-5/overview)
- [Refusals and Fallback](https://platform.claude.com/docs/en/build-with-claude/refusals-and-fallback)
- [Tool Use Guide](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview)
- [Vision Guide](https://platform.claude.com/docs/en/build-with-claude/vision)
