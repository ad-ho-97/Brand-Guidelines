/* Page transition — the soft gradient sweep from the Netlify site, split
   across a real page load. The old page starts the sweep and navigates at
   its midpoint; the new page picks the same sweep up from that point.
   Load this synchronously in <head> so the band is up before first paint. */
(function () {
  var DUR = 1100, MID = 616;            // same timing as the Netlify site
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
    'html::after{content:"";position:fixed;left:0;top:-30%;height:160%;width:150vw;z-index:2147483000;' +
    'transform:translateX(-190vw);opacity:0;pointer-events:none;' +
    'background:linear-gradient(90deg,transparent 0%,var(--pt-l1,#8000FF) 40%,var(--pt-l2,#B266FF) 66%,transparent 100%);' +
    'background:linear-gradient(90deg in oklab,transparent 0%,var(--pt-l1,#8000FF) 40%,var(--pt-l2,#B266FF) 66%,transparent 100%);' +
    'filter:blur(90px) saturate(1.1);visibility:hidden}' +
    'html.pt-out::after,html.pt-in::after{visibility:visible;will-change:transform,opacity;' +
    'animation:pt-sweep ' + DUR + 'ms cubic-bezier(.25,.1,.25,1) forwards}' +
    'html.pt-in::after{animation-delay:-' + MID + 'ms}' +
    '@keyframes pt-sweep{0%{transform:translateX(-190vw);opacity:0}22%{opacity:.88}50%{opacity:.98}' +
    '78%{opacity:.88}100%{transform:translateX(150vw);opacity:0}}' +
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
  if (arrived && Date.now() - arrived.t < 4000 && !reduce) {
    setColors(pageKey(location.pathname));
    root.classList.add('pt-in');
    setTimeout(function () { root.classList.remove('pt-in'); }, DUR - MID + 60);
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
    if (e.viewTransition && (reduce || !root.classList.contains('nu-arrive'))) e.viewTransition.skipTransition();
  });
  window.addEventListener('pageswap', function (e) {
    if (!e.viewTransition) return;
    if (reduce || !window.__nuMorph) e.viewTransition.skipTransition();
    else { try { sessionStorage.setItem(MORPH, String(Date.now())); } catch (err) {} }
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
    e.preventDefault();
    setColors(pageKey(url.pathname));
    root.classList.remove('pt-in', 'pt-out');
    void root.offsetWidth;
    root.classList.add('pt-out');
    setTimeout(function () {
      try { sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now() })); } catch (err) {}
      location.href = url.href;
    }, MID);
  });

  // Back/forward cache restores the page mid-sweep; clear it.
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) root.classList.remove('pt-out', 'pt-in', 'pt-hold');
  });
})();
