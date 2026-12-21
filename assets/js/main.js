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
})();
