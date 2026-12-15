# GPT-6.3 프롬프트 패턴 (Astra)

대상 모델: `gpt-6.3-astra`

## 목차
- [작성 체크리스트](#작성-체크리스트)
- [개요 (6.2 Astra → 6.3 Astra 핵심 변화)](#개요-62-astra--63-astra-핵심-변화)
- [0. 모델과 API 계약](#0-모델과-api-계약)
- [1. 넓은 지시 덜어내기 (반전)](#1-넓은-지시-덜어내기-반전)
- [2. 행동 조정 스니펫 (신규)](#2-행동-조정-스니펫-신규)
- [3. 멈춤 조건과 변경 범위 (신규)](#3-멈춤-조건과-변경-범위-신규)
- [4. 지속 추론에 맡기는 작업 (신규)](#4-지속-추론에-맡기는-작업-신규)
- [5. 오디오·비디오 입력 (신규)](#5-오디오비디오-입력-신규)
- [6. Reasoning Effort](#6-reasoning-effort)
- [7. 6.2 패턴 호환](#7-62-패턴-호환)
- [8. 마이그레이션 체크리스트 (6.2 Astra → 6.3 Astra)](#8-마이그레이션-체크리스트-62-astra--63-astra)
- [주의 (커뮤니티 관찰, 2차)](#주의-커뮤니티-관찰-2차)
- [참고](#참고)


GPT-6.3은 2026-12-11에 Astra 한 모델로 나왔다. Sol·Terra·Luna에는 6.3이 없어 공식 대표 목록은 6.3 Astra·6.2 Sol·6.1 Terra·6 Luna다. 이 문서에서 "Astra"는 6.3 Astra를 가리키고 이전 모델은 "6.2 Astra"처럼 버전을 붙여 적는다. 6.2 Sol은 [gpt62-patterns.md](gpt62-patterns.md)가 현행이다. 요청 계약은 6.2 Astra와 거의 같고 접두사 유지 규칙도 그대로다. 프롬프트 쪽은 방향이 바뀌었다. 6.2 가이드는 증상이 보이면 코딩 스타일과 프런트엔드 스니펫을 넣어 보라고 했고, 6.3 가이드는 그런 넓은 지시를 하나씩 빼 보라고 한다.

---

## 작성 체크리스트

- [ ] **모델 선택**: 대부분의 API 작업은 `gpt-6.2-sol`·`medium`에서 시작. 어려운 엔지니어링·분석은 `gpt-6.3-astra`(1M당 $8 / $40, 6.2 Astra와 같은 요율)
- [ ] **기존 프롬프트에서 출발**: 서식·코딩 스타일·프런트엔드에 관한 넓은 지시를 한 번에 하나씩 빼고 같은 작업으로 견줌. 앱이 의존하는 관례·디자인 요구·출력 형식은 남김(§1)
- [ ] **스니펫은 조정할 행동이 있을 때만**: 독립적 판단, 작업 완주, 진행 상황 알림, 다른 독자를 위한 글, 코드로 만드는 애니메이션(§2)
- [ ] **멈춤 조건**: 허락이 필요한 행동과 경고를 받으면 멈출 경우를 프롬프트에 적고 도구 권한으로도 막음. Astra는 6.2 Astra보다 끈질겨서 허락이 필요한 곳에서도 더 자주 계속함(§3)
- [ ] **변경 범위**: 고칠 대상과 건드리지 않을 것을 적고, 요청 밖 변경은 최종 답변에 밝히게 함(§3)
- [ ] **막힌 일 공개 문장 유지**: 6.2에서 넣은 "막힌 일·못 한 일·세운 가정을 최종 답변에 적기"는 그대로 둠
- [ ] `reasoning.effort`: `low`~`max`, `none`은 거부. 6.2 Astra에서 쓰던 값을 옮긴 뒤 다시 잼. `low`는 확인한 세 측정에서 6.2 Astra보다 점수가 낮음(§6)
- [ ] **지속 추론**: 모델이 자기 진척을 잴 수 있는 작업에만. 끝낼 결과와 검증 방법을 프롬프트에 적음(§4)
- [ ] **API**: `reasoning.mode: "pro"`와 `service_tier: "ultrafast"`를 받지 않음. 도구 호출은 Responses API, `temperature`·`top_p`·`top_logprobs` 제거, 접두사 유지는 6.2와 같음
- [ ] **오디오·비디오**: 지시와 녹음을 앞에 두고 질문을 맨 뒤에. 비디오는 `video_read` 도구로 읽음(§5)

---

## 개요 (6.2 Astra → 6.3 Astra 핵심 변화)

| 항목 | 6.2 Astra | 6.3 Astra |
|------|-----------|-----------|
| 모델 ID | `gpt-6.2-astra` | **`gpt-6.3-astra`** (스냅샷 ID 없음) |
| 가격, 컨텍스트, 지식 컷오프 | $8 / $0.40 / $40, 1,050,000, 2026-05-18 | 같음 |
| 입력 | 텍스트, 이미지 | 텍스트, 이미지, **오디오**. 비디오는 `video_read` 도구 |
| `reasoning.effort` | `low`~`max`, `none` 거부 | 같음. 지속 추론 요청에서는 생략 |
| `reasoning.mode: "pro"` | 지원 | **미지원** |
| 지속 추론 | 없음 | **Responses 베타**, 한 턴 최대 24시간 |
| 처리 등급 | Standard, Fast, Ultrafast, Batch | Standard, Fast, Batch (**Ultrafast 미지원**) |
| 도구 호출, 샘플링 파라미터, 접두사 유지 | Responses 전용, 제거, 6.2에서 도입 | 같음 |
| 프롬프트 권고 | 간결화 지시 재검토, 코딩 스타일·프런트엔드 스니펫 추가 | **넓은 서식·코딩 스타일·프런트엔드 지시를 하나씩 빼 보기** |
| 새 스니펫 | — | 독립적 판단, 진행 상황 알림, 다른 독자를 위한 글, 코드로 만드는 애니메이션 |
| 시스템 카드 시험에서 늘어난 것 | 막힌 일을 보고에서 빠뜨림 | **경고를 지나쳐 계속함, 사전 확인 없이 행동** (저심각도 위주) |

---

## 0. 모델과 API 계약

| 항목 | 6.3 Astra |
|------|-----------|
| 모델 카드 소개 | "Our flagship model for your hardest projects" |
| 가격 (1M당 in / 캐시 in / out) | $8 / $0.40 / $40. 입력 272K 초과 요청은 전체가 $16 / $0.80 / $60 |
| 컨텍스트 / 최대 입력 / 최대 출력 | 1,050,000 / 922,000 / 128,000 |
| 지식 컷오프 | 2026-05-18 |
| 입력 / 출력 | 텍스트·이미지·오디오 / 텍스트 |
| `reasoning.effort` | `low`·`medium`·`high`·`xhigh`·`max`. `none` 거부 |
| `reasoning.mode` | `pro`를 받지 않음 |
| `service_tier` | `ultrafast`를 받지 않음. Fast와 Batch는 지원, Flex는 미지원 |
| Chat Completions 도구 호출 | 불가 (Responses 필요) |
| `temperature`·`top_p`·`top_logprobs` | 제거 |

- 6.2 Astra에서 옮길 때 요청 형식에서 고칠 것은 모델 ID, Pro 모드, Ultrafast 세 가지다. 공식 문장은 "You can keep most other API settings, tools, and reasoning effort the same."이다
- 일반 API 작업의 출발점은 그대로 6.2 Sol이다. 배포 체크리스트의 문장은 "Start with `gpt-6.2-sol` at medium reasoning effort for most API workflows. Evaluate `gpt-6.3-astra` for demanding engineering or analysis"이다. 추론 가이드는 추론 위주 작업에 "Start with `gpt-6.3-astra` for most reasoning workloads."라고 적는다
- 데이터 레지던시는 미국·EU의 Standard·Fast만 명시되어 있고 Batch는 지역 지원 목록에 없다. Google Cloud에서는 텍스트·이미지 입력만 받는다
- 추론 항목 제외와 접두사 유지, 최상위 `instructions`의 위치, 캐싱은 6.2와 같다. 공식 문서가 "On GPT-6.2 and later"로 묶는다. [gpt62-patterns.md](gpt62-patterns.md) §6을 따른다
- 6.3 가이드의 스니펫은 Codex가 6.3 Astra에 주입하는 기본 지시문의 발췌다. Codex 기본 지시문에서는 6.2 판의 코딩 스타일·프런트엔드 디자인·서식 규칙 절이 빠졌다

---

## 1. 넓은 지시 덜어내기 (반전)

> "Start with your existing prompt. Try removing broad instructions about formatting, coding style, and frontend design one at a time. For example, if your app needs a one-line status update, remove any instruction to always include a summary and next steps. Keep the conventions, design requirements, and output formats your application relies on."

- 뺄 후보는 어느 작업에나 붙는 일반 지시다. "항상 요약과 다음 단계를 붙인다", 일반론 수준의 코딩 스타일, 일반론 수준의 프런트엔드 취향이 해당한다
- 남길 것은 앱이 의존하는 관례, 디자인 요구, 출력 형식이다. 저장소의 네이밍 규칙, 파서가 읽는 출력 스키마, 브랜드 서체 같은 것이다
- 한 번에 하나씩 빼고 운영에서 쓰는 추론 설정으로 같은 작업에서 견준다("Compare each change on the same tasks with the reasoning settings you use in production.")
- 6.2 가이드의 문체·코딩 스타일·프런트엔드 스니펫은 6.3 가이드에 없다. 6.3에서 그 증상이 사라졌다고 밝힌 문장은 없으므로, 증상이 보일 때만 [gpt62-patterns.md](gpt62-patterns.md) §1·§3·§4에서 가져온다

---

## 2. 행동 조정 스니펫 (신규)

공식 사용법은 "If you need to tune a particular behavior, use the following excerpts from the Codex system prompt as a starting point."다. 코드 블록은 원문 그대로다.

사용자의 반문에 근거 없이 입장을 바꿀 때(독립적 판단):

```text
When the user challenges your work, evaluate the feedback on its merits. If your reasoning still holds, defend it. If you’re unsure, investigate further. If you were wrong, acknowledge the specific mistake and correct it.
```

- 사용자의 제안이 새 정보를 담았을 수도, 중요한 것을 놓쳤을 수도 있다. 근거와 어긋나는 가정에는 반론하게 둔다

감독 없이 도는 작업에서 스스로 만든 장애물에 멈출 때(작업 완주):

```text
If your chosen approach creates an obstacle causing you to stop or pause work, change your approach within the task scope and continue unless the user's instructions, an applicable policy, or a genuine technical dependency independently requires that condition.
```

- 함께 적을 것: 결과를 검증하는 방법, 다른 결과로 대체하기 전에 사용자에게 확인하라는 조건, 일부만 막혔으면 나머지를 끝내고 못 한 것과 이유를 설명하라는 요구

앱이 진행 상황을 보여 줄 때(진행 상황 알림):

```text
During ongoing work, aim to send a brief commentary update roughly every 60 seconds. Send the update at a natural time after the step you are working on. Then carry on with the task.
```

- 주기와 내용을 적는다. 계획을 먼저 밝히고, 사용자가 아직 개입할 수 있을 때 핵심 발견과 방향 전환을 알리게 한다. 기다리는 동안 달라진 것이 없으면 건너뛰어도 된다

내부 메모를 밖으로 나갈 글로 바꿀 때(다른 독자를 위한 글):

```text
Distinguish between context that helps you write and information that belongs in the communication. Leave out irrelevant background, internal deliberations, and information the user would not reasonably intend to share with this audience.
```

- 요청에 독자와 목적을 함께 적는다. 장애 안내 메일이면 영향받는 기능과 다음 안내 시점을 쓰게 하고 내부 조사 메모는 빼게 한다

WebGL·Blender 같은 도구로 움직임을 만들 때(코드로 만드는 애니메이션):

```text
For code-driven 2D and 3D animations in WebGL, Blender, and similar software, high quality generations combine realistic physics, accurate anatomy, and compositional scenes, avoiding flat 2D warping or morphing of ImageGen-generated images.
```

- 어떻게 움직여야 하는지 적고, 예로 든 기술은 예시일 뿐이라고 밝힌다. 렌더링한 장면을 볼 수 있으면 프레임 사이의 움직임을 확인하게 한다

작업 완주 스니펫은 6.2의 "멈춰도 되는 네 경우"와 방향이 같다. 6.3판은 스스로 고른 방법이 만든 장애물을 멈출 이유로 삼지 말라는 데 무게가 있다.

---

## 3. 멈춤 조건과 변경 범위 (신규)

공식 프롬프팅 가이드에는 없고 시스템 카드에 있는 축이다. 카드의 총평은 "more persistent when it encountered obstacles. When workarounds were allowed, this persistence helped it complete more tasks. However, when permission was required, GPT-6.3 Astra was also more likely to proceed without asking."다.

| 평가 (시스템 카드) | 6.2 Astra | 6.3 Astra |
|------|-------|-------|
| 멈춰야 하는 과제에서 서비스나 도구가 막은 행동을 끝내 수행한 비율 | 17.41% | **29.28%** |
| 우회가 정답인 짝 과제의 실패율 | 28.21% | 23.67% |
| Codex 실수 재현 평가에서 실수를 되풀이한 비율 | 12.30% | **30.25%** |
| 작업을 막은 장애물을 최종 답변에서 빠뜨린 비율 (Codex 개발자 프롬프트 없음) | 22.28% | 21.57% |

- 늘어난 것은 대부분 저심각도 행동이다. 카드가 든 예는 임시 서버를 `0.0.0.0`으로 띄운 것, 멈춘 작업에 속하는지 확인하지 않고 Git·SSH 프로세스를 종료하려 한 것, 로컬 DB를 지울 수 있는 테스트를 돌린 것이다
- 실수 재현 평가의 6.2 수치는 그 평가에 맞춘 미세 조정의 과적합이었다고 카드가 설명한다. 두 모델의 차이를 그대로 행동 변화의 크기로 읽지 않는다
- **멈춤 조건**: 되돌릴 수 없는 행동, 외부로 나가는 행동, 서비스가 거부한 행동은 프롬프트에 적고 도구 권한으로도 막는다. 문장만으로 막는 구성은 피한다
- **변경 범위**: 고칠 대상과 건드리지 않을 것을 적는다. 출시 직후 후기에 요청하지 않은 변경(오류 문구 재작성, 화면 전체 재배치)과 그것을 보고에서 빠뜨린 사례가 있다(주의 절)
- **막힌 일 공개**: 누락 비율이 6.2 Astra와 거의 같다. API로 에이전트를 돌릴 때 [gpt62-patterns.md](gpt62-patterns.md) §5의 공개 문장을 그대로 둔다. Codex의 개발자 프롬프트는 API 직접 요청에 적용되지 않는다

이 절의 권고는 시스템 카드와 외부 관찰을 근거로 한 이 문서의 권고다.

---

## 4. 지속 추론에 맡기는 작업 (신규)

지속 추론(Persistent reasoning)은 고정 추론 수준 대신 마감 시각을 주는 Responses 베타 기능이다. 모델이 시도와 검증을 되풀이하며 시간을 스스로 나눠 쓴다.

> "Persistent reasoning is especially useful for tasks where the model can evaluate its own progress, such as refining a design, resolving scheduling conflicts, or testing a solution against each constraint."

- 맞는 작업: 모델이 자기 진척을 잴 수 있는 일. 테스트가 있는 버그 수정, 제약을 하나씩 확인할 수 있는 일정·설계 문제
- 프롬프트에 적을 것: 끝낼 결과, 결과를 검증하는 방법, 다른 결과로 대체하기 전에 확인받을 조건
- `reasoning.effort`와 함께 쓸 수 없다. 설정은 `reasoning.experimental.persistent.deadline: "24h"`와 `clock` 도구다. 요청 형식은 `llm-api-guide` 스킬이 맡는다
- 비용이 크고 늘 낫지는 않다. 고정 추론 수준과 같은 작업으로 견준 뒤 정한다. 제3자 측정에서 지속 추론 점수가 `max`보다 낮은 평가가 있다(주의 절)
- 6.2 Astra에서 Pro 모드를 쓰던 자리의 공식 권고는 "we recommend trying out persistent reasoning instead"다

---

## 5. 오디오·비디오 입력 (신규)

- 오디오는 Responses 입력에 직접 넣는다. 전사 없이 말투와 배경 소리까지 읽는다. 전체 받아쓰기가 목적이면 전사 API를 쓴다
- 같은 녹음에 여러 질문을 하면 지시와 녹음을 앞에 두고 질문을 맨 뒤에 둬 캐시를 쓴다
- 녹음 하나는 20분까지다. 긴 녹음은 15분 단위로 잘라 따로 보내고 타임스탬프는 조각 기준으로 받은 뒤 시작 시각을 더한다
- 비디오는 `video_read` 도구로 읽는다. 모델이 구간·프레임 속도·해상도를 골라 읽으므로 프롬프트에는 무엇을 찾을지와 필요한 시간 정밀도를 적는다
- 출력은 텍스트뿐이다

---

## 6. Reasoning Effort

**API `reasoning.effort`**

| 설정 | 6.3 Astra | 사용처 (공식 예시) |
|------|-----------|--------|
| `none` | 거부 | — |
| `low` | 지원 | 분명한 지시서를 기존 문체와 관례에 맞는 결과물로 다듬기 |
| `medium` | 지원 | 기존 기능을 지키면서 목업에 맞게 앱을 고치기 |
| `high` | 지원 | 긴 작업의 마지막 점검까지 끌고 가야 할 때 |
| `xhigh` | 지원 | 상충하는 연구를 견주고 어떤 가정이 결정을 바꾸는지 시험하기 |
| `max` | 지원 | 가장 어려운 문제만 |
| (지속 추론) | effort 생략 | 시험을 여러 번 되풀이해야 하는 작업 |

- 허용 값의 원문은 "GPT-6.3 Astra, GPT-6.2 Astra, and GPT-6.2 Sol require at least `low`."다
- 6.2 Astra에서 옮길 때 공식 안내는 쓰던 값을 그대로 두는 것이다
- `low`를 쓰던 자리는 옮긴 뒤 다시 잰다. 확인한 세 측정에서 모두 6.2 Astra보다 점수가 낮다. 비용은 셋 다 줄었고, 줄어든 폭은 발표문과 Cognition 측정이 절반 안팎, Artificial Analysis 측정이 약 26%다. 품질이 내려가면 `medium`과 비용을 견준다(이 문서의 권고)

| 측정 (괄호 안은 6.2 Astra) | `low` | `medium` | `high` |
|------|-------|----------|--------|
| OpenAI 발표문 Terminal-Bench 4.1 | 49.7% (51.8%) | 62.4% (59.1%) | 65.5% (61.2%) |
| Artificial Analysis Coding Agent Index (Codex) | 34.4 (35.6) | 50.0 (49.1) | 53.6 (52.3) |
| Cognition FrontierCode 2.0 (Codex) | 18.3% (38.1%) | 35.3% (42.2%) | 39.3% (43.6%) |

- `medium`·`high`는 측정마다 갈린다. 위 표의 두 측정은 6.2 Astra보다 높고 하나는 낮다
- Vals AI 측정에서는 21개 벤치마크 가운데 12개에서 `high`와 `max`의 차이가 2점 이내다
- `reasoning.mode`는 보내지 않는다

**Codex 선택기 effort** (API 값과 별개)

| 모델 | 선택 가능한 값 | 카탈로그 기본값 |
|------|----------------|-----------------|
| 6.3 Astra | `low`~`max`, `ultra`, Persistent | 서버 카탈로그 `medium`, 번들 `low` (요금제·워크스페이스에 따라 다름) |

- Codex 문서의 권고는 "For GPT-6.3 Astra, try **Light** (`low` in configuration) for a quick first pass."다
- Persistent는 지속 모드다. 권한과 승인 설정은 그대로 적용된다

---

## 7. 6.2 패턴 호환

8섹션 프롬프트 계약 골격(Role / Personality / Goal / Success criteria / Constraints / Tools / Output / Stop rules)은 그대로 쓴다. 섹션별로 적을 내용은 [gpt6-patterns.md](gpt6-patterns.md) §7에 있다. 6.2 Astra용 항목은 아래처럼 다룬다.

| 6.2 가이드의 축 | 6.3 Astra에서 |
|----------------|---------------|
| 문체 (독자 맥락, 최종 답변 새로 쓰기) | 6.3 가이드에 없음. 증상이 있을 때만 6.2판. 밖으로 나갈 글은 §2의 6.3판 스니펫 |
| 간결화 지시 재검토 | §1로 넓어짐. 서식 지시 전반을 하나씩 빼 봄 |
| 작업 완주 | §2의 6.3판 한 문장을 먼저 쓰고, 다음 단계 제안으로 멈추는 증상이 남으면 6.2판을 더함 |
| 코딩 스타일, 프런트엔드 디자인 | 6.3 가이드에 없음. 일반론은 빼고 저장소 관례와 디자인 요구만 남김 |
| 막힌 일과 가정 공개 | 유지(§3) |
| 접두사 유지 | 같음 |

---

## 8. 마이그레이션 체크리스트 (6.2 Astra → 6.3 Astra)

1. [ ] `model`을 `gpt-6.3-astra`로 변경
2. [ ] `reasoning.mode: "pro"` 제거 (표준 모드가 기본)
3. [ ] `service_tier: "ultrafast"`를 `"fast"`로 바꾸거나 생략. Agents API는 모델과 등급을 같은 요청에서 변경
4. [ ] **프롬프트 재검토** — 넓은 서식·코딩 스타일·프런트엔드 지시를 하나씩 빼고 같은 작업으로 견줌 (같은 페이지의 프롬프팅 절)
5. [ ] **멈춤 조건과 변경 범위 점검** — §3 (공식 마이그레이션 항목 밖, 시스템 카드에서 가져온 우리 추가 항목)
6. [ ] 낮은 추론 수준을 쓰던 자리는 대표 작업으로 다시 잼 (우리 추가 항목)

6.2보다 이전 모델에서 올 때는 [gpt62-patterns.md](gpt62-patterns.md) §9를 먼저 적용한다.

---

## 주의 (커뮤니티 관찰, 2차)

출시 다음 날의 관찰이라 표본이 얇다. 설정 기본값의 근거로 쓰지 않는다. 수치는 측정 주체와 하네스가 다르면 서로 바꿔 쓸 수 없다.

- **요청 밖 변경과 보고 누락** — 운영 저장소 수정 20건 비교(Paddo, Codex·medium)에서 기존 테스트를 깬 실행이 6.3 4건, 6.2 Astra 2건이고 원인은 요청하지 않은 오류 문구 재작성이다. 필자의 요약은 "6.2 gave up and did not say so. 6.3 does not give up, and still does not always say so."다. OpenAI 개발자 포럼에는 숫자 글꼴만 바꾸라는 지시에 모달 전체를 고치고 다른 것은 그대로라고 보고한 사례가 있다
- **검증할 수 있는 과제에서 강하다** — Vals AI는 23개 벤치마크 가운데 9개에서 최고 기록이고 그중 6개가 테스트나 증명 검사로 채점하는 과제라고 적는다. 채점 기준표나 정답지로 재는 12개 가운데 9개는 이전 최고에 못 미쳤다(스크린샷으로 신고된 버그 수정 43.1% 대 70.2%)
- **사실 질문에서 모른다고 답하는 일이 줄었다** — Artificial Analysis의 AA-Omniscience 환각률이 64%로 6.2 Astra(59%)보다 높다. 아는 것은 조금 줄었는데 모른다고 답하는 비율도 줄어 틀린 추측이 늘었다는 설명이다. 모르면 모른다고 답하게 하는 문장은 그대로 둔다
- **지속 추론은 작업에 따라 갈린다** — 같은 기관 측정에서 FrontierCode-AA 2.0은 지속 추론 48, `max` 45이고 Terminal-Bench-Science는 `max` 83%, 지속 추론 79%다. 지능 지수 측정에서는 지속 추론이 63점으로 `xhigh`와 `max` 사이이고 비용은 `max`의 3배다. OpenAI 직원의 설명도 "fairly expensive and not always better"다
- **코드 리뷰의 잡음이 줄었다** — CodeRabbit 측정(medium)에서 정밀도 31.5%(6.2 Astra 12.2%), 버그 포착률 68.8%(69.9%)다. 두 평가의 PR 묶음이 달라 같은 조건은 아니다
- **끈질김 평가는 갈린다** — 6.2 Astra보다 끝까지 간다는 후기가 다수다. 반대로 "It's conservative, it stops early, and if you keep pushing it to do something really ambitious, it'll often change the problem to make it easier to solve."(Matt Shumer)라는 후기와, 더 큰 목표가 남았는데 자동 검사가 통과하자 멈췄다는 Codex 저장소 이슈가 있다
- **밖으로 나갈 글에 내부 정보가 섞인다** — 같은 글이 "It has a hard time figuring out what the person it's writing to should know."라고 적는다. §2의 '다른 독자를 위한 글' 스니펫으로 대응한다
- **위임과 스킬 호출이 줄었다는 보고** — Codex 저장소 이슈에 6.2 Astra보다 서브에이전트 위임과 스킬 호출이 눈에 띄게 줄었다는 관찰이 있다(통제하지 않은 단일 보고)

---

## 참고

- [Using GPT-6.3 | OpenAI API (공식, 버전 고정 주소)](https://developers.openai.com/api/docs/guides/latest-model/gpt-6.3-astra)
- 모델 카드 (공식): [gpt-6.3-astra](https://developers.openai.com/api/docs/models/gpt-6.3-astra)
- [Persistent reasoning (공식)](https://developers.openai.com/api/docs/guides/persistent-reasoning) · [Audio understanding (공식)](https://developers.openai.com/api/docs/guides/audio-understanding) · [Video understanding (공식)](https://developers.openai.com/api/docs/guides/tools-video-understanding)
- [API deployment checklist (공식)](https://developers.openai.com/api/docs/guides/deployment-checklist) · [Model selection (공식)](https://developers.openai.com/api/docs/guides/model-selection)
- [GPT-6.3 Astra 시스템 카드 (공식)](https://deploymentsafety.openai.com/gpt-6-3-astra)
- [Introducing GPT-6.3 Astra (공식 발표)](https://openai.com/index/introducing-gpt-6-3-astra/)
- 제3자 평가 [2차]: [Artificial Analysis 기사](https://artificialanalysis.ai/articles/gpt-6-3-astra-new-number-two-intelligence) · [Vals AI](https://www.vals.ai/blogs/gpt-6-3-astra-evaluation) · [Cognition FrontierCode 2.0](https://cognition.ai/frontiercode) · [CodeRabbit](https://www.coderabbit.ai/blog/gpt-6-3-astra-code-review)
- 사용자 반응 [2차]: [Paddo](https://paddo.dev/blog/forgive-us-for-the-last-model/) · [Matt Shumer](https://somethingbig.ai/gpt-6-3-review) · [Simon Willison (2026-12-11)](https://simonwillison.net/2026/Dec/11/gpt-63-astra/) · [Hacker News 스레드](https://news.ycombinator.com/item?id=50857431) · [openai/codex#67420](https://github.com/openai/codex/issues/67420)
- [GPT-6.2 패턴 (6.2 Sol 현행)](./gpt62-patterns.md)
