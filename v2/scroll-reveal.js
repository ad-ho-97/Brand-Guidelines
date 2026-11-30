/* Scroll motion — image cards and carousels rise into place as they scroll
   into view. Driven by scroll position (CSS scroll-driven animations), so the
   motion follows your hand; text never moves or hides.

   Asymmetric by design: a card's first arrival is the moment, everything after
   is quiet.
     · first arrival   rise 120px + fade in, settling softly into place
     · once landed     it never fades again; scrolling back up (or passing it
                       again) gives only a 24px drift, still tied to scroll
   A card counts as landed once its rise completes (three-quarters in view),
   or straight away if it's already on screen or above when the page loads.

   Range: from the card's top edge entering the viewport until it's
   three-quarters in view, so every card can finish, even the last row.
   Uses the individual `translate` property, so it never fights a card's own
   `transform`. Reduce motion, and browsers without scroll-driven animations,
   get a static page. */
(function () {
  var supported = window.CSS && CSS.supports && CSS.supports('animation-timeline: view()');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!supported || reduce) return;

  // Every image card and carousel in the page content; not the hero (it has its own
  // page-load animation), and only the outermost one when they're nested.
  var SEL = '.content :is(.media, .coverflow):not(.hero-media):not(:is(.media, .coverflow) *)';

  var css =
    // first arrival: fade completes in the first third, travel eases softly into place
    '@keyframes sr-arrive { from { translate: 0 120px; opacity: 0; } 30% { opacity: 1; } to { translate: 0 0; opacity: 1; } }' +
    // every pass after that: a small drift, no fade
    '@keyframes sr-drift { from { translate: 0 24px; } to { translate: 0 0; } }' +
    SEL + ' {' +
      'animation: sr-arrive auto cubic-bezier(.3,.3,.4,1) both;' +
      'animation-timeline: view();' +
      'animation-range: entry 0% entry 75%;' +
    '}' +
    SEL + '.sr-landed { animation-name: sr-drift; }';

  var style = document.createElement('style');
  style.textContent = css;
  (document.head || document.documentElement).appendChild(style);

  // Swap to the quiet drift the moment a card lands. Both animations are at
  // their end value (translate 0) at that point, so the swap is invisible.
  var pending = [];
  var ticking = false;
  function progress(el) {
    var a = el.getAnimations && el.getAnimations()[0];
    var p = a && a.effect && a.effect.getComputedTiming().progress;
    return p == null ? 1 : p;                     // null = past the range: landed
  }
  function check() {
    ticking = false;
    pending = pending.filter(function (el) {
      if (progress(el) < 0.999) return true;
      el.classList.add('sr-landed');
      return false;
    });
    if (!pending.length) removeEventListener('scroll', onScroll);
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(check); } }

  function start() {
    // On screen at load, or already scrolled past: nothing to arrive.
    pending = [].slice.call(document.querySelectorAll(SEL)).filter(function (el) {
      if (el.getBoundingClientRect().top < innerHeight * 0.9) { el.classList.add('sr-landed'); return false; }
      return true;
    });
    if (pending.length) addEventListener('scroll', onScroll, { passive: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
