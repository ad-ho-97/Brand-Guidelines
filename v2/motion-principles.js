/* Motion principles: four tiles (Keep it simple, Guide the way, Feel instant, Add a spark).
   Each tile is <div class="mo-tile" data-principle="simple|guide|instant|spark">; this file draws and animates it.
   Easing: strong curves from Emil Kowalski's library (quint / expo ease-out for arrivals, quart ease-in-out for moves). */
(() => {
const S = { simple: [], guide: [], instant: [], spark: [] };
/* Easing tokens from the Headout motion guidelines */
const E = {
  fe: 'cubic-bezier(0, 0, .3, 1)',     // functional enter · 250
  fx: 'cubic-bezier(.7, 0, 1, 1)',     // functional exit · 200
  fs: 'cubic-bezier(.7, 0, .3, 1)',    // functional standard · 500
  ee: 'cubic-bezier(0, 0, .3, 1.3)',   // expressive enter · 300
  es: 'cubic-bezier(.7, -.3, .3, 1.3)' // expressive standard · 550
};
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* Scenes built from the Figma frames (Portal brand guidelines · Motion). Hover, focus or tap plays; leaving reverses; while on screen each loops on its own, staggered, with a rest between plays. */
const NS = 'http://www.w3.org/2000/svg';
const HEX = 'M0 44.12C0 39.84 2.73 36.03 6.78 34.65L107.23 .53C109.27 -.16 111.48 -.18 113.53 .49L219.33 34.72C223.46 36.05 226.25 39.89 226.25 44.23V196.56C226.25 200.87 223.49 204.7 219.4 206.05L116.27 240.24C114.23 240.92 112.02 240.92 109.98 240.24L6.85 206.05C2.76 204.7 0 200.87 0 196.56Z';
const HW = 226.25, HH = 240.92;
const hexT = (cx, cy, w) => `translate(${cx - w / 2}px, ${cy - (w * HH / HW) / 2}px) scale(${w / HW})`;
function frame(st, bg) {
  st.style.backgroundColor = bg; st.style.backgroundImage = 'none';
  const v = document.createElementNS(NS, 'svg'); v.setAttribute('viewBox', '0 0 511 340'); v.classList.add('s');
  Object.assign(v.style, { inset: 0, width: '100%', height: '100%' });
  st.appendChild(v);
  // paint the background inside the drawing too, so blend modes (multiply, colour burn) have a real backdrop to work against
  const bgRect = document.createElementNS(NS, 'rect'); bgRect.setAttribute('width', 511); bgRect.setAttribute('height', 340); bgRect.setAttribute('fill', bg); v.appendChild(bgRect);
  return v;
}
function node(parent, tag, attrs = {}) { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); parent.appendChild(n); return n; }
function hexG(parent, { fill = 'none', stroke, transform, opacity }) {
  const g = node(parent, 'g'); if (transform) g.style.transform = transform; if (opacity != null) g.style.opacity = opacity;
  node(g, 'path', { d: HEX, fill, ...(stroke ? { stroke, 'stroke-width': 10, 'vector-effect': 'non-scaling-stroke', 'stroke-linejoin': 'round' } : {}) });
  return g;
}
let cursorN = 0;   // id counter for per-tile SVG defs

/* Figma assets are used as-is (inner shadows, glows and gradients live inside them); blend modes are applied on the <image>, where they reach the wash */
const img = (v, href, x, y, w, h, blend) => { const i = node(v, 'image', { href, x, y, width: w, height: h, preserveAspectRatio: 'none' }); if (blend) i.style.mixBlendMode = blend; return i; };

/* Hover-driven scenes (no cursor). Pointing at a tile plays its motion; leaving plays it back, from wherever it is.
   Every tile also plays once when it scrolls into view, then settles, so touch screens and quick scanners see it too. */
const canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
/* Interruptible tween: always starts from the element's current on-screen value */
function to(el, props, dur, ease, delay = 0) {
  const cs = getComputedStyle(el), from = {};
  for (const k in props) from[k] = cs[k];
  // cancel only animations of the same properties, so e.g. a fade and a scale on one element can run together
  el.getAnimations().forEach(a => {
    const kf = a.effect && a.effect.getKeyframes ? a.effect.getKeyframes() : [];
    if (kf.some(f => Object.keys(props).some(k => k in f))) a.cancel();
  });
  for (const k in props) el.style[k] = from[k];
  if (reduce) { // reduced motion: positions jump, only opacity fades
    const fade = 'opacity' in props ? 200 : 0;
    for (const k in props) if (k !== 'opacity') el.style[k] = props[k];
    if (!fade) return Promise.resolve();
    dur = fade; ease = E.fs; delay = 0; props = { opacity: props.opacity };
  }
  const an = el.animate([from, props], { duration: dur, easing: ease, delay, fill: 'forwards' });
  return an.finished.then(() => { try { an.commitStyles(); an.cancel(); } catch (e) {} }).catch(() => {});
}
let engaged = false; const onEngage = [];
['scroll', 'pointermove', 'keydown', 'touchstart', 'wheel'].forEach(t => addEventListener(t, () => { if (engaged) return; engaged = true; onEngage.splice(0).forEach(f => f()); }, { passive: true, capture: true }));
/* Idle loop: while a tile is on screen and nobody is pointing at it, it plays, holds, plays back, rests, and repeats.
   Tiles start staggered so the grid never moves in unison; hover, focus or tap pauses the loop, which resumes after a rest. */
let tileN = 0;
const LOOP_STAGGER = 500, LOOP_REST = 2400;
function hoverScene(st, { enter, leave, hold = 1600, rest = LOOP_REST }) {
  let gen = 0, hovering = false, inView = false, loopId = 0;
  const stagger = 250 + (tileN++) * LOOP_STAGGER;
  const run = fn => { const g = ++gen; return fn(() => g === gen && st.isConnected); };
  const play = () => run(enter), back = () => run(leave);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const stopLoop = () => { loopId++; };
  const startLoop = async (delay) => {
    if (reduce || !engaged) return;
    const id = ++loopId;
    const live = () => id === loopId && inView && !hovering && !document.hidden && st.isConnected;
    await sleep(delay);
    while (live()) {
      await play(); if (!live()) return;
      await sleep(hold); if (!live()) return;
      await back(); if (!live()) return;
      await sleep(rest);
    }
  };
  if (canHover) {
    st.addEventListener('pointerenter', () => { hovering = true; stopLoop(); play(); });
    st.addEventListener('pointerleave', () => { hovering = false; back().then(() => !hovering && startLoop(rest)); });
  } else {
    let tapTimer = 0;
    st.addEventListener('click', () => {
      clearTimeout(tapTimer); stopLoop(); play();
      tapTimer = setTimeout(() => { if (hovering) return; back().then(() => !hovering && startLoop(rest)); }, hold + 900);
    });
  }
  // 3 · keyboard: tiles are focusable; focus plays, blur reverses
  st.tabIndex = 0;
  st.addEventListener('focus', () => { hovering = true; stopLoop(); play(); });
  st.addEventListener('blur', () => { hovering = false; back().then(() => !hovering && startLoop(rest)); });
  if (!reduce) {
    let first = true;
    const kick = () => { if (inView && !hovering) { startLoop(first ? stagger : rest); first = false; } };
    new IntersectionObserver(es => es.forEach(e => {
      inView = e.isIntersecting;
      if (inView) engaged ? kick() : onEngage.push(() => { const r = st.getBoundingClientRect(); inView = r.top < innerHeight && r.bottom > 0; kick(); });
      else { stopLoop(); if (!hovering) back(); }
    }), { threshold: .6 }).observe(st);
    document.addEventListener('visibilitychange', () => { if (document.hidden) stopLoop(); else kick(); });
  }
  st.style.cursor = canHover ? 'default' : 'pointer';
  return { play, back };
}
const wait2 = (ms, ok) => new Promise(r => setTimeout(r, ms)).then(ok);

/* Stronger curves from Emil's library: the PDF's expressive curves start too gently to land with impact */
const C = {
  outQuint: [0.23, 1, 0.32, 1], outExpo: [0.19, 1, 0.22, 1], outQuad: [0.25, 0.46, 0.45, 0.94],
  inOutQuart: [0.77, 0, 0.175, 1], inOutCubic: [0.645, 0.045, 0.355, 1], inCubic: [0.55, 0.055, 0.675, 0.19]
};
const cb = c => `cubic-bezier(${c.join(', ')})`;
/* Solve a cubic-bezier curve for y at progress x (drives the rAF-based morph and ring wave with the same curves as the CSS ones) */
function bez(c, x) {
  const [x1, y1, x2, y2] = c, B = (t, a, b) => 3 * (1 - t) * (1 - t) * t * a + 3 * (1 - t) * t * t * b + t * t * t;
  let lo = 0, hi = 1, t = x; for (let i = 0; i < 30; i++) { t = (lo + hi) / 2; B(t, x1, x2) < x ? lo = t : hi = t; } return B(t, y1, y2);
}
/* Multi-step tween of one property, starting from its current value: steps = [{ v, at, ease }] where ease shapes the segment that ends at v */
function toK(el, prop, steps, dur) {
  const from = getComputedStyle(el)[prop];
  el.getAnimations().forEach(a => { const kf = a.effect && a.effect.getKeyframes ? a.effect.getKeyframes() : []; if (kf.some(f => prop in f)) a.cancel(); });
  el.style[prop] = from;
  if (reduce) { el.style[prop] = steps[steps.length - 1].v; return Promise.resolve(); }
  const kf = [{ [prop]: from, easing: cb(steps[0].ease) }];
  steps.forEach((st, i) => kf.push({ [prop]: st.v, offset: st.at, ...(steps[i + 1] ? { easing: cb(steps[i + 1].ease) } : {}) }));
  const an = el.animate(kf, { duration: dur, fill: 'forwards' });
  return an.finished.then(() => { try { an.commitStyles(); an.cancel(); } catch (e) {} }).catch(() => {});
}

S.simple.push({ name: 'Rise', say: 'The shape of light waiting at the bottom edge rises and stops. One move, nothing else.', tok: 'Rise 480 ms, quint ease-out: fast start, then it simply stops · sink 220 ms, cubic ease-in',
  graph: [{ from: 0, to: 1, at0: 0, at1: 1, ease: C.outQuint }], run(st) {
  const v = frame(st, '#ffffff');
  img(v, '../assets/motion/principles/simple-aura.png', 0, 0, 511, 340);
  const h = node(v, 'g');
  img(h, '../assets/motion/principles/simple-end-hex.svg', -47.91, 88.93, 606.824, 648.564, 'overlay');
  const down = 'translateY(176px)';   // at rest 30% of the shape is already visible (75 of its 251px), so the tile never looks empty
  h.style.transform = down;
  hoverScene(st, {
    // fast start, decisive arrival, no flourish: simplicity just stops
    enter: async ok => { await toK(h, 'transform', [{ v: 'translateY(0px)', at: 1, ease: C.outQuint }], 480); },
    leave: async ok => { await toK(h, 'transform', [{ v: down, at: 1, ease: C.inCubic }], 220); }
  });
}});
S.guide.push({ name: 'Expand to centre', say: 'The others step aside, then the shape travels to the centre while the light follows it. You can track exactly where it went.', tok: 'Clear the way 150 ms · travel 500 ms, quart ease-in-out · back 340 ms',
  graph: [{ from: 0, to: 1, at0: 0, at1: 1, ease: C.inOutQuart }], run(st) {
  const v = frame(st, '#ffffff');
  img(v, '../assets/motion/principles/guide-aura-start.png', 0, 0, 511, 340);
  const auraEnd = img(v, '../assets/motion/principles/guide-aura-end.png', 0, 0, 511, 340); auraEnd.style.opacity = 0;
  const others = node(v, 'g');
  img(others, '../assets/motion/principles/guide-start-circle.svg', 208.62, 122.47, 95.064, 95.064, 'overlay');
  const sqr = node(others, 'rect', { x: 356.5, y: 128.36, width: 88.645, height: 88.645, rx: 7.5, fill: 'none', stroke: '#fff', 'stroke-opacity': .5, 'stroke-width': 5 }); sqr.style.mixBlendMode = 'overlay';
  others.style.transformBox = 'fill-box'; others.style.transformOrigin = 'center';
  const s0 = 92.639 / 234.17;
  // transforms for the hexagon at scale k of its end size, centred on a point that travels from the small slot to the centre
  const at = (k, t) => { const cx = 109.68 + (255.5 - 109.68) * t, cy = 170.53 + (169.99 - 170.53) * t; return `translate(${cx - 117.085 * k}px, ${cy - 124.6 * k}px) scale(${k})`; };
  const hx = node(v, 'g'); hx.style.transform = at(s0, 0);
  const outline = img(hx, '../assets/motion/principles/guide-start-hex.svg', 0, 0, 234.17, 97.94 / s0, 'overlay');
  const plusDarker = CSS.supports('mix-blend-mode', 'plus-darker');
  const solid = plusDarker ? img(hx, '../assets/motion/principles/guide-end-hex.svg', 0, 0, 234.17, 249.2, 'plus-darker') : img(hx, '../assets/motion/principles/guide-end-hex-noplus.svg', 0, 0, 234.17, 249.2, 'multiply');
  solid.style.opacity = 0;
  hoverScene(st, {
    enter: async ok => {
      to(others, { opacity: '0', transform: 'scale(.9)' }, 150, cb(C.outQuint));
      to(auraEnd, { opacity: '1' }, 500, cb(C.inOutCubic));
      to(solid, { opacity: '1' }, 220, cb(C.outQuint), 80); to(outline, { opacity: '0' }, 220, cb(C.outQuint), 80);
      await toK(hx, 'transform', [{ v: at(1, 1), at: 1, ease: C.inOutQuart }], 500);   // one clean, decisive travel
    },
    leave: async ok => {
      to(solid, { opacity: '0' }, 200, cb(C.inOutCubic)); to(outline, { opacity: '1' }, 200, cb(C.inOutCubic));
      to(auraEnd, { opacity: '0' }, 340, cb(C.inOutCubic));
      to(others, { opacity: '1', transform: 'scale(1)' }, 220, cb(C.outQuint), 160);
      await toK(hx, 'transform', [{ v: at(s0, 0), at: 1, ease: C.inOutCubic }], 340);
    }
  });
}});
/* Shape morph: both outlines resampled to the same number of points, aligned so the shape doesn't twist, then interpolated */
const INSTANT_HEX_D = 'M0 39.7698C0 35.4865 2.72795 31.6788 6.78369 30.3012L94.4244 0.531349C96.463 -0.161096 98.6705 -0.177161 100.719 0.485542L193.078 30.3661C197.204 31.701 200 35.5436 200 39.8805V172.852C200 177.162 197.238 180.988 193.147 182.344L103.147 212.178C101.104 212.856 98.8965 212.856 96.8534 212.178L6.85344 182.344C2.76198 180.988 0 177.162 0 172.852L0 39.7698Z';   // Figma 13745:24664 outline (local to its 200 × 212.7 box at 155.5, 63.65)
const INSTANT_END_D = 'M50.9079 28.8557C40.1844 38.4199 20.2267 42.9208 7.11414 44.5474C3.13099 45.0415 -0.000632911 48.3464 9.59471e-08 52.36C0.0106799 120.077 0.0291935 202.293 0.0334768 228.723C0.0341536 232.899 3.42474 236.222 7.59981 236.293C25.916 236.606 37.7564 238.511 49.5968 248.086C72.3687 267.38 95.8103 278.551 125.28 279.905C154.749 281.259 187.903 261.287 200.293 248.086C208.466 239.378 227.754 235.795 240.937 234.698C245.051 234.356 248.359 231 248.359 226.872V52.7301C248.359 48.5545 244.976 45.2462 240.805 45.0432C228.548 44.4468 206.705 41.6811 193.644 28.8557C176.991 12.5042 159.387 0 121.8 0C84.213 0 67.0847 14.4278 50.9079 28.8557Z';   // Figma 13745:27983 end form (local to its 248.4 × 280 box at 131.32, 30.015)
function samplePath(d, dx, dy, n) {
  const tmp = document.createElementNS(NS, 'svg'); Object.assign(tmp.style, { position: 'absolute', width: 0, height: 0 });
  const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); tmp.appendChild(p); document.body.appendChild(tmp);
  const L = p.getTotalLength(), pts = [];
  for (let i = 0; i < n; i++) { const q = p.getPointAtLength(L * i / n); pts.push([q.x + dx, q.y + dy]); }
  tmp.remove(); return pts;
}
function matchPoints(a, b) {
  const area = q => q.reduce((s, p, i) => { const r = q[(i + 1) % q.length]; return s + p[0] * r[1] - r[0] * p[1]; }, 0);
  if (Math.sign(area(a)) !== Math.sign(area(b))) b = b.slice().reverse();
  let best = 0, bestD = Infinity;
  for (let k = 0; k < b.length; k++) { let d = 0; for (let i = 0; i < a.length; i++) { const q = b[(i + k) % b.length]; d += (a[i][0] - q[0]) ** 2 + (a[i][1] - q[1]) ** 2; } if (d < bestD) { bestD = d; best = k; } }
  return b.map((_, i) => b[(i + best) % b.length]);
}
/* Corner-to-corner correspondence: find matching landmarks (top, four corners, bottom) on both outlines, then sample
   each stretch between landmarks with the same number of points, so corners morph into corners and keep their radius */
