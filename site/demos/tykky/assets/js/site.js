{
const $ = i => document.getElementById(i), body = document.body;
/* menu */
const menu = $('menu'), toggle = v => { body.classList.toggle('open', v); menu.setAttribute('aria-expanded', v); body.style.overflow = v ? 'hidden' : ''; };
menu.addEventListener('click', () => toggle(!body.classList.contains('open')));
addEventListener('keydown', e => { if (e.key === 'Escape' && body.classList.contains('open')) { toggle(false); menu.focus(); } });
matchMedia('(min-width:901px)').addEventListener('change', e => e.matches && toggle(false));

/* the footer letters drop their snow, and it settles again */
document.querySelectorAll('#mark .lt').forEach(g => { let t; const drop = () => { g.classList.add('drop'); clearTimeout(t); t = setTimeout(() => g.classList.remove('drop'), 2600); }; g.addEventListener('pointerenter', drop); g.addEventListener('click', drop); });

/* ---- sun and moon over Posio, 66.2 N 28.3 E ---- */
const DAY = 864e5, LAT = 66.2 * Math.PI / 180, LON = 28.3, rad = Math.PI / 180;
const offset = d => { const y = d.getUTCFullYear(), ls = m => { const e = new Date(Date.UTC(y, m + 1, 0)); return +e - e.getUTCDay() * DAY + 36e5; }; return +d >= ls(2) && +d < ls(9) ? 3 : 2; };
const sunAt = t => { // altitude in degrees at a UTC timestamp
  const n = t / DAY - 10957.5, g = (357.529 + .98560028 * n) * rad, q = 280.459 + .98564736 * n, L = (q + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * rad, e = 23.439 * rad;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)), dec = Math.asin(Math.sin(e) * Math.sin(L)), gm = (18.697374558 + 24.06570982441908 * n) % 24, ha = (gm * 15 + LON) * rad - ra;
  return Math.asin(Math.sin(LAT) * Math.sin(dec) + Math.cos(LAT) * Math.cos(dec) * Math.cos(ha)) / rad;
};
const phase = t => (((t / DAY - 10962.76) / 29.530588853) % 1 + 1) % 1; // 0 new, .5 full
const hm = m => Math.floor(m / 60) + '.' + String(Math.round(m) % 60).padStart(2, '0');
const localStart = d => +d - offset(d) * 36e5; // local midnight as UTC time
const MON = ['tammikuu', 'helmikuu', 'maaliskuu', 'huhtikuu', 'toukokuu', 'kesäkuu', 'heinäkuu', 'elokuu', 'syyskuu', 'lokakuu', 'marraskuu', 'joulukuu'];

