/* Fits the 1038 px Figma blocks to our content column, at any width. */
(function () {
  var col = document.querySelector('.content'); if (!col) return;
  function fit() { var cs = getComputedStyle(col), w = col.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); document.documentElement.style.setProperty('--mfz', (w / 1038).toFixed(4)); }
  fit(); if (window.ResizeObserver) new ResizeObserver(fit).observe(col); else addEventListener('resize', fit);
})();

/* The two tab lists (In product, In brand) move on by themselves: when the clip on show has played through once, the next tab
   takes over, and after the last one it starts again. A stage without a clip (a live scene) holds for a fixed time instead.
   It only runs while its section is on screen, and never with reduced motion. Clicking a tab yourself just restarts from there. */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  ['#how-the-product-answers-you', '#brand-shows-up'].forEach(function (sel) {
    var root = document.querySelector(sel), list = root && root.querySelector('[role="tablist"]'); if (!list) return;
    var tabs = [].slice.call(list.querySelectorAll('[role="tab"]')), seen = false, t0 = 0, last = -1, vid = null, HOLD = 9000, MIN = 2500;
    function active() { return tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0] || tabs[0]; }
    function shown(v) { if (!v.offsetParent || v.closest('[hidden]')) return false; var r = v.getBoundingClientRect(); return r.width > 40 && +getComputedStyle(v).opacity > 0.5; }
    function playing() { var st = document.getElementById(active().getAttribute('aria-controls')) || root;
      return [].slice.call(st.querySelectorAll('video')).filter(function (v) { return shown(v) && !v.paused; })[0] || null; }
    function restart() { t0 = performance.now(); last = -1; vid = null; }
    function next() { var i = tabs.indexOf(active()); tabs[(i + 1) % tabs.length].click(); restart(); }
    list.addEventListener('click', restart);
    new IntersectionObserver(function (es) { seen = es[0].isIntersecting; restart(); }, { threshold: 0.35 }).observe(root);
    setInterval(function () {
      if (!seen || document.hidden) return;
      var now = performance.now(), v = playing();
      if (v !== vid) { vid = v; last = v ? v.currentTime : -1; return; }
      if (v) { var t = v.currentTime; if (now - t0 > MIN && t < last - 0.4) return next(); last = Math.max(last, t); if (now - t0 > 30000) next(); }   // it wrapped: played through once
      else if (now - t0 > HOLD) next();
    }, 200);
  });
})();

/* In product, In brand: the section's name and intro move into the left column, above the tabs, so nothing sits on top of the card
   and all the text reads down its left side (as in Principles). */
(function () {
  [['product', 'Product interaction'], ['brand', 'Brand motion']].forEach(function (x) {
    var sec = document.getElementById(x[0]), side = sec && sec.querySelector('.pa-side'); if (!side) return;
    var body = sec.querySelector('.section-head .body'), head = document.createElement('div'); head.className = 'st-head pa-head-in';
    head.innerHTML = '<h2 class="st-head-t">' + x[1] + '</h2>' + (body ? '<p class="st-head-b">' + body.textContent + '</p>' : '');
    side.insertBefore(head, side.firstChild); side.classList.add('has-head'); sec.classList.add('has-side-head');
  });
})();
