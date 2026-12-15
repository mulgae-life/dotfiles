#!/usr/bin/env bash
# 비공개 작업 레포(origin)의 현재 파일을 공개 레포(public 원격)에 릴리즈 커밋 하나로 올린다.
# 새 커밋의 부모는 공개 레포의 직전 릴리즈 커밋이라, 비공개 커밋 기록은 전송되지 않는다.
# 릴리즈 제목과 노트는 CHANGELOG.md의 같은 버전 절, 작성자는 GitHub 대리 주소(noreply)를 쓴다.
# 작업 레포 전용 폴더(PUBLIC_EXCLUDE)는 올리지 않고, 올라가는 마크다운이 그 폴더를 링크하면 멈춘다.
#
# 사용: bash scripts/publish-release.sh <버전>     예) bash scripts/publish-release.sh v2.69
# 전제: 작업 트리가 깨끗하고 HEAD가 origin에 푸시된 상태, gh 로그인
# 공개 원격 이름은 PUBLIC_REMOTE(기본 public), gh에 넘길 owner/repo는 PUBLIC_REPO(기본: 원격 주소에서 읽음)로 바꿀 수 있다.
set -euo pipefail

VERSION="${1:-}"
PUBLIC_REMOTE="${PUBLIC_REMOTE:-public}"
# 공개 레포에 올리지 않는 최상위 폴더. 이름에 공백과 정규식 특수 문자를 쓰지 않는다
PUBLIC_EXCLUDE=(reference agent-guide)

die() { printf '❌ %s\n' "$*" >&2; exit 1; }

[[ "$VERSION" =~ ^v[0-9]+(\.[0-9]+)*$ ]] || die "버전을 v2.69 형식으로 주세요"
cd "$(git rev-parse --show-toplevel)"

public_url=$(git remote get-url "$PUBLIC_REMOTE") || die "'${PUBLIC_REMOTE}' 원격이 없습니다"
origin_url=$(git remote get-url origin) || die "'origin' 원격이 없습니다"
[[ "$public_url" != "$origin_url" ]] || die "origin과 ${PUBLIC_REMOTE} 원격이 같은 레포를 가리킵니다"
if [[ -n "${PUBLIC_REPO:-}" ]]; then
  public_repo=$PUBLIC_REPO
