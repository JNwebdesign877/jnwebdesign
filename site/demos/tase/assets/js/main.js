/* Tase demo: menu, price calculator and the (non-sending) booking form. */
(function () {
  'use strict';
  var lang = document.body.getAttribute('data-lang') || 'fi';

  // Mobile menu
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) { toggle.setAttribute('aria-expanded', 'false'); nav.classList.remove('is-open'); }
    });
  }

  function money(v) {
    var whole = Math.round(v * 100) % 100 === 0;
    var s = v.toLocaleString(lang === 'fi' ? 'fi-FI' : 'en-GB', { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 });
    return lang === 'fi' ? s + ' €' : '€' + s;
  }

  // Price calculator
  var calc = document.getElementById('calc');
  if (calc) {
    var PRICES = { tmi: [59, 20, 12], oy: [129, 40, 0], ry: [49, 20, 12] };
    var EXTRA = 0.9, STAFF = 19;
    var names = JSON.parse(calc.getAttribute('data-names'));
    var tBase = calc.getAttribute('data-base'), tIncl = calc.getAttribute('data-incl');
    var docs = calc.querySelector('#docs'), docsOut = calc.querySelector('#docs-out');
    var staff = calc.querySelector('#staff'), vat = calc.querySelector('#vat');
    var q = function (s) { return calc.querySelector(s); };
    var totalEl = q('[data-amt="total"]');
    var last = '';

    var update = function () {
      var form = calc.querySelector('input[name="form"]:checked').value;
      var p = PRICES[form];
      var d = +docs.value;
      var n = Math.max(0, Math.min(50, parseInt(staff.value, 10) || 0));
      var extraN = Math.max(0, d - p[1]);
      var vatAmt = vat.checked ? p[2] : 0;
      var total = p[0] + extraN * EXTRA + n * STAFF + vatAmt;

      docsOut.textContent = d;
      q('[data-line="base"]').textContent = tBase.replace('{form}', names[form]);
      q('[data-line="incl"]').textContent = tIncl.replace('{n}', p[1]);
      q('[data-amt="base"]').textContent = money(p[0]);
      q('[data-row="extra"]').hidden = extraN === 0;
      q('[data-line="extra-n"]').textContent = extraN + ' × ' + money(EXTRA);
      q('[data-amt="extra"]').textContent = money(extraN * EXTRA);
      q('[data-row="staff"]').hidden = n === 0;
      q('[data-line="staff-n"]').textContent = n + ' × ' + money(STAFF);
      q('[data-amt="staff"]').textContent = money(n * STAFF);
      q('[data-row="vat"]').hidden = !vat.checked;
      q('[data-amt="vat"]').textContent = p[2] ? money(p[2]) : (lang === 'fi' ? 'sisältyy' : 'included');
      var txt = money(total);
      if (txt !== last) {
        totalEl.textContent = txt;
        totalEl.classList.remove('is-bump'); void totalEl.offsetWidth; totalEl.classList.add('is-bump');
        last = txt;
      }
    };

    calc.addEventListener('input', update);
    calc.addEventListener('change', update);
    calc.addEventListener('submit', function (e) { e.preventDefault(); });
    calc.querySelectorAll('[data-step]').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = (parseInt(staff.value, 10) || 0) + (+b.getAttribute('data-step'));
        staff.value = Math.max(0, Math.min(50, v));
        update();
      });
    });
    last = totalEl.textContent;
    update();
  }

  // Booking form: validates, then shows a confirmation. Nothing is sent.
  var form = document.getElementById('book-form');
  if (form) {
    var done = document.getElementById('book-done');
    var check = function (input, msg, ok) {
      var err = document.getElementById(input.id + '-err');
      input.setAttribute('aria-invalid', ok ? 'false' : 'true');
      err.textContent = ok ? '' : msg;
      err.hidden = ok;
      return ok;
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.querySelector('#f-name'), email = form.querySelector('#f-email');
      var okName = check(name, form.getAttribute('data-err-name'), name.value.trim().length > 1);
      var okEmail = check(email, form.getAttribute('data-err-email'), /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()));
      if (!okName) { name.focus(); return; }
      if (!okEmail) { email.focus(); return; }
      form.hidden = true;
      done.hidden = false;
      done.focus();
    });
  }
})();
