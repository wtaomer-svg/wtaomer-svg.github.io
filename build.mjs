// Build: expands <x-img>, injects domain + booking URL, fingerprints assets, minifies into dist/
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
import * as esbuild from 'esbuild'; import { minify } from 'html-minifier-terser';
const cfg = JSON.parse(fs.readFileSync('site.config.json', 'utf8'));
const SITE = cfg.siteUrl.replace(/\/$/, ''); const now = new Date();
const DATE = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
if (cfg.bookingUrl && !/^https:\/\/calendar\.google\.com\/calendar\/appointments\//.test(cfg.bookingUrl)) throw new Error('bookingUrl must be a Google Calendar appointment schedule link');
fs.rmSync('dist', { recursive: true, force: true }); fs.cpSync('src', 'dist', { recursive: true });
const CSP = "default-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: https://images.unsplash.com; media-src 'self' https://videos.pexels.com; connect-src 'self' https://formsubmit.co; frame-src https://calendar.google.com; form-action 'self' https://formsubmit.co; base-uri 'self'; object-src 'none'; upgrade-insecure-requests";
fs.writeFileSync('dist/.nojekyll', '');
const host = new URL(SITE).hostname;
if (!/\.example$|github\.io$/.test(host)) fs.writeFileSync('dist/CNAME', host + '\n');
const hash = b => crypto.createHash('sha256').update(b).digest('hex').slice(0, 10);
// CSS + JS minify and fingerprint (lets /assets/* be cached forever; a new deploy gets new names)
const map = {};
for (const [f, loader] of [['assets/css/site.css', 'css'], ['assets/js/site.js', 'js']]) {
  const r = await esbuild.transform(fs.readFileSync(`src/${f}`, 'utf8'), { loader, minify: true, target: ['es2020', 'safari14'] });
  const out = f.replace(/\.(css|js)$/, `.${hash(r.code)}.$1`);
  fs.writeFileSync(`dist/${out}`, r.code); fs.rmSync(`dist/${f}`); map['/' + f] = '/' + out;
}
const U = (id, w, q = 70) => `https://images.unsplash.com/photo-${id}?auto=format&amp;fit=crop&amp;q=${q}&amp;w=${w}`;
const ximg = s => s.replace(/<x-img ([^>]*)><\/x-img>/g, (_, a) => {
  const at = Object.fromEntries([...a.matchAll(/(\w+)="([^"]*)"/g)].map(m => [m[1], m[2]]));
  const full = /zoom|final/.test(at.cls); const sizes = full ? '100vw' : '(max-width: 980px) 100vw, 50vw';
  return `<img src="${U(at.id, 1200)}" srcset="${U(at.id, 640)} 640w, ${U(at.id, 1000)} 1000w, ${U(at.id, 1600)} 1600w${full ? `, ${U(at.id, 2200, 65)} 2200w` : ''}" sizes="${sizes}" width="${at.w}" height="${at.h}" alt="${at.alt}" loading="lazy" decoding="async" class="${at.cls} fade"${at.par ? ` data-par="${at.par}"` : ''}>`;
});
for (const f of ['index.html', 'privacy.html', '404.html', 'robots.txt', 'sitemap.xml', '.well-known/security.txt']) {
  let s = fs.readFileSync(`dist/${f}`, 'utf8').replaceAll('%%SITE%%', SITE).replaceAll('%%DATE%%', DATE);
  for (const [k, v] of Object.entries(map)) s = s.replaceAll(k, v);
  if (f.endsWith('.html')) {
    if (f !== '404.html') s = s.replace(/(href|src)="\/(assets|favicon|site\.webmanifest|privacy\.html)/g, '$1="$2');
    s = s.replace('<meta charset="utf-8">', `<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${CSP}"><meta name="referrer" content="strict-origin-when-cross-origin">`);
    s = ximg(s).replace('data-booking-url=""', `data-booking-url="${cfg.bookingUrl || ''}"`);
    s = await minify(s, { collapseWhitespace: true, conservativeCollapse: true, removeComments: true, minifyJS: false, removeRedundantAttributes: true });
  }
  fs.writeFileSync(`dist/${f}`, s);
}
const size = d => fs.readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? size(path.join(d, e.name)) : fs.statSync(path.join(d, e.name)).size), 0);
console.log(`Built dist/ for ${SITE} (${(size('dist') / 1024).toFixed(1)} KB total)`);
