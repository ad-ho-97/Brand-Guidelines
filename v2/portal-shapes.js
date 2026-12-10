/* Layout › Portal system: the six shapes, one at a time (Figma 14884:4292 panel, 14884:4528 frames).
   Each shape shows its photograph on the left and the bare shape on the right, drawn on the Figma frame's own 825 × 552
   artboard and scaled as one piece to the card. A small switch inside the card, on the left, picks the shape.
   On rollover the layers shift slightly against each other: the photograph one way, the outline and the shape the other. */
(function () {
  var root = document.getElementById('portal-shapes'); if (!root) return;
  var P = '../assets/layout/shapes/', calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ICON = [{"vb":[200.0,210.0],"d":"M0 64.1L0 186.8C0 199.6 10.4 210 23.2 210H135.9C171.3 210 200 181.3 200 145.9V23.2C200 10.4 189.6 0 176.8 0L64.1 0C28.7 0 0 28.7 0 64.1Z"},{"vb":[200.0,205.0],"d":"M133.1 0H66.7C59.1 0 51.9 3 46.7 8.4L7.9 48C2.9 53.3 0 60.3 0 67.5V138.4C0 145.7 2.9 152.8 8.1 158L46.7 196.8C51.9 202 59.1 205 66.5 205H134.7C142.3 205 149.5 201.9 154.8 196.5L192.1 158C197.2 152.8 200 145.8 200 138.6V67.6C200 60.3 197.1 53.3 192 48L153.1 8.4C147.8 3 140.6 0 133.1 0Z"},{"vb":[204.0,235.0],"d":"M102.7 233.9L201.1 193.6C202.2 193.1 203 191.9 203 190.7L203 43.7C203 42.5 202.2 41.3 201.1 40.8L102.7 0.2C101.9 -0.1 101.1 -0.1 100.3 0.2L1.9 40.8C0.8 41.3 0 42.5 0 43.7L0 190.7C0 191.9 0.8 193.1 1.9 193.6L100.3 233.9C101.1 234.3 101.9 234.3 102.7 233.9Z"},{"vb":[218.0,247.0],"d":"M108.7 0C167.3 0 215 39.4 217.2 88.8C217.3 89.2 217.3 89.6 217.3 90V145.5C217.3 146.1 217.3 146.7 217.1 147.3C217.1 147.6 217 148 217.1 148.3C217.2 150.4 217.3 152.4 217.3 154.5C217.3 205.5 168.7 246.8 108.7 246.8C48.6 246.8 0 205.5 0 154.5C0 152.4 0.1 150.3 0.2 148.3C0.3 148 0.2 147.6 0.2 147.3C0.1 146.7 0 146.1 0 145.5V90C0 89.6 0 89.2 0.1 88.8C2.3 39.4 50.1 0 108.7 0Z"},{"vb":[213.0,217.0],"d":"M21.4 185.7L30.9 185.7C32.6 185.7 34 187.1 34.1 188.8C35.4 209 48.7 215.6 55.6 216.3L159.3 216.3C173.1 216.3 179.4 204.1 180.2 189.4C180.3 187.7 181.7 186.3 183.4 186.2C206.9 184.9 212.9 168.5 212.9 160.2L212.9 50.7C212.9 36.7 199.1 32.1 192.3 31.5L184.7 31.5C183 31.5 181.6 30.1 181.5 28.4C180.2 7.1 165.6 0.6 158.2 0L54.4 0C38.7 0 34.4 17.1 34 28.1C33.9 29.8 32.5 31.3 30.7 31.3L21.4 31.3C5.3 31.3 0.4 46.2 0 53.6L0 165.3C0 181.6 14.3 185.7 21.4 185.7Z"},{"vb":[207.0,234.0],"d":"M42.4 24C33.5 32 16.9 35.8 5.9 37.1C2.6 37.5 -0 40.3 0 43.6C0 100.1 0 168.6 0 190.6C0 194.1 2.9 196.8 6.3 196.9C21.6 197.2 31.5 198.8 41.3 206.7C60.3 222.8 79.8 232.1 104.4 233.3C129 234.4 156.6 217.7 166.9 206.7C173.7 199.5 189.8 196.5 200.8 195.6C204.2 195.3 207 192.5 207 189.1V43.9C207 40.5 204.1 37.7 200.7 37.5C190.5 37 172.3 34.7 161.4 24C147.5 10.4 132.8 0 101.5 0C70.2 0 55.9 12 42.4 24Z"}], OUT = [[48.93,111.52,313.11,328.29],[32.2,48.7,347.6,357.61],[42.99,90.3,325.02,370.42],[39.2,62.2,331.06,390.76],[21.52,94.52,357.66,363.28],[85.01,133.38,234.79,263.45]], SHP = [[108.5,173,200,210],[100.5,167.5,200,205],[104.48,158.26,203.01,234.18],[97.33,152.23,217.31,246.84],[102.5,168.02,212.86,216.3],[102.5,165.37,206.96,233.3]];
  var TINT = ['#cff9ff', '#fff2f8', '#fffde4', '#d7ffed', '#ffece5', '#c4ecff'];
  var NAME = ['Shape 1', 'Shape 2', 'Shape 3', 'Shape 4', 'Shape 5', 'Shape 6'];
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
    ['#0a5f95', win('shape-1-bg.jpg', -149.49, -153.7, 710.55, 879.7, -997.1, -64.2, 1885, 1050.6, -3.127), win('shape-1-cut.webp', 102.34, 133.56, 332.22, 249.98, -1232.9, -364.7, 1885, 1050.6, -3.127)],
    ['#59616b', win('shape-2-bg.jpg', -24.75, -50.5, 445, 620, -281, -49.8, 1035.2, 715.4, 0, 0.11), win('shape-2-cut.webp', 23.25, 67.5, 283, 240, -329.9, -167.9, 1036.7, 715.1)],
    ['#6fb3e6', pic('shape-3-bg.jpg', -186.75, -50, 884, 745), win('shape-3-cut.webp', 125.25, -50, 153, 254, -312, -0.25, 884, 552.5)],
    ['#3f7fc4', pic('shape-4-bg.jpg', -65, -8.07, 477, 640.14, 'object-fit:cover;'), pic('shape-4-cut.webp', -10.03, 91.98, 422.03, 384.93), [0, 0], [0, 0]],   // this photograph has no spare edge, so it stays put and only the outline moves
    ['#2f5d2a', win('shape-5-bg.jpg', -32.32, -29.34, 489.48, 602.81, -226.4, -3.3, 976.4, 610.3), win('shape-5-cut.webp', 36.81, 42.56, 324.94, 152.09, -295.5, -75.1, 976.4, 610.3)],
    ['#3f93e0', win('shape-6-bg.jpg', -49, -41, 510.72, 664, -243.7, -79.5, 1270.9, 794.3), win('shape-6-cut.webp', 96.66, 58.05, 219.39, 196.1, -389.3, -178.6, 1270.9, 794.3)]
  ];
  function slide(i) {
    var s = SC[i], a = s[3] || A, c = s[4] || A, o = OUT[i], h = SHP[i];
    return '<div class="ps-slide" data-i="' + i + '"><div class="ps-art">' +
      '<div class="ps-l" style="background:' + s[0] + '">' + ly(a[0], a[1], s[1]) + ly(B[0], B[1], pic('shape-' + (i + 1) + '-outline.svg', o[0], o[1], o[2], o[3])) + ly(c[0], c[1], s[2]) + '</div>' +
      '<div class="ps-r" style="background:' + TINT[i] + '">' + ly(6, 4, pic('shape-' + (i + 1) + '.svg', h[0], h[1], h[2], h[3])) + '</div>' +
      '</div></div>';
  }
  var sw = '<div class="ps-switch" role="group" aria-label="Choose a shape">' + ICON.map(function (ic, i) {
    return '<button type="button" aria-pressed="' + (i === 0) + '" aria-label="' + NAME[i] + '" data-i="' + i + '"><svg viewBox="-6 -6 ' + (ic.vb[0] + 12) + ' ' + (ic.vb[1] + 12) + '" aria-hidden="true"><path d="' + ic.d + '"/></svg></button>'; }).join('') + '</div>';
  root.innerHTML = '<div class="ps-stage"></div>' + sw;
  var stage = root.firstChild, btns = [].slice.call(root.querySelectorAll('.ps-switch button')), slides = [], cur = -1;
  function fit() { root.style.setProperty('--psk', (root.clientWidth / 825).toFixed(4)); }
  function ensure(i) { if (!slides[i]) { var t = document.createElement('div'); t.innerHTML = slide(i); slides[i] = t.firstChild; stage.appendChild(slides[i]); } return slides[i]; }
  function show(i) {
    if (i === cur) return; var el = ensure(i), old = slides[cur];
    el.style.display = 'block'; void el.offsetWidth; el.classList.add('is-on');
    if (old) { old.classList.remove('is-on'); setTimeout(function () { if (!old.classList.contains('is-on')) old.style.display = 'none'; }, 420); }
    btns.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i); });
    cur = i;
    if (!calm) setTimeout(function () { ensure((i + 1) % SC.length); }, 600);
  }
  btns.forEach(function (b, i) {
    b.addEventListener('click', function () { show(i); });
    b.addEventListener('pointerenter', function () { ensure(i); });          // start fetching its pictures before the click
    b.addEventListener('keydown', function (e) { var d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); var n = (i + d + btns.length) % btns.length; btns[n].focus(); show(n); } });
  });
  fit(); if ('ResizeObserver' in window) new ResizeObserver(fit).observe(root); else addEventListener('resize', fit);
  show(0);
  // The six shapes play through on their own, one every few seconds, the same way the adaptations below do:
  // only while the panel is on screen, never with reduced motion; choosing one restarts the wait from there,
  // and it holds still while the pointer or keyboard focus is on the buttons.
  if (!calm && 'IntersectionObserver' in window) {
    var HOLD = 4000, seen = false, held = false, timer = 0, bar = root.querySelector('.ps-switch');
    var arm = function () { clearTimeout(timer); timer = setTimeout(function () { if (seen && !held && !document.hidden) show((cur + 1) % btns.length); arm(); }, HOLD); };
    new IntersectionObserver(function (es) { seen = es[0].isIntersecting; if (seen) { ensure((cur + 1) % btns.length); arm(); } else clearTimeout(timer); }, { threshold: 0.4 }).observe(root);
    bar.addEventListener('click', arm);
    bar.addEventListener('pointerenter', function () { held = true; }); bar.addEventListener('pointerleave', function () { held = false; arm(); });
    bar.addEventListener('focusin', function () { held = true; }); bar.addEventListener('focusout', function () { held = false; arm(); });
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
