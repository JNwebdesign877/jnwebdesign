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

  var PRICES = { tmi: [59, 20, 12], oy: [129, 40, 0], ry: [49, 20, 12] };
  var EXTRA = 0.9, STAFF = 19;
  function price(form, docs, staff, vat) {
    var p = PRICES[form];
    return p[0] + Math.max(0, docs - p[1]) * EXTRA + staff * STAFF + (vat ? p[2] : 0);
  }
  function clampStaff(v) { return Math.max(0, Math.min(50, parseInt(v, 10) || 0)); }

  // Price calculator
  var calc = document.getElementById('calc');
  if (calc) {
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
      var n = clampStaff(staff.value);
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
      var cta = document.getElementById('calc-cta');
      if (cta) cta.href = cta.href.split('?')[0] + '?form=' + form + '&docs=' + d + '&staff=' + n + '&vat=' + (vat.checked ? 1 : 0);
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
    // Show the number that is actually used: out-of-range or empty becomes 0..50.
    staff.addEventListener('blur', function () { staff.value = clampStaff(staff.value); update(); });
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
    var est = document.getElementById('estimate');
    var q = new URLSearchParams(location.search);
    if (est && PRICES[q.get('form')]) {
      var f = q.get('form');
      var d = Math.max(0, Math.min(300, parseInt(q.get('docs'), 10) || 0));
      var n = clampStaff(q.get('staff'));
      var v = q.get('vat') !== '0';
      var names = JSON.parse(est.getAttribute('data-names'));
      var line = est.getAttribute('data-line').replace('{form}', names[f]).replace('{docs}', d).replace('{staff}', n);
      est.querySelector('[data-est="total"]').textContent = money(price(f, d, n, v));
      est.querySelector('[data-est="line"]').textContent = line;
      est.hidden = false;
      var radio = form.querySelector('input[name="form"][value="' + f + '"]');
      if (radio) radio.checked = true;
      document.getElementById('f-estimate').value = money(price(f, d, n, v)) + ' ' + line;
    }
    var check = function (input, msg, ok) {
      var err = document.getElementById(input.id + '-err');
      input.setAttribute('aria-invalid', ok ? 'false' : 'true');
      err.textContent = ok ? '' : msg;
      err.hidden = ok;
      return ok;
    };
    // Once a field has shown an error, re-check it as the visitor types.
    ['f-name', 'f-email'].forEach(function (id) {
      var el = document.getElementById(id);
      el.addEventListener('input', function () {
        if (el.getAttribute('aria-invalid') !== 'true') return;
        if (id === 'f-name') check(el, form.getAttribute('data-err-name'), el.value.trim().length > 1);
        else check(el, form.getAttribute('data-err-email'), /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()));
      });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.querySelector('#f-name'), email = form.querySelector('#f-email');
      var okName = check(name, form.getAttribute('data-err-name'), name.value.trim().length > 1);
      var okEmail = check(email, form.getAttribute('data-err-email'), /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()));
      if (!okName) { name.focus(); return; }
      if (!okEmail) { email.focus(); return; }
      form.hidden = true;
      if (est) est.hidden = true;
      done.hidden = false;
      done.focus();
      done.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });
  }
})();
