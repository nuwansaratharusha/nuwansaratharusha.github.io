(function () {
  'use strict';

  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Mobile Nav Drawer */
  var menuBtn = document.getElementById('mobile-menu-btn');
  var sheet = document.getElementById('mobile-sheet');
  function setMenu(open) {
    if (!menuBtn || !sheet) return;
    sheet.classList.toggle('is-open', open);
    sheet.setAttribute('aria-hidden', open ? 'false' : 'true');
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.textContent = open ? 'Close' : 'Menu';
  }
  if (menuBtn && sheet) {
    menuBtn.addEventListener('click', function () { setMenu(!sheet.classList.contains('is-open')); });
    sheet.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && sheet.classList.contains('is-open')) setMenu(false); });
  }

  /* Slow Thin-Line -> Paint Scroll Reveal */
  var canvases = document.querySelectorAll('.thin-card-canvas');
  if (prefersReduced || !('IntersectionObserver' in window)) {
    canvases.forEach(function (el) { el.classList.add('is-revealed'); });
  } else {
    var io = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.16, rootMargin: '0px 0px -4% 0px' });
    canvases.forEach(function (el) { io.observe(el); });
  }

  /* Discipline Filter (works.html) */
  var filterBtns = document.querySelectorAll('.filter-btn');
  var cards = Array.prototype.slice.call(document.querySelectorAll('.ref-card[data-category]'));
  var statusEl = document.getElementById('filter-status');
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var key = btn.getAttribute('data-filter') || 'all';
      var shown = 0;
      cards.forEach(function (card) {
        var match = key === 'all' || card.getAttribute('data-category') === key;
        card.hidden = !match;
        if (match) {
          shown += 1;
          var cv = card.querySelector('.thin-card-canvas');
          if (cv) cv.classList.add('is-revealed');
        }
      });
      filterBtns.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      if (statusEl) statusEl.textContent = shown + ' of ' + cards.length + ' works';
    });
  });

  /* 12-Call Burst Trace Simulator (dispatches.html) */
  var btnGuard = document.getElementById('btn-sim-guard');
  var btnStorm = document.getElementById('btn-sim-storm');
  var fills = document.querySelectorAll('#sim-bars .sim-fill');
  var elSpend = document.getElementById('sim-spend');
  var elLock = document.getElementById('sim-lock');
  var el429 = document.getElementById('sim-429');
  var elSaved = document.getElementById('sim-saved');
  var guardH = [0.22, 0.28, 0.26, 0.32, 0.30, 0.24, 0.34, 0.29, 0.27, 0.31, 0.25, 0.28];
  var stormH = [0.58, 0.72, 0.88, 0.96, 1.00, 0.92, 1.00, 0.98, 0.86, 1.00, 0.94, 1.00];
  function setSim(mode) {
    var storm = mode === 'storm';
    if (btnGuard) btnGuard.setAttribute('aria-pressed', storm ? 'false' : 'true');
    if (btnStorm) btnStorm.setAttribute('aria-pressed', storm ? 'true' : 'false');
    fills.forEach(function (b, i) {
      b.style.transitionDelay = prefersReduced ? '0ms' : (i * 22) + 'ms';
      b.style.transform = 'scaleY(' + (storm ? stormH[i] : guardH[i]) + ')';
      b.style.backgroundColor = storm ? 'rgba(255, 255, 255, 0.38)' : '#ffffff';
    });
    function up(el, t, cls) { if (!el) return; el.textContent = t; el.className = 'sim-val ' + cls; }
    if (storm) {
      up(elSpend, '$420.00 / hr', 'bad');
      up(elLock, '480 ms SQLITE_BUSY', 'bad');
      up(el429, 'Retry Storm', 'bad');
      up(elSaved, '$0.00 saved', 'bad');
    } else {
      up(elSpend, '$2.00 / hr', 'ok');
      up(elLock, '0.4 ms IMMEDIATE', 'ok');
      up(el429, 'Jittered AIMD', 'ok');
      up(elSaved, '$418.00 saved', 'ok');
    }
  }
  if (btnGuard && btnStorm) {
    btnGuard.addEventListener('click', function () { setSim('guard'); });
    btnStorm.addEventListener('click', function () { setSim('storm'); });
    setSim('guard');
  }
})();
