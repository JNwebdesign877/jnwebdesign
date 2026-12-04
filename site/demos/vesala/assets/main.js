// Vesala demo: price estimate and quote form. Nothing is sent anywhere.
(function () {
  var round = function (n) { return Math.round(n / 100) * 100; };
  var nf = new Intl.NumberFormat('fi-FI');
  var calc = document.getElementById('calc');
  var size = document.getElementById('size');
  var sizeOut = document.getElementById('size-out');
  var pintaNote = document.getElementById('pinta-note');

  // Invented prices. `min` matches the "Alkaen" prices in the services list.
  var SCOPE = {
    pinta: { base: 1800, perM2: 520, min: 3500, days: 4, work: 0.45 },
    taysi: { base: 5200, perM2: 1150, min: 9800, days: 12, work: 0.55 }
  };
  var EXTRA = { sauna: { cost: 4200, days: 5 }, lammitys: { cost: 900, days: 0 }, putket: { cost: 2400, days: 2 }, kodinhoito: { cost: 650, days: 0 } };
  var NEEDS_FULL = ['sauna', 'putket'];

  function scopeValue() { return calc.querySelector('input[name=scope]:checked').value; }

  function update() {
    var key = scopeValue();
    var scope = SCOPE[key];
    // A surface renovation can't include a sauna or a new drain.
    NEEDS_FULL.forEach(function (v) {
      var el = calc.querySelector('input[name=extra][value=' + v + ']');
      el.disabled = key === 'pinta';
      if (el.disabled) el.checked = false;
    });
    pintaNote.hidden = key !== 'pinta';

    var m2 = parseFloat(size.value);
    var total = Math.max(scope.base + scope.perM2 * m2, scope.min);
    var days = scope.days + Math.round(m2 * 0.6);
    calc.querySelectorAll('input[name=extra]:checked').forEach(function (el) { total += EXTRA[el.value].cost; days += EXTRA[el.value].days; });
    sizeOut.textContent = nf.format(m2) + ' m²';
    document.getElementById('r-low').textContent = nf.format(round(Math.max(total * 0.92, scope.min)));
    document.getElementById('r-high').textContent = nf.format(round(total * 1.1));
    document.getElementById('r-days').textContent = days;
    document.getElementById('r-work').textContent = nf.format(round(total * scope.work));
  }
  calc.addEventListener('input', update);
  calc.addEventListener('change', update);
  update();

  // Carry the estimate choices over to the quote form.
  var qType = document.getElementById('q-type');
  var qMsg = document.getElementById('q-msg');
  var qName = document.getElementById('q-name');
  document.getElementById('to-quote').addEventListener('click', function () {
    qType.value = scopeValue() === 'taysi' ? 'Kylpyhuoneen täysremontti' : 'Kylpyhuoneen pintaremontti';
    var extras = Array.prototype.map.call(calc.querySelectorAll('input[name=extra]:checked'), function (el) { return el.nextElementSibling.textContent.trim().toLowerCase(); });
    if (!qMsg.value) qMsg.value = 'Kylpyhuone noin ' + sizeOut.textContent + (extras.length ? ', lisäksi ' + extras.join(', ') : '') + '. Hinta-arvio ' + document.getElementById('r-low').textContent + '–' + document.getElementById('r-high').textContent + ' €.';
    setTimeout(function () { qName.focus({ preventScroll: true }); }, 400);
  });

  // Quote form: per-field errors, then a confirmation in place of the form.
  var form = document.getElementById('quote-form');
  var out = document.getElementById('q-msg-out');
  var done = document.getElementById('quote-done');
  var CHECKS = [
    ['q-type', function (v) { return v !== ''; }, 'Valitse, millaisesta työstä on kyse.'],
    ['q-town', function (v) { return v !== ''; }, 'Valitse paikkakunta.'],
    ['q-name', function (v) { return v.trim().length > 1; }, 'Kirjoita nimesi.'],
    ['q-tel', function (v) { return v.replace(/\D/g, '').length >= 7; }, 'Tarkista puhelinnumero, esimerkiksi 040 123 4567.']
  ];
  function setError(id, msg) {
    var el = document.getElementById(id);
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    var err = document.getElementById(id + '-err');
    if (!err) {
      err = document.createElement('p');
      err.className = 'field__err'; err.id = id + '-err';
      el.insertAdjacentElement('afterend', err);
      el.setAttribute('aria-describedby', err.id);
    }
    err.textContent = msg || '';
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var first = null;
    CHECKS.forEach(function (c) {
      var el = document.getElementById(c[0]);
      var ok = c[1](el.value);
      setError(c[0], ok ? '' : c[2]);
      if (!ok && !first) first = el;
    });
    if (first) { out.textContent = ''; first.focus(); return; }
    var name = qName.value.trim().split(' ')[0];
    document.getElementById('done-h').textContent = 'Kiitos, ' + name + '. Tarjouspyyntö on lähetetty.';
    document.getElementById('done-text').textContent = 'Soitamme sinulle numeroon ' + document.getElementById('q-tel').value.trim() + ' kahden arkipäivän sisällä ja sovimme kartoituksen. Pyyntö: ' + qType.value.toLowerCase() + ', ' + document.getElementById('q-town').value + '.';
    form.hidden = true;
    done.hidden = false;
    done.focus();
  });
  document.getElementById('quote-again').addEventListener('click', function () {
    form.reset();
    CHECKS.forEach(function (c) { setError(c[0], ''); });
    done.hidden = true;
    form.hidden = false;
    qType.focus();
  });
})();
