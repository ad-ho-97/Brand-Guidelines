/* Colour + Typography page behaviours (ported from the Netlify build).
   Every block checks for its element first, so this file is safe on any page.
   Shell behaviours (nav, index rail, mobile sheet) live in logo.js. */
(function () {
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var C = '../assets/color/', T = '../assets/typography/';

  /* ─── Media carousels ─── */
  var CAROUSELS = {
    alignment: [
      { type: 'image', src: T + 'alignment-1.jpg', alt: 'Two Headout YouTube channel banners with left-aligned headlines' },
      { type: 'image', src: T + 'alignment-3.jpg', alt: 'Alignment example' },
      { type: 'image', src: T + 'alignment-4.jpg', alt: 'Alignment example' },
      { type: 'image', src: T + 'alignment-2.jpg', alt: 'Alignment example' },
      { type: 'image', src: T + 'alignment-6.jpg?v=2', alt: 'A presentation slide on stage with a left-aligned headline and body copy' },
      { type: 'image', src: T + 'alignment-5.jpg', alt: 'A Headout notification with a left-aligned title and message' }
    ]
  };

  var ICON = {
    prev: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    next: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 5l7 7-7 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    expand: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    close: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
  };

  function mediaEl(s, cover) {
    var el;
    if (s.type === 'node') return s.node.cloneNode(true);
    if (s.type === 'video') {
      el = document.createElement('video');
      el.muted = true; el.loop = true; el.playsInline = true; el.preload = 'metadata';
      if (!reduceMotion) el.autoplay = true;
      el.src = s.src; el.setAttribute('aria-label', s.alt || '');
    } else {
      el = document.createElement('img');
      el.src = s.src; el.alt = s.alt || ''; el.loading = 'lazy'; el.decoding = 'async';
    }
    el.style.objectFit = cover ? 'cover' : 'contain';
    return el;
  }

  // Slides come from CAROUSELS[data-carousel], or from the carousel's own children
  // (<img>, <video> or any placeholder element) when it has no data-carousel.
  function slidesFromMarkup(car) {
    return Array.prototype.map.call(car.children, function (el) {
      if (el.tagName === 'IMG') return { type: 'image', src: el.getAttribute('src'), alt: el.getAttribute('alt') || '' };
      if (el.tagName === 'VIDEO') { var so = el.querySelector('source'); return { type: 'video', src: el.getAttribute('src') || (so && so.getAttribute('src')), alt: el.getAttribute('aria-label') || '' }; }
      return { type: 'node', node: el };
    });
  }
  var cars = document.querySelectorAll('.mcar');
  if (cars.length) {
    // Lightbox (one per page)
    var lb = document.createElement('div');
    lb.className = 'mcar-lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Expanded media');
    lb.innerHTML = '<button class="mlb-close" type="button" aria-label="Close">' + ICON.close + '</button>' +
      '<button class="mlb-nav prev" type="button" aria-label="Previous">' + ICON.prev + '</button>' +
      '<div class="mlb-stage"></div>' +
      '<button class="mlb-nav next" type="button" aria-label="Next">' + ICON.next + '</button>';
    document.body.appendChild(lb);
    var lbStage = lb.querySelector('.mlb-stage'), lbPrev = lb.querySelector('.prev'), lbNext = lb.querySelector('.next'), lbClose = lb.querySelector('.mlb-close');
    var lbSlides = [], lbIdx = 0, lbReturn = null;
    function lbRender() {
      lbStage.innerHTML = ''; lbStage.appendChild(mediaEl(lbSlides[lbIdx], false));
      lbPrev.disabled = lbIdx <= 0; lbNext.disabled = lbIdx >= lbSlides.length - 1;
    }
    var lbClearT;
    function lbOpen(slides, i, from) {
      clearTimeout(lbClearT);
      lbSlides = slides; lbIdx = i; lbReturn = from; lbRender();
      // Grow out of the carousel it came from: origin = carousel centre, in stage coordinates
      var src = from && from.closest('.mcar');
      if (src) {
        lb.classList.add('measuring');
        var r = src.getBoundingClientRect(), st = lbStage.getBoundingClientRect();
        lb.classList.remove('measuring');
        lbStage.style.transformOrigin = (r.left + r.width / 2 - st.left) + 'px ' + (r.top + r.height / 2 - st.top) + 'px';
      }
      lb.classList.add('on'); lbClose.focus();
    }
    function lbShut() {
      lb.classList.remove('on');
      clearTimeout(lbClearT);
      lbClearT = setTimeout(function () { lbStage.innerHTML = ''; }, 160);   // keep the media visible while it fades out
      if (lbReturn) lbReturn.focus();
    }
    lbPrev.addEventListener('click', function () { if (lbIdx > 0) { lbIdx--; lbRender(); } });
    lbNext.addEventListener('click', function () { if (lbIdx < lbSlides.length - 1) { lbIdx++; lbRender(); } });
    lbClose.addEventListener('click', lbShut);
    lb.addEventListener('click', function (e) { if (e.target === lb) lbShut(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('on')) return;
      if (e.key === 'Escape') lbShut();
      else if (e.key === 'ArrowLeft') lbPrev.click();
      else if (e.key === 'ArrowRight') lbNext.click();
      else if (e.key === 'Tab') { // keep focus inside the dialog
        var f = [lbClose, lbPrev, lbNext].filter(function (b) { return !b.disabled; });
        var i = f.indexOf(document.activeElement);
        e.preventDefault(); f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
      }
    });

    cars.forEach(function (car) {
      var slides = car.dataset.carousel ? (CAROUSELS[car.dataset.carousel] || []) : slidesFromMarkup(car);
      if (!slides.length) return;
      car.textContent = '';
      var label = car.getAttribute('aria-label') || 'Media';
      car.setAttribute('role', 'region'); car.setAttribute('aria-roledescription', 'carousel');
      var idx = 0, wrap = !!car.dataset.auto;
      var track = document.createElement('div'); track.className = 'mcar-track';
      slides.forEach(function (s, i) {
        var sl = document.createElement('div'); sl.className = 'mcar-slide';
        sl.setAttribute('role', 'group'); sl.setAttribute('aria-roledescription', 'slide'); sl.setAttribute('aria-label', (i + 1) + ' of ' + slides.length);
        sl.appendChild(mediaEl(s, true)); track.appendChild(sl);
      });
      function btn(cls, html, aria) { var b = document.createElement('button'); b.type = 'button'; b.className = cls; b.innerHTML = html; b.setAttribute('aria-label', aria); return b; }
      var chev = '<img src="../assets/ui/carousel-chevron.svg" width="18" height="18" alt="" draggable="false" />';
      var prev = btn('mcar-btn prev', chev, 'Previous slide');
      var next = btn('mcar-btn next', chev, 'Next slide');
      var expand = btn('mcar-expand', ICON.expand, 'Expand ' + label.toLowerCase());
      var dots = document.createElement('div'); dots.className = 'mcar-dots';
      var dotBtns = slides.map(function (_, i) {
        var d = btn('', '', 'Slide ' + (i + 1));
        dots.appendChild(d); return d;
      });
      // Control bar (Figma 13998:54412): previous · dots · next, across the bottom
      var bar = document.createElement('div'); bar.className = 'mcar-bar';
      bar.append(prev, dots, next);
      car.append(track, expand, bar);
      var vids = track.querySelectorAll('video');
      var n = slides.length, SLIDE_MS = parseInt(getComputedStyle(car).getPropertyValue('--slide-ms'), 10) || 450;   // a carousel can set its own pace in CSS
      // Seamless loop: a copy of slide 1 sits after the last slide. Last → first slides onto the copy, then
      // snaps (invisibly) back to the real slide 1, so the loop never rewinds across every slide.
      var loop = wrap && n > 1 && !reduceMotion;
      if (loop) {
        var clone = track.firstChild.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true'); clone.inert = true;
        clone.querySelectorAll('video').forEach(function (v) { v.autoplay = false; v.removeAttribute('autoplay'); v.pause(); });
        track.appendChild(clone);
      }
      var pos = 0, snapT = 0;
      function render(p, animate) {
        track.style.transition = animate ? '' : 'none';
        track.style.transform = 'translateX(' + (-p * 100) + '%)';
        if (!animate) void track.offsetWidth;   // commit the jump before any transition that follows
        pos = p;
        clearTimeout(snapT);
        if (p === n) snapT = setTimeout(function () { render(0, false); }, SLIDE_MS + 60);
      }
      var onSlide = function () {};   // set by autoplay below
      // dir: +1 = forwards, -1 = backwards, 0 = jump (dots). moved: the drag already set the track position.
      function go(i, dir, moved) {
        i = Math.max(0, Math.min(i, n - 1));
        if (!moved) {
          if (pos === n) render(0, false);                                   // finish a pending loop snap first
          if (loop && dir === 1 && idx === n - 1 && i === 0) render(n, true);
          else if (loop && dir === -1 && idx === 0 && i === n - 1) { render(n, false); render(n - 1, true); }
          else render(i, true);
        }
        idx = i;
        dotBtns.forEach(function (d, k) { d.setAttribute('aria-current', String(k === idx)); });
        track.querySelectorAll('.mcar-slide').forEach(function (s, k) { s.inert = k !== idx; });
        prev.disabled = !wrap && idx === 0; next.disabled = !wrap && idx === n - 1;
        onSlide();
      }
      function step(d) { go(wrap ? (idx + d + n) % n : idx + d, d); }
      prev.addEventListener('click', function () { step(-1); });
      next.addEventListener('click', function () { step(1); });
      dotBtns.forEach(function (d, i) { d.addEventListener('click', function () { go(i, 0); }); });
      expand.addEventListener('click', function () { lbOpen(slides, idx, expand); });
      // Swipe (touch and pen): the track follows the finger; a flick or a 20% drag moves on, otherwise it settles back
      var drag = null;
      car.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' || e.target.closest('.mcar-bar, .mcar-expand') || drag) return;
        drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), dx: 0, on: false };
      });
      car.addEventListener('pointermove', function (e) {
        if (!drag || e.pointerId !== drag.id) return;
        var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (!drag.on) {
          if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { drag = null; return; }   // vertical: let the page scroll
          if (Math.abs(dx) < 8) return;
          drag.on = true; car.setPointerCapture(e.pointerId); car.classList.add('is-dragging'); onSlide.pause && onSlide.pause();
          if (pos === n) render(0, false);
          // dragging right from slide 1 in a loop: stand on the copy so the last slide is there to pull in
          drag.base = (loop && idx === 0 && dx > 0) ? n : idx;
          render(drag.base, false);
        }
        var edge = !loop && ((idx === 0 && dx > 0) || (idx === n - 1 && dx < 0));
        drag.dx = edge ? dx * 0.3 : dx;                                       // friction past the ends instead of a hard stop
        track.style.transform = 'translateX(calc(' + (-drag.base * 100) + '% + ' + drag.dx + 'px))';
      });
      function endDrag(e) {
        if (!drag || e.pointerId !== drag.id) return;
        var d = drag; drag = null;
        if (!d.on) return;
        car.classList.remove('is-dragging');
        var w = car.clientWidth, v = Math.abs(d.dx) / Math.max(1, performance.now() - d.t);
        var dir = (Math.abs(d.dx) > w * 0.2 || v > 0.11) ? (d.dx < 0 ? 1 : -1) : 0;
        var target = dir ? (wrap ? (idx + dir + n) % n : idx + dir) : idx;
        if (target < 0 || target > n - 1) { target = idx; dir = 0; }
        var p = dir === 0 ? d.base : d.base + dir;                          // visual slot to settle into
        render(p, true);
        go(target, dir, true);
      }
      car.addEventListener('pointerup', endDrag);
      car.addEventListener('pointercancel', endDrag);
      render(0, false); go(0, 0, true);
      // Autoplay (data-auto="ms"). Image slides hold for ms; video slides play once from the start and
      // advance when they end. Pauses (and later resumes where it left off) while the pointer is on the dots
      // or expand button (not the chevrons), while a control has keyboard focus, off-screen and in a background tab. Off for reduced motion.
      var ms = parseInt(car.dataset.auto || '0', 10);
      var slideEls = track.querySelectorAll('.mcar-slide');   // includes the loop copy at [n]; idx never reaches it
      var auto = ms > 0 && slides.length > 1 && !reduceMotion;
      var onControls = false, kbFocus = false, vis = false, timer = 0, left = ms, startedAt = 0;
      function activeVideo() { return slideEls[idx].querySelector('video'); }
      function canRun() { return auto && vis && !onControls && !kbFocus && !document.hidden && !(drag && drag.on); }
      // Progress fill in the active dot: it runs with the image hold (or the video's playback) and freezes when the clock pauses
      var fills = auto ? dotBtns.map(function (d) { var w = document.createElement('span'); w.className = 'mcar-prog'; w.setAttribute('aria-hidden', 'true'); var f = document.createElement('i'); w.appendChild(f); d.appendChild(w); return f; }) : [];
      if (auto) car.classList.add('is-auto');
      function setFill(p, dur) {
        var f = fills[idx]; if (!f) return;
        if (dur) { f.style.transition = 'none'; f.style.transform = 'scaleX(' + fillNow() + ')'; void f.offsetWidth; }   // commit the start point, or a fresh dot jumps to full
        f.style.transition = dur ? 'transform ' + dur + 'ms linear' : 'none'; f.style.transform = 'scaleX(' + p + ')';
      }
      function fillNow() { var f = fills[idx]; return f ? new DOMMatrix(getComputedStyle(f).transform).a : 0; }
      var raf = 0;
      function videoFill() { var v = activeVideo(); if (v && v.duration) setFill(Math.min(1, v.currentTime / v.duration), 0); raf = requestAnimationFrame(videoFill); }
      function stopClock() { if (timer) { clearTimeout(timer); timer = 0; left -= performance.now() - startedAt; setFill(fillNow(), 0); } }
      function advance() { step(1); }
      function tick() {
        // keep every video except the active one paused; the active one plays only while running
        vids.forEach(function (v) { if (v !== activeVideo()) v.pause(); });
        var v = activeVideo();
        if (v) { stopClock(); if (canRun() || (!auto && vis && !reduceMotion)) v.play().catch(function () {}); else v.pause(); return; }
        if (canRun()) { if (!timer) { startedAt = performance.now(); setFill(1, Math.max(0, left)); timer = setTimeout(function () { timer = 0; advance(); }, Math.max(0, left)); } }
        else stopClock();
      }
      onSlide = function () {
        clearTimeout(timer); timer = 0; left = ms + SLIDE_MS;   // image holds for ms once it has landed
        fills.forEach(function (f) { f.style.transition = 'none'; f.style.transform = 'scaleX(0)'; });
        var v = activeVideo(); if (v && auto) v.currentTime = 0;
        tick();
      };
      onSlide.pause = tick;   // a drag started: canRun() is now false, so this stops the clock
      if (auto) vids.forEach(function (v) {
        v.loop = false; v.autoplay = false;
        v.addEventListener('ended', function () { if (v === activeVideo()) advance(); });
        v.addEventListener('playing', function () { if (v === activeVideo() && !raf) videoFill(); });
        v.addEventListener('pause', function () { cancelAnimationFrame(raf); raf = 0; });
      });
      // the chevrons don't pause: they're for moving on, not for holding a slide
      [dots, expand].forEach(function (el) {
        el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { onControls = true; tick(); } });
        el.addEventListener('pointerleave', function () { onControls = false; tick(); });
      });
      car.addEventListener('focusin', function (e) { kbFocus = e.target.matches(':focus-visible'); tick(); });
      car.addEventListener('focusout', function () { kbFocus = false; tick(); });
      document.addEventListener('visibilitychange', tick);
      if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; tick(); }, { threshold: 0.3 }).observe(car);
      else { vis = true; tick(); }
    });
  }

  /* ─── Colour decks ─── */
  function lum(hex) { var n = parseInt(hex.slice(1), 16); return (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255; }
  var live = document.createElement('p');
  live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite');
  live.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)';
  document.body.appendChild(live);
  // Swap text through a short blur so it reads as one label changing, not two words jumping
  function swapText(el, text) {
    if (reduceMotion) { el.textContent = text; return; }
    clearTimeout(el._s); el.classList.add('is-swapping');
    el._s = setTimeout(function () { el.textContent = text; el.classList.remove('is-swapping'); }, 110);
  }
  function copyHex(card, c) {
    var span = card.querySelector('.hex');
    function done() { swapText(span, 'Copied ✓'); live.textContent = c.n + ' ' + c.h + ' copied'; clearTimeout(span._t); span._t = setTimeout(function () { swapText(span, c.h); }, 1200); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(c.h).then(done, done); else done();
  }
  function buildDeck(id, colors, cardW) {
    var deck = document.getElementById(id); if (!deck) return;
    var cl = document.createElement('div'); cl.className = 'deck-cluster'; deck.appendChild(cl);
    var n = colors.length, step = n > 1 ? (100 - cardW) / (n - 1) : 0;
    var stacked = window.matchMedia('(max-width: 860px)'), touch = window.matchMedia('(hover: none)').matches;
    var cards = colors.map(function (c, i) {
      var card = document.createElement('button');
      card.type = 'button';
      card.className = 'deck-card' + (lum(c.h) > 0.88 ? ' lite' : '');
      card.style.left = (i * step).toFixed(3) + '%'; card.style.width = cardW + '%'; card.style.background = c.h;
      card.setAttribute('aria-label', c.n + ', ' + c.h + '. Copy hex');
      card.innerHTML = '<span class="dk-info" style="color:' + (c.ink || (lum(c.h) > 0.6 ? '#111111' : '#FFFFFF')) + '"><span class="nm">' + c.n + '</span><span class="dk-right"><span class="hex">' + c.h + '</span><span class="hint">' + (touch ? 'Tap to copy' : 'Click to copy') + '</span></span></span>';
      // Phones: the first tap opens a card in the stack, a tap on the open card copies. Desktop: click copies.
      card.addEventListener('click', function () {
        if (stacked.matches && !card.classList.contains('is-open')) { cards.forEach(function (x) { x.classList.toggle('is-open', x === card); }); return; }
        copyHex(card, c);
      });
      cl.appendChild(card); return card;
    });
    cards[0].classList.add('is-open');   // only has an effect in the mobile stack
    function lift(card) { if (reduceMotion) return; cards.forEach(function (c) { c.style.transform = 'translateY(-20px)'; }); card.style.transform = 'translateY(-96px) rotate(-0.6deg)'; }
    function drop() { cards.forEach(function (c) { c.style.transform = ''; }); }
    cards.forEach(function (card) { card.addEventListener('mouseenter', function () { lift(card); }); card.addEventListener('focus', function () { lift(card); }); });
    cl.addEventListener('mouseleave', drop); cl.addEventListener('focusout', function (e) { if (!cl.contains(e.relatedTarget)) drop(); });
  }
  buildDeck('deck-primary', [{ n: 'Purps', h: '#8000FF' }, { n: 'White', h: '#FFFFFF' }, { n: 'Slate Black', h: '#111111' }], 66);
  buildDeck('deck-secondary', [{ n: 'Pink', h: '#FE3394' }, { n: 'Green', h: '#15D676' }, { n: 'Blue', h: '#00D5FF' }, { n: 'Yellow', h: '#FFE900' }, { n: 'Orange', h: '#FF7B00' }], 32);

  // Playground: tints and shades per family, lightest to deepest. `b` is the index of the core colour.
  // Purps, Neutral and Red are Eevee's colors.core.purps / grey / warningred; the five secondary ranges are the revised palette.
  function buildRamps(id, rows) {
    var host = document.getElementById(id); if (!host) return;
    var noHover = window.matchMedia('(hover: none)').matches;
    rows.forEach(function (r) {
      var row = document.createElement('div'); row.className = 'ramp';
      var head = document.createElement('div'); head.className = 'ramp-head';
      var nm = document.createElement('span'); nm.textContent = r.n;
      var read = document.createElement('span'); read.className = 'ramp-read'; read.textContent = r.s[r.b];
      head.append(nm, read);
      var strip = document.createElement('div'); strip.className = 'ramp-strip';
      strip.setAttribute('role', 'group'); strip.setAttribute('aria-label', r.n + ', ' + r.s.length + ' steps, lightest to deepest');
      var cur = r.b, shown = r.s[r.b];
      function say(t) { if (t === shown) return; shown = t; swapText(read, t); }
      var sws = r.s.map(function (h, i) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'ramp-sw' + (i === r.b && r.wide ? ' is-base' : '');
        b.style.background = h; b.tabIndex = i === r.b ? 0 : -1;
        var lab = document.createElement('span'); lab.className = 'ramp-lab'; lab.setAttribute('aria-hidden', 'true');
        lab.style.color = lum(h) > 0.6 ? '#111111' : '#FFFFFF'; lab.textContent = h; b.appendChild(lab);
        b.setAttribute('aria-label', r.n + ' ' + (i + 1) + ' of ' + r.s.length + ', ' + h + '. Copy hex');
        b.addEventListener('pointerenter', function () { say(h); });
        b.addEventListener('focus', function () { cur = i; sws.forEach(function (x, k) { x.tabIndex = k === i ? 0 : -1; }); say(h); });
        b.addEventListener('click', function () {
          // "Copied" lands in the step that was clicked; touch has no hover label, so the readout says it there too
          function done() {
            swapText(lab, 'Copied'); b.classList.add('is-copied'); live.textContent = r.n + ' ' + h + ' copied';
            if (noHover) say('Copied ' + h);
            clearTimeout(b._t); b._t = setTimeout(function () { swapText(lab, h); b.classList.remove('is-copied'); if (noHover) say(h); }, 1200);
          }
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(h).then(done, done); else done();
        });
        strip.appendChild(b); return b;
      });
      strip.addEventListener('pointerleave', function () { if (!strip.contains(document.activeElement)) say(r.s[r.b]); });
      strip.addEventListener('focusout', function (e) { if (!strip.contains(e.relatedTarget)) say(r.s[r.b]); });
      // One tab stop per family; arrow keys walk the steps
      strip.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (e.key === 'Home') { d = -cur; } else if (e.key === 'End') { d = sws.length - 1 - cur; }
        if (!d) return; e.preventDefault(); sws[Math.max(0, Math.min(sws.length - 1, cur + d))].focus();
      });
      row.append(head, strip); host.appendChild(row);
    });
  }
  buildRamps('ramps-playground', [
    { n: 'Purps', b: 11, s: ['#F8F6FF', '#F3E9FF', '#ECD9FF', '#E6D1FF', '#E6CCFF', '#DFBFFF', '#D9B3FF', '#CC99FF', '#C68CFF', '#B266FF', '#9933FF', '#8000FF', '#7300E5', '#6600CC', '#330066', '#150029'] },
    { n: 'Pink',   b: 3, wide: true, s: ['#FFF2F8', '#FFA4CF', '#FF66AF', '#FE3394', '#CC0062', '#660031'] },
    { n: 'Green',  b: 3, wide: true, s: ['#DEFFEE', '#AAFFD4', '#49EE9C', '#15D676', '#10A35A', '#095730'] },
    { n: 'Blue',   b: 3, wide: true, s: ['#D6F8FF', '#A4F0FF', '#66E6FF', '#00D5FF', '#0095B2', '#00404D'] },
    { n: 'Yellow', b: 3, wide: true, s: ['#FFFDE5', '#FFF9B5', '#FFF266', '#FFE900', '#B2A300', '#4D4600'] },
    { n: 'Orange', b: 3, wide: true, s: ['#FFEAD7', '#FFD5AE', '#FFAD60', '#FF7B00', '#B25600', '#4D2500'] },
    { n: 'Neutral', b: 5, s: ['#FAFAFA', '#F8F8F8', '#F0F0F0', '#E2E2E2', '#C4C4C4', '#9F9F9F', '#888888', '#666666', '#444444', '#222222'] },
    { n: 'Red',    b: 4, s: ['#FFE5E5', '#FFD8D8', '#EF9494', '#EF4C4C', '#EF0404', '#D60404', '#BD0303', '#570101'] }
  ]);

  /* ─── Suggested combinations tool ─── */
  var field = document.getElementById('ct-field');
  if (field) {
    var dot = document.getElementById('ct-dot'), cardT = document.getElementById('ct-card-top'), cardB = document.getElementById('ct-card-bot');
    var layers = field.querySelectorAll('.ct-state');
    // The glass shape and the dot live in a stage that always keeps the artwork's 399:506 proportion,
    // so the field can be shorter on phones without squashing the shape. Positions are measured against the stage.
    var stage = field.querySelector('.ct-stage') || field;
    var VERTS = [
      { x: 0.3016, y: 0.4994, tint: '#8000FF', name: 'Purps',  key: 'purps' },
      { x: 0.3839, y: 0.3570, tint: '#FE3394', name: 'Pink',   key: 'pink' },
      { x: 0.6218, y: 0.3570, tint: '#FF7B00', name: 'Orange', key: 'orange' },
      { x: 0.7034, y: 0.4994, tint: '#FFE900', name: 'Yellow', key: 'yellow' },
      { x: 0.6218, y: 0.6430, tint: '#15D676', name: 'Green',  key: 'green' },
      { x: 0.3839, y: 0.6430, tint: '#00D5FF', name: 'Blue',   key: 'blue' }
    ];
    VERTS.forEach(function (v) { ['top', 'bot'].forEach(function (p) { var im = new Image(); im.src = C + 'combo-' + v.key + '-' + p + '.jpg'; }); });
    var BRIGHT = { 3: 1, 4: 1 };
    var target = 0, shown = -1, cx = VERTS[0].x, cy = VERTS[0].y;
    // New image fades in over the old one through a light blur; the old layers are cleared once it lands
    function setCard(card, src, alt, delay) {
      if (card.dataset.src === src) return;
      var first = !card.dataset.src; card.dataset.src = src;
      var im = new Image(); im.src = src; im.alt = alt;
      if (first || reduceMotion) { card.innerHTML = ''; card.appendChild(im); return; }
      im.className = 'is-new'; im.style.transitionDelay = (delay || 0) + 'ms';
      var insert = function () {
        if (card.dataset.src !== src) return;            // a newer mood was picked while this one decoded
        card.appendChild(im);
        requestAnimationFrame(function () { requestAnimationFrame(function () { im.classList.remove('is-new'); }); });
        clearTimeout(card._clr);
        card._clr = setTimeout(function () {
          Array.prototype.slice.call(card.querySelectorAll('img')).forEach(function (x) { if (x !== card.lastElementChild) x.remove(); });
        }, 380 + (delay || 0));
      };
      if (im.decode) im.decode().then(insert, insert); else insert();
    }
    function show(i) {
      layers.forEach(function (l, k) { l.classList.toggle('on', k === i); });
      field.classList.toggle('bright', !!BRIGHT[i]);
      var v = VERTS[i];
      cardT.style.setProperty('--tint', v.tint); cardB.style.setProperty('--tint', v.tint);
      setCard(cardT, C + 'combo-' + v.key + '-top.jpg', 'Headout work themed in ' + v.name);
      setCard(cardB, C + 'combo-' + v.key + '-bot.jpg', 'Headout work themed in ' + v.name, 60);
      dot.setAttribute('aria-valuenow', String(i + 1)); dot.setAttribute('aria-valuetext', v.name);
      shown = i;
    }
    function nearest(px, py) { var b = 0, bd = Infinity; VERTS.forEach(function (v, i) { var d = (px - v.x) * (px - v.x) + (py - v.y) * (py - v.y); if (d < bd) { bd = d; b = i; } }); return b; }
    var TRAVEL = reduceMotion ? 1 : 450, DWELL = 2200;
    function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
    function easeBack(t) { var c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
    // Keep a dragged point inside the hexagon: pull it toward the centre onto the nearest edge (pixel space)
    var HX = VERTS.reduce(function (a, v) { return a + v.x; }, 0) / 6, HY = VERTS.reduce(function (a, v) { return a + v.y; }, 0) / 6;
    function clampHex(px, py) {
      var dx = (px - HX) * fw, dy = (py - HY) * fh, best = 1;
      for (var i = 0; i < 6; i++) {
        var a = VERTS[i], b = VERTS[(i + 1) % 6];
        var ax = (a.x - HX) * fw, ay = (a.y - HY) * fh, ex = (b.x - a.x) * fw, ey = (b.y - a.y) * fh;
        var den = dx * ey - dy * ex; if (Math.abs(den) < 1e-6) continue;
        var t = (ax * ey - ay * ex) / den, u = (ax * dy - ay * dx) / den;   // ray param, edge param
        if (t > 0 && u >= 0 && u <= 1 && t < best) best = t;
      }
      return { x: HX + (px - HX) * best, y: HY + (py - HY) * best };
    }
    function pulse() { if (!reduceMotion && dot.animate) dot.animate([{ scale: 1 }, { scale: 1.15 }, { scale: 1 }], { duration: 260, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }); }
    var touched = false;   // once someone picks a mood, autoplay waits until the tool leaves view
    var tween = null, tweenTarget = -1, nextAuto = performance.now() + DWELL, vis = true, dragging = false, userPaused = false;
    var fw = 0, fh = 0;
    function measure() { fw = stage.clientWidth; fh = stage.clientHeight; if (typeof cx === 'number') place(); }   // layout size, and keep the dot glued to its point when the field resizes
    // Position with the individual `translate` property, not `transform`. The dot is also scaled with the `scale`
    // property (pick-up lift and the arrival pulse), and `scale` is applied outside `transform`, so it was multiplying
    // the position too: every pulse threw the dot 15% away from the field's top-left corner and back.
    function place() { dot.style.translate = (cx * fw).toFixed(2) + 'px ' + (cy * fh).toFixed(2) + 'px'; }
    measure(); if ('ResizeObserver' in window) new ResizeObserver(measure).observe(stage); window.addEventListener('resize', measure);
    function setTarget(i, byUser) { target = i; if (byUser) { nextAuto = performance.now() + TRAVEL + DWELL; } }
    function frame(now) {
      if (vis && !dragging && !tween && !reduceMotion && !userPaused && !touched && now >= nextAuto) { target = (target + 1) % 6; nextAuto = now + TRAVEL + DWELL; }
      if (!dragging && target !== tweenTarget) { tween = { x0: cx, y0: cy, x1: VERTS[target].x, y1: VERTS[target].y, t0: now, dur: TRAVEL, fn: ease }; tweenTarget = target; }
      if (tween && !dragging) {
        var p = Math.min(1, (now - tween.t0) / tween.dur), e = tween.fn(p);
        cx = tween.x0 + (tween.x1 - tween.x0) * e; cy = tween.y0 + (tween.y1 - tween.y0) * e;
        if (p >= 1) { tween = null; pulse(); }
        place();
      }
      if (target !== shown && (!tween || dragging || now - tween.t0 >= tween.dur * 0.5)) show(target);   // swap the theme halfway through the dot's travel, so the field answers without waiting for it to land
      requestAnimationFrame(frame);
    }
    dot.setAttribute('aria-valuemin', '1'); dot.setAttribute('aria-valuemax', '6');
    show(0); place(); tweenTarget = 0; requestAnimationFrame(frame);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (vis) nextAuto = performance.now() + 700; else touched = false; }, { threshold: 0.25 }).observe(field);
    // While dragging, the dot follows the finger (inside the hex) and the mood follows the nearest point
    var grabDX = 0, grabDY = 0;   // where on the dot it was grabbed, so it doesn't jump to centre under the cursor
    function pick(e) {
      var r = stage.getBoundingClientRect(), q = clampHex((e.clientX - r.left) / r.width - grabDX, (e.clientY - r.top) / r.height - grabDY);
      tween = null; cx = q.x; cy = q.y; place();
      var n = nearest(cx, cy); setTarget(n, true); tweenTarget = n;
    }
    // On release, settle onto the point
    function settle() {
      var v = VERTS[target];
      if (Math.abs((cx - v.x) * fw) < 1 && Math.abs((cy - v.y) * fh) < 1) { cx = v.x; cy = v.y; place(); tween = null; tweenTarget = target; return; }   // a click, not a drag: stay put
      if (reduceMotion) { cx = VERTS[target].x; cy = VERTS[target].y; place(); return; }
      tween = { x0: cx, y0: cy, x1: VERTS[target].x, y1: VERTS[target].y, t0: performance.now(), dur: 260, fn: easeOut };   // no overshoot: an overshoot carries the dot past the corner and outside the glass
      tweenTarget = target;
    }
    // Grab the dot to drag it; press anywhere else and it glides to the nearest mood
    field.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      touched = true;
      if (e.target === dot) {
        var r0 = stage.getBoundingClientRect();
        grabDX = (e.clientX - r0.left) / r0.width - cx; grabDY = (e.clientY - r0.top) / r0.height - cy;
        dragging = true; field.classList.add('is-dragging'); pick(e);
        if (field.setPointerCapture) field.setPointerCapture(e.pointerId);
        e.preventDefault();
      } else {
        var r = stage.getBoundingClientRect(), q = clampHex((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
        setTarget(nearest(q.x, q.y), true);
      }
    });
    field.addEventListener('pointermove', function (e) { if (dragging) { pick(e); e.preventDefault(); } });
    function release() { if (dragging) { dragging = false; field.classList.remove('is-dragging'); settle(); nextAuto = performance.now() + DWELL; } }
    window.addEventListener('pointerup', release); window.addEventListener('pointercancel', release);
    // keyboard focus pauses autoplay so screen-reader and keyboard users aren't moved under them
    dot.addEventListener('focus', function () { userPaused = true; });
    dot.addEventListener('blur', function () { userPaused = false; nextAuto = performance.now() + DWELL; });
    dot.addEventListener('keydown', function (e) {
      touched = true;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') setTarget((target + 1) % 6, true);
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') setTarget((target + 5) % 6, true);
      else if (e.key === 'Home') setTarget(0, true);
      else if (e.key === 'End') setTarget(5, true);
      else return;
      e.preventDefault();
    });
  }
})();

