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
    '78%{opacity:.88}100%{transform:translateX(150vw);opacity:0}}';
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
      location.href = url.href;
    }, MID);
  });

  // Back/forward cache restores the page mid-sweep; clear it.
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) root.classList.remove('pt-out', 'pt-in');
  });
})();
