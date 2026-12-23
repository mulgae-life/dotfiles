---
name: llm-api-guide
description: LLM API(OpenAI, Anthropic) 연동 코드 구현 가이드. 프롬프트 내용 작성은 범위 밖입니다. OpenAI API 연동해줘, Claude API 사용해줘, LLM 호출 코드 작성해줘 요청 시. SDK 초기화, 스트리밍, tool calling, 에러 핸들링 등 LLM API 코드 구현 시 반드시 참조.
---

# LLM API 개발 가이드

LLM API(OpenAI, Anthropic) 연동 **코드** 구현 가이드. 프롬프트 **내용**(톤·구조) 작성은 범위 밖.

---

## Quick Start

### API 선택 가이드

```
OpenAI
├── Responses API (권장) ← Reasoning 모델, Tool Calling, CoT 유지
└── Chat Completions API ← 레거시, 단순 대화

Anthropic
└── Messages API ← 유일한 선택
```

---

## TL;DR

| 항목 | OpenAI (Responses API) | Anthropic (Messages API) |
|------|------------------------|--------------------------|
| **엔드포인트** | `/v1/responses` | `/v1/messages` |
| **Instructions** | `input` 첫 `developer` 메시지(유지할 규칙) 또는 `instructions` 파라미터(GPT-6.2부터 한 턴짜리 지시용, 캐시 대상 아님) | `system` 파라미터 |
| **입력** | `input` (문자열 또는 메시지 배열) | `messages` 배열 |
| **Reasoning** | `reasoning: {effort}` (GPT-6 기본 `medium`. GPT-6.3 Astra·6.2 Astra·6.2 Sol·6 Astra·6.1 Sol은 `none`·`minimal` 미지원이고 도구 호출은 Responses 전용 → 5.6에서 none 쓰던 곳은 `low`부터, 6.1 Terra는 `none`~`max` 지원이지만 도구 호출은 Responses 전용, 6 Sol·Luna는 `none`~`max` 지원이고 Chat Completions 함수 호출은 `none`에서만; 5.6 신규 `reasoning.mode: "pro"`·`reasoning.context`는 6에서도 유효. 6.3 Astra는 `pro`와 Ultrafast를 받지 않고 지속 추론 베타를 따로 둠) | adaptive thinking + `output_config.effort` (4.6+ / Opus 5.6·5.5, Sonnet 5.6, Fable 5·5.1·5.2는 항상 켜짐. 기본 effort는 Opus 5.6·5.5, Sonnet 5.6, Haiku 5.5가 `medium`이고 나머지는 `high`. `budget_tokens`는 Haiku 4.5 등 구모델 전용) |
| **스트리밍** | `stream: true` | `stream: True` |
| **대화 유지** | `previous_response_id` (HTTP에서 응답을 저장하지 않는 `store: false`·ZDR 구성은 이전 `output` 항목을 순서대로 다시 보냄. GPT-6.2 이후 모델은 대화 중간에 앞선 입력을 고치거나 메시지를 지우거나 `safety_identifier`를 바꾸면 추론 항목이 입력에서 빠짐) | 직접 메시지 이력 관리 (선택: 메시지 스레드 beta `message-threads-2026-08-12`는 서버가 이력을 잠시 보관해 새 메시지만 보내게 하지만, 5분 동안 요청이 없으면 만료되므로 원본 이력은 클라이언트가 계속 유지) |

---

## 구현 패턴 참조

| 주제 | 핵심 원칙 | 상세 가이드 |
|------|----------|------------|
| 클라이언트 초기화 | 앱 수명주기로 관리, 요청마다 생성 금지 | `references/common-patterns.md` |
| Message Roles | system/user/assistant 역할 분리, 우선순위 준수 | 각 API references |
| Reasoning | OpenAI: `reasoning.effort`, Anthropic: adaptive thinking + `output_config.effort` | 각 API references |
| 스트리밍 | SSE 기반, 청크 조립 + 에러 핸들링 | `references/common-patterns.md` |
| 에러 핸들링 | 타입별 분기 + 지수 백오프 재시도 | `references/common-patterns.md` |
| 대화 이력 | OpenAI: `previous_response_id`(HTTP에서 응답을 저장하지 않는 구성은 이전 `output` 항목 재전송), Anthropic: 수동 메시지 배열 관리 | 각 API references |
| Tool Calling | 함수 스키마 정의 + 호출 결과 전달 루프 | 각 API references |
| 출력 검증 | Pydantic/구조화 출력으로 LLM 응답 파싱 | `references/common-patterns.md` |
| 프롬프트 캐싱 | 정적 prefix + 동적 suffix 배치 | `references/common-patterns.md` |

