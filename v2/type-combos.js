/* Typography › Combinations: 36 tiles, one per palette shade, each set in its text colour.
   Hover, focus or tap a tile and the tiles that share its text colour stay lit. The grid ripples in once, on first view.
   Text colours meet WCAG AA (4.5:1) at any size: white fails on pink #FE3394 (3.4) and on the 700-row green, blue and
   yellow (3.3, 3.5, 2.6), so those take black (6.1, 6.4, 5.9, 8.1). Keep in step with brand-textcolor-tool.html. */
(function () {
  var root = document.getElementById('type-combos'); if (!root) return;
  // light to deep, per hue; bright: the 4th shade takes black at 70%
  var HUES = [
    { n: 'Purple', c: ['#F3E9FF', '#D9B3FF', '#B266FF', '#8000FF', '#6600CC', '#330066'] },
    { n: 'Pink',   c: ['#FFF2F8', '#FFA4CF', '#FF66AF', '#FE3394', '#CC0062', '#660031'], black: [3] },
    { n: 'Green',  c: ['#DEFFEE', '#AAFFD4', '#49EE9C', '#15D676', '#10A35A', '#095730'], bright: 1, black: [4] },
    { n: 'Blue',   c: ['#D6F8FF', '#A4F0FF', '#66E6FF', '#00D5FF', '#0095B2', '#00404D'], bright: 1, black: [4] },
    { n: 'Yellow', c: ['#FFFDE5', '#FFF9B5', '#FFF266', '#FFE900', '#B2A300', '#4D4600'], bright: 1, black: [4] },
    { n: 'Orange', c: ['#FFEAD7', '#FFD5AE', '#FFAD60', '#FF7B00', '#B25600', '#4D2500'], bright: 1 }
  ];
  function ink(h, i) {
    if (i < 3 || (h.black || []).indexOf(i) > -1) return { g: 'black', col: '#000', name: 'Black' };
    if (i === 3 && h.bright) return { g: 'soft', col: 'rgb(0 0 0 / .7)', name: 'Black at 70%' };
    return { g: 'white', col: '#fff', name: 'White' };
  }
  root.innerHTML = HUES.map(function (h, k) { return h.c.map(function (hex, i) {
    var t = ink(h, i);
    return '<div class="tc-cell g-' + t.g + (t.g === 'soft' ? ' is-soft' : '') + (i === 0 ? ' is-faint' : '') + '" data-g="' + t.g + '" tabindex="0" role="listitem"' +
      ' aria-label="' + h.n + ' ' + hex + ', ' + t.name + ' text" style="--d:' + (k + i) + ';background:' + hex + ';color:' + t.col + '">' +
      '<span class="tc-tag" aria-hidden="true">' + hex + ' · ' + t.name + '</span>' +
      '<span class="tc-aa" aria-hidden="true">Aa' + (i === 0 ? '<span class="tc-acc">Aa</span>' : '') + '</span>' +
      (t.g === 'soft' ? '<span class="tc-note" aria-hidden="true">Text in 70% opacity of black</span>' : '') + '</div>';
  }).join(''); }).join('');
  root.setAttribute('role', 'list');

  var on = null, fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  function set(c) { if (on) on.classList.remove('is-on'); on = c; if (c) { c.classList.add('is-on'); root.dataset.g = c.dataset.g; } else delete root.dataset.g; }
  if (fine) {
    root.addEventListener('pointerover', function (e) { var c = e.target.closest('.tc-cell'); if (c) set(c); });
    root.addEventListener('pointerleave', function () { set(null); });
  } else {
    root.addEventListener('click', function (e) { var c = e.target.closest('.tc-cell'); if (c) set(on === c ? null : c); });   // touch: tap to show, tap again to clear
  }
  root.addEventListener('focusin', function (e) { set(e.target.closest('.tc-cell')); });
  root.addEventListener('focusout', function () { set(null); });

  if (!('IntersectionObserver' in window)) return;
  root.classList.add('is-pre');
  var io = new IntersectionObserver(function (es) {
    if (!es[0].isIntersecting) return; io.disconnect();
    root.classList.add('is-go'); requestAnimationFrame(function () { root.classList.remove('is-pre'); setTimeout(function () { root.classList.add('is-done'); }, 1200); });
  }, { threshold: .35 });
  io.observe(root);
})();
