// Build, snapshot and tag a release (works in PowerShell, CMD and bash)
import fs from 'node:fs'; import { execSync } from 'node:child_process';
const run = c => execSync(c, { stdio: 'inherit' });
run('node build.mjs');
const d = new Date(), p = n => String(n).padStart(2, '0');
const tag = `release-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
fs.mkdirSync('releases', { recursive: true });
run(`tar -czf releases/${tag}.tar.gz -C dist .`);
fs.writeFileSync('releases/CURRENT', tag + '\n');
run('git add -A');
try { execSync(`git commit -qm "Release ${tag}"`, { stdio: 'ignore' }); } catch {}
run(`git tag ${tag}`);
console.log(`Released ${tag}`);
