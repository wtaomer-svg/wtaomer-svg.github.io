// npm run rollback              -> previous release into dist/
// npm run rollback -- <tag>     -> specific release
// npm run rollback -- --list    -> list releases
import fs from 'node:fs'; import { execSync } from 'node:child_process';
const all = fs.existsSync('releases') ? fs.readdirSync('releases').filter(f => f.endsWith('.tar.gz')).map(f => f.replace('.tar.gz', '')).sort() : [];
if (!all.length) { console.error('No releases yet. Run: npm run release'); process.exit(1); }
const cur = fs.existsSync('releases/CURRENT') ? fs.readFileSync('releases/CURRENT', 'utf8').trim() : all.at(-1);
const arg = process.argv[2];
if (arg === '--list') { console.log(all.join('\n') + `\ncurrent: ${cur}`); process.exit(0); }
const target = arg || all[all.indexOf(cur) - 1];
if (!target || !all.includes(target)) { console.error(arg ? `Unknown release: ${arg}` : `No release before ${cur}`); process.exit(1); }
fs.rmSync('dist', { recursive: true, force: true }); fs.mkdirSync('dist');
execSync(`tar -xzf releases/${target}.tar.gz -C dist`, { stdio: 'inherit' });
fs.writeFileSync('releases/CURRENT', target + '\n');
console.log(`Rolled back: ${cur} -> ${target}. On GitHub Pages, redeploy it from Actions > Run workflow > ${target}`);
