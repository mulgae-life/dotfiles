# 스킬 출처와 상류 갱신 절차

> 어떤 스킬이 공식 스킬을 이식한 것인지, 상류가 어디인지, 갱신할 때 무엇을 보존해야 하는지 기록한다. "공식 기반 스킬 업데이트" 요청은 이 문서의 2절 표를 기준으로 진행한다. 갱신 이력은 [CHANGELOG.md](../CHANGELOG.md).

## 1. 구분

| 구분 | 뜻 | 갱신 계기 |
|------|-----|-----------|
| **이식** | 공식 저장소의 스킬을 가져와 번역·조정한 것. 일부 기준만 차용한 `code-review`도 상류 대조가 필요해 여기 둔다 | 상류 저장소가 바뀌었을 때 (2절) |
| **자체 제작** | 상류 저장소 없음. 공식 문서를 참고한 것도 여기 포함 | 필요할 때 직접 개정 (3절) |

## 2. 이식 스킬 — 상류 동기화 대상

| 스킬 | 상류 저장소 · 경로 | 이식 방식 | 갱신 때 보존할 로컬 변경 |
|------|-------------------|-----------|--------------------------|
| `frontend-design` | `anthropics/skills` · `skills/frontend-design/SKILL.md` | 본문 전문 번역. 프론트매터는 dotfiles 규격(호출 조건까지 `description` 한 필드) | 없음. 번역만 다시 하면 된다 |
| `skill-creator` | `anthropics/skills` · `skills/skill-creator/` | 본문·`scripts/`·`references/` 영문 원문 유지, 프론트매터만 번역 | `scripts/` 4개: `improve_description.py`의 하위 `claude` 호출 격리(`--tools ""` + `--safe-mode`. 발동 평가 `run_eval.py`는 원문 그대로라 격리하지 않음), zip 패키징의 심링크 유출 차단, `quick_validate` 필드·`name` 규격 정합. 코드 예시 모델 ID는 `claude-opus-5`. `SKILL.md` 본문의 뷰어 실행은 `nohup … &`·`kill` 대신 `run_in_background` 배경 작업으로, 브라우저 열기는 `open` 대신 환경별(`xdg-open`·헤드리스는 경로 안내)로 바꿔 둔 것 |
| `react-best-practices` | `vercel-labs/agent-skills` · `skills/react-best-practices/` | `rules/`·`AGENTS.md`·`metadata.json` 원문 그대로, `SKILL.md`만 번역 | `rules/rendering-hydration-no-flicker.md`와 `AGENTS.md` 같은 절의 `suppressHydrationWarning` 보완 2곳. 상류의 옛 서술로 덮지 않는다 |
| `web-design-guidelines` | 규칙: `vercel-labs/web-interface-guidelines` · `command.md` / 래퍼: `vercel-labs/agent-skills` · `skills/web-design-guidelines/` | `command.md` 본문을 `references/` 스냅샷으로 원문 보관, `SKILL.md`는 자체 작성(카테고리 표, 심각도 3단계) | 출력은 로컬 심각도 형식이 상류 형식보다 우선. 스냅샷을 바꾸면 `SKILL.md` 카테고리 표도 함께 보강 |
| `postgres-best-practices` | `supabase/agent-skills` · `skills/supabase-postgres-best-practices/` | `references/` 원문 그대로, `SKILL.md` 번역. 상류가 없앤 `AGENTS.md`·`metadata.json`은 두지 않는다 | `references/conn-prepared-statements.md`의 prepare 귀속 정정(node-postgres는 기본 미사용), `references/monitor-explain-analyze.md`의 DML 경고, `references/schema-primary-keys.md`의 PG18 내장 `uuidv7()`, `references/_sections.md`의 자리표시 문장 삭제 |
| `stitch-design` | `google-labs-code/stitch-skills` · `plugins/stitch-design/`·`plugins/stitch-build/`·`plugins/stitch-utilities/` | 진입 `SKILL.md` 자체 작성(라우팅 표·공통 규약), 세 플러그인의 `skills/` 하위 16종을 한 `skills/`에 모아 영문 원문 유지 | 진입 파일의 도구명 `mcp__stitch__*`·경로 계약(`.stitch/` 아래) 규약. 하위 원문 수정: `design-md`·`enhance-prompt`의 `.stitch/DESIGN.md` 경로, `manage-design-system`의 업로더 스크립트 경로를 `skills/upload-to-stitch/…`로, `react-components/README.md`의 체크리스트 8항목(상류 오기 20), `remotion/examples/WalkthroughComposition.tsx`의 전환 길이 계산·`linearTiming`·`staticFile`, `remotion/scripts`의 서명 URL 쿼리 로그 제거, `shadcn-ui/README.md` 절대 링크, `shadcn-ui/SKILL.md`의 Base UI 언급, `shadcn-ui/scripts/verify-setup.sh`의 Tailwind v3/v4 겸용 검사. `stitch-loop`의 "Section 6" 일반화는 상류 문구가 파일명·절 제목을 함께 밝혀 모호하지 않으므로 되돌리지 않는다 |
| `code-simplifier` | `anthropics/claude-plugins-official` · `plugins/code-simplifier/agents/code-simplifier.md` | 52줄 에이전트 프롬프트를 복잡도 지표·5단계 프로세스로 확장, `references/`는 자체 작성 | 본문 전체가 확장본이다. 상류의 5원칙(기능 보존·프로젝트 표준·명확성·균형·범위)이 유지되는지만 대조한다 |
| `code-review` | `anthropics/claude-plugins-official` · `plugins/code-review/commands/code-review.md` | 구조가 다르다(상류는 PR 댓글 워크플로우, 로컬은 파일 리포트). 오탐 제외 목록만 차용 | 상류에서 대조할 것은 오탐 제외 목록뿐 |
| `office-docs` | `anthropics/skills` · `skills/pdf/`·`skills/docx/`·`skills/pptx/`·`skills/xlsx/` (GitHub이 claude.ai 배포본보다 뒤처질 수 있다 — 계정 동기화본이 더 새로우면 그쪽을 기준으로 삼는다) | 진입 `SKILL.md` 자체 작성(포맷 라우팅·실행 규약·공통 규칙). 네 상류 `SKILL.md` 본문을 프론트매터만 떼어 `references/<포맷>.md`로, pdf의 `forms.md`·`reference.md`는 `pdf-forms.md`·`pdf-reference.md`로 영문 원문 유지. 세 스킬에 중복된 `scripts/office/`는 한 벌만 두고 나머지 스크립트는 `scripts/` 평면에 모음(이름 충돌 없음, `from office…` import가 `scripts/`를 sys.path로 가정하기 때문) | 참조 본문: "preinstalled" 전제 문구를 `setup.sh --check`·venv·`NODE_PATH` 안내로, `unzip`+`find -delete`·`rm -f`+`zip -Xr`·`rm -f slide-*.jpg`를 `unpack.py`·`pack.py`·렌더별 새 디렉토리로, pdf의 `FORMS.md`·`REFERENCE.md` 파일명을 새 이름으로 바꾼 것. `pdf-forms.md`는 참조가 `references/` 아래로 내려가 상류의 "from this file's directory"가 더는 맞지 않아 스킬 루트 기준으로 고쳤고, 상류가 `.py`를 빠뜨린 `check_fillable_fields` 표기도 함께 바로잡았다. 자체 추가 파일 `scripts/setup.sh`·`scripts/pack.py`·`scripts/unpack.py`는 상류에 없다 |

