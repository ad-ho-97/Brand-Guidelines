/* Decided 2026-11-27 from the easing layout prototype (v2/explore/easing-layout-options.html, now removed):
   - Direction: one section per easing (Standard, Enter, Exit), text above, Functional and Expressive playing together
     on one grey surface with the curve beside them, values as plain text below, then Duration and don'ts.
   - Examples: Day/Week/Month tabs for Standard, a "Booking confirmed" toast for Enter and Exit, centred in each lane.
   - Loop with time to read: 1.6 s holds, 0.9 s pauses, 0.2 s soft reset fade. Pauses off screen.
   - Rejected: tabs + playground workbench (too much to scroll, read as a tool not a guideline); usage rows, one demo,
     three cards, spec sheet (no live example beside the curve); Functional/Expressive toggle (hides the comparison,
     which is the whole lesson); one curve drawn solid vs dashed with no legend (unreadable); grey placeholder
     examples (meant nothing); play once / play on hover (over before you look); slow-motion switch (not wanted). */
/* Updated 2026-11-27 from page feedback: one example per easing with a Functional / Expressive toggle (this reverses the
   rejection above at the user's request). The curve not playing stays drawn but recedes, as does its row in the values,
   which now sit under the curve. Values and motion follow the selected style; switching restarts the loop.
   Loops while on screen, with time to read each state:
     Standard  rests on Day → slides to Month → holds → slides back → holds
     Enter     empty → toast enters → holds → quick fade away → pause
     Exit      toast showing → toast leaves → pause → quick fade back
   Fades always use the Functional curve (no Expressive on opacity). Reduced motion: the end state, still. */
(() => {
  const EASE = {
    std:   { fn: [.7, 0, .3, 1], ex: [.7, -.3, .3, 1.3], ms: { fn: 500, ex: 550 } },
    enter: { fn: [0, 0, .3, 1],  ex: [0, 0, .3, 1.3],    ms: { fn: 250, ex: 300 } },
    exit:  { fn: [.7, 0, 1, 1],  ex: [.7, -.3, 1, 1],    ms: { fn: 200, ex: 250 } }
  };
  const HOLD = 1600, PAUSE = 900, FADE = 200;
  const solve = ([x1, y1, x2, y2], x) => {
    const B = (t, a, b) => 3 * (1 - t) * (1 - t) * t * a + 3 * (1 - t) * t * t * b + t * t * t;
    let lo = 0, hi = 1, t = x;
    for (let i = 0; i < 28; i++) { t = (lo + hi) / 2; B(t, x1, x2) < x ? lo = t : hi = t; }
    return B(t, y1, y2);
  };
  const clamp = v => Math.max(0, Math.min(1, v));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ezc[data-k]').forEach(sec => {
    const k = sec.dataset.k, e = EASE[k]; if (!e) return;
    const svg = sec.querySelector(".ezc-graph"); if (!svg) return;
    const box = svg.querySelector('.box'), dot = svg.querySelector('.dot');
    const G = { x0: +box.getAttribute('x'), y0: +box.getAttribute('y'), W: +box.getAttribute('width'), H: +box.getAttribute('height') };
    const slot = sec.querySelector('.ezc-slot'), hl = slot.querySelector('.ezc-hl'), toast = slot.querySelector('.ezc-toast');
    let st = sec.dataset.st || 'fn';
    const set = (x, back = false, fade = 1) => {
      const y = solve(e[st], x), f = solve(e.fn, x);
      dot.setAttribute('cx', G.x0 + x * G.W); dot.setAttribute('cy', G.y0 + (1 - y) * G.H);
      if (hl) hl.style.transform = `translateX(${(back ? 2 - 2 * y : 2 * y) * hl.offsetWidth}px)`;
      if (!toast) return;
      const dist = (slot.clientHeight + toast.offsetHeight) / 2;
      if (k === 'enter') { toast.style.transform = `translateY(${(1 - y) * dist}px)`; toast.style.opacity = Math.min(1, f * 1.5) * fade; }
      if (k === 'exit') { toast.style.transform = `translateY(${y * dist}px)`; toast.style.opacity = Math.max(0, 1 - f * 1.2) * fade; }
    };
    const frame = t => {
      const M = e.ms[st], u = tt => clamp(tt / M);
      if (k === 'std') { const q = t % (2 * (M + HOLD));
        if (q < HOLD) return set(0);
        if (q < HOLD + M) return set(u(q - HOLD));
        if (q < 2 * HOLD + M) return set(1);
        return set(u(q - 2 * HOLD - M), true); }
      if (k === 'enter') { const q = t % (PAUSE + M + HOLD + FADE);
        if (q < PAUSE) return set(0);
        if (q < PAUSE + M) return set(u(q - PAUSE));
        if (q < PAUSE + M + HOLD) return set(1);
        return set(1, false, 1 - clamp((q - PAUSE - M - HOLD) / FADE)); }
      const q = t % (HOLD + M + PAUSE + FADE);
      if (q < HOLD) return set(0);
      if (q < HOLD + M) return set(u(q - HOLD));
      if (q < HOLD + M + PAUSE) return set(1);
      return set(0, false, clamp((q - HOLD - M - PAUSE) / FADE));
    };
    let raf = 0, on = false, t0 = 0;
    const tick = now => { frame(Math.max(0, now - t0)); if (on) raf = requestAnimationFrame(tick); };
    const stop = () => { on = false; cancelAnimationFrame(raf); };
    const rest = () => reduce.matches ? set(1) : frame(0);
    rest();
    let visible = false;
    const sync = () => {
      if (visible && !reduce.matches && !document.hidden) { if (!on) { on = true; t0 = performance.now(); raf = requestAnimationFrame(tick); } }
      else { stop(); rest(); }
    };
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; sync(); }, { threshold: .4 }).observe(sec.querySelector('.ezc-surface'));
    document.addEventListener('visibilitychange', sync);
    reduce.addEventListener?.('change', sync);

    // Functional / Expressive toggle: a radio group (arrow keys move and select), restarting the loop on the new style
    const toggle = sec.querySelector('.ezc-toggle'), opts = [...toggle.querySelectorAll('[role="radio"]')];
    const pick = (i, focus) => {
      st = opts[i].dataset.st; sec.dataset.st = st;
      opts.forEach((o, j) => { o.setAttribute('aria-checked', String(i === j)); o.tabIndex = i === j ? 0 : -1; });
      toggle.style.setProperty('--index', i);
      if (focus) opts[i].focus();
      t0 = performance.now(); if (!on) rest();
    };
    opts.forEach((o, i) => {
      o.addEventListener('click', () => pick(i));
      o.addEventListener('keydown', ev => {
        const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key];
        if (d) { ev.preventDefault(); pick((i + d + opts.length) % opts.length, true); }
      });
    });
    pick(Math.max(0, opts.findIndex(o => o.dataset.st === st)));
  });
})();

/* Easing playground iframe: take the height it reports (it scales itself to the frame's width) */
(() => {
  const frames = [...document.querySelectorAll('.ezc-play-frame iframe, iframe[data-fit-height]')];
  if (!frames.length) return;
  addEventListener('message', e => {
    const f = frames.find(x => x.contentWindow === e.source);
    if (!f || !e.data || e.data.type !== 'headout-easing:height') return;
    f.style.aspectRatio = 'auto';
    f.style.height = e.data.height + 'px';
  });
})();
