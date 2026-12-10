/* Phone menu test: wraps each letter of the menu's page names so menu-forward.css can bring them in with forward motion.
   --r is the row, --i the letter within it. Works for the homepage menu (.ov2-nav, built by home.js) and the inside pages' (.m-drawer). */
(function () {
  function wrap(a, r) {
    if (a.dataset.mf) return; a.dataset.mf = '1';
    var t = a.textContent.trim(); a.setAttribute('aria-label', t); a.textContent = '';
    t.split('').forEach(function (ch, i) {
      var s = document.createElement('span'); s.className = 'mf-c'; s.setAttribute('aria-hidden', 'true');
      s.style.setProperty('--r', r); s.style.setProperty('--i', i); s.textContent = ch === ' ' ? ' ' : ch; a.appendChild(s);
    });
  }
  function go() {
    var rows = [].slice.call(document.querySelectorAll('.ov2-nav a, .m-drawer .m-list > li > a.m-row:not(.is-locked)'))
      .filter(function (a) { return !/overview\.html$/.test(a.getAttribute('href') || '') || a.closest('.ov2-nav'); });
    rows.forEach(wrap);
    return rows.length;
  }
  if (!go()) { var n = 0, t = setInterval(function () { if (go() || ++n > 40) clearInterval(t); }, 100); }
})();