## 3. 자체 제작 스킬

`start`, `brief`, `init-project`, `update-docs`, `harness-evolve`, `work-verify`, `work-plan`, `feedback-analysis`, `reference-verification`, `recursive-discussion`, `cowork-set`, `llm-api-guide`, `writing-prompts`, `langchain-guide`, `hw-design`, `hw-ppt`, `visual-check`

`work-verify`의 문체 대조표는 Wikipedia "Signs of AI writing", 번역투 교정 가이드(egowriting), AI 문체 검출 가이드(문단 리듬), KatFishNet(ACL 2025), 국립국어원 새국어생활(2012), 토스 테크니컬 라이팅, 무하유 GPT킬러 자료를 참고해 직접 썼다.

`visual-check`의 「디자인을 직접 정했을 때」 표는 `frontend-design`이 꼽는 기본값 목록과 `pbakaus/impeccable` 탐지기의 규칙 목록(`npx impeccable detect --list-rules`)을 참고해 직접 썼다. 요청받았을 때 부르는 탐지기는 `impeccable@4.9.2`로 고정했다. Node 18.19 이상이 필요하고, 처음 실행할 때 npm 캐시에 패키지를 내려받는다. 버전을 올릴 때는 규칙 목록, 종료 코드, `IMPECCABLE_BROWSER`와 `--viewport` 동작이 그대로인지 확인한다.

## 4. 이식 스킬 갱신 절차

1. 상류 최신본을 스크래치 디렉토리에 내려받는다. 파일은 `https://raw.githubusercontent.com/<저장소>/main/<경로>`, 디렉토리 목록은 `https://api.github.com/repos/<저장소>/contents/<경로>`.
2. 로컬과 대조한다. 원문 유지 파일은 `diff`로 통째로, 번역 파일은 절·문단 구조와 고유명사·수치로 대조한다.
3. 2절 표의 "보존할 로컬 변경"은 상류로 덮지 않고 다시 적용한다. 표에 없는 로컬 차이가 나오면 `git log -p`로 의도를 확인하고, 의도된 것이면 표에 추가한다.
4. 번역 대상은 다시 번역한다. 프론트매터는 dotfiles 규격(`name`·`description`, 호출 조건은 `description` 뒤에 이어 적고 `when_to_use`는 쓰지 않는다)을 유지하고, 다른 스킬을 가리키는 문구는 넣지 않는다.
5. 룰 수와 `SKILL.md` 목록의 일치, 상대 링크, 프론트매터 파싱을 확인하고 `bash scripts/verify-policies.sh`를 돌린다.
6. `CHANGELOG.md`에 행을 추가하고, 보존 항목이 늘었으면 2절 표를 고친다.