/* Scale fixed-width embeds to their container (keeps the tool's desktop layout on small screens) */
(function () {
  var boxes = document.querySelectorAll('.embed-scaled[data-embed-width]');
  if (!boxes.length) return;
  function fit(box) {
    var w = +box.dataset.embedWidth, h = +box.dataset.embedHeight, f = box.querySelector('iframe');
    var cw = box.clientWidth;
    // Phones: embeds with a mobile layout render at that (narrow) design size instead of a shrunken desktop one
    if (cw < 600 && box.dataset.embedMobileWidth) {
      w = +box.dataset.embedMobileWidth; h = +box.dataset.embedMobileHeight;
      // Fit the frame to the tool's real height so nothing is cut off at the bottom (same-origin only; falls back to the set height)
      try { var bh = f.contentDocument && f.contentDocument.body && f.contentDocument.body.scrollHeight; if (bh > 200) h = bh + 2; } catch (e) {}
    }
    if (cw >= w) { box.style.removeProperty('--embed-scale'); f.style.width = '100%'; f.style.height = h + 'px'; box.style.height = h + 'px'; return; }
    var k = cw / w;
    f.style.width = w + 'px'; f.style.height = h + 'px';
    box.style.setProperty('--embed-scale', k); box.style.height = Math.round(h * k) + 'px';
  }
  boxes.forEach(function (b) {
    fit(b); if ('ResizeObserver' in window) new ResizeObserver(function () { fit(b); }).observe(b);
    // The tool renders a moment after its frame loads, so re-measure a few times
    var fr = b.querySelector('iframe');
    if (fr) fr.addEventListener('load', function () { [100, 500, 1200, 2500].forEach(function (ms) { setTimeout(function () { fit(b); }, ms); }); });
    [800, 2000, 4000].forEach(function (ms) { setTimeout(function () { fit(b); }, ms); });
  });
})();

