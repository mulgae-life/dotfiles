# Gemini 4 (Argon·Carbon·Hydrogen·Neon·Helium) 프롬프트 패턴

대상 모델: `gemini-4-argon` · `gemini-4-carbon` · `gemini-4-hydrogen` · `gemini-4-neon` · `gemini-helium`. Cloud 전용 `-cyber-permissive` 변형은 별도 ID로 다룬다. 기존 링크를 유지하기 위해 파일명은 바꾸지 않는다.

## 목차
- [작성 체크리스트](#작성-체크리스트)
- [1. 모델 계약](#1-모델-계약)
- [1.1 Carbon 차이 체크리스트](#11-carbon-차이-체크리스트)
- [1.2 Hydrogen 차이 체크리스트](#12-hydrogen-차이-체크리스트)
- [1.3 Neon 차이 체크리스트](#13-neon-차이-체크리스트)
- [1.4 Helium 차이 체크리스트](#14-helium-차이-체크리스트)
- [2. 프롬프팅 권고](#2-프롬프팅-권고)
- [3. 사고 수준과 출력 한도](#3-사고-수준과-출력-한도)
- [4. 3.x와 공유하는 계약](#4-3x와-공유하는-계약)
- [참고](#참고)

> **적용 순서**: 모델별 계약 표 → 대상 모델의 차이 체크리스트(Carbon·Hydrogen·Neon·Helium) → 공통 본문. 공통 본문은 Argon·Carbon 기준으로 적었고, Hydrogen은 §1.2에서, Neon은 §1.3에서, Helium은 §1.4에서 같다고 확인한 항목만 공유한다. Argon 전용 성향은 따로 표시한다. [gemini3-patterns.md](gemini3-patterns.md)의 3.x 전용 처방은 자동 적용하지 않으며, 나머지는 이 스킬의 범용 원칙을 적용한다.

---

## 작성 체크리스트

목표와 성공 조건, 검증 수단, 되돌릴 수 없는 단계 앞 확인의 세 항목은 Argon·Carbon에만 적용한다. Hydrogen은 나머지 항목에 [§1.2](#12-hydrogen-차이-체크리스트)를, Neon은 [§1.3](#13-neon-차이-체크리스트)을, Helium은 [§1.4](#14-helium-차이-체크리스트)를 더해 적용한다.

- [ ] **ID·서비스·API 방식 확정**: `gemini-4-argon`·`gemini-4-carbon`·`gemini-4-hydrogen`·`gemini-4-neon`·`gemini-helium` 가운데 대상과 실제 서비스·API 경로를 확인한다. Helium의 ID에는 `4`가 없다. Hydrogen의 후속 모델은 Helium이고, Hydrogen은 종료일과 자동 연결 공지 없이 계속 제공하므로 옮기려면 ID를 직접 바꾼다. Developer API의 `gemini-4-argon`은 2026-12-15부터 Carbon이 Carbon 요율로 응답하고 새 프로젝트는 호출할 수 없으므로 Carbon(빠른 응답은 Neon)으로 바꾼다. Cloud에서는 계속 제공한다. agy의 `-low`·`-medium`·`-high`·`-xhigh` 변형을 API 모델 ID로 쓰지 않는다
- [ ] **목표와 성공 조건을 먼저**: 장시간 실행 전에 측정 가능한 목표·성공 조건·이정표를 정한다. 시작 전에 경계 사례·성공 조건 질문과 도구 접근 확인을 하게 한다
- [ ] **검증 수단 제공**: 테스트·로그·스크린샷처럼 기존 검증 수단을 주고, 부족하면 재현 가능한 검사와 기준 결과를 마련한다. 잴 것이 아예 없으면 기준 측정부터 만들게 한다
- [ ] **되돌릴 수 없는 단계 앞 확인**: 끝까지 자율 실행하게 하되 되돌릴 수 없는 단계에서는 멈춰 확인받게 한다
- [ ] **길이 목표에 기대지 않음**: 다섯 모델 모두 토큰 수·단어 수 같은 길이 목표를 따르지 않는다(공식 제한). 깊이는 `thinking_level`로 조절한다. 분량이 중요하면 항목 수·절 구성으로 잡아 보되 길이를 보장하는 공식 수단은 아니다
- [ ] **고정 내용은 앞에**: 암시 캐싱이 공통 접두부에 걸린다. 명시 캐싱(`cached_content`)은 없다. 직렬화 순서는 `thinking_level`·내장 도구 → 도구 선언 → `system_instruction` → 이력이고, 처음 달라진 지점부터 아래가 모두 무효다
  - 세션 중간에 `thinking_level`을 바꾸지 않는다(접두부 전체 무효)
  - 지연 로딩하지 않는 도구의 목록과 배열 순서를 고정한다. 직렬화된 도구 선언이 달라지면 `system_instruction`과 이력까지 무효다. 지연 로딩 도구는 이름순으로 직렬화돼 배열 순서가 캐시에 영향을 주지 않는다
  - 타임스탬프·UUID·세션 ID는 `system_instruction`이 아니라 마지막 user 메시지에 넣는다
- [ ] **대화 중간의 지시 변경은 `system_input`**(Developer API Interactions `v1beta`, Preview): `system_instruction`이나 `tools`를 고치면 캐시가 무효가 된다
  - Carbon·Neon·Hydrogen·Helium의 `model` 요청만 지원한다. `content`에는 텍스트만 넣고, 도구를 더하거나 뺄 때만 텍스트를 생략할 수 있다
  - `user_input` 바로 앞에 턴당 하나만 두고, `function_result`와 같은 요청에는 넣지 않는다(400)
  - 앞선 지시는 지워지지 않으므로 무엇이 바뀌었는지 함께 적는다
  - 사용자 함수는 `added_tools`·`removed_tools`로 바꾸고 최상위 `tools`는 처음 목록을 매 턴 그대로 보낸다
- [ ] **`previous_interaction_id`는 대화 턴만 저장**: `tools`·`system_instruction`·`generation_config`는 매 턴 같은 값을 다시 보낸다. 값이 달라지면 접두부가 바뀌고, `tools`를 빼면 모델은 이미 호출한 도구만 안다
- [ ] **도구 직전 텍스트**: 도구 호출 앞에 구조 없는 텍스트를 두지 않고 지시는 `\n\n`으로 구분한다. 중간 메모는 `update`(`previous_step`·`plan`·`next_step`) 같은 전용 함수로
- [ ] **제거**: `temperature`·`top_p`·`top_k`·`candidate_count`, `thinking_budget`, `minimal`(Helium은 지원), 미리 채운 model 턴. Cloud면 `frequency_penalty`·`presence_penalty`도. Developer API는 범위 안의 sampling 값을 경고 없이 무시하고, 범위 밖 값과 Interactions의 `top_k`는 400이다
- [ ] **Argon 응답 성향은 확인 후 반영**: 문체 지시를 잘 따르고 얼버무림·반복·상투어가 적다는 주장은 Argon 출시 자료에 한정한다. Carbon으로 확대하거나 문체 지시를 빼는 근거로 바로 쓰지 않는다

---

## 1. 모델 계약

| 항목 | Argon | Carbon | Hydrogen | Neon | Helium |
|------|------|------|------|------|------|
| 안정 버전 ID·출시 | `gemini-4-argon`, 2026-10-13 GA | `gemini-4-carbon`, 2026-11-10 GA | `gemini-4-hydrogen`, 2026-11-12 | `gemini-4-neon`, 2026-11-18 GA | `gemini-helium`, 2026-12-18 GA |
| 사고 수준 | `low`·`medium`·`high`, 기본 `medium` | `low`·`medium`·`high`, 기본 `medium` | `low`·`medium`·`high`·`xhigh`, 기본 `high` | `low`·`medium`·`high`·`xhigh`, 기본 `high` | `minimal`·`low`·`medium`·`high`·`xhigh`, 기본 `high` |
| Cloud 사이버 변형 | `gemini-4-argon-cyber-permissive`, 기본 `HIGH` | `gemini-4-carbon-cyber-permissive`, 기본 `HIGH` | 문서에 없음 | `gemini-4-neon-cyber-permissive`, 기본 `HIGH` | 문서에 없음 |
| 선택 기준 | 대부분의 고급 개발·지식 작업, 빠른 반복. 현행 권장 구성에는 없음 | 장시간 비동기 작업과 깊은 검증. Neon `high`·`xhigh`로 막힌 문제를 넘길 모델 | 일상 코딩, 도구를 쓰는 에이전트, 멀티모달 문서 작업, 병렬 서브에이전트 실행. 현행 권장 구성에서는 Helium으로 바뀜 | 개발자나 코딩 에이전트가 답을 기다리는 복잡한 대화형 소프트웨어·지식·과학 작업. 3.1 Pro Preview에서 하던 작업과 Argon의 일반 코딩·기업 추론 작업을 옮길 모델 | 대량 처리, 병렬 서브에이전트 실행, 컴퓨터 사용, 일상 코딩, 멀티모달 문서·영상 처리. Hydrogen과 3.8 Flash 이하 Flash 모델의 권장 업그레이드이자 새 프로젝트의 기본 출발점 |
| Developer API 일반 입력 / 출력 | 지원 중단. 기존 프로젝트의 요청은 Carbon 요율로 처리 | `$4 / $20` | `$1.50 / $7.50` | `$3 / $15` | `$1.50 / $7.50` |
| 제공 경로 | Cloud, Antigravity(Enterprise). Developer API는 2026-12-15 지원 중단 | 유료 Gemini API·AI Studio, Cloud, Antigravity | 무료·유료 Gemini API·AI Studio, Cloud, Antigravity | 유료 Gemini API, AI Studio(Google AI Pro·Ultra 구독), Cloud(검증된 기업 고객), Antigravity | 무료·유료 Gemini API·AI Studio, Cloud(검증된 기업 고객, `global`·`us`), Antigravity |
| Antigravity 자격 | Enterprise만(Free·Plus·Pro·Ultra 미지원) | 유료 Pro·적격 프리미엄 기기 체험판, Ultra, Enterprise; ADC는 프로젝트 접근 권한 필요 | 모든 요금제(Free·Plus 포함) | 유료 Pro·적격 프리미엄 기기 체험판, Ultra, Enterprise | 모든 요금제(Free·Plus 포함) |

사이버 변형은 별도 승인 조건을 따른다. 아래 API 계약은 Argon·Carbon 공통이며, 서비스별 차이는 그대로 구분한다. Hydrogen이 다른 항목은 §1.2, Neon은 §1.3, Helium은 §1.4에 있다.

| 항목 | 공통 계약 |
|------|------|
| 창 | 입력 + 사고 + 출력 통합 1,048,576 |
| 출력 한도 | 총 출력 예산 기본 65,536. 두 API의 포그라운드 한 구간은 직접 비스트리밍 HTTP 32,768·스트리밍 65,536. 최신 SDK는 자동 이어 쓰기로 전체 결과를 합침. 최대 1,048,576 − 입력 토큰 |
| 사고 수준 | `low`·`medium`·`high` (기본 `medium`). `minimal` 없음 |
| `thinking_budget` | Gemini API GenerateContent: 단독이면 가까운 수준으로 바뀌고 경고, `thinking_level`과 함께면 400 / Gemini API Interactions·Cloud: 400 |
| 캐싱 | 암시 캐싱만, 적중 95% 할인. Gemini API·Cloud 모두 최소 4,096토큰. 보존과 쓰기 요금은 표 아래 |
| 입력·출력 | 텍스트·이미지·영상·음성·PDF → 텍스트. 이미지·음성 생성, Live API 미지원 |
| 도구 | 함수 호출·코드 실행·구조화 출력·검색·지도·URL·파일 검색. 컴퓨터 사용은 2026-10-30 GA |
| 캐시 읽기 | Developer API 일반 요율은 `$0.20`. 무료 API 등급 미지원. Cloud 가격은 별도 확인 |

**캐시 보존**

- **Cloud**: 지속형 캐싱(durable caching)이 기본이다
- **Developer API**: 메모리에서 밀려난 접두부를 디스크에 최대 12시간 더 둘 수 있다. 보존을 보장하지는 않는다. 데이터 무보존(ZDR) 예외를 승인받은 프로젝트는 메모리만 쓴다

**캐시 쓰기 요금(2027-01-12부터)**

- **Developer API**: Gemini 4 전 모델에 서비스 등급별 기본 입력 요율의 1.25배. Batch는 제외
- **Cloud**: Hydrogen 이후 모델에 표준 입력 요율의 1.25배. 보존 시간을 늘리면 더 올라간다
- **쓰기 끄기**: Developer API에서 접두부를 다시 쓰지 않는 요청에 지정한다. 이미 있는 캐시는 계속 읽는다
  - Interactions: `"cache_control": {"mode": "off"}`. 다음 턴으로 이어지지 않으므로 매 턴 지정한다
  - GenerateContent(REST): `"cacheControl": {"mode": "OFF"}`

### 1.1 Carbon 차이 체크리스트

- [ ] **Argon 기반의 같은 계열**: 요청 스키마는 유지한다. 공통 계약을 서로 다르게 복제하지 않는다
- [ ] **사고량·비용 재평가**: 복잡한 과제에서 Argon보다 사고·검증에 더 많은 토큰과 시간을 쓴다. 단가가 같다고 작업 비용이 같지는 않다
- [ ] **속도가 필요하면 Neon·Hydrogen**: Carbon은 어려운 원인 분석·설계·감사·수학·과학 작업부터 평가하고, 속도가 필요한 작업은 Neon이나 Hydrogen에 둔다
- [ ] **역할 분담은 선택지**: 필요하면 Carbon `medium`·`high`가 설계·조율·검증을, Argon·3.8 Flash가 독립적인 구현을 맡는다. Argon은 직접 고를 수 있는 Cloud·Antigravity(Enterprise)에서만 쓴다. `/swarm`은 미리보기이며 위임 의무가 아니다
- [ ] **추가 스킬·회고는 제안으로**: 공식 `gemini-frontend-design` 스킬과 회고 후 시각 설명을 검토하되, 기존 디자인 체계를 무시하거나 지침 파일을 자동 수정하지 않는다

### 1.2 Hydrogen 차이 체크리스트

- [ ] **Carbon에서 파생한 빠른 실행용 모델**: Argon·Carbon에서 옮길 때 요청 스키마는 그대로다. 통합 창, 암시 캐싱(최소 4,096토큰), sampling 무시, `minimal` 거부, 지원 도구는 같다
- [ ] **기본 사고 수준이 `high`**: `xhigh`는 `high`로 부족한 어려운 다단계 문제에만 쓴다. 3.8 Flash의 `medium` 기본값에 맞춰 둔 작업은 `medium`을 명시한다
- [ ] **비스트리밍 구간도 65,536**: Argon·Carbon의 직접 비스트리밍 HTTP 32,768 한도가 없다
- [ ] **도구는 함수 호출로 선언**: 도구 선언 없이 시스템 지시로 원시 텍스트 JSON 도구 호출을 내게 하면 `MALFORMED_FUNCTION_CALL`이 날 수 있다. JSON 응답은 구조화 출력으로 제한한다
- [ ] **실행 역할은 선택지**: 공식 예시는 Carbon이 설계와 막힌 문제를 맡고 코드 수정·병렬 서브에이전트 작업·테스트 실행을 Hydrogen에 넘긴다. 위임 의무는 아니다
- [ ] **이력을 압축·편집하는 하네스**: 사고 서명은 같은 대화 이력·모델·프로젝트 안에서 고치지 않고 돌려보낸다. 앞 턴이나 시스템 지시·도구 선언을 바꾸면 요청은 처리되지만 맞지 않는 사고가 컨텍스트에서 빠진다(Cloud). 손상된 서명은 400이다. 현재 턴에서는 각 단계의 첫 `functionCall`에 서명이 있어야 하고(빼면 400), 병렬 호출의 서명은 첫 `functionCall`에만 둔다(복사하면 400)
- [ ] **Office·OpenDocument 파일 입력**: Word·PowerPoint·Excel과 OpenDocument 파일을 PDF로 바꾸지 않고 넣을 수 있다(Cloud의 Hydrogen·Neon 가이드에 명시. Developer API 변경 기록은 대상 모델을 적지 않음)
- [ ] **응답 성향은 확인 후 반영**: 읽기·검색 호출을 병렬로 묶고 맥락이 부족하면 알린다는 설명과 속도 수치는 Google 주장이다. 병렬 호출이나 누락 보고를 다시 지시하는 문장은 실제로 빠질 때만 넣는다
- [ ] **§2의 다섯 운용 축은 Argon·Carbon용**: 길이 목표를 따르지 않는 점, 고정 내용을 앞에 두는 점, 도구 직전 텍스트 규칙은 Hydrogen에도 적용한다

### 1.3 Neon 차이 체크리스트

- [ ] **Carbon에서 파생한 중간 모델**: Hydrogen과 Carbon 사이에 놓인다. Helium·Hydrogen으로 부족하고 Carbon의 추가 검증까지는 필요 없는 복잡한 작업에 쓴다
- [ ] **API 계약은 Hydrogen과 같음**: §1.2의 사고 수준, 비스트리밍 구간 65,536, 도구 선언, 서명 규칙, Office·OpenDocument 파일 입력 항목을 그대로 적용한다. 다른 Gemini 4 모델에서 옮길 때 요청 스키마는 그대로다
- [ ] **유료 등급 전용**: Developer API 무료 등급이 없다. Cloud는 검증된 기업 고객에게 `global`·`us`·`eu`에서 제공한다
- [ ] **Argon·Carbon에서 옮길 때**: 기본 사고 수준이 `medium`에서 `high`로 바뀐다. 기존 지연을 유지하려면 `medium`을 명시한다
- [ ] **`xhigh`는 아껴 씀**: Artificial Analysis 지능 지수(제3자 측정)에서 `high`보다 1점 높고 출력 토큰은 2.3배였다. `high`로 부족한 과제에서만 평가한다
- [ ] **계획·검증 역할은 선택지**: 공식 예시는 Neon이 계획하고 검증하며 Hydrogen 서브에이전트에 실행을 넘긴다. 위임 의무는 아니다
- [ ] **응답 성향은 확인 후 반영**: 중복 파일 읽기 감소, 압축 뒤 작업 지속, 지어낸 주장 감소는 Google 주장이다. 관련 지시는 과제별로 확인한 뒤에만 뺀다
- [ ] **§2의 다섯 운용 축은 Neon 문서에 없음**: Neon용 개발 가이드는 AI Studio Learn 목록에 없다. 길이 목표를 따르지 않는 점, 고정 내용을 앞에 두는 점, 도구 직전 텍스트 규칙은 Neon에도 적용한다

### 1.4 Helium 차이 체크리스트

- [ ] **Hydrogen에서 파생한 후속 모델**: API 문서는 Gemini 4 모델로 묶어 다룬다. Hydrogen은 종료일 공지 없이 계속 제공하고, Cloud `eu` 위치가 필요하면 Hydrogen이나 Neon을 쓴다
- [ ] **API 계약은 Hydrogen과 같음**: §1.2의 기본 사고 수준 `high`, 비스트리밍 구간 65,536, 도구 선언, 서명 규칙, Office·OpenDocument 파일 입력 항목을 그대로 적용한다. 요율도 Hydrogen과 같고 Developer API 무료 등급에서도 제공한다
- [ ] **`minimal` 지원**: 사고를 거의 끄는 수준이고 Gemini 4 가운데 Helium만 받는다. 빠른 채팅·추출·분류에 쓰고 정확도를 확인한다. Antigravity에는 없다
- [ ] **영상 처리 기본이 `auto`**: 영상 파트의 처리 방식(Interactions는 `processing`, GenerateContent는 `media_processing`)을 생략하면 짧은 영상은 고정 추출, 긴 영상은 에이전트형으로 처리한다
  - 지원 SDK 버전의 요청에만 적용되고, 최소 버전은 서비스와 API마다 다르다. 구 SDK·REST 직접 호출·Interactions `background=true`는 `static`이므로 `auto`가 필요하면 명시한다
  - 이력을 직접 관리하면 `processing_call`·`processing_result` 단계(GenerateContent는 `MEDIA_PROCESSING` 파트)와 서명을 그대로 돌려보낸다
  - 구간·프레임 수·콘텐츠 층은 고정 추출에서만 지정한다. Interactions는 `processing`에 `{"type": "static", …}` 객체로 넣고, GenerateContent는 `video_metadata`와 함께 `media_processing="STATIC"`을 명시한다
- [ ] **PDF는 쪽 이미지만**: 문서 처리 옵션을 생략하면 288 DPI 쪽 이미지만 읽는다. 추출 텍스트도 필요하면 Interactions는 `processing.page_options.content_layers`를 `["page_image", "page_text"]`로, GenerateContent는 `document_metadata`의 `content_layers`를 `["PAGE_IMAGE", "PAGE_TEXT"]`로 지정한다. 명시해서 받은 추출 텍스트는 과금된다
- [ ] **Hydrogen에서 옮길 때**: `medium`은 Hydrogen의 `medium`보다 조금 높게 보정됐으므로 다시 평가한다(Cloud)
- [ ] **대화 도중 모델을 바꿀 때**: 서버가 이전 모델의 서명을 오류 없이 버리므로 넘기기 전에 상태 요약을 남긴다(Cloud). 이력의 서명과 `thought` 블록은 지우지 않고 그대로 돌려보낸다
- [ ] **`max_output_tokens`를 낮게 고정하지 않음**: 사고 중에 한도를 다 쓰면 빈 응답이 올 수 있다. 낮은 값은 지우거나 65,536으로 올린다(공식 예제 모음이 적은 하한은 32,768)
- [ ] **낮은 사고 수준은 품질을 확인**: Artificial Analysis 지능 지수(제3자 측정)는 `xhigh` 55, `high` 50, `medium` 40, `low` 25, `minimal` 21이고, 도구 없이 답하는 시험의 환각률은 `xhigh` 18%, `low` 30%, `minimal` 59%다
- [ ] **실행 역할은 선택지**: 공식 예시는 Carbon이나 Neon이 설계하거나 어려운 버그를 가려낸 뒤 코드 수정·병렬 서브에이전트 작업·테스트 반복을 Helium에 넘긴다. 위임 의무는 아니다
- [ ] **단계별 추론 지시를 줄임**: 공식 예제 모음은 장황한 단계별 추론 지시를 덜고 `thinking_level`로 조절하라고 적는다
- [ ] **응답 성향은 확인 후 반영**: 필요한 곳만 고치고 확인하지 못한 내용을 수정 전에 알린다는 설명과 수치는 Google 주장이다. 범위 준수나 누락 보고를 다시 지시하는 문장은 실제로 빠질 때만 넣는다
- [ ] **§2의 다섯 운용 축은 Helium 문서에 없음**: Helium용 AI Studio 개발 가이드는 없다. 길이 목표를 따르지 않는 점, 고정 내용을 앞에 두는 점, 도구 직전 텍스트 규칙은 Helium에도 적용한다

---

## 2. 프롬프팅 권고

[공식, AI Studio의 Argon·Carbon 개발 가이드가 각각 제시한 다섯 운용 축]

1. **착수 전에 의도를 맞춘다** (Align on intent before long runs) — 목표·이정표 합의, 질문 먼저, 사전 점검, 합의 후에는 턴마다 끼어들지 않고 끝까지 실행
2. **검증 수단을 준다** (Give the model a way to verify its work) — 테스트·로그·스크린샷 같은 기존 신호를 주고, 부족하면 재현 가능한 검증 스크립트와 기준 점수로 변경마다 확인
3. **멀티모달 참조를 쓴다** (Use multimodal references) — 참조 이미지 1~2개나 `DESIGN.md`, 화면 녹화 + 음성 설명
4. **조율자로 쓴다** — Argon 가이드는 Argon + 3.8 Flash, Carbon 가이드는 Carbon + Argon·3.8 Flash를 제시. 독립적인 큰 작업에서 선택지로 검토
5. **지난 작업을 회고시킨다** — 막힌 지점과 저장소 함정을 돌아보고 `AGENTS.md`·스킬 갱신을 제안하게 함

권고 예시 원문(검증 수단 제공):

```text
First, write a headless Chrome script that crawls every route in src/routes/, inspects the live DOM and accessibility tree, and logs all violations to record our baseline score. ... Re-run your script after each change to verify that each single fix resolves the entire cluster with zero regressions. Keep going until all routes pass with zero violations.
```

---

## 3. 사고 수준과 출력 한도

| 수준 | 용도 |
|------|------|
| `low` | 분류·라우팅·추출, 가벼운 분석·글쓰기, 비용 민감 작업 |
| `medium` | 대부분의 작업, 복잡한 코드·에이전트 작업 권장 |
| `high` | 다중 파일 원인 분석, 취약점 패치, 어려운 수학·과학, 초기 설계. 장문 출력과 함께 |

Hydrogen과 Neon은 기본이 `high`다. `low`는 비용·지연에 민감한 대량 처리, `medium`은 대화형 코딩과 지연에 민감한 도구 호출, `high`는 대부분의 작업, `xhigh`는 `high`로 부족한 어려운 다단계 문제에 쓴다. `xhigh`는 단순한 추출 작업에서 과하게 생각하거나 출력 한도를 소진할 수 있다. Helium은 같은 네 수준에 `minimal`을 더해 받는다(§1.4).

- 지원하는 수준을 모두 평가하고 품질 기준을 넘는 가장 낮은 수준을 고른다
- `max_output_tokens`는 모델의 사고·함수 호출·최종 응답을 합친 상한이다. 대부분의 코딩은 기본 65,536부터 평가한다. 토큰을 줄이려면 사고 수준을 낮춘다
- Interactions 장문 출력은 `background=True`와 큰 출력 예산, 또는 포그라운드 이어 쓰기다. 포그라운드 자동 이어 쓰기는 Python 2.34.0+·JS 2.32.0+가 기본 지원하며 `background=False`에서도 64K 초과 결과를 합친다
- GenerateContent 자동 이어 쓰기는 Python 2.30.1+·JS 2.29.1+다. 직접 루프는 원래 요청과 `continuation_token`을 재전송하며 부분 출력을 입력에 붙이지 않는다
- Cloud 장문 출력은 두 API 모두 `v1beta1`에서 지원한다. OpenAI 호환 계층은 이어 쓰기를 지원하지 않는다
- 구간별 HTTP 시간 제한과 전체 호출 제한을 구분한다. 누적 입력 토큰으로 압축을 판단하지 않고, 이어 쓰기가 끝난 뒤 압축한다
- Carbon AI Studio 개발 가이드의 포그라운드 이어 쓰기 미제공 문장 대신 [현재 장문 출력 문서](https://aistudio.google.com/docs/long-decode)를 따른다

---

## 4. 3.x와 공유하는 계약

공식 문서가 Gemini 4와 3을 함께 명시했거나 Argon·Carbon 문서가 같은 요구를 다시 적은 항목만 [gemini3-patterns.md](gemini3-patterns.md)의 절을 따른다.

- 사고 서명·이력 보존 → §4 (Argon·Carbon의 GenerateContent 체크리스트)
- 함수 결과 짝(`id`·`name`·순서) → §5 (Argon·Carbon의 Cloud 가이드). 의존 관계 없는 조회까지 모두 직렬화하지 않는다
- 구조화 출력 + 내장 도구 → §5 (Gemini 4·3 계열, Preview). Developer API의 구 필드 호환성은 미확인
- 미디어 해상도 → §6 ("Gemini 4 and Gemini 3 models"). 영상의 에이전트형 처리는 별도 설정(Interactions `processing: "agentic"`, GenerateContent `media_processing="AGENTIC"`. 기본은 고정 추출. Helium은 지원 SDK에서 기본 `auto`이고 Interactions 백그라운드 요청은 고정 추출 그대로)

---

## 참고

- 새 기능: [Argon](https://aistudio.google.com/docs/whats-new-gemini-4-argon) · [GenerateContent판](https://aistudio.google.com/docs/whats-new-gemini-4-argon?generate-content=true) · [Carbon](https://aistudio.google.com/docs/whats-new-gemini-4-carbon) · [GenerateContent판](https://aistudio.google.com/docs/whats-new-gemini-4-carbon?generate-content=true) · [Hydrogen](https://aistudio.google.com/docs/whats-new-gemini-4-hydrogen) · [GenerateContent판](https://aistudio.google.com/docs/whats-new-gemini-4-hydrogen?generate-content=true) · [Neon](https://aistudio.google.com/docs/whats-new-gemini-4-neon) · [GenerateContent판](https://aistudio.google.com/docs/whats-new-gemini-4-neon?generate-content=true) · [Helium](https://aistudio.google.com/docs/whats-new-gemini-helium) · [GenerateContent판](https://aistudio.google.com/docs/whats-new-gemini-helium?generate-content=true)
- AI Studio 개발 가이드: [Argon](https://aistudio.google.com/learn/gemini-4-argon-developer-guide) · [Carbon](https://aistudio.google.com/learn/gemini-4-carbon-developer-guide)
- 모델 페이지: [Argon](https://aistudio.google.com/docs/models/gemini-4-argon) · [Carbon](https://aistudio.google.com/docs/models/gemini-4-carbon) · [Hydrogen](https://aistudio.google.com/docs/models/gemini-4-hydrogen) · [Neon](https://aistudio.google.com/docs/models/gemini-4-neon) · [Helium](https://aistudio.google.com/docs/models/gemini-helium) · [모델 선택](https://aistudio.google.com/docs/choosing-a-model)
- [Long decode](https://aistudio.google.com/docs/long-decode) · [Thinking](https://aistudio.google.com/docs/thinking) · [Pricing](https://aistudio.google.com/docs/pricing) · [Video understanding](https://aistudio.google.com/docs/video-understanding) · [Document processing](https://aistudio.google.com/docs/document-processing)
- Cloud 개발 가이드: [Argon](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/guides/gemini-4-argon) · [Carbon](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/guides/gemini-4-carbon) · [Hydrogen](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/guides/gemini-4-hydrogen) · [Neon](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/guides/gemini-4-neon) · [Helium](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/guides/gemini-helium) · [사고 서명](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/thinking/thought-signatures)
- 제3자 측정 [2차]: [Artificial Analysis — Gemini 4 Neon](https://artificialanalysis.ai/models/gemini-4-neon) · [Artificial Analysis — Gemini Helium](https://artificialanalysis.ai/articles/gemini-helium)
- 공식 예제 모음: [google-gemini/cookbook](https://github.com/google-gemini/cookbook/blob/main/quickstarts/Get_started.ipynb)
