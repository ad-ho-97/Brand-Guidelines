/* Page transition — the soft gradient sweep, working as a real loader across a page load.
   1. Old page: the colour sweeps in from the left until it covers the whole screen, then the browser navigates.
   2. New page: it is painted already covered, and stays covered until the page is ready (DOM built, fonts in).
   3. Only then does the colour sweep on and off to the right, and the new page is what it uncovers.
   So the page changes underneath the sweep, never after it. Load this synchronously in <head> so the cover is up before first paint.

   That three-step version is now only the fallback. Where the browser supports cross-document View Transitions (Chrome, Edge,
   Safari 18.2+), the sweep is one continuous move with no pause on full colour: the browser keeps the old page on screen until the
   new one is ready to paint, then the old page is wiped away left to right, the new page is wiped in just behind it, and the gap
   between the two wipes is the band of colour. */
(function () {
  var SLOW = 1; try { SLOW = +sessionStorage.getItem('pt-slow') || 1; } catch (e) {}   // debugging aid: sessionStorage['pt-slow'] = 6 plays the sweep six times slower
  var VT = 880 * SLOW, VTW = 800 * SLOW;             // continuous sweep: total length, and how long each page's wipe takes (the gap between them is the colour band)
  var HASVT = 'onpagereveal' in window && !!document.startViewTransition;
  var IN = 520, OUT = 640, MAXWAIT = 2500, MINHOLD = 120;   // sweep in, sweep out, longest and shortest time held on full colour
  var KEY = 'hd-page-sweep';
  var COLORS = {
    overview:    ['#8000FF', '#B266FF'], // Purps → light Purps
    logo:        ['#8000FF', '#00C4EB'], // Purps → Ocean Blue
    color:       ['#8000FF', '#FE3394'], // Purps → Candy
    typography:  ['#8000FF', '#15D676'], // Purps → Okay Green
    layout:      ['#8000FF', '#FFE900'], // Purps → Hola Yellow
    motion:      ['#8000FF', '#FFBC00'], // Purps → Joy Mustard
    iconography: ['#8000FF', '#FF9D7C']  // Purps → Peachy Orange
  };
  var root = document.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var css =
    // a band three screens wide whose solid middle is 1.5 screens: parked at -100vw it covers the screen edge to edge
    'html::after{content:"";position:fixed;left:0;top:-30%;height:160%;width:300vw;z-index:2147483000;' +
    'transform:translateX(-320vw);opacity:0;pointer-events:none;' +
    'background:linear-gradient(90deg,transparent 0%,var(--pt-l1,#8000FF) 25%,var(--pt-l2,#B266FF) 75%,transparent 100%);' +
    'background:linear-gradient(90deg in oklab,transparent 0%,var(--pt-l1,#8000FF) 25%,var(--pt-l2,#B266FF) 75%,transparent 100%);' +
    'filter:blur(90px) saturate(1.1);visibility:hidden}' +
    'html.pt-out::after,html.pt-cover::after,html.pt-in::after{visibility:visible;will-change:transform,opacity}' +
    'html.pt-out::after{animation:pt-sweep-in ' + IN + 'ms cubic-bezier(.3,.1,.3,1) forwards}' +          // arrives and stays
    'html.pt-cover::after{transform:translateX(-100vw);opacity:1}' +                                       // new page: covered from its first paint
    'html.pt-in::after{animation:pt-sweep-out ' + OUT + 'ms cubic-bezier(.6,0,.4,1) forwards}' +           // leaves, uncovering the new page
    '@keyframes pt-sweep-in{0%{transform:translateX(-320vw);opacity:.9}100%{transform:translateX(-100vw);opacity:1}}' +
    '@keyframes pt-sweep-out{0%{transform:translateX(-100vw);opacity:1}85%{opacity:1}100%{transform:translateX(120vw);opacity:.9}}' +
    // continuous sweep (View Transition): colour sits behind both pages; old page is masked away, new page masked in a beat later
    'html.pt-vt::view-transition{background:linear-gradient(90deg,var(--pt-l1,#8000FF),var(--pt-l2,#B266FF));background:linear-gradient(90deg in oklab,var(--pt-l1,#8000FF),var(--pt-l2,#B266FF))}' +
    'html.pt-vt::view-transition-group(root){animation-duration:' + VT + 'ms}' +
    'html.pt-vt::view-transition-old(root){mix-blend-mode:normal;animation:pt-vt-wipe ' + VTW + 'ms cubic-bezier(.6,0,.4,1) both;' +
    '-webkit-mask:linear-gradient(90deg,transparent 0,transparent 47%,#000 53%) 100% 0/300% 100% no-repeat;mask:linear-gradient(90deg,transparent 0,transparent 47%,#000 53%) 100% 0/300% 100% no-repeat}' +
    'html.pt-vt::view-transition-new(root){mix-blend-mode:normal;animation:pt-vt-wipe ' + VTW + 'ms cubic-bezier(.6,0,.4,1) ' + (VT - VTW) + 'ms both;' +
    '-webkit-mask:linear-gradient(90deg,#000 0,#000 47%,transparent 53%) 100% 0/300% 100% no-repeat;mask:linear-gradient(90deg,#000 0,#000 47%,transparent 53%) 100% 0/300% 100% no-repeat}' +
    '@keyframes pt-vt-wipe{from{-webkit-mask-position:100% 0;mask-position:100% 0}to{-webkit-mask-position:0% 0;mask-position:0% 0}}' +
    // Next-up hand-off: the visual the reader clicked flies into the next page's hero, above the sweep.
    // Cross-document View Transition, opted into only for that click (skipped for every other navigation).
    '@view-transition{navigation:auto}' +
    'html.nu-arrive .hero-media,html.nu-arrive .story-frame,html.nu-arrive .ov-preview{view-transition-name:nu-hero;animation:none!important}' +
    '::view-transition-group(nu-hero){animation-duration:700ms;animation-timing-function:cubic-bezier(.32,.72,0,1);overflow:hidden;border-radius:var(--card-radius,12px)}' +
    '::view-transition-old(nu-hero),::view-transition-new(nu-hero){width:100%;height:100%;object-fit:cover;mix-blend-mode:normal}' +
    // old picture stays solid underneath while the new one fades in on top: no see-through midpoint
    'html.pt-hold::after{animation-play-state:paused}' +
    // the clicked picture stays solid for the whole flight; the live hero fades in over it late, once
    // it has a decoded frame (an early fade shows a grey, not-yet-loaded video)
    '::view-transition-old(nu-hero){animation:none;opacity:1}' +
    '::view-transition-new(nu-hero){animation:nu-vt-in 300ms ease-out 160ms both}' +
    '@keyframes nu-vt-in{from{opacity:0}}' +
    // both pages show the sweep at the same point, so the page itself swaps under it without a crossfade
    '::view-transition-old(root),::view-transition-new(root){animation:none}' +
    // ...except a Next-up click, which has no sweep: the old page fades out quickly under the flying visual
    'html.nu-arrive::view-transition-old(root){animation:nu-vt-out 200ms ease-in both}' +
    'html.nu-arrive::view-transition-new(root){animation:nu-vt-in 300ms ease-out 100ms both}' +
    '@keyframes nu-vt-out{to{opacity:0}}' +
    // the handed-over frame, laid exactly over the hero video (same fit, same blend)
    '.nu-still{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none;z-index:1}' +
    '.hero-media.on-surface>.nu-still{mix-blend-mode:multiply}';
  try { css += sessionStorage.getItem('pt-dbg-css') || ''; } catch (e) {}   // debugging aid
  var style = document.createElement('style');
  style.textContent = css;
  (document.head || root).appendChild(style);

  function pageKey(path) {
    var m = /\/([\w-]+?)(?:\.html)?\/?$/.exec(path) || [];
    var k = (m[1] || 'overview').replace(/-fluid$/, '');
    return COLORS[k] ? k : 'overview';
  }
  function setColors(k) {
    root.style.setProperty('--pt-l1', COLORS[k][0]);
    root.style.setProperty('--pt-l2', COLORS[k][1]);
  }

  // Arriving: finish the sweep the previous page started.
  var arrived = null;
  try { arrived = JSON.parse(sessionStorage.getItem(KEY)); sessionStorage.removeItem(KEY); } catch (e) {}
  if (arrived && arrived.vt && Date.now() - arrived.t < 8000 && !reduce) {
    setColors(pageKey(location.pathname));
    root.classList.add('pt-vt');                          // this arrival plays the continuous sweep (see pagereveal below)
    setTimeout(function () { root.classList.remove('pt-vt'); }, VT + 1500);
  } else if (arrived && Date.now() - arrived.t < 6000 && !reduce) {
    setColors(pageKey(location.pathname));
    root.classList.add('pt-cover');                       // covered before anything is painted
    var t0 = Date.now(), gone = false;
    var uncover = function () {
      if (gone) return; gone = true;
      setTimeout(function () {
        requestAnimationFrame(function () { requestAnimationFrame(function () {   // the ready page has been painted under the cover
          root.classList.add('pt-in'); root.classList.remove('pt-cover');
          setTimeout(function () { root.classList.remove('pt-in'); }, OUT + 80);
        }); });
      }, Math.max(0, MINHOLD - (Date.now() - t0)));
    };
    var whenBuilt = function () {
      var f = document.fonts && document.fonts.ready;
      if (f && f.then) { f.then(uncover); setTimeout(uncover, 700); } else uncover();
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', whenBuilt); else whenBuilt();
    setTimeout(uncover, MAXWAIT);                          // never hold the cover on a slow page
  }

  // Next-up morph: arriving from a next-up click names this page's hero so the visual lands in it.
  var MORPH = 'hd-nu-morph';
  try {
    var m = +sessionStorage.getItem(MORPH); sessionStorage.removeItem(MORPH);
    if (m && Date.now() - m < 4000 && !reduce) root.classList.add('nu-arrive');
  } catch (e) {}
  // Next-up morph, same frame: the previous page froze its video and passed the frame along. Show that frame
  // over this page's hero video (so the flying visual starts and lands on one picture), seek the video to the
  // same moment underneath, and only lift the still once the video has drawn that frame. Playback carries on
  // from where it froze. If the files differ, the hero simply plays from its start once ready.
  var frame = null;
  try { frame = JSON.parse(sessionStorage.getItem('hd-nu-frame')); sessionStorage.removeItem('hd-nu-frame'); } catch (e) {}
  if (frame && frame.img && root.classList.contains('nu-arrive') && Date.now() - frame.at < 4000) {
    var hooked = false;
    var hook = function () {
      if (hooked) return;
      var hv = document.querySelector('.hero-media > video');
      var so = hv && (hv.querySelector('source') || (hv.getAttribute('src') && hv));
      if (!so) return;
      hooked = true; mo.disconnect();
      var still = document.createElement('img');
      still.src = frame.img; still.alt = ''; still.setAttribute('aria-hidden', 'true'); still.className = 'nu-still';
      hv.after(still);
      hv.pause();
      var same = new URL(so.getAttribute('src'), location.href).pathname === frame.src;
      var lifted = false;
      var lift = function () {
        if (lifted) return; lifted = true;
        still.style.transition = 'opacity 160ms ease-out'; still.style.opacity = '0';
        setTimeout(function () { still.remove(); }, 220);
      };
      var play = function () {
        var p = hv.play(); if (p && p.catch) p.catch(function () {});
        if (hv.requestVideoFrameCallback) hv.requestVideoFrameCallback(function () { lift(); });   // a real frame is on screen
        else hv.addEventListener('playing', function () { requestAnimationFrame(lift); }, { once: true });
      };
      var go = function () {
        if (same && Math.abs(hv.currentTime - frame.t) > 0.04) { hv.addEventListener('seeked', play, { once: true }); hv.currentTime = frame.t; }
        else if (hv.readyState >= 2) play();
        else hv.addEventListener('canplay', play, { once: true });
      };
      if (hv.readyState >= 1) go(); else hv.addEventListener('loadedmetadata', go, { once: true });
      setTimeout(function () { play(); setTimeout(lift, 120); }, 2500);   // never leave the still up
    };
    var mo = new MutationObserver(hook);
    mo.observe(root, { childList: true, subtree: true });
    hook();
    document.addEventListener('DOMContentLoaded', function () { hook(); mo.disconnect(); });   // pages with no hero video
  }
  window.addEventListener('pagereveal', function (e) {
    var sweep = root.classList.contains('pt-vt');
    if (e.viewTransition && (reduce || !(root.classList.contains('nu-arrive') || sweep))) e.viewTransition.skipTransition();
    else if (e.viewTransition && sweep) { root.dataset.ptSweep = 'running'; e.viewTransition.ready.catch(function () {}); e.viewTransition.finished.then(function () { root.classList.remove('pt-vt'); root.dataset.ptSweep = 'done'; }, function () { root.classList.remove('pt-vt'); root.dataset.ptSweep = 'aborted'; }); }
    else if (sweep) root.classList.remove('pt-vt');
  });
  window.addEventListener('pageswap', function (e) {
    if (!e.viewTransition) return;
    if (reduce || !(window.__nuMorph || window.__ptSweep)) e.viewTransition.skipTransition();
    else if (window.__nuMorph) { try { sessionStorage.setItem(MORPH, String(Date.now())); } catch (err) {} }
  });

  // Leaving: start the sweep, navigate under its peak.
  document.addEventListener('click', function (e) {
    if (reduce || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    // Next up: no sweep. The browser navigates straight away; the clicked visual flies into the next page's hero
    // (View Transition) while the rest of the page cross-fades underneath.
    if (window.__nuMorph) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target && a.target !== '_self' || a.hasAttribute('download')) return;
    var url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !/^https?:$/.test(url.protocol)) return;
    if (url.pathname.replace(/\.html$/, '') === location.pathname.replace(/\.html$/, '')) return; // same page / anchors
    if (!/\/v2\//.test(url.pathname)) return;
    if (HASVT) {                                           // continuous sweep: just navigate; the browser swaps the pages when the new one is ready
      window.__ptSweep = true;
      try { sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), vt: 1 })); } catch (err) {}
      return;
    }
    e.preventDefault();
    setColors(pageKey(url.pathname));
    root.classList.remove('pt-in', 'pt-out', 'pt-cover');
    void root.offsetWidth;
    root.classList.add('pt-out');
    try { var pf = document.createElement('link'); pf.rel = 'prefetch'; pf.href = url.href; document.head.appendChild(pf); } catch (err) {}   // start fetching the page while the colour comes in
    setTimeout(function () {                               // navigate only once the screen is fully covered
      try { sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now() })); } catch (err) {}
      location.href = url.href;
    }, IN);
  });

  // Back/forward cache restores the page mid-sweep; clear it.
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) { root.classList.remove('pt-out', 'pt-in', 'pt-cover', 'pt-hold', 'pt-vt'); window.__ptSweep = false; }
  });
})();
