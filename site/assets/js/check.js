/* JN design: free website check (check.html).
   Runs Google PageSpeed Insights for the address the visitor types and turns the answer
   into four plain-language rows and one score. Nothing is stored; the address only goes to Google.
   ?url=example.fi in the page address starts a check straight away, so a check can be shared as a link. */
(function () {
'use strict';
const $ = id => document.getElementById(id);
const sec = $('ck');
if (!sec) return;
const T = JSON.parse($('ckText').textContent);
const key = sec.dataset.key, locale = sec.dataset.locale;
const reduce = document.documentElement.classList.contains('rm');
const MAIL = 'julius.nordman@jnwebdesign.com';
const form = $('ckForm'), input = $('ckUrl'), go = $('ckGo'), msg = $('ckMsg');
const out = $('ckOut'), wait = $('ckWait'), res = $('ckRes'), err = $('ckErr'), offer = $('ckOffer');
const shot = $('ckShot'), steps = [...sec.querySelectorAll('.ck-steps li')];
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let current = '', timer = 0, run = 0;

/* "yritys.fi", "www.yritys.fi/", "http://..." -> a full address, or '' if it cannot be one */
function normalise(raw) {
  let s = raw.trim().replace(/\s+/g, '');
  if (!s) return '';
  if (!/^https?:\/\//i.test(s)) s = 'https://' + s.replace(/^\/+/, '');
  try {
    const u = new URL(s);
    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z][a-z0-9-]+$/i.test(u.hostname)) return '';
    return u.href;
  } catch (e) { return ''; }
}
const pretty = u => u.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');

function show(part) {
  out.hidden = false;
  wait.hidden = part !== 'wait'; res.hidden = part !== 'res'; err.hidden = part !== 'err';
  offer.hidden = part === 'wait';
  out.dataset.state = part;
}

function startWait(url) {
  show('wait');
  shot.removeAttribute('src'); shot.classList.remove('in');
  $('ckSiteW').textContent = pretty(url);
  const t0 = Date.now();
  const tick = () => {
    const s = Math.floor((Date.now() - t0) / 1000);
    $('ckSec').textContent = s;
    steps.forEach((li, i) => {
      const next = steps[i + 1];
      li.classList.toggle('done', !!next && s >= +next.dataset.at);
      li.classList.toggle('on', s >= +li.dataset.at && !(next && s >= +next.dataset.at));
    });
  };
  tick(); clearInterval(timer); timer = setInterval(tick, 250);
  requestAnimationFrame(scrollToOut);
}

async function check(url) {
  const id = ++run;
  current = url;
  go.disabled = true; go.querySelector('span').textContent = T.checking;
  msg.textContent = ''; form.classList.remove('bad');
  startWait(url);
  const q = new URLSearchParams({ url, strategy: 'mobile', locale });
  ['performance', 'seo', 'best-practices'].forEach(c => q.append('category', c));
  if (key) q.set('key', key);
  const ctl = new AbortController(), cut = setTimeout(() => ctl.abort(), 90000);
  let data = null, kind = 'busy';
  try {
    const r = await fetch('https://www.googleapis.com/pagespeedonline/v5/runPagespeed?' + q, { signal: ctl.signal });
    data = await r.json().catch(() => null);
    if (!r.ok || !data || !data.lighthouseResult) {
      const m = (data && data.error && data.error.message) || '';
      /* 429 = Google's free quota is used up; 5xx = their side. Anything about the page itself means the site would not open. */
      kind = (r.status === 429 || r.status >= 500 || !/(document|dns|url|unable|lighthouse returned error|net::)/i.test(m)) ? 'busy' : 'site';
      data = null;
    }
  } catch (e) { data = null; kind = 'busy'; }
  clearTimeout(cut);
  if (id !== run) return;
  clearInterval(timer);
  go.disabled = false; go.querySelector('span').textContent = go.dataset.label;
  if (data) render(url, data.lighthouseResult); else fail(url, kind);
}

function fail(url, kind) {
  show('err');
  offer.hidden = true;
  $('ckErrH').textContent = kind === 'site' ? T.e_site_h : T.e_busy_h;
  $('ckErrT').textContent = fill(kind === 'site' ? T.e_site_t : T.e_busy_t, { url: pretty(url) });
  $('ckErrMail').href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(fill(T.mail_subject, { url: pretty(url) }));
  err.querySelector('h2').focus({ preventScroll: true });
  scrollToOut();
}

const icon = {
  good: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 12.5 4 4 8-9"/></svg>',
  ok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7v6M12 17h.01"/></svg>',
  bad: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 8 8 8M16 8l-8 8"/></svg>'
};
const grade = n => (n >= 85 ? 'good' : n >= 50 ? 'ok' : 'bad');

function render(url, lr) {
  const A = lr.audits || {}, C = lr.categories || {};
  const pass = id => A[id] && A[id].score === 1;
  const failed = id => A[id] && A[id].score === 0;
  const pct = c => Math.round(((C[c] && C[c].score) || 0) * 100);
  const final = lr.finalDisplayedUrl || lr.finalUrl || url;

  const speed = pct('performance');
  const lcp = A['largest-contentful-paint'] && A['largest-contentful-paint'].numericValue;
  const secs = lcp ? (lcp / 1000).toLocaleString(locale, { maximumFractionDigits: 1, minimumFractionDigits: 1 }) : '–';
  const phoneOk = A['meta-viewport'] ? pass('meta-viewport') : true;
  const seo = pct('seo');
  const missing = [['document-title', T.a_title], ['meta-description', T.a_desc], ['is-crawlable', T.a_crawl], ['http-status-code', T.a_status], ['image-alt', T.a_alt], ['link-text', T.a_links]]
    .filter(([id]) => failed(id)).map(([, t]) => t);
  const secure = /^https:/i.test(final) && !failed('is-on-https');
  const total = Math.round(speed * 0.4 + seo * 0.3 + (phoneOk ? 15 : 0) + (secure ? 15 : 0));
  const rank = { bad: 0, ok: 1, good: 2 };

  const rows = [
    { t: T.speed, d: fill(T.speed_t, { s: secs }), v: speed + '/100', g: grade(speed) },
    { t: T.phone, d: phoneOk ? T.phone_ok : T.phone_bad, v: phoneOk ? T.yes : T.no, g: phoneOk ? 'good' : 'bad' },
    { t: T.google, d: missing.length ? fill(T.google_bad, { list: missing.join(', ') }) : T.google_ok, v: seo + '/100', g: grade(seo) },
    { t: T.secure, d: secure ? T.secure_ok : T.secure_bad, v: secure ? T.yes : T.no, g: secure ? 'good' : 'bad' }
  ];
  /* the verdict is never better than the weakest row: a fast site without https still needs fixing */
  const g = rows.reduce((w, r) => (rank[r.g] < rank[w] ? r.g : w), grade(total));
  $('ckRows').innerHTML = rows.map((r, i) => `<li class="is-${r.g}" style="--i:${i}"><i class="ck-ic">${icon[r.g]}</i><div><b>${esc(r.t)}</b><p>${esc(r.d)}</p></div><span class="ck-val">${esc(r.v)}</span></li>`).join('');

  $('ckSite').textContent = pretty(final);
  $('ckVerdict').textContent = T[g];
  $('ckSum').textContent = T['sum_' + g];
  res.dataset.grade = g;
  $('ckOfferH').textContent = g === 'good' ? T.offer_good : T.offer_bad;
  const pre = fill(T.prefill, { url: pretty(final), score: total });
  $('ckMock').href = 'contact.html?' + new URLSearchParams({ site: pretty(final), msg: pre });

  const ss = A['final-screenshot'] && A['final-screenshot'].details && A['final-screenshot'].details.data;
  if (ss) { shot.onload = () => shot.classList.add('in'); shot.src = ss; }

  show('res');
  count($('ckNum'), total);
  try { history.replaceState(null, '', location.pathname + '?url=' + encodeURIComponent(pretty(url))); } catch (e) {}
  try { (window.dataLayer = window.dataLayer || []).push({ event: 'website_check', check_score: total }); } catch (e) {}
  scrollToOut();
}

function count(el, n) {
  if (reduce) { el.textContent = n; return; }
  const t0 = performance.now(), d = 1100;
  const f = now => { const p = Math.min(1, (now - t0) / d); el.textContent = Math.round(n * (1 - (1 - p) ** 4)); if (p < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
}

function scrollToOut() {
  const top = out.getBoundingClientRect().top;
  if (top > innerHeight * 0.55 || top < 0) scrollTo({ top: scrollY + top - 80, behavior: reduce ? 'auto' : 'smooth' });
}

go.dataset.label = go.querySelector('span').textContent;
form.addEventListener('submit', e => {
  e.preventDefault();
  const url = normalise(input.value);
  if (!url) { msg.textContent = T.invalid; form.classList.add('bad'); input.setAttribute('aria-invalid', 'true'); input.focus(); return; }
  input.removeAttribute('aria-invalid');
  input.value = pretty(url);
  check(url);
});
input.addEventListener('input', () => { if (form.classList.contains('bad')) { form.classList.remove('bad'); msg.textContent = ''; input.removeAttribute('aria-invalid'); } });
$('ckRetry').addEventListener('click', () => current && check(current));
$('ckAgain').addEventListener('click', () => {
  out.hidden = true; input.value = ''; run++;
  try { history.replaceState(null, '', location.pathname); } catch (e) {}
  scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); input.focus({ preventScroll: true });
});
$('ckCopy').addEventListener('click', async e => {
  const b = e.currentTarget, was = b.textContent;
  try { await navigator.clipboard.writeText(location.href); b.textContent = b.dataset.done; setTimeout(() => { b.textContent = was; }, 2200); } catch (x) {}
});

const pre = new URLSearchParams(location.search).get('url');
if (pre) { const u = normalise(pre); if (u) { input.value = pretty(u); check(u); } }
})();
