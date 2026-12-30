/* Homepage on wide screens: one brand section at a time. The section's name sits at the top centre, the 3D blimp floats in the middle, and behind it
   the section's opening visual wraps round you on a curved wall. Scroll, swipe, the arrow keys or the dots turn the wall; clicking the screen opens the section.
   Phones keep the earlier homepage (home.js). Markup: the template in overview.html. Styles: home-blimp.css. Files: assets/overview/blimp/. 3D: three.js, in assets/shared/vendor/three/.
   ?slow=4 on the address plays the changes four times slower, for checking. */
const $ = id => document.getElementById(id);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp01 = v => Math.min(1, Math.max(0, v));
const SITE = '..';      // the site's own files, seen from /v2/

// The Typography film, recoloured from its dark purple to warm grey letters on a lighter grey band, so the purple blimp
// reads in front of it, and re-exported at twice its size with crisp edges.
const TYPE_FILM = '/assets/overview/blimp/type-film.mp4';
// The Photography picture from the brand site's own layers. BACK is the whole picture; FRONT is only the
// mountains, hikers and rocks, cut out, so the blimp can pass behind them.
const PHOTO6_BACK = '../assets/overview/blimp/photo-back.jpg', PHOTO6_FRONT = '../assets/overview/blimp/photo-front.webp';
// The sections, in the site's order. Each shows the opening visual of its own page. To change one, edit its line.
const SECTIONS = [
  { name: 'Logo', light: ['#6f8f8a', '#b98fc0'],        href: '/v2/logo-fluid.html',  video: '/assets/logo/logo-hero.mp4',                 bg: ['#6f8f8a', '#b98fc0'], },
  { name: 'Colour', light: ['#f2784f', '#e6d24a'],      href: '/v2/color.html',       video: '/assets/color/color-hero.mp4',               bg: ['#f04bd0', '#ffd9f4'], },
  { name: 'Typography', light: ['#e6e3dc', '#f1efe9'],  href: '/v2/typography.html',  video: TYPE_FILM, full: true,                              bg: ['#f4f3ef', '#e9e7e1'], },
  { name: 'Layout', light: ['#8ed6ad', '#bdead0'],      href: '/v2/layout.html',      flat: '#a5a4a1',             bg: ['#8ed6ad', '#8ed6ad'], },
  { name: 'Iconography', light: ['#dcc0fb', '#c8ed46'], href: '/v2/iconography.html', flat: '#f0efea',                     bg: ['#f0efea', '#f0efea'], },
  { name: 'Photography', light: ['#8fb4d6', '#c9a7b4'], v6Image: PHOTO6_BACK, deepLight: ['#f3a987', '#d9b7a6'], href: '/v2/photography.html', image: '/assets/photography/hero/hero-1.jpg',        bg: ['#8fb4d6', '#c9a7b4'], },
  { name: 'Motion', light: ['#8f4ad0', '#b98ae6'],      href: '/v2/motion.html',      video: '/assets/logo/logo-animation.mp4',            bg: ['#8f4ad0', '#b98ae6'], },
];

// Brand Story: a wall of framed experiences, dark towards the sides, with one light on it. The frame in the middle is empty. The blimp flies on from
// Photography, still purple; where the light falls on it, it is only a shadow on the wall, and it plays in and around the empty frame with the cursor or hand.
// dark and lit are the same wall, without and with the light; mask is where the light is.
const STORY = { w: 2800, h: 1107, px: 2600, seconds: 2.6, starts: 0.62, far: 6,
  path: [[0, 0.500, 0.41, 0.50], [0.5, 0.498, 0.418, 0.43], [1, 0.497, 0.420, 0.425]], soft: 0.0020,        // soft: how far the shadow is out of focus, as a share of the window's width
  follow: [0.058, 0.060], swing: 0.34, sway: 22, dust: 26,        // how far the shadow follows across and down, how far it turns; how far the light slides; motes in the beam
  dark: '../assets/overview/blimp/story-dark.jpg', lit: '../assets/overview/blimp/story-lit.jpg', beam: '../assets/overview/blimp/story-beam.webp', mask: '../assets/overview/blimp/story-mask.webp' };
const story = { c: null, at: -1, since: -1e9, k: 1, big: 1, seen: 0, open: 1, turned: 0, x: 0, y: 0, size: 0, dx: 0, dy: 0 };
SECTIONS.splice(6, 0, { name: 'Brand Story', label: 'Brand story', light: ['#c98a1c', '#c98a1c'], deepLight: ['#d99a2c', '#d99a2c'], href: '/v2/brand-story.html', v6Image: STORY.dark, bg: ['#a8720f', '#a8720f'] });
function storyPath(k) {                                      // a smooth line through the points of the path
  const L = STORY.path, n = L.length; let i = 0; while (i < n - 2 && L[i + 1][0] < k) i++;
  const a = L[i], b = L[i + 1], z = L[Math.max(0, i - 1)], c = L[Math.min(n - 1, i + 2)], h = b[0] - a[0], u = clamp01((k - a[0]) / h), u2 = u * u, u3 = u2 * u;
  const at = j => { const ma = i === 0 ? 0 : (b[j] - z[j]) / (b[0] - z[0]) * h, mb = i === n - 2 ? 0 : (c[j] - a[j]) / (c[0] - a[0]) * h; return (2 * u3 - 3 * u2 + 1) * a[j] + (u3 - 2 * u2 + u) * ma + (3 * u2 - 2 * u3) * b[j] + (u3 - u2) * mb; };
  return { p: at(1), v: at(2), gk: at(3) };
}
function storySheet() {
  const S = story, w = STORY.px, h = Math.round(w * STORY.h / STORY.w), now = performance.now(), T = now / 1000;
  if (!S.c) {
    S.c = document.createElement('canvas'); S.c.width = S.c.naturalWidth = w; S.c.height = S.c.naturalHeight = h; S.c.complete = true;
    S.l = document.createElement('canvas'); S.l.width = w; S.l.height = h;
    ['dark', 'lit', 'beam', 'mask'].forEach(k => { const im = S[k] = new Image(); im.onload = () => { S.at = -1; dirty = true; }; im.src = STORY[k]; });
    S.motes = Array.from({ length: STORY.dust }, () => ({ a: Math.random(), b: Math.random() * 2 - 1, r: 0.8 + Math.random() * 1.7, v: 0.004 + Math.random() * 0.008, p: Math.random() * 6.3 }));
  }
  if (S.at === wallTick) return S.c; S.at = wallTick;
  const g = S.c.getContext('2d'), l = S.l.getContext('2d'), ok = im => im.complete && im.naturalWidth;
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#a8720f'; g.fillRect(0, 0, w, h); if (ok(S.dark)) g.drawImage(S.dark, 0, 0, w, h);
  // the light: it breathes a little and slides over the frames as you look around; only the light moves, never the wall
  S.big = 1 + 0.006 * Math.sin(T * 0.5); S.dx = (lookX * STORY.sway + 6 * Math.sin(T * 0.21)) * w / 2240; S.dy = (lookY * STORY.sway * 0.4 + 3 * Math.sin(T * 0.27 + 1)) * w / 2240;
  const x = w / 2 * (1 - S.big) + S.dx, y = h / 2 * (1 - S.big) + S.dy, glow = 0.97 + 0.03 * Math.sin(T * 0.7), k = w / 2800;
  if (ok(S.lit) && ok(S.mask)) {
    l.globalCompositeOperation = 'copy'; l.drawImage(S.mask, x, y, w * S.big, h * S.big); l.globalCompositeOperation = 'source-in'; l.drawImage(S.lit, 0, 0, w, h);
    g.globalAlpha = glow; g.drawImage(S.l, 0, 0);
  }
  if (ok(S.beam)) { g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.8 * glow; g.drawImage(S.beam, S.dx * 0.6, S.dy * 0.6, w, h); }
  g.globalCompositeOperation = 'screen'; g.fillStyle = '#ffdca0';
  S.motes.forEach(m => { m.a = (m.a + m.v * 0.016) % 1; const q = m.a, cx = (560 + 780 * q) * k, cy = (-100 + 620 * q) * k, wide = (130 + 330 * q) * k, bx = cx + 0.70 * m.b * wide + 8 * Math.sin(T * 0.4 + m.p) + S.dx * 0.6, by = cy - 0.70 * m.b * wide + 6 * Math.cos(T * 0.33 + m.p) + S.dy * 0.6;
    g.globalAlpha = 0.7 * Math.sin(Math.PI * q) * (0.6 + 0.4 * Math.sin(T * 0.9 + m.p * 3)); g.beginPath(); g.arc(bx, by, m.r, 0, 6.3); g.fill(); });
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  return S.c;
}

const ROOM = {
  strips: 72,              // how many upright strips make up the curved wall (more = smoother curve)
  arc: 84,                 // degrees of the cylinder the picture covers
  radius: 1.12,            // the cylinder's radius, in window widths (smaller = more tightly curved)
  eyeBack: 0.10,           // how far back from the cylinder's centre you stand, as a share of the radius (more = stronger wrap)
  height: 0.61,            // how much of the window's height the wall takes at its centre
  centreY: 0.59,
  softTop: 0.13, softBottom: 0.15,   // how far the soft white ovals reach into the band at its middle, as a share of its height (the Figma frame uses 0.18 and 0.20)           // where the middle of the wall sits, down the window
  lookAround: 3,           // degrees the wall turns as the cursor crosses the window (kept within what the spare strips below can cover)
  over: 0.56, margin: 3,   // the wall reaches this far past the window (0.5 = exactly to its edges), and this many strips at each end are spare
  turnSeconds: 1.35,       // how long the wall takes to turn to the next section
};
// The wall, set up for depth. Only the values that differ from ROOM are listed.
const DEPTH = {
  room: { arc: 112, height: 0.52, lookAround: 4, over: 0.58, maxPx: 1400, plain: true },   // lookAround is kept small and the ends pushed a little past the window, so an end of the wall never swings into view   // wraps further round; at the sides it stands about two-thirds taller than in the middle
  mirror: 0,               // floor reflection, as a share of the wall's height (0 = off; it showed seams between the strips and slowed the turn)
  wallLight: 2.3,          // how strongly the wall's colours light the blimp's two sides
  ownLight: 0.5,           // how much of the blimp's own pink studio light is kept
  tint: 0.22,              // how far the general light takes on the wall's colour
  shadow: 0.2,             // darkness of the blimp's shadow on the wall
  shadowOffset: [-0.022, 0.05],   // where that shadow falls, in window widths and heights (left and below: the light is upper right)
  shadowSize: 1.08,
};
Object.assign(ROOM, DEPTH.room);
const BLIMP = {
  size: 0.30, heightShare: 0.50, minPx: 180, maxPx: 760,   // width as a share of the window's width, capped by its height
  y: 0.0,                 // how far above the middle of the window it floats, as a share of the height
  swayYaw: 0.42, swayPitch: 0.09, float: 0.09,
  cursorYaw: 0.5, cursorPitch: 0.16,                       // how far it turns toward the cursor, in radians
  curveSteps: 96, bevelSteps: 8, creaseDegrees: 38, joinGap: 6,
};

