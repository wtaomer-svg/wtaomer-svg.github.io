#!/usr/bin/env bash
# Build, snapshot and tag a release. Every release is kept so you can roll back to it.
set -euo pipefail
cd "$(dirname "$0")/.."
npm run build --silent
TAG="release-$(date +%Y%m%d-%H%M%S)"
mkdir -p releases
tar -czf "releases/$TAG.tar.gz" -C dist .
git add -A
git commit -qm "Release $TAG" || true
git tag "$TAG"
echo "$TAG" > releases/CURRENT
echo "Released $TAG  ->  releases/$TAG.tar.gz"
if [[ -n "${DEPLOY_CMD:-}" ]]; then echo "Deploying: $DEPLOY_CMD"; eval "$DEPLOY_CMD"; fi
