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
    '::view-transition-group(nu-hero){animation-duration:700ms;animation-timing-function:cubic-bezier(.32,.72,0,1);overflow:hidden;border-radius:12px}' +
    '::view-transition-old(nu-hero),::view-transition-new(nu-hero){width:100%;height:100%;object-fit:cover;mix-blend-mode:normal}' +
    // old picture stays solid underneath while the new one fades in on top: no see-through midpoint
    'html.pt-hold::after{animation-play-state:paused}' +
    // the clicked picture stays solid for the whole flight; the live hero fades in over it late, once
    // it has a decoded frame (an early fade shows a grey, not-yet-loaded video)
    '::view-transition-old(nu-hero){animation:none;opacity:1}' +
    '::view-transition-new(nu-hero){animation:nu-vt-in 300ms ease-out 160ms both}' +
    '@keyframes nu-vt-in{from{opacity:0}}' +
    // both pages show the sweep at the same point, so the page itself swaps under it without a crossfade
    '::view-transition-old(root),::view-transition-new(root){animation:none}';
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
      // Next-up morph: hold the sweep at full cover until the next page is ready, so the visual
      // comes out of the sweep there instead of the old page peeking back in while it loads.
      if (window.__nuMorph) root.classList.add('pt-hold');
      location.href = url.href;
    }, MID);
  });

  // Back/forward cache restores the page mid-sweep; clear it.
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) root.classList.remove('pt-out', 'pt-in', 'pt-hold');
  });
})();
