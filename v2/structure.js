/* Sidebar: the buckets listed under the current page scroll to their place, and the one in view is marked (the arrow). */
(function () {
  var subs = [].slice.call(document.querySelectorAll('.sidebar .snav-item')); if (!subs.length) return;
  function target(l) { return document.getElementById(l.getAttribute('href').slice(1)); }
  subs.forEach(function (l) { l.addEventListener('click', function (e) { var t = target(l); if (!t) return; e.preventDefault();
    scrollTo({ top: t.getBoundingClientRect().top + scrollY - 32, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }); });
  var tick = false;
  function mark() { tick = false; var at = -1, line = innerHeight * 0.4;
    subs.forEach(function (l, i) { var t = target(l); if (t && t.getBoundingClientRect().top <= line) at = i; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) at = subs.length - 1;
    subs.forEach(function (l, i) { if (i === at) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current'); }); }
  addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(mark); } }, { passive: true });
  addEventListener('resize', mark); mark();
})();