/* ---- the year in light ---- */
const sky = $('sky');
if (sky) {
  const now = new Date(), y0 = now.getUTCMonth() >= 8 ? now.getUTCFullYear() : now.getUTCFullYear() - 1, first = Date.UTC(y0, 8, 1), W = 366, HH = 96;
  const RAMP = [[-90, [6, 11, 43]], [-18, [9, 16, 58]], [-12, [18, 34, 104]], [-6, [52, 74, 170]], [-3, [138, 120, 205]], [-.8, [255, 160, 140]], [2, [255, 205, 140]], [8, [255, 226, 160]], [20, [255, 240, 205]], [60, [255, 250, 235]]];
  const col = a => { let i = 0; while (i < RAMP.length - 2 && a > RAMP[i + 1][0]) i++; const [p, c] = RAMP[i], [q, d] = RAMP[i + 1], f = Math.min(1, (a - p) / (q - p)); return c.map((v, k) => v + (d[k] - v) * f); };
  const o = document.createElement('canvas'); o.width = W; o.height = HH; const x = o.getContext('2d'), im = x.createImageData(W, HH);
  for (let i = 0; i < W; i++) { const s = localStart(new Date(first + i * DAY)); for (let j = 0; j < HH; j++) { const c = col(sunAt(s + (j + .5) / HH * DAY)), k = ((HH - 1 - j) * W + i) * 4; im.data.set([c[0], c[1], c[2], 255], k); } }
  x.putImageData(im, 0, 0); const g = sky.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(o, 0, 0, sky.width, sky.height);
  $('months').innerHTML = [8, 9, 10, 11, 0, 1, 2, 3, 4, 5, 6, 7].map(m => `<span>${innerWidth < 700 ? MON[m][0].toUpperCase() : MON[m].slice(0, -3)}</span>`).join('');
  const inp = $('day');
  const tip = d => { const k = (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
    if (k >= 501 && k < 901) return 'Hotelli nukkuu kesäunta. Avaamme taas syyskuussa.';
    if (k >= 901 && k < 1015) return 'Ruska ja vuoden ensimmäiset revontulet, vielä ilman pipoa.';
    if (k >= 1015 && k < 1125) return 'Hiljaisin aika. Ensilumi tulee yleensä yöllä.';
    if (k >= 1125 || k < 115) return 'Kaamoksen sininen valo ja pitkät yöt. Revontulille on eniten pimeää.';
    if (k < 301) return 'Tykky on nyt paksuimmillaan. Kuuset näyttävät joltain muulta kuin kuusilta.';
    if (k < 410) return 'Hanki kantaa ja aurinko lämmittää, mutta illat ovat yhä pimeitä.';
    return 'Kevätaurinkoa pitkälle iltaan. Ota aurinkolasit.'; };
  const show = () => {
    const v = +inp.value, d = new Date(first + v * DAY), s = localStart(d); $('cur').style.left = (v + .5) / 365 * 100 + '%';
    let up = null, dn = null, lit = 0, dark = 0, prev = sunAt(s); for (let m = 2; m <= 1440; m += 2) { const a = sunAt(s + m * 6e4); if (prev < -.83 && a >= -.83) up = m; if (prev >= -.83 && a < -.83) dn = m; if (a >= -.83) lit += 2; if (a < -6) dark += 2; prev = a; }
    $('rDay').textContent = d.getUTCDate() + '.' + (d.getUTCMonth() + 1) + '.';
    $('rSun').textContent = lit >= 1436 ? 'Aurinko ei laske' : lit === 0 ? 'Aurinko ei nouse' : `Aurinko ylhäällä ${up == null ? '' : hm(up)}–${dn == null ? '' : hm(dn)}`;
    $('rDark').textContent = dark ? `Pimeää ${Math.round(dark / 60)} tuntia` : 'Ei lainkaan pimeää'; $('rTip').textContent = tip(d);
    inp.setAttribute('aria-valuetext', d.getUTCDate() + '. ' + MON[d.getUTCMonth()] + 'ta');
  };
  inp.value = Math.min(364, Math.floor((+now - first) / DAY)); inp.addEventListener('input', show); show();
}

/* ---- the drawn house, twelve rooms ---- */
const TYPES = { juuri: ['Juuri', 240], oksa: ['Oksa', 210], latva: ['Latva', 340] }, typeOf = n => n < 5 ? 'juuri' : n < 9 ? 'oksa' : 'latva';
const house = $('house');
if (house) {
  const X = [120, 230, 410, 520]; let o = '';
  const cross = (x, y, w, h) => `<path d="M${x} ${y - h / 2}V${y + h / 2}M${x - w / 2} ${y - h * .1}H${x + w / 2}" stroke="#fff" stroke-width="3" pointer-events="none"/>`;
  for (let n = 1; n <= 12; n++) {
    const x = X[(n - 1) % 4], f = Math.floor((n - 1) / 4); let s;
    if (f < 2) { const y = f ? 262 : 340; s = `<circle class="halo" cx="${x}" cy="${y}" r="64" fill="url(#halo)"/><rect class="fr" x="${x - 26}" y="${y - 28}" width="52" height="56" fill="#fff"/><rect class="gl" x="${x - 21}" y="${y - 23}" width="42" height="46"/>${cross(x, y, 42, 46)}<path d="M${x - 32} ${y + 30}q4-8 16-6t18-1 16 0 14 6q0 5-8 4t-20 1-20 0-16-4Z" fill="#fff" pointer-events="none"/><text class="no" x="${x + 11}" y="${y + 17}">${n}</text>`; }
    else { s = `<circle class="halo" cx="${x}" cy="160" r="86" fill="url(#halo)"/><path d="M${x - 42} 202V138L${x} 92l42 46v64Z" fill="#5b1613"/><path class="fr" d="M${x - 35} 200V142L${x} 104l35 38v58Z" fill="#fff"/><path class="gl" d="M${x - 30} 195V145L${x} 112l30 33v50Z"/><path d="M${x} 110V196M${x - 30} 148H${x + 30}" stroke="#fff" stroke-width="3" pointer-events="none"/><path d="M${x - 54} 146Q${x - 58} 136 ${x - 46} 126L${x - 7} 84Q${x} 77 ${x + 7} 84L${x + 46} 126Q${x + 58} 136 ${x + 54} 146 ${x + 48} 154 ${x + 40} 145L${x} 102 ${x - 40} 145Q${x - 48} 154 ${x - 54} 146Z" fill="#fff" pointer-events="none"/><text class="no" x="${x + 15}" y="186">${n}</text>`; }
    o += `<g class="rm" data-n="${n}" tabindex="${house.dataset.mode === 'book' || (n - 1) % 4 === 0 ? 0 : -1}" role="button" aria-label="${house.dataset.mode === 'book' ? 'Huone ' + n + ', ' + TYPES[typeOf(n)][0] : TYPES[typeOf(n)][0] + ', näytä huone'}">${s}</g>`;
  }
  house.innerHTML = `<svg viewBox="0 0 640 412"><defs><linearGradient id="lamp" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffb23e"/><stop offset="1" stop-color="#ffe59a"/></linearGradient><radialGradient id="halo"><stop stop-color="#ffb74a" stop-opacity=".55"/><stop offset="1" stop-color="#ffb74a" stop-opacity="0"/></radialGradient><pattern id="log" width="640" height="13" patternUnits="userSpaceOnUse"><rect width="640" height="13" fill="#c22e1d"/><rect y="10" width="640" height="3" fill="#9d2013"/></pattern></defs>
  <path d="M462 62V6h34v66Z" fill="#6b2a22"/><path d="M456 10q-2-11 10-11t18-2 16 6 0 11-12 2-18 1-14-7Z" fill="#fff"/>
  <rect x="62" y="212" width="516" height="178" fill="url(#log)"/><path d="M40 214Q34 226 48 230 90 226 130 231T230 228 330 232 430 228 520 231 592 230Q606 226 600 214L556 64Q552 48 532 48H108Q88 48 84 64Z" fill="#f1f3ff"/><path d="M96 62Q92 40 116 42 200 34 300 38T528 40Q552 42 546 62 440 56 320 60T96 62Z" fill="#fff"/>
  <path d="M284 390V312h72v78Z" fill="#fff"/><path d="M290 390V318h60v72Z" fill="url(#lamp)"/><path d="M320 318V390M290 344h60" stroke="#fff" stroke-width="3"/><path d="M262 306h116v8H262ZM268 314h7v76h-7ZM365 314h7v76h-7Z" fill="#5b1613"/><path d="M252 306q-2-18 24-20t48-3 44 4 20 19q0 7-14 5t-38 0-44 1-28-1-12-5Z" fill="#fff"/>
  ${o}<path d="M-40 400q60-20 130-14t150-2 160 4 140-4 140 14q8 14-10 14H-30q-18 0-10-12Z" fill="#fff"/></svg>`;
}
const rms = house ? [...house.querySelectorAll('.rm')] : [];
if (house && house.dataset.mode === 'floors') {
  const light = t => rms.forEach(r => r.classList.toggle('lit', !t || typeOf(+r.dataset.n) === t)); let i = 0; rms.forEach((r, k) => setTimeout(() => r.classList.add('lit'), 200 + k * 90));
  rms.forEach(r => { const t = typeOf(+r.dataset.n), go = () => { const el = $(t); el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); el.querySelector('h2').tabIndex = -1; el.querySelector('h2').focus({ preventScroll: true }); };
    r.addEventListener('pointerenter', () => light(t)); r.addEventListener('focus', () => light(t)); r.addEventListener('blur', () => light()); r.addEventListener('click', go); r.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); });
  house.addEventListener('pointerleave', () => light());
}

