(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
  const span = (t, a, b) => clamp((t - a) / (b - a)), soft = t => t * t * (3 - 2 * t);
  document.documentElement.classList.add('js');

  const burger = $('.burger'), nav = $('#nav');
  burger.onclick = () => burger.setAttribute('aria-expanded', nav.classList.toggle('open'));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { burger.click(); burger.focus(); } });

  // ---- front photo: scrolling turns on the windows one by one, then the outdoor lamps, then the northern lights
  const story = $('.story'), scene = { sky: calm ? 1 : 0 };
  if (story && !calm) {
    const stage = $('.stage'), dusk = $('.dusk'), hint = $('.hint'), on = [.05, .14, .23, .33, .42, .45]; let p = -1, raf = 0;
    const flick = q => q <= 0 ? 1 : q >= 1 ? 0 : q < .25 ? 1 - q * 3 : q < .45 ? .25 + (q - .25) * 2 : .65 * (1 - (q - .45) / .55); // a lamp blinks once, then stays on
    const draw = () => {
      on.forEach((a, i) => dusk.style.setProperty('--l' + (i + 1), flick(span(p, a, a + .07)).toFixed(3)));
      const rest = soft(span(p, .5, .68)); dusk.style.opacity = 1 - rest; dusk.style.visibility = rest === 1 ? 'hidden' : '';
      scene.sky = soft(span(p, .6, .86)); stage.style.transform = `scale(${1 + .1 * p})`; hint.style.opacity = 1 - span(p, .02, .08);
    };
    const goal = () => { const r = story.getBoundingClientRect(), h = $('.hero').offsetHeight; return clamp((parseFloat(getComputedStyle($('.hero')).top) - r.top) / (r.height - h)); };
    const step = () => { const g = goal(); p = p < 0 || Math.abs(g - p) < .0008 ? g : p + (g - p) * .14; draw(); raf = p === g ? 0 : requestAnimationFrame(step); };
    const wake = () => { raf ||= requestAnimationFrame(step); }; addEventListener('scroll', wake, { passive: true }); addEventListener('resize', wake); step();
  }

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
      const paint = () => { gl.uniform1f(T, time); gl.uniform1f(ON, scene.sky); gl.drawArrays(gl.TRIANGLES, 0, 3); };
      const loop = now => { const d = Math.min(.05, (now - last) / 1000); last = now; time += d * 1.1; paint(); raf = requestAnimationFrame(loop); };
      new ResizeObserver(() => { au.width = Math.min(au.clientWidth * devicePixelRatio, 1200); au.height = au.width * .75; gl.viewport(0, 0, au.width, au.height); paint(); }).observe(au);
      if (!calm) new IntersectionObserver(e => { cancelAnimationFrame(raf); if (e.at(-1).isIntersecting) { last = performance.now(); raf = requestAnimationFrame(loop); } }).observe(au);
      au.classList.add('on');
    }; mask.src = au.dataset.sky;
  }

  // ---- rooms: the photo beside the text changes as you scroll
  const steps = $$('.step'), pics = $$('.frame .pic');
  if (steps.length) { let cur = 0, q = false; const upd = () => { q = false; const mid = innerHeight * .55; let k = 0; steps.forEach((s, i) => { if (s.getBoundingClientRect().top < mid) k = i; }); if (k !== cur) { cur = k; pics.forEach((p, i) => p.classList.toggle('on', i === k)); } steps.forEach((s, i) => s.classList.toggle('on', i === cur)); };
    addEventListener('scroll', () => { if (!q) { q = true; requestAnimationFrame(upd); } }, { passive: true }); upd(); }

  // ---- distance map: the lines draw once, then a place can be picked
  const near = $('.near');
  if (near) { const all = $$('[data-p]', near), set = id => all.forEach(e => e.classList.toggle('on', e.dataset.p === id));
    new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { near.classList.add('drawn'); o.disconnect(); } }, { threshold: .35 }).observe($('.map', near));
    $$('button', near).forEach(b => { b.onmouseenter = b.onfocus = b.onclick = () => set(b.dataset.p); }); $('.places', near).onmouseleave = () => set(null); }

  // ---- larger photo
  const box = $('.box');
  document.addEventListener('click', e => { const s = e.target.closest('.shot'); if (s) { const i = $('img', box); i.src = s.dataset.full; i.alt = $('img', s).alt; box.showModal(); } else if (e.target === box || e.target.closest('.box .btn')) box.close(); });

  // ---- booking request
  const form = $('#bookform'); if (!form) return;
  const cfg = JSON.parse(form.dataset.cfg), F = JSON.parse(form.dataset.f), lang = document.documentElement.lang, loc = { fi: 'fi-FI', en: 'en-GB', sv: 'sv-FI' }[lang];
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, un = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const today = iso(new Date()), day = s => un(s).toLocaleDateString(loc, { weekday: 'short', day: 'numeric', month: 'numeric', year: 'numeric' });
  let st = { from: null, to: null, g: 4, off: 0 }; const fields = ['name', 'email', 'phone', 'msg'];
  try { const o = JSON.parse(sessionStorage.k27 || 'null'); if (o) { if (o.st.from >= today) st = { ...st, ...o.st }; else st.g = o.st.g; fields.forEach(f => $('#' + f).value = o[f] || ''); } } catch {}
  const save = () => { try { sessionStorage.k27 = JSON.stringify({ st, ...Object.fromEntries(fields.map(f => [f, $('#' + f).value])) }); } catch {} };
  const nights = () => st.from && st.to ? Math.round((un(st.to) - un(st.from)) / 864e5) : 0;
  const err = (id, on) => { $('#e-' + id).hidden = !on; const i = $('#' + id); if (i) i.setAttribute('aria-invalid', !!on); return on; };
  function cal() {
    const box = $('#months'), now = new Date(), had = document.activeElement?.dataset?.d; box.textContent = '';
    for (let k = 0; k < 2; k++) {
      const m = new Date(now.getFullYear(), now.getMonth() + st.off + k, 1), el = document.createElement('div'); el.className = 'month';
      const wd = Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 1 + i).toLocaleDateString(loc, { weekday: 'short' }));
      el.innerHTML = `<h3>${m.toLocaleDateString(loc, { month: 'long', year: 'numeric' })}</h3><div class="days">${wd.map(w => `<span>${w}</span>`).join('')}</div>`;
      const g = $('.days', el), n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
      for (let d = 1; d <= n; d++) { const s = iso(new Date(m.getFullYear(), m.getMonth(), d)), b = document.createElement('button'); b.type = 'button'; b.className = 'day'; b.textContent = d; b.dataset.d = s; b.setAttribute('aria-label', un(s).toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'long' })); if (d === 1) b.style.gridColumnStart = (m.getDay() + 6) % 7 + 1; b.disabled = s < today; const end = s === st.from || s === st.to; b.classList.toggle('end', end); b.setAttribute('aria-pressed', end); b.classList.toggle('in', !!st.to && s > st.from && s < st.to); g.append(b); }
      box.append(el);
    }
    if (had) $(`[data-d="${had}"]`)?.focus();
    $('#prevm').disabled = st.off <= 0; $('#nextm').disabled = st.off >= 17;
    $('#o-from').textContent = st.from ? day(st.from) : '–'; $('#o-to').textContent = st.to ? day(st.to) : '–';
    const n = nights(); $('#calhint').textContent = st.from && !st.to ? F.chooseLeave : n ? `${n} ${n === 1 ? F.night : F.nights}` : F.pick;
    if (n) err('dates', false);
    $('#gnum').textContent = st.g; $('#gless').disabled = st.g <= 1; $('#gmore').disabled = st.g >= cfg.maxGuests;
  }
  const go = () => { cal(); save(); };
  $('#months').onclick = e => { const d = e.target.dataset.d; if (!d) return; if (!st.from || st.to || d <= st.from) { st.from = d; st.to = null; } else st.to = d; go(); };
  $('#months').onkeydown = e => { const k = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key], d = e.target.dataset.d; if (!k || !d) return; e.preventDefault(); const x = un(d); x.setDate(x.getDate() + k); const t = iso(x); if (t < today) return; if (!$(`[data-d="${t}"]`)?.offsetParent) { st.off = clamp(st.off + Math.sign(k), 0, 17); cal(); } $(`[data-d="${t}"]`)?.focus(); };
  $('#prevm').onclick = () => { st.off--; go(); }; $('#nextm').onclick = () => { st.off++; go(); };
  $('#gless').onclick = () => { st.g--; go(); }; $('#gmore').onclick = () => { st.g++; go(); };
  form.addEventListener('input', e => { save(); if (e.target.id in { name: 1, email: 1 } && !$('#e-' + e.target.id).hidden) check(e.target.id); });
  const check = id => err(id, id === 'name' ? !$('#name').value.trim() : !/^\S+@\S+\.\S{2,}$/.test($('#email').value.trim()));
  form.onsubmit = async e => {
    e.preventDefault(); const bad = [err('dates', !nights()) && $('#months .day:not([disabled])'), check('name') && $('#name'), check('email') && $('#email')].filter(Boolean); if (bad[0]) { bad[0].focus(); return; }
    const n = nights(), rows = [[F.arrive, day(st.from)], [F.leave, `${day(st.to)} (${n} ${n === 1 ? F.night : F.nights})`], [F.guests, String(st.g)], [F.name, $('#name').value.trim()], [F.email, $('#email').value.trim()]];
    if ($('#phone').value.trim()) rows.push([F.phone.replace(/ \(.*/, ''), $('#phone').value.trim()]); if ($('#msg').value.trim()) rows.push([F.msg.replace(/ \(.*/, ''), $('#msg').value.trim()]);
    const live = !!cfg.bookingEndpoint, b = $('#send'); err('send', false);
    if (live) { b.disabled = true; b.textContent = F.sending; try { const r = await fetch(cfg.bookingEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ access_key: cfg.bookingKey, subject: `Keloruka 27: ${day(st.from)} – ${day(st.to)}`, ...Object.fromEntries(rows) }) }); if (!r.ok) throw 0; } catch { err('send', true); return; } finally { b.disabled = false; b.textContent = F.send; } }
    const done = $('#done'); $('h2', done).textContent = live ? F.okH : F.pvH; $('p', done).textContent = live ? F.okT : F.pvT; const dl = $('dl', done); dl.textContent = ''; rows.forEach(r => { const d = document.createElement('div'), a = document.createElement('dt'), c = document.createElement('dd'); a.textContent = r[0]; c.textContent = r[1]; d.append(a, c); dl.append(d); });
    form.hidden = true; form.style.display = 'none'; done.hidden = false; $('#again').hidden = live; done.focus({ preventScroll: true }); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); if (live) try { sessionStorage.removeItem('k27'); } catch {}
  };
  $('#again').onclick = () => { $('#done').hidden = true; form.hidden = false; form.style.display = ''; };
  cal();
})();
