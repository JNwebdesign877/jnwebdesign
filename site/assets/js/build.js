/* JN design: "Build your site in 30 seconds" (build.html).
   Pick a business, make it yours, tick pages and languages. A small version of the site is drawn
   live on the laptop screen from the real demo photos, the price adds up, and "Get this site" sends
   the whole build to Julius by email through Web3Forms (the same service as the contact form). */
(function () {
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const sec = $('#bd'); if (!sec) return;
const T = JSON.parse($('#bdText').textContent), base = sec.dataset.base, pageLang = sec.dataset.lang;
const reduce = document.documentElement.classList.contains('rm');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const img = p => base + 'demos/' + p;
const LOC = { en: 'en-IE', fi: 'fi-FI', sv: 'sv-FI' };

/* ---------- words used inside the small site, in its three languages ---------- */
const L = {
  en: { home: 'Home', menu: 'Menu', order: 'Order ahead', gallery: 'Gallery', findus: 'Find us', booking: 'Booking', prices: 'Price list', team: 'Team', quote: 'Quote request', projects: 'Projects', services: 'Services', reviews: 'Reviews', calls: 'Book a call', tables: 'Table booking', events: 'Events',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], wk: 'Mon–Fri', sat: 'Sat', from: 'from', mo: '/mo', name: 'Name', email: 'Email', job: 'Tell us about the job', send: 'Send', open: 'Open today', made: 'Website by JN design' },
  fi: { home: 'Etusivu', menu: 'Ruokalista', order: 'Tilaa etukäteen', gallery: 'Galleria', findus: 'Löydä meidät', booking: 'Ajanvaraus', prices: 'Hinnasto', team: 'Tiimi', quote: 'Tarjouspyyntö', projects: 'Referenssit', services: 'Palvelut', reviews: 'Arvostelut', calls: 'Varaa puhelu', tables: 'Pöytävaraus', events: 'Tapahtumat',
    days: ['ma', 'ti', 'ke', 'to', 'pe'], wk: 'ma–pe', sat: 'la', from: 'alk.', mo: '/kk', name: 'Nimi', email: 'Sähköposti', job: 'Kerro työstä', send: 'Lähetä', open: 'Avoinna tänään', made: 'Sivut: JN design' },
  sv: { home: 'Hem', menu: 'Meny', order: 'Beställ i förväg', gallery: 'Galleri', findus: 'Hitta hit', booking: 'Tidsbokning', prices: 'Prislista', team: 'Teamet', quote: 'Offertförfrågan', projects: 'Projekt', services: 'Tjänster', reviews: 'Omdömen', calls: 'Boka ett samtal', tables: 'Bordsbokning', events: 'Evenemang',
    days: ['mån', 'tis', 'ons', 'tor', 'fre'], wk: 'mån–fre', sat: 'lör', from: 'från', mo: '/mån', name: 'Namn', email: 'E-post', job: 'Berätta om jobbet', send: 'Skicka', open: 'Öppet i dag', made: 'Webbplats: JN design' }
};
const KIND = { menu: 'list', prices: 'list', services: 'list', events: 'events', order: 'slots', booking: 'slots', calls: 'slots', tables: 'slots', gallery: 'gallery', projects: 'projects', team: 'team', quote: 'form', findus: 'map', reviews: 'reviews' };
const t3 = (en, fi, sv) => ({ en, fi, sv });

/* ---------- the five businesses, built from the live demos ---------- */
const B = {
  cafe: { demo: 'Paahto', c: '#c23b2a', m: 'playful', hero: 'paahto/assets/img/hero-1200.jpg', gal: ['paahto/assets/img/latte-900.jpg', 'paahto/assets/img/croissant-900.jpg', 'paahto/assets/img/pour-900.jpg'],
    addr: 'Fleminginkatu 12, Helsinki', hrs: '7–18', pages: ['menu', 'order', 'gallery', 'findus'], on: ['menu', 'order'],
    type: t3('Specialty café', 'Erikoiskahvila', 'Specialkafé'), tag: t3('Coffee roasted down the street and pastries baked every morning.', 'Kahvi paahdetaan kadun päässä ja leivonnaiset leivotaan joka aamu.', 'Kaffe rostat längre ner på gatan och bakverk bakade varje morgon.'), cta: t3('Order ahead', 'Tilaa etukäteen', 'Beställ i förväg'),
    list: { menu: [[t3('Filter coffee', 'Suodatinkahvi', 'Bryggkaffe'), 3.8], [t3('Oat latte', 'Kauralatte', 'Havrelatte'), 5.2], [t3('Cardamom bun', 'Korvapuusti', 'Kardemummabulle'), 4.5], [t3('Sourdough sandwich', 'Hapanjuurileipä', 'Surdegsmacka'), 9.9]] },
    btn: { order: t3('Order for pickup', 'Tilaa noudettavaksi', 'Beställ för avhämtning') } },
  salon: { demo: 'Kiehkura', c: '#7a3e6e', m: 'calm', hero: 'kiehkura/assets/img/honey-1100.jpg', gal: ['kiehkura/assets/img/ash-600.jpg', 'kiehkura/assets/img/ombre-600.jpg', 'kiehkura/assets/img/brush-600.jpg'],
    addr: 'Punavuorenkatu 8, Helsinki', hrs: '9–19', pages: ['booking', 'prices', 'team', 'gallery'], on: ['booking', 'prices'],
    type: t3('Hair & colour salon', 'Kampaamo', 'Frisörsalong'), tag: t3('Colour and cuts, with time for you.', 'Värit ja leikkaukset, aikaa juuri sinulle.', 'Färg och klippning, med tid för dig.'), cta: t3('Book now', 'Varaa aika', 'Boka tid'),
    list: { prices: [[t3('Haircut', 'Hiustenleikkaus', 'Klippning'), 59], [t3('Colour', 'Väri', 'Färgning'), 120, 1], [t3('Balayage', 'Balayage', 'Balayage'), 190, 1], [t3('Blow-dry', 'Föönaus', 'Föning'), 45]] },
    team: [['Aino', t3('Colourist', 'Värikampaaja', 'Färgspecialist')], ['Veera', t3('Stylist', 'Kampaaja', 'Frisör')], ['Mikael', t3('Barber', 'Parturi', 'Barberare')]],
    btn: { booking: t3('Book this time', 'Varaa tämä aika', 'Boka den här tiden') } },
  reno: { demo: 'Vesala', c: '#1f6f78', m: 'bold', hero: 'vesala/assets/img/hero-1600.jpg', gal: ['vesala/assets/img/tapiola-900.jpg', 'vesala/assets/img/kallio-900.jpg', 'vesala/assets/img/tikkurila-900.jpg'],
    addr: 'Espoo · Helsinki · Vantaa', hrs: '7–17', pages: ['quote', 'projects', 'services', 'reviews'], on: ['quote', 'projects'],
    type: t3('Bathroom renovation', 'Kylpyhuoneremontit', 'Badrumsrenovering'), tag: t3('Bathrooms renovated on schedule, at a fixed price.', 'Kylpyhuoneremontit aikataulussa ja kiinteällä hinnalla.', 'Badrum renoverade enligt tidtabell, till fast pris.'), cta: t3('Get a quote', 'Pyydä tarjous', 'Begär offert'),
    list: { services: [[t3('Bathroom renovation', 'Kylpyhuoneremontti', 'Badrumsrenovering'), 9800, 1], [t3('Tiling', 'Laatoitus', 'Kakling'), 65, 1], [t3('Waterproofing', 'Vedeneristys', 'Tätskikt'), 890, 1]] },
    proj: ['Tapiola', 'Kallio', 'Tikkurila'] },
  acc: { demo: 'Tase', c: '#2f6b4f', m: 'calm', hero: 'tase/assets/img/team-900.jpg', gal: ['tase/assets/img/meeting-900.jpg', 'tase/assets/img/street-900.jpg', 'tase/assets/img/invoice-900.jpg'],
    addr: 'Aleksanterinkatu 15, Helsinki', hrs: '8–16', pages: ['services', 'calls', 'team', 'reviews'], on: ['services', 'calls'],
    type: t3('Accounting firm', 'Tilitoimisto', 'Bokföringsbyrå'), tag: t3('Bookkeeping that keeps you calm at tax time.', 'Kirjanpitoa, jonka ansiosta verokausi on rauhallinen.', 'Bokföring som håller dig lugn när skatten ska in.'), cta: t3('Book a call', 'Varaa puhelu', 'Boka ett samtal'),
    list: { services: [[t3('Bookkeeping', 'Kirjanpito', 'Bokföring'), 149, 2], [t3('Payroll', 'Palkanlaskenta', 'Löneräkning'), 12, 2], [t3('Tax return', 'Veroilmoitus', 'Skattedeklaration'), 290, 1]] },
    team: [['Liisa', t3('Founder, CPA', 'Perustaja, KLT', 'Grundare, revisor')], ['Juho', t3('Accountant', 'Kirjanpitäjä', 'Bokförare')], ['Sara', t3('Payroll', 'Palkanlaskija', 'Löner')]],
    btn: { calls: t3('Book a call', 'Varaa puhelu', 'Boka samtal') } },
  rest: { demo: 'Holvi', c: '#c8902e', m: 'bold', hero: 'holvi/assets/img/fire-900.jpg', gal: ['holvi/assets/img/table-900.jpg', 'holvi/assets/img/fish-900.jpg', 'holvi/assets/img/sauce-900.jpg'],
    addr: 'Katajanokka, Helsinki', hrs: '17–23', pages: ['menu', 'tables', 'gallery', 'events'], on: ['menu', 'tables'],
    type: t3('Restaurant', 'Ravintola', 'Restaurang'), tag: t3('Nordic food cooked over open fire.', 'Pohjoismaista ruokaa avotulella.', 'Nordisk mat lagad över öppen eld.'), cta: t3('Book a table', 'Varaa pöytä', 'Boka bord'),
    list: { menu: [[t3('Fire-roasted beetroot', 'Hiillostettu punajuuri', 'Eldrostad rödbeta'), 14], [t3('Arctic char', 'Nieriä', 'Röding'), 32], [t3('Lamb from Åland', 'Ahvenanmaan karitsa', 'Åländskt lamm'), 36], [t3('Sea buckthorn tart', 'Tyrnitorttu', 'Havtornspaj'), 12]] },
    ev: [['09.01', t3('Wine dinner', 'Viini-illallinen', 'Vinmiddag')], ['17.01', t3("Chef's table", 'Kokin pöytä', 'Kockens bord')], ['25.01', t3('Sunday brunch', 'Sunnuntaibrunssi', 'Söndagsbrunch')]],
    btn: { tables: t3('Book a table', 'Varaa pöytä', 'Boka bord') } }
};
const REV = [[t3('Done on time and spotless. We would hire them again.', 'Valmista ajallaan ja siistiä. Palkkaisimme uudelleen.', 'Klart i tid och skinande rent. Vi anlitar dem gärna igen.'), 'Anna K.'], [t3('Clear prices and no surprises.', 'Selkeät hinnat, ei yllätyksiä.', 'Tydliga priser och inga överraskningar.'), 'Pekka L.'], [t3('Friendly, fast and they actually pick up the phone.', 'Ystävällisiä, nopeita ja vastaavat puhelimeen.', 'Vänliga, snabba och de svarar faktiskt i telefon.'), 'Maria S.']];

/* ---------- state ---------- */
const S = { b: null, name: '', c: '#2f55e0', m: 'calm', pages: [], langs: [pageLang], view: pageLang };
const nameOf = () => S.name.trim() || B[S.b].demo;
const money = (v, lang, kind) => {
  const s = new Intl.NumberFormat(LOC[lang], { style: 'currency', currency: 'EUR', minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(v);
  return (kind ? L[lang].from + ' ' : '') + s + (kind === 2 ? L[lang].mo : '');
};
/* text on the accent colour: white on dark colours, ink on light ones */
const inkOn = hex => { const n = parseInt(hex.slice(1), 16), ch = [n >> 16, n >> 8 & 255, n & 255].map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * ch[0] + .7152 * ch[1] + .0722 * ch[2] > .3 ? '#15171c' : '#ffffff'; };
const ICON = { star: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>', pin: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5Z"/></svg>', arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>' };

/* ---------- draw the small site ---------- */
const section = (k, lang, fresh) => {
  const b = B[S.b], w = L[lang], h = `<h2>${esc(w[k])}</h2>`, kind = KIND[k];
  let body = '';
  if (kind === 'list') body = `<ul class="ms-list">${b.list[k].map(([n, p, f]) => `<li><span>${esc(n[lang])}</span><i></i><b>${esc(money(p, lang, f))}</b></li>`).join('')}</ul>`;
  else if (kind === 'slots') body = `<div class="ms-slots"><div class="ms-days">${w.days.map((d, i) => `<span${i === 1 ? ' class="on"' : ''}>${esc(d)} <b>${13 + i}</b></span>`).join('')}</div><div class="ms-times">${['09:00', '10:30', '12:00', '14:30', '16:00', '17:30'].map((t, i) => `<span${i === 2 ? ' class="on"' : ''}>${t}</span>`).join('')}</div><span class="ms-btn">${esc(b.btn[k][lang])}${ICON.arrow}</span></div>`;
  else if (kind === 'gallery') body = `<div class="ms-gal">${b.gal.map(g => `<img src="${img(g)}" alt="">`).join('')}</div>`;
  else if (kind === 'projects') body = `<div class="ms-gal ms-proj">${b.gal.map((g, i) => `<figure><img src="${img(g)}" alt=""><figcaption>${esc(b.proj[i])}</figcaption></figure>`).join('')}</div>`;
  else if (kind === 'team') body = `<div class="ms-team">${b.team.map(([n, r]) => `<div><i>${esc(n[0])}</i><b>${esc(n)}</b><span>${esc(r[lang])}</span></div>`).join('')}</div>`;
  else if (kind === 'form') body = `<div class="ms-form"><span>${esc(w.name)}</span><span>${esc(w.email)}</span><span class="big">${esc(w.job)}</span><span class="ms-btn">${esc(w.send)}${ICON.arrow}</span></div>`;
  else if (kind === 'map') body = `<div class="ms-map"><div class="ms-mapart"><svg viewBox="0 0 600 300" preserveAspectRatio="none" aria-hidden="true"><path d="M-10 210 C120 180 200 240 320 200 S520 120 620 150M80 -10 L150 320M330 -10 C300 120 360 200 340 320M-10 80 H620" fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="round"/></svg><b>${ICON.pin}</b></div><div><p class="ms-addr">${esc(b.addr)}</p><p>${esc(w.wk)} ${b.hrs}</p><p>${esc(w.sat)} 9–16</p></div></div>`;
  else if (kind === 'reviews') body = `<div class="ms-rev">${REV.map(([q, n]) => `<blockquote><span class="ms-stars">${ICON.star.repeat(5)}</span><p>${esc(q[lang])}</p><cite>${esc(n)}</cite></blockquote>`).join('')}</div>`;
  else if (kind === 'events') body = `<ul class="ms-list ms-ev">${b.ev.map(([d, n]) => `<li><b>${d}</b><span>${esc(n[lang])}</span><i></i><span class="ms-btn sm">${esc(L[lang].tables)}</span></li>`).join('')}</ul>`;
  return `<section class="ms-sec${fresh === k ? ' new' : ''}" data-k="${k}">${h}${body}</section>`;
};
const siteHTML = (lang, fresh) => {
  const b = B[S.b], w = L[lang], nm = esc(nameOf());
  const ord = b.pages.filter(k => S.pages.includes(k));
  const lng = S.langs.map(l => `<span${l === lang ? ' class="on"' : ''}>${l.toUpperCase()}</span>`).join('');
  return `<header class="ms-nav"><b class="ms-logo" data-nm>${nm}</b><nav><span class="on" data-go="top">${esc(w.home)}</span>${ord.map(k => `<span data-go="${k}"${fresh === k ? ' class="new"' : ''}>${esc(w[k])}</span>`).join('')}</nav>${S.langs.length > 1 ? `<div class="ms-lng">${lng}</div>` : ''}<span class="ms-btn">${esc(b.cta[lang])}</span></header>
  <section class="ms-hero"><div class="ms-ph"><img src="${img(b.hero)}" alt=""></div><div class="ms-ht"><p class="ms-type">${esc(b.type[lang])}</p><h1 data-nm>${nm}</h1><p class="ms-tag">${esc(b.tag[lang])}</p><span class="ms-btn" data-go="first">${esc(b.cta[lang])}${ICON.arrow}</span></div><div class="ms-stamp"><svg viewBox="0 0 200 200" aria-hidden="true"><defs><path id="msc" d="M100 100m-74 0a74 74 0 1 1 148 0a74 74 0 1 1-148 0"/></defs><text><textPath href="#msc">${esc(w.open)} · ${b.hrs} · ${esc(w.open)} · ${b.hrs} ·</textPath></text></svg></div></section>
  ${ord.map(k => section(k, lang, fresh)).join('')}
  <footer class="ms-foot"><b data-nm>${nm}</b><span>${esc(b.addr)}</span><span>${esc(w.made)}</span></footer>`;
};

const screen = $('#bdScreen');
let layer = null, k = 1, y = 0;
const fit = () => { k = screen.clientWidth / 1280; screen.style.setProperty('--k', k); };
new ResizeObserver(fit).observe(screen); fit();
const vh = () => screen.clientHeight / k;
const setY = (v, instant) => {
  if (!layer) return; const ms = layer.firstChild; y = Math.max(0, Math.min(v, ms.scrollHeight - vh()));
  ms.style.transition = instant ? 'none' : ''; ms.style.setProperty('--y', y);
};
const applyLook = el => { el.className = 'ms m-' + S.m; el.style.setProperty('--a', S.c); el.style.setProperty('--on', inkOn(S.c)); };
/* a whole new look slides up over the old one, like the demos flipping on the home page laptop */
const draw = (wipe, fresh) => {
  const lang = S.view;
  if (!wipe && layer) {
    const ms = layer.firstChild; ms.innerHTML = siteHTML(lang, fresh); applyLook(ms);
    if (fresh) { const s = ms.querySelector(`.ms-sec[data-k="${fresh}"]`); if (s) setY(s.offsetTop - 70); else setY(y); }
    else setY(y);
    return;
  }
  const nl = document.createElement('div'); nl.className = 'ms-layer';
  const ms = document.createElement('div'); ms.innerHTML = siteHTML(lang); applyLook(ms); ms.style.setProperty('--y', 0);
  nl.appendChild(ms); screen.insertBefore(nl, screen.querySelector('.glare'));
  const old = layer; layer = nl; y = 0;
  if (old && !reduce) {
    nl.classList.add('in'); void nl.offsetWidth; nl.classList.add('go');
    setTimeout(() => { old.remove(); nl.classList.remove('in', 'go'); }, 950);
  } else if (old) old.remove();
};
/* the preview's own menu works: click a page to scroll to it */
const markNav = key => layer && layer.querySelectorAll('.ms-nav nav span').forEach(s => s.classList.toggle('on', s.dataset.go === key));
screen.addEventListener('click', e => {
  const t = e.target.closest('[data-go]'); if (!t || !layer) return;
  const ms = layer.firstChild, go = t.dataset.go;
  if (go === 'top') { setY(0); markNav('top'); return; }
  const s = go === 'first' ? ms.querySelector('.ms-sec') : ms.querySelector(`.ms-sec[data-k="${go}"]`);
  if (s) { setY(s.offsetTop - 84); markNav(s.dataset.k); }
});
screen.addEventListener('wheel', e => {
  if (!layer) return; const max = layer.firstChild.scrollHeight - vh();
  if ((e.deltaY < 0 && y <= 0) || (e.deltaY > 0 && y >= max)) return;
  e.preventDefault(); e.stopPropagation(); setY(y + e.deltaY / k * .6, true);
}, { passive: false });

/* ---------- controls ---------- */
const tiles = $$('.bd-tile'), more = $('#bdMore'), nameIn = $('#bdName'), sws = $$('#bdSw [data-c]'), own = $('#bdOwn'), moods = $$('#bdMood [data-m]'), pagesBox = $('#bdPages'), langIns = $$('#bdLangs input');
const syncSw = () => { let hit = false; sws.forEach(b => { const on = b.dataset.c === S.c; hit = hit || on; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; }); own.parentNode.classList.toggle('on', !hit); if (!hit) own.value = S.c; };
const syncMood = () => moods.forEach(b => { const on = b.dataset.m === S.m; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
const syncPages = () => {
  const w = L[pageLang], b = B[S.b];
  pagesBox.innerHTML = b.pages.map(p => `<label><input type="checkbox" value="${p}"${S.pages.includes(p) ? ' checked' : ''}><span>${esc(w[p])}</span></label>`).join('');
};
let langBack = 0;
const syncLangs = () => langIns.forEach(i => { i.checked = S.langs.includes(i.value); i.disabled = i.checked && S.langs.length === 1; });

/* price: 1 language €350, 2 languages €550, 3 or more €800 */
const priceFor = n => n >= 3 ? 800 : n === 2 ? 550 : 350;
const num = $('#bdNum'), langN = $('#bdLangN'), scale = $$('#bdScale li');
$$('#bdScale b').forEach(b => { b.textContent = new Intl.NumberFormat(LOC[pageLang], { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(+b.dataset.p); });
let shown = 350, anim = 0;
const showPrice = () => {
  const n = S.langs.length, to = priceFor(n);
  langN.textContent = n === 1 ? T.lang1 : n + ' ' + T.langn;
  scale.forEach(li => li.classList.toggle('on', Math.min(3, n) === +li.dataset.n));
  const fmt = v => new Intl.NumberFormat(LOC[pageLang], { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(v);
  cancelAnimationFrame(anim);
  if (reduce || to === shown) { shown = to; num.textContent = fmt(to); return; }
  const from = shown, t0 = performance.now();
  num.classList.remove('pop'); void num.offsetWidth; num.classList.add('pop');
  const step = now => { const q = Math.min(1, (now - t0) / 700), e = 1 - (1 - q) ** 3; shown = Math.round(from + (to - from) * e); num.textContent = fmt(shown); if (q < 1) anim = requestAnimationFrame(step); };
  anim = requestAnimationFrame(step);
};

/* FLIP: the big tiles shrink into the panel while the laptop rises and opens */
const pick = (b, opts = {}) => {
  const first = !S.b, same = S.b === b;
  if (same) return;
  const before = first && !reduce ? tiles.map(t => t.getBoundingClientRect()) : null;
  S.b = b;
  if (!opts.keep) { S.c = B[b].c; S.m = B[b].m; S.pages = B[b].on.slice(); }
  tiles.forEach(t => t.setAttribute('aria-pressed', t.dataset.b === b));
  nameIn.placeholder = nameIn.dataset.eg + ' ' + B[b].demo;
  syncSw(); syncMood(); syncPages(); syncLangs(); showPrice();
  if (first) {
    sec.classList.add('picked'); more.hidden = false;
    if (before) tiles.forEach((t, i) => {
      const a = t.getBoundingClientRect(), r = before[i];
      t.animate([{ transform: `translate(${r.left - a.left}px,${r.top - a.top}px) scale(${r.width / a.width},${r.height / a.height})`, transformOrigin: '0 0' }, { transform: 'none', transformOrigin: '0 0' }], { duration: 800, easing: 'cubic-bezier(.16,1,.3,1)', delay: i * 25 });
    });
    if (!reduce) { sec.classList.add('opening'); requestAnimationFrame(() => requestAnimationFrame(() => sec.classList.add('open'))); setTimeout(() => sec.classList.remove('opening'), 1600); }
    else sec.classList.add('open');
    if (innerWidth <= 900 && !opts.keep) setTimeout(() => $('#bdStage').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }), 60);
  }
  draw(true);
};
tiles.forEach(t => t.addEventListener('click', () => pick(t.dataset.b)));

nameIn.addEventListener('input', () => { S.name = nameIn.value; if (!layer) return; layer.querySelectorAll('[data-nm]').forEach(e => { e.textContent = nameOf(); }); layer.firstChild.classList.add('typing'); clearTimeout(nameIn._t); nameIn._t = setTimeout(() => layer && layer.firstChild.classList.remove('typing'), 700); if (y > 0) setY(0); });
const setColour = c => { S.c = c; syncSw(); if (layer) applyLook(layer.firstChild); };
sws.forEach(b => b.addEventListener('click', () => setColour(b.dataset.c)));
own.addEventListener('input', () => setColour(own.value));
const setMood = m => { if (S.m === m) return; S.m = m; syncMood(); draw(true); };
moods.forEach(b => b.addEventListener('click', () => setMood(b.dataset.m)));
/* arrow keys move through a radio group */
[[sws, b => setColour(b.dataset.c)], [moods, b => setMood(b.dataset.m)]].forEach(([g, fn]) => g.forEach((b, i) => b.addEventListener('keydown', e => {
  const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0; if (!d) return;
  e.preventDefault(); const n = g[(i + d + g.length) % g.length]; fn(n); n.focus();
})));
pagesBox.addEventListener('change', e => {
  const v = e.target.value;
  if (e.target.checked) S.pages.push(v); else S.pages = S.pages.filter(p => p !== v);
  draw(false, e.target.checked ? v : null);
});
langIns.forEach(i => i.addEventListener('change', () => {
  if (i.checked) S.langs.push(i.value); else S.langs = S.langs.filter(l => l !== i.value);
  if (!S.langs.length) { S.langs = [i.value]; }
  syncLangs(); showPrice();
  /* the small site speaks the page's language (or the first one ticked); a newly ticked language
     is shown for a moment so you see the site switch, then it goes back */
  const home = () => S.langs.includes(pageLang) ? pageLang : (S.langs.find(l => L[l]) || pageLang);
  const show = l => { if (!layer) { S.view = l; return; } if (l !== S.view) { S.view = l; draw(true); } else draw(false); };
  clearTimeout(langBack);
  if (i.checked && L[i.value] && i.value !== home()) { show(i.value); langBack = setTimeout(() => show(home()), 2400); }
  else show(home());
}));

/* ---------- 4. send the build to Julius ---------- */
const getBtn = $('#bdGet'), form = $('#bdForm'), contact = $('#bdContact'), msg = $('#bdMsg'), send = $('#bdSend'), done = $('#bdDone');
getBtn.addEventListener('click', () => {
  form.hidden = false; $('#bdTotal').classList.add('asked');
  requestAnimationFrame(() => { form.classList.add('in'); form.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: innerWidth <= 900 ? 'start' : 'center' }); setTimeout(() => contact.focus({ preventScroll: true }), reduce ? 0 : 450); });
});
const okContact = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || (v.replace(/\D/g, '').length >= 7 && /^[+\d\s()-]+$/.test(v));
contact.addEventListener('input', () => { if (form.classList.contains('bad') && okContact(contact.value.trim())) { form.classList.remove('bad'); msg.textContent = ''; contact.removeAttribute('aria-invalid'); } });
const link = () => {
  const u = new URL(location.href.split('?')[0]);
  const q = { b: S.b, n: S.name.trim(), c: S.c.slice(1), m: S.m, p: S.pages.join(','), l: S.langs.join(',') };
  Object.entries(q).forEach(([a, v]) => v && u.searchParams.set(a, v)); return u.href;
};
form.addEventListener('submit', e => {
  e.preventDefault();
  const v = contact.value.trim();
  if (!okContact(v)) { form.classList.remove('bad'); void form.offsetWidth; form.classList.add('bad'); msg.textContent = T.err; contact.setAttribute('aria-invalid', 'true'); contact.focus(); return; }
  if (form.botcheck.checked) return;
  const w = L.en, b = B[S.b], email = v.includes('@');
  const lines = [
    'Business: ' + T.types[S.b],
    'Company name: ' + (S.name.trim() || '(not typed, demo name ' + b.demo + ')'),
    'Colour: ' + S.c,
    'Mood: ' + T.moods[S.m],
    'Pages: Home, ' + b.pages.filter(p => S.pages.includes(p)).map(p => w[p]).join(', '),
    'Languages: ' + S.langs.map(l => l.toUpperCase()).join(', '),
    'Price shown: €' + priceFor(S.langs.length),
    'Contact: ' + v + (form.name.value.trim() ? ' (' + form.name.value.trim() + ')' : ''),
    'Page language: ' + pageLang,
    '', 'Open this build: ' + link()
  ];
  const data = { access_key: T.key, subject: 'New site build: ' + (S.name.trim() || T.types[S.b]) + ' (' + pageLang + ')', from_name: 'jnwebdesign.com configurator', name: form.name.value.trim() || v, message: lines.join('\n') };
  if (email) data.email = v; else data.phone = v;
  send.disabled = true; msg.textContent = T.sending;
  fetch(form.action, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) })
    .then(r => r.json().then(j => ({ ok: r.ok, j })))
    .then(r => {
      if (!r.ok || !r.j.success) throw new Error('failed');
      form.hidden = true; $('#bdTotal').hidden = true; done.hidden = false; requestAnimationFrame(() => done.classList.add('in'));
      sec.classList.add('sent'); $('#bdDoneH').focus({ preventScroll: true }); done.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: innerWidth <= 900 ? 'start' : 'center' });
      try { window.dataLayer && window.dataLayer.push({ event: 'configurator_lead', business: S.b }); } catch (x) {}
    })
    .catch(() => { msg.textContent = T.fail; })
    .then(() => { send.disabled = false; });
});

/* ---------- a shared link (?b=salon&n=…&c=…&m=…&p=…&l=…) opens that exact build ---------- */
const q = new URLSearchParams(location.search), qb = q.get('b');
if (B[qb]) {
  S.name = (q.get('n') || '').slice(0, 28); nameIn.value = S.name;
  const qc = q.get('c'); S.c = /^[0-9a-f]{6}$/i.test(qc || '') ? '#' + qc.toLowerCase() : B[qb].c;
  S.m = ['calm', 'bold', 'playful'].includes(q.get('m')) ? q.get('m') : B[qb].m;
  S.pages = (q.get('p') || B[qb].on.join(',')).split(',').filter(p => B[qb].pages.includes(p));
  const ql = (q.get('l') || '').split(',').filter(l => ['fi', 'en', 'sv', 'et', 'ru'].includes(l)); if (ql.length) S.langs = ql;
  S.view = S.langs.includes(pageLang) ? pageLang : (S.langs.find(l => L[l]) || pageLang);
  pick(qb, { keep: true });
}
})();
