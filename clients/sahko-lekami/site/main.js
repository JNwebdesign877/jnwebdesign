{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)');

/* Phone menu */
const top = $('.top'), menu = $('.menu');
const open = yes => { top.classList.toggle('open', yes); menu.setAttribute('aria-expanded', yes); };
menu.addEventListener('click', () => open(!top.classList.contains('open')));
addEventListener('keydown', e => { if (e.key === 'Escape' && top.classList.contains('open')) { open(false); menu.focus(); } });
document.addEventListener('click', e => { if (!top.contains(e.target)) open(false); });
addEventListener('pageshow', () => open(false));

/* A short note carried from the front page to the contact form. */
const keep = {
  set(k, v) { try { sessionStorage.setItem(k, v); } catch {} },
  take(k) { try { const v = sessionStorage.getItem(k); sessionStorage.removeItem(k); return v; } catch { return null; } }
};

/* Hero: three switches. A click slides the next photo in behind a strip of light, in one move. */
const shots = $$('.shot'), words = $$('.switches button');
let on = 0, moving = [];
const flip = n => {
  if (n === on) return;
  moving.forEach(a => a.cancel());
  const old = shots[on], next = shots[n], dir = n > on ? 1 : -1;
  shots.forEach(s => s.classList.remove('on', 'old', 'wake'));
  next.classList.add('on');
  words.forEach((w, i) => w.setAttribute('aria-pressed', i === n));
  on = n;
  if (calm.matches) return;
  old.classList.add('old');
  const t = { duration: 950, easing: 'cubic-bezier(.65,0,.15,1)' };
  const move = (el, from, to) => el.animate([{ transform: `translateX(${from}%)` }, { transform: `translateX(${to}%)` }], t);
  const strip = $('.strip', next);
  strip.style.cssText = dir > 0 ? 'left:0' : 'right:0';
  moving = [
    move(next, 100 * dir, 0),
    move($('picture', next), -65 * dir, 0),
    move(old, 0, -35 * dir),
    strip.animate([{ opacity: 1 }, { opacity: 1, offset: .75 }, { opacity: 0 }], t)
  ];
  moving[0].onfinish = () => old.classList.remove('old');
};
words.forEach((w, i) => w.addEventListener('click', () => { flip(i); keep.set('tyyppi', i); }));
if (shots[0]) shots[0].classList.add('wake');
shots.forEach(s => { $('img', s).loading = 'eager'; });

/* Services: the section is held in place and each photo slides in exactly as far as you have scrolled. */
const track = $('.track'), rows = $$('.services li'), pane = $$('.pane img'), pinned = matchMedia('(min-width:901px) and (min-height:560px)');
const span = () => track.offsetHeight - $('.cols').offsetHeight;
const scrub = () => {
  if (!track || !pinned.matches) return;
  const head = $('.top').offsetHeight, last = rows.length - 1;
  const p = Math.min(1, Math.max(0, (head - track.getBoundingClientRect().top) / span())) * last;
  const at = Math.min(last - 1, Math.floor(p));
  const w = Math.min(1, Math.max(0, (p - at - .25) / .5)); /* photo rests, slides, rests */
  pane.forEach((img, i) => {
    img.style.transform = `translateY(${i < at ? -100 : i === at ? -w * 35 : i === at + 1 ? 100 - w * 100 : 100}%)`;
  });
  const now = at + (w >= .5 ? 1 : 0);
  rows.forEach((r, i) => r.classList.toggle('on', i === now));
};
let due = 0;
const queue = () => { due ||= requestAnimationFrame(() => { due = 0; scrub(); }); };
addEventListener('scroll', queue, { passive: true });
addEventListener('resize', queue);
scrub();
rows.forEach((r, i) => $('button', r).addEventListener('click', () => {
  if (pinned.matches) scrollTo({ top: scrollY + track.getBoundingClientRect().top - $('.top').offsetHeight + span() * i / (rows.length - 1) });
}));

