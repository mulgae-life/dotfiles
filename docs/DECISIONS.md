# 설계 원칙과 결정 기록

> README는 사용법을, 이 문서는 "왜 이렇게 했는가"를 담는다. 버전별 변경은 [CHANGELOG.md](../CHANGELOG.md).

## 1. 설계 원칙

### 자율성 우선, 최소 차단

- 모든 작업을 확인 프롬프트 없이 실행한다. 장기 작업이 중간에 멈추지 않게 하기 위해서다(Claude Code는 ask 규칙을 모두 해제).
- 위험 명령(`rm`·`git push`·`sudo` 등)은 지침이 통제한다. 자율 작업 중에는 쓰지 않고, 사용자가 요청할 때만 쓴다.
  - 위험 명령을 기계로 막지 않는 이유는, 막으면 사용자가 요청해도 실행하지 못하기 때문이다. Codex가 이런 명령을 규칙으로 막던 것도 풀어 세 도구를 같게 했다(v2.73, §3).
- 기계 차단(Claude·Antigravity `permissions.deny`, Codex `default.rules`)은 파국형 명령(루트·홈 삭제, 디스크 파괴, 전원 조작)만 막는다. Claude는 절대경로나 `./`·`../`로 시작하는 경로의 재귀 삭제(`rm -rf`)도 막는다. 범위는 도구마다 다르다(§3).
- Claude Code는 bypass 모드에서도 핵심 경로의 `rm`에 확인창을 띄우고, 2분간 응답이 없으면 거부한다. 거부 뒤에도 작업이 이어지므로 이 기본값을 그대로 둔다. 지침은 이 확인창에 기대지 말라고만 적는다.

### auto 모드를 쓰지 않는다

- Claude Code의 auto 모드는 차단이 3회 연속 또는 20회 누적되면 승인 대기로 바뀌고, 이 기준은 조정할 수 없다.
- 무중단 원칙과 맞지 않아 `bypassPermissions`를 유지한다.
- Codex의 Guardian auto-review도 `approval_policy = "never"`에서는 검토할 요청이 생기지 않아 쓰지 않는다.
- Antigravity CLI는 1.5.7부터 실행 모드 기본값이 Auto다. `toolPermission: always-proceed`에서는 대화형과 헤드리스 모두 요청받은 명령이 확인 없이 실행돼 `agentMode`를 고정하지 않는다.

### 메모리 기능을 쓰지 않는다

- **Codex 공식 메모리**(`features.memories = false`)
  - 전역에 하나뿐이라 프로젝트가 섞이고, 무엇을 남길지 모델이 정한다.
  - 백그라운드 모델 호출로 사용량을 쓰고, 세션 중에는 읽기만 된다.
  - 교훈은 프로젝트별 `.codex/lessons.md`가 맡는다. 자동으로 주입되지 않으므로 `AGENTS.md`가 세션 시작 때, compact 리마인더가 압축 뒤에 읽게 한다.
- **서브에이전트 영구 메모리**(`memory: project`)
  - 프로젝트마다 폴더를 만들었지만 쌓인 메모가 거의 없었고, 빈 폴더와 미추적 파일만 남겼다.
  - 교훈은 본 대화의 자동 메모리가 맡는다.

### 모델과 effort는 고정하지 않는다

- 세 도구 모두 기본값을 따른다. 세대가 바뀌어도 설정이 낡지 않게 하기 위해서다.
- 런타임에 고른 값(`/model`·`/effort`)은 재설치하면 레포 값으로 돌아간다.
- 예외는 Claude 서브에이전트의 두 설정이다.
  - 모델은 Opus로 강제한다(`CLAUDE_CODE_SUBAGENT_MODEL=opus` + `_FORCE=1`). Fable 계열은 구독 한도를 다른 Claude 모델보다 빨리 쓰고 주간 사용 상한도 따로 있어, 서브에이전트가 Fable을 상속하며 사용량이 늘어나는 것을 막기 위해서다.
  - effort는 `high`로 고정한다(§4의 훅). Claude Code 2.1.317부터 메인과 모델이 다른 서브에이전트는 세션 effort를 이어받지 않아 medium에서 xhigh까지 갈렸기 때문이다.

### Claude 층이 정본이다

- 그대로 공유할 수 있는 자산(스킬 등)은 다른 도구가 `.claude/`를 링크로 받는다.
- 도구마다 형식이 달라야 하는 규칙 본문(Codex `config.toml`, Antigravity `GEMINI.md`)은 직접 동기화한다.
- 일부만 맞는 자산을 링크하려고 정본 구조를 쪼개지 않는다.

