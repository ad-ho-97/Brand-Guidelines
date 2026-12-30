/* The small menu at the bottom right that switches between the two Overview pages: option 1 (overview.html) and option 2, the tour (overview-tour.html).
   Option 2 needs a browser that can unpack video itself; where that is missing the menu stays away. */
(function () {
  if (!window.VideoDecoder) return;
  var PAGES = [['overview.html', 'Option 1'], ['overview-tour.html', 'Option 2']], tour = /overview-tour/.test(location.pathname), now = PAGES[+tour][0];
  var css = document.createElement('style');
  css.textContent = '.ovs{position:fixed;z-index:21;height:36px;color:#fff;visibility:hidden}' +
    '.ovs select{appearance:none;-webkit-appearance:none;font:400 14px/36px "Halyard Text",system-ui,sans-serif;height:36px;margin:0;color:inherit;background:#000;border:0;border-radius:8px;padding:0 30px 0 12px;cursor:pointer;transition:background-color 150ms ease}' +
    '.ovs select:focus-visible{outline:2px solid ' + (tour ? '#fff' : '#8000ff') + ';outline-offset:2px}.ovs option{color:#111;background:#fff}' +
    '.ovs svg{position:absolute;right:11px;top:13px;pointer-events:none}' +
    '@media(hover:hover){.ovs select:hover{background:#2b2b2b}}' +
    (tour ? '.scrub{right:calc(var(--gutter) + var(--ovs, 97px) + 20px)}.menu-lock .ovs{opacity:0;pointer-events:none}' : '') +      // the timeline makes room for it
    '@media(max-width:860px){.ovs{height:44px}.ovs select{height:44px;font-size:16px;padding:0 26px 0 10px}.ovs svg{top:17px;right:9px}}';
  document.head.appendChild(css);
  var box = document.createElement('div'); box.className = 'ovs';
  box.innerHTML = '<select aria-label="Overview version">' + PAGES.map(function (p) { return '<option value="' + p[0] + '"' + (p[0] === now ? ' selected' : '') + '>' + p[1] + '</option>'; }).join('') +
    '</select><svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true"><path d="m1.5 3.5 3.5 3.5 3.5-3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  document.body.appendChild(box); var s = box.firstChild;
  s.addEventListener('change', function () { location.href = '/v2/' + s.value; });
  s.addEventListener('keydown', function (e) { e.stopPropagation(); });      // the arrow keys choose here, they do not turn the page behind
  addEventListener('pageshow', function () { s.value = now; });
  var small = matchMedia('(max-width: 860px)');
  function name() {                                                          // phones have room for the short name only
    PAGES.forEach(function (p, i) { s.options[i].text = small.matches ? p[1] : 'Overview ' + p[1].toLowerCase(); });
    document.documentElement.style.setProperty('--ovs', box.offsetWidth + 'px');
  }
  function put() {                                                           // in the row of the timeline (tour) or the dots (option 1); the phone homepage has neither, so there it sits at the top left
    name();
    var row = document.querySelector(tour ? '.scrub' : '#dots'), wide = tour || window.__homeAlt, r = row && row.getBoundingClientRect();
    if (wide && !(r && r.height)) return setTimeout(put, 100);
    if (wide) { box.style.right = getComputedStyle(document.querySelector(tour ? '.bar' : '#bar')).paddingRight; box.style.top = Math.round(r.top + r.height / 2 - box.offsetHeight / 2) + 'px'; }
    else { box.style.left = '12px'; box.style.top = '14px'; }
    box.style.visibility = 'visible';
  }
  put(); if (document.fonts) document.fonts.ready.then(put); addEventListener('load', put); addEventListener('resize', put);
})();