/* ─── Layout page: grid demo + portal adaptation selector ─── */
(function () {
  var demo = document.querySelector('.grid-demo');
  if (demo) {
    var live = demo.querySelector('.gd-live') || document.createElement('div'), canvas = demo.querySelector('.gd-canvas');
    var art = document.getElementById('gd-img'), overlay = document.getElementById('gd-overlay');
    // 2, 4, 6 and 8 are photo artworks at 2x (jpg); 10 and modular are png
    function gridSrc(k) { return '../assets/layout/grid-' + k + (/^(2|4|6|8)$/.test(String(k)) ? '.jpg' : '.png') + '?v=3'; }
    ['2', '4', '6', '8', '10', 'modular'].forEach(function (k) { var pre = new Image(); pre.src = gridSrc(k); });
    // Each artwork's grid, in the artwork's own 1258 × 722 space: x = column edges in left/right pairs, y = row edges
    // (top and bottom margin for column grids; top/bottom pairs per row for the modular grid).
    var GRIDS = {
      2:  { x: [158.5, 616.5, 642.5, 1100], y: [148.5, 567] },
      4:  { x: [155.5, 361, 403, 608.5, 650.5, 856, 898.5, 1103.5], y: [279, 436.5] },
      6:  { x: [466, 506, 523.5, 563, 580.5, 620.5, 638, 677.5, 695, 734.5, 752, 791.5], y: [99, 617] },
      8:  { x: [229, 305.5, 332.5, 409, 435.5, 512, 539, 616, 642.5, 719, 746, 822.5, 849, 926, 952, 1029], y: [153, 564] },
      10: { x: [89, 175.5, 199.5, 285.5, 309.5, 396.5, 420.5, 506.5, 530.5, 617, 641, 727, 751.5, 838, 861.5, 948.5, 972.5, 1058.5, 1082.5, 1169], y: [80.5, 636] },
      modular: { x: [455, 502, 515.5, 562, 575.5, 622.5, 635.5, 682.5, 696, 742.5, 756, 803],
                 y: [101, 140.5, 154, 193, 206.5, 246, 259.5, 299, 312, 351.5, 365, 404.5, 418, 457, 470.5, 510, 523.5, 562.5, 576.5, 615.5], rows: true }
    };
    // Drawn as vector, so the lines stay one crisp pixel at any size
    function drawGrid(v) {
      var g = GRIDS[v], W = 1258, H = 722, out = '';
      g.x.forEach(function (x) { out += '<line x1="' + x + '" y1="0" x2="' + x + '" y2="' + H + '"/>'; });
      g.y.forEach(function (y) { out += '<line x1="0" y1="' + y + '" x2="' + W + '" y2="' + y + '"/>'; });
      overlay.innerHTML = out;
    }
    var radios = Array.prototype.slice.call(demo.querySelectorAll('[role="radio"]'));
    var names = { 2: 'Two', 4: 'Four', 6: 'Six', 8: 'Eight', 10: 'Ten', modular: 'Modular' };
    function render(v) {
      demo.dataset.cols = v;
      var n = v === 'modular' ? 24 : +v;
      live.style.setProperty('--cols', v === 'modular' ? 6 : v);
      live.innerHTML = new Array(n + 1).join('<span></span>');
      radios.forEach(function (r) { var on = r.dataset.cols === String(v); r.setAttribute('aria-checked', String(on)); r.tabIndex = on ? 0 : -1; });
      canvas.setAttribute('aria-label', v === 'modular' ? 'Modular grid shown on a Headout artwork' : names[v] + '-column grid shown on a Headout artwork');
      // Artwork per grid: a clean version, and the same artwork with its grid drawn on (shown by the switch)
      if (art) art.src = gridSrc(v);
      if (overlay) drawGrid(v);
    }
    radios.forEach(function (r, i) {
      r.addEventListener('click', function () { render(r.dataset.cols === 'modular' ? 'modular' : +r.dataset.cols); });
      r.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
        if (!d) return; e.preventDefault();
        var t = radios[(i + d + radios.length) % radios.length]; t.click(); t.focus();
      });
    });
    var sw = demo.querySelector('[data-anatomy]');
    sw.addEventListener('click', function () { var on = sw.getAttribute('aria-checked') !== 'true'; sw.setAttribute('aria-checked', String(on)); demo.classList.toggle('show-anatomy', on); });
    render(2);
  }

  var opts = document.querySelector('.adapt-options');
  if (opts) {
    var tabs = Array.prototype.slice.call(opts.querySelectorAll('[role="tab"]')), name = document.querySelector('.adapt-name');
    var img = document.getElementById('adapt-img'), FILES = ['square', 'rotated', 'stretched-horizontal', 'stretched-vertical', 'cropped'];
    FILES.forEach(function (f) { var pre = new Image(); pre.src = '../assets/layout/adapt-' + f + '.jpg'; });   // preload so switching is instant
    function pick(i, focus) {
      tabs.forEach(function (t, k) { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
      if (name) name.textContent = tabs[i].dataset.shape;
      var rule = document.querySelector('.adapt-rule'), used = document.querySelector('.adapt-used');   // the rule beside the tabs, as on Icon styles
      if (rule && tabs[i].dataset.rule) rule.textContent = tabs[i].dataset.rule;
      if (used && tabs[i].dataset.used) used.textContent = tabs[i].dataset.used;
      if (img) { img.src = '../assets/layout/adapt-' + FILES[i] + '.jpg'; img.alt = tabs[i].dataset.shape + ' portal in use'; }
      if (focus) tabs[i].focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(i); });
      t.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
        if (e.key === 'Home') { e.preventDefault(); pick(0, true); } else if (e.key === 'End') { e.preventDefault(); pick(tabs.length - 1, true); }
        else if (d) { e.preventDefault(); pick((i + d + tabs.length) % tabs.length, true); }
      });
    });
    // The five adaptations play through on their own, one every few seconds, and start again after the last.
    // Only while the section is on screen, never with reduced motion; choosing one yourself restarts the wait from there,
    // and it holds still while the pointer or keyboard focus is on the buttons.
    if (!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) && 'IntersectionObserver' in window) {
      var HOLD = 4000, seen = false, held = false, timer = 0, box = opts.closest('.styles') || opts;
      var cur = function () { for (var k = 0; k < tabs.length; k++) if (tabs[k].getAttribute('aria-selected') === 'true') return k; return 0; };
      var arm = function () { clearTimeout(timer); timer = setTimeout(function () { if (seen && !held && !document.hidden) pick((cur() + 1) % tabs.length); arm(); }, HOLD); };
      new IntersectionObserver(function (es) { seen = es[0].isIntersecting; if (seen) arm(); else clearTimeout(timer); }, { threshold: 0.4 }).observe(box);
      opts.addEventListener('click', arm);
      opts.addEventListener('pointerenter', function () { held = true; }); opts.addEventListener('pointerleave', function () { held = false; arm(); });
      opts.addEventListener('focusin', function () { held = true; }); opts.addEventListener('focusout', function () { held = false; arm(); });
    }
  }
})();