/* Photos glide in with the scroll. Each one eases towards its place, and waits until it has loaded. */
const glides = $$('.wall figure, .about figure, .vans, .doors a, .services li').map(box => {
  const img = $('img', box), wall = box.matches('.wall figure');
  return { box, img, parts: wall ? [...box.children] : [img], wall, full: box.matches('.about figure, .vans, .doors a'), now: 0, ready: false };
});
const soon = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  soon.unobserve(e.target);
  e.target.querySelectorAll('img').forEach(i => { i.loading = 'eager'; });
  const g = glides.find(x => x.box === e.target);
  if (g) g.img.decode().catch(() => {}).then(() => { g.ready = true; glide(); });
}), { rootMargin: '150% 0px' });
glides.forEach(g => soon.observe(g.box));
if (track) soon.observe($('.pane'));
let gliding = 0, last = 0;
const step = t => {
  const dt = Math.min(50, t - last || 16), vh = innerHeight, vw = innerWidth;
  last = t;
  let busy = false;
  const spots = glides.map(g => g.box.getBoundingClientRect()); /* read everything first, then write */
  glides.forEach((g, i) => {
    const r = spots[i];
    if (!r.height || (g.box.matches('li') && pinned.matches)) { g.parts.forEach(p => { p.style.transform = p.style.opacity = ''; }); return; }
    const goal = g.ready ? Math.min(1, Math.max(0, (vh * 1.02 - r.top) / (vh * .5))) : 0;
    g.now += (goal - g.now) * (1 - Math.exp(-dt / 170));
    if (Math.abs(goal - g.now) < .001) g.now = goal; else busy = true;
    const k = (1 - g.now) ** 2, mid = (r.left + r.width / 2) / vw;
    const side = !g.wall ? (g.box.matches('li') && rows.indexOf(g.box) % 2 ? 1 : -1) : mid > .55 ? 1 : mid < .45 ? -1 : r.width > vw * .7 ? (i % 2 ? 1 : -1) : 0;
    const x = g.full ? -r.width * k : side * vw * .42 * k, y = g.full ? 0 : vh * .1 * k;
    g.parts.forEach(p => {
      p.style.transform = k && !calm.matches ? `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)` : '';
      p.style.opacity = g.full && !calm.matches ? '' : Math.min(1, g.now * 1.8).toFixed(3);
    });
  });
  gliding = busy ? requestAnimationFrame(step) : 0;
};
const glide = () => { if (!gliding) { last = 0; gliding = requestAnimationFrame(step); } };
addEventListener('scroll', glide, { passive: true });
addEventListener('resize', glide);
glide();
const lineIO = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('drawn')), { threshold: .15 });
$$('.mono, .map').forEach(m => lineIO.observe(m));

/* Front page question: remember it and open the contact page. */
const quick = $('.quick');
if (quick) quick.addEventListener('submit', e => {
  e.preventDefault();
  keep.set('viesti', $('#q').value.trim());
  location.href = 'yhteys.html';
});

/* Contact form */
const form = $('#lomake');
if (form) {
const note = $('.note', form), said = keep.take('viesti'), type = keep.take('tyyppi');
if (said) $('#viesti').value = said;
if (type && $('#t' + type)) $('#t' + type).checked = true;
const need = { nimi: 'Kirjoita nimesi.', yht: 'Kirjoita puhelinnumero tai sähköposti, jotta voimme vastata.', viesti: 'Kerro lyhyesti, mitä tarvitset.' };
const check = id => {
  const el = $('#' + id), bad = !el.value.trim(), em = el.nextElementSibling;
  em.id = id + '-e'; em.textContent = bad ? need[id] : '';
  el.setAttribute('aria-invalid', bad); el.setAttribute('aria-describedby', em.id);
  return !bad;
};
Object.keys(need).forEach(id => $('#' + id).addEventListener('input', () => $('#' + id).getAttribute('aria-invalid') === 'true' && check(id)));
form.addEventListener('submit', async e => {
  e.preventDefault();
  note.textContent = '';
  const bad = Object.keys(need).filter(id => !check(id));
  if (bad.length) return $('#' + bad[0]).focus();
  if (form.botcheck.value) return;
  const { endpoint, key, mail } = form.dataset;
  if (!endpoint) { note.textContent = `Tämä on esikatselu, joten viestiä ei vielä lähetetty. Valmiilla sivulla se menee osoitteeseen ${mail}.`; return; }
  const btn = $('button', form); btn.disabled = true; btn.textContent = 'Lähetetään…';
  try {
    const d = Object.fromEntries(new FormData(form)); delete d.botcheck;
    const c = d.yhteystieto.trim();
    const r = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: key, subject: `Yhteydenotto verkkosivuilta: ${d.tyyppi}`, from_name: d.nimi, ...(/^\S+@\S+\.\S+$/.test(c) && { replyto: c }), ...d }) });
    if (!r.ok) throw 0;
    form.reset(); note.textContent = 'Kiitos! Viestisi on perillä ja palaamme sinulle.';
  } catch { note.textContent = `Lähetys ei onnistunut. Yritä uudelleen tai kirjoita osoitteeseen ${mail}.`; }
  btn.disabled = false; btn.textContent = 'Lähetä viesti';
});
}
}
