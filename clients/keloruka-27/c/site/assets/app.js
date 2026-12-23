(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], calm = matchMedia('(prefers-reduced-motion:reduce)').matches, clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  // ---- photos, full size
  const box = $('#box'), pics = $$('.shot').sort((a, b) => a.dataset.i - b.dataset.i).map(b => $('img', b)); let at = 0;
  const show = i => { at = (i + pics.length) % pics.length; const p = pics[at], b = $('img', box); b.src = p.src.replace('-900.', '-1600.'); b.alt = p.alt; $('p', box).textContent = p.alt; $('span', box).textContent = `${at + 1} / ${pics.length}`; };
  $$('.shot').forEach(s => s.onclick = () => { show(+s.dataset.i); box.showModal(); });
  $$('[data-b]', box).forEach(b => b.onclick = () => +b.dataset.b ? show(at + +b.dataset.b) : box.close());
  box.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) show(at + d); };
  box.onclick = e => { if (e.target === box) box.close(); };
  let sx = null; box.addEventListener('touchstart', e => sx = e.touches.length === 1 ? e.touches[0].clientX : null, { passive: true }); box.addEventListener('touchend', e => { if (sx === null) return; const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) show(at - Math.sign(d)); sx = null; });

  // ---- "Pick dates" on phones, except where the calendar or the map needs the room
  const bar = $('.bar'), seen = new Set(); bar.hidden = false; const watch = new IntersectionObserver(e => { e.forEach(x => seen[x.isIntersecting ? 'add' : 'delete'](x.target)); bar.hidden = seen.size > 0; }); watch.observe($('#book')); watch.observe($('.mapbox'));

  // ---- the menu gets a background once the first picture starts to leave
  const head = $('.head'), solid = () => head.classList.toggle('solid', scrollY > 40); addEventListener('scroll', solid, { passive: true }); solid();
  // ---- lamps go on: the pictures inside light up when they come into view, and the months fill in
  if (!calm) { const on = new IntersectionObserver(e => e.forEach(x => { if (x.isIntersecting) { x.target.classList.add('on'); on.unobserve(x.target); } }), { threshold: .25 }); $$('.lamp,.year dl').forEach(x => { x.classList.add('off'); on.observe(x); }); }

  // ---- falling snow outside, sparks from the fire inside; only while on screen
  if (!calm) $$('.bits').forEach(c => {
    const q = c.getContext('2d'), fire = c.dataset.bits === 'spark'; let w, h, raf = 0, last = 0, all = [];
    const make = y => { const z = Math.random() ** 2; return fire ? { x: Math.random() * w, y: y ?? h + 5, r: .7 + z * 1.6, v: -(18 + Math.random() * 46), p: Math.random() * 6.3, a: 1, life: 3 + Math.random() * 7, t: 0 } : { x: Math.random() * w, y: y ?? -5, r: .8 + z * 2.6, v: 16 + z * 40, p: Math.random() * 6.3, a: .4 + z * .5 }; };
    new ResizeObserver(() => { const k = Math.min(devicePixelRatio, 2); w = c.clientWidth; h = c.clientHeight; if (!w) return; c.width = w * k; c.height = h * k; q.setTransform(k, 0, 0, k, 0, 0); all = Array.from({ length: Math.min(190, Math.round(fire ? w / 26 : w * h / 7500)) }, () => make(Math.random() * h)); }).observe(c);
    const step = t => { const d = Math.min(.05, (t - last) / 1000); last = t; q.clearRect(0, 0, w, h); all.forEach((f, i) => {
      f.y += f.v * d; f.x += Math.sin(t / (fire ? 600 : 1700) + f.p) * (fire ? 22 : 10) * d; if (fire) { f.t += d; if (f.t > f.life || f.y < -5) { all[i] = make(); return; } q.globalAlpha = Math.sin(Math.PI * f.t / f.life) * .9; q.fillStyle = f.p > 3 ? '#ffb04d' : '#ff7a2e'; } else { if (f.y > h + 5) all[i] = make(); q.globalAlpha = f.a; q.fillStyle = '#fff'; }
      q.beginPath(); q.arc(f.x, f.y, f.r, 0, 6.3); q.fill(); }); raf = requestAnimationFrame(step); };
    new IntersectionObserver(e => { cancelAnimationFrame(raf); if (e.at(-1).isIntersecting) { last = performance.now(); raf = requestAnimationFrame(step); } }).observe(c);
  });

  // ---- northern lights over the cabin: drawn only in the open sky of the front photo
  const au = $('.aurora'), gl = au?.getContext('webgl', { antialias: false, alpha: false });
  if (gl) {
    const vs = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
    const fs = `precision highp float;varying vec2 v;uniform float t,on;uniform sampler2D sky;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3+3.)*.15;}
// one curtain: a waving lower edge, thin rays, long fade upwards
vec3 curtain(vec2 u,float base,float tall,float seed,float s){
  float x=u.x+.10*sin(u.y*5.+t*.13+seed)+.05*u.y;
  float edge=base+.17*(fbm(vec2(x*1.7+seed,t*.055*s))-.5)+.035*sin(x*9.+t*.22*s+seed*3.);
  float d=edge-u.y;
  float ray=.45+.55*fbm(vec2(x*26.+seed*9.+t*.10*s,t*.16));ray*=.6+.8*n(vec2(x*70.-t*.2,seed+t*.09));
  float H=tall*(.55+.9*n(vec2(x*5.+t*.12*s,seed*4.)));
  float body=smoothstep(-.022,.012,d)*exp(-max(d,0.)/H);
  float band=smoothstep(.22,.72,fbm(vec2(x*1.9-t*.045*s,seed*2.+t*.03)));
  float k=clamp(d/(H*2.),0.,1.);
  vec3 c=mix(vec3(.10,1.,.42),vec3(.06,.72,.62),smoothstep(0.,.55,k));c=mix(c,vec3(.52,.20,.78),smoothstep(.45,1.,k));
  return c*body*ray*band;}
void main(){vec4 m=texture2D(sky,v);vec2 u=vec2(v.x,v.y*.75);
  vec3 a=vec3(0.);if(m.r>.05)a=curtain(u,.235,.105,1.7,1.)*1.25+curtain(u,.165,.085,5.3,1.35)*.8+curtain(u,.275,.06,9.1,.8)*.55;
  float w=fbm(vec2(v.x*1.6+1.7-t*.04,t*.05));
  vec3 g=vec3(.05,.50,.26)*(.25+w)*smoothstep(1.05,.2,v.y);
  vec3 c=a*smoothstep(.1,.8,m.r)+g*m.g*.75;c=1.-exp(-c*1.25);
  c+=(h(v*911.+fract(t))-.5)/255.;gl_FragColor=vec4(c*on,1.);}`;
    const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(pr, o); }, pr = gl.createProgram();
    sh(gl.VERTEX_SHADER, vs); sh(gl.FRAGMENT_SHADER, fs); gl.linkProgram(pr);
    const mask = new Image(); mask.onload = () => {
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return; gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, mask);
      for (const [k, x] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, x);
      const T = gl.getUniformLocation(pr, 't'), ON = gl.getUniformLocation(pr, 'on'); let raf = 0, time = 20, last = 0;
      const paint = () => { gl.uniform1f(T, time); gl.uniform1f(ON, 1); gl.drawArrays(gl.TRIANGLES, 0, 3); };
      const loop = now => { const d = Math.min(.05, (now - last) / 1000); last = now; time += d * 1.1; paint(); raf = requestAnimationFrame(loop); };
      new ResizeObserver(() => { au.width = Math.min(au.clientWidth * devicePixelRatio, 1200); au.height = au.width * .75; gl.viewport(0, 0, au.width, au.height); paint(); }).observe(au);
      if (!calm) new IntersectionObserver(e => { cancelAnimationFrame(raf); if (e.at(-1).isIntersecting) { last = performance.now(); raf = requestAnimationFrame(loop); } }).observe(au);
      au.classList.add('on');
    }; mask.src = au.dataset.sky;
  }
  // ---- the map: the view is a centre and a width in metres
  const svg = $('#ruka'), HOME = { x: 95, y: -55, w: 600 }, ALL = { x: 420, y: 0, w: 3300 }, pins = $$('#pins .pin'), names = $$('.nm', svg); let view = { ...HOME }, raf = 0, sel = null;
  const size = () => { const r = svg.getBoundingClientRect(); return [r.width, r.height, r]; };
  function draw() {
    const [W, H] = size(); if (!W) return; const k = view.w / W, h = H * k; svg.setAttribute('viewBox', `${view.x - view.w / 2} ${view.y - h / 2} ${view.w} ${h}`);
    names.forEach(n => { n.setAttribute('transform', `translate(${n.dataset.x} ${n.dataset.y}) scale(${k})`); const c = n.classList; n.style.display = (c.contains('rg') ? k < 1.6 : c.contains('st') ? k < 1.4 : c.contains('sl') ? k > .5 && k < 6 : 1) ? '' : 'none'; });
    // numbered pins push each other apart, and a short line shows the exact spot
    svg.classList.toggle('far', k > 2.2); const num = k > 2.2 ? [] : pins.filter(p => !p.classList.contains('me') && !p.classList.contains('small')).map(p => ({ p, x: p.dataset.x / k, y: p.dataset.y / k })); num.forEach(n => { n.a = n.x; n.b = n.y - 4; });
    for (let t = 0; t < 60; t++) {
      for (const n of num) { const dx = n.a, dy = n.b + 30; if (Math.abs(dx) < 42 && Math.abs(dy) < 44) n.a += dx < 0 ? -2 : 2; }
      for (let i = 0; i < num.length; i++) for (let j = 0; j < i; j++) { const a = num[i], b = num[j]; let dx = a.a - b.a, dy = a.b - b.b || .5, d = Math.hypot(dx, dy); if (d < 35) { const m = (35 - d) / 2 / d; a.a += dx * m; a.b += dy * m; b.a -= dx * m; b.b -= dy * m; } }
    }
    num.forEach(({ p, x, y, a, b }) => { const l = $('line', p); l.setAttribute('x2', a - x); l.setAttribute('y2', b - y); $('g', p).setAttribute('transform', `translate(${a - x} ${b - y})`); });
    pins.forEach(p => p.setAttribute('transform', `translate(${p.dataset.x} ${p.dataset.y}) scale(${k})`));
  }
  const set = v => { view = { x: clamp(v.x, -1700, 1900), y: clamp(v.y, -1350, 1350), w: clamp(v.w, 220, 3600) }; draw(); };
  function fly(to, ms = 900) { cancelAnimationFrame(raf); if (calm) return set(to); const a = { ...view }, t0 = performance.now(), z = Math.log(to.w / a.w); const step = t => { const p = clamp((t - t0) / ms, 0, 1), e = p < .5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2; set({ x: a.x + (to.x - a.x) * e, y: a.y + (to.y - a.y) * e, w: a.w * Math.exp(z * e) }); if (p < 1) raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step); }
  const homeView = () => { const [W, H] = size(); return { ...HOME, w: Math.max(HOME.w * Math.min(1, W / 700 + .25), 430 * W / H) }; };
  const btns = $$('.list button');
  function pick(k) {
    sel = k; btns.forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); $$('.ray').forEach(r => r.classList.toggle('on', r.dataset.k === k));
    const mine = pins.filter(p => p.dataset.k === k); pins.forEach(p => { if (!p.classList.contains('me')) { p.classList.toggle('on', p.dataset.k === k); } }); mine.forEach(p => p.parentNode.append(p)); $('#pins').append($('.me', svg));
    dots(); if (!k) return fly(homeView());
    const pts = [[0, 0], ...mine.map(p => [+p.dataset.x, +p.dataset.y])], xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), [W, H] = size(), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys), pad = 130;
    const px = Math.max((b - a) / (W - 2 * Math.min(pad, W * .22)), (d - c) / (H - 2 * Math.min(pad, H * .26)), 330 / W); fly({ x: (a + b) / 2, y: (c + d) / 2 - 18 * px, w: px * W });
  }
  // only the nearest restaurant keeps its number, until restaurants are picked
  function dots() { const seen = {}; $$('.pin[data-k]').sort((a, b) => Math.hypot(a.dataset.x, a.dataset.y) - Math.hypot(b.dataset.x, b.dataset.y)).forEach(p => { const k = p.dataset.k; p.classList.toggle('small', !!seen[k] && k !== sel); seen[k] = 1; }); }
  btns.forEach(b => b.onclick = () => pick(sel === b.dataset.k ? null : b.dataset.k)); 
  const zoom = (f, cx, cy) => { const [W, H, r] = size(), k = view.w / W, px = cx === undefined ? 0 : (cx - r.left - W / 2) * k, py = cy === undefined ? 0 : (cy - r.top - H / 2) * k, w = clamp(view.w * f, 220, 3600), g = w / view.w; return { x: view.x + px * (1 - g), y: view.y + py * (1 - g), w }; };
  $$('[data-z]').forEach(b => b.onclick = () => { const z = b.dataset.z; if (z === 'home') pick(null); else fly(z === 'all' ? ALL : zoom(z === 'in' ? .6 : 1.65), z === 'all' ? 1200 : 350); });
  svg.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); cancelAnimationFrame(raf); set(zoom(Math.exp(e.deltaY * .004), e.clientX, e.clientY)); }, { passive: false });
  const ptr = new Map(), two = $('.two'); let moved = 0, tt;
  svg.addEventListener('pointerdown', e => { ptr.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; cancelAnimationFrame(raf); });
  addEventListener('pointermove', e => {
    const o = ptr.get(e.pointerId); if (!o) return; const k = view.w / size()[0], dx = e.clientX - o[0], dy = e.clientY - o[1]; moved += Math.abs(dx) + Math.abs(dy);
    if (e.pointerType === 'mouse' || e.pointerType === 'pen') { svg.classList.add('drag'); set({ ...view, x: view.x - dx * k, y: view.y - dy * k }); }
    else if (ptr.size === 2) { const q = [...ptr.entries()].find(([i]) => i !== e.pointerId)[1], d0 = Math.hypot(o[0] - q[0], o[1] - q[1]), d1 = Math.hypot(e.clientX - q[0], e.clientY - q[1]); set({ ...view, x: view.x - dx * k / 2, y: view.y - dy * k / 2 }); set(zoom(d0 / d1, (e.clientX + q[0]) / 2, (e.clientY + q[1]) / 2)); }
    ptr.set(e.pointerId, [e.clientX, e.clientY]);
  });
  svg.addEventListener('touchmove', e => { if (e.touches.length > 1) { e.preventDefault(); two.hidden = true; } else if (moved > 24) { two.hidden = false; clearTimeout(tt); tt = setTimeout(() => two.hidden = true, 1400); } }, { passive: false });
  ['pointerup', 'pointercancel'].forEach(n => addEventListener(n, e => { ptr.delete(e.pointerId); svg.classList.remove('drag'); }));
  svg.addEventListener('click', e => { const p = e.target.closest?.('.pin'); if (p && moved < 8 && p.dataset.k) pick(p.dataset.k); });
  dots(); let shown = calm; set(calm ? homeView() : ALL); new ResizeObserver(() => { if (shown && !sel && view.w < 900) set({ ...view, w: homeView().w }); else draw(); }).observe(svg);
  if (!calm) { const io = new IntersectionObserver(e => { if (e.at(-1).isIntersecting) { io.disconnect(); if (!sel) { shown = true; fly(homeView(), 2200); } } }, { threshold: .45 }); io.observe(svg); }

  // ---- calendar and booking request
  const form = $('#form'), cfg = JSON.parse(form.dataset.cfg), F = JSON.parse(form.dataset.f), loc = { fi: 'fi-FI', en: 'en-GB', sv: 'sv-FI' }[document.documentElement.lang];
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, un = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const today = iso(new Date()), day = (s, o = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) => un(s).toLocaleDateString(loc, o), sh = { weekday: 'short', day: 'numeric', month: 'short' };
  // booked: [["2027-02-06","2027-02-13"], ...] = nights from the first date up to the second, which is free for the next arrival
  const taken = s => cfg.booked.some(([a, b]) => s >= a && s < b), crosses = (a, b) => cfg.booked.some(([x, y]) => a < y && b > x);
  let st = { from: null, to: null, g: 4, off: 0 }; const fields = ['name', 'email', 'phone', 'msg'];
  try { const o = JSON.parse(sessionStorage.k27c || 'null'); if (o) { if (o.st.from >= today && !(o.st.to && crosses(o.st.from, o.st.to))) st = { ...st, ...o.st }; else st.g = o.st.g; fields.forEach(f => $('#' + f).value = o[f] || ''); } } catch {}
  const save = () => { try { sessionStorage.k27c = JSON.stringify({ st, ...Object.fromEntries(fields.map(f => [f, $('#' + f).value])) }); } catch {} };
  const nights = () => st.from && st.to ? Math.round((un(st.to) - un(st.from)) / 864e5) : 0, word = n => `${n} ${n === 1 ? F.night : F.nights}`;
  const err = (id, on, msg) => { const e = $('#e-' + id); e.hidden = !on; if (msg) e.textContent = msg; $('#' + id)?.setAttribute('aria-invalid', !!on); return on; };
  function cal() {
    const now = new Date(), m = new Date(now.getFullYear(), now.getMonth() + st.off, 1), had = document.activeElement?.dataset?.d, wd = Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 1 + i).toLocaleDateString(loc, { weekday: 'short' }));
    $('#month').innerHTML = `<h3>${m.toLocaleDateString(loc, { month: 'long', year: 'numeric' })}</h3><div class="days">${wd.map(w => `<span>${w}</span>`).join('')}</div>`;
    for (let d = 1, n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(); d <= n; d++) {
      const s = iso(new Date(m.getFullYear(), m.getMonth(), d)), b = document.createElement('button'), full = taken(s), leave = st.from && !st.to && s > st.from && !crosses(st.from, s); b.type = 'button'; b.className = 'day'; b.textContent = d; b.dataset.d = s;
      b.setAttribute('aria-label', day(s, { weekday: 'long', day: 'numeric', month: 'long' }) + (full ? `, ${F.taken}` : '')); if (d === 1) b.style.gridColumnStart = (m.getDay() + 6) % 7 + 1;
      b.disabled = s < today || (full && !leave); b.classList.toggle('full', full); const end = s === st.from || s === st.to; b.classList.toggle('end', end); b.classList.toggle('a', !!st.to && s === st.from); b.classList.toggle('b', !!st.to && s === st.to); b.setAttribute('aria-pressed', end); b.classList.toggle('in', !!st.to && s > st.from && s < st.to); $('.days').append(b);
    }
    if (had) $(`[data-d="${had}"]`)?.focus();
    $('#prevm').disabled = st.off <= 0; $('#nextm').disabled = st.off >= 18; $('#o-from').textContent = st.from ? day(st.from, sh) : '–'; $('#o-to').textContent = st.to ? day(st.to, sh) : '–';
    const n = nights(); if (n) err('dates', false); $('#sum').textContent = n ? `${day(st.from, { day: 'numeric', month: 'short' })} – ${day(st.to, { day: 'numeric', month: 'short' })}, ${word(n)}` : '';
    $('#gnum').textContent = st.g; $('#gless').disabled = st.g <= 1; $('#gmore').disabled = st.g >= cfg.maxGuests;
  }
  const go = () => { cal(); save(); };
  $('#month').onclick = e => { const d = e.target.dataset.d; if (!d) return; if (!st.from || st.to || d <= st.from) { st.from = d; st.to = null; } else if (crosses(st.from, d)) { st.from = d; st.to = null; err('dates', true, F.span); return go(); } else st.to = d; err('dates', false); go(); };
  $('#month').onkeydown = e => { const k = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key], d = e.target.dataset.d; if (!k || !d) return; e.preventDefault(); const x = un(d); x.setDate(x.getDate() + k); const t = iso(x); if (t < today) return; if (!$(`[data-d="${t}"]`)) { st.off = clamp(st.off + Math.sign(k), 0, 18); cal(); } $(`[data-d="${t}"]`)?.focus(); };
  $('#prevm').onclick = () => { st.off--; go(); }; $('#nextm').onclick = () => { st.off++; go(); }; $('#gless').onclick = () => { st.g--; go(); }; $('#gmore').onclick = () => { st.g++; go(); };
  const step = n => { $('#s1').hidden = n === 2; $('#s2').hidden = n === 1; };
  $('#next').onclick = () => { if (err('dates', !nights(), F.eDates)) return; step(2); $('#s2 h2').focus({ preventScroll: true }); if ($('#book').getBoundingClientRect().top < 60) $('#book').scrollIntoView(); }; $('#back').onclick = () => { step(1); $('.day.a')?.focus(); };
  const check = id => err(id, id === 'name' ? !$('#name').value.trim() : !/^\S+@\S+\.\S{2,}$/.test($('#email').value.trim()));
  form.addEventListener('input', e => { save(); if (e.target.id in { name: 1, email: 1 } && !$('#e-' + e.target.id).hidden) check(e.target.id); });
  form.onsubmit = async e => {
    e.preventDefault(); if (!$('#s1').hidden) return $('#next').click(); const bad = [check('name') && $('#name'), check('email') && $('#email')].filter(Boolean); if (bad[0]) return bad[0].focus();
    const rows = [[F.arrive, day(st.from)], [F.leave, `${day(st.to)} (${word(nights())})`], [F.guests, String(st.g)], [F.name, $('#name').value.trim()], [F.email, $('#email').value.trim()]]; for (const f of ['phone', 'msg']) if ($('#' + f).value.trim()) rows.push([F[f].replace(/ \(.*/, ''), $('#' + f).value.trim()]);
    const live = !!cfg.bookingEndpoint, b = $('#send'); err('send', false);
    if (live) { b.disabled = true; b.textContent = F.sending; try { const r = await fetch(cfg.bookingEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ access_key: cfg.bookingKey, subject: `Keloruka 27: ${day(st.from)} – ${day(st.to)}`, ...Object.fromEntries(rows) }) }); if (!r.ok) throw 0; } catch { err('send', true); return; } finally { b.disabled = false; b.textContent = F.send; } }
    const done = $('#done'), dl = $('dl', done); $('h2', done).textContent = live ? F.okH : F.pvH; $('p', done).textContent = live ? F.okT : F.pvT; dl.textContent = ''; rows.forEach(r => { const d = document.createElement('div'), a = document.createElement('dt'), c = document.createElement('dd'); a.textContent = r[0]; c.textContent = r[1]; d.append(a, c); dl.append(d); });
    form.hidden = true; done.hidden = false; $('#again').hidden = live; done.focus({ preventScroll: true }); $('#book').scrollIntoView({ block: 'nearest' }); if (live) try { sessionStorage.removeItem('k27c'); } catch {}
  };
  $('#again').onclick = () => { $('#done').hidden = true; form.hidden = false; step(1); };
  cal();
})();
