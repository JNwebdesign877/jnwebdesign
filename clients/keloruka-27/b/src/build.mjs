// node b/src/build.mjs  -> writes version B (12 pages, English first) into b/site/
import fs from 'node:fs'; import path from 'node:path';
import { S } from '../../src/strings.mjs'; import { places } from '../../src/map.mjs'; import { B, words, pages } from './strings.mjs';
const root = path.join(import.meta.dirname, '..'), out = path.join(root, 'site'), shared = path.join(root, '..', 'src');
const read = f => fs.readFileSync(path.join(shared, f), 'utf8'), cfg = JSON.parse(read('config.json')), photos = JSON.parse(read('photos.json')), sky = read('sky.txt');
const langs = ['en', 'fi', 'sv'], esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;'), v = Date.now().toString(36);
for (const l of langs) for (const k of ['home', 'cabin', 'ruka', 'book']) {
  const s = S[l], t = B[l], up = l === 'en' ? '' : '../', dir = l === 'en' ? '' : l + '/';
  const url = (kk, ll = l) => ll === l ? pages[l][kk] : up + (ll === 'en' ? '' : ll + '/') + pages[ll][kk];
  const pic = (slot, sizes, eager) => { const p = photos[slot], alt = p.alt?.[l] ?? s.alt[slot.replace('c-', '')] ?? ''; return `<img src="${up}assets/img/${p.file}-1600.jpg" srcset="${up}assets/img/${p.file}-900.jpg 900w, ${up}assets/img/${p.file}-1600.jpg ${p.w}w" sizes="${sizes}" width="${p.w}" height="${p.h}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}>`; };
  const btn = (kk, x, c = '') => `<a class="btn ${c}" href="${url(kk)}">${x}</a>`;
  const word = (w, tag = 'p') => `<${tag} class="word" lang="fi" style="--n:${w.length}">${w}</${tag}>`;
  const top = (w, m, x) => `<section class="top"><div class="wrap">${word(w)}<h1>${m}</h1><p class="lead">${x}</p></div></section>`;
  const dist = `<ul class="dist">${places.map(p => `<li><b>${p.m} m</b>${s.places[p.id][0]}</li>`).join('')}</ul>`;
  const facts = `<dl class="facts">${s.facts.map(f => `<div><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join('')}</dl>`;
  const ask = `<section class="ask"><div class="wrap"><h2>${s.askTitle}</h2><p>${s.askText}</p>${btn('book', s.bookCta)}</div></section>`;
  const cap = w => `<div class="cap"><h2>${t.words[w][0]}</h2><p>${t.words[w][1]}</p>`;
  const body = {
    home: () => `
<div class="journey"><div class="view"><div class="track">
<section class="panel open" data-t="15:30"><div class="say"><h1>${t.h1}</h1>${t.intro.map(x => `<p>${x}</p>`).join('')}<div class="go">${btn('book', s.bookCta)}<p class="hint" aria-hidden="true">${t.hint}<svg viewBox="0 0 24 24"><path d="M12 5v14M6 13l6 6 6-6"/></svg></p></div></div><div class="big">${pic('g-talvi', '(max-width:800px) 100vw, 50vw', true)}</div><canvas class="snow" aria-hidden="true"></canvas></section>
${words.map(x => `<section class="panel ${x.full ? 'full' : x.end ? 'end' : x.list ? 'list' : 'two'} w-${x.t.slice(0, 2)}${x.end ? 'e' : ''}" data-t="${x.t}" data-w="${x.w}">${x.full ? `<div class="stage">${pic(x.full, 'max(100vw, 134vh)')}<canvas class="aurora" data-sky="${sky}" aria-hidden="true"></canvas></div>` : ''}${x.w === 'löyly' ? '<div class="steam" aria-hidden="true"><i></i><i></i><i></i></div>' : ''}${x.w === 'takka' ? '<div class="fire" aria-hidden="true"></div>' : ''}${word(x.w)}${x.a ? `<div class="ph a">${pic(x.a, '(max-width:800px) 66vw, 34vw')}</div>` : ''}${x.b ? `<div class="ph b">${pic(x.b, '26vw')}</div>` : ''}${x.c ? `<div class="ph c">${pic(x.c, '(max-width:800px) 90vw, 46vw')}</div>` : ''}${cap(x.w)}${x.end ? btn('book', s.bookCta) : ''}</div>${x.list ? dist : ''}</section>`).join('\n')}
</div><nav class="time" aria-label="${t.story}"><b class="clock" aria-hidden="true">15:30</b><div class="dots">${words.map(x => `<button type="button" data-w="${x.w}" aria-label="${t.goTo}: ${x.w}"><span lang="fi">${x.w}</span></button>`).join('')}</div></nav></div></div>`,
    cabin: () => {
      const G = [['c-living', 'living'], ['c-dining'], ['c-kitchen', 'c-kitchen2'], ['c-sauna', 'c-shower'], ['c-porch', 'c-porch2'], ['bed-double', 'bed-twin']], rows = [...s.rooms.map(r => r.slice(1)), s.bedNames];
      return `${top(t.cabinW, t.cabinM, t.cabinT)}
