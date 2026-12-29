/* Fits the 1038 px Figma blocks to our content column, at any width. */
(function () {
  var col = document.querySelector('.content'); if (!col) return;
  function fit() { var cs = getComputedStyle(col), w = col.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); document.documentElement.style.setProperty('--mfz', (w / 1038).toFixed(4)); }
  fit(); if (window.ResizeObserver) new ResizeObserver(fit).observe(col); else addEventListener('resize', fit);
})();

/* The two drawer lists (In product, In brand) move on by themselves: when the clip on show has played through once, the next
   drawer opens, and after the last one it starts again. A stage without a clip (a live scene) holds for a fixed time instead.
   The line over the open drawer is drawn from the same clock, so it is full exactly when the drawer changes.
   It only runs while its section is on screen, and never with reduced motion. Opening a drawer yourself restarts from there. */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  ['#how-the-product-answers-you', '#brand-shows-up'].forEach(function (sel) {
    var root = document.querySelector(sel), list = root && root.querySelector('.pa-tabs'); if (!list) return;
    var tabs = [].slice.call(list.querySelectorAll('.pa-tab')), seen = false, clock = 0, run = 0, last = -1, vid = null, prev = 0, t0 = 0, HOLD = 9, CAP = 30000;
    function active() { return tabs.filter(function (t) { return t.getAttribute('aria-expanded') === 'true'; })[0] || tabs[0]; }
    function shown(v) { if (!v.offsetParent || v.closest('[hidden]')) return false; var r = v.getBoundingClientRect(); return r.width > 40 && +getComputedStyle(v).opacity > 0.5; }
    function playing() { var st = document.getElementById(active().getAttribute('data-stage')) || root;
      return [].slice.call(st.querySelectorAll('video')).filter(function (v) { return shown(v) && !v.paused; })[0] || null; }
    function line(p) { active().parentNode.style.setProperty('--p', Math.min(1, p).toFixed(4)); }
    function restart() { clock = 0; run = 0; last = -1; vid = null; t0 = performance.now(); tabs.forEach(function (t) { t.parentNode.style.setProperty('--p', 0); }); }
    function next() { var i = tabs.indexOf(active()); tabs[(i + 1) % tabs.length].click(); restart(); }
    /* One clock per drawer, in seconds. It follows the clip while the clip plays, and counts on by itself through a rest
       or a held last frame. data-run on a drawer gives the length of one play-through where that is not the file's length;
       data-lead is the rest before the clip starts. */
    function tick(now) {
      requestAnimationFrame(tick);
      var dt = Math.min((now - prev) / 1000, 0.1); prev = now;
      if (!seen || document.hidden) return;
      if (hovering || list.querySelector(':focus-visible')) { t0 += dt * 1000; last = -1; return; }   // being read: hold
      var tab = active(), v = playing(), set = +tab.getAttribute('data-run') || 0, lead = +tab.getAttribute('data-lead') || 0;
      if (v && v !== vid) { vid = v; last = -1; }
      run = set || (vid && vid.duration) || HOLD;
      if (v) {
        var t = v.currentTime;
        if (t < last - 0.4 && clock > run * 0.6) return next();   // the clip wrapped: played through once
        last = t; clock = Math.max(clock, lead + t);
      } else clock += dt;
      if (clock >= run - 0.05 || now - t0 > CAP) return next();
      line(clock / run);
    }
    /* It holds while someone is reading the open drawer (pointer moving on its text) or moving through the list by keyboard. */
    var hovering = false;
    /* pointermove, not pointerenter: a drawer opening can slide its text under a still cursor, and that is not reading */
    [].slice.call(list.querySelectorAll('.pa-desc')).forEach(function (text) {
      text.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') hovering = true; });
      text.addEventListener('pointerleave', function () { hovering = false; });
    });
    list.addEventListener('click', function () { hovering = false; restart(); });
    root.classList.add('is-timed');
    new IntersectionObserver(function (es) { seen = es[0].isIntersecting; restart(); }, { threshold: 0.35 }).observe(root);
    requestAnimationFrame(tick);
  });
})();

/* Arrow keys move between the drawers and open them. In product wires its own. */
(function () {
  var list = document.querySelector('#brand-shows-up .pa-tabs'); if (!list) return;
  var tabs = [].slice.call(list.querySelectorAll('.pa-tab'));
  list.addEventListener('keydown', function (e) {
    var i = tabs.indexOf(e.target), n = e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowUp' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : null;
    if (i < 0 || n === null) return;
    e.preventDefault(); n = (n + tabs.length) % tabs.length; tabs[n].focus({ preventScroll: true }); tabs[n].click();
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
