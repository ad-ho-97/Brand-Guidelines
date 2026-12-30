/* Brand story: the gradients that rise over the opening, the scroll and cursor that move the scenes, and the three clips. Notes: brand-story.css. */
(function () {
  var main = document.getElementById('main'), A = document.querySelector('.s6-a'); if (!A) return;
  document.documentElement.classList.add('s6-js');
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (q) { return main.querySelector(q); }, $$ = function (q) { return [].slice.call(main.querySelectorAll(q)); };
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ramp(v, a, b) { var t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

  $$('[data-split]').forEach(function (el) {                    // words, for the one-by-one entrance; screen readers get the whole line
    var n = 0; if (!el.hasAttribute('aria-label')) el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    (function walk(node) {
      [].slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 1) return walk(c); if (c.nodeType !== 3) return;
        var f = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(function (p) {
          if (!p) return; if (/^\s+$/.test(p)) { f.appendChild(document.createTextNode(' ')); return; }
          var s = document.createElement('span'); s.className = 's6-w'; s.setAttribute('aria-hidden', 'true'); s.style.setProperty('--i', n++); s.textContent = p; f.appendChild(s);
        }); node.replaceChild(f, c);
      });
    })(el);
  });

  /* ── our gradients, flooding up over the photograph ── */
  var canvas = $('.s6-sky'), gl = null, U = {};
  var FS = ([
    'precision highp float;',
    'uniform vec2 res; uniform float time, fill, gone, turn; uniform vec2 seed; uniform vec3 P[10];',          // P: five colours of the picture that is leaving, five of the one arriving; turn: how far the new ones have spread; from: the picture's centre
    'float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }',
    'float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*f*(f*(f*6.-15.)+10.); return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }',
    'float fbm(vec2 p, int n){ float v = 0., a = .5; mat2 m = mat2(.8,.6,-.6,.8); for(int i=0;i<5;i++){ if(i>=n) break; v += a*noise(p); p = m*p*2.03+17.; a *= .5; } return v; }',
    // a soft pool of colour: centre, reach (x, y), lean
    'float pool(vec2 p, vec2 c, vec2 r, float an){ vec2 d = p-c; float s = sin(an), k = cos(an); d = vec2(k*d.x+s*d.y, -s*d.x+k*d.y)/r; return exp(-dot(d,d)); }',
    ''].concat([0, 5].map(function (o) {
      return 'vec3 wash' + o + '(vec2 p, float t, float s){ vec3 c = vec3(.998,.996,.992);'                          // a white ground that stays open between the colours
        + ' p += vec2(sin(s*2.1), cos(s*1.7))*.05;'                                                                  // every picture lays its pools a little differently
        + ' c = mix(c, P[' + o + '], .92*pool(p, vec2(.12+.03*sin(t*3.), .95), vec2(.50,.21), -.5));'                // a long sweep across the top left
        + ' c = mix(c, P[' + (o + 1) + '], .82*pool(p, vec2(.00, .66+.04*sin(t*2.3)), vec2(.18,.25), .3));'          // deeper, tucked into its edge
        + ' c = mix(c, P[' + (o + 2) + '], .62*pool(p, vec2(.46, .50+.05*sin(t*1.9)), vec2(.60,.14), -.62));'        // a pale ribbon
        + ' c = mix(c, P[' + (o + 3) + '], .92*pool(p, vec2(.95, .16+.04*cos(t*2.)), vec2(.38,.27), .65));'          // the large one, lower right
        + ' c = mix(c, P[' + (o + 4) + '], .78*pool(p, vec2(.98, .92+.03*sin(t*1.6)), vec2(.26,.20), -.3));'         // top right
        + ' c = mix(c, P[' + (o + 1) + '], .50*pool(p, vec2(.50+.04*sin(t*1.7), .02), vec2(.24,.14), -.35)); return c; }';      // a last touch near the foot
    })).concat([
    'void main(){',
    '  vec2 uv = gl_FragCoord.xy/res; float asp = res.x/res.y; vec2 q = vec2(uv.x*asp, uv.y); float t = time*.04;',
    '  vec2 w = vec2(fbm(q*1.05+vec2(t, -t*.6), 3), fbm(q*1.05+vec2(7.3-t*.7, 2.1+t*.8), 3)) - .47;',
    '  vec4 o = vec4(0.);',
    '  if(fill > .001){',
    '    vec2 p = uv + w*vec2(.95, .85);',                                                     // bent space, so no pool keeps a round outline
    '    vec3 c = wash0(p, t, seed.x);',
    '    if(turn > .001){',                                                                       // the arriving colours come up where they lie, in soft patches; nothing sweeps across
    '      float n = clamp(fbm(q*1.5 + w*1.4 + 9.1, 4)*1.7 - .32, 0., 1.);',
    '      c = mix(c, wash5(p, t, seed.y), smoothstep(n - .42, n + .42, turn*1.84 - .42));',
    '    }',
    '    float e = uv.y + w.x*.75 + w.y*.35, th = fill*1.75-.38;',                                           // the uneven front of the flood
    '    float a = smoothstep(th+.26, th-.20, e), front = smoothstep(th-.62, th, e)*(1.-smoothstep(.72, 1., fill));',
    '    vec3 hot = mix(vec3(1.,.70,.52), vec3(.78,.55,1.), smoothstep(.2, .85, uv.x+w.y));',
    '    c = mix(c, hot, front*.8);',                                                                        // colour gathers at the front as it climbs
    '    vec3 paper = vec3(.998,.996,.992); float ink = length(paper - c);',                      // it floods up in full colour, then calms as it settles: every tone thins, and the faint edges open to white
    '    c = mix(c, mix(paper, c, .58*smoothstep(.0, .30, ink)), gone);',
    '    c = mix(c, vec3(1.), gone*(1.-smoothstep(.0, .3, uv.y+w.x*.10)));',
    '    o = vec4(c*a, a) + o*(1.-a);',
    '  }',
    '  gl_FragColor = vec4(o.rgb + (hash(gl_FragCoord.xy)-.5)*.004*o.a, o.a);',      // half a shade of dither: no grain to see, and no bands either
    '}'])).join('\n');
  try {
    gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (gl) {
      var sh = function (ty, src) { var s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
      var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      var l = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
      ['res', 'seed', 'time', 'fill', 'gone', 'turn', 'P'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
    }
  } catch (e) { gl = null; if (window.console) console.error(e); }

  var one = $('.s6-one'), two = $('.s6-two'), photo = $('.s6-photo'), nameS = $('.s6-name'), endS = $('.s6-end'), verb = $('.s6-verb'), mean = $('.s6-mean'), frame = $('.s6-frame'), out = $('.s6-out'), peek = $('.s6-peek'), tiers = $$('.s6-tier');
  var vh = 1, small = false, top = {}, arrived = false;
  function measure() {
    var sb = document.querySelector('.sidebar'), over = sb && getComputedStyle(sb).display !== 'none' ? sb.getBoundingClientRect().right - main.getBoundingClientRect().left : 0;
    $$('.s6').forEach(function (el) { el.style.marginLeft = over > 0 && over < 60 ? over + 'px' : ''; });      // start at the sidebar's real edge
    vh = canvas.clientHeight || innerHeight; small = innerWidth <= 860;
    // the space under the carousel should match the space between the three cards and the caravan
    var part = $('.s6-page-part'), traits = $('.story-traits'), pic = two.querySelector('.section'), sr = part.getBoundingClientRect().bottom - traits.getBoundingClientRect().bottom;
    var gap = Math.round(sr + (small ? verb.offsetTop : (vh - frame.offsetHeight) / 2));
    part.style.setProperty('--even', (small ? 16 : Math.max(16, Math.round(gap - (vh - pic.offsetHeight) / 2))) + 'px'); two.style.setProperty('--low', Math.max(40, gap - 16) + 'px');
    [['a', A], ['n', nameS], ['e', endS]].forEach(function (p) { top[p[0]] = p[1].getBoundingClientRect().top + scrollY; });
    if (gl) { var w = canvas.clientWidth, s = Math.min(.5, 640 / w); canvas.width = Math.max(2, Math.round(w * s)); canvas.height = Math.max(2, Math.round(vh * s)); gl.viewport(0, 0, canvas.width, canvas.height); }
    var col = $('.s6-page-part > .bucket').getBoundingClientRect(), scene = canvas.getBoundingClientRect(); two.style.setProperty('--gl', (col.left - scene.left) + 'px'); two.style.setProperty('--gr', (scene.right - col.right) + 'px');      // the second section keeps the margins of the third
    var k = Math.max(canvas.clientWidth / 1509, vh / 864) * 1.09;      // a little larger than the frame, so there is picture to spare when the layers move
    $$('.s6-art').forEach(function (a) { a.style.setProperty('--k', k.toFixed(4)); });
    var ridge = vh / 2 + (349 - 432) * k, y0 = ridge - 46, room = out.offsetTop + out.offsetHeight + 12;      // 349: a little under the tips of the peaks there, on the artboard
    peek.classList.toggle('is-front', room > y0 + 6); peek.style.setProperty('--y', Math.max(y0, room > y0 + 6 ? room : y0).toFixed(1) + 'px');
  }
  function on(el, v) { el.classList.toggle('is-on', v); }
  // the cursor, eased, from -1 to 1 across the scene
  var tx = 0, ty = 0, cx = 0, cy = 0;
  if (!calm) addEventListener('pointermove', function (ev) { if (ev.pointerType === 'touch') return; var r = canvas.getBoundingClientRect(); tx = clamp((ev.clientX - r.left) / r.width * 2 - 1, -1, 1); ty = clamp(ev.clientY / innerHeight * 2 - 1, -1, 1); }, { passive: true });
  // the closing view, back to front: how far each layer still has to rise as the scene arrives (% of its height), and how far it follows the cursor (px)
  var TIER = { sky: [-3, 5, 2], mountains: [9, 10, 5], walkers: [24, 38, 10] };
  var LEAD = calm ? 0 : .08;                                     // a moment of the photograph alone before the colours start to rise
  /* ── the pictures make the gradient, as on the Colour page: every picture has five tones of its own, taken from it and lifted a little so the words lead.
     They lie in pools on white. When the carousel moves, the new tones come up in the same moment as the picture slides in.
     In order: top left sweep, its deeper edge, pale ribbon, lower right, top right. ── */
  var TONES = [['#ffc471', '#ff9f5f', '#ffe9c8', '#ffb276', '#d3e6ae'],       // the temple: saffron roof and gold, and a little of the garden
    ['#92d1f7', '#6cbcf0', '#dcf1fd', '#ffcda3', '#f8bcd8'],                    // the ride: open sky, the sun on the seats, a pink shirt
    ['#bccb8f', '#a6ba79', '#e8ecd0', '#efcd9c', '#cfcde2']].map(function (t) { return t.map(function (h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16) / 255; }); }); });      // the jeep: olive, its lamps, the grey light behind
  var car = two.querySelector('.mcar'), slide = 0, seen = false, now0 = 0, next1 = 0, turn = 0;
  function tones(dt, s) {
    var dots = car.querySelectorAll('.mcar-dots button'), here = two.classList.contains('is-on'); for (var i = 0; i < dots.length; i++) if (dots[i].getAttribute('aria-current') === 'true') slide = i;
    if (s < .05) { now0 = next1 = 0; turn = 0; }                                                     // the colours that rise over the jellyfish are always the first picture's
    if (here && !seen && dots.length) { dots[0].click(); slide = 0; } seen = here;
    if (now0 === next1) { if (here && slide !== now0) { next1 = slide; turn = 0; } }
    else { turn = calm ? 1 : Math.min(1, turn + dt / (slide === next1 ? 1050 : 500)); if (turn >= 1) { now0 = next1; turn = 0; } }      // hurries only if someone is clicking ahead
    gl.uniform2f(U.seed, now0 * 1.3, next1 * 1.3); gl.uniform1f(U.turn, 1 - Math.pow(1 - turn, 2.3));      // starts at once, with the slide, and settles just after it
    gl.uniform3fv(U.P, [].concat.apply([], TONES[now0].concat(TONES[next1])));
  }
  function place(y, now, dt) {
    var s0 = (y - top.a) / vh, s = s0 - LEAD;                                                     // screens scrolled into the first scene
    if (s0 < 3) {
      var up = Math.max(0, s), f = calm ? (s > .5 ? 1 : 0) : clamp((s - .1) / .95, 0, 1), full = f >= 1 && s > 1.1;
      photo.style.transform = 'translate3d(0,' + (-up * 9).toFixed(2) + '%,0) scale(' + (1 + up * .2).toFixed(4) + ')'; photo.style.visibility = full ? 'hidden' : 'visible';
      one.style.opacity = (1 - ramp(s0, .12, .55)).toFixed(3); one.style.transform = 'translate3d(0,' + (-Math.max(0, s0) * 22).toFixed(2) + 'svh,0)'; one.style.visibility = s0 > .57 ? 'hidden' : 'visible'; on(one, arrived);
      two.style.transform = 'translate3d(0,' + (calm ? 0 : (1 - ramp(s, .6, 1.1)) * 10).toFixed(2) + 'svh,0)'; two.style.visibility = s > .6 ? 'visible' : 'hidden'; on(two, s > .78);
      if (gl) {
        tones(dt, s); gl.uniform2f(U.res, canvas.width, canvas.height); gl.uniform1f(U.time, calm ? 30 : 30 + now / 1000); gl.uniform1f(U.fill, f); gl.uniform1f(U.gone, ramp(s, .85, 1.15));
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      } else canvas.style.cssText = 'background:linear-gradient(160deg,#ffd9bd,#fff 45%,#d9c6ff);opacity:' + f;
    }
    var n = (y - top.n) / vh;
    if (n > -1.1 && n < 2.2) {
      nameS.style.setProperty('--g', calm ? 1 : ramp(n, -.8, 0).toFixed(4)); on(verb, n > -.4); on(mean, n > -.2);
      var wide = frame.firstElementChild.offsetWidth, room = Math.max(0, 1 - frame.clientWidth / wide) * 100, go = calm ? .5 : clamp((n + .7) / 2, 0, 1);
      frame.firstElementChild.style.transform = 'translate3d(' + (-room * (.16 + .74 * go)).toFixed(2) + '%,0,0)';
    }
    var e = (y - top.e) / vh;
    if (e > -1.1) {
      on(out, e > -.3); on(peek, e > -.12);
if (!calm) {
        var q = ramp(e, -1, .62); peek.style.setProperty('--m', ((1 - q) * TIER.mountains[0] / 100 * vh).toFixed(1) + 'px'); var m = 1 - Math.pow(.03, dt / 1000); cx += (tx - cx) * m; cy += (ty - cy) * m;
        tiers.forEach(function (el) { var T = TIER[el.dataset.tier]; el.style.transform = 'translate3d(' + ((small ? 0 : -cx * T[1]) + (el.dataset.tier === 'mountains' ? -33 : 0)).toFixed(2) + 'px,calc(' + ((1 - q) * T[0]).toFixed(3) + '% + ' + (small ? 0 : -Math.min(0, cy) * T[2] * .6).toFixed(2) + 'px),0)'; });
      }
    }
  }
  var y = scrollY, last = 0;
  function tick(now) {
    requestAnimationFrame(tick);
    var dt = Math.min(64, now - (last || now)), to = scrollY; last = now;
    y = calm || Math.abs(to - y) > vh * 2 ? to : y + (to - y) * (1 - Math.pow(.0012, dt / 1000)); if (Math.abs(to - y) < .3) y = to;
    place(y, now, dt);
  }
  measure(); addEventListener('resize', measure); addEventListener('load', measure);
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe($('.s6-page-part'));
  setTimeout(function () { arrived = true; }, 300); requestAnimationFrame(tick);

  /* ── the three clips play while on screen; the payment one holds on "successful" before it starts again ── */
  var pay = $('.s6-phone video'), glow = $('.s6-pay canvas'), g2 = glow.getContext('2d'), clips = $$('.s6-page-part video');
  glow.width = 24; glow.height = 18;
  function paintGlow() { if (pay.readyState > 1) try { g2.drawImage(pay, 0, 0, pay.videoWidth, pay.videoHeight * .8, 0, 0, 24, 18); } catch (e) {} if (!pay.paused) requestAnimationFrame(paintGlow); }
  pay.addEventListener('play', paintGlow); pay.addEventListener('loadeddata', paintGlow); pay.addEventListener('seeked', paintGlow);
  pay.addEventListener('ended', function () { setTimeout(function () { if (pay._on) { pay.currentTime = 0; pay.play().catch(function () {}); } }, 1800); });
  if (calm) { pay.addEventListener('loadedmetadata', function () { pay.currentTime = 3.2; }); return; }
  var io = new IntersectionObserver(function (es) { es.forEach(function (x) { var v = x.target; v._on = x.isIntersecting; if (v._on) v.play().catch(function () {}); else v.pause(); }); }, { threshold: .25 });
  clips.forEach(function (v) { io.observe(v === pay ? v.closest('.media') : v); });
  if (pay) { var card = pay.closest('.media'); card.play = function () { pay._on = true; return pay.play(); }; card.pause = function () { pay._on = false; pay.pause(); }; }
})();
