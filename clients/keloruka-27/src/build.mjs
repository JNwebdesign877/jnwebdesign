// node src/build.mjs  -> writes the 12 pages into site/
import fs from 'node:fs'; import path from 'node:path';
import { S, pages } from './strings.mjs'; import { mapSvg, places } from './map.mjs'; import { sceneSvg } from './scenes.mjs';
const root = path.join(import.meta.dirname, '..'), out = path.join(root, 'site');
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'src/config.json')));
const photos = JSON.parse(fs.readFileSync(path.join(root, 'src/photos.json')));
const langs = ['fi', 'en', 'sv'];
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const v = Date.now().toString(36);
for (const l of langs) for (const k of ['home', 'cabin', 'ruka', 'book']) {
  const s = S[l], up = l === 'fi' ? '' : '../', dir = l === 'fi' ? '' : l + '/';
  const url = (kk, ll = l) => { const f = (ll === 'fi' ? '' : ll + '/') + pages[ll][kk]; return ll === l ? pages[l][kk] : up + f; };
  const pic = (slot, o = {}) => {
    const p = photos[slot];
    if (!p) return `<div class="ph" role="img" aria-label="${esc(s.alt[slot] ?? slot)}"><span>${s.ph}</span></div>`;
    const alt = p.alt?.[l] ?? s.alt[slot.replace('c-', '')] ?? '';
    const img = `<img src="${up}assets/img/${p.file}-1600.jpg" srcset="${up}assets/img/${p.file}-900.jpg 900w, ${up}assets/img/${p.file}-1600.jpg ${p.w}w" sizes="${o.sizes ?? '100vw'}" width="${p.w}" height="${p.h}" alt="${esc(alt)}"${p.pos ? ` style="object-position:${p.pos}"` : ''}${o.eager ? ' fetchpriority="high"' : ' loading="lazy"'}>`;
    return p.m ? `<picture><source media="(max-width:860px)" srcset="${up}assets/img/${p.m}-900.jpg 900w, ${up}assets/img/${p.m}-1600.jpg 1536w" sizes="100vw">${img}</picture>` : img;
  };
  const plate = `<span class="plate" aria-hidden="true">27</span>`;
  const btn = (kk, t, c = '') => `<a class="btn ${c}" href="${url(kk)}">${t}</a>`;
  const placeList = tag => `<ol class="places">${places.map(p => `<li><${tag} ${tag === 'button' ? 'type="button" aria-pressed="false" ' : ''}class="place" data-place="${p.id}"><b>${s.places[p.id][0]}</b><i>${s.about} ${p.m} m</i><small>${s.places[p.id][1]}</small></${tag}></li>`).join('')}</ol>`;
  const facts = `<dl class="facts">${s.facts.map(f => `<div><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join('')}</dl>`;
  const price = `<section class="price logs"><div class="wrap"><div><h2>${s.priceTitle}</h2><p>${s.priceText}</p></div>${btn('book', s.bookCta)}</div></section>`;
  const rooms = ['outside', 'living', 'kitchen', 'sauna', 'bedroom'];
  const shot = (slot, sizes = '(max-width:860px) 90vw, 420px', c = '') => { const p = photos[slot], a = p.alt?.[l] ?? s.alt[slot.replace('c-', '')]; return `<button type="button" class="shot ${c}" data-full="${up}assets/img/${p.file}-1600.jpg" aria-label="${esc(a)}. ${s.zoom}" style="--r:${(p.w / p.h).toFixed(4)}">${pic(slot, { sizes })}</button>`; };
  const shots = (...x) => `<div class="shots">${x.map(y => shot(y)).join('')}</div>`;
  const body = {
    home: () => `
