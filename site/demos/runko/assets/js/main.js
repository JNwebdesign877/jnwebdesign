/* Runko Rakennus · demo by JN Design */
(() => {
  const d = document, root = d.documentElement;
  root.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* header + menu */
  const top = d.querySelector('.top');
  const onHead = () => top && top.classList.toggle('is-solid', scrollY > 40 || !d.querySelector('.hero'));
  onHead(); addEventListener('scroll', onHead, { passive: true });
  const mb = d.getElementById('menuBtn'), nav = d.getElementById('nav');
  if (mb && nav) {
    mb.addEventListener('click', () => {
      const open = mb.getAttribute('aria-expanded') !== 'true';
      mb.setAttribute('aria-expanded', open);
      nav.classList.toggle('is-open', open);
      top.classList.toggle('menu-open', open);
    });
    nav.addEventListener('click', e => { if (e.target.closest('a')) { mb.setAttribute('aria-expanded', 'false'); nav.classList.remove('is-open'); top.classList.remove('menu-open'); } });
  }

  /* split big titles into letters */
  d.querySelectorAll('[data-split]').forEach(el => {
    const txt = el.textContent;
    el.setAttribute('aria-label', el.getAttribute('aria-label') || txt);
    el.innerHTML = [...txt].map((c, i) => c === ' ' ? ' ' : `<span class="ltr" aria-hidden="true" style="--i:${i}">${c}</span>`).join('');
  });

  /* reveal on scroll */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  d.querySelectorAll('.rv, .gantt, [data-count]').forEach(el => io.observe(el));

  /* count-ups */
  const countIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; countIO.unobserve(e.target);
    const el = e.target, to = +el.dataset.count;
    if (reduce) { el.textContent = to; return; }
    const t0 = performance.now(), dur = 1600;
    const step = t => { const k = clamp((t - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 4))); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: .6 });
  d.querySelectorAll('[data-count]').forEach(el => countIO.observe(el));

  /* hero parallax */
  const ph = d.querySelector('.hero .ph');
  if (ph && !reduce) addEventListener('scroll', () => { if (scrollY < innerHeight * 1.2) ph.style.setProperty('--py', (scrollY * .22) + 'px'); }, { passive: true });

  /* blueprint scroll */
  const bp = d.querySelector('.bp');
  if (bp) {
    const groups = [...bp.querySelectorAll('.bp-svg .st')].map(g => [...g.querySelectorAll('path')]);
    const stages = [...bp.querySelectorAll('.bp-stage')];
    const photos = [...bp.querySelectorAll('.bp-photos img')];
    const rail = [...bp.querySelectorAll('.bp-rail li')];
    const svg = bp.querySelector('.bp-svg');
    let last = -1, ticking = false;
    const paint = () => {
      ticking = false;
      const r = bp.getBoundingClientRect();
      const p = reduce ? 1 : clamp(-r.top / (r.height - innerHeight));
      const n = groups.length;
      const active = Math.min(n - 1, Math.floor(p * n * 0.999));
      groups.forEach((els, gi) => {
        const sp = clamp((p - gi / n) / (1 / n) * 1.15);
        const m = els.length;
        els.forEach((el, j) => {
          const s = (j / m) * .55, e = clamp((sp - s) / .45);
          el.style.strokeDashoffset = 1 - e;
        });
        const g = els[0] && els[0].parentNode;
        if (g) { g.classList.toggle('live', sp > 0 && sp < 1); }
        if (rail[gi]) rail[gi].style.setProperty('--f', clamp(sp));
        if (gi === n - 1) svg.style.setProperty('--lit', clamp((sp - .55) / .4));
      });
      svg.style.setProperty('--dimo', p > .9 ? 1 : 0);
      if (active !== last) {
        last = active;
        stages.forEach((s, i) => s.classList.toggle('on', i === active));
        photos.forEach((s, i) => s.classList.toggle('on', i === active));
        rail.forEach((s, i) => s.classList.toggle('on', i === active));
      }
    };
    const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(paint); } };
    addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); paint();
  }

  /* film strip drag */
  d.querySelectorAll('.strip').forEach(st => {
    let down = false, x0 = 0, s0 = 0, moved = 0;
    st.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = 0; x0 = e.clientX; s0 = st.scrollLeft; st.classList.add('dragging'); });
    addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - x0; moved = Math.max(moved, Math.abs(dx)); st.scrollLeft = s0 - dx; });
    addEventListener('pointerup', () => { if (!down) return; down = false; st.classList.remove('dragging'); });
    st.addEventListener('click', e => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
    st.addEventListener('dragstart', e => e.preventDefault());
  });

  /* compare slider */
  d.querySelectorAll('.cmp').forEach(c => {
    const btn = c.querySelector('button');
    const set = v => { v = clamp(v, 2, 98); c.style.setProperty('--x', v + '%'); btn.setAttribute('aria-valuenow', Math.round(v)); };
    const fromE = e => { const r = c.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); };
    let on = false;
    c.addEventListener('pointerdown', e => { on = true; c.setPointerCapture(e.pointerId); fromE(e); });
    c.addEventListener('pointermove', e => on && fromE(e));
    c.addEventListener('pointerup', () => on = false);
    btn.addEventListener('keydown', e => {
      const v = parseFloat(getComputedStyle(c).getPropertyValue('--x')) || 50;
      if (e.key === 'ArrowLeft') { set(v - 5); e.preventDefault(); }
      if (e.key === 'ArrowRight') { set(v + 5); e.preventDefault(); }
    });
    if (!reduce) {
      const intro = new IntersectionObserver(es => es.forEach(en => {
        if (!en.isIntersecting) return; intro.disconnect();
        const t0 = performance.now();
        const run = t => { const k = clamp((t - t0) / 1800); set(52 + Math.sin(k * Math.PI * 2) * 22 * (1 - k)); if (k < 1 && !on) requestAnimationFrame(run); };
        requestAnimationFrame(run);
      }), { threshold: .6 });
      intro.observe(c);
    }
  });

  /* project filters */
  const fl = d.querySelector('.filters');
  if (fl) {
    const items = [...d.querySelectorAll('.proj')], cnt = fl.querySelector('.count');
    fl.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      fl.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
      const f = b.dataset.f; let n = 0;
      items.forEach(it => { const show = f === 'all' || it.dataset.type === f; it.hidden = !show; if (show) n++; });
      cnt.textContent = n + (n === 1 ? ' kohde' : ' kohdetta');
    });
  }

  /* planner */
  const pl = d.getElementById('planner');
  if (pl) {
    const $ = s => pl.querySelector(s);
    const size = $('#size'), out = $('#sizeOut');
    const months = ['tammikuu', 'helmikuu', 'maaliskuu', 'huhtikuu', 'toukokuu', 'kesäkuu', 'heinäkuu', 'elokuu', 'syyskuu', 'lokakuu', 'marraskuu', 'joulukuu'];
    const rows = [...pl.querySelectorAll('.mini .r')];
    const calc = () => {
      const type = pl.querySelector('[name=tyyppi]:checked').value;
      const fl = +pl.querySelector('[name=kerros]:checked').value;
      const site = pl.querySelector('[name=tontti]:checked').value;
      const scope = pl.querySelector('[name=laajuus]:checked').value;
      const m2 = +size.value;
      out.innerHTML = m2 + '<small>m²</small>';
      size.style.setProperty('--v', ((m2 - size.min) / (size.max - size.min) * 100) + '%');
      // schedule in weeks
      const big = (m2 - 90) / 170; // 0..1
      const ground = site === 'valmis' ? 2 : 4;
      const found = 3 + (type === 'pari' ? 1 : 0);
      const frame = Math.round(4 + big * 3 + (fl > 1 ? 1 : 0) + (type === 'pari' ? 1 : 0));
      const roof = Math.round(3 + big * 1.5);
      const tech = Math.round(7 + big * 4);
      const inside = scope === 'avaimet' ? Math.round(10 + big * 6 + (type === 'pari' ? 2 : 0)) : 0;
      let t = 0;
      const plan = [];
      plan.push([t, ground]); t += ground;
      plan.push([t, found]); t += found;
      plan.push([t, frame]); t += frame - 1;
      plan.push([t, roof]); t += roof;
      const techS = t - 1;
      plan.push([techS, scope === 'avaimet' ? tech : 2]);
      const inS = techS + Math.round(tech * .55);
      plan.push([inS, inside]);
      const end = scope === 'avaimet' ? Math.max(inS + inside, techS + tech) + 1 : t + 2;
      plan.push([end - 1, 1]);
      rows.forEach((r, i) => {
        const [s, du] = plan[i]; const b = r.querySelector('.b');
        b.style.setProperty('--s', s); b.style.setProperty('--d', Math.max(du, 0.0001));
        r.classList.toggle('off', du === 0);
      });
      pl.querySelector('.mini').style.setProperty('--wk', Math.max(40, end + 2));
      const lo = end, hi = end + 3;
      $('#weeks').textContent = lo + '–' + hi + ' vk';
      const start = new Date(); start.setDate(start.getDate() + 7 * 14); // design + permits ~14 wk
      const move = new Date(start); move.setDate(move.getDate() + 7 * hi);
      $('#move').textContent = months[move.getMonth()] + ' ' + move.getFullYear();
      // footprint
      const area = m2 / (fl === 2 ? 2 : fl === 1.5 ? 1.55 : 1) / (type === 'pari' ? 1 : 1);
      const depth = Math.sqrt(area / 1.7), width = area / depth;
      const W = 560, H = 270, sc = Math.min((W - 120) / 24, (H - 80) / 12);
      const w = width * sc, h = depth * sc, x = (W - w) / 2 + 10, y = (H - h) / 2;
      const fp = $('.fp'), fp2 = $('.fp2');
      fp.setAttribute('x', x); fp.setAttribute('y', y); fp.setAttribute('width', w); fp.setAttribute('height', h);
      fp2.setAttribute('x', type === 'pari' ? x + w / 2 : x); fp2.setAttribute('y', y); fp2.setAttribute('width', type === 'pari' ? 0.01 : 0.01); fp2.setAttribute('height', h);
      fp2.style.opacity = type === 'pari' ? 1 : 0;
      $('#dimW').setAttribute('d', `M${x} ${y + h + 22} H${x + w} M${x} ${y + h + 14} v16 M${x + w} ${y + h + 14} v16`);
      $('#dimH').setAttribute('d', `M${x - 22} ${y} V${y + h} M${x - 30} ${y} h16 M${x - 30} ${y + h} h16`);
      const tw = $('#tW'), th = $('#tH');
      tw.setAttribute('x', x + w / 2); tw.setAttribute('y', y + h + 44); tw.textContent = (Math.round(width * 10) * 100).toLocaleString('fi-FI');
      th.setAttribute('x', x - 40); th.setAttribute('y', y + h / 2); th.setAttribute('transform', `rotate(-90 ${x - 40} ${y + h / 2})`); th.textContent = (Math.round(depth * 10) * 100).toLocaleString('fi-FI');
      $('#planName').textContent = (type === 'pari' ? 'Paritalo' : 'Omakotitalo') + ', ' + (fl === 1 ? '1 krs' : fl === 1.5 ? '1½ krs' : '2 krs') + ', ' + m2 + ' m²';
      const msg = d.getElementById('msgSummary'); if (msg) msg.value = $('#planName').textContent + ' · ' + (scope === 'avaimet' ? 'avaimet käteen' : 'runko ja katto') + ' · tontti ' + (site === 'valmis' ? 'rakennusvalmis' : 'vaatii pohjatöitä');
    };
    pl.addEventListener('input', calc); calc();
  }

  /* form */
  const form = d.getElementById('form');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      let ok = true;
      form.querySelectorAll('[required]').forEach(inp => {
        const f = inp.closest('.field');
        const bad = !inp.value.trim() || (inp.type === 'email' && !/^\S+@\S+\.\S+$/.test(inp.value));
        f.classList.toggle('bad', bad); if (bad && ok) { inp.focus(); ok = false; }
      });
      if (!ok) return;
      const btn = form.querySelector('button[type=submit]');
      btn.disabled = true; btn.firstChild.textContent = 'Lähetetään… ';
      setTimeout(() => { form.classList.add('sent'); form.querySelector('.done').focus(); }, 900);
    });
    form.addEventListener('input', e => { const f = e.target.closest('.field'); if (f) f.classList.remove('bad'); });
  }
})();