### 공개 레포에는 릴리즈만 올린다

- 공개 레포는 커밋 메시지와 작성자 이메일까지 보이는데, GitHub에는 기록만 숨기는 설정이 없다.
- 커밋 기록은 비공개 작업 레포에 두고, 공개 레포에는 `scripts/publish-release.sh`가 릴리즈 시점의 파일을 커밋 하나로 올린다.
  - 새 커밋의 부모가 공개 레포의 직전 릴리즈라 비공개 기록은 전송되지 않는다.
  - 작성자는 GitHub 대리 주소(noreply)로 남는다.
- 기록을 한 커밋으로 합쳐 강제 푸시하는 방법은 옛 커밋이 해시로 계속 열려 쓰지 않았다.
- 로컬 작업 폴더는 `~/dotfiles` 하나다. 원격 `origin`은 비공개 레포를, `public`은 공개 레포를 가리킨다.
- `reference/`(모델 가이드·조사 원문·디자인 원본)는 작업 레포에만 둔다. 스킬 유지보수에 쓰는 자료이고 내려받는 용량의 절반 가까이를 차지한다.
  - 릴리즈 스크립트가 `reference/`를 빼고 올리며, 올라가는 마크다운에 `reference/` 링크가 있으면 멈춘다. 코드 블록 속 예시도 검사한다.
  - 공개 레포의 옛 릴리즈 커밋에는 이 폴더가 남아 있어, 설치 안내에는 최신 커밋만 받는 `git clone --depth 1`을 적는다.

## 2. 설치 방식 — 링크 · 복사 · 병합

`install.sh`는 `~/dotfiles/`에서 `~/`로 심볼릭 링크를 만든다. 도구가 런타임에 되쓰는 파일은 링크하면 레포 원본이 오염되므로 방식을 나눈다.

| 방식 | 대상 | 이유 |
|------|------|------|
| 링크 | `CLAUDE.md`, `rules/`, `agents/`, `skills/`, `hooks/`, `AGENTS.md`, `GEMINI.md` 등 | 도구가 읽기만 한다 |
| 복사 | `.claude/settings.json`, `.codex/config.toml` | 도구가 되쓴다(`/model`·`/effort`, 신뢰 폴더, 훅 신뢰 해시). 레포가 정본이라 재설치가 런타임 값을 덮어쓴다. Codex는 훅 신뢰가 풀리면 `/hooks`에서 한 번 다시 승인한다 |
| 병합 | `~/.gemini/antigravity-cli/settings.json` | `agy`가 모델·신뢰 폴더·승인 캐시를 같은 파일에 되쓴다. 레포의 관리 키만 적용하고 나머지는 보존한다. 실패하면 파일을 건드리지 않고 종료 코드 1로 끝난다. 상세는 [.antigravity/README.md](../.antigravity/README.md) |
| 병합(IDE) | Antigravity IDE 전역 settings | 런타임 필드를 보존하는 깊은 병합. macOS·Windows만 하고, Linux는 경로를 확인하지 못해 안내만 출력한다 |

- 런타임 데이터(`projects/` 등)는 건드리지 않는다. `jq`가 없으면 자동 설치를 시도한다.
- 스킬 공유 경로
  - Codex는 `~/.agents/skills → ~/.claude/skills`로 받는다.
  - Antigravity는 CLI용 `~/.gemini/config/skills`와 IDE용 `~/.gemini/antigravity/skills`로 따로 연결한다. `~/.gemini/antigravity-cli/skills`는 `agy`가 스스로 만드는 링크라 관리하지 않는다.
  - 은퇴한 Gemini CLI가 `~/.gemini` 바로 아래 남긴 링크는 설치 때 정리한다.
- 레포에서 없앤 항목의 링크(`~/.claude/hooks`, `~/.codex/AGENTS.references.md`)도 설치 때 정리한다.

### Windows 네이티브 설치 (`install.cmd`)

WSL 없이 Claude 데스크톱 앱이나 Windows 터미널을 쓰는 경우를 위해, `install.sh`와 같은 대상에 같은 규칙으로 설치한다. 다른 점은 다음과 같다.

