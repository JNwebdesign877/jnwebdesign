/* JN design: scroll scenes, page wipe, menu and the contact form.
   One file for every page. Each part runs only when its elements are on the page. */
(function () {
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const root = document.documentElement, body = document.body;
const reduce = root.classList.contains('rm'); /* set in the page head; ?motion=1 forces motion on */
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const ease = t => 1 - (1 - t) ** 3, inout = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, seg = (p, a, b) => clamp((p - a) / (b - a));
const view = (body.className.match(/\bv-(\w+)/) || [])[1] || 'plain';
const store = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } };

/* ---------- page wipe between pages ---------- */
const wipe = $('#wipe');
const lift = () => { if (!root.classList.contains('wiping')) return; requestAnimationFrame(() => requestAnimationFrame(() => { wipe.classList.add('out'); root.classList.remove('wiping'); })); };
lift();
wipe.addEventListener('transitionend', () => { if (wipe.classList.contains('out')) wipe.classList.remove('out'); });
addEventListener('pageshow', e => { if (e.persisted) { wipe.classList.remove('in', 'out'); root.classList.remove('wiping'); } });
const go = href => {
  if (reduce) { location.href = href; return; }
  store('jn-wipe', '1');
  wipe.classList.remove('out'); wipe.classList.add('in');
  setTimeout(() => { location.href = href; }, 560);
};
document.addEventListener('click', e => {
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest('a[href]');
  if (!a || a.target || a.hasAttribute('download')) return;
  const u = new URL(a.href, location.href);
  if (!/^https?:$/.test(u.protocol) || u.origin !== location.origin || /\/demos\//.test(u.pathname)) return;
  if (u.pathname === location.pathname && u.search === location.search) return; /* same page: anchors scroll */
  e.preventDefault(); go(u.href);
});

/* ---------- split headline text into letters ---------- */
let ci = 0;
$$('[data-split]').forEach(el => {
  el.innerHTML = el.textContent.split(/([  ])/).map(wd => /^[  ]$/.test(wd) ? '<span class="ch sp"> </span>' : wd ? `<span class="wd">${[...wd].map(c => `<span class="ch" style="--i:${ci++}">${c}</span>`).join('')}</span>` : '').join('');
});
const sayP = $('#sayP');
if (sayP) [...sayP.childNodes].forEach(n => {
  if (n.nodeType !== 3) return;
  const f = document.createDocumentFragment();
  n.textContent.split(/(\s+)/).forEach(t => { if (!t) return; if (/^\s+$/.test(t)) f.append(t); else { const s = document.createElement('span'); s.className = 'w'; s.textContent = t; f.append(s); } });
  n.replaceWith(f);
});
const sayW = $$('#sayP .w');

/* home strip: repeat the photos and the tape words so they loop */
const track = $('#track'), tape = $('#tape'), tapeRow = $('#tapeRow');
if (track) track.innerHTML = track.innerHTML.repeat(3);
if (tapeRow) {
  const star = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2c.6 4.9 3.1 7.4 8 8-4.9.6-7.4 3.1-8 8-.6-4.9-3.1-7.4-8-8 4.9-.6 7.4-3.1 8-8z"/></svg>';
  const words = $$('#tapeRow span').map(s => s.textContent);
  tapeRow.innerHTML = Array(4).fill(words).flat().map(w => `<span>${w}${star}</span>`).join('');
}

const clock = $('#clock');
if (clock) { const tick = () => { try { clock.textContent = 'Helsinki · ' + new Date().toLocaleTimeString('en-GB', { timeZone: 'Europe/Helsinki', hour: '2-digit', minute: '2-digit' }); } catch (e) {} }; tick(); setInterval(tick, 30000); }

/* ---------- pointer ---------- */
let px = innerWidth / 2, py = innerHeight / 2, mx = 0, my = 0;
addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; mx = px / innerWidth * 2 - 1; my = py / innerHeight * 2 - 1; }, { passive: true });

