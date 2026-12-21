/* Type setting: each row's spec list becomes three rulers (size, leading, tracking).
   Every ruler is drawn on the same scale: spec sits in the centre, and each range is symmetric
   around spec, so both halves move at the same rate. The pill shows the live value; a firmer edge marks a value
   off spec; dragging back near the centre snaps to spec. When a sample grows or shrinks, its box
   eases to the new height rather than jumping.
   Phones (card under 600px) use the phone scale below, shown at real size; switching between the two
   resets to that scale's spec. On desktop, at spec, inline styles are removed so the section's own sizes apply. */
(() => {
  const ts = document.querySelector('#type-setting .ts');
  if (!ts) return;
  // `m` is the phone scale: Title and Subtitle step down the token ladder (75/90 → 48/54, 48/54 → 30/38),
  // keeping roughly the same ratio between them; Body and Small already work on a phone.
  const STY = [
    { k: 'title', name: 'Title', spec: { s: 75, l: 90, t: 0 }, r: { s: [40, 110], l: [54, 126], t: [-2, 2] },
      m: { spec: { s: 48, l: 54, t: 0 }, r: { s: [28, 68], l: [30, 78], t: [-2, 2] } } },
    { k: 'subtitle', name: 'Subtitle', spec: { s: 48, l: 54, t: 0 }, r: { s: [28, 68], l: [30, 78], t: [-2, 2] },
      m: { spec: { s: 30, l: 38, t: 0 }, r: { s: [18, 42], l: [22, 54], t: [-2, 2] } } },
    { k: 'body', name: 'Body', spec: { s: 17, l: 28, t: 0 }, r: { s: [12, 22], l: [14, 42], t: [-1, 1] } },
    { k: 'small', name: 'Small', spec: { s: 12, l: 20, t: 0 }, r: { s: [9, 15], l: [10, 30], t: [-1, 1] } },
  ];
  const PHONE = 600; // card width at which the phone layout and scale take over (matches the container query)
  let phone = false;
  const cur = (i) => (phone && STY[i].m) || STY[i]; // { spec, r } for the current scale
  const P = [['s', 'Size', 1], ['l', 'Leading', 1], ['t', 'Tracking', 0.1]];
  const num = (k, v) => (k === 't' ? String(Math.round(v * 10) / 10).replace('-', '−') : String(Math.round(v)));
  const fmt = (k, v) => num(k, v) + 'px';
  const rnd = (k, v) => (k === 't' ? Math.round(v * 10) / 10 : Math.round(v));
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const INSET = 30; // px from each track end to the first/last tick
  const SNAP = 0.03; // fraction of the track either side of centre that snaps to spec

  const vals = STY.map((st) => ({ ...st.spec }));
  const off = (i, k) => vals[i][k] !== cur(i).spec[k];
  const rows = [];

  function paint(i) {
    const row = rows[i];
    if (!row) return;
    const v = vals[i], any = P.some(([k]) => off(i, k)), s = row.sample.style;
    s.setProperty('--ts-lh', v.l + 'px');
    if (any || phone) { s.fontSize = v.s + 'px'; s.lineHeight = v.l + 'px'; s.letterSpacing = v.t + 'px'; }
    else { s.removeProperty('font-size'); s.removeProperty('line-height'); s.removeProperty('letter-spacing'); }
    row.el.classList.toggle('is-off', any);
    row.rulers.forEach((r) => r.render());
    row.tabs.forEach((b, n) => { const k = P[n][0]; b.lastChild.textContent = num(k, v[k]); });
    fit(i);
  }

  // Crossing the phone width swaps the scale: every row resets to that scale's spec.
  function setMode() {
    const p = ts.clientWidth <= PHONE;
    if (p === phone && rows.ready) return;
    phone = p; rows.ready = true;
    rows.forEach((r, i) => { if (!r) return; Object.assign(vals[i], cur(i).spec); r.rulers.forEach((x) => x.retune()); paint(i); });
  }

  // Phones get one full-width ruler per row; a segmented control picks which value it sets.
  function select(i, n) {
    const row = rows[i];
    row.sel = n;
    row.rulers.forEach((r, j) => r.el.classList.toggle('is-sel', j === n));
    row.tabs.forEach((b, j) => b.setAttribute('aria-pressed', String(j === n)));
  }

  // The sample box eases to the sample's height instead of jumping. Transitions retarget
  // mid-flight, so a drag reads as one continuous motion.
  function fit(i) {
    const row = rows[i];
    row.box.style.height = row.sample.offsetHeight + 'px';
    row.box.toggleAttribute('data-over', row.sample.scrollWidth > row.box.clientWidth + 1); // a word wider than the screen fades at the edge
  }

  function live(i, on) { rows[i].el.classList.toggle('is-live', on); }

  function ruler(i, k, label, step) {
    let a, b, sp; // range and spec, re-read when the scale changes
    const fr = (v) => (v - a) / (b - a), inv = (f) => a + f * (b - a);
    const w = el('div', 'ts-rl'), t = el('div', 'ts-rt'), ticks = el('div', 'ts-rk');
    const pill = el('span', 'ts-rp'), face = el('span', 'ts-rpi'), input = el('input');
    const DOTS = 20, dots = [];
    for (let n = 0; n <= DOTS; n++) { if (n === DOTS / 2) continue; const d = el('i'); d.style.left = (n * 100) / DOTS + '%'; d._f = n / DOTS; dots.push(d); ticks.append(d); }
    const mid = el('i', 'ts-rk-sp'); mid.style.left = '50%'; ticks.append(mid);
    const hint = el('span', 'ts-rk-hint'); ticks.append(hint); // the suggested value, shown once you move off it
    ticks.setAttribute('aria-hidden', 'true'); pill.setAttribute('aria-hidden', 'true');
    pill.append(face);
    input.type = 'range'; input.min = 0; input.max = 1000; input.step = 1;
    input.setAttribute('aria-label', `${STY[i].name} ${label.toLowerCase()}`);
    t.append(ticks, pill, input);
    w.append(el('span', 'ts-rl-k', label), t);

    let pw = 56, W = 0, drag = false, hide = 0;
    const measure = () => {
      const m = el('span', 'ts-rpi');
      m.style.cssText = 'position:absolute;visibility:hidden;left:-999px;top:0;padding:0 12px;height:24px';
      document.body.append(m);
      pw = Math.ceil(Math.max(...[a, b, sp, (a + sp) / 2].map((v) => { m.textContent = num(k, rnd(k, v)); return m.offsetWidth; })));
      m.remove();
      t.style.setProperty('--ts-pw', pw + 'px');
    };
    const guides = (on) => { if (k === 'l') live(i, on); }; // baseline guides only say something about leading
    const onPill = (e) => { const r = pill.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right; };
    const setVal = (v) => { v = Math.min(b, Math.max(a, rnd(k, v))); if (vals[i][k] === v) return; vals[i][k] = v; paint(i); };

    input.addEventListener('pointerdown', (e) => { drag = true; t.classList.add('is-drag'); guides(true); if (!onPill(e)) pill.classList.add('is-jump'); });
    input.addEventListener('pointermove', () => { if (drag) { pill.classList.remove('is-jump'); rows[i].el.classList.add('is-drag'); } });
    input.addEventListener('input', () => {
      const f = +input.value / 1000;
      if (Math.abs(f - 0.5) < SNAP) setVal(sp);
      else setVal(inv(f));
    });
    const end = () => { drag = false; t.classList.remove('is-drag'); rows[i].el.classList.remove('is-drag'); setTimeout(() => pill.classList.remove('is-jump'), 180); guides(false); };
    input.addEventListener('pointerup', end); input.addEventListener('pointercancel', end);
    input.addEventListener('blur', () => { clearTimeout(hide); guides(false); });
    input.addEventListener('keydown', (e) => {
      const m = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
      if (!m) return;
      e.preventDefault();
      setVal(vals[i][k] + m * step * (e.shiftKey ? 10 : 1));
      guides(true); clearTimeout(hide); hide = setTimeout(() => guides(false), 600);
    });

    function render() {
      const v = vals[i][k], f = fr(v);
      if (!drag) input.value = Math.round(f * 1000);
      input.setAttribute('aria-valuetext', fmt(k, v) + (v === sp ? ', spec' : `, spec ${fmt(k, sp)}`));
      pill.style.transform = `translateX(${INSET + f * (W - 2 * INSET) - pw / 2}px)`;
      face.textContent = num(k, v);
      const lo = Math.min(f, 0.5) - 1e-6, hi = Math.max(f, 0.5) + 1e-6; // dots between spec and value darken: how far off, without a bar
      for (const d of dots) d.classList.toggle('is-on', v !== sp && d._f > lo && d._f < hi);
      w.classList.toggle('is-off', v !== sp);
    }
    const retune = () => { [a, b] = cur(i).r[k]; sp = cur(i).spec[k]; hint.textContent = fmt(k, sp); measure(); };
    retune();
    new ResizeObserver((es) => { W = es[0].contentRect.width; render(); }).observe(t);
    if (document.fonts) document.fonts.ready.then(() => { measure(); render(); });
    return { el: w, render, input, retune };
  }

  STY.forEach((st, i) => {
    const rowEl = ts.querySelector('.ts-' + st.k);
    if (!rowEl) return;
    const meta = rowEl.querySelector('.ts-meta'), name = meta.querySelector('.ts-name'), sample = rowEl.querySelector('.ts-sample');
    const head = el('div', 'ts-head'), reset = el('button', 'ts-row-reset', 'Reset');
    reset.type = 'button';
    reset.setAttribute('aria-label', `Reset ${st.name} to spec`);
    // Reset hides itself, so hand focus to the row's first ruler rather than dropping it to the page.
    reset.addEventListener('click', () => { Object.assign(vals[i], cur(i).spec); paint(i); rows[i].rulers[rows[i].sel].input.focus({ preventScroll: true }); });
    name.replaceWith(head); head.append(name, reset);
    const box = el('div', 'ts-fit');
    sample.replaceWith(box); box.append(sample);
    const tabs = el('div', 'ts-tabs');
    tabs.setAttribute('role', 'group'); tabs.setAttribute('aria-label', `${st.name} setting to adjust`);
    const tabBtns = P.map(([k, label], n) => {
      const b = el('button', 'ts-tab'); b.type = 'button';
      b.append(el('span', 'ts-tab-k', label), el('span', 'ts-tab-v', num(k, st.spec[k])));
      b.addEventListener('click', () => select(i, n));
      tabs.append(b); return b;
    });
    meta.append(tabs);
    const list = el('div', 'ts-rulers');
    const rulers = P.map(([k, label, step]) => ruler(i, k, label, step));
    rulers.forEach((r) => list.append(r.el));
    meta.append(list);
    rows[i] = { el: rowEl, sample, box, rulers, tabs: tabBtns, sel: 0 };
    select(i, 0);
  });
  ts.classList.add('has-rulers');
  setMode();
  let raf = 0;
  new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(setMode); }).observe(ts);
  // Re-fit when wrapping changes (fonts arriving, window resizing); only then enable the ease.
  const ro = new ResizeObserver((es) => es.forEach((e) => { const i = rows.findIndex((r) => r && r.sample === e.target); if (i > -1) fit(i); }));
  rows.forEach((r) => r && ro.observe(r.sample));
  requestAnimationFrame(() => requestAnimationFrame(() => ts.classList.add('is-ready')));
})();