// ------------------------------------------------------------------ the curved wall
// The first screen (Logo) and the last (Motion) play the logo's own film, so the 3D blimp stays away on both.
const bare = i => i === 0 || i === SECTIONS.length - 1;
const wall = $('wall'), screenEl = $('screen'), canvas = $('gl');
const strips = Array.from({ length: ROOM.strips }, () => { const u = document.createElement('canvas'); u.className = 'under'; wall.appendChild(u); return { u, ug: u.getContext('2d') }; });
strips.forEach(s => { s.c = document.createElement('canvas'); wall.appendChild(s.c); s.g = s.c.getContext('2d'); });
strips.forEach(s => { s.r = document.createElement('canvas'); s.r.className = 'refl'; wall.appendChild(s.r); s.rg = s.r.getContext('2d'); });   // the floor reflection (option 5)
let R = 1000, stripW = 20, wallH = 500, persp = 800;
function fitRoom() {
  const W = innerWidth, H = innerHeight, A = ROOM.arc * Math.PI / 180, step = A / ROOM.strips;
  R = W * ROOM.radius;
  const back = R * ROOM.eyeBack;
  // Perspective chosen so the ends of the arc land just beyond the window's edges.
  const half = A / 2, endX = R * Math.sin(half), endZ = R * Math.cos(half) + back;
  persp = (W * (ROOM.over || 0.515)) * endZ / endX;
  wallH = H * ROOM.height * (R + back) / persp;
  stripW = 2 * R * Math.tan(step / 2);                      // exactly than needed, so no hairlines show between strips
  const px = Math.min(2, devicePixelRatio || 1) * (ROOM.res || 1);   // full sharpness on high-density screens
  $('room').style.perspective = persp + 'px'; $('room').style.perspectiveOrigin = '50% ' + (ROOM.centreY * 100) + '%';
  screenEl.style.setProperty('--wallY', (ROOM.centreY * 100) + '%');
  // Where the two blurred joins sit: from a little beyond each edge of the band to where the picture becomes solid.
  const top = ROOM.centreY - ROOM.height / 2, bot = ROOM.centreY + ROOM.height / 2, pc = v => (v * 100).toFixed(2) + '%';
  screenEl.style.setProperty('--bandTop', pc(top)); screenEl.style.setProperty('--bandBot', pc(bot));
  screenEl.style.setProperty('--ovalTop', pc(top + ROOM.height * ROOM.softTop)); screenEl.style.setProperty('--ovalBot', pc(bot - ROOM.height * ROOM.softBottom));
  strips.forEach((s, i) => {
    const a = half - step * (i + 0.5);                      // CSS turns positive angles to the left, so the first strip gets the largest one
    s.c.width = Math.max(2, Math.round(stripW * px)); s.c.height = Math.max(2, Math.round(Math.min(ROOM.maxPx || 2400, wallH * px)));
    const lap = 0;
    s.c.style.width = (stripW + lap) + 'px'; s.c.style.height = wallH + 'px'; s.c.style.left = (-stripW / 2 - lap / 2) + 'px'; s.c.style.top = (-wallH / 2) + 'px';
    s.c.style.transform = `rotateY(${(a * 180 / Math.PI).toFixed(3)}deg) translateZ(${(-R).toFixed(1)}px)`;
    s.u.width = s.c.width; s.u.height = s.c.height; s.u.style.width = (stripW + 3) + 'px'; s.u.style.height = wallH + 'px'; s.u.style.left = (-stripW / 2 - 1.5) + 'px'; s.u.style.top = s.c.style.top;
    s.u.style.transform = `rotateY(${(a * 180 / Math.PI).toFixed(3)}deg) translateZ(${(-R - 1).toFixed(1)}px)`;
    // The reflection: the same strip, upside down, hanging from the wall's bottom edge.
    const rh = wallH * DEPTH.mirror;
    s.r.width = DEPTH.mirror > 0 ? Math.max(2, s.c.width >> 1) : 1; s.r.height = Math.max(1, Math.round(s.c.height * DEPTH.mirror / 2));
    s.r.style.width = (stripW + 0.6) + 'px'; s.r.style.height = rh + 'px'; s.r.style.left = (-stripW / 2 - 0.3) + 'px'; s.r.style.top = (wallH / 2) + 'px';
    s.r.style.transform = `rotateY(${(a * 180 / Math.PI).toFixed(3)}deg) translateZ(${(-R).toFixed(1)}px)`;
    s.fade = s.rg.createLinearGradient(0, 0, 0, s.r.height); s.fade.addColorStop(0, 'rgba(0,0,0,.36)'); s.fade.addColorStop(0.3, 'rgba(0,0,0,.11)'); s.fade.addColorStop(0.62, 'rgba(0,0,0,0)'); s.fade.addColorStop(1, 'rgba(0,0,0,0)');
  });
  dirty = true;
}
// Each section's picture: its opening video (playing only while it is the current section) or its opening photo.
const media = SECTIONS.map(() => null);
function mediaFor(i) {
  const S = SECTIONS[i]; let el;
  if (S.v6Image) {
    if (!S.v6El) { S.v6El = new Image(); S.v6El.onload = () => { dirty = true; }; S.v6El.src = S.v6Image; }
    return S.v6El;
  }
  if (media[i]) return media[i];
  if (S.flat) el = { tagName: 'FLAT', colour: S.flat };       // a plain coloured band, or the soft Typography wash; no picture
  else if (S.video) { el = document.createElement('video'); el.muted = true; el.loop = true; el.playsInline = true; el.preload = 'auto'; if (S.name === 'Logo') el.crossOrigin = 'anonymous'; el.src = /^(data:|https?:)/.test(S.video) ? S.video : SITE + S.video; }
  else { el = new Image(); el.src = SITE + S.image; }
  return media[i] = el;
}
const ready = el => el && (el.tagName === 'FLAT' ? true : el.tagName === 'VIDEO' ? el.readyState >= 2 && el.videoWidth : el.complete && el.naturalWidth);
// Draw the slice of section i that belongs at position u (0 = left end of the wall, 1 = right end) onto one strip.
const FILM9 = { land: 0.88, waiting: false, shown: 0, mark: [0.4602, 0.4676, 0.1422], c: null, t: null, at: -1 };   // where the Motion film waits for the blimp to land on its own
// The film's blimp swings round, flies off into the distance, comes back out and turns to face you. Left in the middle of that,
// ours must not snap to the flat logo: it carries on with the film's own frames, cut out of their background, until it faces us.
// FLY9: the stretch of film used, in seconds: from the moment it turns away, over the empty moment, to when it faces us again.
const FLY9 = { from: 3.9, gone: 4.54, back: 5.03, loop: 5.19, face: 0.71, step: 0.03, w: 400, h: 240, speed: 1.6, most: 0.44 };   // speed: how much faster than the film; most: the largest share of the change it may take
const fly9 = { list: [], ready: false, cv: null, shown: null };
const flyLong = (FLY9.gone - FLY9.from) + (FLY9.loop - FLY9.back) + FLY9.face;
const flyIn = s => s >= FLY9.from - 0.045 && s <= FLY9.gone ? Math.max(0, s - FLY9.from) : s > FLY9.gone && s < FLY9.back ? FLY9.gone - FLY9.from : s >= FLY9.back ? Math.min(s, FLY9.loop) - FLY9.back + FLY9.gone - FLY9.from : s < FLY9.face ? s + flyLong - FLY9.face : -1;   // where in that stretch a moment of the film is; -1 if its blimp is facing us
const flyOut = u => { const a = FLY9.gone - FLY9.from, b = a + FLY9.loop - FLY9.back; return u < a ? FLY9.from + u : u < b ? FLY9.back + u - a : Math.min(FLY9.face, u - b); };
function turnFrames(v) {
  const F = FLY9, L = fly9, W = v.videoWidth, H = v.videoHeight, k = W / 1920, w = Math.round(F.w * k), h = Math.round(F.h * k), empty = FILM9.empty.getContext('2d', { willReadFrequently: true }), done = () => { v.removeAttribute('src'); v.load(); };
  const next = n => { if (turn < 1) return void setTimeout(() => next(n), 150);                       // never while the wall is turning
    const u = n * F.step; if (u > flyLong) { L.ready = true; return done(); }
    const t = Math.min(flyOut(u) + 0.004, v.duration - 0.01); v.onseeked = () => {
      try {
        const mx = FILM9.where(t)[0], x = Math.max(0, Math.round(mx * W - w / 2)), y = Math.round(0.4676 * H - h / 2), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(v, x, y, w, h, 0, 0, w, h);
        const I = g.getImageData(0, 0, w, h), d = I.data, b = empty.getImageData(x, y, w, h).data;
        for (let i = 0; i < d.length; i += 4) { const a = ((d[i + 1] - b[i + 1]) / (255 - b[i + 1]) - 0.08) / 0.86; d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = a <= 0 ? 0 : a >= 1 ? 255 : a * 255; }
        g.putImageData(I, 0, 0); L.list[n] = { c, x: (x + w / 2) / W };
      } catch (_) { return done(); }                                                                        // pixels cannot be read: the flat logo does it all, as before
      setTimeout(() => next(n + 1), 20); };
    v.currentTime = t; };
  next(0);
}
function flyShow(f, x, y, w, edge) {                               // put one of those frames on the screen, w pixels wide, in front of the wall
  let c = fly9.cv; if (!f) { if (c && c.style.opacity !== '0') c.style.opacity = '0'; return; }
  if (!c) { c = fly9.cv = document.createElement('canvas'); c.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;transform-origin:0 0;will-change:transform'; $('gl').before(c); }
  if (fly9.shown !== f) { fly9.shown = f; if (c.width !== f.c.width) { c.width = f.c.width; c.height = f.c.height; } const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); g.drawImage(f.c, 0, 0); }
  c.style.opacity = '1'; const k = w / f.c.width, off = Math.max(0, (edge - (x - w / 2)) / k); c.style.clipPath = off > 0 ? `inset(0 0 0 ${off.toFixed(1)}px)` : 'none';
   c.style.transform = `translate(${(x - w / 2).toFixed(2)}px, ${(y - f.c.height * k / 2).toFixed(2)}px) scale(${k.toFixed(5)})`;
}
function motionReady(el) { const P = FILM9;                 // the film's empty moment, fetched well before it is needed
  if (!el.seen9 && el.requestVideoFrameCallback) { el.seen9 = true; P.film = el; const seen = (_, m) => { P.shownAt = m.mediaTime; if (current === SECTIONS.length - 1 && m.mediaTime > 1.5 && m.mediaTime < 3.95) { const q = P.word || (P.word = document.createElement('canvas')); if (q.width !== 1920) { q.width = 1920; q.height = 300; } q.getContext('2d').drawImage(el, 0, el.videoHeight * 355 / 1080, el.videoWidth, el.videoHeight * 300 / 1080, 0, 0, 1920, 300); P.wordAt = m.mediaTime; } el.requestVideoFrameCallback(seen); }; el.requestVideoFrameCallback(seen); }   // the time of the frame really on screen
  if (!P.v) { const v = P.v = document.createElement('video'); v.crossOrigin = 'anonymous'; v.muted = true; v.playsInline = true; v.preload = 'auto'; v.onloadeddata = () => { v.currentTime = 4.82; }; v.onseeked = () => { v.onseeked = null; const q = document.createElement('canvas'); q.width = v.videoWidth; q.height = v.videoHeight; q.getContext('2d', { willReadFrequently: true }).drawImage(v, 0, 0); P.empty = q; P.at = -1; dirty = true;
      v.onseeked = () => { const h = document.createElement('canvas'); h.width = h.naturalWidth = v.videoWidth; h.height = h.naturalHeight = v.videoHeight; h.complete = true; h.getContext('2d').drawImage(v, 0, 0); P.hold = h; turnFrames(v); }; v.currentTime = P.land + 0.004; }; v.src = el.currentSrc || el.src; }
}
const filmHeld = el => el.readyState >= 2 && !el.seeking && Math.abs(el.currentTime - FILM9.land) <= 0.03;      // the film really is at its waiting moment
function leaveMotion(el) { const P = FILM9;                 // once, as you leave: stop the film and note the very frame that is on screen
  if (P.leftOn === turnStart || !el || el.tagName !== 'VIDEO') return; P.leftOn = turnStart; el.pause(); const a = P.shownAt; P.left = a !== undefined && Math.abs(a - el.currentTime) < 0.3 ? a : el.currentTime; if (P.where) { const m = P.where(P.left); P.mark = [m[0], 0.4676, m[1]]; }
}
function motionWithoutMark(el) {                             // the Motion film with its blimp gone: that spot is taken from the film's own empty moment
  const P = FILM9;
  motionReady(el);
  if (!P.empty) return el; const w = 1920, h = 1080;
  if (!P.c) { P.c = document.createElement('canvas'); P.t = document.createElement('canvas'); P.c.complete = true; }
  if (P.at === wallTick) return P.c; P.at = wallTick; if (P.c.width !== w || P.c.height !== h) { P.c.width = w; P.c.height = h; } P.c.naturalWidth = w; P.c.naturalHeight = h;
  const g = P.c.getContext('2d');
  if (current === SECTIONS.length - 1) { g.drawImage(P.empty, 0, 0, w, h); return P.c; }                     // arriving, there is nothing in the film yet but the blimp
  // leaving: the film's empty background from the first instant, so nothing of its blimp can stay behind; the word, if it is there, fades quickly
  leaveMotion(el); g.drawImage(P.empty, 0, 0, w, h); const word = 1 - clamp01((turn - 0.02) / 0.18), x = Math.round((P.mark[0] + P.mark[2] / 2 + 0.008) * w);
  if (word > 0 && P.word && flyIn(P.left) < 0 && (Math.abs(P.left - P.wordAt) < 0.01 || (P.left > 2.1 && P.left < 3.3 && P.wordAt > 2.1 && P.wordAt < 3.3))) { g.globalAlpha = word; g.drawImage(P.word, x, 0, w - x, 300, x, 355, w - x, 300); g.globalAlpha = 1; }
  return P.c;
}
let wallTick = 0; const logoPatch = { c: null, t: null, at: -1, mark: [0.348, 0.5, 0.066, 0.1] };
function logoWithoutMark(el) {                              // the frame is taken as the wall starts to turn and is clean before it is ever shown
  const P = logoPatch, w = 2000; if (P.turn === turnStart && P.c) return P.c; if (!ready(el)) return P.c || el;
  const h = Math.round(2000 * el.videoHeight / el.videoWidth), key = el.currentTime.toFixed(2), c = P.c || (P.c = document.createElement('canvas')); P.turn = turnStart;
  if (P.key === key) return c; P.key = key; const t0 = performance.now();
  c.complete = true; c.width = w; c.height = h; c.naturalWidth = w; c.naturalHeight = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(el, 0, 0, w, h);
  const cx = 0.34667 * w, cy = 0.5005 * h, mw = 0.0925 * w, mh = 139 / 972 * h;
  try { retouch(g, w, h, cx, cy, mw, mh); } catch (_) {     // if the pixels cannot be read, the same shape is filled with the photo from just above it
    const p = new Path2D(); p.addPath(new Path2D($('blimp-path').getAttribute('d')), new DOMMatrix([mw * 1.05 / 7600, 0, 0, mh * 1.07 / 4559, cx - mw * 0.525, cy - mh * 0.535])); g.save(); g.clip(p); g.drawImage(el, 0, mh * 1.15, w, h); g.restore(); }
  P.took = Math.round(performance.now() - t0); return c;
}
function retouch(g, w, h, cx, cy, mw, mh) {
  const pad = 12, X = Math.round(cx - mw / 2 - pad), Y = Math.round(cy - mh / 2 - pad), W = Math.round(mw + pad * 2), H = Math.round(mh + pad * 2);
  // the shape to fill: the film's blimp, a few pixels fatter so that its soft edge goes too
  const m = document.createElement('canvas'); m.width = W; m.height = H; const q = m.getContext('2d', { willReadFrequently: true }); q.translate(cx - mw / 2 - X, cy - mh / 2 - Y); q.scale(mw / 7600, mh / 4559);
  const shape = new Path2D($('blimp-path').getAttribute('d')); q.fill(shape); q.lineWidth = 9 * 7600 / mw; q.lineJoin = 'round'; q.stroke(shape);
  const md = q.getImageData(0, 0, W, H).data, hole = new Uint8Array(W * H); for (let k = 0; k < W * H; k++) hole[k] = md[k * 4 + 3] > 20 ? 1 : 0;
  const ax = Math.max(0, Math.round(X - mw * 1.3)), ay = Math.max(0, Math.round(Y - mh * 1.7)), bx = Math.min(w, X + W + Math.round(mw * 0.9)), by = Math.min(h, Math.round(Y + H + mh * 1.7)), sw = bx - ax, sh = by - ay;
  const I = g.getImageData(ax, ay, sw, sh), d = I.data, ox = X - ax, oy = Y - ay, wordX = Math.round(cx + mw * 0.6 - ax), wordA = Math.round(cy - mh * 0.62 - ay), wordB = Math.round(cy + mh * 0.62 - ay), T = 34;
  const bad = new Uint8Array(sw * sh); for (let y = Math.max(0, wordA); y < Math.min(sh, wordB); y++) for (let x = wordX; x < sw; x++) bad[y * sw + x] = 1;
  const tileOf = (x, y) => ((y / T) | 0) * 50 + ((x / T) | 0), tiles = new Map(), px = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (hole[y * W + x]) { bad[(y + oy) * sw + x + ox] = 1; px.push(x, y); const id = tileOf(x, y); if (!tiles.has(id)) tiles.set(id, []); tiles.get(id).push(x, y); }
  const ring = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!hole[y * W + x]) { let near = false; for (let a = -6; a <= 6 && !near; a += 3) for (let b = -6; b <= 6; b += 3) { const u = x + b, v = y + a; if (u >= 0 && v >= 0 && u < W && v < H && hole[v * W + u]) { near = true; break; } } if (near) ring.push(x, y); }
  const out = new Float32Array(W * H * 3), val = new Float32Array(W * H * 3), done = new Uint8Array(W * H), RY = Math.round(mh * 1.5), RL = Math.round(mw * 1.25), RR = Math.round(mw * 0.85);
  // a tile at a time, each from the shift whose surroundings agree best with the tile's own
  tiles.forEach((mine, id) => {
    const tx = (id % 50) * T, ty = ((id / 50) | 0) * T, all = []; for (let k = 0; k < ring.length; k += 2) if (ring[k] >= tx - 14 && ring[k] < tx + T + 14 && ring[k + 1] >= ty - 14 && ring[k + 1] < ty + T + 14) all.push((ring[k + 1] + oy) * sw + ring[k] + ox);
    const step = Math.max(1, Math.floor(all.length / 40)), edge = all.filter((_, k) => k % step === 0), probe = []; for (let k = 0; k < mine.length; k += 2 * Math.max(1, Math.floor(mine.length / 60))) probe.push((mine[k + 1] + oy) * sw + mine[k] + ox);
    let best = 1e18, bo = 0, bdx = 0, bdy = 0; const y0 = ty + oy, x0 = tx + ox;
    const attempt = (dx, dy) => {
      if ((Math.abs(dx) < 12 && Math.abs(dy) < 12) || y0 + dy < 16 || y0 + T + dy > sh - 16 || x0 + dx < 16 || x0 + T + dx > sw - 16) return; const o = dy * sw + dx; for (let k = 0; k < probe.length; k++) if (bad[probe[k] + o]) return;
      let c = (Math.abs(dx) + Math.abs(dy)) * edge.length * 0.2; for (let k = 0; k < edge.length; k++) { const n = edge[k], z = n + o; if (bad[z]) c += 6000; else { const a = n * 4, b = z * 4, u = d[a] - d[b], v = d[a + 1] - d[b + 1], f = d[a + 2] - d[b + 2]; c += u * u + v * v + f * f; } if (c >= best) return; }
      best = c; bo = o; bdx = dx; bdy = dy;
    };
    for (let dy = -RY; dy <= RY; dy += 7) for (let dx = -RL; dx <= RR; dx += 7) attempt(dx, dy);
    if (best < 1e18) { const fx = bdx, fy = bdy; for (let a = -4; a <= 4; a += 2) for (let b = -4; b <= 4; b += 2) attempt(fx + b, fy + a); }
    for (let k = 0; k < mine.length; k += 2) { const n = mine[k + 1] * W + mine[k], z = (mine[k + 1] + oy) * sw + mine[k] + ox + bo; if (best < 1e18 && !bad[z]) { out[n * 3] = d[z * 4]; out[n * 3 + 1] = d[z * 4 + 1]; out[n * 3 + 2] = d[z * 4 + 2]; done[n] = 1; } }
  });
  // then blended in: the texture keeps its own detail, and its brightness runs on from the photo all round
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const n = y * W + x, b = ((y + oy) * sw + x + ox) * 4; for (let c = 0; c < 3; c++) val[n * 3 + c] = hole[n] && done[n] ? out[n * 3 + c] : hole[n] ? 128 : d[b + c]; }
  const N = px.length / 2, idx = new Int32Array(N), G = new Float32Array(N * 3);
  for (let k = 0; k < N; k++) { const x = px[k * 2], y = px[k * 2 + 1], n = y * W + x, t = tileOf(x, y); idx[k] = n; if (!done[n]) continue; [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].forEach(([u, v]) => { const z = v * W + u; if (hole[z] && done[z] && tileOf(u, v) === t) for (let c = 0; c < 3; c++) G[k * 3 + c] += out[n * 3 + c] - out[z * 3 + c]; }); }
  for (let it = 0; it < 70; it++) for (let k = 0; k < N; k++) { const n = idx[k] * 3; for (let c = 0; c < 3; c++) { const o = n + c; val[o] += 1.75 * ((val[o - 3] + val[o + 3] + val[o - W * 3] + val[o + W * 3] + G[k * 3 + c]) / 4 - val[o]); } }
  for (let k = 0; k < N; k++) { const b = ((px[k * 2 + 1] + oy) * sw + px[k * 2] + ox) * 4, n = idx[k] * 3; d[b] = val[n]; d[b + 1] = val[n + 1]; d[b + 2] = val[n + 2]; }
  g.putImageData(I, ax, ay);
}
const ICON_FIT = { reach: 0.51, x: 0.0058, y: 0.0048 };       // the smallest circle round the blimp's outline: its radius, and how far the blimp moves to sit in the middle of it, as shares of the blimp's width
const KEYLINE = '#a98ee6', INK = '#131116';                 // Iconography: the colour of the keylines round the blimp, and of its line
function drawSlice(s, i, u0, u1) {
  const name = SECTIONS[i].name, last = SECTIONS.length - 1; let el = name === 'Brand Story' ? storySheet() : name === 'Iconography' ? towerSheet(i) : name === 'Layout' ? posterSheet(i) : mediaFor(i);
  if (i === 0 && turn < 1 && from !== current && el.tagName === 'VIDEO' && !FILM9.ride) el = logoWithoutMark(el);
  if (i === last && ((turn < 1 && from !== current) || FILM9.waiting) && el.tagName === 'VIDEO') el = !FILM9.ride ? motionWithoutMark(el) : FILM9.waiting && FILM9.hold && !filmHeld(el) ? FILM9.hold : el;
  drawFrom(s, el, SECTIONS[i].bg, u0, u1);
}
function drawFrom(s, el, bg, u0, u1) {
  const g = s.g, cw = s.c.width, ch = s.c.height;
  if (el && el.tagName === 'FLAT') { g.fillStyle = el.colour; g.fillRect(0, 0, cw, ch); }
  else if (ready(el)) {
    const sw = el.videoWidth || el.naturalWidth, sh = el.videoHeight || el.naturalHeight;
    // The wall is a little wider than the window, so that looking around with the cursor never shows where it ends.
    // The picture itself fills only the part you see at rest; the spare strips at each end carry its mirror image.
    const m = (ROOM.margin || 0) / ROOM.strips, span = 1 - 2 * m;
    let p0 = (u0 - m) / span, p1 = (u1 - m) / span, flip = false;
    if (p1 <= 1e-6) { [p0, p1] = [-p1, -p0]; flip = true; } else if (p0 >= 1 - 1e-6) { [p0, p1] = [2 - p1, 2 - p0]; flip = true; }
    p0 = Math.max(0, p0); p1 = Math.min(1, p1);
    const wallAspect = (R * ROOM.arc * Math.PI / 180) * span / wallH;           // the shape of the part of the wall the picture covers, unrolled
    let cwS = sw, chS = sh; if (sw / sh > wallAspect) cwS = sh * wallAspect; else chS = sw / wallAspect;   // crop to cover, centred
    cwS *= 0.988;                                              // stay just inside the picture's own left and right edges, which can carry a border
    const x0 = (sw - cwS) / 2, y0 = (sh - chS) / 2;
    if (flip) { g.save(); g.translate(cw, 0); g.scale(-1, 1); }
    g.drawImage(el, x0 + cwS * p0, y0, Math.max(1, cwS * (p1 - p0)), chS, 0, 0, cw, ch);
    if (flip) g.restore();
  } else {                                                   // not loaded yet: the section's own colours
    const [a, b] = bg, t = (u0 + u1) / 2, mix = (p, q) => Math.round(p + (q - p) * t);
    const pa = [1, 3, 5].map(k => parseInt(a.slice(k, k + 2), 16)), pb = [1, 3, 5].map(k => parseInt(b.slice(k, k + 2), 16));
    g.fillStyle = `rgb(${mix(pa[0], pb[0])},${mix(pa[1], pb[1])},${mix(pa[2], pb[2])})`; g.fillRect(0, 0, cw, ch);
  }
}
const SLOW = +new URLSearchParams(location.search).get('slow') || 1;
let current = 0, from = 0, turn = 1, turnDir = 1, turnStart = -1e9, dirty = true;   // turn: 0 = just left `from`, 1 = arrived at `current`
const easeInOut = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function drawWall() {
  wallTick++;
  const e = easeInOut(turn), N = ROOM.strips, gap = 0.06;    // gap: a sliver of white between the two pictures as they pass
  for (let k = 0; k < N; k++) {
    const s = strips[k], u0 = k / N, u1 = (k + 1) / N;
    // The wall turns like a drum: the old picture slides off one side as the new one follows it in from the other.
    const shift = e * (1 + gap) * turnDir, a0 = u0 + shift, a1 = u1 + shift;   // where this strip falls on the old picture
    const b0 = a0 - (1 + gap) * turnDir, b1 = a1 - (1 + gap) * turnDir;        // and on the new one
    if (turn >= 1) drawSlice(s, current, u0, u1);
    else if (a0 >= 0 && a1 <= 1) drawSlice(s, from, a0, a1);
    else if (b0 >= 0 && b1 <= 1) drawSlice(s, current, b0, b1);
    else s.g.clearRect(0, 0, s.c.width, s.c.height);
    if (ROOM.plain) {
      // The short fade at the strip's top and bottom is painted on as white, not as see-through. Every strip stays fully
      // solid, so neighbouring strips and the seam-closing copy behind can overlap without the overlaps showing as lines.
      const g = s.g, ch = s.c.height;
      if (s.endsFor !== ch) { s.ends = g.createLinearGradient(0, 0, 0, ch); s.ends.addColorStop(0, 'rgba(255,255,255,1)'); s.ends.addColorStop(0.05, 'rgba(255,255,255,0)'); s.ends.addColorStop(0.95, 'rgba(255,255,255,0)'); s.ends.addColorStop(1, 'rgba(255,255,255,1)'); s.endsFor = ch; }
      g.fillStyle = s.ends; g.fillRect(0, 0, s.c.width, ch);
    }
    s.ug.clearRect(0, 0, s.u.width, s.u.height); s.ug.drawImage(s.c, 0, 0);
    if (DEPTH.mirror > 0) {   // the reflection: the foot of this strip, drawn upside down and faded out downwards
      const g = s.rg, rw = s.r.width, rh = s.r.height, sh = s.c.height * DEPTH.mirror;
      g.globalCompositeOperation = 'copy'; g.setTransform(1, 0, 0, -1, 0, rh); g.drawImage(s.c, 0, s.c.height - sh, s.c.width, sh, 0, 0, rw, rh); g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = 'destination-in'; g.fillStyle = s.fade; g.fillRect(0, 0, rw, rh); g.globalCompositeOperation = 'source-over';
    }
  }
}