/* ─── Iconography: icon-style tabs ─── */
(function () {
  var list = document.querySelector('.styles-tabs'); if (!list) return;
  var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
  var panel = document.getElementById('st-panel'), rule = panel.querySelector('.st-rule'), used = panel.querySelector('.st-used'), prev = document.querySelector('.st-preview');
  // A page can carry its own tab copy on the buttons (data-rule / data-used / data-ph); otherwise Iconography's data below
  var own = tabs[0].hasAttribute('data-rule');
  var DATA = own ? tabs.map(function (t) { return [t.getAttribute('data-rule'), t.getAttribute('data-used'), t.getAttribute('data-ph')]; }) : [
    ['Our default, and the one you\'ll use most. Line icons work anywhere an icon simply needs to say what something is: navigation, actions, lists, inputs and labels. They stay light and let the content lead.', 'Used in: navbar, lists, inputs, buttons', 'Stroke icons in use — e.g. navbar, list rows, inputs'],
    ['The same icon with more weight. Use it to show that something is active or selected, like the current tab in the navbar. Every filled icon has a stroke twin, so switching between the two reads as a change of state.', 'Used in: active tabs, selected states, small badges', 'Filled icons in use — e.g. active navbar tab, selected states'],
    ['Stroke icons with a colour accent, and fully coloured icons. Use them as expression where there is no photo or illustration to carry the message, such as value props and trust strips. Keep the accent to one small detail and stay within the brand palette.', 'Used in: value props, trust strips, descriptor rows, banners', 'Mixed icons in use — e.g. trust strip, value props']
  ];
  var box = document.getElementById('st-media');
  var MEDIA = own ? [] : [
    { type: 'video', src: '../assets/iconography/style-stroke.mp4', label: 'Stroke icons in use', ratio: '2454 / 1680' },
    { type: 'video', src: '../assets/iconography/style-filled.mp4?v=2', label: 'Filled icons in use: the active tab in the navbar', ratio: '2454 / 1680' },
    { type: 'video', src: '../assets/iconography/style-mixed.mp4', label: 'Mixed icons in use: value props', ratio: '1636 / 1120' }
  ];
  // Reserve the tallest rule + "used in" text so the tabs don't shift when copy length changes
  function reserve() {
    panel.style.minHeight = '';
    var r0 = rule.textContent, u0 = used.textContent, max = 0;
    DATA.forEach(function (d) { rule.textContent = d[0]; used.textContent = d[1]; max = Math.max(max, panel.offsetHeight); });
    rule.textContent = r0; used.textContent = u0; panel.style.minHeight = max + 'px';
  }
  reserve();
  window.addEventListener('resize', reserve);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(reserve);
  var current = 0, onScreen = true;
  var still = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  function pick(i, focus) {
    current = i;
    tabs.forEach(function (t, k) { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
    rule.textContent = DATA[i][0]; used.textContent = DATA[i][1];
    // Preview: real media where we have it, otherwise the labelled placeholder
    var m = MEDIA[i];
    var panes = box ? box.querySelectorAll('[data-pane]') : [];
    if (panes.length) Array.prototype.forEach.call(panes, function (p, k) { p.hidden = k !== i; });   // one carousel per tab, built by the media carousel above
    else if (box) {
      box.classList.toggle('placeholder', !m);
      // Box keeps one fixed shape (CSS) so the section never changes height between tabs;
      // every clip is exported at the tile's 2454×1680 shape, so it fills the tile without cropping.
      if (!m) box.innerHTML = '<span class="placeholder-tag"></span>', box.firstChild.textContent = DATA[i][2];
      else if (m.type === 'video') {
        // No loop: when the clip finishes, move on to the next style (carousel). Reduced motion keeps it looping in place.
        box.innerHTML = '<video muted playsinline preload="auto" aria-label="' + m.label + '"><source src="' + m.src + '" type="video/mp4" /></video>';
        var v = box.firstChild;
        if (still.matches) v.loop = true;
        else v.addEventListener('ended', function () { if (current === i) pick((i + 1) % tabs.length); });
        if (onScreen) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
      }
      else box.innerHTML = '<img src="' + m.src + '" alt="' + m.label + '" />';
    } else if (prev) prev.textContent = DATA[i][2];
    panel.setAttribute('aria-labelledby', tabs[i].id);
    if (focus) tabs[i].focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { pick(i); });
    t.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
      if (e.key === 'Home') { e.preventDefault(); pick(0, true); } else if (e.key === 'End') { e.preventDefault(); pick(tabs.length - 1, true); }
      else if (d) { e.preventDefault(); pick((i + d + tabs.length) % tabs.length, true); }
    });
  });
  // Only play while the section is on screen; resume where it left off
  if (box && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      onScreen = es[0].isIntersecting;
      var v = box.querySelector('video'); if (!v) return;
      if (onScreen) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } else v.pause();
    }, { threshold: 0.3 }).observe(box);
  }
  MEDIA.forEach(function (m) { if (m && m.type === 'video') { var l = document.createElement('link'); l.rel = 'preload'; l.as = 'video'; l.href = m.src; document.head.appendChild(l); } });
  pick(0);
})();

// Video warm-up: every <video> ships with preload="metadata", so it only starts downloading when it's asked to
// play, and then stalls on a blank frame while it buffers. Switch each one to full preload a screen and a half
// before it scrolls in, so it's ready to play the moment it arrives. (Once warmed it stays warmed.)
(function () {
  if (!('IntersectionObserver' in window)) return;
  if (navigator.connection && navigator.connection.saveData) return;   // respect data saver
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      // the browser picks this up and keeps buffering; no load() (that would restart a playing clip)
      (groups.get(e.target) || []).forEach(function (v) { v.preload = 'auto'; });
    });
  }, { rootMargin: '150% 0px 150% 0px' });
  // Watch each video's carousel / principles block rather than the video, so clips in off-screen slides and hidden
  // panes warm along with the one that's showing (on their own they never count as on screen)
  var groups = new Map();
  document.querySelectorAll('video').forEach(function (v) {
    var box = v.closest('.mcar, .mo-principles') || v;
    if (!groups.has(box)) { groups.set(box, []); io.observe(box); }
    groups.get(box).push(v);
  });
})();