- **연결 방식**: 폴더는 정션(junction)으로 연결하고 파일은 복사한다. 파일 심볼릭 링크는 개발자 모드나 관리자 권한이 필요하기 때문이다. 설치기가 만든 사본은 해시를 `.install-state.json`에 남겨, 다음 설치 때 백업 없이 덮어쓴다.
- **Git for Windows 필수**: 훅과 상태줄이 Git Bash로 돌아야 한다. Git Bash가 없으면 Claude Code가 훅을 PowerShell로 돌려 `.sh` 훅이 깨진다.
- **줄바꿈 LF 고정**: Windows 기본값(`core.autocrlf=true`)은 `.sh`를 CRLF로 바꿔 실행을 막고 `SKILL.md` 크기도 바꾸므로 `.gitattributes`로 LF를 고정한다.
- **설치기 한 파일**: 앞쪽 ASCII 배치 부분이 PowerShell을 띄워 파일 전체를 UTF-8로 실행한다. `.ps1`만 두면 실행 정책에 막히고, 파일이 둘이면 무엇을 실행할지 헷갈린다. cmd.exe가 읽는 배치 부분은 ASCII로만 쓰고, 파일은 BOM 없이 저장한다.
- **진짜 링크 강제**: Git Bash의 `ln -s`는 개발자 모드에서도 기본이 사본이라, `init-project`의 루트 `CLAUDE.md`·`AGENTS.md`가 `GUIDE.md`와 어긋난다. 그래서 사용자 환경 변수 `MSYS=winsymlinks:nativestrict`를 넣는다. git의 `core.symlinks`는 개발자 모드일 때만 켠다. 링크를 만들 수 없는데 켜 두면 클론이 실패한다.
- **Codex 훅**: Windows에서는 훅이 PowerShell로 돌아 `command_windows`에 대체 명령을 둔다. 한글이 깨지지 않게 비ASCII 문자는 `\uXXXX`로 내보낸다.
- **상태줄 `jq`**: Git Bash의 `jq.exe`는 줄 끝을 CRLF로 내므로 `-b`를 붙인다.
- **agy**: Windows에서는 상태줄을 `cmd /c`로 돌려 레포 `statusLine`을 빼고 병합한다. `~/.antigravity`는 Windows에서 구버전 Antigravity의 확장 폴더라 연결하지 않는다.
- **하지 않는 것**: 스킬 의존성 설치(Linux 가상환경 경로를 전제), Antigravity IDE 층, 이전 설치가 남긴 링크·사본 정리.

### 레포 안에서 작업할 때

- 레포의 `.claude/`·`.codex/`는 이 폴더에서 프로젝트 설정으로도 읽힌다.
- Claude는 같은 훅을 한 번만 돌리고, 프로젝트 파일의 `bypassPermissions`는 무시한다.
- Codex는 층마다 훅을 누적해, 이 레포에서는 알림과 리마인더가 두 번 등록된다. 설정을 바로 확인할 수 있어 그대로 둔다.

## 3. 권한 통제 — 도구별 상세

| | Claude Code | Codex | Antigravity CLI |
|---|---|---|---|
| 모드 | `defaultMode: bypassPermissions` | `approval_policy = "never"` + `sandbox_mode = "danger-full-access"` | `toolPermission`·`artifactReviewPolicy`: `always-proceed` |
| 기계 차단 | `permissions.deny` 90건 (Bash 52 · PowerShell 38) | Starlark `rules/default.rules` (`forbidden`) | `permissions.deny` 66건 |
| 차단 범위 | 파국형 + 넓은 재귀 삭제 | 파국형(루트·홈·현재 폴더 삭제와 디스크 장치 대상 명령은 정확한 형태만, 전원·`mkfs`는 명령째). 확장·리다이렉션이 든 스크립트에는 맞지 않는다 | 파국형만 |
| 회귀 검증 | 실제 엔진 44건 + Windows 실기기 21건 | `scripts/verify-policies.sh codex` 69건 | `scripts/verify-policies.sh agy` 18건 + `scripts/agy-live-check.sh` 6건 |

### Claude Code