function denseSample(d, dx, dy, n = 1600) {
  const tmp = document.createElementNS(NS, 'svg'); Object.assign(tmp.style, { position: 'absolute', width: 0, height: 0 });
  const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); tmp.appendChild(p); document.body.appendChild(tmp);
  const L = p.getTotalLength(), pts = [];
  for (let i = 0; i < n; i++) { const q = p.getPointAtLength(L * i / n); pts.push({ x: q.x + dx, y: q.y + dy, s: L * i / n }); }
  tmp.remove(); return { pts, L };
}
function landmarks(pts) {
  const area = pts.reduce((a, p, i) => { const r = pts[(i + 1) % pts.length]; return a + p.x * r.y - r.x * p.y; }, 0);
  const cx = pts.reduce((a, p) => a + p.x, 0) / pts.length, cy = pts.reduce((a, p) => a + p.y, 0) / pts.length;
  const dirs = [[0, -1], [1, -1], [1, 1], [0, 1], [-1, 1], [-1, -1]];   // top, top-right, bottom-right, bottom, bottom-left, top-left
  const idx = dirs.map(([ux, uy]) => { let best = 0, bv = -Infinity; pts.forEach((p, i) => { const v = (p.x - cx) * ux + (p.y - cy) * uy; if (v > bv) { bv = v; best = i; } }); return best; });
  return { idx, cw: area > 0 };
}
function corresponded(dA, ax, ay, dB, bx, by, n) {
  const prep = (d, dx, dy) => {
    let { pts } = denseSample(d, dx, dy);
    if (!landmarks(pts).cw) pts = pts.slice().reverse();     // same winding for both
    const { idx } = landmarks(pts);
    const start = idx[0]; pts = pts.slice(start).concat(pts.slice(0, start));   // start at the top landmark
    return { pts, marks: idx.map(i => (i - start + pts.length) % pts.length) };
  };
  const A = prep(dA, ax, ay), B = prep(dB, bx, by);
  const segLen = (P, k) => { const a = P.marks[k], b = k + 1 < P.marks.length ? P.marks[k + 1] : P.pts.length; return Math.max(1, b - a); };
  const shares = A.marks.map((_, k) => segLen(A, k) / A.pts.length + segLen(B, k) / B.pts.length);
  const tot = shares.reduce((a, b) => a + b, 0);
  const counts = shares.map(sh => Math.max(4, Math.round(n * sh / tot)));
  const take = (P, k, m) => { const a = P.marks[k], len = segLen(P, k), out = []; for (let j = 0; j < m; j++) { const q = P.pts[(a + Math.floor(len * j / m)) % P.pts.length]; out.push([q.x, q.y]); } return out; };
  const outA = [], outB = [];
  counts.forEach((m, k) => { outA.push(...take(A, k, m)); outB.push(...take(B, k, m)); });
  return [outA, outB];
}
const lerpPath = (a, b, t) => 'M' + a.map((p, i) => `${(p[0] + (b[i][0] - p[0]) * t).toFixed(2)} ${(p[1] + (b[i][1] - p[1]) * t).toFixed(2)}`).join('L') + 'Z';

