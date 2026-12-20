# 스킬 출처와 상류 갱신 절차

> 어떤 스킬이 공식 스킬을 이식한 것인지, 상류가 어디인지, 갱신할 때 무엇을 보존해야 하는지 기록한다. "공식 기반 스킬 업데이트" 요청은 이 문서의 2절 표를 기준으로 진행한다. 갱신 이력은 [CHANGELOG.md](../CHANGELOG.md).

## 1. 구분

| 구분 | 뜻 | 갱신 계기 |
|------|-----|-----------|
| **이식** | 공식 저장소의 스킬을 가져와 번역·조정한 것. 일부 기준만 차용한 `code-review`도 상류 대조가 필요해 여기 둔다 | 상류에 새 커밋이 생겼을 때. `scripts/check-skill-upstream.sh`로 확인한다 (4절) |
| **자체 제작** | 상류 저장소 없음. 공식 문서를 참고한 것도 여기 포함 | 필요할 때 직접 개정 (3절) |

## 2. 이식 스킬 — 상류 동기화 대상

| 스킬 | 상류 저장소 · 경로 | 이식 방식 | 갱신 때 보존할 로컬 변경 |
|------|-------------------|-----------|--------------------------|
| `frontend-design` | `anthropics/skills` · `skills/frontend-design/SKILL.md` | 본문 전문 번역. 프론트매터는 dotfiles 규격(호출 조건까지 `description` 한 필드) | 없음. 번역만 다시 하면 된다 |
| `skill-creator` | `anthropics/skills` · `skills/skill-creator/` | 본문·`scripts/`·`references/` 영문 원문 유지, 프론트매터만 번역 | `scripts/` 4개: `improve_description.py`의 하위 `claude` 호출 격리(`--tools ""` + `--safe-mode`. 발동 평가 `run_eval.py`는 원문 그대로라 격리하지 않음), `package_skill.py`의 심링크 유출 차단과 사용법 안내(`python -m scripts.package_skill`), `quick_validate` 필드·`name` 규격 정합, `aggregate_benchmark.py`가 토큰 수를 `timing.json`에서 읽고 비교 기준(`without_skill`·`old_skill`)을 이름으로 가려 증감 부호가 뒤집히지 않게 한 것. 코드 예시 모델 ID는 `claude-opus-5`. `SKILL.md` 본문의 뷰어 실행은 `nohup … &`·`kill` 대신 `run_in_background` 배경 작업으로, 브라우저 열기는 `open` 대신 환경별(`xdg-open`·헤드리스는 경로 안내)로 바꿔 둔 것 |
| `react-best-practices` | `vercel-labs/agent-skills` · `skills/react-best-practices/` | `rules/`·`REFERENCE.md`·`metadata.json` 원문 그대로, `SKILL.md`만 번역 | `rules/rendering-hydration-no-flicker.md`와 `REFERENCE.md` 같은 절의 `suppressHydrationWarning` 보완 2곳. 상류의 옛 서술로 덮지 않는다 |
| `web-design-guidelines` | 규칙: `vercel-labs/web-interface-guidelines` · `command.md` / 래퍼: `vercel-labs/agent-skills` · `skills/web-design-guidelines/` | `command.md` 본문을 `references/` 스냅샷으로 원문 보관(첫머리에 기준 커밋 주소). 상류 래퍼와 마찬가지로 리뷰 때 네트워크에서 규칙을 가져오지 않는다. `SKILL.md`는 자체 작성(카테고리 표, 심각도 3단계) | 출력은 로컬 심각도 형식이 상류 형식보다 우선. 스냅샷을 바꾸면 `SKILL.md` 카테고리 표도 함께 보강 |
| `postgres-best-practices` | `supabase/agent-skills` · `skills/supabase-postgres-best-practices/` | `references/` 원문 그대로, `SKILL.md` 번역. 상류가 없앤 `AGENTS.md`·`metadata.json`은 두지 않는다 | `references/conn-prepared-statements.md`의 prepare 귀속 정정(node-postgres는 기본 미사용), `references/monitor-explain-analyze.md`의 DML 경고, `references/schema-primary-keys.md`의 PG18 내장 `uuidv7()`, `references/_sections.md`의 자리표시 문장 삭제 |
| `stitch-design` | `google-labs-code/stitch-skills` · `plugins/stitch-design/`·`plugins/stitch-build/`·`plugins/stitch-utilities/` | 진입 `SKILL.md` 자체 작성(라우팅 표·공통 규약), 세 플러그인의 `skills/` 하위 16종을 한 `skills/`에 모아 영문 원문 유지 | 진입 파일의 도구명 `mcp__stitch__*`·MCP 버전 구분·경로 계약(`.stitch/` 아래) 규약. 하위 원문 수정: `design-md`·`enhance-prompt`의 `.stitch/DESIGN.md` 경로, `react-components/README.md`의 체크리스트 8항목(상류 오기 20), `remotion/scripts`의 서명 URL 쿼리 로그 제거, `shadcn-ui/README.md` 절대 링크, `shadcn-ui/SKILL.md`의 Base UI 언급, `shadcn-ui/scripts/verify-setup.sh`가 권장 애니메이션 라이브러리를 Tailwind 버전에 맞춰 고르는 것(v4 `tw-animate-css`, v3 `tailwindcss-animate`). `stitch-loop`의 "Section 6" 문구는 상류 그대로 둔다. 등록된 디자인 시스템이 있을 때의 처리는 진입 파일의 "디자인 시스템 먼저" 규약이 정한다 |
| `code-simplifier` | `anthropics/claude-plugins-official` · `plugins/code-simplifier/agents/code-simplifier.md` | 52줄 에이전트 프롬프트를 복잡도 지표·5단계 프로세스로 확장, `references/`는 자체 작성 | 본문 전체가 확장본이다. 상류의 5원칙(기능 보존·프로젝트 표준·명확성·균형·범위)이 유지되는지만 대조한다 |
| `code-review` | `anthropics/claude-plugins-official` · `plugins/code-review/commands/code-review.md` | 구조가 다르다(상류는 PR 댓글 워크플로우, 로컬은 파일 리포트). 오탐 제외 목록만 차용 | 상류에서 대조할 것은 오탐 제외 목록뿐. 상류가 목록에서 뺀 "의도적 동작 변경" 항목은 로컬에 둔다 |
| `office-docs` | `anthropics/skills` · `skills/pdf/`·`skills/docx/`·`skills/pptx/`·`skills/xlsx/` (GitHub이 claude.ai 배포본보다 뒤처질 수 있다 — 계정 동기화본이 더 새로우면 그쪽을 기준으로 삼는다) | 진입 `SKILL.md` 자체 작성(포맷 라우팅·실행 규약·공통 규칙). 네 상류 `SKILL.md` 본문을 프론트매터만 떼어 `references/<포맷>.md`로, pdf의 `FORMS.md`·`REFERENCE.md`는 `pdf-forms.md`·`pdf-reference.md`로 영문 원문 유지. 세 스킬에 중복된 `scripts/office/`는 한 벌만 두고 나머지 스크립트는 `scripts/` 평면에 모음(이름이 겹치는 것은 내용 없는 `__init__.py`뿐, `from office…` import가 `scripts/`를 sys.path로 가정하기 때문) | 참조 본문: "preinstalled" 전제 문구는 `setup.sh --check`·venv·`NODE_PATH` 안내로, 압축 풀기(`zipfile` 한 줄)·다시 묶기(`rm -f`+`zip -XrDy`)·`rm -f slide-*.jpg`는 `unpack.py`·`pack.py`·렌더별 새 디렉토리로 고쳤다. `docx.md`의 폴더 항목 제거(`zip -d`)는 `zip` 명령이 없어도 돌도록 `validate.py --auto-repair`로, pdf의 `FORMS.md`·`REFERENCE.md` 표기는 새 파일명으로 바꿨다. `pdf-forms.md`는 참조가 `references/` 아래로 내려가 상류의 "from this file's directory"가 더는 맞지 않아 스킬 루트 기준으로 고쳤다. `pptx.md` 첫머리의 슬라이드 아티팩트 우선 문단과 `soffice.py` 행의 "some sandboxes" 문구는 GitHub 본에 없는 로컬 문장이다. 자체 추가 파일 `scripts/setup.sh`·`scripts/pack.py`·`scripts/unpack.py`는 상류에 없고, 뒤 둘은 상류 `office/helpers`의 `safe_extract`·`rezip`을 쓴다 |

