/* Typography › Our typeface: the two specimen cards are live type. Rolling over a weight or a style at the foot of a card previews it;
   a click or a tap keeps it. The caption beside the marks names what you are looking at. Off screen, the card starts over. */
(function () {
  var cards = document.querySelectorAll('.spec'); if (!cards.length) return;
  [].forEach.call(cards, function (card) {
    var fam = "'" + card.dataset.family + " Specimen'";
    var groups = [];
    function group(sel, apply) {
      var set = card.querySelector(sel), cap = set.parentNode.querySelector('.spec-cap'), btns = [].slice.call(set.querySelectorAll('button'));
      var home = btns.filter(function (x) { return x.getAttribute('aria-pressed') === 'true'; })[0];      // what the card lands on: Display Medium, Text Book, roman
      var g = { home: home, kept: home };                                                                  // kept = the one a click or tap has chosen
      function show(b, named) { btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); apply(b); cap.textContent = named ? b.dataset.name + (b.dataset.w ? ' ' + b.dataset.w : '') : cap.dataset.rest; }
      g.settle = function () { show(g.kept, g.kept !== g.home); };          // back to the kept one; its name stays up if it is not the landing one
      g.reset = function () { g.kept = g.home; show(g.home, false); };
      btns.forEach(function (b) {
        b.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') show(b, true); });   // rollover: a preview
        b.addEventListener('focus', function () { show(b, true); });
        b.addEventListener('click', function () { g.kept = b; show(b, true); });                               // click or tap: it stays
      });
      set.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch') g.settle(); });
      groups.push(g);
    }
    group('.spec-weights', function (b) { card.style.setProperty('--w', b.dataset.w); });
    group('.spec-styles', function (b) { card.style.setProperty('--s', b.dataset.s); [].forEach.call(card.querySelectorAll('.spec-weights button'), function (x) { x.style.fontStyle = b.dataset.s; }); });
    // leaving the card ends a preview and returns to whatever was last clicked (or the landing weight if nothing was)
    card.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch') groups.forEach(function (g) { g.settle(); }); });
    card.addEventListener('focusout', function (e) { if (!card.contains(e.relatedTarget)) groups.forEach(function (g) { g.settle(); }); });
    // scroll the card off the screen and it starts over: Medium for Display, Book for Text, roman
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { if (!es[0].isIntersecting) groups.forEach(function (g) { g.reset(); }); }).observe(card);
    // fetch every weight and style once the card is near, so nothing flickers on first rollover
    function warm() { if (!document.fonts || !document.fonts.load) return; [200, 300, 350, 400, 500, 600, 700, 900].forEach(function (w) { document.fonts.load(w + ' 16px ' + fam); document.fonts.load('italic ' + w + ' 16px ' + fam); }); }
    if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { warm(); io.disconnect(); } }, { rootMargin: '400px' }); io.observe(card); } else warm();
  });
})();
