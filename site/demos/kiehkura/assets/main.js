// Kiehkura demo: hair-length prices, opening hours and a pretend booking. Nothing is sent anywhere.
(function () {
  var LEN_NAMES = ['lyhyet hiukset', 'hiukset olkapäille asti', 'pitkät hiukset'];
  var STYLISTS = ['Aino', 'Minttu', 'Sanni'];
  var DAYS = ['su', 'ma', 'ti', 'ke', 'to', 'pe', 'la'];
  var DAY_NAMES = ['sunnuntaina', 'maanantaina', 'tiistaina', 'keskiviikkona', 'torstaina', 'perjantaina', 'lauantaina'];
  // Opening hours: [open, close] in hours, by getDay().
  var HOURS = { 0: null, 1: null, 2: [10, 19], 3: [10, 19], 4: [10, 19], 5: [10, 19], 6: [10, 16] };
  var now = new Date();

  function euro(v) { return v === 0 ? 'Maksuton' : v + ' €'; }
  function hhmm(t) { var h = Math.floor(t), m = Math.round((t - h) * 60); return h + '.' + (m < 10 ? '0' : '') + m; }

  // ---- Price list: prices by hair length, kept in step with the booking form.
  var prices = document.querySelectorAll('.price[data-p]');
  var len = 1;
  function setLen(i, animate) {
    len = i;
    prices.forEach(function (el) {
      var txt = euro(Number(el.dataset.p.split(',')[i]));
      if (el.textContent === txt) return;
      el.textContent = txt;
      if (animate) { el.classList.remove('is-changing'); void el.offsetWidth; el.classList.add('is-changing'); }
    });
    document.querySelectorAll('input[name=len], input[name=blen]').forEach(function (r) { r.checked = Number(r.value) === i; });
    if (window.kiehkuraUpdate) window.kiehkuraUpdate();
  }
  document.querySelectorAll('input[name=len], input[name=blen]').forEach(function (r) {
    r.addEventListener('change', function () { setLen(Number(r.value), r.name === 'len'); });
  });

  // ---- Open now, or when it opens next.
  var openEl = document.getElementById('open-now');
  var h = now.getHours() + now.getMinutes() / 60;
  var today = HOURS[now.getDay()];
  if (today && h >= today[0] && h < today[1]) {
    openEl.textContent = 'Auki nyt, tänään klo ' + today[1] + ' asti';
    openEl.classList.add('is-open');
  } else {
    for (var k = 0; k < 8; k++) {
      var dd = (now.getDay() + k) % 7, hrs = HOURS[dd];
      if (!hrs || (k === 0 && h >= hrs[0])) continue;
      openEl.textContent = 'Suljettu nyt. Avataan ' + (k === 0 ? 'tänään' : k === 1 ? 'huomenna' : DAY_NAMES[dd]) + ' klo ' + hrs[0] + '.';
      break;
    }
  }
  var row = document.querySelector('.hours tr[data-d="' + now.getDay() + '"]');
  if (row) row.classList.add('is-today');

  // ---- Phone: the sticky booking button appears once the hero has scrolled away, and hides at the booking form.
  var dock = document.getElementById('dock');
  var hero = document.querySelector('.hero');
  var booking = document.getElementById('varaa');
  if ('IntersectionObserver' in window && dock && hero) {
    var seen = { hero: true, book: false };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { seen[e.target === hero ? 'hero' : 'book'] = e.isIntersecting; });
      dock.classList.toggle('is-shown', !seen.hero && !seen.book);
    });
    io.observe(hero); io.observe(booking);
  } else if (dock) { dock.classList.add('is-shown'); }

  // ---- Booking. Services come from the price list, so the two never disagree.
  var form = document.getElementById('booker');
  if (!form) return;
  var svcSel = document.getElementById('b-svc');
  var services = [];
  document.querySelectorAll('.menu__group').forEach(function (g) {
    var og = document.createElement('optgroup');
    og.label = g.querySelector('h3').textContent;
    g.querySelectorAll('li').forEach(function (li) {
      var s = { name: li.querySelector('.svc').textContent, min: Number(li.dataset.min), p: li.querySelector('.price').dataset.p.split(',').map(Number) };
      var o = document.createElement('option');
      o.value = services.length; o.textContent = s.name;
      services.push(s); og.appendChild(o);
    });
    svcSel.appendChild(og);
  });
  svcSel.value = String(services.findIndex(function (s) { return s.name === 'Leikkaus ja muotoilu'; }));

  var daysEl = document.getElementById('days');
  var timesEl = document.getElementById('times');
  var note = document.getElementById('times-note');
  var sum = document.getElementById('b-sum');

  // The next six opening days, starting tomorrow.
  var dayList = [];
  var d = new Date(now);
  while (dayList.length < 6) {
    d.setDate(d.getDate() + 1);
    if (!HOURS[d.getDay()]) continue;
    dayList.push({ dow: d.getDay(), date: d.getDate(), month: d.getMonth() + 1, label: DAYS[d.getDay()] + ' ' + d.getDate() + '.' + (d.getMonth() + 1) + '.' });
  }

  // A made-up but stable calendar: each stylist has two or three bookings a day.
  function rnd(n) { return ((n * 2654435761) % 4294967296) / 4294967296; }
  var calCache = {};
  function bookings(who, day) {
    var key = who + day.date + '.' + day.month;
    if (calCache[key]) return calCache[key];
    var seed = (STYLISTS.indexOf(who) + 1) * 977 + day.date * 131 + day.month * 17;
    var close = HOURS[day.dow][1], list = [], count = 2 + Math.floor(rnd(seed) * 2);
    for (var i = 0; i < count; i++) {
      var start = 10 + Math.floor(rnd(seed + i * 53 + 1) * (close - 10) * 2) / 2;
      var len = [1, 1.5, 2, 3][Math.floor(rnd(seed + i * 53 + 2) * 4)];
      list.push([start, start + len]);
    }
    return (calCache[key] = list);
  }
  function busy(who, day, t) {
    return bookings(who, day).some(function (b) { return t >= b[0] && t < b[1]; });
  }
  function freeFor(who, day, start, mins) {
    for (var t = start; t < start + mins / 60; t += 0.5) if (busy(who, day, t)) return false;
    return true;
  }
  // Start times on the hour where the whole service fits before closing.
  function slots(day) {
    var svc = services[Number(svcSel.value)];
    var whoSel = form.querySelector('input[name=who]:checked').value;
    var close = HOURS[day.dow][1], out = [];
    for (var t = 10; t + svc.min / 60 <= close; t += 1) {
      var team = whoSel ? [whoSel] : STYLISTS;
      var who = team.filter(function (w) { return freeFor(w, day, t, svc.min); })[0];
      if (who) out.push({ t: t, end: t + svc.min / 60, who: who });
    }
    return out;
  }

  function renderDays() {
    var cur = daysEl.querySelector('input:checked');
    var curIdx = cur ? Number(cur.value) : -1;
    var firstFree = -1;
    var counts = dayList.map(function (day) { return slots(day).length; });
    counts.forEach(function (c, i) { if (c && firstFree < 0) firstFree = i; });
    if (curIdx < 0 || !counts[curIdx]) curIdx = firstFree;
    daysEl.innerHTML = dayList.map(function (day, i) {
      var full = !counts[i];
      return '<label><input type="radio" name="day" value="' + i + '"' + (full ? ' disabled' : '') + (i === curIdx ? ' checked' : '') + '><span>' + day.label + (full ? ' <small>täynnä</small>' : '') + '</span></label>';
    }).join('');
  }

  function renderTimes() {
    var dayIn = daysEl.querySelector('input:checked');
    var prev = timesEl.querySelector('input:checked');
    var prevT = prev ? prev.value : null;
    timesEl.innerHTML = '';
    if (!dayIn) {
      note.hidden = false;
      note.textContent = 'Tälle palvelulle ei ole vapaita aikoja kuuden päivän sisällä. Soita, niin etsitään aika: 040 987 6543.';
      return;
    }
    note.hidden = true;
    var list = slots(dayList[Number(dayIn.value)]);
    var keep = list.some(function (s) { return String(s.t) === prevT; });
    timesEl.innerHTML = list.map(function (s, i) {
      var on = keep ? String(s.t) === prevT : i === 0;
      return '<label><input type="radio" name="time" value="' + s.t + '" data-end="' + s.end + '" data-who="' + s.who + '"' + (on ? ' checked' : '') + '><span>' + hhmm(s.t) + '</span></label>';
    }).join('');
  }

  function current() {
    var svc = services[Number(svcSel.value)];
    var dayIn = daysEl.querySelector('input:checked');
    var tIn = timesEl.querySelector('input:checked');
    if (!dayIn || !tIn) return null;
    var day = dayList[Number(dayIn.value)];
    return {
      svc: svc, day: day, who: tIn.dataset.who,
      text: svc.name + ', ' + LEN_NAMES[len] + '. ' + day.label + ' klo ' + hhmm(Number(tIn.value)) + '–' + hhmm(Number(tIn.dataset.end)) + ', kampaajana ' + tIn.dataset.who + '. ' + euro(svc.p[len]) + '.'
    };
  }
  function renderSummary() {
    var c = current();
    sum.textContent = c ? c.text : '';
  }
  function update() { renderDays(); renderTimes(); renderSummary(); }
  window.kiehkuraUpdate = renderSummary;

  svcSel.addEventListener('change', update);
  document.getElementById('who').addEventListener('change', update);
  daysEl.addEventListener('change', function () { renderTimes(); renderSummary(); });
  timesEl.addEventListener('change', renderSummary);
  update();

  // Contact fields: say what is missing next to the field.
  var fields = [['b-name', 'b-name-err', function (v) { return v.trim().length > 1; }],
                ['b-tel', 'b-tel-err', function (v) { return v.replace(/[^0-9]/g, '').length >= 7; }]];
  fields.forEach(function (f) {
    document.getElementById(f[0]).addEventListener('input', function () {
      if (f[2](this.value)) { document.getElementById(f[1]).hidden = true; this.removeAttribute('aria-invalid'); }
    });
  });

  var booked = document.getElementById('booked');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = null;
    fields.forEach(function (f) {
      var el = document.getElementById(f[0]), ok = f[2](el.value);
      document.getElementById(f[1]).hidden = ok;
      if (ok) el.removeAttribute('aria-invalid'); else { el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', f[1]); bad = bad || el; }
    });
    if (bad) { bad.focus(); return; }
    var c = current();
    if (!c) return;
    document.getElementById('booked-text').textContent = c.text + ' Vahvistus lähtisi numeroon ' + document.getElementById('b-tel').value.trim() + '.';
    form.hidden = true; booked.hidden = false; booked.focus();
  });
  document.getElementById('b-edit').addEventListener('click', function () {
    booked.hidden = true; form.hidden = false; svcSel.focus();
  });
})();