---

## 체크리스트

### 필수

- [ ] 클라이언트 초기화: 앱 수명주기로 관리 (요청마다 생성 금지)
- [ ] API 키: 환경변수 사용 (하드코딩 금지)
- [ ] 에러 핸들링: RateLimitError, APIStatusError, APIError 처리. `status_code`는 `APIStatusError`에서만 읽음
- [ ] 타임아웃 설정
- [ ] Anthropic API 버전: SDK 기본값(Python 2.x·TypeScript 1.x는 `2026-10-21`)과 직접 지정한 헤더 확인. `2026-10-21`이면 `temperature`·`top_p`·`top_k`를 보내지 않음 → [API 버전과 SDK](references/anthropic-messages-api.md#api-버전과-sdk)

### 권장

- [ ] 스트리밍: 긴 응답은 스트리밍 사용
- [ ] Reasoning effort: 작업 복잡도에 맞게 설정
- [ ] 대화 이력: `previous_response_id` (OpenAI. HTTP에서 `store: false`·ZDR이면 이전 `output` 항목을 암호화된 추론 항목까지 순서대로 재전송) 또는 수동 관리 (Anthropic)

---

## 상세 가이드

- **[openai-responses-api.md](references/openai-responses-api.md)** - OpenAI Responses API 상세
- **[anthropic-messages-api.md](references/anthropic-messages-api.md)** - Anthropic Messages API 상세
- **[common-patterns.md](references/common-patterns.md)** - 공통 패턴 (초기화, 에러, 스트리밍, SSE)

---

## 참고 자료

### OpenAI

- [Responses API Reference](https://platform.openai.com/docs/api-reference/responses)
- [Reasoning Models Guide](https://platform.openai.com/docs/guides/reasoning)
- [Function Calling Guide](https://platform.openai.com/docs/guides/function-calling)
- [Using GPT-6.3](https://developers.openai.com/api/docs/guides/latest-model/gpt-6.3-astra) ⭐ 최신 · [GPT-6.3 Astra 모델 페이지](https://developers.openai.com/api/docs/models/gpt-6.3-astra) · [Persistent reasoning](https://developers.openai.com/api/docs/guides/persistent-reasoning) · [Audio understanding](https://developers.openai.com/api/docs/guides/audio-understanding) · [Video understanding](https://developers.openai.com/api/docs/guides/tools-video-understanding)
- [Using GPT-6.2](https://developers.openai.com/api/docs/guides/latest-model/gpt-6.2-astra) · [GPT-6.2 Astra 모델 페이지](https://developers.openai.com/api/docs/models/gpt-6.2-astra) · [GPT-6.2 Sol 모델 페이지](https://developers.openai.com/api/docs/models/gpt-6.2-sol) · [Keep the prefix unchanged](https://developers.openai.com/api/docs/guides/keep-prefix-unchanged)
- [Using GPT-6 (6·6.1 전용 원문)](https://developers.openai.com/api/docs/guides/latest-model/gpt-6-astra) · [GPT-6 Astra 모델 페이지](https://developers.openai.com/api/docs/models/gpt-6-astra) · [GPT-6.1 Sol 모델 페이지](https://developers.openai.com/api/docs/models/gpt-6.1-sol) · [GPT-6.1 Terra 모델 페이지](https://developers.openai.com/api/docs/models/gpt-6.1-terra) · [GPT-6 Sol 모델 페이지](https://developers.openai.com/api/docs/models/gpt-6-sol) · [GPT-6 Luna 모델 페이지](https://developers.openai.com/api/docs/models/gpt-6-luna)
- [Using the latest model](https://developers.openai.com/api/docs/guides/latest-model)
- [Prompt guidance](https://developers.openai.com/api/docs/guides/prompt-guidance)
- [GPT-5.6 Prompting Guide](https://developers.openai.com/api/docs/guides/prompt-guidance-gpt-5p6.md) (이전 세대)
- [Upgrading to GPT-5.6 Sol](https://developers.openai.com/api/docs/guides/upgrading-to-gpt-5p6-sol) — 마이그레이션 공식 절차
- [Using GPT-5.6](https://developers.openai.com/api/docs/guides/latest-model?model=gpt-5.6)

### Anthropic

- [Messages API Reference](https://platform.claude.com/docs/en/api/messages)
- [API 버전 2026-10-21 이전 안내서](https://platform.claude.com/docs/en/api/migration-2026-10-21) — Messages API의 파괴적 변경 3건과 SDK 메이저별 변경
- [API versions](https://platform.claude.com/docs/en/api/versioning) — 버전 선택과 플랫폼별 지원 범위
- [Adaptive Thinking Guide](https://platform.claude.com/docs/en/build-with-claude/thinking/adaptive) (Claude 5 세대)
- [What's new in Claude Opus 5.6](https://platform.claude.com/docs/en/models/opus-5-6/whats-new-opus-5-6) ⭐ 최신 Opus — 5.5에서 깨지는 변경 8건(30일 데이터 보존·이력 편집 400·`schema_enforcement_failed`·비표준 스키마 키워드 등)
- [Opus 5.6 Migration Guide](https://platform.claude.com/docs/en/models/opus-5-6/migration-guide) — 출발 모델별 단계
- [What's new in Claude Sonnet 5.6](https://platform.claude.com/docs/en/models/sonnet-5-6/whats-new-sonnet-5-6) ⭐ 최신 Sonnet — 5.5에서 깨지는 변경 9건(사고 끄기 불가 등), 기본 effort `medium`
- [Sonnet 5.6 Migration Guide](https://platform.claude.com/docs/en/models/sonnet-5-6/migration-guide) — 사고를 끄고 쓰던 코드의 용도별 조언
- [Claude Opus 5.5](https://platform.claude.com/docs/en/models/opus-5-5/overview) — 도구 사이 텍스트의 `thinking` 블록 이동, 강제 `tool_choice` 400
- [What's new in Claude Haiku 5.5](https://platform.claude.com/docs/en/models/haiku-5-5/whats-new-haiku-5-5) — 첫 Haiku effort, 프롬프트 길이별 두 요율
- [Haiku 5.5 Migration Guide](https://platform.claude.com/docs/en/models/haiku-5-5/migration-guide) — Haiku 4.5에서 옮길 때 깨지는 변경 5건(`budget_tokens`·sampling·prefill·`computer_20250124`·이력 편집)
- [What's new in Claude Fable 5.2](https://platform.claude.com/docs/en/models/fable-5-2/whats-new-fable-5-2) ⭐ 최신 Fable — 5.1에서 깨지는 변경 4건(이력 편집 400 전 계정·사고 블록 단방향·`computer_20251124`·advisor)
- [Fable 5.2 Migration Guide](https://platform.claude.com/docs/en/models/fable-5-2/migration-guide) — 기본 effort `high`, 별도 요청 한도, 30일 보존
- [Prompting Claude Fable 5.2](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2) — 생각 줄이기 지시 무효·코드 소유권·위임·쌓인 경고 대응
- [Message threads](https://platform.claude.com/docs/en/build-with-claude/message-threads) — 서버 측 대화 보관 beta, 5분 만료라 클라이언트 원본 유지
- [What's new in Claude Fable 5.1](https://platform.claude.com/docs/en/models/fable-5-1/whats-new-fable-5-1) — 사고 블록 바인딩·신규 베타 3종
- [Fable 5.1 Migration Guide](https://platform.claude.com/docs/en/models/fable-5-1/migration-guide) — 강제 `tool_choice` 400 등 파괴적 변경 3건과 체크리스트
- [Prompting Claude Fable 5.1](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-1) — effort 재측정·행동 변화 대응 지시문
- [Introducing Claude Fable 5](https://platform.claude.com/docs/en/about-claude/models/introducing-claude-fable-5) — refusal/fallback·30일 보존 등 통합 시 필독
- [Claude Opus 5](https://platform.claude.com/docs/en/models/opus-5/overview) — thinking 기본 켜짐·`fallbacks: "default"`·web fetch 미지원 등 통합 시 필독
- [Tool Use Guide](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview)