// ------------------------------------------------------------------ section name, button, dots
const titles = $('titles'), dots = $('dots'), open = $('open');
const titleEls = SECTIONS.map(S => { const h = document.createElement('h2'); h.textContent = S.label || S.name; titles.appendChild(h); return h; });
const dotEls = SECTIONS.map((S, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', S.label || S.name); b.addEventListener('click', () => go(i)); dots.appendChild(b); return b; });
function showChrome() {
  titleEls.forEach((h, i) => { h.classList.toggle('on', i === current); h.classList.toggle('off', i !== current && h.classList.contains('on')); if (i !== current) h.classList.remove('on'); h.setAttribute('aria-hidden', i !== current); });
  dotEls.forEach((b, i) => b.setAttribute('aria-current', i === current));
  open.href = SECTIONS[current].href; open.setAttribute('aria-label', 'Open ' + (SECTIONS[current].label || SECTIONS[current].name));
  try { sessionStorage.setItem('hd-home-section', current); } catch (_) {}
}
function go(i) {
  i = Math.max(0, Math.min(SECTIONS.length - 1, i));
  if (i === current || turn < 1 ) return;
  from = current; current = i; turnDir = i > from ? 1 : -1; FILM9.ride = bare(from) && bare(current); if (FILM9.ride) FILM9.waiting = current !== 0; turn = still ? 1 : 0; turnStart = performance.now();
  showChrome();
  mediaFor(i);
  media.forEach((el, k) => { if (!el || el.tagName !== 'VIDEO') return; if (k === current) el.play().catch(() => {}); else if (k !== from) el.pause(); });
  if (i + 1 < SECTIONS.length) mediaFor(i + 1);              // have the next one loading before it is asked for
}
// One section per gesture: a scroll, a swipe or an arrow key each move exactly one section, and nothing happens mid-turn.
let wheelSum = 0, wheelAt = 0;
const menuOpen = () => document.documentElement.classList.contains('blimp-menu');
addEventListener('wheel', e => {
  if (e.ctrlKey || menuOpen()) return; e.preventDefault();
  const now = performance.now(); if (now - wheelAt > 260) wheelSum = 0; wheelAt = now;
  wheelSum += Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
  if (turn >= 1 && Math.abs(wheelSum) > 40) { go(current + Math.sign(wheelSum)); wheelSum = 0; }
}, { passive: false });
addEventListener('keydown', e => {
  if (menuOpen() || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === ' ' && e.target.closest && e.target.closest('button')) return;      // space presses the button in focus
  if (['ArrowDown', 'ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); go(current + 1); }
  else if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); go(current - 1); }
  else if (e.key === 'Home') go(0); else if (e.key === 'End') go(SECTIONS.length - 1);
});
let touch = null;
addEventListener('touchstart', e => { touch = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }, { passive: true });
addEventListener('touchend', e => {
  if (!touch || menuOpen()) return; const dx = e.changedTouches[0].clientX - touch.x, dy = e.changedTouches[0].clientY - touch.y; touch = null;
  const d = Math.abs(dx) > Math.abs(dy) ? dx : dy; if (Math.abs(d) > 44) go(current - Math.sign(d));
}, { passive: true });
// The screen itself is a link to the section on it (its address is kept up to date in showChrome). Pulling a point of the Typography drawing is not a click, and nor is a swipe.
let dragged = false;
open.addEventListener('dragstart', e => e.preventDefault());
open.addEventListener('click', e => { if (dragged || turn < 1 || (e.detail && Math.hypot(e.clientX - downX, e.clientY - downY) > 6)) e.preventDefault(); dragged = false; });
let downX = 0, downY = 0; addEventListener('pointerdown', e => { dragged = false; downX = e.clientX; downY = e.clientY; }, true);
let cursorX = 0, cursorY = 0, lookX = 0, lookY = 0;
// ---- Iconography, after the icon header film. The Tower of London fills the wall; six cards arrive one by one,
// largest first, each as its icon and then opening to its words; the whole thing drifts slowly outward. The stroked
// blimp sits in a white chip in the middle, the icon the cards are made around.
// Each card: icon, title, line; where its middle hangs (across and down from the chip, shares of the screen); size; depth.
const CARDS9 = { blimp: 0.1045, size: 0.052, across: 0.300, down: 0.212, turn: 300, shift: 0.012, burst: 0.55, settle: 1.78, opens: 1.58, photo: '../assets/overview/blimp/tower.jpg', icons: {"shield":"<svg width=\"36.8\" height=\"40.5\" viewBox=\"0 0 13.1 14.4\" style=\"display:block;overflow:visible\"><path fill=\"var(--green)\" d=\"M6.51172 0C6.74851 6.63906e-05 6.99047 0.0722756 7.23633 0.165039C7.48527 0.258932 7.796 0.397265 8.18359 0.569336C8.75366 0.822401 9.50646 1.11336 10.3135 1.34277C10.9023 1.51015 11.3786 1.64532 11.7393 1.78516C12.1018 1.92573 12.4311 2.09967 12.6523 2.39258C12.8666 2.67621 12.9485 3.00789 12.9863 3.36523C13.0229 3.71015 13.0234 4.14307 13.0234 4.66699V6.63379C13.0234 8.67458 12.1016 10.2928 10.9883 11.499C9.87842 12.7013 8.5562 13.5194 7.68457 13.9795L7.64258 14.002C7.27147 14.1981 6.96762 14.3583 6.51172 14.3584C6.05568 14.3584 5.75202 14.1981 5.38086 14.002L5.33887 13.9795C4.46726 13.5195 3.14422 12.7015 2.03418 11.499C0.920859 10.2928 0 8.67449 0 6.63379V4.66699C0 4.14307 0 3.71014 0.036134 3.36523C0.0740025 3.00788 0.15685 2.67622 0.371095 2.39258C0.592328 2.09988 0.920864 1.92567 1.2832 1.78516C1.64387 1.6453 2.12011 1.51016 2.70899 1.34277C3.51605 1.11335 4.26878 0.822402 4.83887 0.569336C5.22665 0.397197 5.53811 0.258951 5.78711 0.165039C6.03291 0.0723246 6.27499 0 6.51172 0ZM9.44238 4.6709C9.24007 4.48319 8.92322 4.49509 8.73535 4.69727L5.86621 7.78613L4.97754 6.7207C4.80076 6.50886 4.48548 6.47968 4.27344 6.65625C4.06139 6.83296 4.03343 7.14822 4.20996 7.36035L5.46192 8.86328C5.5539 8.97367 5.68937 9.0391 5.83301 9.04297C5.97636 9.04669 6.11424 8.98878 6.21192 8.88379L9.46777 5.37695C9.65546 5.17469 9.64443 4.85879 9.44238 4.6709Z\"></path></svg>","audio":"<svg width=\"42\" height=\"42\" viewBox=\"0 0 20 20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.25\" style=\"display:block;overflow:visible\"><path d=\"M2.50009 10V12\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M4.9996 7L4.9996 15\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M7.50009 9L7.50009 14\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M9.9996 6L9.9996 17\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M12.4996 9L12.4996 14\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M14.9996 7.2V15\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M17.4996 10V12\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path class=\"icons-spark\" fill=\"var(--spark, #8a3be0)\" stroke=\"none\" d=\"M16.8438 1.32566C16.9119 1.15811 17.2463 1.15811 17.3144 1.32566C17.7719 2.45114 18.678 3.35726 19.8034 3.8147C19.971 3.88281 19.971 4.21725 19.8034 4.28536C18.678 4.7428 17.7719 5.64892 17.3144 6.7744C17.2463 6.94196 16.9119 6.94196 16.8438 6.7744C16.3863 5.64892 15.4802 4.74281 14.3548 4.28536C14.1872 4.21725 14.1872 3.88281 14.3548 3.8147C15.4802 3.35726 16.3863 2.45114 16.8438 1.32566Z\"></path></svg>","opens":"<svg width=\"42\" height=\"42\" viewBox=\"0 0 20 20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.25\" style=\"display:block;overflow:visible\"><path d=\"M17.5 10.8333V10C17.5 6.8573 17.5 5.28596 16.5237 4.30964C15.5474 3.33334 13.976 3.33334 10.8333 3.33334H9.16667C6.02397 3.33334 4.45262 3.33334 3.47631 4.30964C2.5 5.28596 2.5 6.8573 2.5 10V11.6667C2.5 14.8093 2.5 16.3808 3.47631 17.357C4.45262 18.3333 6.02397 18.3333 9.16667 18.3333H10\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M6.66666 1.66666V5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M13.3333 1.66666V5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M2.5 8.33334H17.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M12 15.8333L14 17.8333L18 13.8333\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>","later":"<svg width=\"42\" height=\"42\" viewBox=\"0 0 16 16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1\" style=\"display:block;overflow:visible\"><path d=\"M3.7261 3.33307H13.2456C14.2746 3.33316 15.0749 4.22743 14.9615 5.25006L14.1226 12.7969C14.0254 13.6714 13.2866 14.3331 12.4068 14.3331H2.88724C1.85848 14.3328 1.05802 13.4386 1.17142 12.4161L2.01028 4.86921C2.10744 3.99481 2.84634 3.33313 3.7261 3.33307Z\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M5.47866 1.67206L5.23879 3.18652\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M12.1452 1.67206L11.9053 3.18652\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M5.46667 6.16641L7.29321 8.60179C7.39274 8.7345 7.37954 8.9202 7.26225 9.0375L4.8 11.4997\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M9.46667 6.16641L11.2932 8.60179C11.3927 8.7345 11.3795 8.9202 11.2622 9.0375L8.8 11.4997\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>","flex":"<svg width=\"42\" height=\"42\" viewBox=\"0 0 16 16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1\" style=\"display:block;overflow:visible\"><path d=\"M14.6667 7.99992C14.6667 11.6818 11.6819 14.6666 8.00004 14.6666C4.31814 14.6666 1.33337 11.6818 1.33337 7.99992C1.33337 4.31802 4.31814 1.33325 8.00004 1.33325C11.6819 1.33325 14.6667 4.31802 14.6667 7.99992Z\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M7.50003 3.99988V7.99988L11.5 9.99988\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>","guided":"<svg width=\"42\" height=\"42\" viewBox=\"0 0 16 16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1\" style=\"display:block;overflow:visible\"><path d=\"M10 14.3341V13.0851C10 12.3207 9.65582 11.571 8.96019 11.2539C8.11169 10.8671 7.09409 10.6418 6 10.6418C4.90591 10.6418 3.88831 10.8671 3.0398 11.2539C2.34417 11.571 2 12.3207 2 13.0851V14.3341\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M5.99867 8.84221C7.09674 8.84221 7.9869 7.95205 7.9869 6.85398C7.9869 5.75591 7.09674 4.86575 5.99867 4.86575C4.9006 4.86575 4.01044 5.75591 4.01044 6.85398C4.01044 7.95205 4.9006 8.84221 5.99867 8.84221Z\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M10.5071 9.5C10.5125 8.90938 10.5125 6.45244 10.5105 5.89669\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M10.5105 5.89669C10.5037 4.03895 10.4751 2.47383 10.5556 1.85481C10.6603 1.05062 11.7551 1.78241 13.063 2.38418L13.6522 2.68665C14.086 2.90926 14.7054 3.30467 14.4332 3.76654C14.3211 3.95681 14.0886 4.17445 13.6593 4.41516L10.5105 5.89669Z\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>"},
  // icon, name, where it stops on the ring (degrees, clockwise from the right), its turn to open, depth
  list: [['shield', 'Free cancellation', 300, 2, 1.1], ['audio', 'AI audio guide', 180, 1, 0.8], ['opens', 'Open today', 240, 0, 0.9], ['later', 'Book now, pay later', 0, 3, 0.8], ['flex', 'Flexible', 120, 4, 1.0], ['guided', 'Guided tour', 60, 5, 1.1]] };
// The centre card turns a little towards the cursor, wherever that is on the screen. Inside it the fine grid lies deepest, the
// square and circle above that, and the blimp floats in front of the card, so they slide over one another as it turns.
// turn: how far, in degrees; near: how quickly it answers as the cursor leaves the middle (1 = the card's own width);
// ease: how softly it follows; grid, live, blimp: each layer's depth behind (-) or in front of (+) the card, in card widths.
const TILT9 = { turn: 10, near: 1.3, ease: 5, grid: -0.30, live: -0.13, blimp: 0.20, shade: 0 };
const tilt9 = { x: 0, y: 0, last: 0, away: false, w: 0 };           // x, y: -1 to 1, the way the card faces
document.documentElement.addEventListener('pointerleave', () => { tilt9.away = true; }); addEventListener('pointermove', () => { tilt9.away = false; });
const slip9 = v => 0.3 * Math.tanh(Math.sin(v * TILT9.turn * Math.PI / 180) / 0.3);   // how far the layers slide; it eases off at wide angles so everything stays on the card
function tilt9Frame(now, on) {
  const T = tilt9, W = innerWidth, H = innerHeight, reach = CARDS9.blimp * W * 1.2 * TILT9.near, dt = Math.min(0.05, (now - T.last) / 1000); T.last = now;
  let x = 0, y = 0;
  if (on && turn >= 1 && !still) {
    if (!T.away) { x = cursorX * W / 2 / reach; y = ((cursorY + 1) * H / 2 - H * ROOM.centreY) / reach; }
    const d = Math.hypot(x, y); if (d > 0.0001) { const k = Math.tanh(d) / d; x *= k; y *= k; }                                  // the same small lean in every direction, however far away the cursor is
  }
  const f = 1 - Math.exp(-dt * (on ? TILT9.ease : 12)); T.x += (x - T.x) * f; T.y += (y - T.y) * f; if (Math.abs(T.x) + Math.abs(T.y) < 0.0005 && !x && !y) T.x = T.y = 0;
}
const cards9 = { els: null, chip: null, on: false, t0: 0 };
// ---- Layout: the poster wall from the brand site's Logo page. The blimp floats in front of the middle poster, always
// solid, in a frosted white that lets the screen's colours through. Every so often the column grid passes across all three
// posters, and can be seen through the blimp as it goes by.
// Boxes are shares of the film's frame: left, right. The clock runs in seconds from arriving; it loops from `end` back to `again`.
const POSTER = { film: '/assets/logo/logo-in-action.mp4?v=3', frame: 5.2, px: 2508 / 1704, crisp: 0.55, fromTop: 0.03, tops: [0.1246, 0.7724], left: [0.0812, 0.3255], mid: [0.3861, 0.6300], right: [0.6925, 0.9340],
  columns: 6, gutter: 12, margin: 26, grid: [1.0, 4.2], end: 10,
  blimp: 0.80, at: 0.47, near: 0.07, breath: 9 };             // the blimp's width as a share of the poster's; how far down it; how much nearer it drifts, and over how many seconds
const poster = { c: null, still: null, at: -1, t0: 0, t: 0, light: null, small: null, screen: null, shade: null, near: 0 };
const posterBox = side => { const F = POSTER, k = 716 / (2508 * 716 / 1704 / 1300), y0 = (F.tops[0] - F.fromTop) * k, y1 = (F.tops[1] - F.fromTop) * k; return { x: side[0] * 1704, y: y0, w: (side[1] - side[0]) * 1704, h: y1 - y0 }; };
const posterView = () => { const M = posterBox(POSTER.mid); return { x: M.x - M.w * 0.32, y: M.y, w: M.w * 1.64, h: M.h }; };   // the part of the wall that can show through the blimp
function crispen(c, amount) {                                  // a light, one-off sharpening: each pixel is pushed away from the average of its neighbours
  try {
    const g = c.getContext('2d'), W = c.width, H = c.height, I = g.getImageData(0, 0, W, H), d = I.data, a = new Uint8ClampedArray(d), r = W * 4;
    for (let y = 1; y < H - 1; y++) for (let x = 1, i = y * r + 4; x < W - 1; x++, i += 4) for (let k = i; k < i + 3; k++) {
      const m = (a[k - r] + a[k + r] + a[k - 4] + a[k + 4]) * 0.15 + (a[k - r - 4] + a[k - r + 4] + a[k + r - 4] + a[k + r + 4]) * 0.1;
      d[k] = a[k] + Math.max(-26, Math.min(26, (a[k] - m) * amount * 1.6));
    }
    g.putImageData(I, 0, 0);
  } catch (_) {}
}
function posterLoad() {
  if (poster.c) return; const c = poster.c = document.createElement('canvas');
  c.width = 2508; c.height = 1054; c.complete = true; c.naturalWidth = 2508; c.naturalHeight = 1054;
  poster.light = Object.assign(document.createElement('canvas'), { width: 64, height: 32 }); poster.small = Object.assign(document.createElement('canvas'), { width: 8, height: 4 });
  poster.screen = Object.assign(document.createElement('canvas'), { width: 384, height: 352 });
  // everything in the film but the middle poster stands still, so one frame of it is enough
  const v = document.createElement('video'); v.crossOrigin = 'anonymous'; v.muted = true; v.playsInline = true; v.preload = 'auto';
  v.onloadeddata = () => { v.currentTime = POSTER.frame; };
  v.onseeked = () => { const q = document.createElement('canvas'); q.width = v.videoWidth; q.height = Math.round(v.videoWidth * 716 / 1704); q.getContext('2d').drawImage(v, 0, -POSTER.fromTop * v.videoHeight); crispen(q, POSTER.crisp); poster.still = q; dirty = true; v.onseeked = null; v.removeAttribute('src'); v.load(); };
  v.src = SITE + POSTER.film;
}
function posterSheet(i) {
  posterLoad(); const F = POSTER, w = 1704, h = 716, now = performance.now();
  if (current === i && turn < 0.6) poster.t0 = now;
  if (poster.at === wallTick) return poster.c; poster.at = wallTick;
  let t = (now - poster.t0) / 1000; if (t > F.end) { poster.t0 = now; t = 0; }
  const g = poster.c.getContext('2d'), M = posterBox(F.mid); g.setTransform(F.px, 0, 0, F.px, 0, 0);
  if (poster.still) g.drawImage(poster.still, 0, 0, w, h); else { g.fillStyle = '#a5a4a1'; g.fillRect(0, 0, w, h); }
  // the middle poster: the film's cyan-to-violet wash, turning over very slowly
  g.save(); g.beginPath(); g.rect(M.x, M.y, M.w, M.h); g.clip(); g.fillStyle = '#6a04e6'; g.fillRect(M.x, M.y, M.w, M.h);
  const s1 = Math.sin(now / 5200) * 0.06, s2 = Math.cos(now / 6400) * 0.06, blob = (x, y, r, a, b) => { const G = g.createRadialGradient(M.x + x * M.w, M.y + y * M.h, 0, M.x + x * M.w, M.y + y * M.h, r * M.h); G.addColorStop(0, a); G.addColorStop(1, b); g.fillStyle = G; g.fillRect(M.x, M.y, M.w, M.h); };
  blob(0.08 + s1 * 2, 0.10 + s2 * 2, 0.70, 'rgba(34,205,226,1)', 'rgba(34,205,226,0)'); blob(1.06 + s2, 1.02 + s1, 0.42, 'rgba(196,128,92,0.95)', 'rgba(196,128,92,0)');
  g.restore();
  const V = posterView(); poster.screen.getContext('2d').drawImage(poster.c, V.x * F.px, V.y * F.px, V.w * F.px, V.h * F.px, 0, 0, 384, 352);                // what shows through the blimp
  // its shadow, falling down and to the right; drawn after the picture for the blimp is taken, so it never shows inside the blimp
  if (!poster.shade) { const S = poster.shade = document.createElement('canvas'); S.width = 1100; S.height = 940; const q = S.getContext('2d'); q.shadowColor = 'rgba(24,4,80,1)'; q.shadowBlur = 170; q.shadowOffsetX = 2000; q.translate(-2000 + 290, 314); q.scale(520 / 7600, 520 / 7600); q.fill(new Path2D($('blimp-path').getAttribute('d'))); }
  { const k = F.blimp * M.w / 520 * (1.02 + 0.03 * poster.near), sx = M.x + M.w / 2, sy = M.y + M.h * F.at; g.save(); g.globalAlpha = (0.30 - 0.05 * poster.near) * (turn >= 1 ? 1 : current === i ? Math.pow(turn, 4) : Math.pow(1 - turn, 3));   // it comes and goes with the blimp
    g.drawImage(poster.shade, sx - 550 * k + M.w * 0.03 - lookX * 14, sy - 470 * k + M.h * 0.09, 1100 * k, 940 * k); g.restore(); }
  const q = poster.small.getContext('2d'), l = poster.light.getContext('2d'); q.imageSmoothingQuality = l.imageSmoothingQuality = 'high'; q.drawImage(poster.c, 0, 0, 8, 4); l.drawImage(poster.small, 0, 0, 64, 32);
  return poster.c;
}
const tower9 = { img: null, c: null, t0: 0, at: -1 };
function towerSheet(i) {                                      // the photograph, drifting slowly in
  const P = tower9, w = 2400, h = 1008, now = performance.now();
  if (!P.c) { P.c = document.createElement('canvas'); P.c.width = w; P.c.height = h; P.c.complete = true; P.c.naturalWidth = w; P.c.naturalHeight = h; P.img = new Image(); P.img.onload = () => { P.at = -1; dirty = true; }; P.img.src = CARDS9.photo; }
  if (current === i && turn < 1) P.t0 = now;
  if (P.at === wallTick) return P.c; P.at = wallTick;
  const g = P.c.getContext('2d'), k = 1 + 0.045 * (1 - Math.exp(-Math.max(0, now - P.t0) / 9000));
  g.fillStyle = '#cfe0ee'; g.fillRect(0, 0, w, h); if (P.img.complete && P.img.naturalWidth) g.drawImage(P.img, w / 2 - w * k / 2, h / 2 - h * k / 2, w * k, h * k);
  return P.c;
}
const eased6 = v => v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;
function cards9Frame(now) {
  const F = CARDS9, host = $('cards9'), want = SECTIONS[current].name === 'Iconography';
  if (want !== cards9.on) { cards9.on = want; host.classList.toggle('in', want); if (want) cards9.t0 = now + (turn < 1 ? ROOM.turnSeconds * SLOW * 620 : 0) + 500; }
  tilt9Frame(now, want); if (!want) return;
  if (!cards9.els) {
    cards9.chip = host.appendChild(document.createElement('div'));
    // the keylines an icon is drawn to, as in option 7: a fine grid, the live area and the circle inside it, and the artboard's edge
    { let grid = ''; for (let k = -3; k < 16; k++) grid += `M${k * 10} -30V150M-30 ${k * 10}H150`; const ln = (d, o, w) => `<path d="${d}" fill="none" stroke="${KEYLINE}" stroke-opacity="${o}" stroke-width="${w}" vector-effect="non-scaling-stroke"/>`;
      cards9.chip.className = 'key9'; cards9.chip.innerHTML = `<svg viewBox="0 0 120 120"><g>${ln(grid, 0.17, 1)}</g><g>${ln('M10 10H110V110H10ZM60 10A50 50 0 1 1 60 110A50 50 0 1 1 60 10', 0.6, 1.3)}</g><g style="filter:blur(1.6px)"><path d="${$('blimp-path').getAttribute('d')}" transform="translate(10 30) scale(${100 / 7600})" fill="#3a1a80"/></g></svg>`; cards9.layers = [...cards9.chip.querySelectorAll('g')]; }
cards9.els = F.list.map(c => { const el = host.appendChild(document.createElement('div')); el.className = 'tag9'; el.innerHTML = `<i class="ic">${F.icons[c[0]]}</i><p>${c[1]}</p>`; return el; });
  }
  const W = innerWidth, H = innerHeight, T = (now - cards9.t0) / 1000, cx = W / 2, cy = H * ROOM.centreY;
  const pop = t => t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2), ease = t => 1 - Math.pow(1 - clamp01(t), 3);
  const cw = F.blimp * W * 1.2, ch = cw, chip = cards9.chip, a = pop((T + 0.5) / 0.55);
  chip.style.width = cw.toFixed(1) + 'px'; chip.style.height = ch.toFixed(1) + 'px'; chip.style.borderRadius = (ch * 0.22).toFixed(1) + 'px'; chip.style.opacity = clamp01((T + 0.5) * 5).toFixed(3); chip.style.transform = `translate(${(cx - cw / 2).toFixed(1)}px, ${(cy - ch / 2).toFixed(1)}px) scale(${(0.85 + 0.15 * a).toFixed(3)}) perspective(${(H / (2 * Math.tan(19 * Math.PI / 180))).toFixed(0)}px) rotateY(${(tilt9.x * TILT9.turn).toFixed(3)}deg) rotateX(${(-tilt9.y * TILT9.turn).toFixed(3)}deg)`;
  { const sx = slip9(tilt9.x) * 120, sy = slip9(tilt9.y) * 120, slide = (g, z) => g.setAttribute('transform', `translate(${(sx * z).toFixed(3)} ${(sy * z).toFixed(3)})`), L = cards9.layers;
    slide(L[0], TILT9.grid); slide(L[1], TILT9.live); slide(L[2], -TILT9.blimp * 0.9); L[2].setAttribute('opacity', (TILT9.shade * Math.min(1, Math.hypot(tilt9.x, tilt9.y))).toFixed(3)); }
  // the film's numbers: a card 76 high, corner 20, a 42 px icon in a 52 px square 12 in from the edge, its name at 78 in 22 px
  const h = Math.max(44, W * F.size), u = h / 76, v = T - F.burst, out = v <= 0 ? 0 : 1 - Math.exp(-7.8 * v) * Math.cos(5.4 * v), go = 1 - Math.pow(1 - clamp01((v - 0.02) / (F.settle - 0.02)), 2.7);
  cards9.els.forEach((el, k) => {
    const [, , slot, n, depth] = F.list[k], p = el.lastElementChild, ic = el.firstElementChild, a = F.opens + n * 0.05, open = eased6(clamp01((v - a) / 0.36));
    p.style.fontSize = (22 * u).toFixed(2) + 'px'; p.style.left = (78 * u).toFixed(1) + 'px'; ic.style.transform = `scale(${u.toFixed(4)})`;
    const full = 78 * u + p.offsetWidth + 28 * u, wide = h + (full - h) * open, th = (slot - F.turn * (1 - go)) * Math.PI / 180;
    // it comes out of the middle, goes once round and stops where its icon belongs; then the card opens to the right of the icon
    const x = cx + (Math.cos(th) * W * F.across - go * W * 0.068) * out + (wide - h) / 2 - lookX * W * F.shift * depth, y = cy + Math.sin(th) * H * F.down * out - lookY * H * F.shift * depth + Math.sin(now / 1000 * 0.6 + k * 1.9) * 2.5 * open;
    const z = 1 + 0.12 * Math.sin(th) * (1 - go);
    el.style.width = wide.toFixed(1) + 'px'; el.style.height = h.toFixed(1) + 'px'; el.style.borderRadius = (20 * u).toFixed(1) + 'px'; p.style.opacity = clamp01((open - 0.3) / 0.6).toFixed(3);
    el.style.opacity = clamp01((out - 0.22) * 4).toFixed(3); el.style.transform = `translate(${(x - wide / 2).toFixed(1)}px, ${(y - h / 2).toFixed(1)}px) scale(${(z * (0.5 + 0.5 * Math.min(1, Math.max(0, out)))).toFixed(3)})`;
  });
}

addEventListener('pointermove', e => { cursorX = (e.clientX / innerWidth - 0.5) * 2; cursorY = (e.clientY / innerHeight - 0.5) * 2; });

// Every frame: advance the turn, redraw the wall while anything on it is moving, and let it look round with the cursor.
function roomFrame(now, dt) {
  if (turn < 1) { turn = clamp01((now - turnStart) / (ROOM.turnSeconds * SLOW * 1000)); dirty = true; if (turn >= 1) { const o = media[from]; if (o && o.tagName === 'VIDEO' && from !== current) o.pause(); } }
  lookX += (cursorX - lookX) * (1 - Math.exp(-dt * 4)); lookY += (cursorY - lookY) * (1 - Math.exp(-dt * 4));

  const cur = media[current];
  cards9Frame(performance.now());
  if (dirty || (cur && cur.tagName === 'VIDEO' && !cur.paused) || turn < 1 || !ready(cur) !== roomFrame.wasWaiting) drawWall();
  roomFrame.wasWaiting = !ready(cur); dirty = !ready(cur);
  const back = R * ROOM.eyeBack;
  wall.style.transform = `translateZ(${(persp - back).toFixed(1)}px) rotateX(${0}deg) rotateY(${(still ? 0 : -lookX * ROOM.lookAround).toFixed(3)}deg)`;
}
// coming back with the browser's Back button lands on the section you left from
try { const n = performance.getEntriesByType('navigation')[0], k = +sessionStorage.getItem('hd-home-section'); if (n && n.type === 'back_forward' && k > 0 && k < SECTIONS.length) current = from = k; } catch (_) {}
addEventListener('resize', fitRoom); fitRoom(); showChrome();
{ const first = mediaFor(current), play = () => { const c = media[current]; if (c && c.tagName === 'VIDEO') c.play().catch(() => {}); }; if (first.tagName === 'VIDEO') play(); if (current + 1 < SECTIONS.length) mediaFor(current + 1);
  addEventListener('pointerdown', play, { once: true }); addEventListener('pageshow', e => { if (e.persisted) play(); }); document.addEventListener('visibilitychange', () => { if (!document.hidden) play(); }); }

// ------------------------------------------------------------------ the blimp (same outline, depth, material and lights as before)
(async () => {
  try {
    const THREE = await import('three');
    const { SVGLoader } = await import('three/addons/loaders/SVGLoader.js');
    const { toCreasedNormals } = await import('three/addons/utils/BufferGeometryUtils.js');
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); renderer.setClearColor(0x000000, 0);
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    const amb = new THREE.AmbientLight(0xffffff, 0.75); scene.add(amb);
    const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(2.5, 3, 4); scene.add(key);
    const rim = new THREE.DirectionalLight(0xff5ec4, 1.15); rim.position.set(-3, -1.5, -2.5); scene.add(rim);
    const candy = new THREE.PointLight(0xff80cf, 14, 12); candy.position.set(2.2, -1.8, 2.4); scene.add(candy);
    // Option 5: the wall lights the blimp. One light from each side, a little behind it, in the colour of that side of the wall, as if the wall wrapped round in front of it too.
    const wallL = new THREE.DirectionalLight(0xffffff, 0), wallR = new THREE.DirectionalLight(0xffffff, 0);
    wallL.position.set(-4, 0.5, 1.6); wallR.position.set(4, 0.5, 1.6); scene.add(wallL, wallR);
    const cA = new THREE.Color(), cB = new THREE.Color(), white = new THREE.Color(0xffffff);
    const sideColour = (side, out) => { cA.set((SECTIONS[from].deepLight || SECTIONS[from].light)[side]); cB.set((SECTIONS[current].deepLight || SECTIONS[current].light)[side]); return out.copy(cA).lerp(cB, easeInOut(Math.min(1, turn))); };
    // The blimp's shadow on the wall: its outline, blurred once into a small picture that is then only moved and faded.
    const cast = $('cast');
    { const g = cast.getContext('2d'), k = 440 / 7600; g.filter = 'blur(30px)'; g.fillStyle = '#2a0a55'; g.translate(100, 124); g.scale(k, k); g.fill(new Path2D($('blimp-path').getAttribute('d'))); }
    const CAST_W = 640 / 440;   // the picture is wider than the blimp in it, to leave room for the blur
    let blimpPx = 400;
    const data = new SVGLoader().parse('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 7600 4559"><path d="' + $('blimp-path').getAttribute('d') + '"/></svg>');
    const group = new THREE.Group(), solid = new THREE.Group();
    const material = new THREE.MeshPhysicalMaterial({ color: 0x8000ff, metalness: 0.25, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.25, sheen: 0.5, sheenColor: 0xff9ad9, sheenRoughness: 0.5 });
    const flattenFaces = geo => {                            // flat front and back keep their straight-on shading; only edges and walls are smoothed
      const pos = geo.attributes.position, nor = geo.attributes.normal, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
      for (let i = 0; i < pos.count; i += 3) {
        a.fromBufferAttribute(pos, i); b.fromBufferAttribute(pos, i + 1); c.fromBufferAttribute(pos, i + 2); n.subVectors(b, a).cross(c.sub(a)).normalize();
        if (Math.abs(n.z) > 0.999) for (let k = 0; k < 3; k++) nor.setXYZ(i + k, 0, 0, Math.sign(n.z));
      }
      nor.needsUpdate = true; return geo;
    };
    const tidy = ring => { const out = []; ring.forEach(p => { if (!out.length || out[out.length - 1].distanceTo(p) > BLIMP.joinGap) out.push(p); });
      while (out.length > 3 && out[0].distanceTo(out[out.length - 1]) <= BLIMP.joinGap) out.pop();
      const N = out.length, at = k => out[(k + N) % N], bend = k => { const a = at(k - 1), b = at(k), c = at(k + 1), t = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(b.y - a.y, b.x - a.x); return Math.abs(Math.atan2(Math.sin(t), Math.cos(t))); };
      const free = out.map((_, k) => bend(k) < 0.09 && at(k).distanceTo(at(k + 1)) < 60 && at(k).distanceTo(at(k - 1)) < 60);
      for (let pass = 0; pass < 24; pass++) { const was = out.map(p => p.clone()); for (let k = 0; k < N; k++) if (free[k]) { const a = was[(k - 1 + N) % N], c = was[(k + 1) % N]; out[k].set(was[k].x * 0.5 + (a.x + c.x) * 0.25, was[k].y * 0.5 + (a.y + c.y) * 0.25); } }
      return out; };
    const cleanShape = shape => { const pts = shape.extractPoints(BLIMP.curveSteps), clean = new THREE.Shape(tidy(pts.shape)); pts.holes.forEach(h => clean.holes.push(new THREE.Path(tidy(h)))); return clean; };
    data.paths.forEach(p => SVGLoader.createShapes(p).map(cleanShape).forEach(shape => solid.add(new THREE.Mesh(
      flattenFaces(toCreasedNormals(new THREE.ExtrudeGeometry(shape, { depth: 620, bevelEnabled: true, bevelThickness: 60, bevelSize: 55, bevelSegments: BLIMP.bevelSteps, curveSegments: BLIMP.curveSteps }),
        BLIMP.creaseDegrees * Math.PI / 180)), material))));
    const box = new THREE.Box3().setFromObject(solid), centre = box.getCenter(new THREE.Vector3());
    solid.children.forEach(m => m.geometry.translate(-centre.x, -centre.y, -centre.z));
    const s0 = 3.4 / (box.max.x - box.min.x); group.add(solid); scene.add(group);
    // ------------------------------------------------------------------ option 6
    // One blimp all the way through. It never flips and never leaves: as the wall turns, it stays and changes.
    // Logo: the film's own white mark; going on, a white blimp lifts off it and clears into glass (Colour).
    // Typography and Iconography: its outline, once as a glyph with points you can pull, once as an icon inside its keylines.
    // Photography: a real, rounded airship in the sky behind the peaks. Motion: it dives into the spot the logo film
    // bursts from, and the film takes over.
    const V6 = {
      surge: 0.34, nose: 0.1,                                                              // option 7: how far it comes forward between screens, and how much the nose dips
      logoMark:   { x: 0.34667, y: 0.5005, w: 0.0925, tall: 1.044, film: [2400, 972] },                   // where the blimp mark sits in the Logo film: centre and width, as shares of the film
      motionMark: { x: 0.46, y: 0.465, w: 0.146, film: [1920, 1080], lateX: 0.283, popX: 0.415, popY: 0.47 },   // and in the Motion film; pop: where its first frame bursts from
      glass: { bend: 0.11, magnify: 0.84, milk: 0.08, edge: 0.6, spread: 0.22 },         // Colour: how far the glass bends the film behind it, and how milky it is
      photo: { size: 0.4, u: 0.56, drift: 0.012, v: 0.26, haze: 0.26, hazeColour: '#e8c2bd', seconds: 40,             // Photography: it hovers, right of the middle, in the sky behind the peaks
               sun: '#ffab73', sunLight: 3.4, shade: '#6f7fc0', shadeLight: 0.75, sky: '#b6a6d4' },   // and is lit as the photo is: low warm sun from the left, cool blue shade on the other side, lavender sky   // Photography: small, hazy, in the sky behind the peaks
      // option 9, Photography: across and down the picture, and size, where it starts and where it settles; seconds: how slowly; reflect: how much of the photo shows in its skin
      photo9: { from: [0.478, 0.275, 0.44], to: [0.500, 0.215, 0.57], seconds: 7, reflect: 0.9, turn: -0.5, dip: 0.1 },
      glyph: { ink: '#1b1b1f', guide: '#ff5ec4', node: '#8000ff', line: 1.6, grab: 18, spring: 70, damping: 9.5 },   // Typography: drawn as a letter; grab: how near a point the cursor must be, in pixels
    };
    const { Line2 } = await import('three/addons/lines/Line2.js');
    const { LineGeometry } = await import('three/addons/lines/LineGeometry.js');
    const { LineSegments2 } = await import('three/addons/lines/LineSegments2.js');
    const { LineSegmentsGeometry } = await import('three/addons/lines/LineSegmentsGeometry.js');
    const { LineMaterial } = await import('three/addons/lines/LineMaterial.js');
    const bd = box.max.z - box.min.z, purple = new THREE.Color(0x8000ff);
    const lineMats = [], glyphMats = [];
    const keep = (list, m, o = 1) => { m.transparent = true; m.depthTest = false; m.opacity = 0; if (list) list.push({ m, o }); return m; };
    const lineMat = (list, color, width, o = 1, extra = {}) => { const m = keep(list, new LineMaterial({ color, linewidth: width, side: THREE.DoubleSide, ...extra }), o); lineMats.push(m); return m; };   // double-sided: the drawing is mirrored top to bottom
    const segs = (arr, mat) => { const l = new LineSegments2(new LineSegmentsGeometry().setPositions(arr), mat); l.computeLineDistances(); return l; };
    const dots = (list, n, colour, size, order) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3)); const p = new THREE.Points(g, keep(list, new THREE.PointsMaterial({ color: colour, size, sizeAttenuation: false }))); p.renderOrder = order; p.frustumCulled = false; return p; };

    // The outline as its own curves, so its points can be moved. Every curve is sampled once; a sample between two
    // points follows each of them by a share that depends on how far along the curve it is, which is exactly what
    // moving a point together with its handle does to a curve.
    const pts = [];                                           // the outline's points: where they belong, how far they have been pulled, how fast they are moving
    const pointAt = v => { const x = v.x - centre.x, y = v.y - centre.y; let k = pts.findIndex(p => Math.abs(p.x - x) < 2 && Math.abs(p.y - y) < 2); if (k < 0) { pts.push({ x, y, dx: 0, dy: 0, vx: 0, vy: 0 }); k = pts.length - 1; } return k; };
    const subs = [], armList = [];
    data.paths.forEach(p => p.subPaths.forEach(sp => {
      const S = [];                                           // samples: x, y, point before, point after, share of the one before
      sp.curves.forEach(c => {
        const line = c.isLineCurve, a = pointAt(line ? c.v1 : c.getPoint(0)), b = pointAt(line ? c.v2 : c.getPoint(1)), n = line ? 1 : 12;
        for (let k = 0; k < n; k++) { const t = k / n, q = c.getPoint(t); S.push([q.x - centre.x, q.y - centre.y, a, b, line ? 1 - t : (1 - t) * (1 - t) * (1 + 2 * t)]); }
        const arm = (from, to, k) => { if (from.distanceTo(to) > 160) armList.push([k, to.x - centre.x, to.y - centre.y]); };
        if (c.isCubicBezierCurve) { arm(c.v0, c.v1, a); arm(c.v3, c.v2, b); }
      });
      if (S.length > 2) subs.push(S);
    }));
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; subs.forEach(S => S.forEach(([x, y]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }));
    const bw = x1 - x0, bh = y1 - y0;
    const outlineMat = lineMat(null, V6.glyph.ink, V6.glyph.line), outline = new THREE.Group(); outline.visible = false; group.add(outline);
    const flat = (S, z) => { const a = new Array((S.length + 1) * 3); for (let k = 0; k <= S.length; k++) { const s = S[k % S.length], pa = pts[s[2]], pb = pts[s[3]], w = s[4]; a[k * 3] = s[0] + pa.dx * w + pb.dx * (1 - w); a[k * 3 + 1] = s[1] + pa.dy * w + pb.dy * (1 - w); a[k * 3 + 2] = z; } return a; };
    const outlineLines = subs.map(S => { const l = new Line2(new LineGeometry().setPositions(flat(S, 0)), outlineMat); l.renderOrder = 2; l.frustumCulled = false; outline.add(l); return l; });

    // Typography: the points, their handles, and the guide lines a letter is drawn between.
    const glyph = new THREE.Group(); glyph.visible = false; group.add(glyph);
    const armGeo = new LineSegmentsGeometry().setPositions(new Array(armList.length * 6).fill(0)), armLines = new LineSegments2(armGeo, lineMat(glyphMats, V6.glyph.node, 1, 0.55)); armLines.frustumCulled = false;
    const g1 = bw * 0.62, g2 = bh * 0.2;
    glyph.add(armLines, segs([-g1 - bw / 2, y0, 0, g1 + bw / 2, y0, 0, -g1 - bw / 2, y1, 0, g1 + bw / 2, y1, 0, x0, y0 - g2, 0, x0, y1 + g2, 0, x1, y0 - g2, 0, x1, y1 + g2, 0], lineMat(glyphMats, V6.glyph.guide, 1, 0.7)));
    const endDots = dots(glyphMats, armList.length, V6.glyph.node, 4, 3), nodeOuter = dots(glyphMats, pts.length, V6.glyph.ink, 8, 3), nodeInner = dots(glyphMats, pts.length, '#ffffff', 5, 4);
    glyph.add(endDots, nodeOuter, nodeInner);
    const drag = { k: -1, ox: 0, oy: 0, moved: true };
    function layGlyph() {                                     // put the outline, points and handles where the points now are
      outlineLines.forEach((l, i) => { l.geometry.setPositions(flat(subs[i], 0)); l.computeLineDistances(); });
      const A = [], E = endDots.geometry.attributes.position, N1 = nodeOuter.geometry.attributes.position, N2 = nodeInner.geometry.attributes.position;
      armList.forEach(([k, x, y], i) => { const p = pts[k]; A.push(p.x + p.dx, p.y + p.dy, 0, x + p.dx, y + p.dy, 0); E.setXYZ(i, x + p.dx, y + p.dy, 0); });
      if (A.length) armGeo.setPositions(A);
      pts.forEach((p, i) => { N1.setXYZ(i, p.x + p.dx, p.y + p.dy, 0); N2.setXYZ(i, p.x + p.dx, p.y + p.dy, 0); });
      E.needsUpdate = N1.needsUpdate = N2.needsUpdate = true;
    }
    layGlyph();
    function springGlyph(dt) {                                // let go, every point swings back to where it belongs and settles
      let busy = drag.k >= 0 || drag.moved; drag.moved = false;
      pts.forEach((p, i) => {
        if (i === drag.k) return;
        if (Math.abs(p.dx) + Math.abs(p.dy) + Math.abs(p.vx) + Math.abs(p.vy) < 0.4) { if (p.dx || p.dy) { p.dx = p.dy = p.vx = p.vy = 0; busy = true; } return; }
        p.vx += (-V6.glyph.spring * p.dx - V6.glyph.damping * p.vx) * dt; p.vy += (-V6.glyph.spring * p.dy - V6.glyph.damping * p.vy) * dt; p.dx += p.vx * dt; p.dy += p.vy * dt; busy = true;
      });
      if (busy) layGlyph();
    }
    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), tmp = new THREE.Vector3(), flatPlane = new THREE.Plane(), nrm = new THREE.Vector3();
    const onGlyph = () => turn >= 1 && SECTIONS[current].name === 'Typography';
    function nearestPoint(e) {                                // the outline point under the cursor, if any
      let best = -1, bd2 = V6.glyph.grab * V6.glyph.grab;
      pts.forEach((p, i) => { tmp.set(p.x + p.dx, p.y + p.dy, 0); group.localToWorld(tmp).project(camera); const sx = (tmp.x + 1) / 2 * innerWidth - e.clientX, sy = (1 - tmp.y) / 2 * innerHeight - e.clientY, d = sx * sx + sy * sy; if (d < bd2) { bd2 = d; best = i; } });
      return best;
    }
    function onDrawing(e) {                                   // where the cursor is on the flat drawing, in the drawing's own measure
      ndc.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(ndc, camera);
      group.updateMatrixWorld(); nrm.set(0, 0, 1).transformDirection(group.matrixWorld); flatPlane.setFromNormalAndCoplanarPoint(nrm, tmp.setFromMatrixPosition(group.matrixWorld));
      const hit = ray.ray.intersectPlane(flatPlane, new THREE.Vector3()); return hit ? group.worldToLocal(hit) : null;
    }
    addEventListener('pointerdown', e => {
      if (!onGlyph() || e.button > 0) return; const k = nearestPoint(e); if (k < 0) return;
      const q = onDrawing(e); if (!q) return; const p = pts[k]; drag.k = k; drag.ox = p.x + p.dx - q.x; drag.oy = p.y + p.dy - q.y; p.vx = p.vy = 0; dragged = true;
      document.documentElement.style.cursor = 'grabbing'; e.preventDefault();
    });
    addEventListener('pointermove', e => {
      if (drag.k >= 0) { const q = onDrawing(e); if (q) { const p = pts[drag.k], lim = bw * 0.45; p.dx = Math.max(-lim, Math.min(lim, q.x + drag.ox - p.x)); p.dy = Math.max(-lim, Math.min(lim, q.y + drag.oy - p.y)); drag.moved = true; } return; }
      document.documentElement.style.cursor = onGlyph() && nearestPoint(e) >= 0 ? 'grab' : '';
    });
    const letGo = () => { if (drag.k >= 0) { drag.k = -1; drag.moved = true; document.documentElement.style.cursor = ''; } };
    addEventListener('pointerup', letGo); addEventListener('pointercancel', letGo);

    // Photography: an airship in the round. A hull turned on a lathe, four tail fins and a gondola slung beneath.
    const shipMat = new THREE.MeshPhysicalMaterial({ color: 0x7400e6, metalness: 0, roughness: 0.8, clearcoat: 0.05, clearcoatRoughness: 0.7, sheen: 0.3, sheenColor: 0xffc9a8, sheenRoughness: 0.8, transparent: true });
    const ship = new THREE.Group(); ship.visible = false; group.add(ship); let hullMat = null;
    {
      const L = bw, Rm = L * 0.185, prof = [];
      for (let k = 0; k <= 48; k++) { const u = k / 48, r = u < 0.4 ? Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.4) / 0.4, 2))) : Math.pow(Math.cos((u - 0.4) / 0.6 * Math.PI / 2), 0.85); prof.push(new THREE.Vector2(Math.max(0.0001, r * Rm), (0.5 - u) * L)); }
      const hull = new THREE.LatheGeometry(prof, 56); hull.rotateZ(-Math.PI / 2);
      // The skin: fabric panels sewn along the length, each a little fuller in the middle than at its seams, and the
      // logo's two pale lines running nose to tail on each side.
      const sk = document.createElement('canvas'), bm = document.createElement('canvas'); sk.width = bm.width = 1024; sk.height = bm.height = 512;
      const g = sk.getContext('2d'), b = bm.getContext('2d'), panels = 20, pw = 1024 / panels;
      for (let k = 0; k < panels; k++) {
        const c = g.createLinearGradient(k * pw, 0, (k + 1) * pw, 0); c.addColorStop(0, '#6300cc'); c.addColorStop(0.06, '#7a00f2'); c.addColorStop(0.5, '#8a16ff'); c.addColorStop(0.94, '#7a00f2'); c.addColorStop(1, '#6300cc'); g.fillStyle = c; g.fillRect(k * pw, 0, pw + 1, 512);
        const d = b.createLinearGradient(k * pw, 0, (k + 1) * pw, 0); d.addColorStop(0, '#555'); d.addColorStop(0.12, '#c8c8c8'); d.addColorStop(0.5, '#fff'); d.addColorStop(0.88, '#c8c8c8'); d.addColorStop(1, '#555'); b.fillStyle = d; b.fillRect(k * pw, 0, pw + 1, 512);
      }
      [0.05, 0.95, 0.45, 0.55].forEach(u => { for (let y = 36; y < 470; y++) { const v = y / 512, a = Math.pow(Math.sin(Math.PI * (v - 0.07) / 0.85), 0.5), w = 26 * a; g.fillStyle = `rgba(238,224,255,${(0.92 * Math.min(1, a * 1.6)).toFixed(3)})`; g.fillRect(u * 1024 - w / 2, y, w, 1.5); } });
      const skin = new THREE.CanvasTexture(sk); skin.colorSpace = THREE.SRGBColorSpace; skin.anisotropy = 8; const bump = new THREE.CanvasTexture(bm);
      hullMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: skin, bumpMap: bump, bumpScale: 1.2, metalness: 0, roughness: 0.78, clearcoat: 0.05, clearcoatRoughness: 0.7, sheen: 0.35, sheenColor: 0xffc9a8, sheenRoughness: 0.8, transparent: true });   // coated fabric: matt, no hard shine
      ship.add(new THREE.Mesh(hull, hullMat));   // nose to the right, as in the logo
      const fin = new THREE.Shape(); fin.moveTo(0, 0); fin.lineTo(L * 0.2, 0); fin.lineTo(L * 0.07, L * 0.15); fin.lineTo(-L * 0.035, L * 0.15); fin.lineTo(-L * 0.02, 0);
      for (let k = 0; k < 4; k++) { const g = new THREE.ExtrudeGeometry(fin, { depth: L * 0.012, bevelEnabled: true, bevelThickness: L * 0.004, bevelSize: L * 0.004, bevelSegments: 2 }); g.translate(-L * 0.47, Rm * 0.22, -L * 0.006); g.rotateX(k * Math.PI / 2); ship.add(new THREE.Mesh(g, shipMat)); }
      const car = new THREE.CapsuleGeometry(L * 0.032, L * 0.13, 6, 14); car.rotateZ(Math.PI / 2); car.translate(L * 0.06, Rm * 1.0, 0); ship.add(new THREE.Mesh(car, shipMat));   // below: the drawing's y runs downwards
    }

    // The solid blimp's material learns four more things: glass, plain white, haze, and being hidden by the mountains.
    // Glass and the mountains both need to know which point of the wall's picture lies behind each pixel of the blimp,
    // so the shader repeats the wall's geometry.
    const blank = new THREE.DataTexture(new Uint8Array([255, 255, 255, 0]), 1, 1); blank.needsUpdate = true;
    const U = { uThin: { value: 0 }, uWipe: { value: 0 }, uWiping: { value: 0 }, uGlass: { value: 0 }, uWhite: { value: 0 }, uHaze: { value: 0 }, uOcc: { value: 0 }, uSun: { value: 0 }, uPearl: { value: 0 }, uMilky: { value: 0.62 }, uScreen: { value: blank }, uScr: { value: new THREE.Vector4(0, 0, 1, 1) }, uHalf: { value: 300 }, uReflect: { value: V6.photo9.reflect }, uSky: { value: blank }, uSkyBias: { value: 5 }, uSunCol: { value: new THREE.Vector3(1, 0.62, 0.56) }, uFade: { value: 1 }, uFilmOK: { value: 0 }, uTime: { value: 0 },
      uHazeCol: { value: new THREE.Color(V6.photo.hazeColour) }, uColA: { value: new THREE.Color('#f04bd0') }, uColB: { value: new THREE.Color('#ffd35a') },
      uFilm: { value: blank }, uFront: { value: blank }, uFrontB: { value: blank }, uFrontCropB: { value: new THREE.Vector4(0, 0, 1, 1) }, uShiftC: { value: 0 }, uOccB: { value: 0 }, uWallTex: { value: blank }, uWallCrop: { value: new THREE.Vector4(0, 0, 1, 1) }, uFilmCrop: { value: new THREE.Vector4(0, 0, 1, 1) }, uFrontCrop: { value: new THREE.Vector4(0, 0, 1, 1) },
      uRes: { value: new THREE.Vector2(1, 1) }, uBlimp: { value: new THREE.Vector2() }, uDpr: { value: 1 }, uPersp: { value: 1000 }, uR: { value: 1000 }, uBack: { value: 100 }, uArc: { value: 2 }, uCy: { value: 400 }, uWallH: { value: 400 },
      uLook: { value: 0 }, uM: { value: 0 }, uShiftA: { value: 0 }, uShiftB: { value: 0 }, uBend: { value: V6.glass.bend }, uMag: { value: V6.glass.magnify }, uMilk: { value: V6.glass.milk }, uEdge: { value: V6.glass.edge }, uSpread: { value: V6.glass.spread } };
    const HEAD = `
      varying vec3 vObjN; uniform float uThin; uniform float uPearl, uMilky, uWipe, uWiping; uniform sampler2D uScreen; uniform vec4 uScr; uniform float uSun, uHalf, uReflect, uSkyBias; uniform vec3 uSunCol; uniform sampler2D uSky; uniform float uGlass, uWhite, uHaze, uOcc, uFade, uFilmOK, uTime, uDpr, uPersp, uR, uBack, uArc, uCy, uWallH, uLook, uM, uShiftA, uShiftB, uBend, uMag, uMilk, uEdge, uSpread;
      uniform vec3 uHazeCol, uColA, uColB; uniform vec2 uRes, uBlimp; uniform vec4 uFilmCrop, uFrontCrop, uFrontCropB, uWallCrop; uniform float uShiftC, uOccB; uniform sampler2D uFrontB, uWallTex; uniform sampler2D uFilm, uFront;
      vec2 wallUV(vec2 fc, float slid) {
        vec2 p = vec2(fc.x / uDpr - uRes.x * 0.5, uRes.y - fc.y / uDpr - uCy);
        float xp = p.x / uPersp, a = atan(xp) + asin(clamp(xp * uBack / (uR * sqrt(1.0 + xp * xp)), -1.0, 1.0)), z = uR * cos(a) + uBack;
        return vec2((0.5 + (a + uLook) / uArc + slid - uM) / (1.0 - 2.0 * uM), 0.5 + p.y * z / (uPersp * uWallH));
      }
      vec3 filmAt(vec2 w) {
        vec3 wash = mix(uColA, uColB, clamp(w.x + 0.25 * sin(w.y * 4.0 + uTime * 0.7), 0.0, 1.0));
        if (uFilmOK < 0.5) return wash;
        w = clamp(w, 0.0, 1.0); return texture2D(uFilm, vec2(uFilmCrop.x + uFilmCrop.z * w.x, 1.0 - (uFilmCrop.y + uFilmCrop.w * w.y))).rgb;
      }`;
    const TAIL = `
      {
        vec3 col = gl_FragColor.rgb; float al = gl_FragColor.a;
        if (uGlass > 0.002) {
          vec3 n = normalize(normal); float rimF = pow(1.0 - abs(n.z), 2.2);
          float wall = uThin * (1.0 - smoothstep(0.10, 0.55, abs(normalize(vObjN).z))), face = 1.0 - wall;   // its thickness, seen when it is turned: clear glass, not a pale band
          vec2 fc = uBlimp + (gl_FragCoord.xy - uBlimp) * uMag;                    // thick glass: what is behind looks a little larger
          vec2 w = wallUV(fc, uShiftA) + vec2(-n.x, n.y) * uBend * (0.6 + 0.8 * rimF) * (1.0 - 0.85 * wall), sp = vec2(-n.x, n.y) * uBend * uSpread;
          vec3 g = vec3(filmAt(w + sp).r, filmAt(w).g, filmAt(w - sp).b);          // the colours part slightly at the edges, as in real glass
          g = mix(g, vec3(1.0), uMilk + uEdge * rimF * (1.0 - 0.93 * wall));
          vec3 hl = normalize(vec3(0.35, 0.55, 0.76)); float s1 = pow(max(dot(n, normalize(hl + vec3(0.0, 0.0, 1.0))), 0.0), 70.0), s2 = pow(max(dot(n, normalize(vec3(-0.6, -0.2, 0.75) + vec3(0.0, 0.0, 1.0))), 0.0), 40.0);
          g += vec3(1.0) * (0.85 * s1 + 0.3 * s2) * (1.0 - 0.7 * wall) + vec3(1.0) * 0.16 * smoothstep(0.5, 0.95, n.y) * face;
          col = mix(col, min(g, vec3(1.0)), uGlass);
        }
        if (uSun > 0.002) {                                                        // the sunset above and the blue valley below, softly mirrored in the skin
          // Its big shape first: the flat faces are shaded as if the whole blimp were rounded, so light rolls over it from nose to tail.
          vec2 q = (gl_FragCoord.xy - uBlimp) / (uHalf * uDpr); vec3 n = normalize(normalize(normal) + vec3(q.x * 0.55, q.y * 1.7, 0.0));
          float sun = dot(n, normalize(vec3(-0.5, 0.72, 0.48))), rimS = pow(1.0 - clamp(n.z, 0.0, 1.0), 1.8);
          vec3 env = texture2D(uSky, vec2(0.5 + n.x * 0.46, 1.0 - clamp(0.36 - n.y * 0.34, 0.03, 0.85)), uSkyBias).rgb;
          vec3 lit = mix(vec3(0.27, 0.12, 0.55), vec3(0.56, 0.17, 0.98), smoothstep(-0.35, 0.55, sun));      // blue-violet in shade, brand purple in light
          lit = mix(lit, uSunCol, 0.6 * smoothstep(0.5, 1.02, sun));                            // the low sun along its upper side
          lit += env * (0.10 + 0.5 * rimS) * uReflect; lit = mix(lit, env, 0.10);                              // the sky in its skin, and a little air between us and it
          col = mix(col, lit, uSun);
        }
        if (uPearl > 0.002) {                                                      // frosted white: a lit white body with the screen behind it showing softly through
          vec2 q = (gl_FragCoord.xy - uBlimp) / (uHalf * uDpr); vec3 n0 = normalize(normal), n = normalize(n0 + vec3(q.x * 0.55, q.y * 1.7, 0.0));
          float lightP = dot(n, normalize(vec3(-0.42, 0.74, 0.52))), rimP = pow(1.0 - clamp(n.z, 0.0, 1.0), 1.7), side = smoothstep(0.35, 0.95, 1.0 - abs(n0.z));
          vec2 suv = 0.5 + ((gl_FragCoord.xy - uScr.xy) / uScr.zw) * 0.86 - n.xy * vec2(0.10, 0.11);      // bent a little by the shape, as a thick frosted piece would
          vec3 thru = vec3(0.0); for (int k = 0; k < 8; k++) { float a = float(k) * 0.7854; thru += texture2D(uScreen, clamp(suv + vec2(cos(a), sin(a) * 0.72) * (mod(float(k), 2.0) < 0.5 ? 0.035 : 0.017), 0.01, 0.99)).rgb; } thru /= 8.0;
          vec3 body = mix(vec3(0.80, 0.78, 0.94), vec3(1.0), smoothstep(-0.25, 0.6, lightP));
          vec3 lit = mix(thru * 1.05 + 0.10, body, clamp(uMilky + 0.26 * smoothstep(0.0, 0.95, lightP) + 0.30 * rimP, 0.0, 1.0));
          lit = mix(lit, mix(thru, vec3(0.62, 0.55, 0.95), 0.35) * 0.95 + 0.10 * lightP, side * 0.62);          // its thickness, in the screen's own colour
          lit += pow(max(dot(n, normalize(vec3(-0.30, 0.66, 0.69))), 0.0), 34.0) * 0.55;
          col = mix(col, min(lit, vec3(1.0)), uPearl);
        }
        float wiped = smoothstep(uWipe - 10.0 * uDpr, uWipe + 10.0 * uDpr, gl_FragCoord.x);
        col = mix(col, vec3(1.0), max(uWhite, max(uWiping, 0.0) * (1.0 - wiped) + max(-uWiping, 0.0) * wiped));
        col = mix(col, uHazeCol, uHaze);
        if (uOccB > 0.5) {                                                       // where the light falls on it, it is a shadow: the wall's own colour and grain, with only a breath of shape
          vec2 w = wallUV(gl_FragCoord.xy, uShiftC); float lit = 0.0;
          if (w.x > 0.0 && w.x < 1.0) lit = texture2D(uFrontB, vec2(uFrontCropB.x + uFrontCropB.z * w.x, 1.0 - (uFrontCropB.y + uFrontCropB.w * w.y))).r;
          vec3 wallC = texture2D(uWallTex, vec2(clamp(uWallCrop.x + uWallCrop.z * w.x, 0.0, 1.0), 1.0 - (uWallCrop.y + uWallCrop.w * w.y))).rgb;
          // no form, no thickness, no light of its own: just the wall with the light taken away, a little thinner towards the far end
          // It belongs to the section, not to the light: from the moment it crosses this section's edge it is a shadow, on the dark wall as on the lit one,
          // and it stays one across the white gap beyond, until the next section's own edge turns it white.
          vec2 q = (gl_FragCoord.xy - uBlimp) / (uHalf * uDpr); float on = smoothstep(-0.004, 0.022, w.x) * (1.0 - max(-uWiping, 0.0) * wiped), bright = smoothstep(0.05, 0.55, lit), gap = smoothstep(0.995, 1.004, w.x);
          vec3 sh = mix(wallC * mix(vec3(0.30, 0.25, 0.20), vec3(0.90, 0.80, 0.66), bright), vec3(0.60, 0.42, 0.20), gap);
          col = mix(col, sh, on); al *= mix(1.0, mix(0.80, 0.76 - 0.12 * smoothstep(-0.8, 1.0, q.x), bright), on);
        }
        if (uOcc > 0.002) {
          vec2 w = wallUV(gl_FragCoord.xy, uShiftB); float a = 0.0;
          if (w.x > 0.0 && w.x < 1.0 && w.y > 0.0 && w.y < 1.0) a = texture2D(uFront, vec2(uFrontCrop.x + uFrontCrop.z * w.x, 1.0 - (uFrontCrop.y + uFrontCrop.w * w.y))).a;
          al *= 1.0 - uOcc * smoothstep(0.3, 0.7, a);
        }
        gl_FragColor = vec4(col, al * uFade);
      }`;
    material.transparent = true;
    material.onBeforeCompile = sh => { Object.assign(sh.uniforms, U); sh.vertexShader = 'varying vec3 vObjN;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vObjN = normal;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + HEAD).replace('#include <dithering_fragment>', '#include <dithering_fragment>\n' + TAIL); };
    outlineMat.transparent = true; outlineMat.onBeforeCompile = sh => { sh.uniforms.uWipe = U.uWipe; sh.uniforms.uWiping = U.uWiping; sh.uniforms.uDpr = U.uDpr; const at = sh.fragmentShader.lastIndexOf('}');
      sh.fragmentShader = 'uniform float uWipe, uWiping, uDpr;\n' + sh.fragmentShader.slice(0, at) + 'gl_FragColor.a *= 1.0 - max(uWiping, 0.0) * smoothstep(uWipe - 10.0 * uDpr, uWipe + 10.0 * uDpr, gl_FragCoord.x);\n}'; }; outlineMat.needsUpdate = true;
    const U2 = Object.assign({}, U, { uWiping: { value: 0 }, uSun: { value: 0 }, uPearl: { value: 0 }, uFade: { value: 0 }, uWhite: { value: 0 }, uGlass: { value: 0 } });   // the airship fades and whitens on its own
    hullMat.onBeforeCompile = shipMat.onBeforeCompile = sh => { Object.assign(sh.uniforms, U2); sh.vertexShader = 'varying vec3 vObjN;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vObjN = normal;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + HEAD).replace('#include <dithering_fragment>', '#include <dithering_fragment>\n' + TAIL); };
    const frontTex = new THREE.TextureLoader().load(PHOTO6_FRONT, tx => { U.uFront.value = tx; });
    const storyMask = new THREE.TextureLoader().load(STORY.mask), storySky = new THREE.TextureLoader().load(STORY.dark);
    let skyTex = null, placeTex = null, screenTex = null; const backPhoto = () => { if (!skyTex) skyTex = new THREE.TextureLoader().load(PHOTO6_BACK, tx => { U.uSky.value = tx; }); };
    let glassVid = null, glassBad = false;
    const IDX = Object.fromEntries(SECTIONS.map((S, i) => [S.name, i]));
    function glassFilm() {                                    // the Colour film again, in a form the blimp can be drawn with
      if (glassVid || glassBad) return;
      glassVid = document.createElement('video'); glassVid.muted = true; glassVid.loop = true; glassVid.playsInline = true; glassVid.crossOrigin = 'anonymous'; glassVid.preload = 'auto';
      glassVid.onerror = () => { glassBad = true; };          // if the film cannot be read this way, the glass shows a wash of the section's colours instead
      glassVid.src = SITE + SECTIONS[IDX.Colour].video;
      U.uFilm.value = new THREE.VideoTexture(glassVid);
    }
    const v6 = { on: false, heldFor: -1, skyAt: 0, idle: 1 };
    const smooth = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
    const wallGeo = () => { const m = (ROOM.margin || 0) / ROOM.strips; return { m, span: 1 - 2 * m, A: ROOM.arc * Math.PI / 180, back: R * ROOM.eyeBack, look: (still ? 0 : lookX * ROOM.lookAround) * Math.PI / 180 }; };
    // The part of a picture the wall shows (it is cropped to cover the band), as shares of the picture.
    const cropOf = (sw, sh) => { const G = wallGeo(), asp = R * G.A * G.span / wallH; let cw = sw, ch = sh; if (sw / sh > asp) cw = sh * asp; else ch = sw / asp; cw *= 0.988; return { x0: (sw - cw) / 2 / sw, y0: (sh - ch) / 2 / sh, w: cw / sw, h: ch / sh }; };
    // Where a point of a picture is on screen right now. p, v: 0..1 across and down the part on show. slid: how far that picture has slid along the wall.
    function wallPoint(p, v, slid) {
      const G = wallGeo(), a = (G.m + p * G.span - slid - 0.5) * G.A + G.look, z = R * Math.cos(a) + G.back;
      return { x: innerWidth / 2 + persp * R * Math.sin(a) / z, y: innerHeight * ROOM.centreY + (v - 0.5) * wallH * persp / z, perPicture: persp / z * R * G.A * G.span };
    }
    // Options 9 and 10: where the Motion film's own blimp is at any moment, measured from the film: seconds, centre across, width (shares of the frame)
    const MARKS = [[0, .395, .061], [.08, .409, .075], [.16, .435, .100], [.24, .447, .1125], [.32, .4505, .122], [.48, .457, .135], [.72, .4600, .1410], [.8, .4602, .1420], [.95, .4602, .1422], [1.28, .4575, .1425], [1.44, .459, .1427], [1.52, .465, .1427], [1.6, .478, .1427], [1.68, .447, .1427], [1.76, .373, .1427], [1.84, .328, .1427], [1.92, .2995, .1427], [2, .2896, .1427], [2.2, .279, .1427], [3.3, .279, .1427], [3.4, .260, .1427], [3.6, .2995, .1427], [3.8, .4635, .1427], [4, .594, .072], [4.06, .5995, .097], [4.18, .594, .119], [4.24, .584, .1167], [4.36, .543, .081], [4.48, .471, .033], [4.54, .45, .02], [5.02, .45, .02], [5.08, .445, .0635], [5.2, .395, .061]];
    FILM9.where = s => { let k = 1; while (k < MARKS.length - 1 && MARKS[k][0] < s) k++; const a = MARKS[k - 1], b = MARKS[k], f = clamp01((s - a[0]) / (b[0] - a[0])); return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; };
    function filmPose(slid, when, across) {
      const M = V6.motionMark, el = media[SECTIONS.length - 1], vid = el && el.tagName === 'VIDEO' && el.videoWidth ? el : null, C = cropOf(vid ? vid.videoWidth : M.film[0], vid ? vid.videoHeight : M.film[1]);
      const s = when !== undefined ? when : !vid || FILM9.waiting ? FILM9.land : FILM9.left !== undefined && from === SECTIONS.length - 1 && turn < 1 ? FILM9.left : vid.currentTime, at = FILM9.where(s), mx = across !== undefined ? across : at[0], mw = at[1];
      const P = wallPoint((mx - C.x0) / C.w, (0.4676 - C.y0) / C.h, slid); if (when === undefined) FILM9.mark = [mx, 0.4676, mw];
      return { film: P.perPicture / C.w, x: P.x, y: P.y, gk: mw / C.w * P.perPicture / blimpPx };
    }
    function markPose(i, slid, pop) {                         // the film's own blimp mark: where it is on screen, and how big
      const M = i === 0 ? V6.logoMark : V6.motionMark, el = media[i], vid = el && el.tagName === 'VIDEO' && el.videoWidth ? el : null, C = cropOf(vid ? vid.videoWidth : M.film[0], vid ? vid.videoHeight : M.film[1]);
      const late = M.lateX && vid && vid.currentTime > 1.9 && vid.currentTime < 4.95;   // later in the Motion film the mark has moved left to make room for the word
      const P = wallPoint(((pop ? M.popX : late ? M.lateX : M.x) - C.x0) / C.w, ((pop ? M.popY : M.y) - C.y0) / C.h, slid);
      return { x: P.x, y: P.y, gk: M.w / C.w * P.perPicture / blimpPx, tall: M.tall || 1 };
    }
    const sunCol = new THREE.Color(V6.photo.sun), shadeCol = new THREE.Color(V6.photo.shade), skyCol = new THREE.Color(V6.photo.sky), ink7 = new THREE.Color(INK), inkT = new THREE.Color(V6.glyph.ink);
    function frame6(now, dt, t) {
      v6.on = true;
      const W = innerWidth, H = innerHeight, moving = turn < 1 && from !== current, e = moving ? easeInOut(turn) : 1, slide = 1.06 * turnDir, last = SECTIONS.length - 1;
      const slid = i => !moving ? 0 : i === from ? e * slide : i === current ? -(1 - e) * slide : 0;
      // How far the change has gone. Leaving Logo the blimp holds on to the film's mark for a moment before it lifts.
      let wb = e; if (moving && from === 0) wb = smooth(0.04, 0.82, e); else if (moving && current === 0) wb = smooth(0.18, 0.96, e);
      if (current !== IDX.Photography && !(moving && from === IDX.Photography)) v6.skyAt = t; else if (moving && current === IDX.Photography && e < 0.5) v6.skyAt = t;
      // Brand Story: the blimp waits in the book until the wall has nearly come round, then takes its path. Coming back from Motion it is already in its place.
      const ST = IDX['Brand Story'], toStory = moving && current === ST && turnDir > 0;
      if (current === ST && moving) story.since = turnDir < 0 ? -1e9 : turn < STORY.starts ? t : story.since; else if (current === ST && still) story.since = -1e9;
      if (current === ST || (moving && from === ST)) story.k = clamp01((t - story.since) / (STORY.seconds * SLOW));
      const wa = 1 - wb, homeX = W / 2 + lookX * W * 0.012, ppu = blimpPx / 3.4;
      const poseOf = i => {
        const name = SECTIONS[i].name, P = { x: homeX, y: H / 2, gk: 1, flat: 1, white: 0, glass: 0, solid: 0, ship: 0, photo: 0, sWhite: 0, haze: 0, occ: 0, line: 0, lw: 1, lz: 0, lr: 0, lg: 0, lb: 0, glyph: 0, sway: 1, shadow: 0, lift: 1, sun: 0, pearl: 0, face: 0, spin: 0, lean: 1, tall: 1 };
        const ink = c => ({ lr: c.r, lg: c.g, lb: c.b });
        if (i === last) Object.assign(P, filmPose(slid(i)), { solid: 1, flat: 0.03, white: 1, sway: 0, lift: 0 });   // the flat white mark, as on Logo
        else if (name === 'Iconography') {                     // an icon inside its keylines: at rest its furthest point (the tip of the tail) and half its line sit just within the circle; it only leaves it when it turns to the cursor
          const lw = 4.2, w = (CARDS9.blimp * W / 2 - lw / 2 - 1) / ICON_FIT.reach; Object.assign(P, { x: W / 2 + ICON_FIT.x * w, y: H * ROOM.centreY + ICON_FIT.y * w, gk: w / blimpPx, line: 1, lw, sway: 0, lift: 0 }, ink(ink7));
        }
        else if (name === 'Layout') {          // a frosted white blimp in front of the middle screen, drifting slowly nearer and back
          poster.near = Math.sin(t * Math.PI * 2 / POSTER.breath); const F = POSTER, M = posterBox(F.mid), Q = wallPoint((M.x + M.w / 2) / 1704, (M.y + M.h * F.at) / 716, 0);
          Object.assign(P, { x: Q.x, y: Q.y, gk: F.blimp * M.w / 1704 * Q.perPicture / blimpPx * (1 + F.near * poster.near), solid: 1, pearl: 1, sway: 0.6, lift: 0.5 });
        }
        else if (name === 'Photography') {      // the Colour blimp, solid purple, rising behind the peaks in the photograph's own light and coming slowly nearer
          const F = V6.photo9, u = 1 - Math.exp(-Math.max(0, t - v6.skyAt) / F.seconds), Q = wallPoint(F.from[0] + (F.to[0] - F.from[0]) * u, F.from[1] + (F.to[1] - F.from[1]) * u, 0);
          Object.assign(P, { x: Q.x, y: Q.y, gk: F.from[2] + (F.to[2] - F.from[2]) * u, solid: 1, sun: 1, occ: 1, sway: 0.55, lift: 0.25 });
        }
        else if (i === 0) Object.assign(P, markPose(i, Math.max(-0.05, Math.min(0.05, slid(i)))), { solid: 1, flat: 0.03, white: 1, sway: 0, lift: 0 });
        else if (i === last) {                                // arriving, it aims for the spot the film bursts from; leaving, it comes out of the mark
          const arriving = moving && i === current, M = arriving ? markPose(i, 0, true) : markPose(i, slid(i));
          Object.assign(P, M, { gk: M.gk * (arriving ? 0.3 : 0.9), ship: 1, sWhite: 1, sway: 0, lift: 0 });
        }
        else if (name === 'Brand Story') {
          const q = storyPath(story.k), rest = smooth(0.6, 1, story.k), C = cropOf(STORY.w, STORY.h), x = q.p + (lookX * STORY.follow[0] + 0.004 * Math.sin(t * 0.37)) * rest, v = q.v + (lookY * STORY.follow[1] + 0.008 * Math.sin(t * 0.5)) * rest, Q = wallPoint((x - C.x0) / C.w, (v - C.y0) / C.h, 0);
          const edge = 1;      // once round, on the spot; its lean eases out before it is edge-on and in again after, so its far side never shows
          Object.assign(P, { x: Q.x, y: Q.y, gk: q.gk, solid: 1, sun: 1, occ: 1, flat: 0.02, face: 0.46 + lookX * STORY.swing * rest, sway: 0.5, lift: 0.15 * rest, spin: 0, lean: edge });
          story.x = x; story.y = v; story.size = blimpPx * q.gk / Q.perPicture * C.w * 2240; 
        }
        else if (name === 'Colour') Object.assign(P, { solid: 1, glass: 1, shadow: 0.5, flat: 0.55 });
        else if (name === 'Typography') Object.assign(P, { line: 1, lw: V6.glyph.line, glyph: 1 }, ink(inkT));
        else if (name === 'Photography') { const F = V6.photo, Q = wallPoint(F.u + F.drift * Math.sin(t * Math.PI * 2 / F.seconds), F.v, 0); Object.assign(P, { x: Q.x, y: Q.y, gk: F.size, ship: 1, haze: F.haze, occ: 1, sway: 0.6, lift: 0.3 }); }
        return P;
      };
      // Between the five middle screens the blimp flips, as in the other options: it turns edge-on, and at that instant
      // one kind of blimp is swapped for the next, so nothing is ever seen half-faded. Where it is and how big follow the whole turn.
      const mid = moving && !bare(from) && !bare(current), back10 = turnDir < 0 && moving, flips = back10, ws = mid ? (flips ? smooth(0.47, 0.53, e) : smooth(0.4, 0.6, e)) : wb, glide = { tall: 1, x: 1, y: 1, gk: 1, sway: 1, lift: 1 };
      if (from === last && turn < 1) leaveMotion(media[last]);
      const A = poseOf(from), B = poseOf(current), P = {};
      // between Iconography and Photography the outline does the travelling and the airship is swapped in where it will stay, so it is never seen sliding sideways
      const gb = mid && current === IDX.Photography ? smooth(0, 0.42, e) : mid && from === IDX.Photography ? smooth(0.58, 1, e) : wb;
      for (const k in B) P[k] = glide[k] ? A[k] * (1 - gb) + B[k] * gb : A[k] * (1 - ws) + B[k] * ws;
      // Each kind of blimp (solid, airship, outline) keeps its own look while it fades in or out; only like blends with like.
      const own = (by, keys, pa, pb) => { const s = A[by] * pa + B[by] * pb; if (s > 0.001) keys.forEach(k => { P[k] = (A[k] * A[by] * pa + B[k] * B[by] * pb) / s; }); };
      own('solid', ['glass', 'white', 'flat', 'sun', 'pearl', 'occ'], 1 - ws, ws); own('ship', ['haze', 'occ', 'sWhite'], 1 - ws, ws); own('line', ['lw', 'lz', 'lr', 'lg', 'lb'], wa, wb);   // the outline's weight and colour change through the whole turn
      let show = 1, turnMore = 0, flown = false, wipe = null, wipeSide = 1;   // wipe: where across the screen it changes its look; wipeSide: 1 = white to the left of that, -1 = white to the right                             // on Logo and Motion at rest the film's own mark is the blimp
      if (mid && flips) turnMore = (e < 0.5 ? e : e - 1) * Math.PI * turnDir;
      // Option 7: no flip. Going on, the blimp heads out towards you and settles back as the next one, nose dipped a little; going back it stays put.
      if (mid && back10) P.nod = smooth(0.3, 1, Math.abs(2 * e - 1));                  // the resting lean eases out before the edge-on instant and back in after it, so the far side never shows
      let nose = 0; if (mid && !flips && turnDir > 0) { const out = Math.sin(Math.PI * e); P.gk *= 1 + V6.surge * out; nose = V6.nose * out; }
      if (!moving) show = bare(current) ? 0 : 1; else if (toStory && from === IDX.Photography) {
        // One flight: up from behind the ridge and on, while the mountains leave and the colour comes in round it. The same purple blimp all the way.
        const t9 = smooth(0.05, 1, turn), u9 = 1 - t9; ['x', 'y', 'gk', 'sway', 'lift', 'face'].forEach(k => { P[k] = A[k] * u9 + B[k] * t9; }); nose = 0; P.flat = 1 - 0.98 * smooth(0.12, 0.40, turn); P.solid = 1; P.sun = 1; P.occ = 1; P.line = 0; P.spin = B.spin; P.lean = B.lean;
      } else if (bare(from) && bare(current)) {
        show = 0; const lo = media[0], mo = media[last]; if (FILM9.ride) {                          // both films stand still while the wall turns; Motion's waits at the moment its blimp faces us
          if (lo && lo.tagName === 'VIDEO' && !lo.paused) lo.pause(); if (mo && mo.tagName === 'VIDEO') { if (!mo.paused) mo.pause(); if (current === last && mo.readyState >= 1 && !mo.seeking && Math.abs(mo.currentTime - FILM9.land) > 0.03) try { mo.currentTime = FILM9.land; } catch (_) {} }
          dirty = true;
        }
      }
      else if (from === 0 || current === 0) {
        // Logo and Colour. The white mark peels off the film, thickens, swings round once on its way to the middle and
        // clears from white through frosted to clear glass. It is glass underneath the whole way, so no other colour shows.
        const k = from === 0 ? wb : wa; P.glass = from === 0 ? B.glass : A.glass;
        P.flat = 0.03 + 0.97 * smooth(0.12, 0.62, k); P.white = 1 - smooth(0.3, 0.95, k); turnMore = back10 ? (e < 0.5 ? e : e - 1) * Math.PI * turnDir : -0.62 * Math.sin(Math.PI * smooth(0.08, 0.95, k)) * turnDir; if (back10) P.white = smooth(0.47, 0.53, e);
        { const el = media[0]; if (el && el.tagName === 'VIDEO' && !el.paused) el.pause(); }                    // the film waits while the wall turns, so the photo does not change under it
        P.gk *= 1 + 0.07 * Math.sin(Math.PI * Math.min(1, k * 3.2));
        show = 1;                                           // the film's own mark is painted out for the whole of this change, so ours is there from the first instant
      } else if (mid && !back10 && ((from === IDX.Iconography && current === IDX.Photography) || (from === IDX.Photography && current === IDX.Iconography))) {
        // Option 10, Iconography and Photography: it stays the icon, white with its black line, for as long as it is over the icon page, and glides
        // in one straight line to its place behind the ridge. It turns purple exactly where the edge of the mountain photo passes over it. Coming back is the same, the other way.
        const going = current === IDX.Photography, q = going ? turn : 1 - turn, I = going ? A : B, S = going ? B : A, t9 = smooth(0, 0.66, q), u9 = 1 - t9;
        ['x', 'y', 'gk', 'sway', 'lift'].forEach(k => { P[k] = I[k] * u9 + S[k] * t9; }); nose = 0;
        const edge = wallPoint(0, 0.5, slid(IDX.Photography)).x, half = blimpPx * P.gk * 0.55; wipe = edge;
        P.solid = 1; P.line = edge > P.x - half - 12 ? 1 : 0; P.sun = 1; P.white = 0; P.pearl = 0; P.glass = 0; P.flat = 0.03 + 0.97 * smooth(0.30, 0.85, q); P.occ = 1; P.nod = t9 * t9;
      } else if (from === last || current === last) {
        // Options 9 and 10, Photography and Motion. It glides out from behind the ridge as the wall turns
        // and lands, white, on the film's own blimp; the film waits at the moment its blimp stands still and
        // carries on from there. Coming back is the same flight the other way: off the film's blimp, and down behind the ridge.
        const going = current === last, q = going ? turn : 1 - turn, F = going ? B : A, S = going ? A : B, sky = (going ? from : current) === IDX.Photography || (going ? from : current) === ST, el = media[last], mixy = (a, b, k) => a + (b - a) * k;
        // a straight line from behind the ridge to the film's blimp, one steady glide with no rise, no swell and no nod; and exactly the same line back
        const t9 = sky ? smooth(0.22, 1, q) : q * q * (3 - 2 * q), u9 = 1 - t9, fly = !going && fly9.ready ? flyIn(FILM9.left) : -1;
        // left while the film's blimp is turned away or far off: it first comes round to face us, in the film's own frames, already on its way
        const share = fly < 0 ? 0 : Math.min(FLY9.most, (flyLong - fly) / (FLY9.speed * ROOM.turnSeconds)), u = fly < 0 ? 0 : fly + (flyLong - fly) * Math.min(1, turn / share), flying = fly >= 0 && turn < share, frame = flying ? fly9.list[Math.min(fly9.list.length - 1, Math.round(u / FLY9.step))] : null;
        const rest = fly < 0 ? filmPose(0) : filmPose(0, flying ? flyOut(u) : FLY9.face, frame ? frame.x : undefined), full = fly < 0 ? rest : filmPose(0, FLY9.face), whiten = fly < 0 ? smooth(0.24, 0.52, q) : smooth(Math.max(0.08, Math.min(0.24, 0.72 - share)), Math.min(0.52, 1 - share), q);
        P.x = mixy(S.x, rest.x, t9); P.y = mixy(S.y, rest.y, t9); P.gk = mixy(S.gk, full.gk, t9); P.sway = S.sway * u9; P.lift = S.lift * u9;
        // it stays behind the mountains for as long as it is over the photo, purple in its light, and is white only on the Motion screen: the edge of that screen, passing over it, makes the change
        if (sky) { wipe = wallPoint(0, 0.5, slid(last)).x; wipeSide = -1; P.solid = 1; P.sun = 1; P.white = 0; P.flat = S === (going ? A : B) && (going ? from : current) === ST ? 0.03 : 0.03 + 0.97 * (1 - smooth(0.55, 0.95, q)); P.occ = 1; P.nod = u9; }
        if (back10 && sky && !frame) { const f = clamp01((turn - share) / (1 - share)), g = f < 0.5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2; turnMore = (g < 0.5 ? g : g - 1) * Math.PI * turnDir; P.nod = u9 * smooth(0.3, 1, Math.abs(2 * g - 1)); }
        show = frame ? 0 : 1; if (frame) { flown = true; flyShow(frame, P.x, P.y, FLY9.w / 1920 * rest.film * P.gk / full.gk, wallPoint(0, 0.5, slid(last)).x); }
        if (el && el.tagName === 'VIDEO') { if (!el.paused) el.pause(); el.playbackRate = 1; if (going) { FILM9.waiting = true; if (el.readyState >= 1 && !el.seeking && Math.abs(el.currentTime - FILM9.land) > 0.03) try { el.currentTime = FILM9.land; } catch (_) {} } else FILM9.waiting = false; }
        dirty = true;
      }
      if (!moving && current === 0 && media[0] && media[0].paused && media[0].play) media[0].play().catch(() => {});
      // Landed: our blimp stays until the film really is at the moment where its own stands in the same place; then the film shows and plays on from there
      if (!moving && current === last && FILM9.waiting) {
        const el = media[last]; if (el && el.tagName === 'VIDEO') {
          if (!el.paused) el.pause(); const F = filmPose(0); Object.assign(P, { x: F.x, y: F.y, gk: F.gk, solid: 1, white: 1, flat: 0.03, sway: 0, lift: 0, tall: 1 });
          if (el.readyState >= 2 && !el.seeking && Math.abs(el.currentTime - FILM9.land) <= 0.03) { if (!FILM9.shown) FILM9.shown = 1; else { FILM9.waiting = false; FILM9.shown = 0; el.play().catch(() => {}); } }
          else if (el.readyState >= 1 && !el.seeking) try { el.currentTime = FILM9.land; } catch (_) {}
          show = FILM9.waiting && !(FILM9.ride && FILM9.hold) ? 1 : 0; dirty = true;
        }
      } else if (!moving && current === last && media[last] && media[last].paused && media[last].play) media[last].play().catch(() => {});
      if (!moving && !media[last] && t - (v6.since || (v6.since = t)) > 1.5) mediaFor(last);        // the Motion film is fetched early, so that it is there however you get to it
      if (media[last] && media[last].tagName === 'VIDEO') motionReady(media[last]);
      if (!moving && v6.heldFor > 0) { v6.heldFor = -1; const el = media[last]; if (el && el.tagName === 'VIDEO') el.playbackRate = 1; }

      if (!flown) flyShow(null);
      // in Iconography's card the blimp turns with the card, and rides a little in front of it
      const lean = TILT9.turn * Math.PI / 180, leanX = tilt9.x * lean, leanY = tilt9.y * lean, ahead = CARDS9.blimp * W * 1.2 * TILT9.blimp; P.x += slip9(tilt9.x) * ahead; P.y += slip9(tilt9.y) * ahead;
      const lift = Math.sin(t * 0.6), holding = drag.k >= 0 ? 0.15 : 1;
      v6.idle += ((turn < 1 ? 0.3 : 1) - v6.idle) * (1 - Math.exp(-dt * 2.2));                    // the idle sway calms down for a change of section and comes back slowly; it never switches
      group.rotation.set((Math.sin(t * 0.22) * BLIMP.swayPitch * P.sway + pitch * P.sway) * holding + nose + leanY + V6.photo9.dip * P.lean * (P.sun + P.pearl) * (P.nod === undefined ? 1 : P.nod), (Math.sin(t * 0.35) * BLIMP.swayYaw * v6.idle * holding * P.sway + yaw * P.sway) + turnMore + leanX + (P.face * (P.nod === undefined ? 1 : P.nod)) * P.lean + P.spin + V6.photo9.turn * P.lean * (P.sun + P.pearl * 0.5) * (P.nod === undefined ? 1 : P.nod), 0, 'YXZ');
      group.position.set((P.x - homeX) / ppu, -(P.y - H / 2) / ppu + lift * BLIMP.float * P.lift, 0);
      const sz = s0 * P.gk; group.scale.set(sz, -sz * P.tall, sz * (P.solid > 0.5 ? P.flat : 1));
      camera.setViewOffset(W, H, -lookX * W * 0.012, H * BLIMP.y, W, H); camera.updateProjectionMatrix();

      const storyLit = (current === ST ? !moving || e > 0.5 : moving && from === ST && e < 0.5);
      { const here = current === ST ? (moving ? smooth(0.45, 1, turn) : 1) : 1 - smooth(0, 0.4, turn); story.seen = here; story.open = current === ST ? smooth(0, 0.8, story.k) : 1; if (current === ST || (moving && from === ST)) dirty = true; }
      U.uWiping.value = wipe === null ? 0 : wipeSide; U.uWipe.value = (wipe || 0) * renderer.getPixelRatio(); U.uGlass.value = P.glass; U.uThin.value = 1; U.uWhite.value = P.white; U.uHaze.value = P.haze; U.uOcc.value = current === IDX.Photography || (moving && from === IDX.Photography) ? P.occ : 0; U.uSun.value = P.sun; U.uPearl.value = P.pearl;
      if (P.pearl > 0.01 && poster.screen) {
        if (!screenTex) { screenTex = new THREE.CanvasTexture(poster.screen); screenTex.generateMipmaps = false; screenTex.minFilter = THREE.LinearFilter; } screenTex.needsUpdate = true; U.uScreen.value = screenTex;
        const M = posterView(), my = (M.y + M.h / 2) / 716, dp = renderer.getPixelRatio(), s = slid(IDX.Layout), a = wallPoint(M.x / 1704, my, s), b = wallPoint((M.x + M.w) / 1704, my, s), c = wallPoint((M.x + M.w / 2) / 1704, M.y / 716, s), d = wallPoint((M.x + M.w / 2) / 1704, (M.y + M.h) / 716, s);
        U.uScr.value.set((a.x + b.x) / 2 * dp, (H - (c.y + d.y) / 2) * dp, Math.max(1, (b.x - a.x) * dp), Math.max(1, (d.y - c.y) * dp));
      } U.uHalf.value = Math.max(1, blimpPx * P.gk / 2); if (P.sun > 0.01) {
        const inPortal = poster.light && (current === IDX.Layout ? e > 0.5 || !moving : from === IDX.Layout && e <= 0.5);
        if (inPortal) { if (!placeTex) placeTex = new THREE.CanvasTexture(poster.light); placeTex.needsUpdate = true; U.uSky.value = placeTex; U.uSkyBias.value = 0; U.uSunCol.value.set(0.76, 0.52, 1); }
        else if (storyLit && storySky.image) { U.uSky.value = storySky; U.uSkyBias.value = 6; U.uSunCol.value.set(1, 0.72, 0.5); }
        else { backPhoto(); if (skyTex.image) U.uSky.value = skyTex; U.uSkyBias.value = 5; U.uSunCol.value.set(1, 0.62, 0.56); }
      } U.uFade.value = P.solid * show; U.uTime.value = t;
      U2.uWhite.value = P.sWhite; U2.uFade.value = P.ship * show;
      solid.visible = U.uFade.value > 0.004; ship.visible = U2.uFade.value > 0.004;
      // The airship never backs up. Its place in the sky is to the right of everything it flies from, so it always arrives
      // nose first; it only hovers there; and for the one leftward trip, the dive into Motion, it comes about as it dives.
      ship.rotation.y = moving && current === last && from === IDX.Photography ? Math.PI * smooth(0.04, 0.5, wb) : 0;
      if ((current === IDX.Iconography || current === IDX.Layout || (moving && (from === IDX.Iconography || from === IDX.Layout)))) dirty = true;
      const line = P.line * show;
      // the outline comes and goes by its weight, never by going see-through: a thick see-through line shows every joint
      outline.visible = line > 0.01 && P.lw > 0.25; outlineMat.opacity = 1; outlineMat.linewidth = P.lw * Math.min(1, line * 1.15); outlineMat.color.setRGB(P.lr, P.lg, P.lb); outline.position.z = P.lz * bd / 2;
      glyph.visible = P.glyph > 0.01; if (glyph.visible) glyphMats.forEach(q => { q.m.opacity = q.o * smooth(0.3, 1, P.glyph); });
      lineMats.forEach(m => m.resolution.set(W, H));
      if (P.glyph < 0.99 && drag.k >= 0) letGo();
      springGlyph(dt);

      const G = wallGeo(), dpr = renderer.getPixelRatio();
      U.uRes.value.set(W, H); U.uDpr.value = dpr; U.uPersp.value = persp; U.uR.value = R; U.uBack.value = G.back; U.uArc.value = G.A; U.uCy.value = H * ROOM.centreY; U.uWallH.value = wallH; U.uLook.value = -G.look; U.uM.value = G.m;
      U.uShiftA.value = slid(IDX.Colour); U.uShiftB.value = slid(IDX.Photography); U.uBlimp.value.set(P.x * dpr, (H - P.y) * dpr);
      if (P.glass > 0.01 && P.solid > 0.01) {
        glassFilm();
        if (glassVid && glassVid.paused && !glassBad) { const w = media[IDX.Colour]; if (w && w.tagName === 'VIDEO' && Math.abs(glassVid.currentTime - w.currentTime) > 0.2) { try { glassVid.currentTime = w.currentTime; } catch (_) {} } glassVid.play().catch(() => {}); }
      } else if (glassVid && !glassVid.paused) glassVid.pause();
      const filmOK = glassVid && !glassBad && glassVid.readyState >= 2 && glassVid.videoWidth; U.uFilmOK.value = filmOK ? 1 : 0;
      if (filmOK) { const C = cropOf(glassVid.videoWidth, glassVid.videoHeight); U.uFilmCrop.value.set(C.x0, C.y0, C.w, C.h); }
      const storyOn = (current === ST || (moving && from === ST)); U.uOccB.value = storyOn && storyMask.image && storySky.image ? 1 : 0;
      if (storyOn) { const C = cropOf(STORY.w, STORY.h), k = story.big; U.uFrontB.value = storyMask; U.uWallCrop.value.set(C.x0, C.y0, C.w, C.h); if (storySky.image) U.uWallTex.value = storySky; U.uShiftC.value = slid(ST); U.uFrontCropB.value.set(0.5 + (C.x0 - 0.5 - story.dx / STORY.px) / k, 0.5 + (C.y0 - 0.5 - story.dy / (STORY.px * STORY.h / STORY.w)) / k, C.w / k, C.h / k); }
      { const px = storyOn ? STORY.soft * W * (current === ST ? (moving ? smooth(0.42, 0.75, turn) : 1) : 1 - smooth(0.32, 0.6, turn)) : 0, want = px > 0.05 ? `blur(${px.toFixed(2)}px)` : ''; if (canvas.style.filter !== want) canvas.style.filter = want; }
      if (frontTex.image && frontTex.image.width) { const C = cropOf(frontTex.image.width, frontTex.image.height); U.uFrontCrop.value.set(C.x0, C.y0, C.w, C.h); }

      // Light and shadow as in option 5: the wall lights the blimp, and the solid blimp shades the wall.
      wallL.intensity = wallR.intensity = DEPTH.wallLight; rim.intensity = 1.15 * DEPTH.ownLight; candy.intensity = 14 * DEPTH.ownLight;
      sideColour(0, wallL.color); sideColour(1, wallR.color); amb.color.copy(wallL.color).lerp(wallR.color, 0.5).lerp(white, 1 - DEPTH.tint);
      { const F = V6.photo, sun = Math.max(P.ship * (1 - P.sWhite), P.sun * P.solid);     // how much of the photograph's own light is on it
        key.intensity = 1.6 * (1 - 0.8 * sun); rim.intensity *= 1 - sun; candy.intensity *= 1 - sun;
        if (sun > 0.01) { wallL.color.lerp(sunCol, sun); wallL.intensity += (F.sunLight - wallL.intensity) * sun; wallR.color.lerp(shadeCol, sun); wallR.intensity += (F.shadeLight - wallR.intensity) * sun; amb.color.lerp(skyCol, sun); } }
      canvas.style.opacity = 1;
      const shade = P.shadow * show * P.solid * smooth(0.3, 1, P.flat);
      $('ground').style.visibility = shade > 0.02 ? 'visible' : 'hidden'; screenEl.style.setProperty('--groundA', ((0.8 - 0.14 * lift) * shade).toFixed(3));
      if (shade > 0.02) {
        const cw = blimpPx * P.gk * DEPTH.shadowSize * CAST_W, turnW = Math.max(0.25, Math.abs(Math.cos(group.rotation.y)));
        cast.style.width = cw.toFixed(1) + 'px'; cast.style.height = (cw * 0.8).toFixed(1) + 'px'; cast.style.opacity = (DEPTH.shadow * shade).toFixed(3);
        cast.style.transform = `translate(${(-cw / 2 + (P.x - homeX) + W * DEPTH.shadowOffset[0] + lookX * W * 0.02).toFixed(1)}px, ${(P.y - H / 2 + H * (0.505 + DEPTH.shadowOffset[1]) - cw * 0.4 - lift * BLIMP.float * ppu * 0.5).toFixed(1)}px) scaleX(${turnW.toFixed(3)})`;
      } else cast.style.opacity = 0;
    }
    function fit() {
      const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false);
      const widthPx = Math.max(BLIMP.minPx, Math.min(BLIMP.maxPx, w * BLIMP.size, h * BLIMP.heightShare));
      blimpPx = widthPx; camera.aspect = w / h; camera.position.set(0, 0, 3.4 * h / (2 * Math.tan(19 * Math.PI / 180) * widthPx)); camera.updateProjectionMatrix();
    }
    addEventListener('resize', fit); fit();
    let last = performance.now(), yaw = 0, pitch = 0;
    (function frame(now) {
      requestAnimationFrame(frame);
      const dt = Math.min(0.034, (now - last) / 1000); last = now; if (document.hidden) return;
      roomFrame(now, dt);
      const t = still ? 0 : now / 1000, f = 1 - Math.exp(-dt * 5);
      const ty = cursorX * BLIMP.cursorYaw, tp = cursorY * BLIMP.cursorPitch;
      yaw += (ty - yaw) * f; pitch += (tp - pitch) * f;
      frame6(now, dt, t); renderer.render(scene, camera);
    })(performance.now());
  } catch (err) {
    console.error(err); canvas.style.display = 'none'; $('fallback').style.display = 'block';   // no network or no WebGL: the flat blimp
    let last = performance.now(); (function f(now) { requestAnimationFrame(f); roomFrame(now, Math.min(0.034, (now - last) / 1000)); last = now; })(last);
  }
})();
