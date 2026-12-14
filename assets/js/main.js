(function () {
  // Dark by default, light on request. The choice is remembered.
  var root = document.documentElement, mb = document.getElementById('mode');
  function setMode(m) {
    root.dataset.mode = m;
    if (mb) mb.setAttribute('aria-label', m === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    try { localStorage.setItem('sc-mode', m); } catch (e) {}
  }
  var saved = null; try { saved = localStorage.getItem('sc-mode'); } catch (e) {}
  setMode(saved || 'dark');
  if (mb) mb.addEventListener('click', function () { setMode(root.dataset.mode === 'dark' ? 'light' : 'dark'); });

  // Sections rise into view once.
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.rv').forEach(function (el) { io.observe(el); });

  // Smooth scroll with the original scroll.js curve (easeInOutQuart, 950 ms).
  var NAV = 60, busy = false, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function ease(t) { return t < .5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2; }
  function animateTo(y) {
    if (reduce) { scrollTo(0, y); return; }
    if (busy) return; busy = true;
    var s = scrollY, d = y - s, t0 = null;
    function step(ts) { if (!t0) t0 = ts; var p = Math.min((ts - t0) / 950, 1); scrollTo(0, s + d * ease(p)); if (p < 1) requestAnimationFrame(step); else busy = false; }
    requestAnimationFrame(step);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]'); if (!a) return;
    var el = document.getElementById(a.getAttribute('href').slice(1)); if (!el) return;
    e.preventDefault(); animateTo(el.offsetTop - NAV);
  });

  // Highlight the section in view.
  var links = [].slice.call(document.querySelectorAll('.nav-links a[href^="#"]'));
  if (links.length) {
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id); }); });
    }, { rootMargin: '-40% 0px -55% 0px' });
    document.querySelectorAll('main section').forEach(function (s) { so.observe(s); });
  }

  // Project details open in place.
  document.querySelectorAll('.more').forEach(function (b) {
    b.addEventListener('click', function () {
      var d = document.getElementById(b.getAttribute('aria-controls'));
      var o = d.classList.toggle('open'); b.setAttribute('aria-expanded', o);
    });
  });

  var tt = document.getElementById('toTop');
  if (tt) {
    addEventListener('scroll', function () { tt.classList.toggle('show', scrollY > 700); }, { passive: true });
    tt.addEventListener('click', function () { animateTo(0); });
  }
})();
