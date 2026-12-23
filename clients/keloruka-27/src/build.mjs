// node src/build.mjs  -> writes the 12 pages into site/
import fs from 'node:fs'; import path from 'node:path';
import { S, pages } from './strings.mjs'; import { B } from '../b/src/strings.mjs'; import { mapSvg, places } from './map.mjs';
const root = path.join(import.meta.dirname, '..'), out = path.join(root, 'site');
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'src/config.json')));
const photos = JSON.parse(fs.readFileSync(path.join(root, 'src/photos.json')));
const langs = ['en', 'fi', 'sv']; // most guests come from abroad, so English is the first language
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const v = Date.now().toString(36);
const sky = fs.readFileSync(path.join(root, 'src/sky.txt'), 'utf8'); // made by src/sky.py
for (const l of langs) for (const k of ['home', 'cabin', 'ruka', 'book']) {
  const s = S[l], up = l === 'en' ? '' : '../', dir = l === 'en' ? '' : l + '/';
  const url = (kk, ll = l) => { const f = (ll === 'en' ? '' : ll + '/') + pages[ll][kk]; return ll === l ? pages[l][kk] : up + f; };
  const pic = (slot, o = {}) => {
    const p = photos[slot];
    if (!p) return `<div class="ph" role="img" aria-label="${esc(s.alt[slot] ?? slot)}"><span>${s.ph}</span></div>`;
    const alt = p.alt?.[l] ?? s.alt[slot.replace('c-', '')] ?? '';
    const img = `<img src="${up}assets/img/${p.file}-1600.jpg" srcset="${up}assets/img/${p.file}-900.jpg 900w, ${up}assets/img/${p.file}-1600.jpg ${p.w}w" sizes="${o.sizes ?? '100vw'}" width="${p.w}" height="${p.h}" alt="${esc(alt)}"${p.pos ? ` style="object-position:${p.pos}"` : ''}${o.eager ? ' fetchpriority="high"' : ' loading="lazy"'}>`;
    return p.m ? `<picture><source media="(max-width:860px)" srcset="${up}assets/img/${p.m}-900.jpg 900w, ${up}assets/img/${p.m}-1600.jpg 1536w" sizes="100vw">${img}</picture>` : img;
  };
  const btn = (kk, t, c = '') => `<a class="btn ${c}" href="${url(kk)}">${t}</a>`;
  const shot = (slot, sizes = '(max-width:800px) 92vw, 400px', o = {}) => { const p = photos[slot], a = p.alt?.[l] ?? s.alt[slot.replace('c-', '')]; return `<button type="button" class="shot" data-full="${up}assets/img/${p.file}-1600.jpg" aria-label="${esc(a)}. ${s.zoom}" style="--r:${(p.w / p.h).toFixed(4)}">${pic(slot, { sizes, ...o })}</button>`; };
  const facts = `<dl class="facts">${s.facts.map(f => `<div><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join('')}</dl>`;
  const ask = `<section class="ask"><div class="wrap"><h2>${s.askTitle}</h2><p>${s.askText}</p>${btn('book', s.bookCta)}</div></section>`;
  const near = h => `<section class="near"><div class="wrap split"><div>${h}<ol class="places">${places.map(p => `<li><button type="button" data-p="${p.id}"><span>${p.n}</span><b>${s.places[p.id][0]}</b><i>${s.about} ${p.m} m</i></button></li>`).join('')}</ol><p class="note">${s.mapNote}</p></div>${mapSvg(esc(s.mapLabel))}</div></section>`;
  const walk = [['living', s.walk.living], ['table', s.walk.kitchen], ['c-kitchen', s.rooms[2].slice(1)], ['sauna', s.walk.sauna], ['bedroom', s.walk.bedroom]];
  const layer = (c, f) => `<img class="${c}" src="${up}assets/img/talvi-ilta-${f}-1600.jpg" srcset="${up}assets/img/talvi-ilta-${f}-900.jpg 900w, ${up}assets/img/talvi-ilta-${f}-1600.jpg 2048w" sizes="(max-width:800px) 300px, max(100vw, 125vh)" width="2048" height="1536" alt="" fetchpriority="high">`;
  const body = {
    home: () => `
