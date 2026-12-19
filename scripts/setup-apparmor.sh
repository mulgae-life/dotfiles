#!/bin/bash
# Codex 샌드박스(bwrap)가 쓰는 비특권 user namespace를 허용한다 (1회 실행)
# AppArmor의 제한을 시스템 전체에서 푼다 — Codex만이 아니라 모든 프로그램에 적용된다
set -euo pipefail

# 즉시 적용 + 재부팅 뒤에도 유지
sudo sysctl -w kernel.apparmor_restrict_unprivileged_userns=0
echo "kernel.apparmor_restrict_unprivileged_userns=0" | sudo tee /etc/sysctl.d/99-userns.conf

echo "user namespace 제한 해제 완료"