- `bypassPermissions`와 진입 확인창 생략(`skipDangerousModePermissionPrompt`)은 사용자 settings에서만 읽힌다. 그래서 레포의 settings.json에 두고 설치 때 복사한다.
- 규칙의 `*`는 공백을 포함한 임의 문자열에 맞는다. 그래서 `rm -rf /*`·`rm -rf ./*`는 절대경로와 `./` 아래의 `rm -rf` 전부를 막는다.
- PowerShell 규칙은 같은 범위를 옮긴 것이다. `Remove-Item`의 경로와 `-Recurse` 순서마다 규칙을 둔다. `.`·`..` 경로는 `release..old` 같은 일반 이름이 걸리지 않게 공백 경계를 지킨다.
- 규칙 문자열을 쓸 때 주의할 점
  - 역슬래시는 두 번 해석된다. JSON의 `\\`가 `\` 하나가 되고, `\*`는 문자 그대로의 별표다. 그래서 `C:\`·`.\` 뒤 와일드카드는 JSON에 역슬래시 8개를 쓴다.
  - 끝이 `:*`인 규칙은 옛 접두 문법으로 읽혀 `C:*` 같은 형태는 쓸 수 없다.
- Git Bash의 `C:/` 경로 `rm -rf`도 막는다.
- 회귀 검증은 두 가지로 했다. Linux에서는 PowerShell 도구를 켜고 `dontAsk` 모드로 44건(차단 33, 대조군 11)을, Windows 실기기에서는 `scripts\windows-live-check.cmd`로 21건을 확인했다.

### Codex

- 차단 규칙은 명령 앞부분의 토큰이 정확히 같을 때만 맞는 `prefix_rule`이라, 인자값의 일부나 임의 위치는 맞추지 못한다.
- Codex는 셸 스크립트 전체가 단순 명령일 때만 명령별로 규칙을 대조한다. 변수·`~`·글롭·명령 치환 같은 확장이나 리다이렉션·제어 구문이 하나라도 있으면 스크립트 전체를 원래 셸 호출로 대조해 규칙이 맞지 않는다. `&&`·`||`·`;`·`|`로 이은 명령은 모든 구간이 단순할 때만 나뉜다.
  - 이때는 Codex 내장 검사만 적용된다. `-f`가 든 `rm`은 거부하지만 전원·디스크 명령의 차단은 보장하지 않는다. `mkfs.ext4 probe.img > out.txt`는 실행되고 `rm -rf $PWD/d1`은 거부된다(0.169.0 실측).
  - 그래서 `rm -rf ~`나 `rm -rf /*`처럼 확장이 든 삭제는 규칙이 아니라 내장 검사가 막는다.
- 규칙은 파국형만 막는다(v2.73). 삭제, `sudo`, 권한 변경, 링크 강제, in-place 수정, Docker 삭제, Git·GitHub 쓰기는 Claude·Antigravity처럼 지침으로 통제한다. 규칙으로 막아 두면 사용자가 맡겨도 실행하지 못했고, Codex만 다르게 둘 이유가 없었다.
  - 삭제는 `rm -rf`의 대상이 `/`, `~`, `.`, `..` 같은 토큰과 정확히 같을 때만 막는다. `/home/user`처럼 더 깊은 경로는 막지 못하고, 변수의 확장 결과도 계산하지 않는다. Claude의 `rm -rf /*` 규칙이 절대경로 전부를 막는 것과 다르다.
  - `rm`은 `allow` 규칙으로 둔다(v2.74). 규칙에 맞지 않는 명령은 Codex 내장 검사를 거치는데, 이 검사가 `-f`가 든 `rm`을 거부해 요청받은 `rm -rf build`가 실행되지 않았다. `forbidden` 규칙에 정확히 맞는 형태는 계속 막히고, 그 밖의 경로와 옵션 조합은 지침으로 통제한다.
  - `allow`에 맞는 명령은 샌드박스를 거치지 않는다. `-s read-only` 세션에서도 `rm`이 실행되므로, 읽기 전용이어야 하는 호출은 `--ignore-rules`로 띄운다. `recursive-discussion`의 Codex 호출이 그렇게 한다.
  - 전원 조작과 `mkfs`는 명령째 막는다. `dd`·`fdisk`·`parted`·`shred`는 디스크 장치가 대상일 때만 막는다. 일반 파일 복사와 `fdisk -l`, `parted image.img print`는 막지 않고, 열거한 장치가 첫 인자인 호출은 조회 여부와 무관하게 막는다. 글롭이 없어 흔한 장치 이름을 열거했고, 열거하지 않은 장치와 장치가 첫 인자가 아닌 형태는 막지 못한다.
  - 막는 명령은 `sudo`를 앞에 붙인 형태도 함께 막는다. `sudo -n`처럼 옵션이 끼거나 `rm -rf -- /`처럼 배열이 달라지면 맞지 않는다. 이런 변형을 끝없이 열거하지 않고 지침에 맡긴다.
- Windows에서는 PowerShell 스크립트를 명령 단위로 나눠 대조하므로 `Remove-Item` 계열의 루트·홈·현재 폴더 재귀 삭제와 전원·디스크 cmdlet을 막는다. 재귀 삭제 형태는 Linux 엔진의 토큰 판정으로만 확인했고 Windows 실기기에서는 확인하지 않았다. 첫 토큰은 철자 그대로 대조해 정식 표기, 소문자, `.exe` 표기를 함께 둔다. 그 밖의 대소문자 조합은 막지 못한다.
- 샌드박스를 끈 이유는 exec 샌드박스가 `/dev`를 덮어 GPU 장치가 보이지 않기 때문이다. 대신 `shell_environment_policy`로 시크릿 환경 변수 유출을 막는다.
- 훅 신뢰는 정의의 해시로 기록된다. 새로 만들거나 바꾼 훅은 `/hooks`에서 신뢰할 때까지 건너뛴다.

### Antigravity CLI

- deny는 토큰 단위 정확 일치와 접두 매칭을 쓴다. 글롭은 동작하지 않고, `regex:` 규칙은 1.5.22(Linux)에서 동작하지만 이 레포는 쓰지 않는다. 그래서 `rm -rf /home*` 같은 규칙은 옮기지 않는다(실측은 `.antigravity/README.md`). `dd`·`fdisk`·`parted`·`shred`는 지침으로 통제한다.
- Windows에서는 PowerShell 명령을 줄 전체 정확 일치로만 판정해 deny가 사실상 동작하지 않는다(바이너리 분석 기준, 실측 전).

## 4. 훅 결정 기록

| 도구 | 결정 | 이유 |
|------|------|------|
| Claude | Bash 자동승인 훅 은퇴, `permissions.ask` 전면 해제 (v2.10) | 텍스트 매칭이 따옴표 속 문구를 명령으로 오인하는 오탐이 쌓였고, ask 규칙은 bypass 모드에서도 떠서 작업 흐름을 끊었다 |
| Claude | MCP 자동승인 훅(PreToolUse `mcp__.*`) 유지 | 의도된 정책이다. 보안 리뷰에서 취약점으로 다루지 않는다 |
| Claude | 서브에이전트 effort 훅(PreToolUse `Agent`) 추가 (v2.67) | 서브에이전트에만 적용되는 effort 설정이 없다. 세션 effort 설정은 메인 대화까지 묶고, 에이전트 정의의 `effort`는 내장 에이전트에 닿지 않는다. effort를 직접 넘긴 호출과 fork는 건드리지 않는다. 워크플로 에이전트와 에이전트 팀은 실측하지 않았다 |
| Claude | 실패 조언 훅(PostToolUseFailure) 은퇴 (v2.73) | 명령 문자열만 보고 분류해, 검색 명령에 `tsc`·`pytest` 같은 글자만 있어도 빌드·테스트 실패 조언을 넣었다. 조언도 강제가 아닌 일반 권고였다 |
| Claude·Codex | compact 리마인더를 SessionStart(`compact`)에 둠 (v2.21) | PostCompact 출력은 모델에 전달되지 않는다 |
| Claude·Codex | 리마인더가 이전 작업 재개를 재촉하지 않음 (v2.40) | 압축 직후의 새 요청이 이전 작업 재개로 흡수된 사례가 있었다. 새 메시지가 있으면 그것이 이번 턴의 작업임을 못 박는다 |
| Codex | 실패알림 훅(PostToolUse) 제거 (v2.0) | payload에 exit code가 없고 실패 전용 이벤트도 없어 실패를 판정할 수 없다 |
| Codex | PreToolUse 의도적 미설정 | `approval_policy = "never"`와 Starlark 규칙이 통제한다. 확장이나 리다이렉션이 든 전원·디스크 명령은 규칙을 지나지만(§3), 요청 없이 그런 명령을 쓰는 일이 드물어 지침으로 통제하고 훅을 더하지 않는다 (v2.74) |
| Antigravity | 훅 미사용 | 알림은 내장 기능(`notifications: true`)을 쓴다. 압축 후 이벤트가 없고, 모델 호출마다 도는 이벤트는 리마인더 용도로 과하다 |

## 5. 도구별 세부 사항

| | Claude Code | Codex | Antigravity |
|---|---|---|---|
| 커스텀 명령 | 스킬(`/이름`) | 스킬(`$이름`·`/skills`) | 스킬(`/이름`, 헤드리스 `-p "/이름 …"`도 가능) |
| 에이전트 | `agents/*.md` 3개 | 없음(`AGENTS.md`의 역할 트리거로 대응) | 정의 없음 |
| 지시 파일 경로 | `~/.claude/CLAUDE.md` | `~/.codex/AGENTS.md` | `~/.gemini/GEMINI.md` |
| 교훈 파일 | 자동 메모리 `lessons_*.md` | `<프로젝트 루트>/.codex/lessons.md` | `<프로젝트 루트>/.antigravity/lessons.md` |
| IDE 층 | — | — | `.antigravity/settings.json`·`hooks/` 추정치, 미검증 |

- **agy 스킬 본문 한도**: `SKILL.md` 본문의 앞 24,000바이트만 읽는다. `verify-policies.sh`가 정적 검사로 막고, 영문 원문을 유지하는 이식 스킬 `skill-creator`만 예외로 둔다. 이 스킬에서 잘리는 뒷부분은 Claude 전용 기능 설명과, 앞에서 이미 언급한 참고 파일 목록이다.
- **agy 지시 파일**: `~/.gemini/GEMINI.md` 하나만 쓴다. `~/.gemini/config/GEMINI.md`도 전역 경로로 읽혀, 두 곳에 다른 파일을 두면 두 번 주입된다. 규칙 파일 하나가 24,000바이트를 넘으면 잘리므로 `verify-policies.sh`가 `GEMINI.md` 크기도 검사한다. 프로젝트의 `GUIDE.md`도 같은 자리에서 잘리므로 `update-docs`가 24,000바이트를 넘기지 않게 한다.
- **약관**: Antigravity 로그인 자격 증명을 타사 클라이언트에서 재사용하는 것은 공식 FAQ의 제한 대상이다. 공식 `agy`를 다른 에이전트가 호출하는 구성에 적용되는지는 확인하지 못했다.

## 6. 지침·스킬 결정

### 레퍼런스 검증은 필요할 때 부르는 스킬로 둔다 (v2.12)

- 상시 로드 규칙에서 `/reference-verification` 스킬로 옮기고, `work-principles`에는 호출 조건 한 줄만 남겼다.
- Codex `AGENTS.md`와 Antigravity `GEMINI.md`의 레퍼런스 절도 같은 스킬을 가리킨다(v2.73). 두 층이 따로 두던 사본(Codex `AGENTS.references.md`, `GEMINI.md` 본문)을 없애고 적용 조건과 핵심 한 줄만 남겨, 기준을 고칠 곳이 스킬 하나다.

### 규칙끼리 기준이 겹치면 담당을 나눈다 (v2.45)

- `security-reviewer`의 자동 위임 범위는 `rules/agents.md` 표(인증, 암호화, 시크릿)가 정한다. 취약점 발견 뒤의 대응은 `rules/security.md`가 맡는다.
- 충돌할 때 코드 품질은 프로젝트 문서가 먼저이고(`coding-style.md`), 파일 배치는 기존 구조가 먼저다(`architecture.md`). 두 순서를 통일하지 않고, `coding-style.md`가 구조 판단을 `architecture.md`에 넘긴다.

### 멈춤을 줄이자는 제안은 필요한 곳만 받는다 (v2.46)

- 파일 트리 사전 합의만 "파일 2개 이상"에서 "새 디렉토리나 모듈 구조를 정할 때"로 올렸다. 파일 2개는 거의 모든 작업에 해당하고, 구조 이탈은 `architecture.md`가 이미 막는다.
- 질문, 계획 저장, 재현 테스트, 토론 최소 라운드의 기준은 그대로 둔다. 각각 조건이 이미 있거나, 과잉 합의를 막는 핵심 장치다.

### 보안 문제 대응은 세 층이 같은 문장을 쓴다

- 발견 뒤 행동이 층마다 달랐고(위임, 보고, 직접 수정), 세 지침 모두 심각도와 무관하게 하던 작업을 멈추게 했다.
- 해결을 맡지 않은 P0(중대한 피해가 진행 중이거나 임박)에서만 하던 작업을 멈추고 먼저 알린다. P1·P2는 작업을 이어가고 완료 보고에 적는다.
- 수정은 맡은 변경 범위 안에서만 한다. 범위 밖과 점검만 맡은 경우는 보고하고, 위험 명령은 사용자가 요청할 때만 쓴다.
- Claude 층의 발견 뒤 `security-reviewer` 위임 단계를 뺐다. 자동 위임은 보안 민감 코드를 작성·수정할 때로 좁혔다.

### 빌드 실패는 전용 에이전트 없이 메인이 고친다

- 빌드 실패에 자동 위임하던 규칙을 없애고 `build-resolver` 에이전트를 은퇴시켰다.
- 보관된 세션 기록(호스트와 컨테이너 두 곳, 가장 오래된 기록이 2026-09-20)에서 이 에이전트의 호출은 0건이었고, 사용자가 지정한 적도 없었다.
- 빌드·타입 검사 실패가 몰린 세션에서도 메인이 수정과 검사를 한 명령으로 묶어 직접 반복했다.

### `GEMINI.md`를 다른 두 층의 틀에 맞춘다

- 대문자 강조어를 뺐다. 다른 두 층에는 없고, "모든 작업에 최우선"이라는 문장이 같은 파일의 우선순위 절과 어긋났다.
- 커뮤니케이션 절의 XML 태그를 Markdown 소제목으로 바꿨다. 한 파일 안에서 두 형식이 섞였고, 내장 시스템 프롬프트와 이 파일이 `<identity>`라는 같은 태그 이름을 썼다.
- 작업 프로세스 절을 없애고 고유한 항목(수정 전 읽기, 새 파일 조건, 재현 테스트)만 해당 규칙으로 옮겼다. 나머지는 다른 절과 같은 내용이었다.
- 컨텍스트 관리 절은 압축 뒤 규칙, 계획 영속화, 서브에이전트 파일 공유만 남겼다. 압축 뒤 훅이 없는 agy에서 이 절이 리마인더를 대신하는데, 기존 절에는 압축 뒤에만 적용하는 절차가 없었다.
- 작업 전환이 3회 이상인 긴 세션에서 SESSION.md에 진행 상황을 기록하라는 지시는 뺐다. 읽기 전용 요청과 충돌했다.

### 스킬은 자기 폴더 안의 자료만 참조한다

- 스킬 문서는 자기 폴더(`.claude/skills/<이름>/`, 하위 스킬을 둔 경우에도 최상위 폴더 전체) 밖의 파일을 가리키지 않는다. `reference/`, 규칙 파일(`.claude/rules/`), 다른 스킬의 파일이 해당한다.
- 스킬은 세 도구가 함께 쓴다. Claude 규칙 파일은 Codex와 Antigravity에 로드되지 않으므로 스킬의 판정 기준은 스킬 안에 둔다.
- 스킬에 필요한 내용은 스킬 폴더 안에 둔다. 모델별 영문 스니펫 원문은 `writing-prompts`의 스니펫·패턴 문서에, 문체 판정 기준은 `work-verify`의 대조표에 둔다.
- 다른 스킬이 맡는 작업은 스킬 이름만 안내한다. 그 스킬의 문서 이름·절 제목·스크립트 경로는 적지 않는다.
- 같은 내용이 두 곳에 있으면 함께 고친다. `reference/`의 모델 가이드와 스킬 문서의 공식 문구, 세 도구 지침의 문체 규칙과 `work-verify`의 대조표가 해당한다.

### `writing-prompts`는 계열별 최근 세 세대를 지원한다 (v2.48)

- 계열은 Claude(Opus, Sonnet, Fable, Haiku), GPT, Gemini(Argon·Carbon·Neon, Flash, Flash-Lite, Pro)로 나눈다. 공급자가 은퇴시킨 모델은 뺀다. Gemma와 Qwen은 최신 세대만 둔다.
- Gemini 4 Hydrogen은 Flash 계열의 최신 세대로 센다. 공식 문서가 3.8 Flash의 권장 업그레이드로 소개하기 때문이다. 문서는 요청 스키마가 같은 Gemini 4 가이드에 둔다.
- Gemini 4 Neon은 Argon·Carbon과 한 세대로 센다. Carbon에서 파생한 Gemini 4 모델이고 요청 스키마가 같기 때문이다. 공식 문서는 3.1 Pro Preview에서 하던 작업과 Argon의 일반 코딩·기업 추론 작업을 Neon으로 옮기도록 안내한다. Argon은 종료일이 공지되지 않아 현행으로 둔다.
- GPT-6.2는 6·6.1과 다른 세대로 센다. 공식 프롬프팅 가이드가 새로 쓰였고 6·6.1 가이드는 고정 주소로 따로 남았기 때문이다. 6.1 Sol은 6 가이드를 그대로 쓰므로 6과 한 세대로 둔다. 6.2에 Terra·Luna가 없어 6.1 Terra·6 Luna는 6 세대 문서가 현행이다.
- 대상 모델 ID와 API 방식을 먼저 확정한다. 패키지 이름으로 공급자를 추정하지 않는다. `openai` 라이브러리로 Gemini를 부를 수도 있기 때문이다.
- 목록 밖 모델은 다른 모델로 바꾸지 않고, 공식 계약과 공통 기법만 적용한다.
- 예시 개수 같은 수치는 범용 체크리스트에 두지 않고, 근거가 있는 모델 문서에만 둔다.

### 스킬 호출 조건은 `description` 한 필드에 적는다 (v2.73)

- `when_to_use`는 Claude Code만 읽는다. Codex와 Antigravity는 `description`만 받아 호출 문구를 보지 못했다.
- 그래서 `when_to_use`를 `description` 뒤에 이어 붙였다. Claude Code는 원래 두 필드를 이어 붙여 같은 상한으로 다루므로 Claude 쪽 목록은 달라지지 않는다.
- Codex `AGENTS.md`의 수동 스킬 표는 주입되는 스킬 목록과 같은 내용이 되어 뺐다. 목록에 나오지 않는 `cowork-set`만 따로 적는다.

### 협업 회신은 직접 신호로 알린다 (v2.71)

- 파트너가 회신을 쓰면 신호를 남기고, 중심은 그 신호를 받아 회신을 읽는다. 중심이 상대 화면을 주기적으로 읽으며 기다리던 방식을 대신한다.
- 신호는 중심 대화창에 넣지 않는다. 대표님이 주로 쓰는 곳이라, 글을 넣으면 사용자 입력처럼 남고 대표님이 쓰던 글과 섞일 수 있다. 신호 파일에 붙이고 수신기가 그 줄을 출력한다.
- 이 규칙은 도구가 아니라 역할에 붙는다. 중심이 Claude면 백그라운드 수신기가 끝나며 Claude를 깨운다. 중심이 Codex면 요청을 보낸 턴 안에서 수신기가 끝나기를 기다린다. 유휴 상태의 Codex를 신호로 깨우는 방법은 찾지 못했다.
- 수신기가 꺼져 있으면 신호는 파일에 남아 다음 수신기가 읽는다. 입력창으로 대신 보내지 않는다.
- 중심은 파트너 입력창에 직접 넣는다. 작업 중인 쪽에는 닿지 않으므로, 파트너는 답이 필요한 질문을 신호로 남긴 뒤 턴을 끝낸다.

### 글쓰기 기준은 대화 규칙과 나눈다

- 파일에 남기는 글(코드 주석, 문서, 스킬·규칙 문장)은 개조식·개괄식으로 쓴다. 대화 규칙의 "말은 문장으로"를 여기까지 적용하면 설명이 길어진다.
- Claude 층은 `rules/writing.md`, Codex와 Antigravity 층은 지침의 글쓰기 항목이 맡는다.

### AI가 만든 티는 `visual-check`의 판단 절에서 본다

- 전용 디자인 스킬을 더 들이지 않는다. 독립적인 평가로 효과가 확인된 것이 없고, 생성 스킬을 여럿 겹치면 스킬마다 고정된 취향이 충돌한다.
- 확인은 UI 작업을 마칠 때 이미 도는 `visual-check`에 둔다. 이번 작업에서 정한 시각 선택만 고치고, 이번 작업 전에 정해진 부분과 손대지 않은 부분은 보고만 한다.
- Impeccable 탐지기는 사용자가 AI 티 점검을 요청했을 때만 버전을 고정해 부른다. 탐지기로 고친 결과가 더 낫다는 근거가 없고, 외부 실행 파일을 모든 프로젝트에서 요청 없이 돌리지 않기 위해서다.
- 점검만 맡은 요청에서는 고치지 않고 보고한다. Codex 층의 범위 규칙과 같은 기준이다.

## 7. 은퇴·아카이브

| 항목 | 시점 |
|------|------|
| Gemini CLI 층 (개인 계정 지원 종료) | 2026-09-07 |
| Claude Bash 자동승인 훅과 ask 규칙 81건 | 2026-07-18 |
| Codex PostToolUse 실패알림 훅 | 2026-07-02 |
| `/start` 커스텀 명령 (공용 스킬로 전환) | 2026-09-07 |
| Claude 실패 조언 훅, Codex `AGENTS.references.md` | 2026-11-14 |
| Claude `build-resolver` 에이전트 | 2026-12-03 |

지원 범위 밖 모델 자료는 `reference/archive/`에 있고(v2.20, v2.48), 모델·도구 조사 원문은 `reference/research/`에 있다. 둘 다 작업 레포에만 있다.
