/* The small menu beside the logo that switches between the two Overview pages: option 1 (overview.html) and option 2, the tour (overview-tour.html).
   Option 2 needs a browser that can unpack video itself; where that is missing the menu stays away. */
(function () {
  if (!window.VideoDecoder) return;
  var PAGES = [['overview.html', 'Option 1'], ['overview-tour.html', 'Option 2']], tour = /overview-tour/.test(location.pathname), now = PAGES[+tour][0];
  var css = document.createElement('style');
  css.textContent = '.ovs{position:fixed;z-index:21;top:22px;height:36px;color:#1d1d1f;visibility:hidden}.ovs.on-dark{color:#fff}' +
    '.ovs select{appearance:none;-webkit-appearance:none;font:400 14px/36px "Halyard Text",system-ui,sans-serif;height:36px;margin:0;color:inherit;background:rgba(0,0,0,.05);border:0;border-radius:8px;padding:0 30px 0 12px;cursor:pointer;transition:background-color 150ms ease}' +
    '.ovs.on-dark select{background:rgba(12,10,8,.34)}.ovs select:focus-visible{outline:2px solid currentColor;outline-offset:2px}.ovs option{color:#111;background:#fff}' +
    '.ovs svg{position:absolute;right:11px;top:13px;pointer-events:none}' +
    '@media(hover:hover){.ovs select:hover{background:rgba(0,0,0,.09)}.ovs.on-dark select:hover{background:rgba(12,10,8,.6)}}' +
    '@media(max-width:860px){.ovs{top:14px;height:44px}.ovs select{height:44px;font-size:16px;padding:0 26px 0 10px}.ovs svg{top:17px;right:9px}}';
  document.head.appendChild(css);
  var box = document.createElement('div'); box.className = 'ovs';
  box.innerHTML = '<select aria-label="Overview version">' + PAGES.map(function (p) { return '<option value="' + p[0] + '"' + (p[0] === now ? ' selected' : '') + '>' + p[1] + '</option>'; }).join('') +
    '</select><svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true"><path d="m1.5 3.5 3.5 3.5 3.5-3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  document.body.appendChild(box); var s = box.firstChild;
  s.addEventListener('change', function () { location.href = '/v2/' + s.value; });
  s.addEventListener('keydown', function (e) { e.stopPropagation(); });      // the arrow keys choose here, they do not turn the page behind
  addEventListener('pageshow', function () { s.value = now; });
  function put() {                                                           // right after the logo; the phone homepage has its logo in the middle, so there it sits on the left
    var logo = document.querySelector(tour ? '.bar-logo' : '#brand'), wide = tour || window.__homeAlt;
    if (wide && (!logo || !logo.offsetWidth)) return setTimeout(put, 100);
    box.classList.toggle('on-dark', !window.__homeAlt); box.style.left = wide ? logo.getBoundingClientRect().right + 16 + 'px' : '12px'; box.style.visibility = 'visible';
  }
  put(); if (document.fonts) document.fonts.ready.then(put); addEventListener('load', put); addEventListener('resize', put);
})();