/* ---------- WebGL liquid background (home and work) ---------- */
let glDraw = () => {};
const cv = $('#gl');
const gl = (view === 'home' || view === 'work') && cv && getComputedStyle(cv).display !== 'none' ? cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' }) : null;
if (gl) {
  const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const fs = `precision mediump float;uniform vec2 r;uniform float t;uniform vec2 m;uniform float s;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p*=2.02;a*=.5;}return v;}
  void main(){vec2 uv=gl_FragCoord.xy/r;vec2 p=uv*vec2(r.x/r.y,1.)*1.3;float T=t*.035;
   vec2 q=vec2(fb(p+T),fb(p+vec2(5.2,1.3)-T));
   vec2 mm=m*vec2(r.x/r.y,1.)*1.3;float d=length(p-mm);
   vec2 w=vec2(fb(p+4.*q+vec2(1.7,9.2)+T*1.5),fb(p+4.*q+vec2(8.3,2.8)));
   float f=fb(p+4.*w+.6*exp(-d*1.6)*vec2(sin(t),cos(t)));
   vec3 night=vec3(.039,.063,.141),navy=vec3(.078,.137,.31),cob=vec3(.184,.333,.878),soft=vec3(.68,.74,.94);
   vec3 c=mix(night,navy,smoothstep(.3,.8,f)*.8);
   c=mix(c,cob,smoothstep(.6,1.,f*length(w))*.28);
   c+=soft*.04*smoothstep(.8,1.1,f+length(q)*.3);
   c+=cob*.10*exp(-d*1.6);
   c=mix(night,c,s);
   c*=1.-.35*length(uv-.5);
   gl_FragColor=vec4(c,1.);}`;
  const sh = (t, src) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = k => gl.getUniformLocation(pr, k), ur = U('r'), ut = U('t'), um = U('m'), us = U('s');
  const scale = innerWidth < 760 ? .35 : .5;
  const size = () => { cv.width = Math.round(innerWidth * scale); cv.height = Math.round(innerHeight * scale); gl.viewport(0, 0, cv.width, cv.height); }; size(); addEventListener('resize', size);
  let gmx = .5, gmy = .5;
  glDraw = (t, strength) => { gmx = lerp(gmx, px / innerWidth, .05); gmy = lerp(gmy, 1 - py / innerHeight, .05); gl.uniform2f(ur, cv.width, cv.height); gl.uniform1f(ut, t); gl.uniform2f(um, gmx, gmy); gl.uniform1f(us, strength); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  glDraw(3, 1);
}

/* ---------- hero stickers you can throw ---------- */
const stage = $('#stage');
let zTop = 10;
const sts = $$('.st').map(el => ({ el, x: 0, y: 0, vx: 0, vy: 0, r: +el.dataset.r, vr: 0, drag: false, home: { x: 0, y: 0 }, ph: Math.random() * 6 }));
const placeStickers = () => {
  if (!stage) return;
  const W = stage.clientWidth, H = stage.clientHeight, phone = innerWidth <= 760;
  sts.forEach(s => {
    const d = s.el.dataset;
    if (d.w) s.el.style.width = phone ? (+d.mw * W) + 'px' : `min(${d.w}vw,${d.w * 14.4}px)`;
    s.home.x = (phone ? +d.mx : +d.x) * W; s.home.y = phone ? Math.max(0, Math.min(+d.my, H - s.el.offsetHeight - 16)) : +d.y * H;
    if (!s.moved) { s.x = s.home.x; s.y = s.home.y; }
    s.el.style.transform = `translate(${s.x}px,${s.y}px) rotate(${s.r}deg)`;
  });
};
placeStickers(); addEventListener('resize', placeStickers);
sts.forEach(s => {
  let lx, ly, lt;
  s.el.addEventListener('pointerdown', e => { s.el.setPointerCapture(e.pointerId); s.drag = true; s.moved = true; lx = e.clientX; ly = e.clientY; lt = performance.now(); s.vx = s.vy = 0; s.el.style.zIndex = ++zTop; });
  s.el.addEventListener('pointermove', e => { if (!s.drag) return; const now = performance.now(), dt = Math.max(8, now - lt); const dx = e.clientX - lx, dy = e.clientY - ly; s.x += dx; s.y += dy; s.vx = dx / dt * 16; s.vy = dy / dt * 16; s.vr = s.vx * .4; lx = e.clientX; ly = e.clientY; lt = now; });
  const up = () => { s.drag = false; }; s.el.addEventListener('pointerup', up); s.el.addEventListener('pointercancel', up);
});

/* letters that lean away from the pointer */
const heroCh = $$('.hero .ch:not(.sp)'), endCh = $$('.end .ch:not(.sp)');
const charField = (list, radius, power, mode) => {
  list.forEach(c => {
    const r = c.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2, dx = cx - px, dy = cy - py, d = Math.hypot(dx, dy), k = Math.max(0, 1 - d / radius);
    if (mode === 'lift') c.style.transform = k ? `translateY(${-k * power}px) rotate(${dx / d * k * 10 || 0}deg) scale(${1 + k * .12})` : '';
    else c.style.transform = k ? `translate(${dx / d * k * power}px,${dy / d * k * power}px) rotate(${dx / d * k * 25}deg)` : '';
  });
};

/* ---------- custom cursor ---------- */
const cur = $('#cur'), ring = $('#ring'), ringT = $('#ringT');
let rx = px, ry = py;
document.addEventListener('pointerover', e => {
  const t = e.target.closest('.st,.tile,.mag');
  ring.classList.toggle('big', !!t);
  if (t) ringT.textContent = t.matches('.st') ? ring.dataset.drag : t.matches('.tile') ? ring.dataset.open : ring.dataset.hi;
});

/* ---------- magnetic button with confetti ---------- */
const mag = $('#mag'), magS = mag && mag.querySelector('span'), fx = $('#fx'), cx2 = fx.getContext('2d');
let bits = [];
const sizeFx = () => { fx.width = innerWidth; fx.height = innerHeight; }; sizeFx(); addEventListener('resize', sizeFx);
if (mag && !reduce) mag.addEventListener('click', e => {
  e.preventDefault();
  const r = mag.getBoundingClientRect(), ox = r.left + r.width / 2, oy = r.top + r.height / 2, cols = ['#aebdf0', '#2f55e0', '#ffffff', '#14234f'];
  for (let i = 0; i < 140; i++) { const a = Math.random() * Math.PI * 2, v = 6 + Math.random() * 12; bits.push({ x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6, r: Math.random() * 6, vr: (Math.random() - .5) * .4, w: 6 + Math.random() * 8, h: 4 + Math.random() * 6, c: cols[i % 4], l: 1 }); }
  setTimeout(() => go(mag.href), 700);
});

/* ---------- page entrance: no loading screen, the hero animates straight in ---------- */
requestAnimationFrame(() => body.classList.add('ready'));

/* ---------- smooth wheel scrolling and anchor links ---------- */
const prog = el => { const r = el.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); };
const vis = el => { const r = el.getBoundingClientRect(); return r.bottom > -100 && r.top < innerHeight + 100; };
let sTarget = scrollY, sCur = scrollY, sAnim = false, sSet = -1;
const maxS = () => document.documentElement.scrollHeight - innerHeight;
if (!reduce) {
  addEventListener('wheel', e => {
    if (e.ctrlKey || body.classList.contains('lock')) return;
    if (e.target.closest && e.target.closest('textarea,select')) return;
    e.preventDefault();
    if (!sAnim) { sCur = scrollY; sTarget = scrollY; }
    sTarget = clamp(sTarget + e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1), 0, maxS()); sAnim = true;
  }, { passive: false });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented) return;
    const id = a.getAttribute('href'); if (id === '#' || id === '#main') return;
    const el = id === '#top' ? null : document.querySelector(id); if (id !== '#top' && !el) return;
    e.preventDefault(); if (!sAnim) sCur = scrollY;
    sTarget = el ? clamp(el.getBoundingClientRect().top + scrollY - (view === 'home' ? 0 : 56), 0, maxS()) : 0; sAnim = true;
  });
  addEventListener('keydown', () => { sAnim = false; }); addEventListener('touchstart', () => { sAnim = false; }, { passive: true });
}

