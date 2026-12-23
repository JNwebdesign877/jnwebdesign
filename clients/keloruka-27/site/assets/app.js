(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
  const span = (t, a, b) => clamp((t - a) / (b - a)), soft = t => t * t * (3 - 2 * t);
  document.documentElement.classList.add('js');

  const burger = $('.burger'), nav = $('#nav');
  burger.onclick = () => burger.setAttribute('aria-expanded', nav.classList.toggle('open'));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { burger.click(); burger.focus(); } });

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
