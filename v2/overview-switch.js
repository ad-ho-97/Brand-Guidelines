/* The view switch that moves between the two Overview pages: the gallery (overview.html) and the tour (overview-tour.html).
   Two joined tiles at the top centre: an icon and the name of the view you are in. On hover the icon changes and the name rolls over to the other view; a click opens it.
   The tour needs a browser that can unpack video itself; where that is missing the switch stays away. */
(function () {
  if (!window.VideoDecoder) return;
  var VIEWS = [{ page: 'overview.html', name: 'Gallery view' }, { page: 'overview-tour.html', name: 'Tour view' }];
  // The icon: nine dots in a grid (gallery). For the tour the top right and bottom left dots grow into two stops and a winding line is drawn between them, while the rest shrink away
  var GRID = [[4, 4], [10, 4], [16, 4], [4, 10], [10, 10], [16, 10], [4, 16], [10, 16], [16, 16]], STOPS = { 2: 1, 6: 1 };
  var tour = /overview-tour/.test(location.pathname), now = +tour, next = 1 - now, small = matchMedia('(max-width: 860px)'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  var film = tour || !window.__homeAlt, timer, go;
  var ink = film ? '#fff' : '#222', edge = film ? 'rgb(255 255 255 / .38)' : 'rgb(0 0 0 / .24)', fill = film ? 'rgb(12 10 8 / .34)' : '#fff', over = film ? 'rgb(12 10 8 / .54)' : '#f5f3f7';
  var css = document.createElement('style');
  css.textContent =
    '.ovs{position:fixed;z-index:21;left:50%;top:20px;transform:translateX(-50%);display:flex;height:40px;color:' + ink + ';font:400 14px/1 "Halyard Text",system-ui,sans-serif;text-decoration:none;white-space:nowrap;-webkit-tap-highlight-color:transparent;border-radius:6px}' +
    '.ovs>span{box-sizing:border-box;height:100%;display:grid;align-items:center;border:1px solid ' + edge + ';border-radius:6px;background:' + fill + ';' + (film ? '-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);' : '') + 'transition:background-color 150ms ease}' +
    '.ovs-icon{width:40px;justify-items:center}.ovs-name{margin-left:-1px;padding:0 16px;overflow:hidden;text-align:center}' +
    '.ovs svg{display:block;fill:currentColor}.ovs circle{transition:transform 340ms cubic-bezier(.65,0,.35,1)}' +
    '.ovs path{fill:none;stroke:currentColor;stroke-width:1.5;stroke-dasharray:1 2;stroke-dashoffset:1.02;opacity:0;transition:stroke-dashoffset 340ms cubic-bezier(.65,0,.35,1),opacity 80ms ease 260ms}.ovs.is-route path{stroke-dashoffset:0;opacity:1;transition-delay:0ms}' +
    '.ovs-name b{grid-area:1/1;font-weight:400;transition:transform 340ms cubic-bezier(.65,0,.35,1)}.ovs-name b+b{transform:translateY(32px)}' +
    '.ovs.is-next b{transform:translateY(-32px)}.ovs.is-next b+b{transform:none}' +
    '.ovs:focus-visible{outline:2px solid ' + (film ? '#fff' : '#8000ff') + ';outline-offset:3px}' +
    '@media(hover:hover){.ovs:hover>span{background:' + over + '}}' +
    (tour ? '.menu-lock .ovs{opacity:0;pointer-events:none}' : '') +
    '@media(max-width:860px){.ovs{height:44px}.ovs-icon{width:44px}.ovs-name{padding:0 12px}' +
    (tour ? '.scrub{right:calc(var(--gutter) + var(--ovs, 140px) + 20px)}' : '') + '}' +      // phones: it shares the timeline's row, so the timeline makes room
    '@media(prefers-reduced-motion:reduce){.ovs circle,.ovs path,.ovs b{transition:none!important}}';
  document.head.appendChild(css);

  var box = document.createElement('a'); box.className = 'ovs'; box.href = '/v2/' + VIEWS[next].page;
  box.setAttribute('aria-label', VIEWS[now].name + '. Switch to ' + VIEWS[next].name.toLowerCase());
  box.innerHTML = '<span class="ovs-icon" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 20 20">' + '<path pathLength="1" d="M4 16h9.5a3 3 0 0 0 0-6h-7a3 3 0 0 1 0-6H16"/>' + GRID.map(function () { return '<circle r="1.4"/>'; }).join('') +
    '</svg></span><span class="ovs-name" aria-hidden="true"><b>' + VIEWS[now].name + '</b><b>' + VIEWS[next].name + '</b></span>';
  var dots = box.querySelectorAll('circle');
  function show(i) {
    GRID.forEach(function (d, k) { dots[k].style.transform = 'translate(' + d[0] + 'px,' + d[1] + 'px) scale(' + (!i ? 1 : STOPS[k] ? 1.6 : 0) + ')'; });
    box.classList.toggle('is-route', i === 1);
    box.classList.toggle('is-next', i !== now);
  }
  show(now); document.body.appendChild(box);
  // After a switch the cursor is still on the button, so the new page keeps its own name until the cursor has left once
  var KEY = 'ovs-switched', armed = true;
  function arrive() { try { armed = !sessionStorage.getItem(KEY); sessionStorage.removeItem(KEY); } catch (e) { armed = true; } }
  arrive();
  addEventListener('pointermove', function (e) { if (!armed && !box.contains(e.target)) armed = true; }, { passive: true });
  box.addEventListener('pointerenter', function (e) { if (armed && e.pointerType === 'mouse') show(next); });
  box.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && !timer) show(now); });
  box.addEventListener('focus', function () { if (box.matches(':focus-visible')) show(next); });
  box.addEventListener('blur', function () { if (!timer) show(now); });
  box.addEventListener('click', function (e) {
    if (go || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;      // a new tab or window opens as for any link
    e.preventDefault(); e.stopPropagation(); if (timer) return;
    var shown = box.classList.contains('is-next'); show(next);                // touch has no hover, so there the change plays on the tap
    timer = setTimeout(function () { go = true; try { sessionStorage.setItem(KEY, '1'); } catch (err) {} box.click(); }, shown || calm.matches ? 0 : 420);      // the second click is a plain link click, so the site's page sweep takes it from here
  });
  box.addEventListener('keydown', function (e) { if (e.key === 'Enter') e.stopPropagation(); });      // Enter switches the view, it does not open the section behind
  addEventListener('pageshow', function (e) { clearTimeout(timer); timer = 0; go = false; if (e.persisted) arrive(); show(now); });            // back button: the page may return as it was left

  function put() {                                                           // wide: top centre, from the CSS. Phones: the end of the timeline's row (tour), or the foot of the opening film (gallery), scrolling away with it
    var s = box.style; s.cssText = '';
    if (!small.matches) return;
    document.documentElement.style.setProperty('--ovs', box.offsetWidth + 'px');
    s.left = s.top = 'auto'; s.transform = 'none';
    if (tour) {
      var r = document.querySelector('.scrub'); r = r && r.getBoundingClientRect(); if (!(r && r.height)) return setTimeout(put, 100);
      s.right = 'var(--gutter)'; s.top = Math.round(r.top + r.height / 2 - box.offsetHeight / 2) + 'px';
    } else {
      var hero = document.querySelector('.ov2-hero'); if (!hero) return setTimeout(put, 100);
      if (box.parentNode !== hero) hero.appendChild(box);
      s.position = 'absolute'; s.right = '16px'; s.bottom = 'calc(16px + env(safe-area-inset-bottom))';
    }
  }
  put(); if (document.fonts) document.fonts.ready.then(put); addEventListener('load', put); addEventListener('resize', put);
})();
