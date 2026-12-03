/* Omer Farooq — site interactions. Vanilla JS, no dependencies. */
(() => {
  'use strict';
  // ---- CONFIG ---------------------------------------------------------------
  // Form alerts go to this inbox through FormSubmit (first submission sends a one-time activation email).
  // After activating, you can swap the email for the random alias FormSubmit gives you to hide the address.
  const FORM_ENDPOINT = 'https://formsubmit.co/ajax/wtaomer@gmail.com';
  // ---------------------------------------------------------------------------

  const d = document, root = d.documentElement, $ = (s, c = d) => c.querySelector(s), $$ = (s, c = d) => [...c.querySelectorAll(s)];
  root.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const small = () => innerWidth < 700;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  // ---- images: fade in, graceful failure ----
  for (const img of $$('img.fade')) {
    const done = () => img.classList.add('ld');
    if (img.complete && img.naturalWidth) done(); else {
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', () => { img.style.visibility = 'hidden'; }, { once: true });
    }
  }

  // ---- videos: right size, lazy, pause offscreen ----
  const saveData = navigator.connection && navigator.connection.saveData;
  const setSrc = v => { if (v.src || saveData) return; v.src = small() ? v.dataset.srcSm : v.dataset.srcLg; if (!reduce) v.play().catch(() => {}); };
  const hv = $('.hero-vid');
  if (hv && !reduce) addEventListener('load', () => setSrc(hv), { once: true });
  const vio = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) { setSrc(v); if (v.src && !reduce) v.play().catch(() => {}); } else if (!v.paused) v.pause();
  }), { rootMargin: '200px 0px' });
  $$('video').forEach(v => vio.observe(v));

  // ---- scroll reveal ----
  const rio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px', threshold: .08 });
  $$('.reveal').forEach((el, i) => { const sib = el.parentElement ? [...el.parentElement.children].filter(c => c.classList.contains('reveal')) : []; el.style.setProperty('--d', (Math.max(0, sib.indexOf(el)) % 6) * 0.08 + 's'); rio.observe(el); });

  // ---- nav, menu, progress, mobile CTA ----
  const nav = $('.nav'), bar = $('.progress span'), mcta = $('.mcta'), burger = $('.burger'), mnav = $('#mnav');
  burger.addEventListener('click', () => { const o = burger.getAttribute('aria-expanded') !== 'true'; burger.setAttribute('aria-expanded', o); mnav.classList.toggle('open', o); });
  $$('#mnav a').forEach(a => a.addEventListener('click', () => { burger.setAttribute('aria-expanded', 'false'); mnav.classList.remove('open'); }));

  // ---- story steps ----
  const steps = $$('.step'), smImgs = $$('.sm-img'), mval = $('.mval'), mbar = $('.mbar'), mlab = $('.meter span');
  const meter = [['Signal captured', 60, '#e5484d'], ['Budget reaching buyers', 42, '#e0a100'], ['Signal captured', 96, '#12a150']];
  const setStep = i => {
    steps.forEach((s, k) => s.classList.toggle('on', k === i));
    smImgs.forEach((m, k) => m.classList.toggle('on', k === i));
    const [l, v, c] = meter[i]; mlab.textContent = l; mbar.style.width = v + '%'; mbar.style.background = c;
    countTo(mval, v, '%');
  };
  const sio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setStep(+e.target.dataset.step); }), { rootMargin: '-45% 0px -45% 0px' });
  steps.forEach(s => sio.observe(s));
  if (steps.length) steps[0].classList.add('on');

  function countTo(el, to, suf) {
    if (!el) return; const from = parseFloat(el.textContent) || 0, t0 = performance.now(), dur = reduce ? 0 : 700;
    const tick = t => { const p = dur ? clamp((t - t0) / dur) : 1; el.textContent = Math.round(lerp(from, to, 1 - Math.pow(1 - p, 3))) + suf; if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }

  // ---- scroll-driven effects (one rAF loop) ----
  const heroStage = $('[data-zoom-hero]'), heroFrame = $('.hero-frame'), zoom = $('[data-zoom]'), zpin = $('.zoom-pin');
  const pars = $$('[data-par], [data-parallax]'), vband = $('.vband'), vbv = $('.vband video');
  let ticking = false;
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  function update() {
    ticking = false;
    const y = scrollY, H = innerHeight, docH = root.scrollHeight - H;
    bar.style.transform = `scaleX(${docH > 0 ? y / docH : 0})`;
    nav.classList.toggle('solid', y > 20);
    if (mcta) mcta.classList.toggle('show', y > H * .9 && y < docH - 300);
    if (reduce) return;
    if (heroStage && !small()) {
      const r = heroStage.getBoundingClientRect(), p = clamp((H - r.top) / (H * 1.1) - .35, 0, 1);
      heroFrame.style.setProperty('--hw', lerp(88, 100, p) + '%');
      heroFrame.style.setProperty('--hr', lerp(32, 0, p) + 'px');
      heroFrame.style.setProperty('--hs', lerp(1.12, 1, p));
    }
    if (zoom) {
      const r = zoom.getBoundingClientRect(), p = clamp(-r.top / (r.height - H));
      const e = 1 - Math.pow(1 - clamp(p / .7), 3);
      zpin.style.setProperty('--zw', lerp(46, 100, e) + '%');
      zpin.style.setProperty('--zh', lerp(52, 100, e) + '%');
      zpin.style.setProperty('--zr', lerp(28, 0, e) + 'px');
      zpin.style.setProperty('--zs', lerp(1.25, 1, e));
      zpin.style.setProperty('--zo', clamp((p - .45) / .3));
    }
    for (const el of pars) {
      const r = el.getBoundingClientRect(); if (r.bottom < -200 || r.top > H + 200) continue;
      const s = parseFloat(el.dataset.par || el.dataset.parallax) || .1, off = (r.top + r.height / 2 - H / 2) * -s;
      el.style.transform = `translate3d(0,${off.toFixed(1)}px,0)`;
    }
    if (vband && vbv) { const r = vband.getBoundingClientRect(); if (r.bottom > 0 && r.top < H) vbv.style.setProperty('--py', ((r.top) * -.12).toFixed(1) + 'px'); }
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  update();

  // ---- pointer: magnetic buttons, tilt cards, glow ----
  if (finePointer && !reduce) {
    const glow = $('.glow');
    addEventListener('pointermove', e => { d.body.classList.add('mouse'); glow.style.transform = `translate(${e.clientX - 210}px,${e.clientY - 210}px)`; }, { passive: true });
    d.addEventListener('pointerleave', () => d.body.classList.remove('mouse'));
    for (const b of $$('.magnet')) {
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.setProperty('--mx', ((e.clientX - r.left - r.width / 2) * .25) + 'px'); b.style.setProperty('--my', ((e.clientY - r.top - r.height / 2) * .35) + 'px'); });
      b.addEventListener('pointerleave', () => { b.style.setProperty('--mx', '0px'); b.style.setProperty('--my', '0px'); });
    }
    for (const c of $$('.tilt')) {
      c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, yy = (e.clientY - r.top) / r.height - .5; c.style.transform = `perspective(900px) rotateX(${(-yy * 6).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg) translateY(-4px)`; });
      c.addEventListener('pointerleave', () => { c.style.transform = ''; });
    }
  }

  // ---- playbook tabs (keyboard accessible) ----
  const tabs = $$('[role=tab]');
  const pick = t => {
    tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; const p = $('#' + x.getAttribute('aria-controls')); p.hidden = !on; p.classList.toggle('on', on); });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(t));
    t.addEventListener('keydown', e => { const k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (k) { const n = tabs[(i + k + tabs.length) % tabs.length]; pick(n); n.focus(); } });
  });

  // ---- calculator ----
  const fmt = n => '$' + Math.round(n).toLocaleString('en-US');
  const sp = $('#spend'), ro = $('#roas'), li = $('#lift');
  const calc = () => {
    const s = +sp.value, r = +ro.value, l = +li.value / 100, extra = s * r * l;
    $('#o-spend').textContent = fmt(s); $('#o-roas').textContent = r.toFixed(1) + '×'; $('#o-lift').textContent = Math.round(l * 100) + '%';
    $('#r-month').textContent = fmt(extra); $('#r-year').textContent = fmt(extra * 12);
    for (const i of [sp, ro, li]) i.style.setProperty('--p', ((i.value - i.min) / (i.max - i.min) * 100) + '%');
  };
  [sp, ro, li].forEach(i => i.addEventListener('input', calc)); calc();

  // ---- forms ----
  const valid = f => {
    let ok = true;
    for (const el of $$('input[required], select[required]', f)) {
      let good = el.value.trim() !== '';
      if (good && el.type === 'email') good = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value.trim());
      if (good && el.type === 'url') { try { const u = new URL(el.value.trim().match(/^https?:\/\//) ? el.value.trim() : 'https://' + el.value.trim()); good = /\./.test(u.hostname); } catch { good = false; } }
      el.setAttribute('aria-invalid', !good); if (!good && ok) el.focus(); ok = ok && good;
    }
    return ok;
  };
  const lastSend = {};
  async function send(f, subject, extra = {}) {
    const note = $('.note', f), btn = $('button[type=submit]', f);
    note.className = 'note';
    if ($('input[name=_honey]', f).value) return; // bot
    if (!valid(f)) { note.textContent = 'Please check the highlighted fields.'; note.classList.add('err'); return; }
    if (Date.now() - (lastSend[f.id] || 0) < 30000) { note.textContent = 'Already sent. Give it a few seconds.'; return; }
    const data = Object.fromEntries([...new FormData(f)].filter(([k]) => k !== '_honey').map(([k, v]) => [k, String(v).slice(0, 300)]));
    Object.assign(data, extra, { _subject: subject, _template: 'table', _captcha: 'false', page: location.href.split('#')[0] });
    btn.disabled = true; note.textContent = 'Sending…';
    try {
      const res = await fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
      if (!res.ok) throw new Error(res.status);
      lastSend[f.id] = Date.now(); f.reset(); note.textContent = f.id === 'audit-form' ? "Got it. Your audit video lands in your inbox within 3 business days." : "Request received. I'll confirm the time by email shortly.";
      note.classList.add('ok');
      if (window.dataLayer) dataLayer.push({ event: f.id === 'audit-form' ? 'generate_lead' : 'book_request' });
    } catch {
      note.innerHTML = 'Could not send right now. Email me at <a href="mailto:wtaomer@gmail.com">wtaomer@gmail.com</a>.'; note.classList.add('err');
    } finally { btn.disabled = false; }
  }
  $('#audit-form').addEventListener('submit', e => { e.preventDefault(); send(e.target, 'New audit request — omer farooq site'); });

  // ---- booking qualifier -> Google Calendar ----
  const book = $('#book'), qs = $$('.q'), dots = $$('.qsteps li'), answers = [];
  const bookingUrl = (book.dataset.bookingUrl || '').trim();
  const tz = $('#tz'); try { tz.value = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch {}
  const dt = $('#req-form input[type=date]'); if (dt) { const t = new Date(); t.setDate(t.getDate() + 1); dt.min = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; }
  qs.forEach((q, i) => $$('button', q).forEach(b => b.addEventListener('click', () => {
    answers[i] = b.dataset.v; q.classList.remove('on');
    if (qs[i + 1]) { qs[i + 1].classList.add('on'); dots[i + 1].classList.add('on'); $('button', qs[i + 1]).focus({ preventScroll: true }); }
    else showCal();
  })));
  function showCal() {
    $('#qual').hidden = true; $('#cal').hidden = false;
    if (/^https:\/\/calendar\.google\.com\/calendar\/appointments\//.test(bookingUrl)) {
      const f = d.createElement('iframe');
      f.src = bookingUrl + (bookingUrl.includes('?') ? '&' : '?') + 'gv=true';
      f.title = 'Book a call with Omer Farooq'; f.loading = 'lazy';
      $('#cal-embed').appendChild(f);
      if (window.dataLayer) dataLayer.push({ event: 'booking_calendar_open', ad_spend: answers[0], platform: answers[1], goal: answers[2] });
    } else {
      $('#req-form').hidden = false;
    }
  }
  $('#req-form').addEventListener('submit', e => { e.preventDefault(); send(e.target, 'New call request — omer farooq site', { ad_spend: answers[0] || '', platform: answers[1] || '', goal: answers[2] || '' }); });
})();
