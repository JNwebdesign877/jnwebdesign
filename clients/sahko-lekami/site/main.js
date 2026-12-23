{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)');

/* Hero: three switches. Scrolling flips them in turn, a click goes straight to one. */
const hero = $('.hero'), shots = $$('.shot'), words = $$('h1 button');
let on = -1;
const flip = n => {
  if (n === on) return;
  on = n;
  shots.forEach((s, i) => { s.classList.toggle('on', i === n); s.classList.toggle('lit', i === n); });
  words.forEach((w, i) => w.setAttribute('aria-pressed', i === n));
};
const track = () => {
  if (calm.matches) return;
  const run = hero.offsetHeight - $('.stage').offsetHeight, y = Math.max(0, scrollY - hero.offsetTop + $('.top').offsetHeight);
  if (y <= run + 200) flip(Math.min(2, Math.floor(y / run * 3)));
};
words.forEach((w, i) => w.addEventListener('click', () => {
  $('#t' + i).checked = true;
  if (calm.matches) return flip(i);
  const run = hero.offsetHeight - $('.stage').offsetHeight;
  scrollTo({ top: i ? run * (i + .5) / 3 : 0, behavior: 'smooth' });
}));
flip(0); track();
addEventListener('scroll', track, { passive: true });
shots.forEach(s => { $('img', s).loading = 'eager'; });

/* Services: the row in the middle of the screen lights its photo. */
const rows = $$('.services li'), pane = $$('.pane img');
let cur = 0;
const show = n => {
  if (n === cur) return;
  pane.forEach((p, i) => { p.classList.toggle('was', i === cur); p.classList.toggle('on', i === n); });
  cur = n;
};
const rowIO = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && show(rows.indexOf(e.target))), { rootMargin: '-45% 0px -45% 0px' });
rows.forEach(r => rowIO.observe(r));
rows.forEach((r, i) => r.addEventListener('pointerenter', e => e.pointerType === 'mouse' && show(i)));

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
