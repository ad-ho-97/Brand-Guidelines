/* Brand story: the jellyfish in the opening photograph drift and pulse, wobble when the cursor nudges them, and swim up as you scroll.
   Not a film: the photograph itself is laid on a fine mesh (WebGL), and only the mesh under each jellyfish moves, so it stays as sharp as the photograph.
   The guest is held still: MASK is her outline, and nothing inside it moves. Without WebGL, or with reduced motion, the plain photograph shows. */
(function () {
  var img = document.querySelector('.s6-photo img'), scene = document.querySelector('.s6-a'); if (!img || !scene) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // where each jellyfish is in the photograph: centre x, centre y, reach x, reach y (all 0 to 1); the biggest are the nearest
  var J = [[.235, .34, .165, .25], [.08, .07, .045, .12], [.355, .10, .035, .075], [.505, .09, .10, .125], [.448, .24, .065, .065], [.43, .345, .033, .038], [.485, .37, .035, .036], [.45, .545, .085, .075],
    [.365, .635, .095, .13], [.36, .90, .16, .16], [.07, .92, .12, .14], [.61, .06, .038, .06], [.62, .215, .065, .11], [.715, .03, .045, .04], [.91, .11, .10, .18], [.765, .335, .055, .11], [.85, .335, .035, .05],
    [.95, .46, .057, .08], [.84, .57, .048, .07], [.80, .52, .025, .04], [.917, .64, .033, .055], [.935, .79, .033, .055], [.835, .83, .05, .07], [.79, .985, .035, .04], [.92, .99, .035, .03], [.11, .615, .04, .07]];
  var MASK = [[.578, .44], [.592, .34], [.615, .27], [.645, .225], [.685, .215], [.72, .25], [.738, .33], [.752, .45], [.768, .60], [.795, .70], [.785, 1.05], [.465, 1.05], [.478, .66], [.495, .58], [.535, .52], [.565, .50]];
  var COLS = 176, ROWS = 98, N = J.length;
  function held(x, y) {                                          // 0 on her, 1 well clear of her
    var inside = false, d = 9;
    for (var i = 0, k = MASK.length - 1; i < MASK.length; k = i++) {
      var a = MASK[i], b = MASK[k]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      var ex = (b[0] - a[0]) * 1.8, ey = b[1] - a[1], px = (x - a[0]) * 1.8, py = y - a[1], t = Math.max(0, Math.min(1, (px * ex + py * ey) / (ex * ex + ey * ey))); d = Math.min(d, Math.hypot(px - ex * t, py - ey * t));
    }
    if (inside) return 0; d = Math.min(1, d / .15); return d * d * (3 - 2 * d);
  }
  var VS = ['attribute vec3 p; uniform vec4 crop; uniform float t, up; uniform vec4 J[' + N + ']; uniform vec2 K[' + N + ']; varying vec2 uv; varying float glow;',
    'void main(){',
    '  vec2 q = p.xy, mv = vec2(0.), nudge = vec2(0.); float sum = 0., g = 0., hit = 0.;',
    '  for(int i = 0; i < ' + N + '; i++){',
    '    vec4 j = J[i]; float n = float(i), size = j.z; vec2 d = q - j.xy; float r = length(d/j.zw), w = 1. - smoothstep(.72, 1.5, r); if(w <= 0.) continue;',
    '    float slow = mix(1.25, .55, smoothstep(.03, .16, size)), beat = sin(t*slow*1.35 + n*2.4), a = t*slow*.55 + n*1.7;',
    '    float calm = 1. - .7*smoothstep(.09, .15, size);',                                       // the near, blurred ones barely stir: they read as the water itself
    '    vec2 m = vec2(sin(a)*.15, cos(a*.83 + n)*.11 - beat*.05)*vec2(size, size*1.8)*calm;',      // drift
    '    m += d*vec2(-.055, .045)*beat*calm;',                                                        // the bell closing and opening
    '    m.y -= up*size*.45*calm;',                                                                   // swimming up with the scroll
    '    mv += m*w; g += beat*w; sum += w;',
    '    float c = max(0., 1. - r*r/1.21); c *= c; nudge += K[i]*c; hit += c; g += c*.9*min(1., length(K[i]/j.zw)*1.8);',   // the cursor's nudge: all of it at the heart, none at the rim, and a little brighter with it
    '  }',
    '  float k = 1./max(1., sum), edge = smoothstep(0., .05, q.x)*smoothstep(0., .05, 1.-q.x)*smoothstep(0., .07, q.y)*smoothstep(0., .07, 1.-q.y);',
    '  q += (mv*k + nudge/max(1., hit))*p.z*edge; glow = g*k*p.z; uv = p.xy;',
    '  vec2 c = (q - crop.xy)/crop.zw; gl_Position = vec4(c.x*2.-1., 1.-c.y*2., 0., 1.);',
    '}'].join('\n');
  var FS = 'precision mediump float; uniform sampler2D s; varying vec2 uv; varying float glow; void main(){ vec3 c = texture2D(s, uv).rgb; gl_FragColor = vec4(c*(1. + glow*.09), 1.); }';
  var cv = document.createElement('canvas'), gl, U = {}, count, ready = false, shown = false;
  cv.className = 's6-live'; cv.setAttribute('aria-hidden', 'true');
  function fit() {
    if (!ready) return; var w = cv.clientWidth, h = cv.clientHeight, dp = Math.min(2, window.devicePixelRatio || 1), W = img.naturalWidth, H = img.naturalHeight;
    cv.width = Math.round(w * dp); cv.height = Math.round(h * dp); gl.viewport(0, 0, cv.width, cv.height);
    var k = Math.max(w / W, h / H), cw = w / (W * k), ch = h / (H * k), at = getComputedStyle(img).objectPosition.split(' ').map(parseFloat);      // the same crop as the photograph's object-fit
    crop = [(1 - cw) * at[0] / 100, (1 - ch) * at[1] / 100, cw, ch];
    gl.uniform4f(U.crop, (1 - cw) * at[0] / 100, (1 - ch) * at[1] / 100, cw, ch);
  }
  function start() {
    try {
      gl = cv.getContext('webgl', { alpha: false, antialias: true }); if (!gl) return;
      var sh = function (ty, src) { var s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
      var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
      var v = [], ix = [], x, y; for (y = 0; y <= ROWS; y++) for (x = 0; x <= COLS; x++) v.push(x / COLS, y / ROWS, held(x / COLS, y / ROWS));
      for (y = 0; y < ROWS; y++) for (x = 0; x < COLS; x++) { var a = y * (COLS + 1) + x, b = a + COLS + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); count = ix.length;
      var l = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 0, 0);
      U.K = gl.getUniformLocation(pr, 'K'); ['crop', 't', 'up'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
      gl.uniform4fv(gl.getUniformLocation(pr, 'J'), new Float32Array([].concat.apply([], J)));
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); });
    } catch (e) { if (window.console) console.error(e); return; }
    img.after(cv); ready = true; fit(); addEventListener('resize', fit); requestAnimationFrame(tick);
  }
  /* the cursor, after the Headout Touchable Banner: moving across a jellyfish nudges its glowing heart the way the cursor is going, while its rim stays where it is;
     it swings back past the middle and settles. A still cursor does nothing. The ones that touch her do not answer. K is each heart's offset, V its speed. */
  var crop = null, K = new Float32Array(N * 2), V = new Float32Array(N * 2), cur = null, AR = 1.807;
  var ANSWERS = J.map(function (q) { return held(q[0], q[1]) > .35; }), pin = scene.querySelector('.s6-pin');
  if (matchMedia('(hover: hover)').matches) {
    addEventListener('pointermove', function (ev) {
      if (!crop || ev.pointerType === 'touch') return; var f = pin.getBoundingClientRect(), b = cv.getBoundingClientRect(), s = -scene.getBoundingClientRect().top / innerHeight;
      if (s > .35 || ev.clientX < f.left || ev.clientX > f.right || ev.clientY < f.top || ev.clientY > f.bottom) { cur = null; return; }
      var x = (crop[0] + (ev.clientX - b.left) / b.width * crop[2]) * AR, y = crop[1] + (ev.clientY - b.top) / b.height * crop[3];      // in photograph heights
      if (cur) nudge(cur.x, cur.y, x, y); cur = { x: x, y: y };
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', function () { cur = null; });
  }
  function nudge(x0, y0, x1, y1) {
    var mx = x1 - x0, my = y1 - y0, mm = mx * mx + my * my; if (!mm) return;
    for (var i = 0; i < N; i++) {
      if (!ANSWERS[i]) continue;
      var q = J[i], cx = q[0] * AR, cy = q[1], u = Math.max(0, Math.min(1, ((cx - x0) * mx + (cy - y0) * my) / mm));                       // the nearest the cursor came on its way
      var near = 1 - Math.pow(Math.hypot((x0 + mx * u - cx) / (q[2] * AR), (y0 + my * u - cy) / q[3]), 2) / 1.3; if (near <= 0) continue;
      var k = i * 2; V[k] += mx / (q[2] * AR) * 3.2 * near; V[k + 1] += my / q[3] * 3.2 * near;                // measured in the jellyfish's own size
      var v = Math.hypot(V[k], V[k + 1]); if (v > 2.1) { V[k] *= 2.1 / v; V[k + 1] *= 2.1 / v; }
    }
  }
  var at = new Float32Array(N * 2);
  function swing(dt) {
    var step = dt / 1000;
    for (var i = 0; i < N; i++) {
      var k = i * 2, x = at[k], y = at[k + 1];
      V[k] += (-x * 6 - V[k] * 1.3) * step; V[k + 1] += (-y * 6 - V[k + 1] * 1.3) * step; x += V[k] * step; y += V[k + 1] * step;
      var d = Math.hypot(x, y); if (d > .5) { x *= .5 / d; y *= .5 / d; }                         // never so far that the picture would fold
      at[k] = x; at[k + 1] = y; K[k] = x * J[i][2]; K[k + 1] = y * J[i][3];
    }
  }
  var up = 0, t = 0, last = 0;
  function tick(now) {
    requestAnimationFrame(tick); var dt = Math.min(50, now - (last || now)); last = now;
    var s = (scrollY - (scene.getBoundingClientRect().top + scrollY)) / innerHeight; if (s > 1.25) return;                                             // covered by the gradient: nothing to draw
    var to = Math.max(0, Math.min(1, s)); up += (to - up) * (1 - Math.pow(.02, dt / 1000)); t += dt / 1000;
    var ease = Math.min(1, t / 2.5);
    swing(dt); gl.uniform2fv(U.K, K); gl.uniform1f(U.t, t); gl.uniform1f(U.up, up * ease); gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
    if (!shown) { shown = true; cv.classList.add('is-live'); }
  }
  if (img.complete && img.naturalWidth) start(); else img.addEventListener('load', start);
})();