/* ---------- menu ---------- */
const menuBtn = $('#menuBtn'), menuEl = $('#menu');
const setMenu = o => {
  root.classList.toggle('menu-open', o);
  menuBtn.setAttribute('aria-expanded', o); menuBtn.setAttribute('aria-label', o ? menuBtn.dataset.close : menuBtn.dataset.open);
  body.classList.toggle('lock', o);
  if (o) menuEl.hidden = false; else setTimeout(() => { if (!root.classList.contains('menu-open')) menuEl.hidden = true; }, 700);
};
menuBtn.addEventListener('click', () => {
  const o = !root.classList.contains('menu-open');
  if (o) { menuEl.hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => setMenu(true))); } else setMenu(false);
});
menuEl.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('menu-open')) { setMenu(false); menuBtn.focus(); } });

/* ---------- elements of each scene ---------- */
const pill = $('#pill'), bar = $('#bar');
const endEl = $('#contact') || $('#wkEnd') || $('#kCta') || $('.sfoot');
const hero = $('#hero'), heroBody = $('#heroBody'), rig = $('#rig'), lid = $('#lid'), scrImgs = $$('#screen img'), phl = $('#phl'), phr = $('#phr'), cap = $('#cap'), show = $('#show'), showCopy = $('.show-copy');
const say = $('#say'), arc = $('#arc'), sec = $('#sec'), pack = $('#packages'), from = $('#from'), proc = $('#process'), steps = $$('.hstep'), pth = $('#pth'), dot = $('#dot');
const work = $('#work'), hz = $('#hz'), tiles = $$('.tile');
const plen = pth ? pth.getTotalLength() : 0; if (pth) pth.style.strokeDasharray = plen;
let lastDemo = 0, lastY = scrollY, vel = 0, tx = 0, tapeX = 0;
const sm = { show: 0, say: 0, work: 0, pack: 0, proc: 0, kh: 0, hl: 0 };
tiles.forEach(t => {
  const f = t.querySelector('.fr');
  t.addEventListener('pointermove', e => { const r = f.getBoundingClientRect(); f.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 14 + 'deg'); f.style.setProperty('--rx', -((e.clientY - r.top) / r.height - .5) * 12 + 'deg'); });
  t.addEventListener('pointerleave', () => { f.style.setProperty('--ry', '0deg'); f.style.setProperty('--rx', '0deg'); });
});