S.instant.push({ name: 'Load, then become', say: 'The shape answers in the same frame by shrinking slightly while it works, then morphs into its finished form.', tok: 'Shrink to 95% 240 ms · dots at once · load 650 ms · dots out 260 ms, 70 ms apart · morph 340 ms, quint ease-out · back 260 ms',
  graph: [{ from: 0, to: 1, at0: 0, at1: 1, ease: C.outQuint }], run(st) {
  const v = frame(st, '#ffffff');
  img(v, '../assets/motion/principles/instant-aura.png', 0, 0, 511, 340);
  const id = 'inst' + (++cursorN);
  // the end form's own gradient and inner shadow, in tile coordinates, so the morphing shape already looks like where it's going
  node(v, 'defs').innerHTML = `
    <linearGradient id="${id}f" x1="403.76" y1="584.79" x2="155.9" y2="54.75" gradientUnits="userSpaceOnUse"><stop offset=".68" stop-color="#FF8441" stop-opacity=".17"/><stop offset="1" stop-color="#FF8441"/></linearGradient>
    <linearGradient id="${id}s" x1="77.43" y1="52.56" x2="326.31" y2="355.14" gradientUnits="userSpaceOnUse"><stop offset=".277" stop-opacity=".26"/><stop offset=".5" stop-opacity=".5"/><stop offset="1" stop-opacity="0"/></linearGradient>
    <filter id="${id}i" x="0" y="0" width="511" height="340" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
      <feGaussianBlur in="SourceAlpha" stdDeviation="8.5"/><feComposite in2="SourceAlpha" operator="arithmetic" k2="-1" k3="1" result="inner"/>
      <feFlood flood-opacity=".3"/><feComposite in2="inner" operator="in"/><feComposite in2="SourceGraphic" operator="over"/></filter>`;
  const [A0, B0] = corresponded(INSTANT_HEX_D, 155.5, 63.65, INSTANT_END_D, 131.32, 30.015, 360);   // corners morph into corners
  const about = k => `translate(${255.5 * (1 - k)}px, ${170 * (1 - k)}px) scale(${k})`;
  const hx = node(v, 'g'); hx.style.transform = about(1);
  const outline = img(hx, '../assets/motion/principles/instant-hex-outline.svg', 155.5, 63.65, 200, 212.69, 'multiply');
  // the morphing shape: fill grows in while the outline's stroke fades out (a second, half-strength fill pass matches the end form's depth outside Safari)
  const plusDarker = CSS.supports('mix-blend-mode', 'plus-darker');
  // Figma's plus-darker rim erases a 5px band at the edge: the same cut is applied to the morph so its outline lands exactly on the final edge
  const cut = node(v, 'mask', { id: `${id}m`, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: 511, height: 340 });
  const cutFill = node(cut, 'path', { fill: '#fff' }), cutRim = node(cut, 'path', { fill: 'none', stroke: '#000', 'stroke-width': 10, 'stroke-linejoin': 'round' });
  const mg = node(hx, 'g'); mg.style.mixBlendMode = 'multiply'; mg.style.visibility = 'hidden';
  const mFill = node(mg, 'path', { fill: `url(#${id}f)`, filter: `url(#${id}i)`, mask: `url(#${id}m)` });
  const mFill2 = node(mg, 'path', { fill: `url(#${id}f)`, opacity: .5, mask: `url(#${id}m)` });
  // Figma's outline is an inside stroke: draw 10 wide and keep only the inner half, so it sits exactly on the asset's line
  const inside = node(v, 'mask', { id: `${id}n`, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: 511, height: 340 });
  const insideFill = node(inside, 'path', { fill: '#fff' });
  const mLine = node(mg, 'path', { fill: 'none', stroke: `url(#${id}s)`, 'stroke-width': 10, 'stroke-linejoin': 'round', mask: `url(#${id}n)` });
  // the final frame is Figma's own render of the end form (cut from 13745:24690), faded in over the last stretch of the morph
  const end = node(v, 'g'); end.style.opacity = 0;
  img(end, '../assets/motion/principles/instant-end-shape.png', 0, 0, 511, 340);
  const smooth = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  const dots = [206.73, 243.81, 280.89].map(x => { const d = img(v, '../assets/motion/principles/instant-dot.svg', x, 158.31, 23.383, 23.383, 'multiply'); d.style.opacity = 0; return d; });
  dots.forEach(d => { d.style.transformBox = 'fill-box'; d.style.transformOrigin = 'center'; });
  let bob = [], outs = [];
  const stopBob = () => { bob.forEach(b => b.cancel()); bob = []; };
  const clearOuts = () => { outs.forEach(a => a.cancel()); outs = []; };
  // exit: left to right, each dot fades and shrinks into itself while still bobbing, so nothing snaps; the bob stops once all are gone
  const exitDots = () => {
    clearOuts();
    if (reduce) { dots.forEach(d => to(d, { opacity: '0' }, 200)); return; }
    const STEP = 70, DUR = 260;
    dots.forEach((d, i) => {
      to(d, { opacity: '0' }, DUR, cb(C.outQuad), i * STEP);
      outs.push(d.animate([{ transform: 'scale(1)' }, { transform: 'scale(.4)' }], { duration: DUR, delay: i * STEP, easing: cb(C.inCubic), fill: 'forwards', composite: 'add' }));
    });
    const mine = bob; setTimeout(() => { if (bob === mine) { stopBob(); clearOuts(); } }, (dots.length - 1) * STEP + DUR + 20);
  };
  // morph progress p: 0 = outline hexagon, 1 = finished form. Interruptible: always continues from the current p.
  let p = 0, raf = 0;
  const draw = () => {
    const d = lerpPath(A0, B0, p);
    mFill.setAttribute('d', d); mFill2.setAttribute('d', d); mLine.setAttribute('d', d); insideFill.setAttribute('d', d); cutFill.setAttribute('d', d); cutRim.setAttribute('d', d);
    end.style.opacity = smooth((p - .88) / .12);   // fade in only once the outlines are nearly on top of each other
    const fo = Math.min(1, Math.max(0, (p - .1) * 1.55));   // the fill only starts once the outline hand-over is done
    mFill.setAttribute('fill-opacity', fo); mFill2.setAttribute('fill-opacity', fo);
    // at rest only the exact Figma outline shows; it hands over to the drawn outline across the first 12% (and back across the last 12% on the way home)
    const k = smooth(p / .12);
    outline.style.opacity = 1 - k;
    mLine.setAttribute('stroke-opacity', .5 * k * Math.max(0, 1 - p * 1.6));
  };
  const morphTo = (target, dur, curve) => new Promise(res => {
    cancelAnimationFrame(raf);
    mg.style.visibility = 'visible';
    if (reduce) { p = target; draw(); return res(); }
    const p0 = p, t0 = performance.now();
    const tick = now => {
      const x = Math.min(1, (now - t0) / dur);
      p = p0 + (target - p0) * bez(curve, x); draw();
      if (x < 1) raf = requestAnimationFrame(tick); else res();
    };
    raf = requestAnimationFrame(tick);
  });
  const rest = () => { cancelAnimationFrame(raf); p = 0; mg.style.visibility = 'hidden'; end.style.opacity = 0; outline.style.opacity = 1; };
  hoverScene(st, {
    hold: 2000,
    enter: async ok => {
      if (reduce) { to(outline, { opacity: '0' }, 200); to(end, { opacity: '1' }, 200); return; }   // reduced motion: a simple fade
      stopBob(); clearOuts(); rest();
      toK(hx, 'transform', [{ v: about(.95), at: 1, ease: C.outQuint }], 240);   // answers at once by drawing in a little while it works
      dots.forEach((d, i) => to(d, { opacity: '1' }, 100, cb(C.outQuad), i * 30));
      if (!reduce) bob = dots.map((d, i) => d.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-9px)' }], { duration: 300, delay: i * 90, iterations: Infinity, direction: 'alternate', easing: cb(C.inOutCubic), composite: 'add' }));
      if (!(await wait2(650, ok))) return;
      exitDots();
      toK(hx, 'transform', [{ v: about(1), at: 1, ease: C.outQuint }], 200);    // grow back to full size as it morphs, so the hand-over is seamless
      await morphTo(1, 340, C.outQuint);
      if (!ok()) return;
      end.style.opacity = 1; mg.style.visibility = 'hidden';   // the exact Figma render has fully taken over
    },
    leave: async ok => {
      if (reduce) { to(end, { opacity: '0' }, 200); to(outline, { opacity: '1' }, 200); return; }
      exitDots();
      toK(hx, 'transform', [{ v: about(1), at: 1, ease: C.outQuint }], 160);
      if (p === 0) return rest();
      await morphTo(0, 260, C.inOutCubic);
      if (ok()) rest();
    }
  });
}});
S.spark.push({ name: 'Ripple', say: 'The shape swells as it fills, and a wave of concentric lines travels out from it, ring by ring, then holds.', tok: 'Swell 380 ms to 106% · wave: each ring arrives from 12px inside, 420 ms quint ease-out, 55 ms apart · out 180 ms, drifting inward',
  graph: [{ from: 0, to: 1, at0: 0, at1: 1, ease: C.outQuint }], run(st) {
  // Figma 13745:28009 → 13745:28023. Rings are drawn as true offsets of the hexagon (equal gap all the way round), evenly spaced,
  // rather than Figma's scaled copies, which aren't truly concentric.
  const HEXD = 'M0 30.1056C0 25.8223 2.72795 22.0146 6.78369 20.637L65.9737 0.531349C68.0122 -0.161097 70.2197 -0.177161 72.2681 0.485542L134.756 20.7019C138.882 22.0369 141.678 25.8794 141.678 30.2163V120.185C141.678 124.495 138.916 128.321 134.824 129.677L73.9854 149.845C71.9424 150.522 69.7354 150.522 67.6923 149.845L6.85344 129.677C2.76198 128.321 0 124.495 0 120.185L0 30.1056Z', HX = 184.66, HY = 93.54, HW = 141.678, HH = 150.353;
  const v = frame(st, '#ffffff');
  const id = 'spk' + (++cursorN);
  const pivot = k => `translate(${255.5 * (1 - k)}px, ${168.72 * (1 - k)}px) scale(${k})`;   // about the hexagon's centre
  const hx = node(v, 'g'); hx.style.transform = pivot(1);
  const outline = img(hx, '../assets/motion/principles/spark-hex-outline.svg', HX, HY, HW, HH, 'multiply');
  const plusDarker = CSS.supports('mix-blend-mode', 'plus-darker');
  const solid = node(hx, 'g'); solid.style.opacity = 0;
  if (plusDarker) img(solid, '../assets/motion/principles/spark-hex-end.svg', HX, HY, HW, HH, 'plus-darker');
  else { img(solid, '../assets/motion/principles/spark-hex-end-noplus.svg', HX, HY, HW, HH, 'multiply');
         img(solid, '../assets/motion/principles/spark-hex-end-noplus.svg', HX, HY, HW, HH, 'multiply').style.opacity = .5; }
  img(v, '../assets/motion/principles/spark-aura.png', 0, 0, 511, 340);   // the wash sits above the shape, as in Figma
  // Rings: offset the hexagon's sharp outline (its six straight edges, from Figma's path) outward by g, so every edge stays parallel
  // and every gap is equal all the way round, then round each corner with the same small radius. Figma: 3px #111 at 30%, colour burn.
  const EDGES = [[0, 120.185, 0, 30.106], [6.784, 20.637, 65.974, .531], [72.268, .486, 134.756, 20.702],
                 [141.678, 30.216, 141.678, 120.185], [134.824, 129.677, 73.985, 149.845], [67.692, 149.845, 6.853, 129.677]]
    .map(([x1, y1, x2, y2]) => [x1 + HX, y1 + HY, x2 + HX, y2 + HY]);
  const cx0 = 255.5, cy0 = 168.72;
  const offsetPath = (g, r = 7) => {
    // move each edge outward (away from the centre) by g
    const lines = EDGES.map(([x1, y1, x2, y2]) => {
      let nx = y2 - y1, ny = -(x2 - x1); const L = Math.hypot(nx, ny); nx /= L; ny /= L;
      if ((x1 - cx0) * nx + (y1 - cy0) * ny < 0) { nx = -nx; ny = -ny; }
      return [x1 + nx * g, y1 + ny * g, x2 + nx * g, y2 + ny * g];
    });
    const meet = (A, B) => { const [x1, y1, x2, y2] = A, [x3, y3, x4, y4] = B; const den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
      const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den; return [x1 + t * (x2 - x1), y1 + t * (y2 - y1)]; };
    const V = lines.map((l, i) => meet(lines[(i + lines.length - 1) % lines.length], l));   // corner between previous edge and this one
    let d = '';
    V.forEach((v, i) => {
      const P = V[(i + V.length - 1) % V.length], N = V[(i + 1) % V.length];
      const toward = (q, k) => { const dx = q[0] - v[0], dy = q[1] - v[1], L = Math.hypot(dx, dy); return [v[0] + dx / L * k, v[1] + dy / L * k]; };
      const a = toward(P, r * 1.4), b = toward(N, r * 1.4);
      d += (i ? 'L' : 'M') + a[0].toFixed(2) + ' ' + a[1].toFixed(2) + 'Q' + v[0].toFixed(2) + ' ' + v[1].toFixed(2) + ' ' + b[0].toFixed(2) + ' ' + b[1].toFixed(2);
    });
    return d + 'Z';
  };
  const G = [16, 44, 72, 100, 128, 156];   // evenly spaced, spanning the same overall size as Figma's rings
  const rings = node(v, 'g');
  const R = G.map(g => {
    const band = node(rings, 'path', { fill: 'none', stroke: '#111', 'stroke-opacity': .3, 'stroke-width': 3, 'stroke-linejoin': 'round' });
    band.style.mixBlendMode = 'color-burn'; band.style.opacity = 0;
    return { g, band, cur: 0 };
  });
  const setRing = (r, g) => { r.cur = g; r.band.setAttribute('d', offsetPath(Math.max(1.5, g))); };
  R.forEach(r => setRing(r, 0));
  let raf = 0;
  const IN = 12;   // each ring travels only the last 12px into place: small travel, same distance for every ring
  const ripple = (dir) => new Promise(res => {   // dir 1: a wave outward, ring by ring · dir 0: a quiet inward fade
    cancelAnimationFrame(raf);
    if (reduce) {   // reduced motion: no travel, the rings simply fade in place
      R.forEach(r => { setRing(r, r.g); to(r.band, { opacity: String(dir) }, 200); });
      return setTimeout(res, 200);
    }
    const t0 = performance.now(), from = R.map(r => [r.cur || r.g - IN, +r.band.style.opacity]);
    const dur = dir ? 420 : 180, step = dir ? 55 : 0;
    const tick = now => {
      let done = true;
      R.forEach((r, i) => {
        const x = Math.max(0, Math.min(1, (now - t0 - i * step) / dur)); if (x < 1) done = false;
        if (dir) {
          const start = from[i][1] > 0 ? from[i][0] : r.g - IN;   // fresh rings start just inside their place
          setRing(r, start + (r.g - start) * bez(C.outQuint, x));
          r.band.style.opacity = from[i][1] + (1 - from[i][1]) * bez(C.outQuad, x);
        } else {
          setRing(r, from[i][0] - 6 * bez(C.inCubic, x));        // drift slightly inward as it fades
          r.band.style.opacity = from[i][1] * (1 - bez(C.inCubic, x));
        }
      });
      if (!done) raf = requestAnimationFrame(tick); else { if (!dir) R.forEach(r => { r.cur = 0; }); res(); }
    };
    raf = requestAnimationFrame(tick);
  });
  hoverScene(st, {
    enter: async ok => {
      to(solid, { opacity: '1' }, 200, cb(C.outQuad)); to(outline, { opacity: '0' }, 200, cb(C.outQuad));
      toK(hx, 'transform', [{ v: pivot(1.06), at: .4, ease: C.outQuint }, { v: pivot(1), at: 1, ease: C.inOutCubic }], 380);   // swell and settle as the wave leaves
      await wait2(90, ok);   // the wave leaves the shape just after it starts to swell
      if (ok()) await ripple(1);
    },
    leave: async ok => {
      ripple(0);
      toK(hx, 'transform', [{ v: pivot(1), at: 1, ease: C.outQuint }], 180);
      to(solid, { opacity: '0' }, 200, cb(C.inOutCubic)); await to(outline, { opacity: '1' }, 200, cb(C.inOutCubic));
    }
  });
}});


document.querySelectorAll('.mo-tile[data-principle]').forEach(t => {
  const list = S[t.dataset.principle]; if (!list || !list.length) return;
  list[list.length - 1].run(t);
});
})();
