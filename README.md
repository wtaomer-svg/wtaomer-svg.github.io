# Omer Farooq — media buying portfolio site

Static site: HTML, CSS and vanilla JS. No framework, ~30 KB of HTML, 24 KB CSS, 9 KB JS (all minified).
Photos load from Unsplash's CDN (auto WebP/AVIF, responsive sizes) and video from Pexels, lazily.

## Set it up (5 minutes)
1. `npm install`
2. Set your domain: `bash scripts/set-domain.sh https://www.yourdomain.com`
3. Booking calendar: in Google Calendar (signed in as wtaomer@gmail.com) → Create → Appointment schedule →
   30 min, your hours, Google Meet on → Save → "Open booking page" → copy the link
   (looks like `https://calendar.google.com/calendar/appointments/schedules/AcZssZ...`).
   Paste it into `site.config.json` as `bookingUrl`, then `npm run release`.
   Google emails wtaomer@gmail.com on every booking. Until a link is set, the booking section shows
   a "request a time" form that emails you instead.
4. Forms (audit + call requests) email wtaomer@gmail.com through FormSubmit. The FIRST submission sends an
   activation email to that inbox. Click the link once, and every later submission arrives.
   Optional: swap the address in `src/assets/js/site.js` (FORM_ENDPOINT) for the random alias FormSubmit gives you.

## Deploy
Upload `dist/` to Cloudflare Pages, Netlify (both read `_headers`) or any Apache/cPanel host (reads `.htaccess`).
Cloudflare Pages: `DEPLOY_CMD="npx wrangler pages deploy dist --project-name omer-farooq" npm run release`

## Releases and rollback
- `npm run release` builds, snapshots `dist/` to `releases/<tag>.tar.gz`, commits and git-tags it.
- `npm run rollback` restores the previous release into `dist/` (and redeploys if DEPLOY_CMD is set).
- `bash scripts/rollback.sh --list` / `bash scripts/rollback.sh <tag>` for a specific one.
- Cloudflare Pages and Netlify also keep every deploy with one-click rollback in their dashboards.

## Security
Strict Content-Security-Policy (no inline scripts, only the CDNs the site uses), HSTS, no framing,
nosniff, strict referrer, locked-down permissions, HTTPS redirect, hidden dotfiles, no directory listing.
Forms: honeypot, client-side validation, length limits, 30s resend throttle. `/.well-known/security.txt` included.

## SEO
Unique title/description, canonical, Open Graph + Twitter card (`assets/img/og.jpg`), JSON-LD
(Person, ProfessionalService, WebSite, FAQPage), `sitemap.xml`, `robots.txt`, semantic headings, alt text,
fast LCP (hero poster preloaded, fonts preconnected with `display=swap`).
Submit `https://yourdomain.com/sitemap.xml` in Google Search Console after launch.

## Edit content
Everything is in `src/index.html`. `<x-img id="UNSPLASH-PHOTO-ID">` tags turn into responsive images at build.

## Deploy on GitHub Pages
1. Create an empty repo on GitHub, then from this folder:
   `git remote add origin https://github.com/<you>/<repo>.git && git branch -M main && git push -u origin main --tags`
2. Repo → Settings → Pages → Source: **GitHub Actions**. Every push to `main` now builds and deploys.
3. Custom domain: run `bash scripts/set-domain.sh https://www.yourdomain.com` (writes `CNAME` into the build), push,
   add the domain under Settings → Pages, point DNS at GitHub (CNAME `www` → `<you>.github.io`), tick **Enforce HTTPS**.
4. Rollback: Actions → "Deploy to GitHub Pages" → Run workflow → enter a release tag (`git tag` lists them).
   Or `git revert <commit> && git push`.
Note: GitHub Pages ignores `_headers`/`.htaccess`, so the CSP and referrer policy ship as meta tags instead.
It can't send HSTS, X-Frame-Options or nosniff headers. For those, put Cloudflare (free) in front of the domain.
