/* Motion page: the two live parts.
   1. Principles: the copy scrolls on the left while the clip pins, centred, on the right. The principle nearest the
      clip's centre is the active one. It plays Product, then Brand, then Product again: the playing tab's line fills
      over its clip (held 3–8 s), then hands over. Tap a tab to jump. Hovering the clip pauses it, and so does
      leaving the screen or the tab. Reduced motion: the tabs just switch, nothing advances on its own.
   2. Don'ts: drag to compare, Don't on the left, Do on the right. Arrow keys move it 5% (Shift 10%). */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var HOLD_MIN = 3000, HOLD_MAX = 8000, SIDES = ['product', 'brand'];

  // One principle: its tabs (in the step) drive its clips and captions (in the pane).
  function player(step, pane) {
    var cur = 'product', anim = null, running = false, hovered = false, timer = 0;
    var tab = function (k) { return step.querySelector('.mo-tab[data-side="' + k + '"]'); };
    var layer = function (k) { return pane.querySelector('.mo-layer[data-side="' + k + '"]'); };
    var cap = function (k) { return pane.querySelector('.mo-cap[data-side="' + k + '"]'); };
    var vids = function (k) { return [].slice.call(layer(k).querySelectorAll('video')); };
    var hold = function (k) {
      var d = Math.max.apply(null, vids(k).map(function (v) { return v.duration || 0; })) * 1000;
      return Math.min(HOLD_MAX, Math.max(HOLD_MIN, d || HOLD_MAX));
    };
    function show(k, restart) {
      cur = k;
      SIDES.forEach(function (j) {
        var on = j === k;
        layer(j).classList.toggle('is-on', on);
        cap(j).classList.toggle('is-on', on);
        tab(j).setAttribute('aria-selected', String(on));
        tab(j).tabIndex = on ? 0 : -1;
        tab(j).classList.toggle('is-full', on && reduce);
        if (!on) vids(j).forEach(function (v) { v.pause(); });
      });
      if (anim) anim.cancel();
      anim = null; clearTimeout(timer);
      if (reduce) return;
      if (restart) vids(k).forEach(function (v) { v.currentTime = 0; });
      var unknown = vids(k).filter(function (v) { return !v.duration; })[0];   // length not loaded yet: start the line once it is
      if (unknown) unknown.addEventListener('loadedmetadata', function () { if (cur === k) show(k, false); }, { once: true });
      anim = tab(k).querySelector('.mo-tab__fill').animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
        { duration: hold(k), easing: 'linear', fill: 'forwards' });
      sync();
    }
    function sync() {
      var go = running && !hovered && !reduce;
      clearTimeout(timer);
      if (anim) {
        if (go) {
          anim.play();
          var left = anim.effect.getTiming().duration - (anim.currentTime || 0);   // hand over when the line is full
          timer = setTimeout(function () { show(cur === 'product' ? 'brand' : 'product', true); }, Math.max(0, left));
        } else anim.pause();
      }
      vids(cur).forEach(function (v) { if (go) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); });
    }
    SIDES.forEach(function (k) { tab(k).addEventListener('click', function () { show(k, true); }); });
    step.querySelector('.mo-tabs').addEventListener('keydown', function (e) {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].indexOf(e.key) < 0) return;
      e.preventDefault();
      var k = cur === 'product' ? 'brand' : 'product';
      show(k, true); tab(k).focus();
    });
    var frame = pane.querySelector('.mo-frame');
    frame.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { hovered = true; sync(); } });
    frame.addEventListener('pointerleave', function () { hovered = false; sync(); });
    show('product', false);
    return {
      start: function (k) { running = true; show(k || 'product', true); },
      stop: function () { running = false; sync(); },
      resume: function () { running = true; sync(); }
    };
  }

  document.querySelectorAll('.mo-principles').forEach(function (root) {
    var steps = [].slice.call(root.querySelectorAll('.mo-step')), panes = [].slice.call(root.querySelectorAll('.mo-pane'));
    var stage = root.querySelector('.mo-stage');
    var players = steps.map(function (s, j) { return player(s, panes[j]); });
    var phone = window.matchMedia('(max-width: 860px)');
    var on = -1, active = null, pending = null, inView = false, raf = 0;

    // a principle arriving starts on Product (or on the tab that was tapped to bring it here)
    function set(k) {
      if (k === on) return;
      on = k;
      steps.forEach(function (s, j) { s.toggleAttribute('data-on', j === k); });
      panes.forEach(function (p, j) { p.hidden = j !== k; });
      if (active) active.stop();
      active = players[k];
      var side = pending && pending[0] === k ? pending[1] : 'product';
      pending = null;
      if (inView && !document.hidden) active.start(side);
    }
    function onVis() { if (!active) return; if (document.hidden || !inView) active.stop(); else active.resume(); }
    var frameOf = function () { return root.querySelector('.mo-pane:not([hidden]) .mo-frame'); };
    function layout() {
      if (phone.matches) { ['--top', '--edge', '--mid', '--cap'].forEach(function (n) { root.style.removeProperty(n); }); return; }
      var fh = frameOf().offsetHeight, h = stage.offsetHeight;
      root.style.setProperty('--top', Math.round(Math.max(24, (innerHeight - fh) / 2)) + 'px');   // the clip pins in the middle of the screen
      root.style.setProperty('--edge', fh + 'px');
      root.style.setProperty('--cap', (h - fh) + 'px');   // the caption hangs below; the last step makes room for it
      root.style.setProperty('--mid', (fh + 120) + 'px');
    }
    function lineY() {
      if (phone.matches) { var r = stage.getBoundingClientRect(); return r.bottom + (innerHeight - r.bottom) * 0.35; }
      var f = frameOf().getBoundingClientRect(); return f.top + f.height / 2;
    }
    function pick() {
      raf = 0;
      var line = lineY(), best = 0, d = Infinity;
      steps.forEach(function (s, j) { var b = s.getBoundingClientRect(), c = Math.abs(b.top + b.height / 2 - line); if (c < d) { d = c; best = j; } });
      set(best);
    }
    function goTo(s) { var b = s.getBoundingClientRect(); window.scrollBy({ top: b.top + b.height / 2 - lineY(), behavior: reduce ? 'auto' : 'smooth' }); }
    steps.forEach(function (s, j) {
      s.querySelector('.mo-step__title').addEventListener('click', function () { goTo(s); });
      // a tab on a principle that isn't showing yet: scroll there, then open that side
      s.querySelectorAll('.mo-tab').forEach(function (t) {
        t.addEventListener('click', function () { if (j !== on) { pending = [j, t.dataset.side]; goTo(s); } }, true);
      });
    });
    document.addEventListener('visibilitychange', onVis);
    new IntersectionObserver(function (es) { inView = es[0].isIntersecting; onVis(); }).observe(root);
    window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(pick); }, { passive: true });
    window.addEventListener('resize', function () { layout(); pick(); });
    layout(); set(0); pick();
  });

  document.querySelectorAll('.cmp').forEach(function (cmp) {
    var handle = cmp.querySelector('.cmp-handle'), pos = 50, jumpTimer;
    var set = function (p, jump) {
      pos = Math.min(100, Math.max(0, p));
      if (jump && !reduce) {
        cmp.classList.add('is-jump');
        clearTimeout(jumpTimer);
        jumpTimer = setTimeout(function () { cmp.classList.remove('is-jump'); }, 220);
      }
      cmp.style.setProperty('--pos', pos + '%');
      var r = Math.round(pos);
      handle.setAttribute('aria-valuenow', r);
      handle.setAttribute('aria-valuetext', r + '% wrong, ' + (100 - r) + '% right');
    };
    var at = function (e) { var b = cmp.getBoundingClientRect(); return ((e.clientX - b.left) / b.width) * 100; };
    cmp.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      cmp.setPointerCapture(e.pointerId);
      cmp.classList.add('is-drag');
      set(at(e), true);   // a tap away from the handle glides there; then the line follows the finger 1:1
      handle.focus({ preventScroll: true });
    });
    cmp.addEventListener('pointermove', function (e) { if (cmp.classList.contains('is-drag')) set(at(e)); });
    var up = function () { cmp.classList.remove('is-drag'); };
    cmp.addEventListener('pointerup', up);
    cmp.addEventListener('pointercancel', up);
    handle.addEventListener('keydown', function (e) {
      var step = e.shiftKey ? 10 : 5;
      var to = { ArrowLeft: pos - step, ArrowRight: pos + step, Home: 0, End: 100 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      set(to, true);
    });
  });
})();
