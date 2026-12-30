/* The small menu at the bottom right that switches between the two Overview pages: option 1 (overview.html) and option 2, the tour (overview-tour.html).
   Option 2 needs a browser that can unpack video itself; where that is missing the menu stays away. */
(function () {
  if (!window.VideoDecoder) return;
  var PAGES = [['overview.html', 'Option 1'], ['overview-tour.html', 'Option 2']], tour = /overview-tour/.test(location.pathname), now = PAGES[+tour][0];
  var film = tour || !window.__homeAlt, glass = film ? ['rgb(255 255 255 / .14)', 'rgb(255 255 255 / .24)', 'rgb(255 255 255 / .22)'] : ['rgb(255 255 255 / .45)', 'rgb(255 255 255 / .75)', 'rgb(0 0 0 / .08)'];      // clear glass: at rest, under the cursor, its edge
  var css = document.createElement('style');
  css.textContent = '.ovs{position:fixed;z-index:21;height:30px;color:' + (film ? '#fff' : '#444') + ';visibility:hidden}' +
    '.ovs select{appearance:none;-webkit-appearance:none;font:400 12px/28px "Halyard Text",system-ui,sans-serif;height:30px;margin:0;color:inherit;background:' + glass[0] + ';-webkit-backdrop-filter:blur(14px) saturate(1.4);backdrop-filter:blur(14px) saturate(1.4);border:1px solid ' + glass[2] + ';border-radius:8px;padding:0 26px 0 10px;cursor:pointer;transition:background-color 150ms ease}' +
    '.ovs select:focus-visible{outline:2px solid ' + (film ? '#fff' : '#8000ff') + ';outline-offset:2px}.ovs option{color:#111;background:#fff}' +
    '.ovs svg{position:absolute;right:9px;top:10px;opacity:.7;pointer-events:none}' +
    '@media(hover:hover){.ovs select:hover{background:' + glass[1] + '}}' +
    (tour ? '.scrub{right:calc(var(--gutter) + var(--ovs, 97px) + 20px)}.menu-lock .ovs{opacity:0;pointer-events:none}' : '') +      // the timeline makes room for it
    '@media(max-width:860px){.ovs{height:44px}.ovs select{height:44px;font-size:16px;padding:0 22px 0 8px}.ovs svg{top:17px;right:7px}}';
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
  function put() {                                                           // beside the timeline (tour) or in the bottom right corner (option 1); the phone homepage has neither, so there it sits at the foot of the opening film, bottom right, and scrolls away with it
    name();
    var row = document.querySelector(tour ? '.scrub' : '#dots'), wide = tour || window.__homeAlt, r = row && row.getBoundingClientRect();
    if (wide && !(r && r.height)) return setTimeout(put, 100);
    if (wide && !tour) { box.style.right = box.style.bottom = '24px'; box.style.left = box.style.top = 'auto'; }
    else if (wide) { box.style.right = getComputedStyle(document.querySelector(tour ? '.bar' : '#bar')).paddingRight; box.style.top = Math.round(r.top + r.height / 2 - box.offsetHeight / 2) + 'px'; }
    else {
      var hero = document.querySelector('.ov2-hero'); if (!hero) return setTimeout(put, 100);
      if (box.parentNode !== hero) hero.appendChild(box);
      box.style.position = 'absolute'; box.style.left = box.style.top = 'auto'; box.style.right = '16px'; box.style.bottom = 'calc(16px + env(safe-area-inset-bottom))';
    }
    box.style.visibility = 'visible';
  }
  put(); if (document.fonts) document.fonts.ready.then(put); addEventListener('load', put); addEventListener('resize', put);
})();