elif [[ "$public_url" =~ ^(https://github\.com/|git@github\.com:)([A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+)$ ]]; then
  public_repo=${BASH_REMATCH[2]%.git}
else
  die "공개 원격 주소에서 owner/repo를 읽지 못했습니다(PUBLIC_REPO로 지정): $public_url"
fi

[[ -z "$(git status --porcelain)" ]] || die "작업 트리에 커밋하지 않은 변경이 있습니다"
git fetch -q origin
[[ "$(git rev-parse HEAD)" == "$(git rev-parse '@{upstream}')" ]] || die "HEAD가 origin에 푸시된 상태와 다릅니다"

# 올라가는 마크다운의 링크가 제외 폴더를 가리키면 공개 레포에서 끊긴다.
# 경로에 제외 폴더 이름이 그대로 들어간 링크만 추려 실제 경로로 푼다(스킬이 자체 reference/ 폴더를 둘 수 있음).
# 코드 블록과 주석 속 예시도 검사한다. 걸리면 예시의 경로를 바꾼다.
# 링크 형식(인라인, 참조 정의, HTML 속성)마다 파일 처음부터 따로 찾는다. 한 형식의 일치가 다른 형식의 시작을 삼키지 않게 한다.
exclude_specs=()
tree_filters=()
for dir in "${PUBLIC_EXCLUDE[@]}"; do
  exclude_specs+=(":!${dir}")
  tree_filters+=(-e $'\t'"${dir}"'$')
done
link_candidates=$(git ls-files -z -- '*.md' "${exclude_specs[@]}" | PUBLIC_EXCLUDE="${PUBLIC_EXCLUDE[*]}" xargs -0 perl -0777 -e '
  my @excluded = split / /, $ENV{PUBLIC_EXCLUDE};
  my @forms = (
    qr{\]\(\s*(?:<([^>\n]*)>|([^)\s]+))},
    qr{^[ \t>]*(?:(?:[-*+]|\d+[.)])[ \t]+)*\[[^\]\n]+\]:\s*(?:<([^>\n]*)>|(\S+))}m,
    qr{(?<![\w-])(?:href|src)\s*=\s*(?:"\s*([^"\n]*)\s*"|\x27\s*([^\x27\n]*)\s*\x27|([^\s"\x27>]+))}i,
  );
  for my $f (@ARGV) {
    open(my $h, "<", $f) or die "$f: $!\n";
    my $s = <$h>; close $h;
    for my $re (@forms) {
      while ($s =~ /$re/g) {
        my $pos = $-[0];
        my $t = $1 // $2 // $3;
        $t =~ s/^[ \t]+|[ \t]+$//g;
        next unless grep { index($t, $_) >= 0 } @excluded;
        print "$f\t", 1 + (substr($s, 0, $pos) =~ tr/\n//), "\t$t\n";
      }
    }
  }
') || die "링크 검사를 실행하지 못했습니다"
dangling=""
while IFS=$'\t' read -r file line target; do
  [[ -n "$file" ]] || continue
  target=${target%%[#?]*}
  if [[ -z "$target" || "$target" == //* || "$target" =~ ^[a-zA-Z][a-zA-Z0-9+.-]*: ]]; then continue; fi
  # "/"로 시작하는 링크는 GitHub에서 레포 루트 기준
  if [[ "$target" == /* ]]; then base=.; else base=$(dirname "$file"); fi
  resolved=$(realpath -m --relative-to=. "${base}/${target}")
  for dir in "${PUBLIC_EXCLUDE[@]}"; do
    if [[ "$resolved" == "$dir" || "$resolved" == "${dir}/"* ]]; then
      dangling+="  ${file}:${line} → ${resolved}"$'\n'
    fi
  done
done <<<"$link_candidates"
[[ -z "$dangling" ]] || die "올라가는 마크다운이 공개 레포에 올리지 않는 폴더(${PUBLIC_EXCLUDE[*]})를 링크합니다. 필요한 내용을 그 마크다운으로 옮기거나 링크를 지우세요:"$'\n'"${dangling}"

# CHANGELOG 절 형식: "## v2.69 — 제목" 다음 줄부터 다음 "## " 전까지가 본문
heading="## ${VERSION}"
heading_count=$(awk -v h="$heading" 'index($0, h " — ") == 1 || $0 == h { c++ } END { print c + 0 }' CHANGELOG.md)
[[ "$heading_count" == 1 ]] || die "CHANGELOG.md에서 '${heading} — 제목' 절을 하나로 찾지 못했습니다(${heading_count}개)"
section=$(awk -v h="$heading" '
  /^## / { if (found) exit; if (index($0, h " — ") == 1 || $0 == h) { found = 1; print; next } }
  found { print }' CHANGELOG.md)
title=${section%%$'\n'*}
title=${title#"## "}
body=$(tail -n +2 <<<"$section" | awk 'NF { started = 1 } started')
notes=${body:-$title}
msg_args=(-m "$title")
[[ -z "$body" ]] || msg_args+=(-m "$body")

existing_tag=$(git ls-remote --tags "$PUBLIC_REMOTE" "refs/tags/${VERSION}")
[[ -z "$existing_tag" ]] || die "공개 레포에 ${VERSION} 태그가 이미 있습니다"

# 공개 쪽 태그를 로컬로 받아 오지 않는다(비공개 태그 체계와 섞이지 않게)
git fetch -q --no-tags "$PUBLIC_REMOTE"
# HEAD의 최상위 항목에서 제외 폴더만 걷어 낸 트리
tree=$(git ls-tree -z HEAD | grep -zv "${tree_filters[@]}" | git mktree -z)
parent_args=()
if parent=$(git rev-parse -q --verify "refs/remotes/${PUBLIC_REMOTE}/main"); then
  [[ "$(git rev-parse "${parent}^{tree}")" != "$tree" ]] || die "공개 레포의 최신 릴리즈와 파일이 같아 올릴 것이 없습니다"
  parent_args=(-p "$parent")
fi

read -r gh_id gh_login < <(gh api user -q '"\(.id) \(.login)"')
[[ -n "${gh_id:-}" && -n "${gh_login:-}" ]] || die "gh 계정 정보를 읽지 못했습니다"
email="${gh_id}+${gh_login}@users.noreply.github.com"

new=$(GIT_AUTHOR_NAME="$gh_login" GIT_AUTHOR_EMAIL="$email" \
      GIT_COMMITTER_NAME="$gh_login" GIT_COMMITTER_EMAIL="$email" \
      git commit-tree "$tree" "${parent_args[@]}" "${msg_args[@]}")

git push --atomic "$PUBLIC_REMOTE" "${new}:refs/heads/main" "${new}:refs/tags/${VERSION}"
gh release create "$VERSION" -R "$public_repo" --title "$title" --notes "$notes" --verify-tag
git fetch -q --no-tags "$PUBLIC_REMOTE"

printf '✅ %s 공개 릴리즈 완료: https://github.com/%s/releases/tag/%s\n' "$VERSION" "$public_repo" "$VERSION"
