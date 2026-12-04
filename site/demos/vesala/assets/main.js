// Vesala demo: price estimate and quote form. Nothing is sent anywhere.
(function () {
  var fmt = function (n) { return Math.round(n / 100) * 100; };
  var nf = new Intl.NumberFormat('fi-FI');
  var calc = document.getElementById('calc');
  var size = document.getElementById('size');
  var sizeOut = document.getElementById('size-out');

  // Rough per-m2 prices and fixed costs, invented for the demo.
  var SCOPE = { pinta: { base: 1800, perM2: 520, days: 4, work: 45 }, taysi: { base: 5200, perM2: 1150, days: 12, work: 55 } };
  var EXTRA = { sauna: { cost: 4200, days: 5 }, lammitys: { cost: 900, days: 0 }, putket: { cost: 2400, days: 2 }, kodinhoito: { cost: 650, days: 0 } };

  function update() {
    var m2 = parseFloat(size.value);
    var scope = SCOPE[calc.querySelector('input[name=scope]:checked').value];
    var total = scope.base + scope.perM2 * m2;
    var days = scope.days + Math.round(m2 * 0.6);
    calc.querySelectorAll('input[name=extra]:checked').forEach(function (el) { total += EXTRA[el.value].cost; days += EXTRA[el.value].days; });
    sizeOut.textContent = nf.format(m2) + ' m²';
    document.getElementById('r-low').textContent = nf.format(fmt(total * 0.92));
    document.getElementById('r-high').textContent = nf.format(fmt(total * 1.1));
    document.getElementById('r-days').textContent = days;
    document.getElementById('r-work').textContent = scope.work;
  }
  calc.addEventListener('input', update);
  update();

  // Carry the estimate choices over to the quote form.
  var qType = document.getElementById('q-type');
  var qMsg = document.getElementById('q-msg');
  document.getElementById('to-quote').addEventListener('click', function () {
    var full = calc.querySelector('input[name=scope]:checked').value === 'taysi';
    qType.selectedIndex = full ? 0 : 1;
    var extras = Array.prototype.map.call(calc.querySelectorAll('input[name=extra]:checked'), function (el) { return el.nextElementSibling.textContent.trim().toLowerCase(); });
    if (!qMsg.value) qMsg.value = 'Kylpyhuone noin ' + sizeOut.textContent + (extras.length ? ', lisäksi ' + extras.join(', ') : '') + '.';
  });

  var form = document.getElementById('quote-form');
  var out = document.getElementById('q-msg-out');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = null;
    ['q-name', 'q-tel'].forEach(function (id) {
      var el = document.getElementById(id);
      var ok = el.value.trim().length > 1;
      el.setAttribute('aria-invalid', ok ? 'false' : 'true');
      if (!ok && !bad) bad = el;
    });
    if (bad) { out.className = 'form__msg is-error'; out.textContent = 'Lisää nimi ja puhelinnumero, niin voimme soittaa sinulle.'; bad.focus(); return; }
    out.className = 'form__msg';
    out.textContent = 'Tarjouspyyntö lähetetty. Tämä on demo, joten mitään ei oikeasti lähtenyt.';
    form.reset();
  });
})();
