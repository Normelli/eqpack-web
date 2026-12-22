(function () {
  'use strict';
  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* Nyhetsband: räknare och pilar */
  document.querySelectorAll('[data-carousel]').forEach(function (root) {
    var track = root.querySelector('.news');
    var counter = root.querySelector('[data-counter]');
    var prev = root.querySelector('[data-prev]');
    var next = root.querySelector('[data-next]');
    if (!track) return;
    function sync() {
      var n = track.children.length || 1;
      var max = track.scrollWidth - track.clientWidth;
      var x = track.scrollLeft;
      var fits = max <= 2;
      /* Visar vilka kort som syns, t.ex. "01–03 / 06" på bred skärm och "02 / 06" på mobil */
      var first = -1, last = -1, left = x - 2, right = x + track.clientWidth + 2;
      Array.prototype.forEach.call(track.children, function (c, i) {
        var a = c.offsetLeft, b = a + c.offsetWidth;
        if (a >= left && b <= right) { if (first < 0) first = i; last = i; }
      });
      if (first < 0) { first = last = Math.max(0, Math.min(n - 1, Math.round(max ? (x / max) * (n - 1) : 0))); }
      if (counter) counter.textContent = (last > first ? pad(first + 1) + '–' + pad(last + 1) : pad(first + 1)) + ' / ' + pad(n);
      if (prev) prev.disabled = fits || x <= 2;
      if (next) next.disabled = fits || x >= max - 2;
    }
    function step(dir) {
      var c = track.children;
      if (!c.length) return;
      var size = c.length > 1 ? c[1].offsetLeft - c[0].offsetLeft : track.clientWidth;
      var max = track.scrollWidth - track.clientWidth;
      var left = Math.max(0, Math.min(max, track.scrollLeft + dir * size));
      track.scrollTo({ left: left, behavior: reduce.matches ? 'auto' : 'smooth' });
    }
    if (prev) prev.addEventListener('click', function () { step(-1); });
    if (next) next.addEventListener('click', function () { step(1); });
    track.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    sync();
  });

  /* Fyrkanterna i den gröna rutan följer scrollningen */
  var panels = document.querySelectorAll('[data-scrub]');
  if (panels.length) {
    var raf = 0;
    var update = function () {
      raf = 0;
      var vh = window.innerHeight || document.documentElement.clientHeight || 1;
      panels.forEach(function (el) {
        if (reduce.matches) { el.style.setProperty('--p', '.5'); return; }
        var r = el.getBoundingClientRect();
        var p = Math.max(0, Math.min(1, (vh - r.top) / (vh + r.height)));
        el.style.setProperty('--p', p.toFixed(4));
      });
    };
    var queue = function () { if (!raf) raf = window.requestAnimationFrame(update); };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    if (reduce.addEventListener) reduce.addEventListener('change', queue);
    update();
  }

  /* Filter på produktsidan */
  document.querySelectorAll('[data-filters]').forEach(function (bar) {
    var grid = document.querySelector(bar.getAttribute('data-filters'));
    if (!grid) return;
    var buttons = bar.querySelectorAll('button');
    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.getAttribute('data-filter');
        buttons.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        grid.querySelectorAll('[data-cat]').forEach(function (card) {
          card.hidden = !(f === '*' || card.getAttribute('data-cat') === f);
        });
      });
    });
  });

  /* Mobilmeny: knapp, panel, Escape, fokus och scrollspärr */
  (function () {
    var btn = document.querySelector('[data-menu-btn]');
    var panel = document.querySelector('[data-menu]');
    var wrap = document.querySelector('.hdwrap');
    if (!btn || !panel) return;
    var txt = btn.querySelector('[data-menu-txt]');
    var root = document.documentElement;
    var mq = window.matchMedia('(max-width: 1023px)');
    var others = [];
    function setTop() {
      if (wrap) root.style.setProperty('--hd-bottom', Math.max(0, Math.round(wrap.getBoundingClientRect().bottom)) + 'px');
    }
    function focusables() {
      return [btn].concat(Array.prototype.slice.call(panel.querySelectorAll('a[href], button')));
    }
    function open() {
      setTop();
      panel.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      if (txt) txt.textContent = btn.getAttribute('data-close');
      root.classList.add('menu-open');
      others = Array.prototype.filter.call(document.body.children, function (el) {
        return el !== panel && el !== wrap && el.tagName !== 'SCRIPT' && !el.hasAttribute('inert');
      });
      others.forEach(function (el) { el.setAttribute('inert', ''); });
      requestAnimationFrame(function () { panel.classList.add('is-open'); });
      var first = panel.querySelector('a[aria-current="page"]') || panel.querySelector('a[href]');
      if (first) first.focus({ preventScroll: true });
    }
    function close(returnFocus) {
      if (panel.hidden) return;
      panel.classList.remove('is-open');
      panel.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
      if (txt) txt.textContent = btn.getAttribute('data-open');
      root.classList.remove('menu-open');
      others.forEach(function (el) { el.removeAttribute('inert'); });
      others = [];
      if (returnFocus) btn.focus();
    }
    btn.addEventListener('click', function () { if (panel.hidden) open(); else close(true); });
    panel.addEventListener('click', function (e) { if (e.target.closest('a[href]')) close(false); });
    document.addEventListener('keydown', function (e) {
      if (panel.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); close(true); return; }
      if (e.key === 'Tab') {
        var f = focusables(), i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
    var onChange = function () { if (!mq.matches) close(false); };
    if (mq.addEventListener) mq.addEventListener('change', onChange); else if (mq.addListener) mq.addListener(onChange);
    window.addEventListener('resize', function () { if (!panel.hidden) setTop(); });
    window.addEventListener('pageshow', function () { close(false); });
    if (wrap) {
      var stuck = function () { wrap.classList.toggle('is-stuck', window.scrollY > 0 && wrap.getBoundingClientRect().top <= 0); };
      window.addEventListener('scroll', stuck, { passive: true });
      stuck();
    }
  })();
})();
