# Claude 4.x (Haiku 4.5) 특화 기법

대상 모델: `claude-haiku-4-5` (스냅샷 `claude-haiku-4-5-20251001`)

## 목차
- [작성 체크리스트](#작성-체크리스트)
- [계약](#계약)
- [기본 원칙](#기본-원칙)
- [Haiku 4.5](#haiku-45)

> Haiku 4.5는 확장 사고만 쓰고 effort를 지원하지 않는다. Claude 5 세대 처방(de-prescribe, 검증 지시 삭제, `between_tools`, append-only 이력)은 넣지 않는다 → Claude 5 세대는 [claude-5-specifics.md](claude-5-specifics.md).
>
> 근거: 전용 프롬프팅 문서가 없어 공식 [Prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)(현역 모델 공통), 모델 개요, 마이그레이션·thinking 문서를 따른다. 모범 사례 문서는 특정 모델 이름이 붙은 기법을 "그 모델에서 측정된 것"으로 보고 다른 모델에는 평가 후 적용하라고 한다.

---

## 작성 체크리스트

- [ ] **명시적 지시**: 원하는 동작을 구체적으로 쓴다. 기본 이상의 범위·기능을 원하면 수식어로 명시한다("Include as many relevant features and interactions as possible")
- [ ] **실행과 제안 구분**: "Can you suggest some changes..."는 제안만 할 수 있다 → 실행을 원하면 "Change this function..."처럼 동사로 지시
- [ ] **이유 제공**: 규칙에 "왜"를 붙인다
- [ ] **예시 점검**: 세부까지 따라 하므로 예시가 원하는 동작과 정확히 맞는지 확인
- [ ] **강조 수위**: "CRITICAL: You MUST use this tool" 같은 공격적 표현 대신 "Use this tool when..." (Opus 4.5·4.6에서 측정된 과잉 반응이라 Haiku 4.5는 평가 후 적용)
- [ ] **출력 형식**: "하지 마라"보다 원하는 형식을 긍정형으로("Your response should be composed of smoothly flowing prose paragraphs.")
- [ ] **긴 자료 배치**: 긴 문서는 위, 질문은 끝 → [long-context.md](long-context.md)
- [ ] **사고량**: `thinking: {type: "enabled", budget_tokens: N}`으로 조절(`adaptive`는 400). 사고를 켜면 prefill·강제 `tool_choice`를 쓸 수 없고 `temperature`·`top_k`도 막힌다
- [ ] **sampling**: `temperature`와 `top_p`는 둘 중 하나만(둘 다 400. API `2026-10-21`은 sampling 전부 400)
- [ ] **크기**: 컨텍스트 200K·출력 64K

---

## 계약

| 항목 | Haiku 4.5 |
|------|-----------|
| **상태·은퇴** | Active (legacy), **2026-10-15 이후** |
| **현행 후속** | Haiku 5.5 (2026-10-07) |
| **컨텍스트/출력** | 200K / 64K |
| **가격 (MTok)** | $1 / $5 |
| **지식 컷오프** | 2025-02 |
| **사고** | 확장만. `adaptive` 400 |
| **effort** | 미지원 |
| **sampling** (API `2023-06-01`) | 사고를 끈 요청에서 허용. 사고 중에는 `temperature`·`top_k` 불가, `top_p`는 0.95~1만. `temperature`·`top_p` 동시 지정은 항상 400 |
| **prefill** | 사고를 끈 요청에서만 |
| **강제 `tool_choice`** | 사고를 끈 요청에서만 |
| **캐시 최소** | 4,096 토큰 |
| **이미지** | 표준(1568px) |
| **컨텍스트 인식** | 지원 |

- API `2026-10-21`에서는 `temperature`·`top_p`·`top_k`를 보내면 기본값이어도 400이다. sampling에 기대던 요청은 `2023-06-01`에 남기거나, 파라미터를 빼고 원하는 출력을 프롬프트와 구조화 출력으로 다시 설계한다.
- 은퇴 날짜는 "이 날짜 이전에는 은퇴하지 않음"이라는 공식 약속이다. 약속 날짜가 이미 지났으므로 새 통합이면 모델 수명을 먼저 확인한다.
- 후속 Haiku 5.5는 요청 계약이 크게 달라([claude-5-specifics.md](claude-5-specifics.md#haiku-55-차이점)) 모델 ID만 바꾸면 깨진다. 후속 모델로 바꾸는 판단은 사용자 몫이고, 프롬프트 작성 요청만으로 대상 모델을 바꾸지 않는다.

---

## 기본 원칙

[공식, Prompting best practices — 현역 모델 공통 절]

### 명시적 지시와 맥락

4.x 세대는 정확한 지시 이행에 맞춰 훈련됐다. "기대 이상"의 동작을 원하면 명시적으로 요청한다.

```text
Create an analytics dashboard. Include as many relevant features and interactions as possible. Go beyond the basics to create a fully-featured implementation.
```

규칙에는 이유를 붙인다. "NEVER use ellipses"보다 아래가 낫다.

```text
Your response will be read aloud by a text-to-speech engine, so never use ellipses since the text-to-speech engine will not know how to pronounce them.
```

### 행동 기본값 (실행 ↔ 신중)

제품이 원하는 쪽 하나만 넣는다.

```text
<default_to_action>
By default, implement changes rather than only suggesting them. If the user's intent is unclear, infer the most useful likely action and proceed, using tools to discover any missing details instead of guessing. Try to infer the user's intent about whether a tool call (e.g., file edit or read) is intended or not, and act accordingly.
</default_to_action>
```

```text
<do_not_act_before_instructions>
Do not jump into implementation or change files unless clearly instructed to make changes. When the user's intent is ambiguous, default to providing information, doing research, and providing recommendations rather than taking action. Only proceed with edits, modifications, or implementations when the user explicitly requests them.
</do_not_act_before_instructions>
```

### 출력 형식과 문체

- 4.x 이후 모델은 더 간결하고 직접적이며, 도구 호출 뒤 요약을 건너뛸 수 있다. 요약이 필요하면: "After completing a task that involves tool use, provide a quick summary of the work you've done."
- 형식은 긍정형으로 지시하고, 필요하면 XML 태그로 형식을 지정한다("Write the prose sections of your response in <smoothly_flowing_prose_paragraphs> tags.")

### 장기 작업과 컨텍스트 인식

Haiku 4.5는 남은 컨텍스트(토큰 예산)를 추적한다. 압축이나 외부 메모리 저장을 제공하는 하네스라면 이를 알려 조기 마무리를 막는다.

```text
Your context window will be automatically compacted as it approaches its limit, allowing you to continue working indefinitely from where you left off. Therefore, do not stop tasks early due to token budget concerns. As you approach your token budget limit, save your current progress and state to memory before the context window refreshes. Always be as persistent and autonomous as possible and complete tasks fully, even if the end of your budget is approaching. Never artificially stop any task early regardless of the context remaining.
```

여러 컨텍스트 창에 걸친 작업은 구조화된 상태 파일(예: `tests.json`)과 자유 형식 진행 메모(`progress.txt`)를 함께 두고, git으로 체크포인트를 남긴다.

### 사고가 꺼져 있을 때

`thinking`을 생략하면 사고 없이 실행된다. 사고 없이 단계적 추론이 필요하면 `<thinking>`·`<answer>` 태그로 추론과 최종 답을 나누는 수동 CoT를 쓴다. 사고를 켠 경우에는 손으로 쓴 단계 계획보다 "think thoroughly" 같은 일반 지시가 대체로 낫다.

---

## Haiku 4.5

이 스킬이 다루는 Claude 모델 중 유일하게 effort와 적응형 사고를 쓰지 않고, prefill을 받는다.

- **사고**: 확장 사고만. `thinking: {type: "enabled", budget_tokens: N}`으로 켜고, `adaptive`는 400. 공식 마이그레이션 문서는 코딩·추론 작업에서 확장 사고를 켜면 성능이 크게 오른다고 권한다. 확장 사고는 프롬프트 캐시 효율에 영향을 준다
- **도구 사이 사고(interleaved thinking) 미지원**: 공식 thinking 문서 원문은 "Claude Haiku 4.5 does not support interleaved thinking."이다. 도구 결과마다 사고 블록이 이어진다고 가정하지 않는다
- **effort 미지원**: `output_config.effort`를 보내지 않는다. 사고량은 `budget_tokens`, 응답 길이는 프롬프트로 조절한다
- **prefill**: 사고를 끈 요청에서만 마지막 assistant 턴을 미리 채울 수 있다. 다만 후속 모델(4.6 이후 전부)에서는 400이므로, 모델 교체 가능성이 있으면 Structured Outputs와 시스템 프롬프트 지시로 쓰는 편이 옮기기 쉽다

| 목적 | prefill 예 |
|------|-----------|
| JSON으로 바로 시작 | `{"role": "assistant", "content": "{"}` |
| XML 섹션으로 시작 | `{"role": "assistant", "content": "<analysis>"}` |
| 캐릭터 유지 | `{"role": "assistant", "content": "[캐릭터명]"}` |
| 서두 없이 목록부터 | `{"role": "assistant", "content": "1."}` |

prefill은 짧게 두고 공백으로 끝내지 않는다(끝 공백은 API 오류). 지시만으로 충분한 작업에는 쓰지 않는다.

- **문체**: "Claude 4 models have a more concise, direct communication style." 요약·설명이 더 필요하면 명시한다
- **컨텍스트**: 컨텍스트 인식을 지원하므로 압축 하네스라면 [장기 작업](#장기-작업과-컨텍스트-인식)의 스니펫을 쓴다
- **캐시 최소 4,096 토큰**: 짧은 시스템 프롬프트는 캐시되지 않는다
- **거절**: `stop_reason: "refusal"`을 처리한다
