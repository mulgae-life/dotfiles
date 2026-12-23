# 변경 이력

버전마다 무엇이 바뀌었는지 적는다. 결정의 이유는 [docs/DECISIONS.md](docs/DECISIONS.md)에 있고, 공개 레포의 [릴리즈 노트](https://github.com/mulgae-life/dotfiles/releases)는 같은 버전 절의 내용이다.

## v2.88 — Claude Opus 5.6·Sonnet 5.6을 더하고 Claude Code 자동 압축 기준을 500K로 올림
- `writing-prompts`에 Opus 5.6·Sonnet 5.6 추가. 5.5에서 옮길 때 확인할 체크리스트(API 계약 변경, effort 재측정, 증상별 처방)와 공식 영문 스니펫을 더하고, 모델별로 읽을 절 표에 두 모델을 추가. Opus 4.8·Sonnet 4.6 기법을 빼 Claude 4.x 문서는 Haiku 4.5 전용으로 변경
- `llm-api-guide`의 Claude 예제 모델을 `claude-opus-5-6`으로 변경. 5.5용 코드가 깨지는 변경(30일 데이터 보존, 대화 이력 편집 400, `schema_enforcement_failed`, 비표준 스키마 키워드, 컴퓨터 사용 도구, MCP 서버 이름, 사고 끄기 불가 등)을 두 모델별로 정리하고, 사고 블록 호환 범위와 요청 모델별 서버 폴백을 현행 공식 문서에 맞춤. `langchain-guide`의 접두사 검사 모델에 두 모델 추가
- Claude Code의 자동 압축 기준(`autoCompactWindow`)을 400K에서 500K 토큰으로 변경. Codex 400K와 agy 512K는 유지. agy README의 Orchestrator 기본 실행 모델을 Helium으로 정정하고, 검증 버전을 Claude Code 2.1.357, Codex 0.180.0, agy 1.6.3으로 갱신

## v2.87 — 이식 스킬 6개를 상류 최신에 맞추고 스킬 문서와 코드의 불일치를 고침
- 이식 스킬 6개를 상류 최신본에 맞춤. `office-docs`는 스크립트를 갱신하고 `slide_text.py`(슬라이드 내용 읽기)와 `apply_theme.js`(테마 색 적용)를 추가, 라이선스는 Apache 2.0. `stitch-design`은 하위 스킬 16종을 교체하고 Stitch MCP V1·V2를 도구 이름으로 가려 쓰는 규약을 진입 문서에 추가. `web-design-guidelines`는 규칙 사본을 갱신하고 리뷰 때 네트워크에서 규칙을 가져오지 않음. `react-best-practices`의 전체 가이드는 `REFERENCE.md`로 이름 변경. `code-review`는 컴파일·파싱이 깨지는 문제를 오탐 제외 목록에서 뺌. `skill-creator`는 라이선스 파일 갱신
- `scripts/check-skill-upstream.sh` 추가. `scripts/skill-upstream.tsv`에 적은 스킬별 기준 커밋과 상류의 최신 커밋을 비교해 새 커밋이 생긴 스킬을 알림. `docs/SKILL-SOURCES.md`의 갱신 절차에 이 확인과 기준 커밋 기록 단계 추가
- 스킬 문서와 코드의 불일치 수정. `hw-ppt`는 문서 순서대로 실행하면 깨지던 파이썬 예제와 문서끼리 어긋난 좌표·규칙을 고침. `hw-design`의 `build-standalone`은 원격 자산이나 넣지 못한 폰트가 남으면 종료 1, `token-audit`은 대상 경로를 열 수 없으면 종료 2. `init-project`는 기존 진입 파일을 링크로 바꾸기 전 보관 절차를 추가하고, `brief`·`work-plan`·`update-docs`는 템플릿과 어긋난 절 이름·파일 이름 표기와 낡은 도구 서술을 고침

## v2.86 — Gemini Helium을 더하고 Antigravity IDE 전용 설정을 없앰
- `writing-prompts`의 Gemini 4 패턴 문서에 Gemini Helium 추가(Hydrogen의 후속 모델, `minimal` 수준, 영상 처리 기본 `auto`, PDF는 쪽 이미지만 읽음, `medium` 재평가, 낮은 사고 수준의 품질 확인). Helium을 Flash 계열의 새 세대로 세어 3.7 Flash를 3.x 패턴 문서에서 빼고, agy 차단 실측 스크립트의 기본 모델을 `gemini-helium-low`로 변경
- Antigravity IDE 전용 설정·훅과 설치 절차 삭제. IDE 없이 추정해 쓴 설정이 실제 문법과 달랐기 때문. agy 상태줄 스크립트는 `~/.gemini/antigravity-cli/`의 파일 링크로 옮기고, 이전 설치가 만든 링크는 당시 원본을 가리킬 때만 정리. 서브에이전트 effort 훅을 환경 변수 `CLAUDE_CODE_SUBAGENT_EFFORT=high`로 교체
- 설치기와 스킬 설치 스크립트 수정. agy 설정 병합이 객체가 둘 이어진 파일을 거부하고, 설치 확인이 끊긴 링크를 오류로 알림. `visual-check`는 Chromium이 실제로 뜨는지로 판정하고 `office-docs`는 받다 끊긴 글꼴 파일을 남기지 않음. `setup-apparmor.sh`는 작동하는 sysctl 설정만 남김. 검증 버전을 Claude Code 2.1.353, Codex 0.179.0, agy 1.6.1로 갱신

## v2.85 — `work-verify`가 찾은 문제를 고치는 것까지 맡고 스킬의 모델 지정을 없앰
- `work-verify` 개편. "점검해줘"를 받으면 이번 작업의 변경분을 직접 읽고 점검한 뒤, 문체 문제까지 고치고 다시 확인함. 산문체, TMI, 스파게티 코드, 중복, 구조를 독립 항목으로 두고, 동작이 바뀐 코드는 수정 전 동작이면 실패하는 테스트가 있는지도 봄. 본문과 문체 대조표를 개조식으로 줄이고 `verifier`를 같은 기준으로 맞춤. Codex는 직접 한 작업을 점검할 때만 고치고, 검토만 맡으면 보고만 함. 세 도구 보안 지침의 "점검만 맡은 경우"도 "검토만 맡은 경우"로 변경
- `work-verify`·`update-docs`·`init-project`·`harness-evolve`에서 `model`과 `effort` 지정 삭제. 스킬을 불러도 대화에서 쓰던 모델과 추론 수준이 그대로 유지됨
- 모델 문서 갱신. Gemini 4는 Developer API의 Argon 지원 중단, 대화 중간 지시 변경(`system_input`), 캐시 보존 조건과 2027-01-12부터 붙는 캐시 쓰기 요금을 더하고, GPT-6.3은 지속 추론에서 요청마다 다시 보낼 값과 복구 절차를 더함. 검증 버전을 Claude Code 2.1.351, Codex 0.178.0, agy 1.5.32로 갱신

## v2.84 — GPT-6.3 Astra를 더하고 Codex 스킬 목록에 호출 조건을 유지함
- `writing-prompts`에 GPT-6.3 Astra 패턴 문서 추가(넓은 서식·코딩 스타일 지시 덜어내기, 멈춤 조건과 변경 범위, 지속 추론, 오디오·비디오 입력, effort 재측정, 6.2 Astra에서의 마이그레이션). `llm-api-guide`의 Responses API 문서에 6.3 절을 더하고 세 스킬의 예시 모델을 `gpt-6.3-astra`로 변경. 6.3을 새 세대로 세어 GPT-5.6 전용 패턴 문서를 스킬에서 빼고, GPT-6에서도 유효한 8섹션 계약과 API 기능 설명은 `gpt6-patterns.md`로 옮김
- Codex 설정에 `features.omit_skill_descriptions = false` 추가. Codex 0.176.0부터 기본값이 모델에 주는 스킬 목록에서 `description`을 빼 이름과 경로만 싣기 때문. `cowork-set`의 `peer.sh`가 Codex 입력창 위아래의 테두리 줄 때문에 유휴인 창을 작업 중으로 판정하던 것 수정
- 스킬 문서의 기존 오류 정정. GPT-6.2 이후 모델은 사용자·assistant 메시지를 지워도 뒤의 추론 항목이 입력에서 빠짐. 이미지 `detail`은 생략하면 `auto`이고, 요청 하나에 넣는 이미지는 최대 1,500개. `agent-guide/`를 공개 릴리즈에서 제외하고, 검증 버전을 Claude Code 2.1.347, Codex 0.177.4, agy 1.5.31로 갱신

## v2.83 — Claude 접두사 검사 설명을 현행 공식 문서에 맞추고 검증 버전을 올림
- `llm-api-guide`·`writing-prompts`·`langchain-guide`의 Claude 접두사 검사 설명 수정. 이력을 고친 뒤 사고 블록을 다시 보내면 Fable 5.1·Opus 5.5·Sonnet 5.5·Haiku 5.5는 계정을 만든 날로 갈리지 않고, 400이 나거나 오류 없이 낡은 블록이 모델에 들어가 과금되므로 두 경우를 모두 처리. Fable 5.2의 "모든 계정에서 400"은 일반 Messages 요청에서 설정을 생략했을 때 기준이고, Amazon Bedrock과 Google Cloud는 그 플랫폼에서 Claude를 처음 쓴 날이 기준
- `llm-api-guide`에 Anthropic 429 대응 추가. 월 지출 한도에 도달한 429는 재시도해도 실패하므로 `enforced_spend_limit_reached`이면 재시도를 멈춤
- 검증 버전을 Claude Code 2.1.336, Codex 0.173.0, agy 1.5.23으로 갱신

## v2.82 — 뺐을 때 결과가 나빠지지 않는 지침 문장을 삭제하고 세 도구의 질문 기준을 같은 문장으로 맞춤
- 세 도구 지침의 코딩·구조·보안 문장을 계열별 상위 모델(Claude Fable 5.2·Opus 5.5, GPT-6.2 Astra·Sol, Gemini 4 Neon)에서 넣었을 때와 뺐을 때로 비교. 뺐을 때 결과가 나빠지지 않은 문장(SQL 파라미터 바인딩, XSS 방어용 DOMPurify 적용, 독립 작업 병렬화, `async` 블로킹 I/O 금지, 조기 반환과 의미 있는 이름, `index.ts` 내보내기 경계)과 도구 기본 지시문에 같은 뜻이 있는 문장 삭제. `Promise.all`·재시도 구절을 빼고 "외부 요청: 타임아웃을 설정"을 언어 공통 항목으로 이동. 세 도구의 추상화 금지 조건을 세 가지(3줄 이하 유사 코드, 1회용 코드, 구현체 1개)로 맞추고, 민감 데이터를 로그·오류 메시지에 노출하지 말라는 문장을 세 도구 보안 절에 추가
- 세 도구의 질문 기준을 같은 문장으로 통일. 되돌리기 쉽고 해석 차이가 작으면 가정을 1줄로 밝히고 진행하고, 결과물이 크게 달라지거나 되돌리기 어려우면 해석과 권장안을 나열하고 질문. Claude 지침에 끝내지 못한 일·검증하지 못한 부분·재량으로 정한 동작을 최종 답변에 밝히라는 문장 추가. 계획 저장 규칙을 없애고 `context-management.md` 은퇴(Claude 규칙 7개). 범위 확대 기준의 "파일 3개+" 삭제
- 요청 없이 써도 되는 Git 명령을 이름 나열에서 "조회와 `add`, 변경을 보존하는 브랜치 전환과 임시 보관"으로 바꾸고, 커밋하지 않은 기존 변경은 임시 보관분을 포함해 요청받은 경우에만 버린다는 문장을 세 도구에 둠. `planner` 위임 조건에서 "요구가 불명확한 요청"을 빼고, `security-reviewer`의 등급 옆 조치 괄호(즉시 수정·빠른 수정 등)와 Codex 역할 표의 빌드 해결 행 등 다른 문장과 겹치거나 어긋나던 표현 정리

## v2.81 — 세 도구의 지침을 문장 단위로 점검해 보안 대응을 통일하고 `build-resolver`를 은퇴시킴
- 보안 문제 발견 시 대응을 세 도구가 같은 문장으로 통일. 하던 작업을 멈추는 것은 해결을 맡지 않은 P0뿐이고, P1·P2는 완료 보고에 기재. 수정은 맡은 변경 범위 안에서만 함. Claude가 발견 뒤 `security-reviewer`에 위임하던 단계는 삭제
- 빌드 실패 자동 위임을 없애고 `build-resolver` 에이전트 은퇴(에이전트 3개). agy `GEMINI.md`에서 대문자 강조어를 빼고 XML 태그를 소제목으로 바꿨으며, 작업 프로세스 절을 없애고 컨텍스트 관리 절을 압축 뒤 규칙 중심으로 축소. Codex는 이미 요청·승인받은 외부 쓰기와 파괴적 작업에 같은 승인을 다시 묻지 않고, 그 범위를 벗어나면 먼저 확인함. 조사는 가장 직접적인 자료부터 확인하고, 탐색 상한은 범위나 비용이 정해지지 않았을 때만 정함
- 세 도구 지침의 영어 표현을 표준 한국어 용어로 정리하고, 압축 리마인더에 진행 중이던 작업의 정정·추가 조건과 상태 질문 분기를 추가. `langchain-guide` 예시를 GPT-6.2 Sol 기준으로 바꾸고 Claude 이력 자르기 절 추가. `recursive-discussion`은 외부 자료를 packet 본문에 넣지 않고 파일 경로로 전달하게 변경. `cowork-set`의 `peer.sh`가 Codex의 Recap 블록 때문에 유휴인 창을 작업 중으로 판정하던 것과 답변 본문의 `Worked for` 문장을 종료 줄로 읽던 것 수정. 검증 버전을 agy 1.5.22로 갱신

## v2.80 — 스킬이 자기 폴더의 자료만 쓰게 하고 공식 가이드 재조사 결과를 반영함
- 스킬 문서가 스킬 폴더 밖(`reference/`, 규칙 파일, 다른 스킬의 파일)을 가리키지 않게 정리. 모델별 영문 스니펫 원문은 `writing-prompts`에, 문체 판정 기준은 `work-verify`의 대조표에 수록. `reference/`(모델 가이드·조사 원문)는 공개 릴리즈에서 제외하고 설치 안내를 `git clone --depth 1`로 변경
- OpenAI·Anthropic·Google 공식 가이드 재조사 결과를 `writing-prompts`와 `llm-api-guide`에 반영. GPT-6.2는 Flex를 지원하지 않고, 최상위 `instructions`가 `input` 뒤에 붙어 캐시되지 않음. OpenAI 대시보드의 Prompt Optimizer 종료에 맞춰 그 안내를 같은 사례로 변경 전후를 비교하는 절차로 교체. Claude는 이력을 고친 뒤 사고 블록을 다시 보낼 때의 결과를 모델과 계정 생성일로 나눠 정리하고 Haiku 5.5의 `reasoning_extraction` 거절을 반영. Gemini 4 문서에 요청 직렬화 순서와 `previous_interaction_id`의 저장 범위 추가
- agy 1.5.21 구성에 맞춰 상태줄, 실측 스크립트(`agy-live-check.sh`)의 기본 모델, Gemini 4 문서의 Antigravity 제공 조건 수정. 검증 버전을 Claude Code 2.1.334, Codex 0.172.0, agy 1.5.21로 갱신

## v2.79 — Gemini 4 Neon을 더하고 모델 문서의 용어와 사고 서명 안내를 고침
- `writing-prompts`의 Gemini 4 문서에 Neon 추가. API 계약은 Hydrogen과 같고 요율(`$3 / $15`)과 제공 조건(유료 등급 전용)이 다름. Argon·Carbon과 한 세대로 세어 보관소로 옮긴 문서 없음
- Gemini 4 가이드의 사고 서명 안내 교체. Cloud 문서에서 `prefix_mismatch_behavior`가 없어져, 이력을 고치면 요청은 처리되고 맞지 않는 사고가 컨텍스트에서 빠진다는 현행 규칙으로 적음. Hydrogen의 Antigravity 요금제 갱신, 네 모델의 지식 마감일을 표에 정리, 낮게 고정한 출력 한도 권고를 모델별로 구분
- 모델 문서의 용어 정비(전경 → 포그라운드, 3자 → 제3자, 도입가 → 출시 할인가 등). agy README와 상태줄 주석에 Neon·`Orchestrator (Neon)` 반영. 검증 버전을 Claude Code 2.1.328, agy 1.5.12로 갱신

## v2.78 — 파일에 남기는 글의 글쓰기 규칙을 더하고 검증 버전을 올림
- 글쓰기 규칙 `rules/writing.md` 추가. 코드 주석, 문서, 스킬·규칙 문장은 개조식·개괄식으로 군더더기 없이 작성. 대화 응답은 `communication.md` 그대로
- Codex와 Antigravity 지침, `work-verify` 점검표에 같은 기준 반영
- `cowork-set`의 `peer.sh` 주석을 개조식으로 정리. 검증 버전을 Codex 0.170.0, agy 1.5.11로 갱신

## v2.77 — GPT-6.2 Astra·Sol을 반영하고 화면 점검에 AI 템플릿 판단을 더함
- GPT-6.2 가이드를 새로 쓰고 `writing-prompts`, `llm-api-guide`, `langchain-guide`에 반영했다. 6.2는 대화 중간에 앞선 입력이나 `safety_identifier`를 바꾸면 추론 항목을 입력에서 빼므로, 이력을 고치지 않고 덧붙이는 방법을 적었다. GPT를 6.2, 6·6.1, 5.6 세 세대로 세어 5.5 자료를 보관소로 옮겼고, Codex 지침은 코드 수정 보고에 검증 결과와 끝내지 못한 일을 적게 했다.
- `visual-check`에 화면이 AI가 만든 템플릿처럼 읽히는지 확인하는 판단 절을 더했다. 이번 작업에서 정한 디자인만 고치고, 점검만 맡은 요청에서는 결과만 보고한다.
- `cowork-set`의 `peer.sh`가 Codex의 모델·서비스 등급 변경 안내 때문에 유휴인 창을 작업 중으로 판정하던 것을 고쳤다. 검증 버전을 Claude Code 2.1.327, Codex 0.169.1, agy 1.5.10으로 올렸다.

## v2.76 — Codex의 모델 전환 안내 창을 끄고 jq 설치 실패 안내를 바로잡음
- `.codex/config.toml`에 `[notice]`의 `hide_rate_limit_model_nudge`를 더해, 한도가 가까워질 때 Codex가 띄우는 모델 전환 안내 창을 껐다. 창에서 다시 보지 않기를 골라도 그 값은 런타임 설정 파일에만 남아, 설치가 레포 버전으로 덮어쓰면 지워졌다.
- `install.sh`가 jq를 자동으로 설치하지 못할 때 내는 안내를 고쳤다. 훅이 python3 폴백을 쓴다고 알렸지만 그 폴백은 이미 없다. 이제 상태줄과 Claude 훅, agy 설정 병합에 jq가 필요하니 직접 설치한 뒤 다시 실행하라고 알린다.

## v2.75 — 협업 유휴 판정과 agy 상태줄의 오판을 고치고 Gemini 4 Hydrogen을 더함
- `cowork-set`의 `peer.sh`가 Codex 화면의 경고 안내(주간 한도 안내 등) 때문에 유휴인 창을 작업 중으로 판정하던 것을 고쳤다. agy 상태줄은 `Orchestrator (Argon)` 모델에서 Claude·GPT 한도를 보이고 Argon 한도를 빠뜨리던 것을 고쳤고, Hydrogen이 함께 쓰는 묶음의 이름을 `Flash`에서 `Gemini`로 바꿨다.
- agy 지침에 교훈 파일 위치(`<프로젝트 루트>/.antigravity/lessons.md`)를 정했다. `update-docs`는 `GUIDE.md`에 매번 지킬 원칙만 남기고 24,000바이트를 넘기지 않게 한다.
- `writing-prompts`의 Gemini 4 문서에 Hydrogen을 더했다. Hydrogen을 Flash 계열의 최신 세대로 세어 3.6 Flash를 보관소로 옮겼고, agy에서 잰 창 크기와 자동 압축 한도를 Gemini 4 가이드에 적었다.

## v2.74 — Codex가 요청받은 `rm -rf`를 실행하게 하고 검증 버전을 올림
- Codex 규칙에 `rm` 허용을 더했다. Codex 내장 검사가 `-f`가 든 `rm`을 거부해 요청받은 `rm -rf build`가 실행되지 않았다. 루트·홈·현재 폴더를 지우는 차단 형태는 계속 막힌다.
- 허용 규칙에 맞는 명령은 샌드박스를 거치지 않아, `recursive-discussion`의 읽기 전용 Codex 호출은 규칙을 읽지 않게 했다. 확장이나 리다이렉션이 든 명령에는 Codex 규칙이 맞지 않는다는 한계를 결정 기록에 적었고, 이 틈은 훅을 더하지 않고 지침으로 통제한다.
- 검증 버전을 Claude Code 2.1.325, Codex 0.169.0, agy 1.5.9로 올렸다. Git이 추적하지 않는 로컬 보관 폴더의 경로를 문서와 주석에서 뺐다.

## v2.73 — 세 도구의 동작을 같게 맞추고 겹치는 지침을 정리
- Codex가 삭제, `sudo`, 권한 변경, 링크, in-place 수정, Docker 삭제, Git·GitHub 쓰기를 규칙으로 막던 것을 풀었다. 막아 두면 사용자가 맡겨도 실행하지 못했다. 이제 세 도구 모두 지침으로 통제해 요청받을 때만 실행하고, Codex 규칙은 파국형만 막는다. 루트·홈·현재 폴더를 통째로 지우는 `rm -rf`, 전원 조작, `mkfs`, 디스크 장치를 대상으로 한 `dd`·`fdisk`·`parted`·`shred`가 대상이다. Antigravity 지침만 묶어 두던 `add`·`checkout`·`switch`·`stash`도 세 도구 모두 자유다.
- 스킬 호출 조건을 `description` 한 필드로 합쳤다. `when_to_use`는 Claude Code만 읽어 Codex와 Antigravity는 호출 문구를 보지 못했다. 같은 내용이 된 Codex의 수동 스킬 표는 뺐고, 기존 테스트가 실패할 때 통과시키려고 테스트를 고치지 않는다는 조항을 세 도구에 같은 문장으로 넣었다.
- 레퍼런스 검증 기준을 공유 스킬 `reference-verification` 하나로 모았다. 검색 명령까지 빌드·테스트 실패로 잘못 분류하던 Claude의 실패 조언 훅과 작동하지 않는 Codex `job_max_runtime_seconds`를 뺐고, `GEMINI.md`가 24,000바이트를 넘지 않는지 검사한다.

## v2.72 — Codex의 폐기 예정 `multi_agent` 설정 제거
- Codex 0.167.2가 `[features]`의 `multi_agent`를 폐기 예정이라고 경고해 `.codex/config.toml`에서 뺐다. 멀티 에이전트는 기본으로 켜져 있어 동작은 그대로다.

## v2.71 — 협업 회신을 직접 신호로 알린다
- `cowork-set`의 `peer.sh`에 `signal`과 `listen`을 더했다. 파트너가 회신을 쓰고 신호를 남기면 중심의 수신기가 그 줄을 받는다. 중심이 Claude면 백그라운드 수신기가 끝나면서 Claude가 깨어난다.
- 신호는 대표님이 주로 대화하는 중심 쪽 대화창에 넣지 않고 신호 파일에 남긴다. 중심이 파트너에 알릴 때는 전처럼 입력창에 넣는다.
- 협업 절의 역할을 중심과 파트너로 적어 어느 도구든 중심이 될 수 있게 했다. 중심은 상대 화면을 지켜보며 기다리지 않고, 보낸 요청의 회신을 신호로 받는다.

## v2.70 — Claude Fable 5.2와 Gemini 4 Carbon 반영
- Fable 5.2 가이드를 새로 쓰고, 5.1에서 넘어올 때 깨지는 API 계약 네 가지와 행동 변화를 스킬에 반영했다. 기존 Claude 가이드의 이력 검사와 CMEK 서술도 현재 공식 문서에 맞췄다.
- Gemini 4 Carbon을 Argon 문서에 더하고, Cloud 캐시 최소 길이와 장문 출력 등 Argon의 낡은 서술을 고쳤다.
- 검증 버전을 Claude Code 2.1.322, Codex 0.167.2, agy 1.5.6으로 올렸다.

## v2.69 — 결정 기록과 변경 이력을 개조식으로 재작성
- `docs/DECISIONS.md`의 긴 문단을 소제목과 짧은 불릿으로 바꾸고, 지침·스킬 결정을 별도 절로 모았다.
- 이 문서를 버전별 절(제목 한 줄과 불릿)로 바꾸고, 측정 횟수나 조사 경위 같은 세부 사항은 뺐다.
- `scripts/publish-release.sh`가 새 형식에서 릴리즈 제목과 노트를 읽는다.

## v2.68 — 작업 레포와 공개 레포 분리
- 커밋 기록은 비공개 작업 레포에 두고, 공개 레포에는 릴리즈 시점의 파일만 올린다.
- 릴리즈는 `scripts/publish-release.sh`로 한다. 비공개 기록은 전송되지 않고, 작성자는 GitHub 대리 주소로 남는다.
- 설치 명령은 그대로다. 분리 전 사본도 원격 주소와 보존할 로컬 변경을 확인한 뒤 최신 공개 버전으로 맞출 수 있다.

## v2.67 — 서브에이전트 effort를 `high`로 고정
- Claude Code 2.1.317부터 메인과 모델이 다른 서브에이전트가 세션 effort를 이어받지 않아 medium에서 xhigh까지 갈렸다.
- PreToolUse(`Agent`) 훅이 호출 입력에 `effort: "high"`를 넣는다. effort를 직접 넘긴 호출과 fork는 건드리지 않는다.

## v2.66 — GPT-6.1 Terra 반영
- GPT-6 문서에 Terra를 더했다. `none`은 받지만 Chat Completions의 도구 호출은 막혀 있다.
- 같은 문서의 고속 모드, 캐싱, Codex 기본 창(500K) 서술을 바로잡았다.

## v2.65 — Windows 차단 실측 스크립트 추가
- `scripts/windows-live-check.cmd`가 그 PC의 실제 설정으로 도구를 돌려 위험 명령이 막히는지 확인한다.
- 모델의 답변이 아니라 도구의 기록과 시험 폴더가 남았는지로 판정한다.

## v2.64 — `writing-prompts`에 프롬프트 파일 문체 점검 추가
- 프롬프트 파일을 장황한 산문 대신 개조식으로 쓰고, 모델 행동을 바꾸지 않는 정보와 상투어를 빼게 했다.

## v2.63 — Windows 설치기를 `install.cmd` 한 파일로 통합
- 앞쪽 배치 부분이 PowerShell을 띄워 파일 전체를 실행한다.
- Git Bash의 `ln -s`가 링크 대신 사본을 만들던 문제를 `MSYS=winsymlinks:nativestrict`로 고쳤다.

## v2.62 — Windows 네이티브 설치기 추가
- WSL 없이 Claude 데스크톱 앱이나 Windows 터미널에서 세 도구를 설치한다.
- 줄바꿈을 `.gitattributes`로 LF로 고정했다.
- 차단 규칙과 지침에 Windows 항목(PowerShell, Git Bash `C:/` 경로)을 더했다. agy deny는 Windows에서 사실상 동작하지 않는다.

## v2.61 — `llm-api-guide` 에러 처리 예제 수정
- 예제가 부모 클래스 `APIError`에서 `status_code`를 읽어, 스트리밍 중 오류에서는 `AttributeError`가 원래 예외를 덮었다.
- `status_code`는 `APIStatusError` 분기에서만 읽도록 고쳤다.

## v2.60 — agy가 잘라 읽던 `writing-prompts` 본문 축소
- agy는 `SKILL.md` 본문의 앞 24,000바이트만 읽어, 끝의 참고 자료가 경고 없이 빠지고 있었다.
- 링크 목록을 `references/sources.md`로 옮기고, `verify-policies.sh`에 본문 크기 검사를 넣었다.

## v2.59 — Claude API `2026-10-21` 반영
- `llm-api-guide`에 API 버전과 SDK 절을 넣었다(SDK 메이저별 기본 날짜, 새 400 오류, Python 2.0·TypeScript 1.0 변경).
- 새 버전에서 400이 나는 sampling 서술을 버전별로 나눴고, 낡은 `Timeout` 예제를 고쳤다.
- Codex를 인라인 모드로 바꿔 tmux에서 마우스를 잡지 않게 했다.

## v2.58 — Gemini 4 Argon 반영
- 풀 가이드와 `writing-prompts` 패턴 요약을 새로 만들었다. 3.x 처방은 Argon에 그대로 옮기지 않는다.
- 같은 주에 바뀐 3.x 모델 상태(폐기, 자동 연결, 종료 일정)를 바로잡았다.
- agy 상태줄이 Argon을 고르면 별도 주간 쿼터도 보여 준다.

## v2.57 — `/brief` 분량과 문체 개정
- 같은 사실이 여러 절에 반복되던 것을 "한 사실은 한 곳에만"으로 정리하고, 상한을 60줄에서 40줄로 낮췄다.
- 문체를 음슴체 개조식(불릿 하나에 사실 하나)으로 바꿨다.

## v2.56 — Codex 스킬 목록에 `office-docs` 추가
- 처음 이식할 때부터 목록에서 빠져 있었다.

## v2.55 — 서브에이전트 영구 메모리 제거
- `verifier`·`security-reviewer`가 프로젝트마다 메모리 폴더를 만들었지만 쌓인 메모가 거의 없었다. 교훈은 자동 메모리가 맡는다.

## v2.54 — 협업 체계 세팅 스킬 `cowork-set` 추가
- 프로젝트 유형에 맞는 Claude·Codex 역할과 협업 관행(지시서 형식, 라운드 기록 등)을 GUIDE 협업 절로 기록한다.
- 상대 tmux 세션과 주고받는 기능은 `peer.sh`로 모았다.

## v2.53 — Haiku 5.5 반영
- 풀 가이드를 새로 만들고, `writing-prompts` 라우팅과 `llm-api-guide` 모델 표에 넣었다.
- Haiku 4.5 대비 파괴적 변경과 Sonnet 5.5 캐시 읽기 가격 인하를 반영했다.

## v2.52 — 도구 버전 현행화
- Claude Code·Codex·agy 변경 이력을 대조해 설정 변경이 필요 없음을 확인했다.
- agy가 같은 파일을 가리키는 지침 링크를 한 번만 읽게 바뀌어, 이중 주입 서술을 고쳤다.

## v2.51 — `harness-evolve` 스킬 추가
- 세션 기록을 회고해 프로젝트 `agent-guide`의 개선점 하나를 제안하고, 승인받으면 반영한다.
- 다음 회고에서 효과를 확인해 유지하거나 되돌린다. 전역 지침은 대상이 아니다.

## v2.50 — 스킬 템플릿 형식 정합
- `init-project`의 SESSION 이력 템플릿을 `update-docs` 형식에 맞췄다.
- `update-docs`의 우선순위 표기를 다른 스킬과 같이 P0부터로 통일했다.

## v2.49 — 허용 목록에서 `SendMessage` 삭제
- 스키마에 없는 도구 이름이라 편집기 경고가 떴고, bypass 모드라 동작에도 영향이 없다.

## v2.48 — `writing-prompts` 지원 범위 확대
- 계열별 최신·직전·전전 세대를 지원한다.
- 대상 모델 ID와 API 방식을 먼저 정하고, 그 모델 문서의 체크리스트만 적용한다.

## v2.47 — Opus 5.5 재조사와 GPT-6.1 Sol 반영
- 출력 전 거절의 범주별 과금, 6.1 Sol API 계약, Codex 기본값을 스킬과 가이드에 반영했다.
- Claude Code가 bypass 모드에서도 핵심 경로 `rm`에 확인창을 띄우게 되어, 지침의 "유일한 통제" 표현을 고쳤다.
- 사고 유도 지시 처방을 공급자별로 나눴다.

## v2.46 — 프롬프트 감사 후속 정리
- 스킬과 에이전트 사이에서 서로 어긋나던 서술 네 곳을 고쳤다.
- 재설치하면 bypass 진입 확인창이 다시 뜨던 문제를 `skipDangerousModePermissionPrompt`로 막았다.
- 파일 트리 사전 합의 기준을 "새 디렉토리나 모듈 구조를 정할 때"로 올렸다.

## v2.45 — Opus 5.5와 GPT-6 Sol 반영
- 스킬에 Opus 5.5 API 계약(thinking 끄기 불가, 강제 `tool_choice` 400, 기본 effort `medium` 등)과 GPT-6 제품군 차이를 넣었다.
- Opus 5.5 풀 가이드를 새로 만들고, Codex에서 효과가 없어진 `personality` 설정을 지웠다.
- `security-reviewer` 위임 범위와 규칙 우선순위의 불일치를 정리했다.

## v2.44 — `install.sh` 패키지 설치 실패 수정
- `apt-get update` 없이 설치해 새 환경에서 패키지를 찾지 못하던 문제를 고쳤다. update 실패는 경고로만 넘긴다.

## v2.43 — 계정 스킬 동기화 끄기와 `office-docs` 이식
- claude.ai 계정 스킬 동기화(`syncClaudeAiSkills`)를 껐다. 레포 링크 경로에 파일이 섞였고, 매 세션 스킬 설명이 프롬프트를 차지했다.
- 쓸모 있던 문서 스킬 4종(pdf·docx·pptx·xlsx)은 `office-docs` 한 스킬로 이식했다.
- `install.sh`가 스킬 의존성(`scripts/setup.sh`)도 설치한다(`--skip-deps`로 생략).

## v2.42 — autocompact 기준을 400K로 낮춤
- 장문 성능은 창 대비 비율이 아니라 절대 토큰 수를 따라 떨어진다. 300K는 압축이 잦아 요약 손실이 커서 400K로 절충했다.

## v2.41 — 도구 버전 현행화
- Claude Code·Codex 변경 이력을 대조해 설정 변경이 필요 없음을 확인했다.
- 스킬 frontmatter의 `model`·`effort`가 상류에서 고쳐져 실제로 적용되기 시작했다.

## v2.40 — compact 리마인더 개정
- 압축 직후의 새 요청(`/brief` 등)이 이전 작업 재개로 흡수되던 문제를 고쳤다. 압축 뒤 사용자 메시지가 이번 턴의 작업이다.

## v2.39 — `/brief` 재구성
- 판정 기준을 `PROJECT.md`의 현재 목표로 옮겼다.
- 형식을 목적, 진행 지도와 판정, 목표를 흔드는 것, 인사이트, 다음 순으로 바꾸고 실무 세부 정보는 뺐다.

## v2.38 — Codex 교훈 파일 운영 정비
- 경로를 `<프로젝트 루트>/.codex/lessons.md`로 못 박고, 세션 시작과 압축 뒤에 읽게 했다.
- Codex 공식 메모리는 쓰지 않는다(`features.memories = false`).

## v2.37 — `visual-check` 스킬 추가
- UI를 화면 폭별로 렌더링해 스크린샷과 진단(가로 넘침, 폰트, 깨진 이미지, 콘솔 오류)을 남긴다.

## v2.36 — Gemma 4 자료 현행화
- 초판 이후 공식 변경(5종 체제, chat template 개정, audio 배치 규칙 등)을 반영했다.
- 사라진 출처와 잘못 연결한 출처를 정리했다.

## v2.35 — Qwen 3.8 대응
- 풀 가이드와 패턴 파일을 3.8 기준으로 새로 쓰고, 3.6 자료는 `reference/archive/`로 옮겼다.
- 3.6 가이드의 tool call 예시 형식(JSON이 아니라 XML)을 바로잡았다.

## v2.34 — 이식 스킬 8개 상류 동기화
- 각 스킬을 상류 최신에 맞추고, 앞서 검증한 로컬 보완은 유지했다.
- 스킬 출처를 README와 `docs/SKILL-SOURCES.md`에 기록했다.

## v2.33 — 스킬 전수 점검
- 스킬은 서로 독립이라는 원칙으로, 다른 스킬을 가리키는 문구를 지웠다.
- 한화체 폰트를 `hw-ppt`에 넣어 `hw-design` 의존을 없앴다.

## v2.32 — `/brief` 스킬 추가
- 프로젝트 전용이던 브리핑 스킬을 어느 프로젝트에서나 쓰게 옮겼다.

## v2.31 — agy 전역 지침 이중 주입 수정
- 두 경로의 `GEMINI.md`가 모두 읽혀, 공식 경로(`~/.gemini/GEMINI.md`)만 남겼다.

## v2.30 — agy 상태줄 추가
- Claude Code와 같은 페이로드 구조라 상태줄 스크립트를 옮겨 왔다(컨텍스트, 쿼터, 모델, effort).

## v2.29 — 신모델 재점검과 문서 분리
- Fable 5.1·GPT-6 Astra·Gemini 3.8 기준으로 점검했고, Codex 추론 수준 고정을 풀었다.
- README를 사용법 중심으로 바꾸고, 설계 근거는 `docs/DECISIONS.md`로, 이력은 이 문서로 나눴다.

## v2.28 — Codex 점검 반영
- `/init-project`의 링크 단계를, `ln`이 막힌 도구(Codex)에서는 사용자에게 실행을 요청하도록 나눴다.

## v2.27 — `/start`가 핵심 코드도 읽음
- `PROJECT.md` 코드 지도를 따라 읽고, 지도가 없으면 진입점부터 탐색한다.

## v2.26 — `/init-project`가 루트 지침을 `GUIDE.md` 링크로 생성
- 루트 `CLAUDE.md`·`AGENTS.md`가 `GUIDE.md`를 가리켜, 세 도구가 같은 지침을 읽는다.
- `/start`를 커스텀 명령에서 공용 스킬로 옮겼다.

## v2.25 — agy 설정 병합 보강
- 새로 만들 때도 임시 파일을 검증한 뒤 교체하고, 링크는 마지막 교체 때만 일반 파일로 바꾼다.

## v2.24 — Antigravity 지침을 `GEMINI.md` 하나로 통합
- 공식 문서가 CLI와 IDE 모두 `GEMINI.md`를 전역 규칙으로 쓴다.
- 설정 병합의 백업·교체 실패를 설치 종료 코드에 반영했다.

## v2.23 — Antigravity CLI(`agy`) 관리 층 추가
- 전역 지침과 `cli/settings.json`(always-proceed와 파국형 deny)을 설치하고, 설정은 관리 키만 병합한다.
- deny 문법(토큰 정확 일치, 글롭·regex 무효)을 실측으로 확인했다.

## v2.22 — Gemini CLI 층 은퇴
- Google이 개인 계정 지원을 끊고 Antigravity CLI로 통합했다. 공유 자산은 `.antigravity/`로 옮겼다.

## v2.21 — compact 리마인더를 SessionStart로 이전
- PostCompact 출력은 모델에 전달되지 않는다.
- `verify-policies.sh`가 검사 없이 통과하던 경로를 막았다.

## v2.20 — 구세대 모델 자료 정리
- Claude 5·GPT-5.6 이전 문서를 `reference/archive/`로 옮기고, 예시 모델 ID를 최신으로 통일했다.

## v2.19 이전

| 버전 | 변경 |
|------|------|
| v2.19 | GPT-6 Astra 대응, Codex 층 지침을 Claude 층과 정합 |
| v2.18 | 상용 스킬 6종 감사(Fable 5.1 기준 API 예시·모델 표 수정) |
| v2.17 | verifier 자동 위임 폐지(사용자 요청 시에만) |
| v2.16 | Fable 5.1 대응, 서브에이전트 Opus 강제 |
| v2.15 | 도구 버전 현행화 |
| v2.14 | autocompact 임계값을 레포에 고정 |
| v2.13 | 스킬 설명(description) 압축 |
| v2.12 | 상시 로드 지침 감량(393→250줄) |
| v2.11 | Claude Opus 5 반영 |
| v2.10 | 확인 프롬프트 전면 해제(자동승인 훅 은퇴, ask 규칙 해제) |
| v2.9 | Codex 스킬 재검토 반영 |
| v2.8 | 한국어 문체 조사와 블라인드 실측 반영 |
| v2.7 | 최신 모델 가이드 기준 지침 감량 |
| v2.6 | 외부 코드 리뷰 반영, 정책 회귀 테스트 도입 |
| v2.5 | 보안 훅 `/tmp` 예외를 체인 위치와 무관하게 확장 |
| v2.4 | 문체 규칙 정비, 전역 규칙 15% 감량 |
| v2.3 | 멀티라인 `&&` 체인 오탐 수정 |
| v2.2 | 프로세스 종료 확인 해제, `/tmp` 예외 확장 |
| v2.1 | `/tmp` 예외를 `&&` 체인까지 확장 |
| v2.0 | `gh api` 쓰기 차단 보강, 실패알림 훅 정리 |
| v1.9 | 보안 훅 `/tmp` 예외 추가 |
| v1.8 | `hw-ppt` 좌표 확정 |
| v1.7 | 위험 명령 정밀 분류, 셸 우회 차단 |
| v1.6 | Opus 4.8 대응, 설치 파일별 정책 분리, `hw-ppt` 추가 |
| v1.5 | Antigravity 통합 |
| v1.4 | 위험 명령 차단 정합성 강화 |
| v1.3 | `hw-design` 헤더 시스템, 가이드 정합 |
| v1.2 | `hw-design` 스킬 추가 |
| v1.1 | Gemini CLI 지원 추가 |
| v1.0 | 첫 릴리즈 |