## 3. 자체 제작 스킬

`start`, `brief`, `init-project`, `update-docs`, `harness-evolve`, `work-verify`, `work-plan`, `feedback-analysis`, `reference-verification`, `recursive-discussion`, `cowork-set`, `llm-api-guide`, `writing-prompts`, `langchain-guide`, `hw-design`, `hw-ppt`, `visual-check`

`work-verify`의 문체 대조표는 Wikipedia "Signs of AI writing", 번역투 교정 가이드(egowriting), AI 문체 검출 가이드(문단 리듬), KatFishNet(ACL 2025), 국립국어원 새국어생활(2012), 토스 테크니컬 라이팅, 무하유 GPT킬러 자료를 참고해 직접 썼다.

`visual-check`의 「디자인을 직접 정했을 때」 표는 `frontend-design`이 꼽는 기본값 목록과 `pbakaus/impeccable` 탐지기의 규칙 목록(`npx impeccable detect --list-rules`)을 참고해 직접 썼다. 요청받았을 때 부르는 탐지기는 `impeccable@4.9.2`로 고정했다. Node 18.19 이상이 필요하고, 처음 실행할 때 npm 캐시에 패키지를 내려받는다. 버전을 올릴 때는 규칙 목록, 종료 코드, `IMPECCABLE_BROWSER`와 `--viewport` 동작이 그대로인지 확인한다.