/* ---------- packages page ---------- */
const kHero = $('#kHero'), kFit = $('#kFit'), kHead = $('#kHead'), kCards = $$('.k-pk'), kHl = $('#kHl'), tDays = $('#tDays'), bigday = $('#bigday'), bdNum = $('#bdNum'), dnum = $$('.dnum'), hlH = $('#hlH'), kOthers = $$('#kBento .k-tile:not(#tDays)'), feeN = $('#feeN'), kPhImg = $('#kPhImg'), kLangW = $('#kLangW'), tLang = $('#tLang'), kCtaH = $('#kCtaH'), kSr = $$('[data-sr]');
let kfs = 1, tileFont = 150, tilePad = 40;
const isBig = () => innerWidth > 900 && !reduce;
/* highlights: if a tile's text doesn't fit its box (short or narrow window, longer Finnish/Swedish words), shrink the big type until every tile fits */
const kTiles = $$('#kBento .k-tile');
const tileNeed = t => { const cs = getComputedStyle(t), kids = [...t.children]; if (cs.flexDirection === 'row') return parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + Math.max(...kids.filter(k => !k.classList.contains('k-ph')).map(k => k.offsetHeight)); let h = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.rowGap || 0) * (kids.length - 1); kids.forEach(k => { h += k.classList.contains('k-ph') ? Math.min(k.offsetHeight, 110) : k.offsetHeight; }); return h; };
const fitHl = () => {
  if (!kHl) return; let s = 1; kHl.style.setProperty('--hs', s);
  if (innerWidth <= 900) return;
  while (s > .4 && kTiles.some(t => tileNeed(t) > t.clientHeight + 1)) { s -= .04; kHl.style.setProperty('--hs', s.toFixed(2)); }
};
const sizePk = () => {
  if (!kHero) return;
  fitHl();
  root.classList.toggle('kbig', isBig()); kFit.style.transform = '';
  kfs = isBig() ? Math.min(1, (innerHeight - 64) / kFit.offsetHeight) : 1;
  tilePad = parseFloat(getComputedStyle(tDays).paddingTop); tileFont = parseFloat(getComputedStyle(tDays.querySelector('.k-big')).fontSize);
  if (!isBig()) [kFit, kHead, hlH, ...kCards, ...kCards.map(c => c.querySelector('.k-tx')), ...kCards.map(c => c.querySelector('img'))].forEach(e => { e.style.transform = ''; e.style.opacity = ''; });
};
sizePk(); addEventListener('resize', sizePk);
if (document.fonts) document.fonts.ready.then(sizePk);
const cDays = { a: 90, b: 7, d: 2400, pre: '', t0: null, els: dnum }, cFee = { a: 480, b: 0, d: 2000, pre: '€', t0: null, els: feeN ? [feeN] : [] };
const cnt = (c, startIt, visible, now) => { if (c.t0 == null && startIt) c.t0 = now; if (c.t0 != null && !visible) c.t0 = null; const k = c.t0 == null ? 0 : ease(clamp((now - c.t0) / c.d)); const v = c.pre + Math.round(lerp(c.a, c.b, k)); c.els.forEach(e => { if (e.textContent !== v) e.textContent = v; }); };
const fullIn = el => { const r = el.getBoundingClientRect(); return r.top >= 50 && r.bottom <= innerHeight + 2; }, anyIn = el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
const pkFrame = now => {
  const vh = innerHeight, big = isBig();
  if (big && vis(kHero)) {
    sm.kh = lerp(sm.kh, prog(kHero), .14); const p = sm.kh; kFit.style.transform = `scale(${kfs})`;
    const a = inout(seg(p, 0, .3)); kHead.style.transform = `translateY(${(1 - a) * vh * .24 / kfs}px) scale(${1 + (1 - a) * .12})`;
    kCards.forEach((c, i) => {
      const o = [1, 0, 2][i], k = ease(seg(p, .1 + o * .07, .5 + o * .07));
      c.style.opacity = clamp(k * 2); c.style.transform = `translateY(${(1 - k) * vh * .9 / kfs}px) rotateX(${(1 - k) * 45}deg) rotate(${(1 - k) * (i - 1) * 10}deg) scale(${.86 + .14 * k})`;
      const k2 = ease(seg(p, .36 + o * .05, .78 + o * .05)); c.querySelector('img').style.transform = `translateY(${(1 - k2) * 60}%)`;
      const k3 = ease(seg(p, .48 + o * .05, .72 + o * .05)), t = c.querySelector('.k-tx'); t.style.opacity = k3; t.style.transform = `translateY(${(1 - k3) * 30}px)`;
    });
  }
  if (big && vis(kHl)) {
    sm.hl = lerp(sm.hl, prog(kHl), .14); const p = sm.hl;
    const pr = kHl.querySelector('.pin').getBoundingClientRect(), tr = tDays.getBoundingClientRect(), m = inout(seg(p, .36, .6));
    const L = lerp(-pr.left, tr.left - pr.left, m), T = lerp(56, tr.top - pr.top, m), W = lerp(innerWidth, tr.width, m), H = lerp(vh - 56, tr.height, m), pad = lerp(Math.max(32, innerWidth * .05), tilePad, m);
    Object.assign(bigday.style, { left: L + 'px', top: T + 'px', width: W + 'px', height: H + 'px', borderRadius: lerp(0, 28, m) + 'px', padding: pad + 'px' });
    bdNum.style.fontSize = lerp(Math.min(innerWidth * .34, vh * .5), tileFont, m) + 'px';
    cnt(cDays, p > .02, p > .004, now);
    const h = ease(seg(p, .5, .66)); hlH.style.opacity = h; hlH.style.transform = `translateY(${(1 - h) * 40}px)`;
    kOthers.forEach((el, i) => { const k = ease(seg(p, .55 + i * .06, .78 + i * .06)); el.style.opacity = k; el.style.transform = `translateY(${(1 - k) * 160}px) rotate(${(1 - k) * (i % 2 ? 5 : -5)}deg) scale(${.9 + .1 * k})`; });
    cnt(cFee, ease(seg(p, .55, .78)) > .85, p > .45, now);
    { const k = ease(seg(p, .73, .96)); if (k > .85) kLangW.classList.add('go'); else if (p < .45) kLangW.classList.remove('go'); }
    kPhImg.style.transform = `translateY(${(1 - ease(seg(p, .6, 1))) * 35}%)`;
  }
  if (!big) { cnt(cDays, fullIn(tDays), anyIn(tDays), now); const ft = kOthers[0]; cnt(cFee, fullIn(ft) && +(ft.style.opacity || 1) > .97, anyIn(ft), now); if (fullIn(tLang)) kLangW.classList.add('go'); else if (!anyIn(tLang)) kLangW.classList.remove('go'); }
  kSr.forEach(el => { if (big && el.dataset.sr === 'm') return; const r = el.getBoundingClientRect(); if (r.top > vh + 60 || r.bottom < -60) return; const q = ease(clamp((vh - r.top) / (vh * .45))); el.style.opacity = q; el.style.transform = `translateY(${(1 - q) * 70}px)`; });
  { const r = kCtaH.getBoundingClientRect(), q = clamp((vh - r.top) / (vh * .6)); kCtaH.style.transform = `scale(${.8 + .2 * ease(q)})`; kCtaH.style.opacity = .15 + .85 * q; }
};
if (kHero && reduce) { kLangW.classList.add('go'); dnum.forEach(e => { e.textContent = '7'; }); }