<section class="walk" aria-label="${s.walkLabel}"><div class="stage">
${rooms.map((r, i) => `<div class="layer" data-room="${r}">${sceneSvg(r, esc(s.walk[r][0]))}</div>`).join('\n')}
<div class="layer layer-map" data-room="map"><div class="cam">${mapSvg(esc(s.mapLabel))}</div><canvas class="snow" aria-hidden="true"></canvas></div>
<div class="door" aria-hidden="true"><div class="leaf"></div></div>
<div class="caps">${[...rooms, 'map'].map((r, i) => `<div class="cap${i && r !== 'map' ? ' has' : ''}" data-cap="${r}">${i && r !== 'map' ? shot(r, '240px') : ''}<div>${i ? `<h2>${s.walk[r][0]}</h2>` : `<h1>${s.walk[r][0]}</h1>`}<p>${s.walk[r][1]}</p>${i ? '' : btn('book', s.bookCta)}${r === 'map' ? placeList('div') + `<p class="note">${s.mapNote}</p>` : ''}</div></div>`).join('')}</div>
<nav class="tabs" aria-label="${s.roomsLabel}">${[...rooms, 'map'].map(r => `<button type="button" data-go="${r}">${s.tab[r]}</button>`).join('')}</nav>
</div></section>
<section class="story"><div class="wrap two"><div><h2>${s.homeTitle}</h2><p class="lead">${s.homeText}</p>${btn('cabin', s.cabinCta, 'line')}<div class="still">${shot('outside', '(max-width:860px) 92vw, 600px')}</div></div><div><h3>${s.factsTitle}</h3>${facts}</div></div></section>
${price}`,
    cabin: () => {
      const G = { 'c-living': ['c-living', 'living'], 'c-dining': ['c-dining'], 'c-kitchen': ['c-kitchen', 'c-kitchen2'], 'c-sauna': ['c-sauna', 'c-shower'], 'c-porch': ['c-porch', 'c-porch2'] };
      const g = Object.keys(photos).filter(x => photos[x].gallery);
      return `
<section class="top"><div class="wrap"><h1>${s.cabinH}</h1><p class="lead">${s.cabinIntro}</p></div></section>
${s.rooms.map((r, i) => `<section class="room r${i}">${shots(...G[r[0]])}<div><h2>${r[1]}</h2><p>${r[2]}</p></div></section>`).join('\n')}
<section class="beds logs"><div class="wrap"><div class="bedtop"><div><h2>${s.bedsTitle}</h2><p class="lead">${s.bedsText}</p></div>${shots('bed-double', 'bed-twin')}</div>
<ol class="doors">${[1, 2, 3, 4, 5].map(n => `<li class="${n === 5 ? 'own' : ''}"><div class="mini"><svg viewBox="0 0 60 70" aria-hidden="true"><path d="M6 66V14q0-6 6-6h36q6 0 6 6v52M6 56h48M6 38h48" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 24h15v11H12zM33 24h15v11H33z" fill="currentColor"/></svg></div><b>${s.room} ${n}</b><span>${s.two}</span>${n === 5 ? `<em>${s.own}</em>` : ''}</li>`).join('')}</ol>
<p class="xtra"><b>+ 2 × ${s.extra.toLowerCase()}</b> ${s.extraNote}</p></div></section>
${g.length ? `<section class="gal"><div class="wrap galhead"><h2>${s.galleryTitle}</h2><div><button type="button" class="arr" data-dir="-1" aria-label="${s.prev}"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" class="arr" data-dir="1" aria-label="${s.next}"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div></div><div class="strip" tabindex="0" role="group" aria-label="${s.galleryTitle}">${g.map(x => shot(x, '(max-width:860px) 80vw, 620px')).join('')}</div></section>` : ''}
<section class="story"><div class="wrap two"><h2>${s.factsTitle}</h2>${facts}</div></section>
${price}`;
    },
    ruka: () => `
<section class="tapmap"><div class="cam-box"><div class="cam">${mapSvg(esc(s.mapLabel))}</div><canvas class="snow" aria-hidden="true"></canvas></div>
<div class="panel"><h1>${s.rukaH}</h1><p>${s.rukaIntro}</p>${placeList('button')}<p class="note">${s.mapNote}</p></div></section>
<section class="area"><div class="wrap"><h2>${s.areaTitle}</h2><ul class="three">${s.area.map(a => `<li><h3>${a[0]}</h3><p>${a[1]}</p></li>`).join('')}</ul><p class="note">${s.areaSource}</p></div></section>
<section class="story"><div class="wrap two"><div><h2>${s.arriveTitle}</h2><p class="lead">${s.address}</p><a class="btn line" href="https://www.google.com/maps/search/?api=1&amp;query=66.166116,29.137218" target="_blank" rel="noopener">${s.mapsLink}</a></div><dl class="facts wide">${s.arrive.map(a => `<div><dt>${a[0]}</dt><dd>${a[1]}</dd></div>`).join('')}</dl></div></section>
${price}`,
    book: () => { const f = s.f; return `
