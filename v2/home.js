/* Overview (homepage). Styles: home.css.
   Loader -> showreel landing with the big "brand" wordmark -> one layered screen per section -> footer. */
(function () {
  var root = document.documentElement;
  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
  ready(function () {
    if (window.__homeAlt) return;   // a local experiment has taken the page over (home-test.js)
    var REEL = ['reel'];   // one reel: the 50 sharpest shots from the nine city films, unfiltered, split-screen shots left out
    var SECS = [
      { n: 'Logo',        d: 'The blimp and wordmark',         h: '/v2/logo-fluid.html',  scene: 'logo',                 g: 'linear-gradient(135deg,#5a00c2,#8000ff 50%,#b266ff)' },
      { n: 'Colour',      d: 'Purps and the supporting palette', h: '/v2/color.html',     v: '../assets/color/color-hero.mp4', cls: 'is-colour', g: 'linear-gradient(135deg,#cc0062,#ff007a 50%,#ff66af)' },
      { n: 'Typography',  d: 'Halyard Display and Text',       h: '/v2/typography.html',  scene: 'type', g: 'linear-gradient(135deg,#0b3bb8,#1355f0 45%,#00c4eb)' },
      { n: 'Layout',      d: 'Grids and portals',              h: '/v2/layout.html',      scene: 'layout',             g: 'linear-gradient(135deg,#0a8f4d,#15d676 55%,#d2f260)', ink: '#04361d' },
      { n: 'Motion',      d: 'How the brand moves',            h: '/v2/motion.html',      v: '../assets/logo/logo-animation.mp4',            g: 'linear-gradient(135deg,#ff7a3d,#ffbc00 60%,#ffe900)', ink: '#4a2a00' },
      { n: 'Iconography', d: 'Icons in the Headout style',     h: '/v2/iconography.html', scene: 'icons',      g: 'linear-gradient(135deg,#ff007a,#ff9d7c 55%,#ffc5bb)' },
      { n: 'Photography', d: 'Photos that make people head out', h: '/v2/photography.html', scene: 'photo',  g: 'linear-gradient(135deg,#00c4eb,#1355f0 50%,#8000ff)' },
      { n: 'Brand story', d: 'What we believe and why we exist', h: '/v2/brand-story.html', i: '../assets/overview/mweb/brand-story.webp', g: 'linear-gradient(135deg,#0a2a6b,#0b6fd6 55%,#00c4eb)' }
    ];
    // Phone: these sections play a 4:5 loop instead of the layered still scene (Photography keeps its phone scene).
    // Colour reuses the colour page's hero gradient, cropped to cover.
    var MWEB = { logo: 1, icons: 1, type: 1, layout: 1, colour: '../assets/color/color-hero.mp4' };
    function mwebVideo(k) { var v = MWEB[k]; return v === 1 ? '<video src="../assets/overview/mweb/' + k + '.mp4?v=1" poster="../assets/overview/mweb/' + k + '.jpg" muted loop playsinline preload="none"></video>' : '<video src="' + v + '" muted loop playsinline preload="none"></video>'; }
    // Footer line, split into letters for the reveal; "Home" is the link to headout.com
    function footLine() {
      var n = 0;
      function word(w, link) {
        var chars = w.split('').map(function (ch) { return '<span class="c" style="--i:' + (n++) + '">' + ch + '</span>'; }).join('');
        return link ? '<a class="w" href="https://www.headout.com" target="_blank" rel="noopener" aria-label="Home: headout.com">' + chars + '</a>' : '<span class="w">' + chars + '</span>';
      }
      function line(cls, words) { return '<span class="l ' + cls + '">' + words.map(function (w, i) { return word(w, cls === 'l1' && i === 0); }).join(' ') + '</span>'; }
      return '<p class="ov2-foot-text" aria-label="Home to the world\u2019s best experiences.">' + line('l1', ['Home', 'to', 'the', 'world\u2019s']) + line('l2', ['best', 'experiences.']) + '</p>';
    }
    // Layered still scenes. data-sx / data-sy = how far a layer travels at the screen edge, in px on a 1251-wide frame.
    function scene(k) {
      // Each scene is drawn on an artboard the size of its Figma frame (section 14858:4291): 1509 × 864 for wide screens and a
      // separate tall one for phones. The artboard is scaled as one piece to cover the screen. data-sx / data-sy = how far a layer
      // travels at the screen edge, in artboard px. Scenes whose layers run edge to edge are shown 4% over-size (cropped evenly on
      // all sides), which is the room those layers need to slide without showing an edge.
      var P = '../assets/overview/parallax/', phone = window.matchMedia && matchMedia('(max-width: 860px)').matches;
      function f(n) { return (+n).toFixed(1) + 'px'; }
      function box(x, y, w, h) { return 'left:' + f(x) + ';top:' + f(y) + ';width:' + f(w) + ';height:' + f(h) + ';'; }
      function mv(sx, sy) { return ' data-sx="' + sx + '" data-sy="' + sy + '"'; }
      // one artboard; m = the phone version. Only the one that suits this screen loads its pictures straight away.
      function art(w, h, m, over, html) {
        return '<div class="ov2-art ' + (m ? 'is-m' : 'is-d') + '" data-w="' + w + '" data-h="' + h + '" data-fit="cover" data-over="' + (over || 1) + '" style="width:' + w + 'px;height:' + h + 'px;margin:' + (-h / 2) + 'px 0 0 ' + (-w / 2) + 'px">' +
          (m === phone ? html : html.replace(/<img /g, '<img loading="lazy" ')) + '</div>';
      }
      function pic(src, x, y, w, h, sx, sy, fit) { return '<img src="' + P + src + '" alt="" draggable="false"' + mv(sx, sy) + ' style="' + box(x, y, w, h) + (fit ? 'object-fit:cover;' : '') + '" />'; }
      // a window at (x, y, w, h) onto a picture placed at (ix, iy, iw, ih); flip mirrors the picture, clip cuts the window to a shape
      function win(src, x, y, w, h, ix, iy, iw, ih, sx, sy, flip, clip) {
        return '<div class="cw"' + mv(sx, sy) + ' style="' + box(x, y, w, h) + (clip ? 'clip-path:path(\'' + clip + '\');' : '') + '"><img src="' + P + src + '" alt="" draggable="false" style="' + box(ix - x, iy - y, iw, ih) + (flip ? 'transform:scaleX(-1);' : '') + '" /></div>';
      }
      function wrap(name, html) { return '<div class="ov2-px" data-scene="' + name + '">' + html + '</div>'; }

      if (k === 'logo') return wrap('logo',
        art(1509, 864, false, 1, '<img src="../assets/overview/parallax/logo-sky.jpg" alt="" data-sx="0" data-sy="5" style="left:0.0px;top:-81.0px;width:1509.0px;height:1026.5px;object-fit:cover;" /><img src="../assets/overview/parallax/logo-parthenon.webp" alt="" data-sx="-20" data-sy="-6" style="left:-199.0px;top:120.0px;width:1811.0px;height:1232.4px;" /><img src="../assets/overview/logo-headout-white.svg" alt="" data-sx="-42" data-sy="-10" style="left:585.0px;top:408.0px;width:338.0px;height:47.5px;" />') +
        art(497, 963, true, 1,
          pic('logo-sky.jpg', -250.5, 0, 1443.6, 982, 0, 0, true) +
          pic('logo-parthenon.webp', -197, 284.5, 1139.9, 775.7, 0, 0) +
          '<img src="../assets/overview/logo-headout-white.svg" alt="" data-sx="0" data-sy="0" style="' + box(113.3, 462.5, 270.4, 38) + '" />'));

      if (k === 'icons') return wrap('icons', art(1509, 864, false, 1, '<b class="sh" data-sx="10" data-sy="7" style="left:269.2px;top:299.6px;width:123.6px;height:123.6px;border-radius:26.6px;"></b><b class="sh" data-sx="10" data-sy="7" style="left:480.7px;top:299.6px;width:123.6px;height:123.6px;border-radius:26.6px;"></b><b class="sh" data-sx="10" data-sy="7" style="left:692.1px;top:299.6px;width:123.6px;height:123.6px;border-radius:26.6px;"></b><b class="sh" data-sx="10" data-sy="7" style="left:903.6px;top:299.6px;width:123.6px;height:123.6px;border-radius:26.6px;"></b><b class="sh" data-sx="10" data-sy="7" style="left:1115.0px;top:299.6px;width:123.6px;height:123.6px;border-radius:26.6px;"></b><b class="sh" data-sx="10" data-sy="7" style="left:269.2px;top:456.8px;width:123.6px;height:123.6px;border-radius:26.6px;"></b><b class="sh" data-sx="10" data-sy="7" style="left:480.7px;top:456.8px;width:123.6px;height:123.6px;border-radius:26.6px;"></b><b class="sh" data-sx="10" data-sy="7" style="left:692.1px;top:456.8px;width:123.6px;height:123.6px;border-radius:26.6px;"></b><b class="sh" data-sx="10" data-sy="7" style="left:903.6px;top:456.8px;width:123.6px;height:123.6px;border-radius:26.6px;"></b><b class="sh" data-sx="10" data-sy="7" style="left:1115.0px;top:456.8px;width:123.6px;height:123.6px;border-radius:26.6px;"></b><img src="../assets/overview/parallax/icon-tile-01.svg" alt="" data-sx="-14" data-sy="-9" style="left:264.4px;top:291.5px;width:123.7px;height:123.7px;" /><img src="../assets/overview/parallax/icon-tile-02.svg" alt="" data-sx="-14" data-sy="-9" style="left:478.2px;top:291.5px;width:123.7px;height:123.7px;" /><img src="../assets/overview/parallax/icon-tile-03.svg" alt="" data-sx="-14" data-sy="-9" style="left:692.1px;top:291.5px;width:123.7px;height:123.7px;" /><img src="../assets/overview/parallax/icon-tile-04.svg" alt="" data-sx="-14" data-sy="-9" style="left:905.9px;top:291.5px;width:123.7px;height:123.7px;" /><img src="../assets/overview/parallax/icon-tile-05.svg" alt="" data-sx="-14" data-sy="-9" style="left:1119.8px;top:291.5px;width:123.7px;height:123.7px;" /><img src="../assets/overview/parallax/icon-tile-06.svg" alt="" data-sx="-14" data-sy="-9" style="left:264.4px;top:449.9px;width:123.7px;height:123.7px;" /><img src="../assets/overview/parallax/icon-tile-07.svg" alt="" data-sx="-14" data-sy="-9" style="left:478.2px;top:449.9px;width:123.7px;height:123.7px;" /><img src="../assets/overview/parallax/icon-tile-08.svg" alt="" data-sx="-14" data-sy="-9" style="left:692.1px;top:449.9px;width:123.7px;height:123.7px;" /><img src="../assets/overview/parallax/icon-tile-09.svg" alt="" data-sx="-14" data-sy="-9" style="left:905.9px;top:449.9px;width:123.7px;height:123.7px;" /><img src="../assets/overview/parallax/icon-tile-10.svg" alt="" data-sx="-14" data-sy="-9" style="left:1119.8px;top:449.9px;width:123.7px;height:123.7px;" />'));

      // Typography. Wide screens (Figma 15002:6879): a headline set in Halyard over the jellyfish photograph, with its button.
      // The photograph sits slightly turned, a soft blue shape darkens the left so the type reads. Phones keep the notification on glass.
      if (k === 'type') {
        var note = function (x, y, w, sx, sy) { return '<div class="tl"' + mv(sx, sy) + ' style="left:' + f(x) + ';top:' + f(y) + ';--s:' + (w / 708).toFixed(4) + '">' +
          '<img src="' + P + 'type-app-icon.svg" alt="" /><p><b>Headout</b><span>15% off on your next experience</span></p></div>'; };
        return wrap('type',
          art(1509, 864, false, 1.04,
            '<div class="rw"' + mv(-10, -3) + ' style="' + box(-14.43, -202.15, 1761.378, 1485.907) + '"><img src="' + P + 'type-jelly.webp" alt="" draggable="false" style="transform:rotate(-2.01deg)" /></div>' +
            '<div class="rw"' + mv(-4, -1) + ' style="' + box(157.68, -520.68, 1226.64, 1864) + '"><img src="' + P + 'type-glow.svg" alt="" draggable="false" style="transform:rotate(90deg)" /></div>' +
            '<div class="pc"' + mv(24, 7) + ' style="' + box(0, 0, 1509, 864) + '">' +
              '<h4 style="left:195.83px;top:362.1px;width:461.167px;font-size:76.23px">Step into a glowing world.</h4>' +
              '<b style="' + box(195, 561.25, 141.668, 52.123) + 'font-size:23.7px;border-radius:9.48px">Book now</b></div>') +
          art(497, 963, true, 1, pic('type-court.jpg', -503.7, -20, 1504.3, 1003, 0, 0, true) + note(53, 438, 391, 0, 0)));
      }

      // Layout. Wide screens: a blue banner with its portal cut out, St Peter's showing through it, the garden's trees in front
      // (this was the Colour scene until 10 Dec; Colour now plays the gradient film). Phones keep the portal outline over the dunes.
      if (k === 'layout') {
        var copy = function (x, y, hx, hy, hw, hs, lines, lw, lh, tx, ty, tw, ts, bx, by, bw, bh, bs, br) {
          return '<img src="../assets/overview/logo-headout-white.svg" alt="" style="' + box(x, y, lw, lh) + '" />' +
            '<h4 style="left:' + f(hx) + ';top:' + f(hy) + ';width:' + f(hw) + ';font-size:' + f(hs) + '">' + lines + '</h4>' +
            '<p style="left:' + f(tx) + ';top:' + f(ty) + ';width:' + f(tw) + ';font-size:' + f(ts) + '">From guided tours to dome access</p>' +
            '<b style="' + box(bx, by, bw, bh) + 'font-size:' + f(bs) + ';border-radius:' + f(br) + '">Book now</b>'; };
        var RD = [42, -35, 1722, 936.2];   // where the Rome photograph sits on the artboard (mirrored)
        return wrap('layout',
          art(1509, 864, false, 1.04,
            pic('colour-sky.webp', 0, -81.6, 1509, 1026.5, 0, 0, true) +
            win('colour-rome.webp', RD[0], RD[1], RD[2], RD[3], RD[0], RD[1], RD[2], RD[3], -8, -2, true) +
            '<div class="pc"' + mv(-24, -6) + ' style="' + box(234, 237, 1041, 391) + '"><img src="' + P + 'colour-card.svg" alt="" style="left:0;top:0;width:1041px;height:391px" />' +
              copy(50.8, 47.1, 50.8, 81.6, 500, 54.529, 'Rome’s iconic<br>basilica, made simple', 129, 18.15, 50.8, 293.7, 192.4, 20.452, 270.5, 294.6, 129.9, 47.8, 21.739, 8.7) + '</div>' +
            win('colour-rome.webp', 931, 172, 356, 411, RD[0], RD[1], RD[2], RD[3], -8, -2, true) +
            win('colour-rome.webp', 1215.5, 524, 82, 92.5, RD[0], RD[1], RD[2], RD[3], -8, -2, true, 'M 6.5 60 C 6.8 60.7 7.7 62 8.5 62 C 8.5 62.8 8.7 64.5 9.5 64.5 C 10 65 11.2 66 12 66 C 11.8 66.8 11.9 68.6 13.5 69 C 13.7 69.8 14.3 71.5 15.5 71.5 C 15.8 71.8 16.6 72.5 17 72.5 C 17.5 72.5 18 74.5 19.5 74.5 C 20.2 75.2 21.8 76.4 23 76 C 23.2 76.7 23.9 78 25.5 78 C 26.2 78 27.6 77.8 28 77 C 28.3 77.8 29.2 79.4 30 79 C 31 79.2 33.1 79.2 33.5 78 C 34 76.5 35.5 76 36 75.5 C 36.5 75 38.5 74.5 38 73 C 38.8 73 40.5 72.7 40.5 71.5 C 41.5 71.2 43.5 70.2 43.5 69 C 43.5 67.8 42.5 67.2 42 67 C 42.3 66.5 42.8 65.3 42 64.5 L 44 63 C 46.8 66.3 53.7 73.1 58.5 73.5 C 64.5 74 66 77 69 81 C 71.4 84.2 78.7 90 82 92.5 L 82 0 L 0 2.5 L 6.5 60 Z') +
            win('colour-trees.webp', -33, 358, 555, 506, -32.8, 357.8, 1112.9, 626.3, -36, -8) +
            win('colour-trees.webp', 437, 497, 132, 506, 214.1, 496.8, 1112.9, 626.3, -36, -8)) +
          art(477, 857, true, 1, pic('layout-desert-m.webp', -128, -119, 692, 976.5, 0, 0, true) + pic('layout-portal-m.svg', 30.9, 225.2, 416.2, 467.7, 0, 0)));
      }

      // Photography: sky, mountains, and the hikers on their ridge, as three planes
      if (k === 'photo') return wrap('photo',
        art(1509, 864, false, 1.04,
          win('photo-sky.jpg', 0, -80.3, 1509, 902.9, 0, -80.3, 1509, 1012.4, -4, 0) +
          win('photo-mountains.webp', 0, 226, 1509, 646, 0, -100.1, 1509, 1012.4, -12, -2) +
          win('photo-hikers.webp', 0, 436, 1509, 464, 0, 51.7, 1508.8, 848.7, -28, -5)) +
        art(497, 963, true, 1,
          win('photo-sky.jpg', -437, 0, 1263.1, 755.7, -437, 0, 1263.1, 847.4, 0, 0) +
          win('photo-mountains.webp', -305, 360.8, 999, 427.7, -305, 144.9, 999, 670.2, 0, 0) +
          pic('photo-rocks-m.webp', -295, 277, 1022, 685.7, 0, 0, true)));
    }
    var o2 = document.createElement('div'); o2.className = 'ov2';
    var phone0 = window.matchMedia && matchMedia('(max-width: 860px)').matches;
    var pad = function (i) { return String(i + 1).padStart(2, '0'); };
    o2.innerHTML =
      '<a class="ov2-logo" href="/v2/overview.html" aria-label="Headout brand"><img src="../assets/overview/logo-headout-white.svg" width="222" height="32" alt="" /></a>' +
      '<div class="ov2-load" aria-hidden="true"><video class="ov2-blur" src="../assets/overview/home-hero-blur.mp4?v=2" muted loop playsinline preload="' + (phone0 ? 'none' : 'auto') + '"></video>' +
        '<p class="ov2-load-line"><span>Home to the world\u2019s</span><i class="ov2-load-portal"></i><span>best experiences.</span></p></div>' +
      '<button class="ov2-menu" type="button" aria-label="Menu" aria-expanded="false" aria-controls="ov2-nav"><i></i><i></i></button>' +
      '<nav class="ov2-nav" id="ov2-nav" aria-label="Pages">' + SECS.map(function (s) { return '<a href="' + s.h + '">' + s.n + '</a>'; }).join('') + '</nav>' +
      '<div class="ov2-brand"><img src="../assets/overview/brand-wordmark-white.svg" width="1383" height="401" alt="brand" /></div>' +
      '<section class="ov2-hero" aria-label="Headout brand">' +
        '<div class="ov2-reel"><video muted playsinline preload="auto" poster="../assets/overview/reel/poster.jpg" aria-hidden="true"></video><video muted playsinline preload="none" aria-hidden="true"></video></div>' +
      '</section>' +
      SECS.map(function (s, i) {
        return '<section class="ov2-sec' + (s.cls ? ' ' + s.cls : '') + '"><a class="ov2-stage" href="' + s.h + '" style="--g:' + s.g + (s.ink ? ';--ink:' + s.ink : '') + '" aria-label="' + s.n + ': ' + s.d + '">' +
          '<div class="ov2-media">' + (s.scene && MWEB[s.scene] && matchMedia('(max-width: 860px)').matches ? mwebVideo(s.scene) : s.scene ? scene(s.scene) : s.v ? '<video src="' + s.v + '" muted loop playsinline preload="none"></video>' : '<img src="' + s.i + '" alt="" loading="lazy" />') + '</div>' +
          '<div class="ov2-copy"><b>' + s.n + '</b></div></a></section>';
      }).join('') +
      '<footer class="ov2-foot"><video class="ov2-blur" src="../assets/overview/home-hero-blur.mp4?v=2" muted loop playsinline preload="none" aria-hidden="true"></video>' +
        footLine() + '<button class="ov2-top" type="button">Back to top<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 13V3m0 0L3.5 7.5M8 3l4.500 4.500" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button></footer>';
    document.body.insertBefore(o2, document.body.firstChild);
    var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var on2 = function () { return true; };

    // Reel: two stacked players, the next film is loaded behind the current one and swapped in when it ends
    var rv = o2.querySelectorAll('.ov2-reel video'), cur = 0, idx = 0, heroSeen = true;
    function reelSrc(k) { return '../assets/overview/reel/' + REEL[k % REEL.length] + '.mp4?v=1'; }
    function reelStart() {
      if (!rv[cur].getAttribute('src')) { rv[cur].src = reelSrc(idx); rv[cur].classList.add('is-on'); }
      if (on2() && heroSeen && !calm) rv[cur].play().catch(function () {}); else rv[cur].pause();
    }
    [0, 1].forEach(function (k) {
      rv[k].addEventListener('ended', function () {
        var nx = 1 - k; idx++; cur = nx;
        rv[nx].currentTime = 0; rv[nx].classList.add('is-on'); rv[k].classList.remove('is-on'); rv[nx].play().catch(function () {});
        setTimeout(function () { rv[k].src = reelSrc(idx + 1); rv[k].load(); }, 600);
      });
      rv[k].addEventListener('playing', function () { var other = rv[1 - k]; if (k === cur && !other.getAttribute('src')) { other.preload = 'auto'; other.src = reelSrc(idx + 1); } });
    });

    // Section videos play only while their screen is in view; each frame grows from inset to full-bleed with scroll
    var stages = [].slice.call(o2.querySelectorAll('.ov2-sec'));
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { heroSeen = es[0].isIntersecting; reelStart(); }).observe(o2.querySelector('.ov2-hero'));
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) {
        var v = e.target.querySelector('video'); if (!v) return;
        if (e.isIntersecting && on2() && !calm) v.play().catch(function () {}); else v.pause();
      }); }, { rootMargin: '10% 0px' });
      stages.forEach(function (s) { io.observe(s); });
      io.observe(o2.querySelector('.ov2-foot'));
      // the footer line reveals when the footer is mostly on screen, and resets once it has fully left, so it plays again next time
      var footEl = o2.querySelector('.ov2-foot');
      new IntersectionObserver(function (es) { es.forEach(function (e) {
        if (e.intersectionRatio >= 0.55) footEl.classList.add('is-in'); else if (e.intersectionRatio === 0) footEl.classList.remove('is-in');
      }); }, { threshold: [0, 0.55] }).observe(footEl);
    }
    // Rollover for the layered scenes: the cursor's position across the screen, eased, drives every layer in that scene
    [].forEach.call(o2.querySelectorAll('.ov2-px'), function (pxEl) {
      var st = pxEl.closest('.ov2-stage'), ls = pxEl.querySelectorAll('[data-sx]'), arts = pxEl.querySelectorAll('.ov2-art'), tx = 0, ty = 0, x = 0, y = 0, rf = 0;
      function fit() {   // each artboard is scaled as one piece: to the screen's width, or to cover it (times its over-size, if any)
        [].forEach.call(arts, function (art) { var aw = +art.dataset.w, ah = +art.dataset.h, over = +art.dataset.over || 1;
          art.style.setProperty('--k', ((art.dataset.fit === 'cover' ? Math.max(pxEl.clientWidth / aw, pxEl.clientHeight / ah) : pxEl.clientWidth / aw) * over).toFixed(4)); });
        [].forEach.call(ls, function (l) { l.style.setProperty('--sx', (+l.dataset.sx).toFixed(2)); l.style.setProperty('--sy', (+l.dataset.sy).toFixed(2)); }); }
      fit(); addEventListener('resize', fit);
      function run() { x += (tx - x) * 0.07; y += (ty - y) * 0.07; pxEl.style.setProperty('--mx', x.toFixed(4)); pxEl.style.setProperty('--my', y.toFixed(4));
        rf = (Math.abs(tx - x) > 0.0005 || Math.abs(ty - y) > 0.0005) ? requestAnimationFrame(run) : 0; }
      function kick() { if (!rf) rf = requestAnimationFrame(run); }
      st.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch' || calm) return; var r = st.getBoundingClientRect(); if (!r.width || !r.height) return;
        tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2)); ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2)); kick(); });
      st.addEventListener('pointerleave', function () { tx = 0; ty = 0; kick(); });
    });
    // Phone: each block fades and slides in from the left as it arrives (the inside pages' loading motion). Nothing is tied to scroll position.
    if ('IntersectionObserver' in window) { var seenIO = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); seenIO.unobserve(e.target); } }); }, { threshold: 0.12 });
      [].forEach.call(o2.querySelectorAll('.ov2-sec'), function (s) { seenIO.observe(s); }); }
    else [].forEach.call(o2.querySelectorAll('.ov2-sec'), function (s) { s.classList.add('is-in'); });
    var tick = false;
    // Lockup: as the landing scrolls away, "brand" shrinks from the big wordmark into the header and the logo slides left, so
    // "headout brand" ends up centred. Lockup proportions from the Figma lockup: 344.77 wide, logo 221.84, brand 107.7 starting at 237.07, 31.2 tall.
    var brandEl = o2.querySelector('.ov2-brand'), logoEl = o2.querySelector('.ov2-logo'), logoImg = logoEl.querySelector('img'), heroEl, menuEl = o2.querySelector('.ov2-menu');
    function lockup() {
      var vw = document.documentElement.clientWidth, vh = window.innerHeight, lr = logoImg.getBoundingClientRect();
      var k = lr.height / 31.2, W = vw * 0.9233, Hb = W * 400.35 / 1382.19;
      var q = Math.min(1, Math.max(0, window.scrollY / (vh * 0.8))); q = q * q * (3 - 2 * q);
      if (vw <= 860 || o2.classList.contains('is-open')) q = 1;      // phones: the small lockup from the start, nothing moves.
                       // inside the menu the header is always the small "headout brand" lockup
      var x0 = (vw - W) / 2, y0 = vh - vh * 0.051 - Hb, s1 = 107.7 * k / W;
      var left1 = vw <= 860 ? 14 : (vw - 344.77 * k) / 2;            // where the small lockup ends up: centred on wide screens, on the left margin on a phone (in line with the page names)
      var x1 = left1 + 237.07 * k, y1 = logoEl.offsetTop;
      var sc = Math.pow(s1, q);                                      // scale eases geometrically, so it doesn't collapse in the first few pixels
      var f = (1 - sc) / (1 - s1);                                   // position follows the scale, keeping the path straight
      brandEl.style.transform = 'translate(' + (x0 + (x1 - x0) * f).toFixed(2) + 'px,' + (y0 + (y1 - y0) * f).toFixed(2) + 'px) scale(' + sc.toFixed(5) + ')';
      logoEl.style.setProperty('--lx', (((vw - 221.84 * k) / 2 - left1) * f).toFixed(2) + 'px');
      // tone: dark over a white band, white over footage
      var ym = lr.top + lr.height / 2, dark = false, darkM = false;
      heroEl = heroEl || o2.querySelector('.ov2-hero');
      if (vw <= 860) {   // phone: the sections are a plain list on white, with the header on a white bar
        var fr = o2.querySelector('.ov2-foot').getBoundingClientRect();
        dark = darkM = heroEl.getBoundingClientRect().bottom <= ym + 24 && fr.top > ym + 24 && !o2.classList.contains('is-open');
        o2.classList.toggle('is-bar', dark);
      } else if (heroEl.getBoundingClientRect().bottom <= ym) {
        for (var i = 0; i < stages.length; i++) {
          var r = stages[i].getBoundingClientRect(); if (r.top > ym || r.bottom <= ym) continue;
          var p = parseFloat(stages[i].style.getPropertyValue('--p')) || 0, small = vw <= 860;
          dark = ym < (1 - p) * 0.21 * vh;
          darkM = dark || (!small && (1 - p) * 0.09 * vw > (vw - menuEl.getBoundingClientRect().left));
          break;
        }
      }
      o2.classList.toggle('is-dark', dark); o2.classList.toggle('is-dark-menu', darkM);
    }
    menuEl.addEventListener('click', function () {
      var open = !o2.classList.contains('is-open'); o2.classList.toggle('is-open', open);
      menuEl.setAttribute('aria-expanded', String(open)); root.classList.toggle('ov2-lock', open);
      o2.classList.add('is-nav-move'); lockup(); setTimeout(function () { o2.classList.remove('is-nav-move'); }, 520);
    });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && o2.classList.contains('is-open')) menuEl.click(); });
    function grow() {
      tick = false; if (!on2()) return;
      var vh = window.innerHeight;
      // The card first slides fully into view and comes to rest (pinned); only then does it open, over a full screen of scroll.
      // The opening also trails the scroll a little (it eases toward where the scroll says it should be), as on the reference.
      var moving = false;
      stages.forEach(function (s) {
        var t = s.getBoundingClientRect().top; if (t > vh * 1.2 || t < -vh * 2.6) { return; }
        var goal = Math.min(1, Math.max(0, (vh * 0.06 - t) / ((s.offsetHeight - vh) * 0.74)));   // opens over about three quarters of the pinned distance goal = goal * goal * (3 - 2 * goal);
        var cur = s._p == null ? goal : s._p, nx = calm ? goal : cur + (goal - cur) * 0.09;
        if (Math.abs(goal - nx) < 0.0006) nx = goal; else moving = true;
        s._p = nx; s.style.setProperty('--p', nx.toFixed(4));
      });
      lockup();
      if (moving && !tick) { tick = true; requestAnimationFrame(grow); }
    }
    // Smooth wheel scrolling (mouse and trackpad): the page glides toward where the wheel asked it to go. Touch scrolling stays native.
    var sGoal = null, sPos = 0, sRaf = 0;
    function glide() {
      var d = sGoal - sPos;
      if (Math.abs(d) < 0.4) { window.scrollTo({ top: sGoal, behavior: 'instant' }); sGoal = null; sRaf = 0; return; }
      sPos += d * 0.085; window.scrollTo({ top: sPos, behavior: 'instant' }); sRaf = requestAnimationFrame(glide);
    }
    // Back to top, from the footer
    o2.querySelector('.ov2-top').addEventListener('click', function () {
      cancelAnimationFrame(sRaf); sRaf = 0; sGoal = null;
      if (calm) { window.scrollTo({ top: 0, behavior: 'instant' }); return; }
      // a short, fixed-length run that starts at full speed, however long the page is (the browser's own smooth scroll takes its time)
      var from = window.scrollY, t0 = performance.now(), D = 450;
      (function up(now) { var t = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - t, 4); window.scrollTo({ top: from * (1 - e), behavior: 'instant' }); if (t < 1) sRaf = requestAnimationFrame(up); else sRaf = 0; })(t0);
    });
    addEventListener('wheel', function (e) {
      if (!on2() || calm || e.ctrlKey || root.classList.contains('ov2-lock')) return;
      e.preventDefault();
      var max = document.documentElement.scrollHeight - window.innerHeight, dy = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY;
      if (sGoal === null) { sPos = window.scrollY; sGoal = sPos; }
      sGoal = Math.min(max, Math.max(0, sGoal + dy));
      if (!sRaf) sRaf = requestAnimationFrame(glide);
    }, { passive: false });
    addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(grow); } }, { passive: true });
    // Header: visible on the landing and in the footer; in between it tucks away on the way down and returns on any scroll up
    var lastY = window.scrollY, upRun = 0, footForHdr = null;
    addEventListener('scroll', function () {
      if (!on2()) return;
      var y = window.scrollY, d = y - lastY, vh = window.innerHeight; lastY = y;
      footForHdr = footForHdr || o2.querySelector('.ov2-foot');
      var inFoot = footForHdr.getBoundingClientRect().top < vh * 0.5;
      if (y < vh * 0.9 || inFoot) { o2.classList.remove('is-tucked'); upRun = 0; return; }
      if (d > 2) { o2.classList.add('is-tucked'); upRun = 0; }
      else if (d < 0) { upRun -= d; if (upRun > 24) o2.classList.remove('is-tucked'); }   // a deliberate scroll up, not a jitter
    }, { passive: true });
    addEventListener('resize', grow);

    // Loader: runs on load and each time Test 2 is switched on. The line sits on the blurred film (starting on its purple scene) while the
    // portal turns once; then the portal opens: the hole in the loader grows from the portal until the landing fills the screen.
    var introT, zoomRaf = 0, loadEl = o2.querySelector('.ov2-load'), lineEl = o2.querySelector('.ov2-load-line'), portEl = o2.querySelector('.ov2-load-portal'), blurV = loadEl.querySelector('video');
    function maskAt(cx, cy, w) {
      var h = w * 23 / 20, v = w.toFixed(1) + 'px ' + h.toFixed(1) + 'px, 100% 100%', pos = (cx - w / 2).toFixed(1) + 'px ' + (cy - h / 2).toFixed(1) + 'px, 0 0';
      loadEl.style.webkitMaskSize = v; loadEl.style.maskSize = v; loadEl.style.webkitMaskPosition = pos; loadEl.style.maskPosition = pos;
    }
    function endIntro() { cancelAnimationFrame(zoomRaf); clearTimeout(introT); o2.classList.remove('is-intro'); root.classList.remove('ov2-lock'); blurV.pause();
      lineEl.style.transform = ''; lineEl.style.opacity = ''; portEl.style.opacity = ''; loadEl.style.webkitMaskSize = ''; loadEl.style.maskSize = ''; }
    function zoomIn() {
      var r = portEl.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, w0 = r.width;
      var vw = window.innerWidth, vh = window.innerHeight, far = Math.max(cx, vw - cx, cy, vh - cy);
      var w1 = far * 2 / 0.62;                                           // wide enough that the portal's flat middle covers the furthest edge
      var t0 = performance.now(), D = 1500;
      lineEl.style.transformOrigin = cx + 'px ' + (cy - lineEl.getBoundingClientRect().top) + 'px';
      portEl.style.opacity = 0;                                          // the white portal gives way to the window cut in the same place
      (function step(now) {
        var t = Math.min(1, (now - t0) / D), e = t * t * t * (t * (6 * t - 15) + 10);     // slow start, fast middle, soft landing
        var k = Math.pow(w1 / w0, e);                                    // zoom multiplies, so it feels like moving forward
        maskAt(cx, cy, w0 * k);
        lineEl.style.transform = 'translateY(-50%) scale(' + Math.min(k, 60).toFixed(3) + ')'; lineEl.style.opacity = Math.max(0, 1 - (k - 1) / 5).toFixed(3);
        if (t < 1) zoomRaf = requestAnimationFrame(step); else endIntro();
      })(t0);
    }
    function intro() {
      endIntro();
      if (!on2()) { rv[0].pause(); rv[1].pause(); o2.querySelectorAll('.ov2-sec video, .ov2-foot video').forEach(function (v) { v.pause(); }); return; }
      reelStart(); grow();
      if (phone0 || window.scrollY > 10) return;       // phones land straight on the film; arriving mid-page (back button): no loader either
      void o2.offsetWidth; o2.classList.add('is-intro'); root.classList.add('ov2-lock');
      var seekP = function () { try { blurV.currentTime = 25.2; blurV.playbackRate = 1; } catch (e) {} if (!calm) blurV.play().catch(function () {}); };   // starts on purple, then keeps moving at full speed like the footer   // the Purps scene of the blurred film
      if (blurV.readyState >= 1) seekP(); else blurV.addEventListener('loadedmetadata', seekP, { once: true });
      if (!calm) blurV.play().catch(function () {});
      introT = setTimeout(calm ? endIntro : zoomIn, calm ? 1600 : 2500);
    }
    intro();
  });
})();
