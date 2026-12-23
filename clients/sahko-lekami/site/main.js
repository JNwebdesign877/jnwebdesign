{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)');

/* Hero: three switches, each lights its own photo when clicked. */
const shots = $$('.shot'), words = $$('.switches button');
let on = -1;
const flip = n => {
  if (n === on) return;
  on = n;
  shots.forEach((s, i) => { s.classList.toggle('on', i === n); s.classList.toggle('lit', i === n); });
  words.forEach((w, i) => w.setAttribute('aria-pressed', i === n));
};
words.forEach((w, i) => w.addEventListener('click', () => { flip(i); $('#t' + i).checked = true; }));
flip(0);
shots.forEach(s => { $('img', s).loading = 'eager'; });

/* Services: the section is held in place and each photo wipes in exactly as far as you have scrolled. */
const track = $('.track'), rows = $$('.services li'), pane = $$('.pane img'), pinned = matchMedia('(min-width:901px) and (min-height:560px)');
const span = () => track.offsetHeight - $('.cols').offsetHeight;
const scrub = () => {
  if (!pinned.matches) return;
  const head = $('.top').offsetHeight, last = rows.length - 1;
  const p = Math.min(1, Math.max(0, (head - track.getBoundingClientRect().top) / span())) * last;
  const at = Math.min(last - 1, Math.floor(p));
  const w = Math.min(1, Math.max(0, (p - at - .25) / .5)); /* photo rests, wipes, rests */
  pane.forEach((img, i) => {
    img.style.clipPath = i <= at ? 'none' : i === at + 1 ? `inset(${100 - w * 100}% 0 0 0)` : 'inset(100% 0 0 0)';
    img.style.transform = i === at ? `translateY(${-w * 8}%)` : '';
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

/* Work wall: each photo switches on once, as it arrives. */
if (!calm.matches) {
  const lampIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.remove('dark'); lampIO.unobserve(e.target); }
  }), { rootMargin: '0px 0px -28% 0px' });
  $$('.wall figure').forEach(f => { if (f.getBoundingClientRect().top > innerHeight) { f.classList.add('dark'); lampIO.observe(f); } });
}
const lineIO = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('drawn')), { threshold: .15 });
lineIO.observe($('.mono'));

/* Forms */
const form = $('#lomake'), note = $('.note', form), msg = $('#viesti');
const go = el => { $('#yhteys').scrollIntoView(); setTimeout(() => el.focus({ preventScroll: true }), calm.matches ? 0 : 900); };
$('.quick').addEventListener('submit', e => {
  e.preventDefault();
  const q = $('#q').value.trim();
  if (q && !msg.value.includes(q)) msg.value = (msg.value ? msg.value + '\n' : '') + q;
  go($('#nimi'));
});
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
