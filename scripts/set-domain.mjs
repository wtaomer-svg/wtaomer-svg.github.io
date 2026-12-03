// Usage: npm run domain -- https://yourname.github.io
import fs from 'node:fs'; import { execSync } from 'node:child_process';
const url = (process.argv[2] || '').replace(/\/$/, '');
if (!/^https:\/\/[^<>\s]+\.[a-z]{2,}$/i.test(url)) { console.error('Give the full https:// URL, e.g. npm run domain -- https://omerfarooq.github.io'); process.exit(1); }
const c = JSON.parse(fs.readFileSync('site.config.json', 'utf8')); c.siteUrl = url;
fs.writeFileSync('site.config.json', JSON.stringify(c, null, 2) + '\n');
execSync('node build.mjs', { stdio: 'inherit' });
