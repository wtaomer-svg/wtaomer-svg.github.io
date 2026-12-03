#!/usr/bin/env bash
# Usage: bash scripts/set-domain.sh https://www.yourdomain.com
set -euo pipefail; cd "$(dirname "$0")/.."
[[ "${1:-}" =~ ^https:// ]] || { echo "Give the full https:// URL"; exit 1; }
node -e "const f='site.config.json',c=require('./'+f);c.siteUrl=process.argv[1].replace(/\/$/,'');require('fs').writeFileSync(f,JSON.stringify(c,null,2)+'\n')" "$1"
npm run build --silent
