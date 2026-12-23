(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
  const span = (t, a, b) => clamp((t - a) / (b - a)), soft = t => t * t * (3 - 2 * t);
  document.documentElement.classList.add('js');

  const burger = $('.burger'), nav = $('#nav');
  burger.onclick = () => burger.setAttribute('aria-expanded', nav.classList.toggle('open'));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { burger.click(); burger.focus(); } });

  // ---- map camera, shared by the walk and the Ruka page
  const PL = { shop: 1, food: 1, rental: 1, eturinne: 1, kelorinne: 1, bus: 1 };
  function makeMap(box) {
    const cam = $('.cam', box), svg = $('.map-svg', box), pin = {}, route = {};
    $$('.pin', svg).forEach(p => { const m = p.getAttribute('transform').match(/([\d.]+) ([\d.]+)/); pin[p.dataset.pin] = [p, +m[1], +m[2] + 60]; });
    $$('.route', svg).forEach(r => route[r.dataset.route] = r);
    let shown = null;
    // Frame the cabin and a place together inside the free part of the box.
    const look = (id, free) => {
      const W = box.clientWidth, H = box.clientHeight, base = Math.max(W / 1600, H / 1000), ox = (W - 1600 * base) / 2, oy = (H - 1000 * base) / 2;
      const f = free || { x: 0, y: 0, w: W, h: H };
      const pts = id ? [[800, 600], [pin[id][1], pin[id][2]]] : [[430, 250], [1170, 1000]];
      const x0 = Math.min(...pts.map(p => p[0])) - 130, x1 = Math.max(...pts.map(p => p[0])) + 130, y0 = Math.min(...pts.map(p => p[1])) - (id ? 150 : 0), y1 = Math.max(...pts.map(p => p[1])) + (id ? 110 : 0);
      let k = Math.min(f.w / (x1 - x0), f.h / (y1 - y0), base * 1.75);
      k = Math.max(k, base);
      let tx = f.x + f.w / 2 - k * (x0 + x1) / 2, ty = f.y + f.h / 2 - k * (y0 + y1) / 2;
      const s = k / base, lx = 120 * k, ly = 120 * k; // the drawing bleeds past its frame
      tx = clamp(tx, W - 1600 * k - lx, lx); ty = clamp(ty, H - 1000 * k - ly, ly);
      cam.style.transform = `translate(${tx - ox * s}px,${ty - oy * s}px) scale(${s})`;
    };
    const show = (id, free, keep) => {
      const key = id + '|' + box.clientWidth + '|' + box.clientHeight; if (key === shown) return; shown = key;
      const ids = Object.keys(PL), at = ids.indexOf(id);
      ids.forEach((p, i) => { route[p].classList.toggle('on', calm || p === id || (keep && i < at)); pin[p][0].classList.toggle('on', p === id); });
      look(id, free);
    };
    svg.style.overflow = 'visible';
    new IntersectionObserver(e => svg.classList.toggle('still', !e[0].isIntersecting)).observe(box);
    return { show };
  }
  function snow(cv) {
    if (!cv || calm) return; const c = cv.getContext('2d'); let W, H, on = false, F = [];
    new ResizeObserver(() => { W = cv.width = cv.clientWidth; H = cv.height = cv.clientHeight; F = Array.from({ length: Math.round(W / 13) }, () => [Math.random() * W, Math.random() * H, 1 + Math.random() * 2.4, Math.random() * 6]); }).observe(cv);
    const draw = t => { if (!on) return; c.clearRect(0, 0, W, H); c.fillStyle = '#fff'; c.strokeStyle = 'rgb(61 74 134/.25)'; for (const f of F) { f[1] += f[2] * .32; if (f[1] > H + 5) { f[1] = -5; f[0] = Math.random() * W; } c.beginPath(); c.arc(f[0] + Math.sin(t / 1600 + f[3]) * 14, f[1], f[2], 0, 7); c.fill(); c.stroke(); } requestAnimationFrame(draw); };
    new IntersectionObserver(e => { const was = on; on = e[0].isIntersecting; if (on && !was) requestAnimationFrame(draw); }).observe(cv);
  }
  $$('.snow').forEach(snow);

  // ---- the walk through the cabin
  const walk = $('.walk');
  if (walk && calm) $$('.route', walk).forEach(r => r.classList.add('on'));
  if (walk && !calm) {
    walk.classList.add('live');
    const stage = $('.stage', walk), L = $$('.layer', walk), door = $('.door', walk), leaf = $('.leaf', walk), caps = $$('.cap', walk), tabs = $$('.tabs button', walk);
    const inner = L.map(l => l.firstElementChild), map = makeMap($('.layer-map', walk)), plist = $$('.cap .place', walk), ids = Object.keys(PL);
    const T = 1.25, N = L.length - 1, M = 4.2; let W, H, small, tab = -1;
    const size = () => { W = stage.clientWidth; H = stage.clientHeight; small = W < 861; walk.style.setProperty('--len', `calc(${(N * T + M + 1) * 100}svh)`); };
    const vh = () => innerHeight;
    const frame = () => {
      const s = clamp(-(walk.getBoundingClientRect().top - (innerHeight - H)) / vh(), 0, N * T + M);
      const i = Math.min(N, Math.floor(s / T)), t = i < N ? (s - i * T) / T : 0, last = i === N;
      const appear = soft(span(t, .16, .3)), open = soft(span(t, .3, .52)), go = span(t, .5, 1);
      const dw = small ? W * .5 : Math.min(W * .2, H * .42), dh = Math.min(dw * 1.95, H * (small ? .52 : .74));
      const bottom = small ? H * .6 : H - 52, cx0 = small ? W * .5 : W * .7, jamb = small ? 12 : 18;
      const full = Math.max((W + jamb * 6) / dw, (H + jamb * 4) / dh) * 1.12, z = Math.pow(full, soft(go) * .35 + go * .65);
      const w = dw * z, h = dh * z, cx = mix(cx0, W / 2, 1 - (full - z) / (full - 1)), cy = mix(bottom - dh / 2, H / 2, 1 - (full - z) / (full - 1));
      const x = cx - w / 2, y = cy - h / 2;
      L.forEach((l, j) => {
        const on = j === i || (j === i + 1 && open > 0); l.classList.toggle('on', on); if (!on) return; l.style.zIndex = j;
        l.classList.toggle('still', t > .5 && !last);
        if (j === i) { l.style.clipPath = ''; l.style.transformOrigin = `${cx0}px ${bottom - dh / 2}px`; l.style.transform = !last && go > 0 ? `translate(${cx - cx0}px,${cy - (bottom - dh / 2)}px) scale(${z})` : ''; if (j < N) inner[j].style.transform = ''; }
        else { l.style.transform = ''; l.style.clipPath = `inset(${Math.max(0, y)}px ${Math.max(0, W - x - w)}px ${Math.max(0, H - y - h)}px ${Math.max(0, x)}px)`; if (j < N) { inner[j].style.transformOrigin = `${cx}px ${cy}px`; inner[j].style.transform = `scale(${mix(1.16, 1, soft(go))})`; } }
      });
      const jb = jamb * Math.sqrt(z), vis = !last && appear > 0 && go < 1;
      door.style.opacity = vis ? appear : 0; door.style.zIndex = N + 1;
      if (vis) { door.style.borderWidth = `${jb}px ${jb}px 0`; door.style.width = w + jb * 2 + 'px'; door.style.height = h + jb + 'px'; door.style.transform = `translate(${x - jb}px,${y - jb}px) scale(${mix(.94, 1, appear)})`; leaf.style.transform = `rotateY(${-open * 104}deg)`; leaf.style.visibility = open < 1 ? 'visible' : 'hidden'; }
      const cur = t > .8 ? i + 1 : i, capOn = t > .86 || t < .5;
      caps.forEach((c, j) => c.classList.toggle('on', j === cur && capOn));
      if (cur !== tab) { tab = cur; tabs.forEach((b, j) => { if (j === cur) { b.setAttribute('aria-current', 'step'); if (small) b.parentElement.scrollTo({ left: b.offsetLeft - W / 2 + b.offsetWidth / 2, behavior: 'smooth' }); } else b.removeAttribute('aria-current'); }); }
      const m = s - N * T, k = m < .35 ? -1 : Math.min(5, Math.floor((m - .35) / .6)), id = ids[k] || null;
      if (i >= N - 1) { plist.forEach((p, j) => p.classList.toggle('on', j === (small ? Math.max(0, k) : k))); map.show(id, small ? { x: 0, y: 20, w: W, h: H - 230 } : { x: W * .38, y: 20, w: W * .6, h: H - 90 }, true); }
    };
    let q = false; const tick = () => { if (!q) { q = true; requestAnimationFrame(() => { q = false; frame(); }); } };
    size(); frame(); addEventListener('scroll', tick, { passive: true }); new ResizeObserver(() => { size(); frame(); }).observe(stage);
    tabs.forEach((b, j) => b.onclick = () => scrollTo({ top: walk.offsetTop - (innerHeight - H) + j * T * vh() + 2, behavior: 'smooth' }));
  }

  // ---- tap map on the Ruka page
  const tap = $('.tapmap');
  if (tap) { const box = $('.cam-box', tap), map = makeMap(box), bs = $$('.place', tap); let cur = null;
    const set = id => { cur = id; map.show(id, null, false); bs.forEach(b => { const on = b.dataset.place === id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); };
    bs.forEach(b => b.onclick = () => set(cur === b.dataset.place ? null : b.dataset.place)); set(null); new ResizeObserver(() => map.show(cur, null, false)).observe(box); }

  // ---- larger photo
  const box = $('.box');
  document.addEventListener('click', e => { const s = e.target.closest('.shot'); if (s) { const i = $('img', box); i.src = s.dataset.full; i.alt = $('img', s).alt; box.showModal(); } else if (e.target === box || e.target.closest('.box .btn')) box.close(); });

  // ---- gallery
  const strip = $('.strip');
  if (strip) { const step = d => strip.scrollBy({ left: d * (strip.firstElementChild.offsetWidth + 16), behavior: calm ? 'auto' : 'smooth' }), a = $$('.gal .arr');
    a.forEach(b => b.onclick = () => step(+b.dataset.dir)); const up = () => { a[0].disabled = strip.scrollLeft < 4; a[1].disabled = strip.scrollLeft > strip.scrollWidth - strip.clientWidth - 4; }; strip.addEventListener('scroll', up, { passive: true }); up();
    strip.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); step(e.key === 'ArrowLeft' ? -1 : 1); } }); }

  // ---- booking request
  const form = $('#bookform'); if (!form) return;
  const cfg = JSON.parse(form.dataset.cfg), F = JSON.parse(form.dataset.f), lang = document.documentElement.lang, loc = { fi: 'fi-FI', en: 'en-GB', sv: 'sv-FI' }[lang];
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, un = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const today = iso(new Date()), money = n => new Intl.NumberFormat(loc, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n), day = s => un(s).toLocaleDateString(loc, { weekday: 'short', day: 'numeric', month: 'numeric', year: 'numeric' });
  let st = { from: null, to: null, g: 4, off: 0 }; const fields = ['name', 'email', 'phone', 'msg'];
  try { const o = JSON.parse(sessionStorage.k27 || 'null'); if (o) { if (o.st.from >= today) st = { ...st, ...o.st }; else st.g = o.st.g; fields.forEach(f => $('#' + f).value = o[f] || ''); } } catch {}
  const save = () => { try { sessionStorage.k27 = JSON.stringify({ st, ...Object.fromEntries(fields.map(f => [f, $('#' + f).value])) }); } catch {} };
  const nights = () => st.from && st.to ? Math.round((un(st.to) - un(st.from)) / 864e5) : 0;
  const price = n => n < 7 ? n * cfg.nightFrom : Math.round(n / 7 * cfg.weekFrom);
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
    $('#sum').hidden = !n; if (n) { $('#sumprice').textContent = `${F.from} ${money(price(n))}`; $('#sumnights').textContent = `${n} ${n === 1 ? F.night : F.nights}`; err('dates', false); }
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
