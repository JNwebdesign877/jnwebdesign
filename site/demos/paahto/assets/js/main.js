(() => {
  const doc = document.documentElement;
  doc.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = id => document.getElementById(id);

  /* ---------- header + phone menu ---------- */
  const top = $('top');
  const home = !!$('hero');
  const onScrollHeader = () => top.classList.toggle('solid', !home || scrollY > 40);
  const btn = $('menuBtn');
  const setMenu = open => { btn.setAttribute('aria-expanded', open); doc.classList.toggle('menu-open', open); };
  btn.addEventListener('click', () => setMenu(btn.getAttribute('aria-expanded') !== 'true'));
  addEventListener('keydown', e => { if (e.key === 'Escape' && doc.classList.contains('menu-open')) { setMenu(false); btn.focus(); } });
  $('nav').addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });

  /* ---------- open state (every page) ---------- */
  const days = ['su', 'ma', 'ti', 'ke', 'to', 'pe', 'la'];
  const hours = { 0: [9, 16], 1: [7, 18], 2: [7, 18], 3: [7, 18], 4: [7, 18], 5: [7, 18], 6: [8, 17] };
  const pad = n => String(n).padStart(2, '0');
  function clock() {
    const d = new Date();
    const [o, c] = hours[d.getDay()];
    const hr = d.getHours() + d.getMinutes() / 60;
    const open = hr >= o && hr < c;
    const chip = $('openChip');
    chip.classList.toggle('closed', !open);
    chip.lastElementChild.textContent = open ? `Auki nyt, ${o}–${c}` : `Tänään ${o}–${c}`;
    if (!$('tDate')) return;
    $('tDate').textContent = `${days[d.getDay()]} ${d.getDate()}.${d.getMonth() + 1}.`;
    $('tTime').textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
    $('tOpen').textContent = open ? 'Auki nyt' : (hr < o ? `Avataan klo ${o}` : 'Suljettu nyt');
    $('tHours').textContent = `${o}–${c}`;
    document.querySelector('.t-open').classList.toggle('closed', !open);
    // buns sell through the day: fresh batch at 7, again at 12
    const b = hr < 12 ? Math.max(3, Math.round(24 - (hr - 7) * 3)) : Math.max(2, Math.round(20 - (hr - 12) * 3));
    if ($('buns').textContent !== String(b)) $('buns').textContent = b;
  }
  clock(); setInterval(clock, 30000);

  /* ---------- home hero ---------- */
  let heroScroll = () => {};
  if (home) {
    const hero = $('hero');
    const ticket = hero.querySelector('.ticket');
    const slot = $('todaySlot');
    const mq = matchMedia('(max-width: 640px)');
    const placeTicket = () => { (mq.matches ? slot : hero).appendChild(ticket); };
    mq.addEventListener('change', placeTicket); placeTicket();
    heroScroll = () => {
      const p = Math.min(Math.max(scrollY / hero.offsetHeight, 0), 1);
      hero.style.setProperty('--zoom', (1 + p * .14).toFixed(4));
      hero.querySelector('.hero-copy').style.opacity = String(1 - p * 1.6);
      ticket.style.translate = mq.matches ? '' : `0 ${(-p * 120).toFixed(1)}px`;
    };
    // a bun gets sold while you watch
    if (!reduce) setTimeout(() => {
      const el = $('buns');
      el.textContent = Math.max(1, +el.textContent - 1); el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick');
    }, 5200);
  }

  let ticking = false;
  const frame = () => { ticking = false; onScrollHeader(); if (!reduce) heroScroll(); };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener('resize', frame);
  frame();
})();