<section class="top"><div class="wrap"><h1>${s.bookH}</h1><p class="lead">${s.bookIntro}</p></div></section>
<section class="book"><form class="wrap" id="bookform" novalidate data-cfg='${JSON.stringify(cfg)}' data-f="${esc(JSON.stringify(f))}">
<div class="cal"><div class="calhead"><button type="button" class="arr" id="prevm" aria-label="${f.prevM}"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><p id="calhint" aria-live="polite">${f.pick}</p><button type="button" class="arr" id="nextm" aria-label="${f.nextM}"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div><div class="months" id="months"></div><p class="err" id="e-dates" hidden>${f.eDates}</p></div>
<div class="side">
<div class="picked"><div><span>${f.arrive}</span><b id="o-from">–</b></div><div><span>${f.leave}</span><b id="o-to">–</b></div></div>
<div class="guests"><span id="gl">${f.guests}</span><div role="group" aria-labelledby="gl"><button type="button" id="gless" aria-label="${f.less}">−</button><output id="gnum">4</output><button type="button" id="gmore" aria-label="${f.more}">+</button></div></div>
<div class="sum" id="sum" hidden><b id="sumprice"></b><span id="sumnights"></span><small>${f.priceNote}</small></div>
<label for="name">${f.name}<input id="name" name="name" autocomplete="name" aria-describedby="e-name"></label><p class="err" id="e-name" hidden>${f.eName}</p>
<label for="email">${f.email}<input id="email" name="email" type="email" autocomplete="email" aria-describedby="e-email"></label><p class="err" id="e-email" hidden>${f.eEmail}</p>
<label for="phone">${f.phone}<input id="phone" name="phone" type="tel" autocomplete="tel"></label>
<label for="msg">${f.msg}<textarea id="msg" name="msg" rows="3" placeholder="${f.msgHint}"></textarea></label>
<button class="btn" id="send">${f.send}</button><p class="err" id="e-send" role="alert" hidden>${f.eSend}</p></div></form>
<div class="wrap done" id="done" tabindex="-1" hidden><h2></h2><p></p><dl class="facts"></dl><button type="button" class="btn line" id="again">${f.again}</button></div></section>`; }
  }[k]();
  const html = `<!DOCTYPE html>
<html lang="${l}"><head><meta charset="utf-8"><title>${s.title[k]}</title>
<meta name="description" content="${esc(s.desc[k])}">${l === 'fi' && k === 'home' ? '\n<meta name="claude:search" content="Website for a log cabin rental at Ruka in Finnish Lapland. Scroll to walk through the cabin room by room and out to an animated winter map, then send a booking request with dates and group size. Warm pine tones, in Finnish, English and Swedish.">' : ''}
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="theme-color" content="#e4b473">
${langs.map(x => `<link rel="alternate" hreflang="${x}" href="${url(k, x)}">`).join('')}
<link rel="preload" href="${up}assets/fonts/podkova.woff2" as="font" type="font/woff2" crossorigin>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%232b170d'/%3E%3Ctext x='16' y='23' font-family='serif' font-weight='700' font-size='19' fill='%23e4b473' text-anchor='middle'%3E27%3C/text%3E%3C/svg%3E">
<link rel="stylesheet" href="${up}assets/style.css?v=${v}"></head>
<body class="p-${k}"><a class="skip" href="#main">${s.skip}</a>
<header class="head"><a class="logo" href="${url('home')}" aria-label="Keloruka 27">${plate}<span>Keloruka</span></a>
<nav class="nav" id="nav" aria-label="${s.navLabel}">${['home', 'cabin', 'ruka'].map(x => `<a href="${url(x)}"${x === k ? ' aria-current="page"' : ''}>${s.nav[x]}</a>`).join('')}<span class="langs" role="group" aria-label="${s.langLabel}">${langs.map(x => `<a href="${url(k, x)}" lang="${x}" hreflang="${x}" aria-label="${S[x].langName}"${x === l ? ' aria-current="true"' : ''}>${x.toUpperCase()}</a>`).join('')}</span></nav>
${btn('book', s.nav.book, 'small')}<button type="button" class="burger" aria-expanded="false" aria-controls="nav">${s.menu}</button></header>
<main id="main">${body}</main>
<footer class="foot logs"><div class="wrap"><a class="logo" href="${url('home')}">${plate}<span>Keloruka</span></a><p>${s.footer}</p><nav aria-label="${s.navLabel} 2">${['home', 'cabin', 'ruka', 'book'].map(x => `<a href="${url(x)}">${s.nav[x]}</a>`).join('')}</nav></div></footer>
<dialog class="box"><img alt=""><button type="button" class="btn small">${s.close}</button></dialog>
<script src="${up}assets/app.js?v=${v}"></script></body></html>`;
  fs.mkdirSync(path.join(out, dir), { recursive: true }); fs.writeFileSync(path.join(out, dir, pages[l][k]), html);
}
console.log('built 12 pages');
