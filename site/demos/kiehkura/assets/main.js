// Kiehkura demo: hair-length prices, opening hours and a pretend booking. Nothing is sent anywhere.
(function () {
  // Prices by hair length.
  var prices = document.querySelectorAll('.price[data-p]');
  function setLen(i, animate) {
    prices.forEach(function (el) {
      var v = Number(el.dataset.p.split(',')[i]);
      var txt = v === 0 ? 'Maksuton' : v + ' €';
      if (el.textContent === txt) return;
      el.textContent = txt;
      if (animate) { el.classList.remove('is-changing'); void el.offsetWidth; el.classList.add('is-changing'); }
    });
  }
  document.querySelectorAll('input[name=len]').forEach(function (r) {
    r.addEventListener('change', function () { setLen(Number(r.value), true); });
  });

  // Opening hours: [open, close] in hours, by getDay().
  var HOURS = { 0: null, 1: null, 2: [10, 19], 3: [10, 19], 4: [10, 19], 5: [10, 19], 6: [10, 16] };
  var now = new Date();
  var today = HOURS[now.getDay()];
  var h = now.getHours() + now.getMinutes() / 60;
  var openEl = document.getElementById('open-now');
  if (today && h >= today[0] && h < today[1]) {
    openEl.textContent = 'Auki nyt, tänään klo ' + today[1] + ' asti';
    openEl.classList.add('is-open');
  }
  var row = document.querySelector('.hours tr[data-d="' + now.getDay() + '"]');
  if (row) row.classList.add('is-today');

  // Booking: the next six opening days, with some times taken.
  var DAYS = ['su', 'ma', 'ti', 'ke', 'to', 'pe', 'la'];
  var days = document.getElementById('days');
  var times = document.getElementById('times');
  var d = new Date(now); var n = 0;
  while (n < 6) {
    d.setDate(d.getDate() + 1);
    if (!HOURS[d.getDay()]) continue;
    var label = DAYS[d.getDay()] + ' ' + d.getDate() + '.' + (d.getMonth() + 1) + '.';
    days.insertAdjacentHTML('beforeend', '<label><input type="radio" name="day" value="' + label + '"' + (n === 0 ? ' checked' : '') + ' data-dow="' + d.getDay() + '" data-seed="' + d.getDate() + '"><span>' + label + '</span></label>');
    n++;
  }
  function fillTimes() {
    var day = days.querySelector('input:checked');
    var close = HOURS[day.dataset.dow][1];
    var seed = Number(day.dataset.seed);
    times.innerHTML = '';
    var first = true;
    for (var t = 10; t < close - 1; t += 1.5) {
      var hh = Math.floor(t), mm = t % 1 ? '30' : '00';
      var taken = (Math.floor(t * 2) + seed) % 3 === 0;
      times.insertAdjacentHTML('beforeend', '<label><input type="radio" name="time" value="' + hh + '.' + mm + '"' + (taken ? ' disabled' : (first ? ' checked' : '')) + '><span>' + hh + '.' + mm + '</span></label>');
      if (!taken) first = false;
    }
  }
  days.addEventListener('change', fillTimes);
  fillTimes();

  // Phone: the sticky booking button appears once the hero's own buttons have scrolled away.
  var dock = document.getElementById('dock');
  var heroCta = document.querySelector('.hero__cta');
  var booking = document.getElementById('varaa');
  if ('IntersectionObserver' in window && dock && heroCta) {
    var seen = { cta: true, book: false };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { seen[e.target === heroCta ? 'cta' : 'book'] = e.isIntersecting; });
      dock.classList.toggle('is-shown', !seen.cta && !seen.book);
    });
    io.observe(heroCta); io.observe(booking);
  } else if (dock) { dock.classList.add('is-shown'); }

  var form = document.getElementById('booker');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var t = times.querySelector('input:checked');
    var out = document.getElementById('b-out');
    if (!t) { out.textContent = 'Valitse vapaa aika.'; return; }
    out.textContent = 'Varattu: ' + document.getElementById('b-svc').value + ', ' + days.querySelector('input:checked').value + ' klo ' + t.value + '. Tämä on demo, joten varausta ei oikeasti tehty.';
  });
})();