/* ================= menu, order, roast, visit ================= */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const eur = n => n.toFixed(2).replace('.', ',') + ' €';
  const plus = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  const minus = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>';

  if (document.querySelector('.tabs')) {
  /* tabs */
  const tabs = [...document.querySelectorAll('.tabs [role=tab]')];
  const ink = document.querySelector('.tab-ink');
  const photos = [...document.querySelectorAll('.menu-photo img')];
  const moveInk = t => { ink.style.setProperty('--x', t.offsetLeft + (t === tabs[0] ? 0 : 16) + 'px'); ink.style.setProperty('--w', (t.offsetWidth - (t === tabs[0] ? 16 : 32)) + 'px'); };
  function select(t, focus) {
    tabs.forEach(x => {
      const on = x === t;
      x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    });
    const key = t.id.replace('tab-', '');
    photos.forEach(p => p.classList.toggle('on', p.dataset.for === key));
    moveInk(t); if (focus) t.focus();
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', e => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length], true); }
    });
  });
  addEventListener('resize', () => moveInk(tabs.find(t => t.getAttribute('aria-selected') === 'true')));
  document.fonts.ready.then(() => moveInk(tabs.find(t => t.getAttribute('aria-selected') === 'true')));

  /* quantity steppers */
  const cart = new Map();
  const items = [...document.querySelectorAll('.items li')];
  items.forEach(li => {
    const name = li.querySelector('h2').textContent;
    const q = document.createElement('div');
    q.className = 'qty';
    q.innerHTML = `<button class="minus" type="button" aria-label="Vähennä: ${name}">${minus}</button><output aria-live="polite">0</output><button class="plus" type="button" aria-label="Lisää tilaukseen: ${name}">${plus}</button>`;
    li.appendChild(q);
    q.querySelector('.plus').addEventListener('click', () => change(li, 1));
    q.querySelector('.minus').addEventListener('click', () => change(li, -1));
  });
  function change(li, d) {
    const id = li.dataset.id;
    const cur = cart.get(id) || { n: 0, name: li.querySelector('h2').textContent.split(' · ')[0], price: +li.dataset.price };
    cur.n = Math.max(0, Math.min(9, cur.n + d));
    if (cur.n) cart.set(id, cur); else cart.delete(id);
    const q = li.querySelector('.qty');
    q.classList.toggle('has', cur.n > 0);
    q.querySelector('output').textContent = cur.n;
    render(id);
  }

  /* receipt */
  const lines = document.getElementById('oLines');
  const empty = document.getElementById('oEmpty');
  const total = document.getElementById('oTotal');
  const go = document.getElementById('oGo');
  function render(changed) {
    lines.innerHTML = '';
    let sum = 0;
    cart.forEach((v, k) => {
      sum += v.n * v.price;
      const li = document.createElement('li');
      if (k !== changed) li.style.animation = 'none';
      li.innerHTML = `<b>${v.n}×</b><span>${v.name}</span><span class="dots"></span><span>${(v.n * v.price).toFixed(2).replace('.', ',')}</span>`;
      lines.appendChild(li);
    });
    empty.hidden = cart.size > 0;
    total.textContent = eur(sum);
    go.disabled = cart.size === 0;
    if (cart.size) err.textContent = '';
  }

  /* pickup times: next slots from now (or from opening) */
  const when = document.getElementById('oWhen');
  let pick = null;
  function slots() {
    const now = new Date();
    const hrs = { 0: [9, 16], 6: [8, 17] }[now.getDay()] || [7, 18];
    const open = new Date(now); open.setHours(hrs[0], 0, 0, 0);
    const close = new Date(now); close.setHours(hrs[1], 0, 0, 0);
    let base = now < open ? open : new Date(now.getTime() + 10 * 60000);
    const tomorrow = now >= new Date(close.getTime() - 20 * 60000);
    if (tomorrow) { base = new Date(open.getTime() + 86400000); }
    base.setMinutes(Math.ceil(base.getMinutes() / 5) * 5, 0, 0);
    const out = [];
    for (let i = 0; i < 4; i++) out.push(new Date(base.getTime() + i * 15 * 60000));
    when.innerHTML = '';
    out.forEach((d, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      const t = `${d.getHours()}.${String(d.getMinutes()).padStart(2, '0')}`;
      b.textContent = (i === 0 && !tomorrow && now >= open ? 'Heti · ' : '') + (tomorrow && i === 0 ? 'huom. ' : '') + t;
      b.dataset.t = (tomorrow ? 'huomenna ' : '') + 'klo ' + t;
      b.setAttribute('aria-pressed', i === 0);
      b.addEventListener('click', () => { when.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); pick = b.dataset.t; });
      when.appendChild(b);
    });
    pick = out.length ? when.firstChild.dataset.t : null;
  }
  slots();

  const nameIn = document.getElementById('oName');
  const err = document.getElementById('oErr');
  nameIn.addEventListener('input', () => { nameIn.removeAttribute('aria-invalid'); err.textContent = ''; });
  const roll = document.querySelector('.o-roll'), done = document.getElementById('oDone');
  go.addEventListener('click', () => {
    const nm = nameIn.value.trim();
    if (!nm) { nameIn.setAttribute('aria-invalid', 'true'); err.textContent = 'Kirjoita nimi, niin tunnistamme kuppisi tiskillä.'; nameIn.focus(); return; }
    go.disabled = true; go.textContent = 'Lähetetään…';
    setTimeout(() => {
      document.getElementById('oNum').textContent = String(30 + Math.floor(Math.random() * 60)).padStart(3, '0');
      document.getElementById('oReady').textContent = 'Valmiina ' + pick;
      let n = 0; cart.forEach(v => n += v.n);
      document.getElementById('oWho').textContent = `${nm} · ${n} ${n === 1 ? 'tuote' : 'tuotetta'} · ${total.textContent}`;
      roll.hidden = true; done.hidden = false;
      done.querySelector('#oNew').focus({ preventScroll: true });
    }, reduce ? 0 : 700);
  });
  document.getElementById('oNew').addEventListener('click', () => {
    cart.clear();
    document.querySelectorAll('.qty').forEach(q => { q.classList.remove('has'); q.querySelector('output').textContent = 0; });
    nameIn.value = ''; go.textContent = 'Tilaa noudettavaksi';
    render(); slots();
    done.hidden = true; roll.hidden = false;
  });

  // open a tab from the address, e.g. lista.html#p-pavut
  const fromHash = tabs.find(t => '#' + t.getAttribute('aria-controls') === location.hash);
  if (fromHash) select(fromHash);
  }

  /* roast story: photos wipe up, text swaps, meter browns */
  if (document.getElementById('paahtimo')) {
  const roast = document.getElementById('paahtimo');
  const rImgs = [...roast.querySelectorAll('.r-photos img')];
  const rSteps = [...roast.querySelectorAll('.r-step')];
  const bar = roast.querySelector('.r-bar');
  rSteps[0].classList.add('on');
  function roastScroll() {
    const r = roast.getBoundingClientRect();
    const span = roast.offsetHeight - innerHeight;
    const p = Math.min(Math.max(-r.top / span, 0), 1);
    bar.style.setProperty('--rp', p.toFixed(3));
    const seg = p * rImgs.length;
    rImgs.forEach((img, i) => {
      if (i === 0) return;
      const local = Math.min(Math.max((seg - i + .35) / .55, 0), 1);
      const e = 1 - Math.pow(1 - local, 3);
      img.style.clipPath = `inset(${((1 - e) * 100).toFixed(2)}% 0 0 0)`;
      img.style.transform = `scale(${(1.12 - e * .12).toFixed(4)})`;
    });
    const idx = Math.min(rSteps.length - 1, Math.floor(seg + .1));
    rSteps.forEach((s, i) => s.classList.toggle('on', i === idx));
  }
  let tk = false;
  addEventListener('scroll', () => { if (!tk) { tk = true; requestAnimationFrame(() => { tk = false; roastScroll(); }); } }, { passive: true });
  roastScroll();

  }

  /* today's hours */
  const day = new Date().getDay();
  document.querySelectorAll('.hours tr').forEach(tr => tr.classList.toggle('today', tr.dataset.d.split(' ').includes(String(day))));

  /* reveals */
  const rv = document.querySelectorAll('.menu-head, .menu-grid, .v-text > *, .f-row');
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
    rv.forEach(el => { el.classList.add('rv'); io.observe(el); });
  }
})();