<section class="rooms"><div class="wrap">${rows.map((r, i) => `<article class="room"><div class="shots">${G[i].map(x => `<div style="--r:${(photos[x].w / photos[x].h).toFixed(3)}">${pic(x, '(max-width:800px) 46vw, 420px', !i)}</div>`).join('')}</div><div><h2>${r[0]}</h2><p>${r[1]}</p></div></article>`).join('\n')}</div></section>
<section class="more"><div class="wrap split"><div><h2>${s.bedsTitle}</h2><p>${s.bedsText}</p></div>${facts}</div></section>${ask}`;
    },
    ruka: () => `${top(t.rukaW, t.rukaM, t.rukaT)}
<section class="more"><div class="wrap split"><h2>${t.near}</h2>${dist}</div></section>
<section class="more"><div class="wrap split"><h2>${t.seasonsH}</h2><dl class="facts text">${t.seasons.map(a => `<div><dt>${a[0]}</dt><dd>${a[1]}</dd></div>`).join('')}</dl></div></section>
<section class="more"><div class="wrap split"><h2>${s.arriveTitle}</h2><div><dl class="facts text">${s.arrive.map(a => `<div><dt>${a[0]}</dt><dd>${a[1]}</dd></div>`).join('')}</dl><p class="addr">${s.address}<br><a href="https://www.google.com/maps/search/?api=1&amp;query=66.166116,29.137218" target="_blank" rel="noopener">${s.mapsLink}</a></p></div></div></section>
<section class="more"><div class="wrap split"><h2>${s.areaTitle}</h2><div><dl class="facts text">${s.area.map(a => `<div><dt>${a[0]}</dt><dd>${a[1]}</dd></div>`).join('')}</dl><p class="note">${t.src}</p></div></div></section>${ask}`,
    book: () => { const f = s.f; return `
${top(t.bookW, s.bookH, s.bookIntro)}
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
<html lang="${l}"><head><meta charset="utf-8"><title>${k === 'home' ? t.title : s.title[k]}</title>
<meta name="description" content="${esc(k === 'home' ? t.desc : s.desc[k])}">${l === 'en' && k === 'home' ? '\n<meta name="claude:search" content="Second design for a log cabin rental site at Ruka, near the Arctic Circle. A sideways scroll through one evening at the cabin in ten Finnish words such as löyly and revontulet, with northern lights over the real cabin, in English, Finnish and Swedish.">' : ''}
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="theme-color" content="#a9b4ca">
${langs.map(x => `<link rel="alternate" hreflang="${x}" href="${url(k, x)}">`).join('')}
<link rel="preload" href="${up}assets/fonts/ysabeau.woff2" as="font" type="font/woff2" crossorigin>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' fill='%238f1626'/%3E%3Ctext x='16' y='23' font-family='sans-serif' font-weight='700' font-size='19' fill='%23fff' text-anchor='middle'%3E27%3C/text%3E%3C/svg%3E">
<link rel="stylesheet" href="${up}assets/style.css?v=${v}"><script>document.documentElement.classList.add('js');if(matchMedia('(prefers-reduced-motion:reduce),(max-height:500px)').matches)document.documentElement.classList.add('calm')</script></head>
<body class="p-${k}"><a class="skip" href="#main">${s.skip}</a>
<header class="head"><a class="logo" href="${url('home')}">Keloruka 27</a>
<nav class="nav" id="nav" aria-label="${s.navLabel}">${['home', 'cabin', 'ruka'].map(x => `<a href="${url(x)}"${x === k ? ' aria-current="page"' : ''}>${s.nav[x]}</a>`).join('')}<span class="langs" role="group" aria-label="${s.langLabel}">${langs.map(x => `<a href="${url(k, x)}" lang="${x}" hreflang="${x}"${x === l ? ' aria-current="true"' : ''}>${x.toUpperCase()}</a>`).join('')}</span></nav>
${btn('book', s.nav.book, 'small')}<button type="button" class="burger" aria-expanded="false" aria-controls="nav">${s.menu}</button></header>
<main id="main">${body}</main>
<footer class="foot"><div class="wrap"><a class="logo" href="${url('home')}">Keloruka 27</a><p>${s.footer}</p><nav aria-label="${s.navLabel} 2">${['home', 'cabin', 'ruka', 'book'].map(x => `<a href="${url(x)}">${s.nav[x]}</a>`).join('')}</nav></div></footer>
<script src="${up}assets/app.js?v=${v}"></script></body></html>`;
  fs.mkdirSync(path.join(out, dir), { recursive: true }); fs.writeFileSync(path.join(out, dir, pages[l][k]), html);
}
console.log('built 12 pages');
