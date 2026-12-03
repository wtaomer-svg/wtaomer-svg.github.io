#!/usr/bin/env bash
# Roll back the site to an earlier release.
#   bash scripts/rollback.sh            -> the release before the current one
#   bash scripts/rollback.sh <tag>      -> a specific release
#   bash scripts/rollback.sh --list     -> list releases
set -euo pipefail
cd "$(dirname "$0")/.."
mapfile -t ALL < <(ls -1 releases/*.tar.gz 2>/dev/null | sed 's#releases/##; s#\.tar\.gz##' | sort)
[[ ${#ALL[@]} -eq 0 ]] && { echo "No releases yet. Run: npm run release"; exit 1; }
if [[ "${1:-}" == "--list" ]]; then printf '%s\n' "${ALL[@]}"; echo "current: $(cat releases/CURRENT 2>/dev/null)"; exit 0; fi
CUR="$(cat releases/CURRENT 2>/dev/null || echo "${ALL[-1]}")"
if [[ -n "${1:-}" ]]; then TARGET="$1"; else
  TARGET=""; for i in "${!ALL[@]}"; do [[ "${ALL[$i]}" == "$CUR" && $i -gt 0 ]] && TARGET="${ALL[$((i-1))]}"; done
  [[ -z "$TARGET" ]] && { echo "No earlier release than $CUR"; exit 1; }
fi
[[ -f "releases/$TARGET.tar.gz" ]] || { echo "Unknown release: $TARGET"; exit 1; }
rm -rf dist && mkdir dist && tar -xzf "releases/$TARGET.tar.gz" -C dist
echo "$TARGET" > releases/CURRENT
echo "Rolled back: $CUR -> $TARGET (dist/ now holds $TARGET)"
if [[ -n "${DEPLOY_CMD:-}" ]]; then echo "Deploying: $DEPLOY_CMD"; eval "$DEPLOY_CMD"; fi