/* ---------- work page: sideways gallery ---------- */
const workFrame = () => {
  if (!work || !vis(work)) return;
  sm.work = lerp(sm.work, prog(work), .1); const max = hz.scrollWidth - innerWidth; hz.style.transform = `translateX(${-sm.work * max}px)`;
  tiles.forEach(tl => { const r = tl.getBoundingClientRect(), c = (r.left + r.width / 2) / innerWidth - .5; tl.querySelector('img').style.transform = `translateX(${-c * 8}%)`; tl.style.transform = `translateY(${Math.abs(c) * 60}px) rotate(${c * -4}deg)`; });
};

/* ---------- home scenes ---------- */
const homeFrame = t => {
  /* opening: hero zooms away, laptop flies in, opens, flips through demos, then zooms into the screen */
  if (show && vis(show)) {
    sm.show = lerp(sm.show, prog(show), .14); const p = sm.show, W = stage.clientWidth, H = stage.clientHeight, ph = innerWidth <= 760;
    const ex = inout(seg(p, 0, .17));
    hero.style.pointerEvents = ex > .25 ? 'none' : ''; hero.style.visibility = ex > .995 ? 'hidden' : 'visible';
    if (ex < .995) {
      sts.forEach((s, i) => {
        if (!s.drag && s.moved) {
          s.vx *= .94; s.vy *= .94; s.vr *= .9; s.x += s.vx; s.y += s.vy; const w = s.el.offsetWidth, h = s.el.offsetHeight;
          if (s.x < -w * .3) { s.x = -w * .3; s.vx *= -.7; } if (s.x > W - w * .7) { s.x = W - w * .7; s.vx *= -.7; } if (s.y < 0) { s.y = 0; s.vy *= -.7; } if (s.y > H - h * .5) { s.y = H - h * .5; s.vy *= -.7; }
        }
        const fl = Math.sin(t * 1.1 + s.ph) * 10, par = (i + 1) * .35, dx = s.x + s.el.offsetWidth / 2 - W / 2, dy = s.y + s.el.offsetHeight / 2 - H * .45, dir = dx > 0 ? 1 : -1;
        const X = s.x + mx * 22 * par + dx * ex * 1.8, Y = s.y + fl + my * 14 * par + dy * ex * 1.8 - ex * H * .15, R = s.r + s.vr + Math.sin(t * .8 + s.ph) * 2 + dir * ex * 35;
        s.el.style.transform = `translate(${X}px,${Y}px) rotate(${R}deg) scale(${1 + ex * 2})`; s.el.style.opacity = 1 - ex * 1.2;
      });
      heroBody.style.transform = `translateY(${-ex * 8}vh) scale(${1 + ex * 2.4})`; heroBody.style.opacity = 1 - ex * 1.4;
      /* calm hero type: no letter lean */
    }
    const rise = ease(seg(p, .005, .25)), open = ease(seg(p, .2, .34)), z = inout(seg(p, .86, 1)), phones = ease(seg(p, .62, .76));
    const cin = seg(p, .07, .15), cout = ph ? 0 : seg(p, .29, .35); showCopy.style.opacity = cin * (1 - cout) * (1 - z); showCopy.style.transform = `translateY(${(1 - cin) * 40 - cout * 60}px)`;
    rig.style.opacity = clamp(rise * 3);
    rig.style.transform = `translateY(${(1 - rise) * 60 + (ph ? 0 : 4) * (1 - z)}vh) scale(${(.4 + .6 * rise) * (1 + z * (ph ? 1.5 : 1.7))}) rotateX(${(1 - rise) * 55 + (1 - open) * 12}deg) rotateZ(${(1 - rise) * -18}deg) rotateY(${mx * 6 * (1 - z)}deg)`;
    lid.style.transform = `rotateX(${-96 * (1 - open)}deg)`;
    const dp = seg(p, .37, .8) * (scrImgs.length - 1);
    scrImgs.forEach((im, i) => { im.style.clipPath = i === 0 ? 'none' : `inset(${(1 - ease(clamp((dp - i + 1) * 1.4))) * 100}% 0 0 0)`; im.style.transform = `scale(${1 + (1 - clamp(dp - i + 1)) * .12}) translateY(${-clamp(dp - i) * 6}%)`; });
    const cd = Math.round(dp);
    if (cd !== lastDemo) { lastDemo = cd; cap.classList.add('sw'); setTimeout(() => { const im = scrImgs[cd]; $('#capN').textContent = cd + 1; $('#capName').textContent = im.dataset.name; $('#capType').textContent = im.dataset.type; cap.classList.remove('sw'); }, 220); }
    cap.style.opacity = seg(p, .33, .39) * (1 - z * 2);
    phl.style.opacity = phones * (1 - z * 2); phr.style.opacity = phones * (1 - z * 2);
    phl.style.transform = `translate(${(1 - phones) * 60 - z * 80}%,${(1 - phones) * 30}%) rotateY(${(1 - phones) * 70 + (ph ? 0 : 12)}deg) rotate(${-8 * phones}deg) translateZ(${ph ? 80 : 0}px)`;
    phr.style.transform = `translate(${-(1 - phones) * 60 + z * 80}%,${(1 - phones) * 30}%) rotateY(${-(1 - phones) * 70 - (ph ? 0 : 12)}deg) rotate(${8 * phones}deg) translateZ(${ph ? 80 : 0}px)`;
  }
  /* photo strip and tape speed up with scrolling */
  if (track) { tx -= (.6 + Math.abs(vel) * .35); const half = track.scrollWidth / 3; if (-tx > half) tx += half; track.style.transform = `translateX(${tx}px) skewX(${clamp(-vel * .3, -12, 12)}deg)`; }
  if (tapeRow) { tapeX += (.9 + Math.abs(vel) * .3); const th = tapeRow.scrollWidth / 2; if (tapeX > th) tapeX -= th; tapeRow.style.transform = `translateX(${tapeX - th}px)`; const r = tape.getBoundingClientRect(); tape.style.transform = ''; }
  /* statement with a five-second watch */
  if (say && vis(say)) { sm.say = lerp(sm.say, prog(say), .15); const p = seg(sm.say, .05, .85), k = Math.floor(p * sayW.length + .001); sayW.forEach((w, i) => w.classList.toggle('on', i < k)); const s = seg(sm.say, .05, .9) * 5; arc.style.strokeDashoffset = 100 - s * 20; sec.textContent = s.toFixed(1); }
  /* packages teaser */
  if (from) { const r = from.getBoundingClientRect(), q = ease(clamp((innerHeight - r.top) / (innerHeight * .7))); from.style.transform = `translateY(${(1 - q) * 60}px) scale(${.7 + .3 * q})`; from.style.opacity = .2 + .8 * q; }
  if (pack) { const r = pack.getBoundingClientRect(), k = clamp(1 - r.top / innerHeight); pack.style.transform = innerWidth > 1000 ? `scale(${.9 + .1 * ease(k)})` : 'none'; pack.style.borderRadius = `${48 + (1 - k) * 60}px ${48 + (1 - k) * 60}px 0 0`; }
  /* process path */
  if (proc) {
    const r = proc.getBoundingClientRect(); sm.proc = lerp(sm.proc, clamp((innerHeight * .85 - r.top) / (r.height * .75)), .12); const p = sm.proc;
    pth.style.strokeDashoffset = plen * (1 - p); const pt = pth.getPointAtLength(plen * p); dot.setAttribute('cx', pt.x); dot.setAttribute('cy', pt.y);
    steps.forEach((s, i) => s.classList.toggle('on', innerWidth > 1000 ? p >= (i * .25 + .06) : s.getBoundingClientRect().top < innerHeight * .75));
  }
  /* end: letters dodge the pointer, the round button follows it */
  if (fine && mag && vis($('#contact'))) {
    const r = mag.getBoundingClientRect(), dx = px - (r.left + r.width / 2), dy = py - (r.top + r.height / 2), d = Math.hypot(dx, dy);
    if (d < 280) { mag.style.transform = `translate(${dx * .4}px,${dy * .4}px) rotate(${dx * .05}deg)`; magS.style.transform = `translate(${dx * .18}px,${dy * .18}px)`; } else { mag.style.transform = ''; magS.style.transform = ''; }
  }
};