/* ---- sauna page ---- */
const temp = $('temp');
if (temp) {
  const STOPS = [[0, .5], [33, 4], [50, 21], [75, 60], [100, 96]];
  const run = () => { const v = +temp.value; let i = 0; while (i < STOPS.length - 2 && v > STOPS[i + 1][0]) i++; const [a, b] = STOPS[i], [c, d] = STOPS[i + 1], t = b + (d - b) * (v - a) / (c - a);
    $('deg').textContent = Math.round(t); $('heat').style.setProperty('--t', Math.min(1, Math.max(0, (v - 12) / 70)));
    $('degT').textContent = t < 2 ? 'Avanto. Hengitä ulos ja laske portaat kolmeen.' : t < 12 ? 'Laituri. Varpaat tietävät jo.' : t < 32 ? 'Pukuhuone. Villasukat ja mustikkamehua.' : t < 65 ? 'Alalauteet. Täällä voi vielä jutella.' : t < 86 ? 'Ylälauteet. Kiuas hoitaa puhumisen.' : 'Joku heitti vielä yhden kauhallisen.'; temp.setAttribute('aria-valuetext', Math.round(t) + ' astetta'); };
  temp.value = 90; temp.addEventListener('input', run); run();
  $('sw').addEventListener('click', () => { const on = $('sw').getAttribute('aria-checked') !== 'true'; $('sw').setAttribute('aria-checked', on); $('wake').classList.toggle('on', on); $('swM').textContent = on ? 'Kello on 2.14. Nouse, nyt kannattaa.' : 'Herätys pois. Kauniita unia.'; });
}

