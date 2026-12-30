/* Drawer lists (drawers.css). One drawer is always open and its picture shows beside it. They move on by themselves while on screen:
   a clip when it has played through, a photo carousel when all its photos have shown, a still picture after data-hold milliseconds.
   The line under the open drawer is drawn from the same clock. Once someone opens a drawer themselves it stays there and nothing moves on.
   With reduced motion it never moves by itself. */
(function () {
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  [].slice.call(document.querySelectorAll('.dw')).forEach(function (list) {
    var items = [].slice.call(list.querySelectorAll('.dw-item')), tabs = items.map(function (i) { return i.querySelector('.dw-tab'); });
    var stage = list.closest('.styles').querySelector('.dw-stage'), panes = [].slice.call(stage.querySelectorAll('[data-pane]'));
    var HOLD = (+list.dataset.hold || 5000) / 1000, cur = 0, clock = 0, seen = false, reading = false, own = still, prev = 0, slide = 0, filled = 0;

    function video() { return panes[cur].tagName === 'VIDEO' ? panes[cur] : null; }
    function play() { var v = video(); if (v && seen && !still) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } }
    function open(i) {
      cur = i; clock = 0; slide = 0; filled = 0;
      items.forEach(function (it, k) { it.classList.toggle('is-open', k === i); it.style.setProperty('--p', 0); tabs[k].setAttribute('aria-expanded', String(k === i)); });
      panes.forEach(function (p, k) {
        if (p.classList.contains('mcar')) { if (k === i && p.hidden) { var d = p.querySelector('.mcar-dots button'); if (d) d.click(); } p.hidden = k !== i; return; }
        p.classList.toggle('is-on', k === i); p.setAttribute('aria-hidden', String(k !== i));
        if (p.tagName === 'VIDEO') { if (k === i) { try { p.currentTime = 0; } catch (e) {} p.loop = own; } else p.pause(); }
      });
      play();
    }
    function line(p) { items[cur].style.setProperty('--p', Math.max(0, Math.min(1, p)).toFixed(4)); }
    function next() { open((cur + 1) % items.length); }

    function tick(now) {
      if (own) return;                                                // someone has chosen: no more clock
      requestAnimationFrame(tick);
      var dt = Math.min((now - prev) / 1000, .1); prev = now;
      if (!seen || document.hidden) return;
      var held = reading || list.querySelector('.dw-tab:focus-visible'), pane = panes[cur], v = video();
      if (pane.classList.contains('mcar')) {                          // a carousel runs its own clock: the line covers the whole set of photos
        var dots = [].slice.call(pane.querySelectorAll('.mcar-dots button')), n = dots.length, at = Math.max(0, dots.findIndex(function (d) { return d.getAttribute('aria-current') === 'true'; }));
        var f = dots[at] && dots[at].querySelector('.mcar-prog i'), part = f ? new DOMMatrix(getComputedStyle(f).transform).a : 0;
        if (at === 0 && slide === n - 1 && filled > .9 && !held) return next();      // round to the first photo again
        if (at !== slide) filled = 0;
        slide = at; filled = Math.max(filled, part); line((at + part) / n); return;
      }
      if (v) { if (v.ended) return held ? undefined : next(); if (v.duration) line(v.currentTime / v.duration); if (v.paused) play(); return; }
      if (!held) clock += dt;
      if (clock >= HOLD) return next();
      line(clock / HOLD);
    }

    tabs.forEach(function (t, i) { t.addEventListener('click', function () {
      if (i === cur && own) return;
      own = true; if (i !== cur) open(i); else if (video()) { video().loop = true; play(); }
      items.forEach(function (it, k) { it.style.setProperty('--p', k === cur ? 1 : 0); });      // a full line: this one is chosen
    }); });
    // reading the open copy holds it; pointermove, because a drawer can open under a cursor that is not moving
    [].slice.call(list.querySelectorAll('.dw-copy')).forEach(function (c) {
      c.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') reading = true; }); c.addEventListener('pointerleave', function () { reading = false; });
    });
    function measure() {
      list.style.removeProperty('--tall'); var tall = 0;
      [].slice.call(list.querySelectorAll('.dw-copy')).forEach(function (c) { tall = Math.max(tall, c.scrollHeight); }); list.style.setProperty('--tall', tall + 'px');
    }
    measure(); addEventListener('resize', measure); if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
      seen = es[es.length - 1].isIntersecting; if (seen) play(); else if (video()) video().pause();
    }, { threshold: .35 }).observe(stage);
    list.classList.toggle('is-timed', !still); open(0); if (!still) requestAnimationFrame(tick);
  });
})();
