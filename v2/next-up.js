/* Next up — the hand-off at the end of every guideline page. See next-up.css for the look.
   Builds the "Next up" stage for this page from PAGES (sidebar order), then drives the scroll:
   the page's last screen pins (CSS sticky), the sidebar and page slide left, shrink and fade (scrubbed),
   the next page's name, intro and visual arrive as one timed beat, and a pause part-way settles it.
   Load with `defer`. */
(function () {
  var A = '../assets/';
  // Sidebar order. Title, intro and visual are each page's own (its h1, intro and opening visual).
  var PAGES = [
    { key: 'logo-fluid', href: '/v2/logo-fluid.html', title: 'Logo',
      intro: 'The Headout blimp cuts through the noise — a mark travellers spot and trust in an instant. It’s kinetic by design, echoing the spontaneity and movement at the heart of what we do.',
      video: A + 'logo/logo-hero.mp4' },
    { key: 'color', href: '/v2/color.html', title: 'Colour',
      intro: 'Colour is how people recognise us before they read a word. Purps leads: it is the colour that says Headout. Around it sits a wider palette of expression colours and gradients drawn from real experiences.',
      video: A + 'color/color-hero.mp4' },
    { key: 'typography', href: '/v2/typography.html', title: 'Typography',
      intro: 'Typography helps us communicate with clarity and consistency across every product, campaign and customer touchpoint — a shared foundation, so every experience feels recognisably Headout.',
      video: A + 'typography/Halyard_type_header.mp4' },
    { key: 'layout', href: '/v2/layout.html', title: 'Layouts',
      intro: 'Layout is where the logo, colour, type and imagery come together. Ours rests on two ideas: a column grid that keeps every format in order, and portals, a small family of shapes that frame the experience.',
      video: A + 'layout/layout-hero.mp4' },
    { key: 'motion', href: '/v2/motion.html', title: 'Motion',
      intro: 'How Headout moves. Interaction is how the product answers you. Motion is how the brand shows up on its own. Both follow the same four principles.',
      video: A + 'logo/logo-animation.mp4' },            // the page's reel is still a placeholder; same visual as its Overview tile
    { key: 'iconography', href: '/v2/iconography.html', title: 'Iconography',
      intro: 'Icons are small, but they do a lot of work. They help people find their way, scan details at a glance and act with confidence, without adding more words to the screen.',
      video: A + 'iconography/icon-hero.mp4?v=3' },
    { key: 'photography', href: '/v2/photography.html', title: 'Photography',
      intro: 'Everything we show should make someone want to head out. How a photo does that depends on what kind it is, and where it lives.',
      img: A + 'photography/hero/hero-1.jpg?v=2' },
    { key: 'brand-story', href: '/v2/brand-story.html', title: 'Brand story',
      intro: 'Headout is for people who want meaningful work: hard problems, high standards, and work that compounds into craft.',
      img: 'https://cdn-imgix-open.headout.com/brand-page/assets/manifesto-banner.webp?w=1600&auto=format,compress&q=85' }
  ];
  // After the last page, back to the start.
  var OVERVIEW = { href: '/v2/overview.html', title: 'Overview', label: 'Back to the start',
    intro: 'Headout helps people discover and book the best things to do, wherever they are. This is how the brand should look, sound and move everywhere it shows up.',
    img: A + 'logo/logo-action-2.jpg' };

  var root = document.documentElement;
  var main = document.querySelector('.main');
  if (!main) return;
  var key = (/\/([\w-]+?)(?:\.html)?\/?$/.exec(location.pathname) || [])[1];
  var i = -1;
  for (var k = 0; k < PAGES.length; k++) if (PAGES[k].key === key) i = k;
  if (i < 0) return;
  var d = PAGES[i + 1] || OVERVIEW;

  // ── Build: runway (scroll room) + stage, straight after <main> ──
  var arrow = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var media = d.video
    ? '<video muted loop playsinline preload="none" aria-hidden="true"><source src="' + d.video + '" type="video/mp4" /></video>'
    : '<img src="' + d.img + '" alt="" loading="lazy" decoding="async" />';
  var runway = document.createElement('div');
  runway.className = 'nu-runway'; runway.setAttribute('aria-hidden', 'true');
  var stage = document.createElement('section');
  stage.className = 'nu-stage'; stage.setAttribute('aria-labelledby', 'nu-title');
  stage.innerHTML =
    '<div class="nu-inner">' +
      '<div class="nu-col">' +
        '<p class="nu-eyebrow nu-t nu-fade" style="--d:0ms">' + (d.label || 'Next up') + '</p>' +
        '<ol class="nu-rows"><li class="nu-row nu-t" style="--d:50ms"><a href="' + d.href + '" id="nu-title">' +
          '<span class="nu-mask"><span class="nu-rise">' + d.title + '<span class="nu-go">' + arrow + '</span></span></span></a></li></ol>' +
        '<p class="nu-intro nu-t nu-fade" style="--d:130ms">' + d.intro + '</p>' +
      '</div>' +
      '<a class="nu-pane nu-t" style="--d:170ms" href="' + d.href + '" tabindex="-1" aria-hidden="true">' + media + '</a>' +
    '</div>';
  main.after(runway, stage);
  root.classList.add('nu-page');

  // Clicking through: the visual becomes the shared element that lands in the next page's hero
  // (page-transition.js runs the sweep and the cross-document View Transition).
  stage.addEventListener('click', function (e) {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (!e.target.closest('a[href]')) return;
    stage.querySelector('.nu-pane').style.viewTransitionName = 'nu-hero';
    window.__nuMorph = true;
    // Same frame on both sides: freeze the video and hand its exact frame (and time) to the next page,
    // which shows it over its hero until the hero video has seeked to that moment (page-transition.js).
    var v = stage.querySelector('.nu-pane video');
    if (v && v.readyState >= 2 && v.videoWidth) {
      v.pause();
      try {
        var w = Math.min(1280, v.videoWidth), h = Math.round(w * v.videoHeight / v.videoWidth);
        var c = document.createElement('canvas'); c.width = w; c.height = h;
        c.getContext('2d').drawImage(v, 0, 0, w, h);
        sessionStorage.setItem('hd-nu-frame', JSON.stringify({
          src: new URL(v.currentSrc, location.href).pathname, t: v.currentTime, img: c.toDataURL('image/jpeg', 0.9), at: Date.now()
        }));
      } catch (err) {}
    }
  });
  addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    var pane = stage.querySelector('.nu-pane'); if (pane) pane.style.viewTransitionName = '';
    window.__nuMorph = false;
  });

  // Reduced motion: no pin, no slide — the stage is just the last section (see CSS), with its video as a still.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    [].forEach.call(stage.querySelectorAll('video source'), function (src) { src.src += '#t=0.1'; }); // a still first frame
    [].forEach.call(stage.querySelectorAll('video'), function (v) { v.preload = 'metadata'; v.load(); });
    return;
  }

  // Phones: the stage is a plain section below the page (CSS). No pin or wipe; the arrival plays when it scrolls into view.
  var flat = matchMedia('(max-width: 860px)');
  var side = document.querySelector('.sidebar');
  var mhead = document.querySelector('.m-header');
  var index = document.querySelector('.index');
  var triggers = [].slice.call(stage.querySelectorAll('.nu-t'));
  var videos = [].slice.call(stage.querySelectorAll('video'));

  // Pin: sticky with a negative top, so the page sticks the moment its bottom meets the viewport bottom.
  // CSS does the holding (on the compositor), so the page never jitters vertically.
  function pinTop() { main.style.setProperty('--nu-top', (innerHeight - main.offsetHeight) + 'px'); }
  pinTop();
  root.classList.add('nu-ready');
  stage.inert = !flat.matches;
  addEventListener('resize', pinTop);
  if ('ResizeObserver' in window) new ResizeObserver(pinTop).observe(main);

  var END_SCALE = .9, FADE_TO = .3, cur = 0, last = -1, colLeft = null;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function seg(p, a, b) { return clamp((p - a) / (b - a), 0, 1); }          // progress of p inside [a, b]
  function inOut(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; } // on-screen movement

  function read() {
    var H = runway.offsetHeight;
    var into = clamp(innerHeight - runway.getBoundingClientRect().top, 0, H);
    return { into: into, p: H ? into / H : 0 };
  }
  // where the arriving column starts, at rest (transforms stripped for the measurement)
  function measure() {
    colLeft = Math.min.apply(null, triggers.map(function (el) {
      var t = el.style.transform; el.style.transform = 'none';
      var x = el.getBoundingClientRect().left; el.style.transform = t; return x;
    }));
  }

  function apply(p) {
    var vw = innerWidth, vh = innerHeight, on = p > .001;
    root.classList.toggle('nu-on', on);

    var sideX = -((side ? side.offsetWidth : 0) + 24) * inOut(seg(p, 0, .35));  // the sidebar leaves first
    var pageX = -(vw <= 900 ? .9 : .78) * vw * inOut(seg(p, .08, .9));
    var sc = 1 - (1 - END_SCALE) * inOut(seg(p, 0, .8));                         // recedes as it leaves
    var cx = vw / 2, cy = vh / 2, S = ' scale(' + sc.toFixed(4) + ')';
    var fade = on ? (1 - (1 - FADE_TO) * seg(p, .15, .9)).toFixed(3) : '';

    // Once stuck, the page's last screen is its bottom vh: pivot and clip are fixed in its own coordinates.
    var Hm = main.offsetHeight;
    main.style.transformOrigin = on ? (cx - main.offsetLeft) + 'px ' + (Hm - vh + cy) + 'px' : '';
    main.style.transform = on ? 'translate3d(' + pageX + 'px,0,0)' + S : '';
    main.style.clipPath = on ? 'inset(' + (Hm - vh) + 'px 0 0 -' + main.offsetLeft + 'px round ' + (16 * seg(p, 0, .3)).toFixed(1) + 'px)' : '';
    main.style.opacity = fade;
    if (side) {
      side.style.transformOrigin = on ? cx + 'px ' + cy + 'px' : '';
      side.style.transform = on ? 'translate3d(' + (pageX + sideX) + 'px,0,0)' + S : '';
      side.style.opacity = fade;
    }
    if (mhead) {
      mhead.style.transformOrigin = on ? cx + 'px ' + cy + 'px' : '';
      mhead.style.transform = on ? 'translate3d(' + pageX + 'px,0,0)' + S : '';
      mhead.style.opacity = fade;
    }
    if (index) index.style.opacity = on ? String(1 - seg(p, 0, .15)) : '';

    // The page is see-through, so the stage only exists to the right of its edge.
    var edge = Math.max(0, pageX + cx + (vw - cx) * sc);
    stage.style.clipPath = on ? 'inset(0 0 0 ' + edge.toFixed(1) + 'px)' : '';

    // Arrival: one ordered beat (delays in CSS) once the page has cleared the column.
    if (colLeft === null) measure();
    var inView = on && colLeft - edge > 0;
    triggers.forEach(function (el) { if (el.classList.contains('is-in') !== inView) el.classList.toggle('is-in', inView); });

    // Reachable (tab, screen readers, clicks) only once it's there; video plays only while it's seen.
    var live = p > .5;
    if (stage.inert === live) stage.inert = !live;
    videos.forEach(function (v) {
      if (on && v.paused) { if (v.preload === 'none') v.preload = 'auto'; v.play().catch(function () {}); }
      else if (!on && !v.paused) v.pause();
    });
  }
  addEventListener('resize', function () { colLeft = null; last = -1; });
  addEventListener('load', function () { colLeft = null; last = -1; });

  // Settle: if scrolling pauses part-way, finish in the direction you were going — a stray notch is undone,
  // a real push completes. Waits for a pause, not 'scrollend' (a notched wheel ends a scroll every notch).
  var lastY = scrollY, dir = 1, settleT = 0;
  function settle() {
    if (flat.matches) return;
    var r = read();
    if (r.p <= .01 || r.p >= .99) return;
    var goEnd = dir > 0 ? r.p > .15 : r.p > .85;
    var base = scrollY - r.into;
    scrollTo({ top: goEnd ? base + runway.offsetHeight : base, behavior: 'smooth' });
  }
  addEventListener('scroll', function () {
    var y = scrollY; if (y !== lastY) dir = y > lastY ? 1 : -1; lastY = y;
    clearTimeout(settleT); settleT = setTimeout(settle, 420);
  }, { passive: true });

  // The vertical pin is CSS; the slide, shrink and fade follow a lightly smoothed copy of the scroll.
  // Time-based (τ ≈ 80ms) so it feels the same at 60Hz and 120Hz; idle frames do no work.
  var prevT = 0, running = false;
  function frame(now) {
    if (flat.matches) { running = false; return; }
    var p = read().p, dt = Math.min(64, now - prevT); prevT = now;
    cur += (p - cur) * (1 - Math.exp(-dt / 80));
    if (Math.abs(p - cur) < .0005) cur = p;
    if (cur !== last) { apply(cur); last = cur; }
    requestAnimationFrame(frame);
  }
  function start() { if (running || flat.matches) return; running = true; last = -1; requestAnimationFrame(function (t) { prevT = t; frame(t); }); }
  // Clear everything the wipe set inline, so the page and stage sit in normal flow
  function unwipe() {
    root.classList.remove('nu-on');
    [main, side, mhead].forEach(function (el) { if (el) { el.style.transform = el.style.transformOrigin = el.style.clipPath = el.style.opacity = ''; } });
    if (index) index.style.opacity = '';
    stage.style.clipPath = ''; stage.inert = false;
  }
  var seen = false;
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
    seen = es[0].isIntersecting;
    if (!flat.matches) return;
    triggers.forEach(function (el) { el.classList.toggle('is-in', seen); });
    videos.forEach(function (v) { if (seen) { if (v.preload === 'none') v.preload = 'auto'; v.play().catch(function () {}); } else v.pause(); });
  }, { threshold: 0.25 }).observe(stage);
  function onMode() {
    if (flat.matches) {
      unwipe();
      triggers.forEach(function (el) { el.classList.toggle('is-in', seen); });
    } else { cur = 0; colLeft = null; start(); }
  }
  if (flat.addEventListener) flat.addEventListener('change', onMode); else flat.addListener(onMode);
  if (flat.matches) onMode(); else start();

  addEventListener('pageshow', function (e) { if (e.persisted && !flat.matches) { cur = read().p; last = -1; } });
})();