## 4. 이식 스킬 갱신 절차

1. `bash scripts/check-skill-upstream.sh`로 기준 커밋 뒤에 새 커밋이 생긴 스킬을 찾는다. 사용자가 점검을 요청할 때 돌린다.
2. 상류 저장소를 스크래치 디렉토리에 클론한다. 기준 커밋의 사본도 꺼내 두면(`git archive <기준 커밋> <경로>`) 로컬 변경과 상류 변경을 나눠 볼 수 있다.
3. 로컬과 대조한다. 원문 유지 파일은 `diff`로 통째로, 번역 파일은 절·문단 구조와 고유명사·수치로 대조한다.
4. 2절 표의 "보존할 로컬 변경"은 상류로 덮지 않고 다시 적용한다. 상류가 같은 문제를 고쳤으면 상류본을 쓰고 표에서 뺀다. 표에 없는 로컬 차이가 나오면 `git log -p`로 의도를 확인하고, 의도된 것이면 표에 추가한다.
5. 번역 대상은 다시 번역한다. 프론트매터는 dotfiles 규격(`name`·`description`, 호출 조건은 `description` 뒤에 이어 적고 `when_to_use`는 쓰지 않는다)을 유지하고, 다른 스킬을 가리키는 문구는 넣지 않는다.
6. 룰 수와 `SKILL.md` 목록의 일치, 상대 링크, 프론트매터 파싱을 확인하고 바뀐 스크립트를 실행해 본 뒤 `bash scripts/verify-policies.sh`를 돌린다.
7. `scripts/skill-upstream.tsv`의 기준 커밋을 이번에 반영한 상류 커밋으로 고친다(확인 스크립트가 "최신"으로 보여 주는 값). `CHANGELOG.md`의 해당 버전 절에 적고, 보존 항목이 바뀌었으면 2절 표를 고친다.
