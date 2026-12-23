(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = document.documentElement.classList.contains('calm'), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const burger = $('.burger'), nav = $('#nav');
  burger.onclick = () => { burger.setAttribute('aria-expanded', nav.classList.toggle('open')); document.body.classList.toggle('menu', nav.classList.contains('open')); };
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { burger.click(); burger.focus(); } });

  // ---- the evening: scrolling down moves the story sideways, the clock follows
  const journey = $('.journey');
  // a phone turned on its side gets the plain stacked page, so start again when that changes
  if (journey) matchMedia('(max-height:500px)').addEventListener('change', () => location.reload());
  if (journey && !calm) {
    const track = $('.track'), panels = $$('.panel'), clock = $('.clock'), dots = $$('.dots button'), dark = document.body.classList, PACE = .62;
    const mins = panels.map(p => { const [h, m] = p.dataset.t.split(':').map(Number); return h * 60 + m; }); for (let i = 1; i < mins.length; i++) while (mins[i] < mins[i - 1]) mins[i] += 1440;
    const extra = panels.map(p => [$('.word', p), $('.b', p)]);
    let W, G, max, x = -1, raf = 0, cur = -1;
    const size = () => { W = innerWidth; G = panels[1].offsetLeft - panels[0].offsetLeft; max = track.scrollWidth - W; journey.style.height = `${max * PACE + $('.view').offsetHeight}px`; x = -1; wake(); };
    const draw = () => {
      track.style.transform = `translate3d(${-x}px,0,0)`;
      const f = x / G, i = Math.min(panels.length - 1, Math.floor(f)), n = Math.min(panels.length - 1, i + 1), m = Math.round((mins[i] + (mins[n] - mins[i]) * (f - i)) / 5) * 5;
      clock.textContent = `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
      extra.forEach(([w, b], k) => { const d = k - f; if (Math.abs(d) < 1.2) { if (w) w.style.transform = `translate3d(${d * .24 * W}px,0,0)`; if (b) b.style.transform = `translate3d(${d * .16 * W}px,0,0)`; } });
      const c = Math.round(f); if (c !== cur) { cur = c; dots.forEach((b, k) => b.toggleAttribute('aria-current', k === c - 1)); dark.toggle('start', c === 0); dark.toggle('ink', panels[c].matches('.open,.w-08,.w-10')); }
    };
    const goal = () => clamp(-journey.getBoundingClientRect().top / PACE, 0, max);
    const step = () => { const g = goal(); x = x < 0 || Math.abs(g - x) < .4 ? g : x + (g - x) * .13; draw(); raf = x === g ? 0 : requestAnimationFrame(step); };
    const wake = () => { raf ||= requestAnimationFrame(step); }, to = (i, how = 'smooth') => scrollTo({ top: journey.offsetTop + i * G * PACE, behavior: how });
    addEventListener('scroll', wake, { passive: true }); addEventListener('resize', size); size();
    dots.forEach((b, i) => b.onclick = () => to(i + 1));
    track.addEventListener('focusin', e => { const i = panels.indexOf(e.target.closest('.panel')); $('.view').scrollLeft = 0; if (i >= 0 && Math.round(goal() / G) !== i) to(i, 'auto'); });

    // light snowfall over the first picture
    const c = $('.snow'), q = c.getContext('2d'); let w, h, r2 = 0, last = 0, fl = [];
    new ResizeObserver(() => { const k = Math.min(devicePixelRatio, 2); w = c.clientWidth; h = c.clientHeight; c.width = w * k; c.height = h * k; q.setTransform(k, 0, 0, k, 0, 0); fl = Array.from({ length: Math.round(w * h / 7000) }, () => { const z = Math.random() ** 2; return { x: Math.random() * w, y: Math.random() * h, r: .8 + z * 2.6, v: 16 + z * 40, p: Math.random() * 6.3, a: .5 + z * .5 }; }); }).observe(c);
    const fall = t => { const d = Math.min(.05, (t - last) / 1000); last = t; q.clearRect(0, 0, w, h); q.fillStyle = '#fff'; for (const f of fl) { f.y += f.v * d; f.x += Math.sin(t / 1700 + f.p) * 10 * d; if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; } q.globalAlpha = f.a; q.beginPath(); q.arc(f.x, f.y, f.r, 0, 6.3); q.fill(); } r2 = requestAnimationFrame(fall); };
    new IntersectionObserver(e => { cancelAnimationFrame(r2); if (e.at(-1).isIntersecting) { last = performance.now(); r2 = requestAnimationFrame(fall); } }).observe(c);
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
      const paint = () => { gl.uniform1f(T, time); gl.uniform1f(ON, 1); gl.drawArrays(gl.TRIANGLES, 0, 3); };
      const loop = now => { const d = Math.min(.05, (now - last) / 1000); last = now; time += d * 1.1; paint(); raf = requestAnimationFrame(loop); };
      new ResizeObserver(() => { au.width = Math.min(au.clientWidth * devicePixelRatio, 1200); au.height = au.width * .75; gl.viewport(0, 0, au.width, au.height); paint(); }).observe(au);
      if (!calm) new IntersectionObserver(e => { cancelAnimationFrame(raf); if (e.at(-1).isIntersecting) { last = performance.now(); raf = requestAnimationFrame(loop); } }).observe(au);
      au.classList.add('on');
    }; mask.src = au.dataset.sky;
  }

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
