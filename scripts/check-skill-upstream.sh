#!/usr/bin/env bash
# 이식 스킬의 상류 저장소에 기준 커밋 뒤로 새 커밋이 생겼는지 확인한다 (GitHub API 조회만, 파일은 바꾸지 않음)
# 사용: bash scripts/check-skill-upstream.sh
# 기준: scripts/skill-upstream.tsv — 스킬을 상류에 맞춘 뒤 그 행의 커밋을 고친다. 절차는 docs/SKILL-SOURCES.md 4절
# 인증: GH_TOKEN이나 GITHUB_TOKEN이 있으면 그 토큰으로 조회한다. 없으면 비인증 한도(시간당 60건, 행마다 한 건)가 걸린다
# 종료 코드: 0 모두 최신 · 1 새 커밋 있음 · 2 조회 실패 또는 기준 파일 오류
set -uo pipefail

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
LIST="$REPO/scripts/skill-upstream.tsv"
[[ -f "$LIST" ]] || { echo "기준 파일 없음: $LIST" >&2; exit 2; }
for tool in curl jq; do
  command -v "$tool" >/dev/null || { echo "$tool 없음" >&2; exit 2; }
done
TOKEN="${GH_TOKEN:-${GITHUB_TOKEN:-}}"

behind=0 failed=0 checked=0 line=0
fail() { echo "✗ $1"; failed=$((failed + 1)); }

while IFS= read -r row || [[ -n "$row" ]]; do
  line=$((line + 1))
  [[ -z "$row" || "$row" == \#* ]] && continue
  checked=$((checked + 1))
  # read는 이어진 탭을 하나로 읽으므로 탭 수를 먼저 센다
  tabs=${row//[^$'\t']/}
  IFS=$'\t' read -r skill repo path base <<<"$row"
  if [[ ${#tabs} -ne 3 || ! "$base" =~ ^[0-9a-f]{40}$ ]]; then
    fail "$(basename "$LIST") ${line}행  스킬·저장소·경로·40자 커밋 네 열이 아님"
    continue
  fi
  where="$skill  $repo:$path"
  # 토큰은 프로세스 목록에 남지 않게 인자가 아니라 헤더 파일로 넘긴다
  if ! resp=$(curl -sS -G --max-time 20 -H 'Accept: application/vnd.github+json' \
      -H @<([[ -n "$TOKEN" ]] && printf 'Authorization: Bearer %s\n' "$TOKEN") \
      -w '\n%{http_code}' --data-urlencode "path=$path" --data-urlencode 'per_page=1' \
      "https://api.github.com/repos/$repo/commits"); then
    fail "$where  조회 실패"
    continue
  fi
  code=${resp##*$'\n'} body=${resp%$'\n'*}
  if [[ "$code" != 200 ]]; then
    hint=""
    [[ "$code" == 403 || "$code" == 429 ]] && hint=" (요청 한도 초과일 수 있음)"
    fail "$where  HTTP $code$hint"
    continue
  fi
  parsed=$(jq -r 'if type != "array" then error("배열 아님")
    elif length == 0 then "none"
    else .[0] | "\(.sha) \(.commit.committer.date)" end' <<<"$body" 2>/dev/null) || parsed=invalid
  if [[ "$parsed" == none ]]; then
    fail "$where  이 경로의 커밋이 없음 (경로가 바뀌었는지 확인)"
  elif [[ ! "$parsed" =~ ^([0-9a-f]{40})\ ([0-9]{4}-[0-9]{2}-[0-9]{2})T ]]; then
    fail "$where  응답을 읽지 못함"
  elif [[ "${BASH_REMATCH[1]}" == "$base" ]]; then
    echo "✓ $where  ${base:0:7} (${BASH_REMATCH[2]})"
  else
    # 최신 커밋은 기준 파일에 옮겨 적을 값이라 줄이지 않는다
    echo "! $where  기준 ${base:0:7} → 최신 ${BASH_REMATCH[1]} (${BASH_REMATCH[2]})"
    behind=$((behind + 1))
  fi
done < "$LIST"

echo
echo "확인 ${checked}건 — 새 커밋 ${behind}건, 실패 ${failed}건"
[[ $checked -gt 0 ]] || { echo "기준 파일에 확인할 행이 없음: $LIST" >&2; exit 2; }
[[ $failed -eq 0 ]] || exit 2
[[ $behind -eq 0 ]] || exit 1
