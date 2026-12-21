/* Layout › Portal system: the six shapes, one at a time (Figma 14884:4292 panel, 14884:4528 frames).
   Each shape shows its photograph on the left and the bare shape on the right, drawn on the Figma frame's own 825 × 552
   artboard and scaled as one piece to the card. A small switch inside the card, on the left, picks the shape; hovering a shape shows its name.
   On rollover the layers shift slightly against each other: the photograph one way, the outline and the shape the other. */
(function () {
  var root = document.getElementById('portal-shapes'); if (!root) return;
  var P = '../assets/layout/shapes/', calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ICON = [{"vb":[200.0,210.0],"d":"M0 64.1L0 186.8C0 199.6 10.4 210 23.2 210H135.9C171.3 210 200 181.3 200 145.9V23.2C200 10.4 189.6 0 176.8 0L64.1 0C28.7 0 0 28.7 0 64.1Z"},{"vb":[200.0,205.0],"d":"M133.1 0H66.7C59.1 0 51.9 3 46.7 8.4L7.9 48C2.9 53.3 0 60.3 0 67.5V138.4C0 145.7 2.9 152.8 8.1 158L46.7 196.8C51.9 202 59.1 205 66.5 205H134.7C142.3 205 149.5 201.9 154.8 196.5L192.1 158C197.2 152.8 200 145.8 200 138.6V67.6C200 60.3 197.1 53.3 192 48L153.1 8.4C147.8 3 140.6 0 133.1 0Z"},{"vb":[204.0,235.0],"d":"M102.7 233.9L201.1 193.6C202.2 193.1 203 191.9 203 190.7L203 43.7C203 42.5 202.2 41.3 201.1 40.8L102.7 0.2C101.9 -0.1 101.1 -0.1 100.3 0.2L1.9 40.8C0.8 41.3 0 42.5 0 43.7L0 190.7C0 191.9 0.8 193.1 1.9 193.6L100.3 233.9C101.1 234.3 101.9 234.3 102.7 233.9Z"},{"vb":[218.0,247.0],"d":"M108.7 0C167.3 0 215 39.4 217.2 88.8C217.3 89.2 217.3 89.6 217.3 90V145.5C217.3 146.1 217.3 146.7 217.1 147.3C217.1 147.6 217 148 217.1 148.3C217.2 150.4 217.3 152.4 217.3 154.5C217.3 205.5 168.7 246.8 108.7 246.8C48.6 246.8 0 205.5 0 154.5C0 152.4 0.1 150.3 0.2 148.3C0.3 148 0.2 147.6 0.2 147.3C0.1 146.7 0 146.1 0 145.5V90C0 89.6 0 89.2 0.1 88.8C2.3 39.4 50.1 0 108.7 0Z"},{"vb":[213.0,217.0],"d":"M21.4 185.7L30.9 185.7C32.6 185.7 34 187.1 34.1 188.8C35.4 209 48.7 215.6 55.6 216.3L159.3 216.3C173.1 216.3 179.4 204.1 180.2 189.4C180.3 187.7 181.7 186.3 183.4 186.2C206.9 184.9 212.9 168.5 212.9 160.2L212.9 50.7C212.9 36.7 199.1 32.1 192.3 31.5L184.7 31.5C183 31.5 181.6 30.1 181.5 28.4C180.2 7.1 165.6 0.6 158.2 0L54.4 0C38.7 0 34.4 17.1 34 28.1C33.9 29.8 32.5 31.3 30.7 31.3L21.4 31.3C5.3 31.3 0.4 46.2 0 53.6L0 165.3C0 181.6 14.3 185.7 21.4 185.7Z"},{"vb":[207.0,234.0],"d":"M42.4 24C33.5 32 16.9 35.8 5.9 37.1C2.6 37.5 -0 40.3 0 43.6C0 100.1 0 168.6 0 190.6C0 194.1 2.9 196.8 6.3 196.9C21.6 197.2 31.5 198.8 41.3 206.7C60.3 222.8 79.8 232.1 104.4 233.3C129 234.4 156.6 217.7 166.9 206.7C173.7 199.5 189.8 196.5 200.8 195.6C204.2 195.3 207 192.5 207 189.1V43.9C207 40.5 204.1 37.7 200.7 37.5C190.5 37 172.3 34.7 161.4 24C147.5 10.4 132.8 0 101.5 0C70.2 0 55.9 12 42.4 24Z"}], OUT = [[48.93,111.52,313.11,328.29],[32.2,48.7,347.6,357.61],[42.99,90.3,325.02,370.42],[39.2,62.2,331.06,390.76],[21.52,94.52,357.66,363.28],[85.01,133.38,234.79,263.45]], SHP = [[108.5,173,200,210],[100.5,167.5,200,205],[104.48,158.26,203.01,234.18],[97.33,152.23,217.31,246.84],[102.5,168.02,212.86,216.3],[102.5,165.37,206.96,233.3]];
  var TINT = ['#cff9ff', '#fff2f8', '#fffde4', '#d7ffed', '#ffece5', '#c4ecff'];
  var NAME = ['Pursuit', 'Culture', 'Heritage', 'Sanctuary', 'Euphoria', 'Musing'];   // switch order (ICON), not the Figma grid's order
  function f(n) { return (+n).toFixed(1) + 'px'; }
  function box(x, y, w, h) { return 'left:' + f(x) + ';top:' + f(y) + ';width:' + f(w) + ';height:' + f(h) + ';'; }
  function ly(sx, sy, html) { return '<div class="ps-ly" style="--sx:' + sx + ';--sy:' + sy + '">' + html + '</div>'; }
  function pic(src, x, y, w, h, extra) { return '<img src="' + P + src + '" alt="" draggable="false" style="' + box(x, y, w, h) + (extra || '') + '" />'; }
  // a window at (x, y, w, h) onto a picture placed at (ix, iy, iw, ih) inside it; rot turns the window about its top-left corner
  function win(src, x, y, w, h, ix, iy, iw, ih, rot, shade) {
    return '<div class="ps-win" style="' + box(x, y, w, h) + (rot ? 'transform-origin:0 0;transform:rotate(' + rot + 'deg);' : '') + '">' + pic(src, ix, iy, iw, ih) + (shade ? '<i style="background:rgb(0 0 0 / ' + shade + ')"></i>' : '') + '</div>';
  }
  var A = [-5, -3], B = [9, 5];   // photograph and its cut-out travel together; the outline goes the other way
  // [background colour, photograph layer, cut-out layer (the part of the subject that sits in front of the outline)]
  var SC = [
    ['#0a5f95', pic('shape-1-bg.jpg', -126.02, -173.73, 710.55, 879.7, 'transform:rotate(-3.13deg);'), win('shape-1-cut.webp', 102.34, 133.56, 332.22, 249.98, -1232.9, -364.7, 1885, 1050.6, -3.127)],
    ['#59616b', win('shape-2-bg.jpg', -24.75, -50.5, 445, 620, -281, -49.8, 1035.2, 715.4, 0, 0.11), win('shape-2-cut.webp', 23.25, 67.5, 283, 240, -329.9, -167.9, 1036.7, 715.1)],
    ['#6fb3e6', pic('shape-3-bg.jpg', -186.75, -50, 884, 745), win('shape-3-cut.webp', 125.25, -50, 153, 254, -312, -0.25, 884, 552.5)],
    ['#3f7fc4', pic('shape-4-bg.jpg', -65, -8.07, 477, 640.14, 'object-fit:cover;'), pic('shape-4-cut.webp', -10.03, 91.98, 422.03, 384.93), [0, 0], [0, 0]],   // this photograph has no spare edge, so it stays put and only the outline moves
    ['#2f5d2a', win('shape-5-bg.jpg', -32.32, -29.34, 489.48, 602.81, -226.4, -3.3, 976.4, 610.3), win('shape-5-cut.webp', 36.81, 42.56, 324.94, 152.09, -295.5, -75.1, 976.4, 610.3)],
    ['#3f93e0', win('shape-6-bg.jpg', -49, -41, 510.72, 664, -243.7, -79.5, 1270.9, 794.3), win('shape-6-cut.webp', 96.66, 58.05, 219.39, 196.1, -389.3, -178.6, 1270.9, 794.3)]
  ];
  var OUTL = [{"vb":[314.0,329.0],"d":"M4.80078 288.353L4.80078 102.096C4.80078 48.3633 48.3595 4.80469 102.092 4.80469L273.174 4.80469C292.577 4.80469 308.307 20.5342 308.307 39.9376V226.195C308.307 279.927 264.748 323.486 211.015 323.486H39.9337C20.5303 323.486 4.80078 307.756 4.80078 288.353Z","g":[156.554,4.80469,156.554,323.486],"s":[[0,"white",1],[0.633348,"white",0.0]],"w":9.60317},{"vb":[348.0,358.0],"d":"M117.446 4.80469H229.749C242.431 4.80469 254.58 9.92359 263.461 19.009L329.288 86.3518C337.949 95.2122 342.801 107.129 342.801 119.541V240.037C342.801 252.349 338.027 264.177 329.489 273.019L266.36 338.393C257.465 347.605 245.229 352.805 232.448 352.805H117.182C104.614 352.805 92.5643 347.777 83.7008 338.835L18.5444 273.099C9.742 264.218 4.80078 252.202 4.80078 239.676V119.47C4.80078 107.1 9.6198 95.2204 18.2288 86.3678L83.6495 19.0961C92.5366 9.95753 104.722 4.80469 117.446 4.80469Z","g":[173.801,4.80468,197.801,174.305],"s":[[0.64444,"white",1],[1.0,"#999999",0.0]],"w":9.60317},{"vb":[326.0,371.0],"d":"M304.369 61.3059L172.294 6.74595C166.026 4.15684 158.988 4.15684 152.721 6.74595L20.6458 61.3059C11.0555 65.2676 4.79978 74.6203 4.79978 84.9966L4.79977 285.707C4.79977 296.1 11.0754 305.464 20.6882 309.415L152.763 363.698C159.006 366.264 166.009 366.264 172.251 363.698L304.326 309.415C313.939 305.464 320.215 296.1 320.215 285.707L320.215 84.9966C320.215 74.6203 313.959 65.2676 304.369 61.3059Z","g":[61.5078,-164.297,194.836,247.977],"s":[[0.680124,"white",1],[0.791885,"white",0.0]],"w":9.60317},{"vb":[332.0,391.0],"d":"M165.532 4.80469C252.219 4.80528 322.876 63.1612 326.141 136.194C326.216 136.787 326.26 137.391 326.26 138.005V236.062C326.26 238.336 325.96 240.617 326.084 242.888C326.2 245.008 326.26 247.14 326.26 249.285C326.26 324.766 254.299 385.957 165.532 385.957C76.7631 385.957 4.80078 324.766 4.80078 249.285C4.80078 247.139 4.85952 245.004 4.975 242.882C5.09849 240.614 4.80093 238.334 4.80078 236.062L4.80078 138.005C4.80078 137.391 4.84224 136.787 4.91732 136.194C8.18216 63.1608 78.8437 4.80469 165.532 4.80469Z","g":[127.801,-16.1953,82.2012,330.357],"s":[[0.0681474,"white",1],[0.791885,"white",0.0]],"w":9.60317},{"vb":[358.0,364.0],"d":"M39.8585 308.379L46.4051 308.379C54.1371 308.379 60.2011 314.723 61.6528 322.317C66.6608 348.515 85.5183 357.404 95.6453 358.477C194.309 358.477 245.897 358.477 265.249 358.477C285.333 358.477 295.69 342.721 298.627 322.367C299.652 315.26 305.398 309.561 312.487 308.427C344.464 303.314 352.882 279.381 352.859 266.718C352.859 216.599 352.859 110.628 352.859 87.7036C352.859 64.779 330.402 57.224 319.174 56.3121C309.519 56.3121 302.041 48.3435 299.727 38.9705C293.508 13.7806 274.05 5.5915 263.432 4.80468C168.49 4.80468 122.097 4.80468 93.7562 4.80468C71.3334 4.80468 63.0819 26.1839 60.9561 43.5702C60.1286 50.3378 54.7275 56.0362 47.9095 56.0362C45.5603 56.0362 42.88 56.0362 39.8584 56.0362C13.5435 56.0362 5.5221 80.2835 4.80077 92.4072C4.80077 142.201 4.80078 248.456 4.80078 275.128C4.80078 301.8 28.1726 308.409 39.8585 308.379Z","g":[4.80077,250.116,348.395,238.843],"s":[[0,"white",1],[0.412763,"white",0.0],[0.614182,"white",0.0],[1.0,"white",1]],"w":9.60317},{"vb":[235.0,264.0],"d":"M11.2512 45.1961C23.1405 43.7213 41.2362 39.6402 50.9594 30.9683C65.627 17.8865 81.1573 4.80469 115.238 4.80469C149.318 4.80469 165.28 16.1423 180.379 30.9683C192.222 42.5973 212.027 45.1049 223.141 45.6457C226.922 45.8297 229.99 48.8293 229.99 52.6155V210.511C229.99 214.254 226.99 217.297 223.26 217.607C211.307 218.601 193.818 221.85 186.408 229.746C175.173 241.715 145.113 259.824 118.393 258.596C91.6727 257.368 70.418 247.24 49.7705 229.746C39.0348 221.064 28.299 219.337 11.6916 219.053C7.90601 218.988 4.83175 215.976 4.83113 212.189C4.82725 188.225 4.81046 113.679 4.80078 52.2799C4.80021 48.6407 7.63967 45.6442 11.2512 45.1961Z","g":[193.488,205.117,172.947,-19.8573],"s":[[0.638053,"white",1],[0.791885,"white",0.0]],"w":9.60317}];
  // Three layers on the left, bottom to top: the photograph (crossfading), the white outline (one live drawing that morphs),
  // and the cut-out of the subject (crossfading), so the subject always stands in front of the outline.
  function slide(i) {
    var s = SC[i], a = s[3] || A;
    return '<div class="ps-slide" data-i="' + i + '"><div class="ps-art"><div class="ps-l" style="background:' + s[0] + '">' + ly(a[0], a[1], s[1]) + '</div></div></div>';
  }
  function cutout(i) {
    var s = SC[i], c = s[4] || A;
    return '<div class="ps-slide ps-cut" data-i="' + i + '"><div class="ps-art"><div class="ps-l">' + ly(c[0], c[1], s[2]) + '</div></div></div>';
  }
  var sw = '<div class="ps-switch" role="group" aria-label="Choose a shape">' + ICON.map(function (ic, i) {
    return '<button type="button" aria-pressed="' + (i === 0) + '" aria-label="' + NAME[i] + '" data-name="' + NAME[i] + '" data-i="' + i + '"><svg viewBox="-6 -6 ' + (ic.vb[0] + 12) + ' ' + (ic.vb[1] + 12) + '" aria-hidden="true"><path class="ps-ic" d="' + ic.d + '"/><path class="ps-fill" d="' + ic.d + '"/></svg></button>'; }).join('') + '</div>';
  // the right half: one panel that stays put while its shape morphs into the next (the bare shape-N.svg, rebuilt inline)
  var GRAD = [
    ['matrix(131.259 84.3327 -180.434 306.368 68.7415 105)', '#D9D9D9', '#363636', 0.0105, 0],
    ['translate(106.366 102.5) rotate(97.6743) scale(103.426 145.723)', '#D9D9D9', '#222222'],
    ['translate(138.669 110.013) rotate(-102.821) scale(105.431 216.276)', '#747474', '#101010'],
    ['matrix(-29.2451 99.0698 -211.128 -63.2839 108.655 123.424)', '#D9D9D9', '#363636'],
    ['matrix(85.4308 29.1088 -54.5716 210.144 106.432 108.148)', '#D9D9D9', '#363636'],
    ['translate(103.482 116.653) rotate(106.566) scale(97.6903 209.785)', '#D9D9D9', '#363636']
  ];
  var morph = '<div class="ps-art ps-morph" aria-hidden="true"><div class="ps-r">' + ly(0, 0,   // the right-hand shape holds still: no parallax
    '<svg class="ps-msvg" width="412" height="552" viewBox="0 0 412 552"><defs>' +
    '<filter id="psm-in" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="a"/>' +
    '<feOffset dy="4"/><feGaussianBlur stdDeviation="27"/><feComposite in2="a" operator="arithmetic" k2="-1" k3="1"/><feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.45 0"/>' +
    '<feBlend mode="normal" in2="SourceGraphic" result="s1"/>' +
    '<feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="a2"/><feGaussianBlur stdDeviation="10"/><feComposite in2="a2" operator="arithmetic" k2="-1" k3="1"/>' +
    '<feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.85 0"/><feBlend mode="normal" in2="s1"/></filter>' +
    '<filter id="psm-blur" x="0" y="0" width="1032.01" height="1139.36" filterUnits="userSpaceOnUse"><feGaussianBlur stdDeviation="45.5"/></filter>' +
    '<radialGradient id="psm-glow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="matrix(695.461 -493.114 516.129 468.695 318.113 882.985)"><stop class="ps-gs" offset="0.326544"/><stop class="ps-gs" offset="1" stop-opacity="0"/></radialGradient>' +
    GRAD.map(function (g, i) { return '<radialGradient id="psm-g' + i + '" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="' + g[0] + '"><stop offset="' + (g[3] || 0.0105) + '" stop-color="' + g[1] + '" stop-opacity="0"/><stop offset="1" stop-color="' + g[2] + '"/></radialGradient>'; }).join('') +
    '</defs><rect x="-24" y="-24" width="460" height="600" fill="#fff"/>' +
    // the glow: Figma's blurred blob (Ellipse 31445), in the shape's tint
    '<g transform="translate(-263.84 -316.83)"><path filter="url(#psm-blur)" fill="url(#psm-glow)" d="M213.165 260.403C689.42 825.834 1151.65 732.554 825.832 1035.14C800.814 1061.8 208.214 460.166 105.927 460.166C26.1314 460.166 286.96 318.573 398.875 460.166C507.359 597.419 476.249 1139.35 476.249 1035.14C476.249 959.6 88.9461 960.273 138.253 828.669C227.137 591.43 779.411 91 880.486 91C1037.63 91 913.522 818.768 213.165 260.403Z"/></g>' +
    // the shape: a flat tint, and the grey gradient colour-burned over it with two inner shadows
    '<g class="ps-mt"><path class="ps-mf"/><g style="mix-blend-mode:color-burn" filter="url(#psm-in)"><path class="ps-mp0"/><path class="ps-mp1"/></g></g></svg>') + '</div></div>';
  var ograds = OUTL.map(function (o, i) {
    var b = OUT[i];
    return '<linearGradient id="ps-og' + i + '" gradientUnits="userSpaceOnUse" x1="' + o.g[0] + '" y1="' + o.g[1] + '" x2="' + o.g[2] + '" y2="' + o.g[3] + '" gradientTransform="translate(' + b[0] + ' ' + b[1] + ') scale(' + (b[2] / o.vb[0]).toFixed(5) + ' ' + (b[3] / o.vb[1]).toFixed(5) + ')">' +
      o.s.map(function (q) { return '<stop offset="' + q[0] + '" stop-color="' + q[1] + '" stop-opacity="' + q[2] + '"/>'; }).join('') + '</linearGradient>'; }).join('');
  var outline = '<div class="ps-art ps-omorph" aria-hidden="true"><div class="ps-l">' + ly(B[0], B[1], '<svg class="ps-o" viewBox="0 0 413 552" width="413" height="552"><defs>' + ograds +
    '</defs><g fill="none" stroke-linejoin="round"><path class="ps-o-a"/><path class="ps-o-b" opacity="0"/></g></svg>') + '</div></div>';
  root.innerHTML = '<div class="ps-stage">' + outline + morph + '</div>' + sw;
  var stage = root.firstChild, btns = [].slice.call(root.querySelectorAll('.ps-switch button')), slides = [], cur = -1;
  function fit() { root.style.setProperty('--psk', (root.clientWidth / 825).toFixed(4)); }
  function make(html) { var t = document.createElement('div'); t.innerHTML = html; return stage.appendChild(t.firstChild); }
  var cuts = [];
  function ensure(i) { if (!slides[i]) { slides[i] = make(slide(i)); cuts[i] = make(cutout(i)); } return slides[i]; }
  // photographs: as in the portal-six-shapes reference, old and new crossfade together over 780 ms
  var FADE = 780;
  function show(i, instant) {
    if (i === cur) return; ensure(i); var was = cur, first = cur < 0;
    btns.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i); });
    cur = i;
    [slides, cuts].forEach(function (set) {
      var el = set[i], old = set[was];
      if (instant) el.classList.add('is-snap');
      el.style.display = 'block'; void el.offsetWidth; el.classList.add('is-on');
      if (old) { if (instant) old.classList.add('is-snap'); old.classList.remove('is-on');
        setTimeout(function () { old.classList.remove('is-snap'); if (!old.classList.contains('is-on')) old.style.display = 'none'; }, instant ? 0 : FADE + 40); }
      if (instant) setTimeout(function () { el.classList.remove('is-snap'); }, 0);
    });
    shapeTo(i, instant || first);
    outlineTo(i, instant || first);
    if (!calm) setTimeout(function () { ensure((i + 1) % SC.length); }, 600);   // fetch the next photograph ahead of time
  }
  // the white outline: traced as NP points from its top centre, clockwise, so every point slides straight to its partner
  // on the next shape; two copies crossfade their gradient strokes (from the portal-six-shapes reference)
  var NP = 360, TO = [], oPts = null, oRaf = 0, oCur = -1, oA = root.querySelector('.ps-o-a'), oB = root.querySelector('.ps-o-b');
  function trace(d, bx, vb) {
    var q0 = document.createElementNS('http://www.w3.org/2000/svg', 'path'); q0.setAttribute('d', d);
    var sx = bx[2] / vb[0], sy = bx[3] / vb[1], L = q0.getTotalLength(), pts = [], k, q, area = 0, cx = 0, cy = 0;
    for (k = 0; k < NP; k++) { q = q0.getPointAtLength(L * k / NP); pts.push([bx[0] + q.x * sx, bx[1] + q.y * sy]); }
    for (k = 0; k < NP; k++) { var a = pts[k], b = pts[(k + 1) % NP]; area += a[0] * b[1] - b[0] * a[1]; cx += a[0]; cy += a[1]; }
    if (area < 0) pts.reverse();
    cx /= NP; cy /= NP;
    var best = 0, bd = 1e9;
    for (k = 0; k < NP; k++) { if (pts[k][1] < cy) { var dd = Math.abs(pts[k][0] - cx); if (dd < bd) { bd = dd; best = k; } } }
    return pts.slice(best).concat(pts.slice(0, best));
  }
  function to(i) { return TO[i] || (TO[i] = trace(OUTL[i].d, OUT[i], OUTL[i].vb)); }
  function dOf(pts) { var s = 'M', k; for (k = 0; k < NP; k++) s += (k ? 'L' : '') + pts[k][0].toFixed(2) + ' ' + pts[k][1].toFixed(2); return s + 'Z'; }
  function oSw(i) { return (OUTL[i].w * OUT[i][2] / OUTL[i].vb[0]).toFixed(2); }
  function outlineTo(i, instant) {
    cancelAnimationFrame(oRaf);
    var toO = to(i), fromO = oPts, prev = oCur; oCur = i;
    function rest() { oPts = toO; oA.setAttribute('d', dOf(toO)); oA.setAttribute('stroke', 'url(#ps-og' + i + ')'); oA.setAttribute('stroke-width', oSw(i)); oA.setAttribute('opacity', 1); oB.setAttribute('opacity', 0); }
    if (!fromO || calm || instant || prev < 0) { rest(); return; }
    fromO = fromO.slice();
    oA.setAttribute('stroke', 'url(#ps-og' + prev + ')'); oB.setAttribute('stroke', 'url(#ps-og' + i + ')');
    var w0 = +oSw(prev), w1 = +oSw(i), t0 = performance.now();
    (function step(now) {
      var t = Math.min(1, (now - t0) / FADE), e = ease(t), out = new Array(NP), k;
      for (k = 0; k < NP; k++) out[k] = [fromO[k][0] + (toO[k][0] - fromO[k][0]) * e, fromO[k][1] + (toO[k][1] - fromO[k][1]) * e];
      oPts = out; var od = dOf(out), w = (w0 + (w1 - w0) * e).toFixed(2);
      oA.setAttribute('d', od); oB.setAttribute('d', od); oA.setAttribute('stroke-width', w); oB.setAttribute('stroke-width', w);
      oA.setAttribute('opacity', (1 - e).toFixed(3)); oB.setAttribute('opacity', e.toFixed(3));
      if (t < 1) oRaf = requestAnimationFrame(step); else rest();
    })(t0);
  }
  // tooltips: once one has shown, the rest open instantly until the pointer leaves the switch
  var swEl = root.querySelector('.ps-switch'), tipT = 0;
  swEl.addEventListener('pointerleave', function () { clearTimeout(tipT); swEl.removeAttribute('data-instant'); });
  btns.forEach(function (b, i) {
    b.addEventListener('pointerenter', function () { if (!swEl.hasAttribute('data-instant')) { clearTimeout(tipT); tipT = setTimeout(function () { swEl.setAttribute('data-instant', ''); }, 525); } });
    b.addEventListener('click', function () { show(i); });
    b.addEventListener('pointerenter', function () { ensure(i); });          // start fetching its pictures before the click
    b.addEventListener('keydown', function (e) { var d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); var n = (i + d + btns.length) % btns.length; btns[n].focus(); show(n, true); } });
  });
  // ── the morph: each outline sampled into N points by arc length, matched start-to-start, eased between ──
  var N = 160, mg = root.querySelector('.ps-mt'), mf = root.querySelector('.ps-mf'), p0 = root.querySelector('.ps-mp0'), p1 = root.querySelector('.ps-mp1'), 
      PTS = [], mstate = null, mraf = 0, MS = 380;
  var probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  function sample(i) {
    if (PTS[i]) return PTS[i];
    probe.setAttribute('d', ICON[i].d); var L = probe.getTotalLength(), pts = [], area = 0, k, q;
    for (k = 0; k < N; k++) { q = probe.getPointAtLength(L * k / N); pts.push([q.x, q.y]); }
    for (k = 0; k < N; k++) { var u = pts[k], v = pts[(k + 1) % N]; area += u[0] * v[1] - v[0] * u[1]; }
    if (area < 0) pts.reverse();                                        // every outline runs the same way round
    return (PTS[i] = pts);
  }
  function centred(pts) { var cx = 0, cy = 0; pts.forEach(function (p) { cx += p[0]; cy += p[1]; }); cx /= N; cy /= N; return pts.map(function (p) { return [p[0] - cx, p[1] - cy]; }); }
  function align(from, to) {                                            // rotate the target's start point to sit nearest the source's, so nothing twists
    var a = centred(from), b = centred(to), best = 0, bd = Infinity, k, j, d, dx, dy;
    for (k = 0; k < N; k += 2) { d = 0; for (j = 0; j < N; j += 4) { dx = a[j][0] - b[(j + k) % N][0]; dy = a[j][1] - b[(j + k) % N][1]; d += dx * dx + dy * dy; } if (d < bd) { bd = d; best = k; } }
    return to.slice(best).concat(to.slice(0, best));
  }
  function poly(pts) { return 'M' + pts.map(function (p) { return p[0].toFixed(2) + ' ' + p[1].toFixed(2); }).join('L') + 'Z'; }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function rest(i) {                                                    // at rest: the shape's own curves, exactly as drawn
    mg.setAttribute('transform', 'translate(' + SHP[i][0] + ' ' + SHP[i][1] + ')');
    p0.setAttribute('d', ICON[i].d); mf.setAttribute('d', ICON[i].d); p0.setAttribute('fill', 'url(#psm-g' + i + ')'); p1.setAttribute('d', ''); p1.style.opacity = 0; p0.style.opacity = 1;
    mstate = { i: i, pts: sample(i), x: SHP[i][0], y: SHP[i][1] };
  }
  function shapeTo(i, instant) {
    root.style.setProperty('--ps-tint', TINT[i]);
    if (instant || calm || !mstate) { cancelAnimationFrame(mraf); mraf = 0; rest(i); return; }
    var from = mstate, to = align(from.pts, sample(i)), fx = from.x, fy = from.y, tx2 = SHP[i][0], ty2 = SHP[i][1], t0 = performance.now(), cur2 = [];
    p0.setAttribute('fill', 'url(#psm-g' + from.i + ')'); p1.setAttribute('fill', 'url(#psm-g' + i + ')');
    cancelAnimationFrame(mraf);
    (function step(now) {
      var t = Math.min(1, (now - t0) / MS), e = ease(t), k, x = fx + (tx2 - fx) * e, y = fy + (ty2 - fy) * e;
      for (k = 0; k < N; k++) cur2[k] = [from.pts[k][0] + (to[k][0] - from.pts[k][0]) * e, from.pts[k][1] + (to[k][1] - from.pts[k][1]) * e];
      var d = poly(cur2); mg.setAttribute('transform', 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')');
      p0.setAttribute('d', d); p1.setAttribute('d', d); mf.setAttribute('d', d); p1.style.opacity = e; p0.style.opacity = 1 - e;   // a true crossfade: the old gradient must be gone by the end, or it pops off at rest
      mstate = { i: e < 0.5 ? from.i : i, pts: cur2.slice(), x: x, y: y };   // a click mid-morph picks up from here
      if (t < 1) mraf = requestAnimationFrame(step); else { mraf = 0; rest(i); }
    })(t0);
  }
  fit(); if ('ResizeObserver' in window) new ResizeObserver(fit).observe(root); else addEventListener('resize', fit);
  show(0);
  // The six shapes play through on their own, one every few seconds (from the portal-six-shapes reference):
  // only while the panel is on screen, never with reduced motion; choosing one restarts the wait,
  // and it holds still while the pointer or keyboard focus is on the buttons.
  if (!calm && 'IntersectionObserver' in window) {
    // the active button's fill is the timer: it rises over HOLD, linear (progress as time), and the panel moves on when it is full.
    // It pauses, rather than restarts, while the panel is off screen, the tab is hidden, or the pointer or focus is on the buttons.
    var HOLD = 4000, seen = false, held = false, bar = root.querySelector('.ps-switch');
    root.style.setProperty('--ps-hold', HOLD + 'ms');
    var sync = function () { root.classList.toggle('ps-paused', !seen || held || document.hidden); };
    root.classList.add('ps-auto'); sync();
    new IntersectionObserver(function (es) { seen = es[0].isIntersecting; if (seen) ensure((cur + 1) % btns.length); sync(); }, { threshold: 0.4 }).observe(root);
    document.addEventListener('visibilitychange', sync);
    bar.addEventListener('animationend', function (e) { if (e.animationName === 'ps-timer' && e.target.closest('button') === btns[cur]) show((cur + 1) % btns.length); });
    bar.addEventListener('pointerenter', function () { held = true; sync(); }); bar.addEventListener('pointerleave', function () { held = false; sync(); });
    bar.addEventListener('focusin', function () { held = true; sync(); }); bar.addEventListener('focusout', function () { held = false; sync(); });
  }
  // rollover: the cursor's position across the card, eased, drives every layer
  var tx = 0, ty = 0, x = 0, y = 0, rf = 0;
  function run() { x += (tx - x) * 0.08; y += (ty - y) * 0.08; root.style.setProperty('--mx', x.toFixed(4)); root.style.setProperty('--my', y.toFixed(4));
    rf = (Math.abs(tx - x) > 0.0005 || Math.abs(ty - y) > 0.0005) ? requestAnimationFrame(run) : 0; }
  function kick() { if (!rf) rf = requestAnimationFrame(run); }
  root.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch' || calm) return; var r = root.getBoundingClientRect(); if (!r.width || !r.height) return;
    tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2)); ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2)); kick(); });
  root.addEventListener('pointerleave', function () { tx = 0; ty = 0; kick(); });
})();
