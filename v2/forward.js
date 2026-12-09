/* Forward motion on the inside pages. Three things share one idea, moving ahead:
     1. the page's name arrives letter by letter, each letter leaning into the move and straightening as it lands
     2. everything else loads left to right: copy, cards, pictures and films fade in while sliding a short
        way forward, and grids arrive one card after another
     3. button labels head out on rollover, word by word
   Each reveal plays once. Reduced motion gets the static page. */
(function () {
  var root = document.documentElement;
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
  ready(function () {
    // 3 · buttons
    [].forEach.call(document.querySelectorAll('.btn, .content [role="radio"], .content [role="tab"]'), function (b) {
      var t = b.firstChild; if (!t || t.nodeType !== 3 || !t.textContent.trim() || b.querySelector('.fw')) return;
      var label = t.textContent.trim(), wrap = document.createElement('span'); wrap.className = 'fw'; wrap.setAttribute('aria-hidden', 'true');
      label.split(/\s+/).forEach(function (w, i, all) { var c = document.createElement('span'); c.textContent = w; c.style.setProperty('--i', i); wrap.appendChild(c);
        if (i < all.length - 1) wrap.appendChild(document.createTextNode(' ')); });
      if (!b.hasAttribute('aria-label')) b.setAttribute('aria-label', b.textContent.trim().replace(/\s+/g, ' '));
      b.classList.add('fw-host'); b.replaceChild(wrap, t);
    });

    if (calm || !document.querySelector('.content')) return;
    root.classList.add('fwd');
    var items = [];

    // 1 · the page's name
    var title = document.querySelector('.content .page-title');
    if (title && !title.children.length && title.textContent.trim()) {
      var words = title.textContent.trim().split(/\s+/), n = 0;
      title.setAttribute('aria-label', words.join(' ')); title.textContent = '';
      words.forEach(function (w, i) {
        var m = document.createElement('span'); m.className = 'rv-w'; m.setAttribute('aria-hidden', 'true');
        w.split('').forEach(function (ch) { var c = document.createElement('span'); c.className = 'rv-c'; c.textContent = ch; c.style.setProperty('--i', n++); m.appendChild(c); });
        title.appendChild(m); if (i < words.length - 1) title.appendChild(document.createTextNode(' '));
      });
      title.classList.add('rv-h'); items.push(title);
    }

    // 2 · left to right
    [].forEach.call(document.querySelectorAll('.content .section .h2, .content .pagehead-copy, .content .section-head .body, .content .section-head .switch, .content .section-head .tip'), function (el) {
      el.classList.add('rv-t'); el.style.setProperty('--d', el.classList.contains('h2') ? '0ms' : '110ms'); items.push(el);
    });
    function block(el, i) {
      if (el.classList.contains('rv-b') || el.classList.contains('rv-m')) return;
      el.style.setProperty('--i', i || 0);
      if (el.matches('.media')) {
        el.classList.add('rv-m');
      } else el.classList.add('rv-b');
      items.push(el);
    }
    function isGrid(el) {                       // a row of like cards: bring them in one after another
      if (el.matches('.media, .coverflow')) return false;
      var k = el.children.length; if (k < 2 || k > 12) return false;
      return getComputedStyle(el).display === 'grid';
    }
    function cells(list) { var top = null, col = 0; [].forEach.call(list, function (c) {
      var t = Math.round(c.getBoundingClientRect().top); if (top === null || Math.abs(t - top) > 4) { top = t; col = 0; } block(c, col++); }); }
    [].forEach.call(document.querySelectorAll('.content > .hero-media, .content > .banner'), function (el) { block(el, 0); });
    [].forEach.call(document.querySelectorAll('.content .section'), function (sec) {
      [].forEach.call(sec.children, function (ch) {
        if (ch.classList.contains('section-head')) { var m = ch.querySelector('.media'); if (m) block(m, 0); return; }
        if (ch.tagName === 'SCRIPT' || ch.tagName === 'STYLE') return;
        if (isGrid(ch)) cells(ch.children); else block(ch, 0);
      });
    });
    // Arrival is read from each element's box on scroll.
    var pending = items.slice(), tick = false;
    function arrive(el) {
      el.classList.add('is-in');
    }
    function check() {
      tick = false; var vh = window.innerHeight;
      pending = pending.filter(function (el) { var r = el.getBoundingClientRect();
        if (!r.width && !r.height) return true;                    // not laid out (hidden tab panel and the like)
        if (r.top < vh * 0.92) { arrive(el); return false; } return true; });
      if (!pending.length) { removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); }
    }
    function onScroll() { if (!tick) { tick = true; requestAnimationFrame(check); } }
    addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); addEventListener('load', onScroll);
    addEventListener('click', function () { if (pending.length) setTimeout(onScroll, 60); });   // a tab or toggle may have just shown something
    check();
  });
})();