<div class="story"><section class="hero"><div class="stage">${pic('outside', { sizes: 'max(100vw, 125vh)', eager: true })}${layer('dusk', 'pimea')}<canvas class="aurora" data-sky="${sky}" aria-hidden="true"></canvas></div>
<div class="wrap"><div><h1>${s.walk.outside[0]}</h1><p>${s.walk.outside[1]}</p></div><div class="cta"><p class="hint" aria-hidden="true">${s.hint}<svg viewBox="0 0 24 24"><path d="M12 5v14M6 13l6 6 6-6"/></svg></p>${btn('book', s.bookCta)}</div></div></section></div>
<section class="intro"><div class="wrap"><h2>${B[l].h1}</h2><div>${B[l].intro.map(x => `<p>${x}</p>`).join('')}</div></div></section>
<section class="walk" aria-label="${s.walkLabel}"><div class="wrap">
<div class="frame" aria-hidden="true">${walk.map((w, i) => `<div class="pic${i ? '' : ' on'}">${pic(w[0], { sizes: '520px' })}</div>`).join('')}</div>
<div class="steps">${walk.map(w => `<article class="step">${shot(w[0])}<h2>${w[1][0]}</h2><p>${w[1][1]}</p></article>`).join('')}</div></div></section>
${near(`<h2>${s.walk.map[0]}</h2><p class="lead">${s.walk.map[1]}</p>`)}
<section class="about"><div class="wrap split"><div><h2>${s.homeTitle}</h2><p class="lead">${s.homeText}</p>${btn('cabin', s.cabinCta, 'line')}</div>${facts}</div></section>
${ask}`,
    cabin: () => {
      const G = [['c-living', 'living'], ['c-dining'], ['c-kitchen', 'c-kitchen2'], ['c-sauna', 'c-shower'], ['c-porch', 'c-porch2'], ['bed-double', 'bed-twin']];
      const rows = [...s.rooms.map(r => r.slice(1)), s.bedNames];
      return `
<section class="top"><div class="wrap"><h1>${s.cabinH}</h1><p class="lead">${s.cabinIntro}</p></div></section>
<section class="rooms"><div class="wrap">${rows.map((r, i) => `<article class="room"><div><h2>${r[0]}</h2><p>${r[1]}</p></div><div class="shots">${G[i].map(x => shot(x, '(max-width:800px) 46vw, 420px', { eager: !i })).join('')}</div></article>`).join('\n')}</div></section>
<section class="about"><div class="wrap split"><div><h2>${s.bedsTitle}</h2><p class="lead">${s.bedsText}</p></div>${facts}</div></section>
<section class="gal"><div class="wrap"><h2>${s.galleryTitle}</h2><div class="grid">${Object.keys(photos).filter(x => photos[x].gallery && photos[x].h > photos[x].w).slice(0, 6).map(x => shot(x, '(max-width:800px) 46vw, 400px')).join('')}</div></div></section>
${ask}`;
    },
    ruka: () => `
${near(`<h1>${s.rukaH}</h1><p class="lead">${s.walk.map[1]}</p>`)}
<section class="about"><div class="wrap split"><h2>${s.arriveTitle}</h2><div><dl class="facts text">${s.arrive.map(a => `<div><dt>${a[0]}</dt><dd>${a[1]}</dd></div>`).join('')}</dl><p class="addr">${s.address}<br><a href="https://www.google.com/maps/search/?api=1&amp;query=66.166116,29.137218" target="_blank" rel="noopener">${s.mapsLink}</a></p></div></div></section>
<section class="about flat"><div class="wrap split"><h2>${s.areaTitle}</h2><div><dl class="facts text">${s.area.map(a => `<div><dt>${a[0]}</dt><dd>${a[1]}</dd></div>`).join('')}</dl><p class="note">${s.areaSource}</p></div></div></section>
${ask}`,
    book: () => { const f = s.f; return `