/* ---------- one animation loop for everything ---------- */
const frame = now => {
  if (sAnim && sSet >= 0 && Math.abs(scrollY - sSet) > 3) sAnim = false;
  if (sAnim) { sCur = lerp(sCur, sTarget, .085); if (Math.abs(sTarget - sCur) < .6) { sCur = sTarget; sAnim = false; } scrollTo(0, sCur); sSet = scrollY; } else sSet = -1;
  const t = now / 1000, y = scrollY; vel = lerp(vel, y - lastY, .15); lastY = y;
  const docH = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${docH > 0 ? y / docH : 0})`;
  if (gl && (!reduce || t < .1)) glDraw(t, 1);
  if (fine) { rx = lerp(rx, px, .18); ry = lerp(ry, py, .18); cur.style.transform = `translate(${px}px,${py}px)`; ring.style.transform = `translate(${rx}px,${ry}px)`; }
  { const ct = endEl ? endEl.getBoundingClientRect().top : 1e9; pill.classList.toggle('on', (view === 'home' ? y > innerHeight * .9 : y > 200) && ct > innerHeight * .8); }
  menuBtn.classList.toggle('on', innerWidth <= 1100 || (view === 'home' && y > innerHeight * .8) || root.classList.contains('menu-open'));
  if (bits.length) { cx2.clearRect(0, 0, fx.width, fx.height); bits = bits.filter(b => b.l > 0); bits.forEach(b => { b.vy += .35; b.vx *= .985; b.x += b.vx; b.y += b.vy; b.r += b.vr; b.l -= .008; cx2.save(); cx2.globalAlpha = Math.min(1, b.l * 2); cx2.translate(b.x, b.y); cx2.rotate(b.r); cx2.fillStyle = b.c; cx2.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); cx2.restore(); }); if (!bits.length) cx2.clearRect(0, 0, fx.width, fx.height); }
  if (!reduce) { if (view === 'pk' && kHero) pkFrame(now); else if (view === 'work') workFrame(); else if (view === 'home') homeFrame(t); }
  requestAnimationFrame(frame);
};
requestAnimationFrame(frame);

/* ---------- contact form (Web3Forms sends each message to Julius's email) ---------- */
const form = document.getElementById('contact-form');
if (form) {
  const d = form.dataset, status = form.querySelector('.form__status'), button = form.querySelector('button[type="submit"]'), select = document.getElementById('f-type');
  /* "Get a quote" on the packages page arrives as ?package=2 */
  const pkg = new URLSearchParams(location.search).get('package');
  if (pkg && select.querySelector('option[value="' + pkg + '"]')) select.value = pkg;
  /* "Ask for a free mockup" on the website check arrives as ?site=...&msg=... (a redesign request with the result filled in) */
  const qs = new URLSearchParams(location.search), preMsg = qs.get('msg');
  if (qs.get('site') && !pkg) select.value = '4';
  if (preMsg) document.getElementById('f-msg').value = preMsg.slice(0, 600);
  const errorFor = input => input.validity.valueMissing ? d.errReq : input.validity.typeMismatch ? d.errEmail : '';
  const check = input => {
    const field = input.closest('.field'), msg = errorFor(input);
    let el = field.querySelector('.field__error');
    field.classList.toggle('is-invalid', !!msg); input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (msg) {
      if (!el) { el = document.createElement('p'); el.className = 'field__error'; el.id = input.id + '-error'; field.appendChild(el); }
      el.textContent = msg; input.setAttribute('aria-describedby', (input.id === 'f-msg' ? 'f-msg-hint ' : '') + el.id);
    } else if (el) {
      el.remove();
      if (input.id === 'f-msg') input.setAttribute('aria-describedby', 'f-msg-hint'); else input.removeAttribute('aria-describedby');
    }
    return !msg;
  };
  const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
  inputs.forEach(input => {
    input.addEventListener('blur', () => { if (input.value) check(input); });
    input.addEventListener('input', () => { if (input.closest('.field').classList.contains('is-invalid')) check(input); });
  });
  const setStatus = (text, kind) => { status.textContent = text; status.classList.toggle('is-done', kind === 'done'); status.classList.toggle('is-error', kind === 'error'); };
  form.addEventListener('submit', e => {
    e.preventDefault();
    let firstBad = null;
    inputs.forEach(input => { if (!check(input) && !firstBad) firstBad = input; });
    if (firstBad) { setStatus(d.errCheck, 'error'); firstBad.focus(); return; }
    const data = Object.fromEntries(new FormData(form));
    if (data.botcheck) return; /* filled by a bot */
    const choice = select.options[select.selectedIndex];
    data.project = choice ? choice.text : data.project;
    button.disabled = true; setStatus(d.sending, '');
    fetch(form.action, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data) })
      .then(res => res.json().then(json => ({ ok: res.ok, json })))
      .then(r => { if (!r.ok || !r.json.success) throw new Error(r.json.message || 'failed'); setStatus(d.sent, 'done'); form.reset(); })
      .catch(() => setStatus(d.fail, 'error'))
      .then(() => { button.disabled = false; });
  });
}
})();

/* photo background: dim it once the hero has scrolled away so later sections stay calm */
{
  const setDim = () => document.body.style.setProperty('--dim', Math.min(1, scrollY / innerHeight).toFixed(3));
  setDim(); addEventListener('scroll', setDim, { passive: true }); addEventListener('resize', setDim);
}