/* ---- booking ---- */
const cal = $('cal');
if (cal) {
  const n0 = new Date(), today = Date.UTC(n0.getFullYear(), n0.getMonth(), n0.getDate()); let ym = [n0.getFullYear(), n0.getMonth()], a = null, z = null, room = null, want = TYPES[location.hash.slice(1)] ? location.hash.slice(1) : null, focus = null;
  const open = t => { const m = new Date(t).getUTCMonth(); return m >= 8 || m <= 3; }, fmt = t => { const d = new Date(t); return d.getUTCDate() + '.' + (d.getUTCMonth() + 1) + '.'; };
  const h = (r, k) => { const s = Math.sin(r * 91.7 + k * 47.3) * 43758.5453; return s - Math.floor(s); };
  const busy = (r, t) => h(r, Math.floor(t / DAY / 3)) < .3, nights = () => a && z ? (z - a) / DAY : 0;
  const freeRoom = r => { for (let t = a; t < z; t += DAY) if (busy(r, t)) return false; return true; };
  const moonSvg = p => { const k = Math.cos(2 * Math.PI * p), rx = Math.abs(k) * 7, wax = p < .5; return `<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7.500" fill="#16225c" stroke="#8c97cf"/><path fill="#fff3bf" d="M8 1A7 7 0 0 ${wax ? 1 : 0} 8 15A${rx} 7 0 0 ${(k > 0) === wax ? 0 : 1} 8 1Z"/></svg>`; };
  const phaseName = p => p < .04 || p > .96 ? 'uusikuu' : p < .22 ? 'kasvava sirppi' : p < .28 ? 'puolikuu' : p < .46 ? 'kasvava kuu' : p < .54 ? 'täysikuu' : p < .72 ? 'vähenevä kuu' : p < .78 ? 'puolikuu' : 'vähenevä sirppi';
  function draw() {
    const [y, m] = ym, f = Date.UTC(y, m, 1), len = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(), pad = (new Date(f).getUTCDay() + 6) % 7, back = y > n0.getFullYear() || m > n0.getMonth(); let r = '<tr>' + '<td></td>'.repeat(pad);
    for (let d = 1; d <= len; d++) { const t = f + (d - 1) * DAY; if ((pad + d - 1) % 7 === 0 && d > 1) r += '</tr><tr>'; const p = phase(t + 20 * 36e5), off = t < today || !(open(t) || (a && !z && open(t - DAY)));
      r += `<td class="${t === a ? 'a ' : ''}${t === z ? 'z ' : ''}${a && z && t > a && t < z ? 'in' : ''}"><button class="d" type="button" data-t="${t}" ${off ? 'disabled' : ''} aria-label="${d}. ${MON[m]}ta, ${phaseName(p)}" aria-pressed="${t === a || t === z}">${d}${moonSvg(p)}</button></td>`; }
    cal.innerHTML = `<div class="cal-h"><button type="button" data-go="-1" aria-label="Edellinen kuukausi" ${back ? '' : 'disabled'}><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><h2>${MON[m][0].toUpperCase() + MON[m].slice(1)} ${y}</h2><button type="button" data-go="1" aria-label="Seuraava kuukausi"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div><table><thead><tr>${['ma', 'ti', 'ke', 'to', 'pe', 'la', 'su'].map(w => `<th scope="col">${w}</th>`).join('')}</tr></thead><tbody>${r}</tr></tbody></table>`;
    if (focus) { const e = cal.querySelector(focus); e && e.focus({ preventScroll: true }); focus = null; }
  }
  function sync() {
    const n = nights(); if (n && room && !freeRoom(room)) room = null;
    if (n && !room && want) room = [...Array(12)].map((_, i) => i + 1).find(r => typeOf(r) === want && freeRoom(r)) || null;
    let c = 0; rms.forEach(r => { const k = +r.dataset.n, fr = n > 0 && freeRoom(k); if (fr) c++; r.classList.toggle('lit', fr); r.classList.toggle('sel', k === room && fr); r.setAttribute('aria-disabled', !fr); r.setAttribute('aria-pressed', k === room); });
    $('hint').textContent = !n ? 'Kun yöt on valittu, vapaissa huoneissa palaa valo.' : c ? `Valo palaa: ${c} ${c === 1 ? 'huone' : 'huonetta'} vapaana. Valitse ikkuna.` : 'Kaikki nukkuvat jo. Kokeile toisia öitä.';
    if (a) { const p = phase(a + 20 * 36e5), s = localStart(new Date(a)) + DAY / 2; let dk = 0; for (let m = 0; m < 1440; m += 5) if (sunAt(s + m * 6e4) < -6) dk += 5; const nm = phaseName(p); $('moon').textContent = `${fmt(a)} taivaalla on ${nm} ja yössä ${Math.round(dk / 60)} pimeää tuntia. ` + (p > .4 && p < .6 ? 'Hanki hohtaa niin, ettei lamppua tarvita.' : p < .15 || p > .85 ? 'Revontulet erottuvat nyt parhaiten.' : ''); } else $('moon').textContent = 'Kuu päivämäärän alla kertoo, kuinka valoisa yö on.';
    const g = +$('hlo').value, t = room && TYPES[typeOf(room)], pr = t ? n * (t[1] + Math.max(0, g - 2) * 45) : 0;
    $('sum').innerHTML = !a ? 'Aloita tulopäivästä' : !z ? `Tulo ${fmt(a)}<small>Valitse lähtöpäivä</small>` : !room ? `${fmt(a)}–${fmt(z)}<small>${n} ${n === 1 ? 'yö' : 'yötä'}. Valitse huone talosta.</small>` : `${t[0]}, huone ${room} <small>${fmt(a)}–${fmt(z)}, ${n} ${n === 1 ? 'yö' : 'yötä'}, yhteensä ${String(pr).replace(/\B(?=(\d{3})+$)/g, ' ')} €</small>`;
  }
  cal.addEventListener('click', e => { const g = e.target.closest('[data-go]'), d = e.target.closest('.d');
    if (g) { const k = new Date(Date.UTC(ym[0], ym[1] + +g.dataset.go, 1)); ym = [k.getUTCFullYear(), k.getUTCMonth()]; focus = `[data-go="${g.dataset.go}"]`; draw(); }
    if (d) { const t = +d.dataset.t; if (!a || z || t <= a) { a = t; z = null; } else z = t; focus = `[data-t="${t}"]`; $('err').textContent = ''; draw(); sync(); } });
  cal.addEventListener('keydown', e => { const d = e.target.closest('.d'), s = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (d && s) { const n = cal.querySelector(`[data-t="${+d.dataset.t + s * DAY}"]:not(:disabled)`); if (n) { e.preventDefault(); n.focus(); } } });
  const pick = r => { if (r.getAttribute('aria-disabled') === 'true') return; room = +r.dataset.n; want = null; $('err').textContent = ''; sync(); };
  rms.forEach(r => { r.addEventListener('click', () => pick(r)); r.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(r); } }); });
  $('hlo').addEventListener('change', sync);
  $('form').addEventListener('submit', e => { e.preventDefault(); const bad = [['nimi', v => v.trim().length > 1], ['mail', v => /^\S+@\S+\.\S+$/.test(v)]].filter(([i, f]) => { const no = !f($(i).value); $(i).setAttribute('aria-invalid', no); return no; }).map(b => b[0]);
    const msg = !z ? 'Valitse ensin tulo- ja lähtöpäivä kalenterista.' : !room ? 'Valitse vielä huone, jossa palaa valo.' : bad.includes('nimi') ? 'Kirjoita nimi, niin avain löytyy tiskiltä.' : bad.length ? 'Tarkista sähköposti, siitä puuttuu jotain.' : ''; $('err').textContent = msg; if (msg) { if (z && room) $(bad[0]).focus(); return; }
    const k = $('key'), t = TYPES[typeOf(room)]; k.innerHTML = '<strong></strong><h2></h2><p></p><p>Tämä on esittelysivu, joten varausta ei tehty eikä tietojasi lähetetty.</p><button type="button">Muuta valintoja</button>'; k.querySelector('strong').textContent = room; k.querySelector('h2').textContent = 'Tervetuloa, ' + $('nimi').value.trim().split(/\s+/)[0]; k.querySelector('p').textContent = `${t[0]}, ${fmt(a)}–${fmt(z)}`;
    k.querySelector('button').onclick = () => { k.hidden = true; $('form').hidden = false; $('form').style.display = ''; }; $('form').style.display = 'none'; k.hidden = false; k.focus(); });
  window.tykky = { save: () => ({ ym, a, z, room, n: $('nimi').value, m: $('mail').value, g: $('hlo').value }), load: s => { if (!s || !s.ym) return; ({ ym, a, z, room } = s); $('nimi').value = s.n || ''; $('mail').value = s.m || ''; $('hlo').value = s.g || 2; draw(); sync(); } };
  if (!open(today)) ym = [n0.getFullYear(), 8]; draw(); sync();
}
}