<section class="top"><div class="wrap"><h1>${s.bookH}</h1><p class="lead">${s.bookIntro}</p></div></section>
<section class="book"><form class="wrap" id="bookform" novalidate data-cfg='${JSON.stringify(cfg)}' data-f="${esc(JSON.stringify(f))}">
<div class="cal"><div class="calhead"><button type="button" class="arr" id="prevm" aria-label="${f.prevM}"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><p id="calhint" aria-live="polite">${f.pick}</p><button type="button" class="arr" id="nextm" aria-label="${f.nextM}"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div><div class="months" id="months"></div><p class="err" id="e-dates" hidden>${f.eDates}</p></div>
<div class="side">
<div class="picked"><div><span>${f.arrive}</span><b id="o-from">–</b></div><div><span>${f.leave}</span><b id="o-to">–</b></div></div>
<div class="guests"><span id="gl">${f.guests}</span><div role="group" aria-labelledby="gl"><button type="button" id="gless" aria-label="${f.less}">−</button><output id="gnum">4</output><button type="button" id="gmore" aria-label="${f.more}">+</button></div></div>
<label for="name">${f.name}<input id="name" name="name" autocomplete="name" aria-describedby="e-name"></label><p class="err" id="e-name" hidden>${f.eName}</p>
<label for="email">${f.email}<input id="email" name="email" type="email" autocomplete="email" aria-describedby="e-email"></label><p class="err" id="e-email" hidden>${f.eEmail}</p>
<label for="phone">${f.phone}<input id="phone" name="phone" type="tel" autocomplete="tel"></label>
<label for="msg">${f.msg}<textarea id="msg" name="msg" rows="3" placeholder="${f.msgHint}"></textarea></label>
<button class="btn" id="send">${f.send}</button><p class="err" id="e-send" role="alert" hidden>${f.eSend}</p></div></form>
<div class="wrap done" id="done" tabindex="-1" hidden><h2></h2><p></p><dl class="facts"></dl><button type="button" class="btn line" id="again">${f.again}</button></div></section>`; }
  }[k]();
  const html = `<!DOCTYPE html>
<html lang="${l}"><head><meta charset="utf-8"><title>${s.title[k]}</title>
<meta name="description" content="${esc(s.desc[k])}">${l === 'en' && k === 'home' ? '\n<meta name="claude:search" content="Website for a log cabin rental at Ruka in Finnish Lapland. Opens on a full-screen night photo of the cabin; scrolling lights the windows one by one and then starts northern lights, shows the rooms one by one, a simple map of distances to the slopes and shop, and lets a visitor send an inquiry with dates and group size. Light, simple pages with one deep red accent, in English, Finnish and Swedish.">' : ''}
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="theme-color" content="#fbfaf8">
${langs.map(x => `<link rel="alternate" hreflang="${x}" href="${url(k, x)}">`).join('')}
<link rel="preload" href="${up}assets/fonts/mona.woff2" as="font" type="font/woff2" crossorigin>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%239c1c28'/%3E%3Ctext x='16' y='23' font-family='sans-serif' font-weight='700' font-size='19' fill='%23fff' text-anchor='middle'%3E27%3C/text%3E%3C/svg%3E">
<link rel="stylesheet" href="${up}assets/style.css?v=${v}"><script>document.documentElement.classList.add('js')</script></head>
<body class="p-${k}"><a class="skip" href="#main">${s.skip}</a>
<header class="head"><a class="logo" href="${url('home')}">Keloruka 27</a>
<nav class="nav" id="nav" aria-label="${s.navLabel}">${['home', 'cabin', 'ruka'].map(x => `<a href="${url(x)}"${x === k ? ' aria-current="page"' : ''}>${s.nav[x]}</a>`).join('')}<span class="langs" role="group" aria-label="${s.langLabel}">${langs.map(x => `<a href="${url(k, x)}" lang="${x}" hreflang="${x}" aria-label="${S[x].langName}"${x === l ? ' aria-current="true"' : ''}>${x.toUpperCase()}</a>`).join('')}</span></nav>
${btn('book', s.nav.book, 'small')}<button type="button" class="burger" aria-expanded="false" aria-controls="nav">${s.menu}</button></header>
<main id="main">${body}</main>
<footer class="foot"><div class="wrap"><a class="logo" href="${url('home')}">Keloruka 27</a><p>${s.footer}</p><nav aria-label="${s.navLabel} 2">${['home', 'cabin', 'ruka', 'book'].map(x => `<a href="${url(x)}">${s.nav[x]}</a>`).join('')}</nav></div></footer>
<dialog class="box"><img alt=""><button type="button" class="btn small">${s.close}</button></dialog>
<script src="${up}assets/app.js?v=${v}"></script></body></html>`;
  fs.mkdirSync(path.join(out, dir), { recursive: true }); fs.writeFileSync(path.join(out, dir, pages[l][k]), html);
}
console.log('built 12 pages');
