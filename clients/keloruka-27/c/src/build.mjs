// Version C: one simple page per language.  Usage: node c/src/build.mjs
import fs from 'fs'; import path from 'path'; import crypto from 'crypto'; import { fileURLToPath } from 'url';
import { S } from '../../src/strings.mjs'; import { V } from './strings.mjs';
const src = path.dirname(fileURLToPath(import.meta.url)), out = path.join(src, '../site'), root = path.join(src, '../../src');
const json = f => JSON.parse(fs.readFileSync(f)), photos = json(path.join(root, 'photos.json')), cfg = json(path.join(root, 'config.json')), map = json(path.join(src, 'map.json')), fin = json(path.join(src, 'finland.json'));
const v = crypto.createHash('md5').update(['app.js', 'style.css'].map(f => fs.readFileSync(path.join(out, 'assets', f))).join('')).digest('hex').slice(0, 8);
const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'), langs = ['en', 'fi', 'sv'];
const cosy = ['g-iltapala', 'sauna', 'g-kattaus', 'bed-twin'];
const rows = [['living', 'c-living', 'g-tupa', 'c-dining'], ['table', 'c-kitchen', 'kitchen', 'c-kitchen2'], ['c-shower', 'bed-double', 'c-porch', 'c-porch2', 'g-eteinen'], ['g-portaat', 'g-talvi', 'g-syksy', 'outside']], all = [...cosy, ...rows.flat()];
// free Unsplash photos: name, sizes, shape, photographer
const lapland = { poro: [2200, 6000, 4000, 'Regard Vrai IDF'], revontulet: [2000, 6720, 4480, 'Dylan Shaw'], aitaus: [1800, 8192, 5464, 'Janosch Jost'], valjakko: [1600, 3024, 3024, 'Simon Smith'], joki: [1600, 6000, 4000, 'Alexander Ulbrich'], tykky: [1800, 3024, 4032, 'Adnan Tokgöz'] };
const sky = fs.readFileSync(path.join(root, 'sky.txt'), 'utf8'), months = l => Array.from({ length: 12 }, (_, i) => new Date(Date.UTC(2024, 7 + i, 15)).toLocaleDateString({ en: 'en-GB', fi: 'fi-FI', sv: 'sv-FI' }[l], { month: 'long', timeZone: 'UTC' }));
const order = ['shop', 'food', 'bus', 'doctor', 'rental', 'gondola', 'eturinne', 'kelorinne', 'tracks'], L = map.layers;
const far = p => { const d = Math.hypot(...p); return d < 100 ? Math.round(d / 10) * 10 : Math.round(d / 50) * 50; };
const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`, I = { left: icon('M15 5l-7 7 7 7'), right: icon('M9 5l7 7-7 7'), plus: icon('M12 5v14M5 12h14'), minus: icon('M5 12h14'), home: icon('M4 11l8-7 8 7M6 10v10h12V10'), out: icon('M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'), x: icon('M6 6l12 12M18 6L6 18') };
function page(l) {
  const t = V[l], s = S[l], f = { ...s.f, again: V[l].again, okH: V[l].okH, eSend: V[l].eSend }, up = l === 'en' ? '' : '../', alt = k => photos[k].alt?.[l] || s.alt[k] || k;
  const src9 = (k, w) => `${up}assets/img/${photos[k].file}-${w}.jpg`;
  const pic = (k, sizes, eager) => `<img src="${src9(k, 900)}" srcset="${src9(k, 900)} 900w, ${src9(k, 1600)} 1600w" sizes="${sizes}" width="${photos[k].w}" height="${photos[k].h}" alt="${esc(alt(k))}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}>`;
  const shot = (k, sizes, eager) => `<button class="shot" type="button" data-i="${all.indexOf(k)}">${pic(k, sizes, eager)}</button>`;
  const wild = (k, sizes, a = '') => { const [w, x, y] = lapland[k], u = `${up}assets/lapland/${k}`; return `<img src="${u}-1000.jpg" srcset="${u}-1000.jpg 1000w, ${u}-${w}.jpg ${w}w" sizes="${sizes}" width="${x}" height="${y}" alt="${esc(a)}" loading="lazy">`; };
  const moment = k => `<figure class="lamp">${shot(k, '(max-width:800px) 100vw, 580px')}<figcaption><h3>${t.cosy[k][0]}</h3><p>${t.cosy[k][1]}</p></figcaption></figure>`;
  const link = ll => (ll === l ? (l === 'en' ? 'index.html' : 'index.html') : up + (ll === 'en' ? '' : ll + '/') + 'index.html');
  const wayTo = k => map.places[k].map(p => `<path class="ray" data-k="${k}" d="M0 0L${p.join(' ')}"/>`).join('');
  const label = (x, y, c, w) => `<text class="nm ${c}" data-x="${x}" data-y="${y}" transform="translate(${x} ${y})">${w}</text>`;
  return `<!DOCTYPE html>
<html lang="${l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(t.title)}</title><meta name="description" content="${esc(t.desc)}"><meta name="theme-color" content="#0b1230">
${langs.map(x => `<link rel="alternate" hreflang="${x}" href="${link(x)}">`).join('')}<link rel="preload" href="${up}assets/fonts/familjen.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${up}assets/fonts/youngserif.woff2" as="font" type="font/woff2" crossorigin>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%239c1c1a'/%3E%3Ctext x='16' y='23' font-family='sans-serif' font-weight='700' font-size='18' fill='%23fff' text-anchor='middle'%3E27%3C/text%3E%3C/svg%3E">
<link rel="stylesheet" href="${up}assets/style.css?v=${v}"><script>document.documentElement.classList.add('js')</script></head>
<body><a class="skip" href="#main">${s.skip}</a>
<header class="head"><div class="wrap"><a class="logo" href="#main">Keloruka 27</a>
<nav aria-label="${s.navLabel}"><a href="#inside">${t.nav.inside}</a><a href="#outside">${t.nav.outside}</a><a href="#book">${t.nav.book}</a><a href="#map">${t.nav.map}</a></nav>
<div class="langs" role="group" aria-label="${s.langLabel}">${langs.map(x => `<a href="${link(x)}" lang="${x}" hreflang="${x}" title="${S[x].langName}"${x === l ? ' aria-current="true"' : ''}>${x.toUpperCase()}</a>`).join('')}</div></div></header>
<main id="main">
<section class="hero"><div class="stage">${pic('outside', 'max(100vw, 134vh)', true)}<canvas class="aurora" data-sky="${sky}" aria-hidden="true"></canvas></div><canvas class="bits" data-bits="snow" aria-hidden="true"></canvas>
<div class="wrap"><h1>${t.h1}</h1><p>${t.sub}</p><a class="btn" href="#book">${t.cta}</a></div></section>
<section class="intro"><div class="wrap"><div><h2>${t.introH}</h2>${t.intro.map(p => `<p>${p}</p>`).join('')}</div>
<dl class="facts">${t.facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div></section>
<div class="raanu" aria-hidden="true"></div>
<section class="inside" id="inside"><canvas class="bits" data-bits="spark" aria-hidden="true"></canvas><div class="wrap"><div class="cosy"><div><h2>${t.insideH}</h2>${moment('g-iltapala')}${moment('bed-twin')}</div><div>${moment('sauna')}${moment('g-kattaus')}</div></div>
<h2 class="rest" id="photos">${t.restH}</h2><div class="rows">${rows.map(r => `<div class="row">${r.map(k => `<figure${photos[k].w > photos[k].h ? ' class="wide"' : ''} style="--r:${(photos[k].w / photos[k].h).toFixed(3)}">${shot(k, `(max-width:800px) 50vw, ${photos[k].w > photos[k].h ? 520 : 300}px`)}<figcaption>${esc(alt(k))}</figcaption></figure>`).join('')}</div>`).join('')}</div></div></section>
<section class="deer"><div class="pic">${wild('poro', '(max-width:800px) 160vw, 90vw')}</div><canvas class="bits" data-bits="snow" aria-hidden="true"></canvas><div class="wrap"><h2>${t.deerH}</h2><p>${t.deer}</p></div></section>
<section class="outside" id="outside"><div class="wrap"><h2>${t.outH}</h2><div class="out">${Object.entries(t.out).map(([k, [a, b]]) => `<figure class="o-${k}">${wild(k, k === 'revontulet' ? '(max-width:800px) 100vw, 1240px' : '(max-width:800px) 100vw, 560px')}<figcaption><h3>${a}</h3><p>${b}</p></figcaption></figure>`).join('')}</div>
<div class="year"><h2>${t.yearH}</h2><div class="mon" aria-hidden="true">${months(l).map(m => `<span><i>${m[0].toUpperCase()}</i><b>${m.slice(0, 3)}</b></span>`).join('')}</div>
<dl>${t.year.map(([a, b, x, y], i) => `<div class="y${i}"><dt>${a}</dt><dd>${b}</dd><i style="--a:${x};--b:${y}"></i></div>`).join('')}</dl></div></div></section>
<section class="ask"><div class="pic">${wild('tykky', '100vw')}</div><canvas class="bits" data-bits="snow" aria-hidden="true"></canvas><div class="wrap"><div class="call"><h2>${t.askH}</h2><p>${t.ask}</p></div>
<div class="card" id="book"><form id="form" novalidate data-cfg="${esc(JSON.stringify({ ...cfg, booked: cfg.booked || [] }))}" data-f="${esc(JSON.stringify({ ...f, send: t.send, taken: t.taken, span: t.span, pvH: t.pvH }))}">
<div id="s1"><div class="calhead"><h2>${t.bookH}</h2><div><button type="button" class="ic" id="prevm" aria-label="${f.prevM}">${I.left}</button><button type="button" class="ic" id="nextm" aria-label="${f.nextM}">${I.right}</button></div></div>
<div id="month"></div>
<p class="err" id="e-dates" role="alert" hidden>${f.eDates}</p>
<div class="picked" aria-live="polite"><div><span>${f.arrive}</span><b id="o-from">–</b></div><div><span>${f.leave}</span><b id="o-to">–</b></div></div>
<div class="guests"><span id="gl">${f.guests}</span><div role="group" aria-labelledby="gl"><button type="button" class="ic" id="gless" aria-label="${f.less}">${I.minus}</button><output id="gnum" aria-live="polite">4</output><button type="button" class="ic" id="gmore" aria-label="${f.more}">${I.plus}</button></div></div>
<button class="btn" type="button" id="next">${t.next}</button></div>
<div id="s2" hidden><h2 tabindex="-1">${t.step2}</h2><p class="sum"><b id="sum"></b><button type="button" class="txt" id="back">${t.back}</button></p>
<label>${f.name}<input id="name" autocomplete="name" aria-describedby="e-name"></label><p class="err" id="e-name" role="alert" hidden>${f.eName}</p>
<label>${f.email}<input id="email" type="email" autocomplete="email" aria-describedby="e-email"></label><p class="err" id="e-email" role="alert" hidden>${f.eEmail}</p>
<label>${f.phone}<input id="phone" type="tel" autocomplete="tel"></label><label>${f.msg}<textarea id="msg" rows="2" placeholder="${esc(f.msgHint)}"></textarea></label>
<button class="btn" id="send">${t.send}</button><p class="err" id="e-send" role="alert" hidden>${f.eSend}</p></div>
<p class="note">${t.note}</p></form>
<div id="done" tabindex="-1" hidden><h2></h2><p></p><dl class="facts"></dl><button class="btn line" type="button" id="again">${f.again}</button></div></div></div></section>
<section class="where" id="map"><div class="wrap"><div class="list"><h2>${t.mapH}</h2><p>${t.mapT}</p>
<ol>${order.map((k, i) => `<li><button type="button" data-k="${k}" aria-pressed="false"><i>${i + 1}</i><span><b>${t.places[k][0]}</b><small>${t.places[k][1]}</small></span><em>${far(map.places[k].reduce((a, b) => Math.hypot(...a) < Math.hypot(...b) ? a : b))} m</em></button></li>`).join('')}</ol><p class="note">${t.mapNote}</p></div>
<div class="mapbox"><svg id="ruka" viewBox="-230 -330 700 560" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(t.mapLabel)}">
<rect x="-6000" y="-6000" width="12000" height="12000" class="land"/>${[['wood'], ['water'], ['piste'], ['high'], ['ski'], ['foot'], ['road', 'under'], ['main', 'under'], ['road'], ['main'], ['house'], ['lift']].map(([k, u]) => `<path class="${u || ''} ${k}" d="${L[k]}"/>`).join('')}
<g class="rings">${[100, 200, 300].map(r => `<circle r="${r}"/>`).join('')}</g>
${label(105, -205, 'st', 'Rukankyläntie')}${label(470, -120, 'sl', 'Eturinne')}${label(490, 335, 'sl', 'Kelorinne')}${label(885, -560, 'sl', 'Saarua')}${label(960, -20, 'sl', 'Vuosseli')}${label(1110, 640, 'sl', 'Masto')}${label(-105, -694, 'wt', t.lake)}${label(-1328, 545, 'wt', 'Kesäjärvi')}${label(644, 63, 'pk', t.top)}
${[100, 200, 300].map(r => label(0, r, 'rg', r + ' m')).join('')}
${order.map(wayTo).join('')}<g id="pins">${order.flatMap((k, i) => map.places[k].map(p => `<g class="pin" data-k="${k}" data-x="${p[0]}" data-y="${p[1]}" transform="translate(${p.join(' ')}) scale(.8)"><line/><circle class="at" r="4"/><g><circle r="15"/><text y="5.5">${i + 1}</text></g></g>`)).join('')}
<g class="pin me" data-x="0" data-y="0" transform="scale(.8)"><path d="M0 0L-10 -14H-20A4 4 0 0 1 -24 -18V-48A4 4 0 0 1 -20 -52H20A4 4 0 0 1 24 -48V-18A4 4 0 0 1 20 -14H10Z"/><path class="h" d="M-13 -33L0 -44L13 -33M-9 -35V-22H9V-35"/></g></g></svg>
<div class="zoom"><button type="button" class="ic" data-z="in" aria-label="${t.zin}">${I.plus}</button><button type="button" class="ic" data-z="out" aria-label="${t.zout}">${I.minus}</button><button type="button" class="ic" data-z="all" aria-label="${t.zall}" title="${t.zall}">${I.out}</button><button type="button" class="ic" data-z="home" aria-label="${t.zhome}" title="${t.zhome}">${I.home}</button></div><p class="two" hidden>${t.two}</p></div></div></section>
<section class="here" id="here"><div class="wrap"><div class="fin"><svg viewBox="-200 -300 400 610" role="img" aria-label="${esc(t.finLabel)}"><path class="other" d="${fin.other}"/><path class="fi" d="${fin.fi}"/><path class="arc" d="${fin.circle}"/><text class="arcname" x="-188" y="-101">${t.circle}</text>
${[['helsinki', 'Helsinki', 10, 5], ['oulu', 'Oulu', 10, 5], ['rovaniemi', 'Rovaniemi', -10, 16]].map(([k, n, dx, dy]) => `<circle class="town" cx="${fin.P[k][0]}" cy="${fin.P[k][1]}" r="3.5"/><text class="${dx < 0 ? 'e' : ''}" x="${fin.P[k][0] + dx}" y="${fin.P[k][1] + dy}">${n}</text>`).join('')}
<g transform="translate(${fin.P.cabin.join(' ')}) scale(.8)" class="pin me"><circle class="pulse" r="8"/><path d="M0 0L-10 -14H-20A4 4 0 0 1 -24 -18V-48A4 4 0 0 1 -20 -52H20A4 4 0 0 1 24 -48V-18A4 4 0 0 1 20 -14H10Z"/><path class="h" d="M-13 -33L0 -44L13 -33M-9 -35V-22H9V-35"/></g></svg></div>
<div><h2>${t.hereH}</h2><dl>${t.here.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p class="addr">${s.address}</p><a class="btn line" href="https://www.google.com/maps/search/?api=1&amp;query=66.166116,29.137218" target="_blank" rel="noopener">${t.gmaps}</a></div></div></section></main>
<div class="raanu" aria-hidden="true"></div>
<footer><div class="wrap"><p><b>Keloruka 27</b> ${s.footer}</p><a class="btn" href="#book">${t.cta}</a><p class="credit">${t.credit} ${Object.values(lapland).map(x => x[3]).join(", ")}.</p></div></footer>
<div class="bar" hidden><a class="btn" href="#book">${t.cta}</a></div>
<dialog id="box" aria-label="${t.nav.photos}"><img alt=""><div><p></p><span></span><button type="button" class="ic" data-b="-1" aria-label="${s.prev}">${I.left}</button><button type="button" class="ic" data-b="1" aria-label="${s.next}">${I.right}</button><button type="button" class="ic" data-b="0" aria-label="${s.close}">${I.x}</button></div></dialog>
<script src="${up}assets/app.js?v=${v}" defer></script></body></html>`;
}
for (const l of langs) { const d = l === 'en' ? out : path.join(out, l); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, 'index.html'), page(l)); }
console.log('built 3 pages');
