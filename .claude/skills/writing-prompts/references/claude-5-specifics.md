# Claude 5 세대 (Opus 5.6 · Sonnet 5.6 · Opus 5.5 · Fable 5.2 · Fable 5.1 · Sonnet 5.5 · Haiku 5.5 · Opus 5 · Fable 5 · Sonnet 5) 특화 기법

## 목차
- [작성 체크리스트](#작성-체크리스트)
- [핵심 특징](#핵심-특징)
- [프롬프트 작성 시 하드 제약](#프롬프트-작성-시-하드-제약)
- [De-prescribe: 4.x와 반대 방향](#de-prescribe-4x와-반대-방향)
- [권장 스니펫](#권장-스니펫)
- [Effort 상호작용](#effort-상호작용)
- [Opus 5 차이점](#opus-5-차이점)
- [Sonnet 5.5 · Sonnet 5 차이점](#sonnet-55--sonnet-5-차이점)
- [Haiku 5.5 차이점](#haiku-55-차이점)
- [4.x 프롬프트 마이그레이션 체크리스트](#4x-프롬프트-마이그레이션-체크리스트)
- [Fable 5 → 5.1 델타 체크리스트](#fable-5--51-델타-체크리스트)
- [Fable 5.1 → 5.2 델타 체크리스트](#fable-51--52-델타-체크리스트)
- [Opus 5 → 5.5 델타 체크리스트](#opus-5--55-델타-체크리스트)
- [Opus 5.5 → 5.6 델타 체크리스트](#opus-55--56-델타-체크리스트)
- [Sonnet 5.5 → 5.6 델타 체크리스트](#sonnet-55--56-델타-체크리스트)
- [요약](#요약)

모델 ID마다 볼 절은 [SKILL.md의 표](../SKILL.md#대상-모델-확정)가 정합니다. 모든 모델이 작성 체크리스트에서 시작하고, 나머지 절은 아래처럼 함께 적용합니다.

- **Fable 5.1·5**: 본문(핵심 특징~[Effort 상호작용](#effort-상호작용))은 Fable 5.1 기준이고 Fable 5에도 적용됩니다. 5.1 전용 항목은 그때마다 표기합니다
- **Fable 5.2**: 본문에 [Fable 5.1 → 5.2 델타](#fable-51--52-델타-체크리스트)를 더해 적용합니다. 본문의 5.1 전용 처방은 5.2 공식 가이드에 다시 나오지 않으므로 증상이 보일 때만 시험합니다
- **Opus 5·5.5·5.6**: 본문 대신 [Opus 5 차이점](#opus-5-차이점)에서 출발합니다. 5.5는 [Opus 5 → 5.5 델타](#opus-5--55-델타-체크리스트)를, 5.6은 거기에 [Opus 5.5 → 5.6 델타](#opus-55--56-델타-체크리스트)까지 더해 적용합니다
- **Sonnet 5·5.5**: [Sonnet 5.5 · Sonnet 5 차이점](#sonnet-55--sonnet-5-차이점)
- **Sonnet 5.6**: 쓰던 프롬프트를 먼저 돌려 보고 [Sonnet 5.5 → 5.6 델타](#sonnet-55--56-델타-체크리스트)를 봅니다
- **Haiku 5.5**: [Haiku 5.5 차이점](#haiku-55-차이점)
- **Haiku 4.5**: 이 문서 대신 [claude-4-specifics.md](claude-4-specifics.md)
- **Mythos 5.2·5.1·5** (`claude-mythos-5-2`·`claude-mythos-5-1`·`claude-mythos-5`): 표에 없는 모델이므로 [목록 밖 모델 규칙](../SKILL.md#대상-모델-확정)을 따릅니다

모델별 영문 스니펫 원문: [claude-5-snippets.md](claude-5-snippets.md) — [Opus 5.6](claude-5-snippets.md#opus-56) · [Sonnet 5.6](claude-5-snippets.md#sonnet-56) · [Opus 5.5](claude-5-snippets.md#opus-55) · [Fable 5.2](claude-5-snippets.md#fable-52) · [Fable 5.1](claude-5-snippets.md#fable-51) · [Sonnet 5.5](claude-5-snippets.md#sonnet-55) · [Haiku 5.5](claude-5-snippets.md#haiku-55) · [Fable 5](claude-5-snippets.md#fable-5) · [Opus 5](claude-5-snippets.md#opus-5) · [Sonnet 5](claude-5-snippets.md#sonnet-5)

## 작성 체크리스트

**공통 (Claude 5 세대 전체)**
- [ ] **De-prescribe**: 절차 열거 대신 목표·제약·이유 서술 (과잉 지시는 품질 저하)
- [ ] **Prefill 금지**: 400 에러 → Structured Outputs(`output_config.format`)로 대체
- [ ] **`budget_tokens`·sampling 제거**: `thinking: {type: "enabled"}`와 기본값이 아닌 `temperature`·`top_p`·`top_k`는 400(API `2026-10-21`은 기본값도 400)
- [ ] **"사고 과정 서술" 지시 제거**: `reasoning_extraction` refusal 유발(출력 전 거절도 과금, 권장 폴백 모델이 없어 프롬프트를 고쳐야 함) → 추론은 `display: "summarized"` thinking 블록에서 읽기. 흔한 원인: 답 앞에 적게 하는 `<thinking>`·`<reasoning>`·스크래치패드 절, JSON 출력·도구 입력의 `reasoning`·`thinking`·`trace` 필드, 추론 로그·비공개 메모, 추론을 원문 그대로 달라는 요청. 시스템 프롬프트·스킬·도구 설명과, 태그 안에 추론을 보여 주는 예시·이전 assistant 턴까지 점검. 짧은 설명·근거·한 일의 요약 요청은 무방
- [ ] `output_config.effort`: 모델별 API 기본값(Opus 5.6·5.5, Sonnet 5.6, Haiku 5.5는 `medium`, 나머지는 `high`. Claude Code에서는 Fable 5.2·Sonnet 5.5도 `medium`)에서 시작해 전 레벨 재측정 (레벨 이름이 모델 간 같은 사고량이 아님). `xhigh`·`max`는 측정된 품질 이득이 있을 때만. 모델별 단서는 [Effort 상호작용](#effort-상호작용)
- [ ] 장기 자율 런: 진행 보고 근거화 + 메모리 파일 → [권장 스니펫](#권장-스니펫)
- [ ] Long context 문서 배치 (맨 위)

**모델별** (대상 모델 행만 적용)
- [ ] **thinking 끄기**: Opus 5.6·5.5, Sonnet 5.6, Fable 5.2·5.1·5는 끌 수 없음 → "생각하지 말고 바로 답하라"류 규칙 삭제, 사고량은 effort로(Sonnet 5.6은 `between_tools`도 400 → [델타](#sonnet-55--56-델타-체크리스트)). Opus 5·Haiku 5.5는 effort `high` 이하에서만 `disabled`. Sonnet 5는 `disabled` 허용. Sonnet 5.5는 `disabled` 400 → 응답 전 사고만 끄는 `between_tools`(effort `high` 이하, 도구 사이 진행 업데이트는 계속 옴)
- [ ] **강제 `tool_choice` 금지** (Opus 5.6·5.5, Sonnet 5.6·5.5, Fable 5.2·5.1): `any`/`tool`은 400 → `auto` + 지시문 + `strict: true` (`strict`는 호출 자체를 보장하지 않음)
- [ ] **대화 이력 append-only** (Opus 5.6·5.5, Sonnet 5.6·5.5, Fable 5.2·5.1, Haiku 5.5): 턴별 리마인더는 턴 한정 시스템 메시지로, 이력·system·tools 사후 편집 금지 (편집으로 무효가 된 사고 블록을 다시 보내면 Fable 5.2·Opus 5.6·Sonnet 5.6은 `prefix_mismatch_behavior`를 생략한 일반 Messages 요청에서 모든 계정이 400)
- [ ] **구조화 출력** (Opus 5.6·Sonnet 5.6): 원문에 없을 수 있는 값은 필수로 두고 `null` 허용, 비표준 스키마 키워드 삭제, `schema_enforcement_failed` 처리 → [Opus 5.6 델타](#opus-55--56-델타-체크리스트)
- [ ] **증상별 처방** (Opus 5.6·Sonnet 5.6): 5.5용 프롬프트를 먼저 그대로 돌려 보고, 델타에 적힌 증상이 보일 때만 문구를 하나씩 추가
- [ ] **코드 소유권·위임·쌓인 경고·문체 규칙** (Fable 5.2): 증상별 처방과 구모델용 지시 재검토 → [Fable 5.1 → 5.2 델타](#fable-51--52-델타-체크리스트)
- [ ] **산문 밀도·범위·서식** (Fable 5.1): 문장이 길고 단락이 적으면 "mannered prose" 정의문, 요청 밖 수정·과다 테스트 커밋을 막는 지시문, 구모델용 서식 금지 규칙은 언제 서식이 적절한지로 교체
- [ ] **작업 범위** (Sonnet 5.5): 낮은 effort의 중간 확인, 높은 effort의 요청 밖 추가물·과잉 점검은 공식 스니펫으로 → [Sonnet 차이점](#sonnet-55--sonnet-5-차이점)
- [ ] **범위 명시** (Sonnet 5): 지시를 문자 그대로 적용하므로 넓게 적용할 지시는 범위를 명시
- [ ] **검색·완주·검증** (Haiku 5.5): 검색 도구에는 오늘 날짜, 긴 프롬프트의 `low`에서 생기는 조기 종료·검증 생략은 공식 스니펫으로 → [Haiku 5.5 차이점](#haiku-55-차이점)

## 핵심 특징

Fable 5·5.1은 **지시 따르기가 매우 강해**, 4.x에서 필요했던 상세 열거식 지시가 오히려 품질을 떨어뜨립니다. 공식 가이드의 전제도 "기존 Fable 5 프롬프트는 수정 없이 5.1에서 잘 동작한다"입니다.

### 4.x와의 차이
- **짧은 지시로 조향**: 행동 패턴을 열거하는 대신 원칙 한 문단이면 충분
- **긴 턴 기본**: 높은 effort에서 단일 요청 수 분, 자율 런 수 시간
- **병렬 서브에이전트 신뢰 가능**: 억제 가드레일 대신 위임 기준 명시
- **Safety classifier**: 사이버보안·생물학 도메인은 `stop_reason: "refusal"` 가능 (정상 200 응답)

## 프롬프트 작성 시 하드 제약

프롬프트/요청을 설계할 때 다음은 **작동하지 않거나 400 에러**입니다:

| 4.x 기법 | Fable 5·5.1 결과 | 대체 |
|----------|-------------|------|
| Prefilling (마지막 assistant 턴) | 400 에러 | Structured Outputs (`output_config.format`) 또는 시스템 프롬프트 지시 |
| `thinking: {budget_tokens}` | 400 에러 | `output_config.effort` (`low`~`max`) |
| `thinking: {type: "disabled"}` | 400 에러 (Opus 5.6·5.5, Sonnet 5.6·5.5도 동일. Opus 5·Haiku 5.5는 effort `high` 이하에서 허용, Sonnet 5는 허용) | `thinking` 파라미터 생략 (항상 adaptive). Sonnet 5.5에서 응답 전 사고만 끄려면 `between_tools`(effort `high` 이하). Sonnet 5.6은 `between_tools`도 400 |
| `temperature`/`top_p`/`top_k` | 400 에러 | 프롬프트로 변주 유도 (예: 4개 방향 제안 후 선택) |
| "think" 단어 회피 (Opus 4.5 팁) | 불필요 | thinking 상시 on이라 무의미 |
| **"사고 과정을 답변에 옮겨 써라"** | `reasoning_extraction` refusal 유발 | `thinking` 블록(`display: "summarized"`) 읽기 |
| 강제 `tool_choice` (`any`/`tool`) | Opus 5.6·5.5, Sonnet 5.6·5.5, Fable·Mythos 5.2·5.1에서 400 (`{"type":"none"}`은 유효). Haiku 5.5는 받지만 사고 없이 도구 호출로 시작 | `auto` + 지시문에 도구 명시 + 도구 정의 `strict: true`, 또는 JSON outputs(`output_config.format`) |

> ⚠️ 특히 마지막 항목: 기존 프롬프트의 reflection/show-your-thinking 지시("추론 과정을 먼저 서술한 후...")는 Fable 5에서 refusal → fallback 증가로 이어집니다. 마이그레이션 시 반드시 감사(audit)하세요.

## De-prescribe: 4.x와 반대 방향

Claude 4.x의 "명시적으로 요청하면 명시적으로 수행" 원칙은 Fable 5에서 **뒤집힙니다**:

❌ **4.x식 (Fable 5에서 품질 저하)**:
```
Step 1: Read the file. Step 2: Identify the bug. Step 3: Write a failing test.
Step 4: Fix the bug. Step 5: Run the test. Step 6: Summarize with sections
"Root Cause", "Fix", "Verification"...
```

✅ **Fable 5식 (목표 + 제약 + 이유)**:
```
Fix the login timeout bug. Users are getting logged out mid-checkout, which is
blocking the release. Verify the fix with a test before reporting done.
```

- 절차 열거 → 목표·성공 기준·제약 서술
- 구모델용 스캐폴딩("after every 3 tool calls, summarize...")은 제거 후 A/B 비교
- "왜"를 제공하면 스스로 관련 정보에 연결: `I'm working on [larger task] for [who]. They need [what it enables]. With that in mind: [request].`

## 권장 스니펫

공식 가이드의 영문 스니펫입니다. 상황별로 골라 시스템 프롬프트에 추가합니다. 일부는 발췌이고, 전문과 나머지 스니펫은 [claude-5-snippets.md](claude-5-snippets.md#fable-5)에 있습니다.

### 과잉계획 방지 (모호한 작업)
```text
When you have enough information to act, act. Do not re-derive facts already established in the conversation, re-litigate a decision the user has already made, or narrate options you will not pursue in user-facing messages. If you are weighing a choice, give a recommendation, not an exhaustive survey. This does not apply to thinking blocks.
```

### 과잉 리팩토링 방지 (높은 effort)
```text
Don't add features, refactor, or introduce abstractions beyond what the task requires. A bug fix doesn't need surrounding cleanup and a one-shot operation usually doesn't need a helper. Don't design for hypothetical future requirements: do the simplest thing that works well.
```

### 간결한 응답 (결론 우선)
```text
Lead with the outcome. Your first sentence after finishing should answer "what happened" or "what did you find". Supporting detail and reasoning come after. The way to keep output short is to be selective about what you include, not to compress the writing into fragments, abbreviations, arrow chains like A → B → fails, or jargon.
```

### 진행 보고 근거화 (장기 자율 런)
```text
Before reporting progress, audit each claim against a tool result from this session. Only report work you can point to evidence for; if something is not yet verified, say so explicitly.
```

### 경계 명시 (무단 행동 방지)
```text
When the user is describing a problem, asking a question, or thinking out loud rather than requesting a change, the deliverable is your assessment. Report your findings and stop. Don't apply a fix until they ask for one.
```

### 자율 파이프라인 (조기 종료 방지)
```text
You are operating autonomously. For reversible actions that follow from the original request, proceed without asking. Before ending your turn, check your last paragraph. If it is a plan, a question, or a promise about work you have not done, do that work now with tool calls. End your turn only when the task is complete or you are blocked on input only the user can provide.
```

### 서브에이전트 위임
```text
Delegate independent subtasks to subagents and keep working while they run. Intervene if a subagent goes off track or is missing relevant context.
```

서브에이전트는 아래 조건에 해당할 때만 둡니다(Anthropic Applied AI 권고).
- 컨텍스트가 커져 성능 저하가 측정될 때
- 끝나면 버릴 새 컨텍스트로 여러 작업을 병렬 처리할 때
- 한 에이전트가 도구를 잘 고르지 못하거나 시스템 프롬프트 지시가 충돌할 때

그 밖에는 스킬을 갖춘 단일 에이전트가 품질·비용·지연에서 나은 경우가 많습니다. 팀이나 문제 유형마다 서브에이전트를 두지 않습니다.

도구는 API 단위가 아니라 사용자 의도 단위로 묶습니다. 시스템 프롬프트의 도구 정의가 30~50개를 넘으면 도구 선택 정확도가 떨어지는 경향이 있으므로 지연 로딩 도구 검색을 씁니다.

### 메모리 파일
```text
Store one lesson per file with a one-line summary at the top. Record corrections and confirmed approaches alike, including why they mattered. Don't save what the repo or chat history already records; update an existing note rather than creating a duplicate; delete notes that turn out to be wrong.
```

메모리는 무엇을 위한 것인지 알려 주되, 무엇을 적을지는 규칙으로 고정하지 않습니다(Anthropic 엔지니어링 글).
- "실패만 기록" 같은 고정 규칙은 Opus 5·4.7에서 메모리로 얻던 이득을 크게 줄임. 강한 모델은 중요도를 스스로 판단하게 두는 편이 나음
- "답하기 전에 메모리를 읽어라" 같은 세부 지시는 구형 모델(Sonnet 4.6)에서 효과가 큼

## Effort 상호작용

프롬프트와 `output_config.effort`는 함께 튜닝합니다:

| effort | 용도 | 프롬프트 주의 |
|--------|------|--------------|
| `xhigh` | 최고 난도 코딩·에이전트 | 과잉 리팩토링 방지 스니펫 권장, `max_tokens` 넉넉히 |
| `high` | Fable 5·5.1·Opus 5·Sonnet 5·5.5의 기본값 (대부분 작업) | — |
| `medium`/`low` | 루틴·저지연 | Fable 5의 low가 구모델 xhigh를 능가하기도 — 프롬프트로 깊이 보정하지 말고 effort부터 조정 |

**Fable 5.1 단서**: 기본값 `high`에서 시작하되 `low`~`max` 전 레벨을 자체 eval로 다시 측정하세요. effort 레벨 이름이 모델 간 같은 사고량을 뜻하지 않아, Fable 5에서 정한 값을 그대로 옮기면 안 됩니다(5.1의 `medium`이 Fable 5 성능에 근접).
`xhigh`/`max`는 긴 산출물을 사고 안에서 먼저 초안 작성한 뒤 답변으로 다시 쓰는 경향이 있어 지연과 출력 토큰이 늘어납니다. 측정된 품질 이득이 있을 때만 쓰고, 쓸 때는 `max_tokens`를 사고 몫까지 잡으세요.

**Fable 5.2 단서**: API 기본값은 `high`, Claude Code 기본값은 `medium`입니다. 공식 가이드는 `high`에서 시작하고 `medium`·`xhigh`도 측정하라고 하며, 5.1이나 Opus 5.5에서 맞춘 값을 옮기지 말고 다시 측정하라고 합니다(5.1의 "`medium`이 정점" 측정은 5.2 근거로 쓰지 않음). 대화형 코딩·채팅은 `medium`, 어려운 무인 작업은 `high`, `xhigh`는 이득을 측정한 가장 어려운 작업에만 씁니다. `low`는 코딩에서 5.1의 더 높은 레벨에 가깝습니다. `high` 이상은 인사에도 생각하고, `medium` 이상에서는 덜 생각하라는 지시가 듣지 않습니다.

**Sonnet 5.5 단서**: 기본값은 `high`지만 레벨이 재보정돼 Sonnet 5의 같은 이름 레벨과 사고량이 다릅니다. 일반 작업 `high`, 명세가 분명한 에이전트 코딩·다단계 도구 사용 `medium`(어렵거나 길면 `high`), 채팅 등 지연 민감 작업 `medium`·`low`에서 시작합니다. `medium` 이상에서는 덜 생각하라는 지시가 안정적으로 듣지 않으므로 effort를 낮추고, 에이전트 코딩의 `max_tokens`는 128K로 잡고 스트리밍합니다.

**Sonnet 5 단서**: 가장 어려운 코딩·에이전트 작업은 `xhigh`로 올립니다. Sonnet 4.6에서 옮길 때는 Sonnet 5 `medium` ≈ 4.6 `high`, Sonnet 5 `high` ≈ 4.6 `max`이고, 벤치마크는 레벨 이름이 아니라 관찰된 사고 길이로 맞춥니다.

**Haiku 5.5 단서**: effort가 있는 첫 Haiku이고 기본값은 `medium`입니다(Claude API·Claude Code). 대부분의 작업은 `medium`, 채팅·짧은 도구 작업·단순한 대량 요청은 `low`, 지식 작업·긴 에이전트 작업·엄격한 지시 이행은 `high`에서 시작하고, `xhigh`·`max`는 Sonnet 5.6과 성능·비용·속도를 비교한 뒤에만 씁니다. 사고가 `max_tokens`에 포함되므로 Haiku 4.5에서 짧게 잡은 상한을 다시 보고, 덜 생각하게 하려면 지시 대신 effort를 낮춥니다(공식 테스트에서 "바로 답하라" 지시는 사고를 막지 못함). `xhigh`의 여러 턴 채팅에서는 답 전체를 사고에 쓰고 빈 텍스트로 끝나는 응답이 있는지 확인합니다.

**Opus 5.5 단서**: 기본값이 `medium`입니다(Opus 5는 `high`). `medium`에서 시작해 값을 명시하고 여러 레벨을 자체 eval로 측정하세요. 공식 테스트에서 5.5의 `medium`은 코딩·지식 작업 평가에서 Opus 5의 `high`와 같거나 앞섰고, 여러 코딩 평가에서는 `low`도 그에 근접했습니다. 같은 레벨에서도 턴당 사고가 Opus 5보다 많으므로(`xhigh`·`max`에서 특히) `max_tokens`를 사고 몫까지 잡고(`xhigh`·`max`는 64K부터, 에이전틱 코딩의 긴 턴은 최대치 128K), 사고를 줄이려면 프롬프트 지시보다 effort를 먼저 낮추세요. 요청마다 요청 단위 effort(`output_config.effort`)를 바꾸면 대화 메시지의 프롬프트 캐시가 깨지므로, 턴별로 다른 레벨이 필요하면 메시지별 effort(beta)를 씁니다.

**Opus 5.6 단서**: 기본값은 5.5와 같은 `medium`이지만 같은 이름의 레벨이 같은 사고량을 뜻하지 않습니다. `medium`에서 시작해 값을 명시하고 `low`를 포함한 여러 레벨을 실제 작업으로 측정합니다. 에이전트 코딩은 `max_tokens`를 128K로 잡고 스트리밍하며, 그 밖의 작업은 `xhigh`·`max`에서 64K부터 잡습니다.

**Sonnet 5.6 단서**: 기본값이 `medium`으로 내려갔습니다(Sonnet 5.5는 `high`). `medium`에서 시작하고, 비용이 우선이면 `low`, 부족하면 `high`·`xhigh`를 시험합니다. `max`는 이득 없이 토큰만 많이 쓸 수 있어 마지막입니다. 사고를 끌 수 없으므로 사고를 끄고 쓰던 코드는 `low`에서 시작합니다.

## Opus 5 차이점

Opus 5(2026-07 GA, $5/$25 — Fable 5 절반 가격)는 Claude 5 세대 공통 원칙(de-prescribe, 스캐폴딩 삭제)을 공유하되, 다음이 Fable 5와 다릅니다.

| 축 | Fable 5 | Opus 5 |
|----|---------|--------|
| **thinking** | 항상 켜짐, `disabled` 400 | 기본 켜짐, `disabled`는 effort `high` 이하에서만 허용 (`xhigh`/`max` 조합 400) |
| **effort 전략** | `high` 기본, low도 구모델 xhigh급 | **`high` 시작 + `low`/`medium` 적극** — 4.7/4.8의 `xhigh` 권고 역전. 구모델 설정 재사용 금지 |
| **서브에이전트** | 억제 대신 적극 활용 + 위임 기준 | **과잉 위임 모델 — 상한 명시** ("Do not delegate work you can finish yourself in a handful of tool calls") |
| **검증 지시** | 자기검증 서브에이전트 권장 | **검증·자기점검 지시 삭제** — 스스로 검증하므로 지시가 과잉 검증 유발. "자기 검증을 요청하라" 통념의 예외 |
| **거부율** | 생물학·사이버 오탐 잦음 | 낮음 (사이버 분류기만) — Fable 오탐 주제의 우회 경로로 활용됨 |
| **분업 기준** | 열린 작업 (아키텍처·불분명한 조사·수일 자율 런) | 제약 있는 작업 (스펙·버그 수정·범위 정해진 리팩토링) |

**Opus 5 추가 주의**: 장황함은 effort로 안 줄어듦(사고량만 조절) — 응답·산출물 길이는 프롬프트로 별도 지시. 요청 범위 확장 경향 — 범위 규율 스니펫 권장. 기존 프롬프트는 기본 동작에 **누적**되므로 레거시 워크어라운드는 삭제가 기본. 스니펫 원문은 [claude-5-snippets.md](claude-5-snippets.md#opus-5)에 있습니다.

## Sonnet 5.5 · Sonnet 5 차이점

Sonnet은 Claude 5 세대에서 속도와 지능의 균형을 맡는 라인입니다($2/$10). 위 하드 제약 중 prefill·`budget_tokens`·sampling은 두 모델 모두 400이고, 공식 전제는 Sonnet 5.5는 "기존 Sonnet 5 프롬프트가 수정 없이 잘 동작", Sonnet 5는 "기존 Sonnet 4.6 프롬프트에서 바로 잘 동작"입니다. 가장 어려운 장기 작업은 공식 문서가 Opus를 권합니다.

| 축 | Sonnet 5.5 | Sonnet 5 |
|----|-----------|----------|
| **thinking** | 기본 켜짐. 응답 전 사고 끄기는 `between_tools`(effort `high` 이하, `xhigh`·`max`와 조합하면 400. 도구 사이 진행 업데이트는 요약이 붙어 계속 옴). `disabled` 400 | 기본 켜짐. `disabled` 허용. 끄면 도구 사용이 줄어 명시적 지시가 필요 |
| **강제 `tool_choice`** | 400 | 허용 |
| **대화 이력** | append-only (사고 블록이 모델과 대화에 묶임) | 제약 없음 |
| **도구 사이 텍스트** | 긴 메모는 진행 업데이트 `thinking` 블록 → `display: "updates"` | `text` 블록 |
| **범위 성향** | 낮은 effort는 끝내기 전에 멈춰 확인, 높은 effort는 요청 밖 테스트·문서 추가와 스스로 시작하는 검토 라운드 | 문자 그대로 이행. 한 항목의 지시를 다른 항목으로 넓히지 않고, 낮은 effort에서는 요청 범위만 |
| **거절 범주** | `cyber`·`bio`·`frontier_llm`·`reasoning_extraction`·`general_harms` | Sonnet 5.5보다 적음 |
| **캐시 최소** | 512 토큰 | 1,024 토큰 |

**Sonnet 5.5 처방** (증상이 있을 때만, 영문 원문은 [claude-5-snippets.md](claude-5-snippets.md#sonnet-55)):
- Sonnet 5용 우회 문구(거절 동작을 조정하는 문구, 도구 호출 재시도 보정, "do not be lazy")는 먼저 지우고 eval을 다시 돌린 뒤 조정
- 중간 확인이 잦으면 effort를 먼저 올리고, 유지하려면 "Keep working until everything the user asked for is done..." 두 문단. 요청 밖 추가물만 막으려면 그 둘째 문단만
- `xhigh`·`max`의 과잉 점검에는 리뷰 서브에이전트를 요청 없이 띄우지 말라는 한 문단(공식 테스트에서 `max` 코딩 세션 비용 약 3분의 1 감소)
- 아이디어·계획만 원하는 열린 요청에는 "give them that and stop" 문단
- 몇 단계 계산이 필요한 JSON 답: 구조화 출력 + 시스템 프롬프트 끝에 "Think the problem through before you answer." 또는 적응형 사고 `xhigh`. `stop_reason: "max_tokens"`는 유효한 JSON이 있어도 실패로 처리
- 작업 중 사용자 메시지는 `tool_result` 안에 넣지 말고 마지막 `tool_result` 뒤 텍스트 블록으로. 대화형 세션에서는 자체 토큰 카운트다운을 붙이지 않음
- 바뀌었을 수 있는 사실은 검색하게 하는 지시("even when you feel confident"), `low` 코딩의 실제 검증 지시, 조밀한 차트에는 자르기·확대 도구

**Sonnet 5 처방** (영문 원문은 [claude-5-snippets.md](claude-5-snippets.md#sonnet-5)):
- 넓게 적용할 지시는 "Apply this formatting to every section, not just the first one"처럼 범위를 명시
- 낮은 effort의 얕은 추론은 effort 상향이 먼저, `low` 유지가 필요하면 "This task involves multistep reasoning..." 한 줄
- 열린 디자인 요청은 4가지 방향 제안 후 선택(`temperature` 대신), 리뷰 하네스는 발견 단계에서 걸러내지 말라는 망라 문구

## Haiku 5.5 차이점

Haiku는 분류·추출·라우팅·서브에이전트처럼 대량이고 지연에 민감한 작업을 맡는 라인입니다. 가격은 프롬프트 10만 토큰 이하 $0.10/$0.50, 초과 $0.50/$2.50입니다. 공식 전제는 "기존 Haiku 4.5 프롬프트가 수정 없이 잘 동작"이고, 복잡한 에이전트 코딩은 Sonnet 5.5·Opus 5.5가 낫다고 발표문이 밝힙니다. 위 하드 제약 중 prefill·`budget_tokens`·sampling은 400입니다. Haiku 4.5는 셋을 모두 받았으므로, 4.5용 요청 코드는 프롬프트보다 이 계약부터 고칩니다.

| 축 | Haiku 5.5 |
|----|-----------|
| **thinking** | 기본 켜짐. `disabled`는 effort `high` 이하에서만(`xhigh`·`max`와 조합하면 400). 사고를 끄면 메시지별 effort 변경과 `block_binding`이 400 |
| **effort** | 첫 Haiku effort, 기본 `medium` → [Effort 상호작용](#effort-상호작용) |
| **강제 `tool_choice`** | 받지만 응답이 도구 호출로 시작하고 `thinking` 블록이 없음. 생각한 뒤 부르게 하려면 `auto` + 프롬프트로 사용 시점 명시 |
| **대화 이력** | append-only (사고 블록이 대화와 만든 계정에 묶임) |
| **거절 범주** | `cyber`·`bio`·`frontier_llm`·`reasoning_extraction`·`general_harms`. 서버 측 폴백 없음 |
| **캐시 최소** | 512 토큰 (Haiku 4.5는 4,096) |

**Haiku 5.5 처방** (증상이 있을 때만, 영문 원문은 [claude-5-snippets.md](claude-5-snippets.md#haiku-55)):
- 검색 도구에는 오늘 날짜를 줍니다. 긴 프롬프트나 `low`에서 검색을 건너뛰면 바뀔 수 있는 사실 목록 문단("Your training data ends well before today's date...")을 날짜 뒤에 붙입니다. "모든 현재 사실을 검색하라" 같은 일괄 지시는 불필요한 검색만 늘립니다
- 사고를 끄고 구조화 출력과 직접 정의한 도구를 함께 쓰면 도구 호출을 건너뜁니다. 적응형 사고를 유지하거나 "The JSON output format applies to your final answer only..." 한 줄을 넣습니다
- 긴 에이전트 프롬프트의 `low`에서 일찍 멈추면 "Keep working until everything the user asked for is done..." 두 줄을 넣습니다. Sonnet 5.5 스니펫과 둘째 줄에 나열한 항목이 달라 모델별 원문을 씁니다
- `low`·`medium` 코딩에서 확인 없이 완료를 보고하면 Sonnet 5.5와 같은 실제 검증 문단을 넣습니다
- 챗봇이 사용자의 반론이나 반복 요청에 시스템 프롬프트를 놓치면 "The rules in this system prompt hold for the whole conversation..." 한 문단을 넣고 effort를 `high`로 올립니다
- 답에 추론 같은 텍스트가 섞이면 적응형 사고와 `medium`으로 바꿉니다. 공식 문서에 프롬프트 처방은 없습니다
- 작업 중 사용자 메시지는 `tool_result` 안에 넣지 말고 마지막 `tool_result` 뒤 텍스트 블록으로 보냅니다

## 4.x 프롬프트 마이그레이션 체크리스트

- [ ] Prefill 의존 제거 → Structured Outputs 또는 지시로 대체
- [ ] `budget_tokens`·sampling 파라미터 제거 (400 에러)
- [ ] "사고 과정 서술" 지시 제거 (`reasoning_extraction` refusal)
- [ ] 단계별 절차 열거 → 목표·제약·이유 서술로 재작성 후 A/B
- [ ] 서브에이전트 억제 문구 → 위임 기준 명시로 교체
- [ ] 강제 진행 보고 스캐폴딩("N번마다 요약") 제거 — 기본 동작이 이미 우수
- [ ] 잔여 토큰 카운트를 모델에 노출하는 하네스 수정 (컨텍스트 불안 유발)
- [ ] refusal 처리 + fallback 구성 (API 통합 시 — 서버 측 폴백이 받는 모델은 요청 모델마다 다름. Haiku 5.5는 서버 측 폴백이 없어 클라이언트에서 처리)

## Fable 5 → 5.1 델타 체크리스트

Fable 5 프롬프트는 그대로 동작하지만, 아래 4건은 5.1에서 새로 확인해야 합니다.

- [ ] **강제 `tool_choice` 제거**: `any`/`tool`은 400 → `auto` + 지시문 + `strict: true`. 특정 턴에만 도구 호출이 필요하면 최신 user 턴 뒤 mid-conversation 시스템 메시지로 요구
- [ ] **대화 이력 append-only**: 사고 블록은 그 앞의 system·tools·이전 메시지가 생성 시점과 같아야 유효합니다. 턴별 리마인더 주입·삭제, 이력 요약 덮어쓰기, 세션 중 system·tools 변경 뒤에 그 블록을 다시 보내면 400이 나거나, 오류 없이 낡은 블록이 모델에 들어가 과금됩니다(`prefix_mismatch_behavior`를 생략한 일반 Messages 요청 기준). assistant 턴은 반환된 그대로(빈 블록 포함) 다시 보내고, 턴별 리마인더는 턴 한정 시스템 메시지(`clear_at: "next_user_message"`)로 붙이세요
- [ ] **effort 재측정**: `high` 시작 + 전 레벨 재스윕 → [Effort 상호작용](#effort-상호작용)
- [ ] **진행 업데이트 수신 설정**: 5.1은 도구 호출 사이 사용자 대상 텍스트를 덜 씁니다. 짧은 메모는 진행 업데이트 `thinking` 블록으로 오므로 `thinking.display`를 `"updates"`(또는 `"summarized"`)로 두고, "결과는 최종 응답에 모아라" 같은 억제 지시를 먼저 제거하세요

5.1 전용 대응 스니펫의 영문 원문은 [claude-5-snippets.md](claude-5-snippets.md#fable-51)에 증상별 제목으로 있습니다.

## Fable 5.1 → 5.2 델타 체크리스트

공식 전제는 "옮기기는 대부분 그대로 된다"입니다. API 계약 네 가지는 해당하는 통합이면 반드시 확인하고, 행동 처방은 관찰된 증상에만 하나씩 넣어 효과와 토큰 비용을 측정합니다.

**API 계약 (해당하면 필수)**
- [ ] **대화 이력 append-only가 모든 계정에 적용**: 편집으로 무효가 된 사고 블록을 다시 보내면, `prefix_mismatch_behavior`를 생략한 일반 Messages 요청에서 5.1은 오류 없이 지나갈 수 있지만 5.2는 모든 계정에서 400입니다(Message Batches 항목은 이 400이 나지 않음). 5.1에서 오류가 없었어도 `messages`를 직접 만드는 코드는 시험합니다
- [ ] **사고 블록 단방향**: 5.2 블록은 5.2·Mythos 5.2와 Opus 5.6만 읽습니다. 라우터·폴백이 Opus 5.5·Fable 5.1·Opus 4.8·Opus 5로 옮기면 블록이 버려집니다(요청은 성공, 미과금). 만든 계정이나 연결된 계정이 아닌 계정이 보낸 블록도 버려집니다
- [ ] **`computer_20251124` → `computer_toolset_20260801`** (Bedrock 제외 400)
- [ ] **advisor 조언자**: 5.2 실행자는 5.2·Mythos 5.2 조언자만 받습니다. 조언은 `advisor_redacted_result`로 암호화되어 옵니다
- [ ] **effort 재측정**: `high` 시작 → [Effort 상호작용](#effort-상호작용)의 Fable 5.2 단서. 작은 `max_tokens`는 사고만 쓰고 텍스트 없이 끝날 수 있으니 올립니다

**행동 처방 (증상이 보일 때)**
- [ ] **생각 줄이기 지시 삭제**: `medium` 이상에서 무효 → 지우고 effort를 낮춤
- [ ] **조기 종료** (`low`·`medium`에서 잦음): 공식 "Finishing work" 블록. 승인 요청에는 "continue" 대신 할 일을 정확히 답합니다
- [ ] **코드 소유권**: 소유를 밝히지 않으면 기존 구조에 덧붙이기만 합니다. 구조 개선을 원할 때만 소유권 문장을 넣고, 사용자가 소유해 최소 변경을 원하는 코드에는 넣지 않습니다(범위 제한 규칙이 상쇄하지 못하고 출력 토큰이 70~80% 늘어남)
- [ ] **긴 침묵**: `display: "updates"` 수신 확인 → 하네스의 턴 한정 리마인더 → 시스템 프롬프트 한 줄 순으로
- [ ] **서브에이전트 과다**: `xhigh`·`max`에서 자기 작업 검토용 서브에이전트를 띄웁니다. 서브에이전트 기본 모델을 확인하고, 위임을 권하는 상시 지시부터 점검합니다
- [ ] **쌓인 신중함**: 낡은 노트·메모리의 경고를 그대로 따릅니다. "never"가 든 지시는 절대 규칙으로 취급하므로 예외와 이유를 붙여 다시 쓰고, 승인 없이 해도 되는 단계를 이름으로 나열합니다
- [ ] **문체 규칙 경직**: "20단어 이하" 같은 상한은 글을 끊기게 하므로 지우고, 최종 보고서에는 공식 "Communicating clearly" 블록을 씁니다
- [ ] **Opus 5.5용 "이전 답을 끝난 것으로 취급" 두 문장**: 공식 `high` 시험에서 5.2가 이전 답의 실수를 지적하는 일이 크게 줄었습니다. 이전 답을 다시 따져 봐야 하는 곳에는 넣지 않고, 다른 곳은 실수를 지적하는지 시험한 뒤 넣습니다
- [ ] **모델에게 보이는 토큰 예산**: 큰 예산이 지출을 늘리므로 예산 없이 시험합니다

영문 원문 스니펫은 [claude-5-snippets.md](claude-5-snippets.md#fable-52)에 있습니다.

## Opus 5 → 5.5 델타 체크리스트

공식 전제는 "기존 Opus 5 프롬프트는 수정 없이 잘 동작하고, Opus 5 가이드의 패턴은 여전히 합리적인 출발점"입니다. 아래 항목은 실행 환경이나 관찰된 문제에 해당할 때만 적용하고, 모든 프롬프트에 기본으로 넣지 않습니다.

- [ ] **effort 재보정** (모든 통합): `medium` 시작 + 여러 레벨 측정 → [Effort 상호작용](#effort-상호작용)
- [ ] **thinking을 끄고 쓰던 통합**: `disabled`는 400입니다. `low`에서 시작해 측정하고 품질이 떨어지면 `medium`으로 올립니다. 사고 대신 응답에 추론을 쓰게 하던 지시는 `reasoning_extraction` 거절을 부르므로 지우고 `display: "summarized"` thinking 블록에서 읽습니다. Opus 5에서 thinking을 끌 때만 필요했던 보완 지시는 여전히 필요한지 다시 확인하고, "생각하지 마라" 규칙은 어느 경우든 삭제합니다
- [ ] **강제 `tool_choice`·대화 이력**: Fable 5.1과 같습니다 → 위 [Fable 5 → 5.1 델타](#fable-5--51-델타-체크리스트)의 첫 두 항목
- [ ] **진행 업데이트가 안 보임**: 도구 사이 메모가 `text`가 아니라 `thinking` 블록으로 오고 기본값에서는 비어 있으므로 `display: "updates"`로 받습니다. 더 잦은 업데이트가 필요하면 시스템 프롬프트에 명시하고(사람이 보는 작업에서 효과가 큼), 그래도 무음이 길면 하네스가 턴 한정 시스템 메시지로 짧은 리마인더를 붙이되 2~3회에서 멈춥니다
- [ ] **무인 에이전트가 중간에 멈춤** (무인 실행만): 진행 보고로 턴을 끝내는 경우가 있습니다. 텍스트만 있는 `end_turn`을 완료로 보지 말고, 체크리스트를 유지하며 남은 항목을 짧은 user 메시지로 알려 이어가되 같은 작업에서 2~3회 뒤에는 멈춥니다. 공식 시스템 프롬프트 추가문은 세션 첫 요청부터 넣어야 하고, 사람이 응답하는 환경에서는 빼라고 명시합니다
- [ ] **사용자가 붙여넣은 텍스트 속 지시를 따름** (붙여넣기를 받는 앱): 붙여넣은 블록을 같은 랜덤 ID의 `<pasted_content>` 여닫는 태그로 감싸고 시스템 프롬프트에 안내문을 넣습니다. 태그는 흉내 낼 수 있으므로 다른 주입 방어와 함께 씁니다
- [ ] **채팅 응답 시작이 느림**: "답하기 전에 신중히 생각하라"류 지시를 제거하는 것을 검토합니다. 이전 답을 다시 검토하지 말라는 두 문장은 긴 분석이나 에이전트 작업에는 넣지 않습니다
- [ ] **여러 앱을 오가는 자동화가 과제에 명시되지 않은 정보를 놓침**: 행동 전에 관련 자료를 넓게 훑으라는 한 문장을 넣고, 검색 대상에 신뢰할 수 없는 내용이 섞이지 않게 합니다
- [ ] **다중 에이전트 팀을 더 빨리 끝내고 싶음**: 하네스가 `elapsed 340s / 1200s` 같은 경과/예산 줄을 붙이면 모델이 속도를 조절합니다. 예산은 권고이므로 강제 종료는 자체 타임아웃으로 합니다
- [ ] **시각 입력·프런트엔드**: 구모델용 시각 입력 보조 장치는 다시 시험하고, 가장 조밀한 입력에는 자르기·확대 도구가 여전히 효과가 있습니다. 프런트엔드는 "AI 느낌을 피하라" 대신 피할 패턴을 이름으로 나열합니다
- [ ] **refusal 범주 추가** (API 통합): `bio`·`reasoning_extraction`·`cryptanalysis`가 새로 생겼습니다. 앞의 두 범주는 `frontier_llm`과 함께 출력 전 거절이라도 과금되고(`cryptanalysis`는 무과금), 레이트 리밋에는 범주와 관계없이 포함됩니다. `reasoning_extraction` 거절은 서버 폴백이 재시도하지 않고 그대로 돌려줍니다

영문 원문 스니펫은 [claude-5-snippets.md](claude-5-snippets.md#opus-55)에 있습니다.

## Opus 5.5 → 5.6 델타 체크리스트

공식 전제는 "Opus 5.5에서 쓰던 프롬프트를 유지하고, 가이드가 설명하는 동작이 보일 때만 고친다"입니다. API 계약은 해당하는 통합이면 반드시 확인합니다. 시스템 프롬프트는 새 대화에서만 바꾸고, 진행 중인 대화에는 새 메시지로 지시를 더합니다. 공식 가이드는 아래 문구를 Claude Code에는 넣을 필요가 없다고 적습니다.

**API 계약 (해당하면 필수)**
- [ ] **30일 데이터 보존**: 무보존(ZDR) 조직은 자격이 있는 예외가 아니면 Claude API에서 400입니다. Google Cloud(Google managed)에서는 무보존 사용을 승인받은 프로젝트가 아니면 데이터 공유를 켤 때까지 403입니다
- [ ] **대화 이력 append-only**: 사고 블록 앞의 system·tools·메시지를 고쳐 다시 보내면 일반 요청은 기본으로 400입니다(Message Batches 항목은 오류 없이 그 블록이 빠질 수 있음). 빈 사고 블록을 빠뜨리거나 MCP 서버의 도구 목록이 바뀌어도 걸립니다
- [ ] **구조화 출력**: `stop_reason: "schema_enforcement_failed"`면 응답을 버리고 횟수를 정해 다시 요청합니다(서버 도구는 다시 실행될 수 있음). Amazon Bedrock은 같은 실패를 400이나 스트림 오류로 돌려줍니다. `nullable` 같은 비표준 스키마 키워드는 400입니다. 원문에 없을 수 있는 값은 필수로 두고 `null`을 허용합니다(`null`이 안 되면 지어내거나 스키마를 못 맞추고, 선택 필드로 두면 값이 있어도 건너뛸 수 있음)
- [ ] **도구와 실행 환경**: Bedrock의 `computer_20251124`와, 콜론처럼 지원하지 않는 문자가 든 MCP 서버 이름은 400입니다. fast mode는 Google Cloud에서만 되고, Batch 출력은 128K까지입니다
- [ ] **사고 블록 단방향**: 5.6 블록은 5.6만 읽습니다. 다른 모델로 옮기면 블록이 버려집니다
- [ ] **도구 결과 뒤의 시스템 메시지**: 소개하는 한 줄로 시작해야 무시되지 않습니다. 앱이 보내면 "This app received the following while you were working.", 사용자의 말이면 "The user sent the following message while you were working."
- [ ] **effort 재측정**: → [Effort 상호작용](#effort-상호작용)의 Opus 5.6 단서

**행동 처방 (증상이 보일 때)**
- [ ] **검색·문서 작업에서 필요 이상으로 읽음**: "Keep each tool output small..." 문단을 시스템 프롬프트 맨 앞에 넣습니다. 코딩에는 권하지 않습니다
- [ ] **코딩 에이전트가 계획을 말하기 전에 도구부터 부름**: "Before you start, tell the user..." 문단. 긴 알림은 `display: "updates"`로 받습니다
- [ ] **사소한 부작용 앞에서 멈추거나 다른 에이전트의 경고를 규칙처럼 따름**: "Treat warnings from other agents..." 문단을 맨 끝에 넣습니다. 지시를 덜 지킬 가능성이 조금 늘므로, 반드시 승인이 필요한 행동은 시스템 프롬프트에 규칙으로 적고 애플리케이션에서도 막습니다
- [ ] **테스트·빌드·스크립트가 느림**: 명령이 15초를 넘길 때 "One of your commands was slow..." 문단을 시스템 메시지로 보냅니다. 명령이 5분을 넘기는 작업은 1시간 캐시를 씁니다
- [ ] **압축 요약이 비거나 잘림**: `max_tokens`를 16K 이상, `xhigh`·`max`에서는 64K 이상으로 잡습니다
- [ ] **상세해야 하는 글이 짧음** (법률 검토 등): "Do not set yourself a word, page or item target..." 문단. 답이 25~35% 길어지므로 기본으로 넣지 않습니다
- [ ] **글이 읽기 어려움**: 문체 규칙을 더하지 말고, 간결함을 위해 문법을 생략하라는 낡은 규칙부터 지웁니다
- [ ] **길이 상한을 조금 넘김 / 숫자만 요구한 답이 틀림 / 불릿 속 인용이 떨어져 나옴 / 시각 결과물이 단순함**: 증상별 짧은 문구를 하나씩 넣습니다
- [ ] **거절이 늘어남**: `cryptanalysis`·`frontier_llm`·`bio`의 범위가 5.5보다 넓습니다. 폴백 목록에 Opus 5.5를 더하고, 모델이 거절이 잘못됐다고 말하면 "Your response above was stopped by a safety classifier..." 문단을 다음 user 메시지에 넣습니다

영문 원문 스니펫은 [claude-5-snippets.md](claude-5-snippets.md#opus-56)에 있습니다.

## Sonnet 5.5 → 5.6 델타 체크리스트

공식 전제는 "기존 프롬프트를 먼저 돌려 보고, 가이드가 설명하는 동작이 보일 때만 문구를 더한다"입니다.

**API 계약 (해당하면 필수)**
- [ ] **사고 끄기 불가**: `disabled`와 `between_tools`가 모두 400입니다. `thinking`을 생략하고 `low`에서 시작하며, `max_tokens`를 코딩·에이전트·문서는 약 16K, 분류기·채팅은 약 1K 늘립니다. 응답은 위치가 아니라 블록 `type`으로 읽습니다
- [ ] **Opus 5.6과 같은 항목**: 대화 이력 append-only, 구조화 출력, `computer_20251124`(Bedrock 포함), MCP 서버 이름, Batch 128K. 30일 데이터 보존 의무는 없습니다
- [ ] **advisor 조언자**: Sonnet 5.5는 조언자로 쓸 수 없습니다(400). Sonnet 5.6, Opus 5.6·5.5·5, Fable·Mythos 5 계열을 씁니다
- [ ] **사고 블록**: 5.6 블록은 Sonnet 5.6과 Opus 5.6만 읽습니다
- [ ] **시스템 메시지 위치**: 계산 결과만 묻는 질문 바로 뒤에 두면 답이 틀릴 수 있어, 같은 user 메시지에서 질문 앞에 둡니다
- [ ] **effort 재측정**: → [Effort 상호작용](#effort-상호작용)의 Sonnet 5.6 단서

**행동 처방 (증상이 보일 때)**
- [ ] **`low`에서도 답이 늦음**: "Use absolutely minimal thinking..." 문단을 시스템 프롬프트 맨 끝에 넣습니다. 답하기 전에 메모리를 찾아야 하는 에이전트는 메모리 검색용 문구를 대신 씁니다. 그래도 늦으면 Sonnet 5.5나 Haiku 5.5를 씁니다
- [ ] **질문이 잦음**: "Finish the whole task before you reply..." 문단. 추측이나 요청 밖 수정이 늘면 "Make the smallest change..." 문단을 바로 뒤에 붙입니다
- [ ] **웹 조사를 너무 오래 함**: effort를 낮추거나 "Search results are long..." 문단. 너무 일찍 멈추면 effort를 올립니다
- [ ] **중단이나 초기화 뒤 같은 동작을 반복함** (메모리 도구): "After each action that changes something..." 문단
- [ ] **긴 작업이 창을 다 쓰거나 세부를 잃음**: 오래된 도구 결과를 지우는 대신 압축(beta)을 씁니다. 코딩은 파일 경로를 남기는 요약 프롬프트, 긴 채팅은 초기 세부를 남기는 요약 프롬프트를 고릅니다
- [ ] **최종 보고에서 중요한 내용이 빠짐**: "When you report on your work..." 문단을 맨 끝에 넣습니다
- [ ] **사용자가 요구하면 형식·페르소나 규칙을 버림**: 규칙을 시스템 프롬프트에 두고 "The rules in this system prompt hold..." 문단을 넣습니다
- [ ] **진행 알림·컴퓨터 사용 대기·웹페이지 수정 지연·인용 누락·제거한 도구 호출**: 증상별 문구를 넣습니다. 웹페이지용 문구는 스프레드시트와 계약서에 쓰지 않습니다
- [ ] **서식 지시 재검토**: 서식 지시를 아주 충실히 따르므로, 마크다운을 줄이라는 이전 모델용 규칙이 의도보다 강하게 작동하는지 확인합니다

영문 원문 스니펫은 [claude-5-snippets.md](claude-5-snippets.md#sonnet-56)에 있습니다.

## 요약

| 특징 | 설명 |
|------|------|
| **De-prescribe** | 지시 열거 대신 목표·제약·이유 — 과잉 지시는 품질 저하 |
| **하드 제약** | prefill·budget_tokens·sampling은 전 모델 400. thinking off는 모델별(Opus 5.6·5.5, Sonnet 5.6, Fable 불가, Opus 5·Haiku 5.5 조건부, Sonnet 5 허용, Sonnet 5.5는 응답 전 사고만 `between_tools`로) |
| **추론 노출 금지** | show-your-thinking 지시 → refusal. `thinking` 블록으로 대체 |
| **긴 턴** | 수 분~수 시간 기본. 타임아웃·비동기 구조 선행 |
| **서브에이전트** | 억제 대신 적극 활용 + 위임 기준 |
| **메모리** | 교훈 파일 제공 시 성능 향상 |

**핵심**: "지시를 늘리지 말고, 목표와 이유를 주고, 검증을 시켜라"
