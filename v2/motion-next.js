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

/* Principles: the title and intro sit above the layout, at the left as before, and stay pinned with the stage while the principles scroll past. */
(function () {
  var sec = document.getElementById('principles'), st = sec && sec.querySelector('.st'), stage = st && st.querySelector('.st-stage'), frame = st && st.querySelector('.st-frame'); if (!stage) return;
  var body = sec.querySelector('.section-head .body'), head = document.createElement('div'); head.className = 'st-head st-head-pin';
  head.innerHTML = '<h2 class="st-head-t">Principles</h2>' + (body ? '<p class="st-head-b">' + body.textContent + '</p>' : '');
  st.insertBefore(head, st.firstChild); sec.classList.add('has-pin-head');
  var GAP = 0, sync = function () {
    var z = frame.getBoundingClientRect().width / frame.offsetWidth || 1, h = head.offsetHeight + GAP;
    var t = Math.max(16 / z, (innerHeight / z - h - stage.offsetHeight) / 2);
    head.style.top = t + 'px'; stage.style.top = (t + h) + 'px'; st.style.setProperty('--pin-h', h + 'px');
  };
  /* clip the steps column to the window the pinned clip occupies, so no step shows above or below the media */
  var steps = st.querySelector('.st-steps'), clip = function () {
    var z = frame.getBoundingClientRect().width / frame.offsetWidth || 1, sr = steps.getBoundingClientRect(), gr = stage.getBoundingClientRect();
    var top = Math.max(0, (gr.top - sr.top) / z), bot = Math.max(0, (sr.bottom - gr.bottom) / z);
    var H = steps.offsetHeight, a = top, b = H - bot, F = 56;   /* F: fade zone at each edge of the window */
    var m = 'linear-gradient(to bottom, transparent ' + a + 'px, #000 ' + (a + F) + 'px, #000 ' + (b - F) + 'px, transparent ' + b + 'px)';
    steps.style.webkitMaskImage = steps.style.maskImage = m;
  };
  /* At the end of the section the clip runs out of room and scrolls up before the title does, so it slid over the intro.
     Move the title up by the same amount, so the two always leave together. */
  var follow = function () {
    // Measured on screen, not from the sticky offsets, so it holds whatever the browser does with the section's CSS zoom:
    // whenever the clip's top rises above the title's foot, lift the title by the difference (screen px / the title's own scale).
    head.style.transform = '';
    var hr = head.getBoundingClientRect(), gr = stage.getBoundingClientRect();
    var s = hr.height / head.offsetHeight || 1, d = hr.bottom - gr.top;
    if (d > 0.5) head.style.transform = 'translateY(' + (-d / s) + 'px)';
  };
  var onScroll = function () { clip(); follow(); };
  var tick = function () { sync(); onScroll(); };
  tick(); addEventListener('resize', tick); addEventListener('scroll', onScroll, { passive: true }); if (document.fonts) document.fonts.ready.then(tick);
})();
