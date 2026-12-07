/* Overview (homepage). Styles: home.css.
   Loader -> showreel landing with the big "brand" wordmark -> one layered screen per section -> footer. */
(function () {
  var root = document.documentElement;
  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
  ready(function () {
    var REEL = ['reel'];   // one reel: the 50 sharpest shots from the nine city films, unfiltered, split-screen shots left out
    var SECS = [
      { n: 'Logo',        d: 'The blimp and wordmark',         h: '/v2/logo-fluid.html',  scene: 'logo',                 g: 'linear-gradient(135deg,#5a00c2,#8000ff 50%,#b266ff)' },
      { n: 'Colour',      d: 'Purps and the supporting palette', h: '/v2/color.html',     v: '../assets/color/color-hero.mp4',               g: 'linear-gradient(135deg,#cc0062,#ff007a 50%,#ff66af)' },
      { n: 'Typography',  d: 'Halyard Display and Text',       h: '/v2/typography.html',  scene: 'type', g: 'linear-gradient(135deg,#0b3bb8,#1355f0 45%,#00c4eb)' },
      { n: 'Layout',      d: 'Grids and portals',              h: '/v2/layout.html',      scene: 'layout',             g: 'linear-gradient(135deg,#0a8f4d,#15d676 55%,#d2f260)', ink: '#04361d' },
      { n: 'Motion',      d: 'How the brand moves',            h: '/v2/motion.html',      v: '../assets/logo/logo-animation.mp4',            g: 'linear-gradient(135deg,#ff7a3d,#ffbc00 60%,#ffe900)', ink: '#4a2a00' },
      { n: 'Iconography', d: 'Icons in the Headout style',     h: '/v2/iconography.html', scene: 'icons',      g: 'linear-gradient(135deg,#ff007a,#ff9d7c 55%,#ffc5bb)' },
      { n: 'Photography', d: 'Photos that make people head out', h: '/v2/photography.html', scene: 'photo',  g: 'linear-gradient(135deg,#00c4eb,#1355f0 50%,#8000ff)' }
    ];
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
      // Each scene is drawn on an artboard the size of its Figma frame. The edge-to-edge frames (1509 × 864) are scaled to cover the
      // screen and simply cropped by the card's window as it opens; nothing is enlarged beyond that. data-sx / data-sy = how far a
      // layer travels at the screen edge, in artboard px.
      if (k === 'logo') return '<div class="ov2-px" data-scene="logo"><div class="ov2-art" data-w="1509" data-h="864" data-fit="cover" style="width:1509px;height:864px;margin:-432px 0 0 -754.5px"><img src="../assets/overview/parallax/logo-sky.jpg" alt="" data-sx="0" data-sy="5" style="left:0.0px;top:-81.0px;width:1509.0px;height:1026.5px;object-fit:cover;" /><img src="../assets/overview/parallax/logo-parthenon.webp" alt="" data-sx="-20" data-sy="-6" style="left:-199.0px;top:120.0px;width:1811.0px;height:1232.4px;" /><img src="../assets/overview/logo-headout-white.svg" alt="" data-sx="-42" data-sy="-10" style="left:585.0px;top:408.0px;width:338.0px;height:47.5px;" /></div></div>';
      if (k === 'icons') return '<div class="ov2-px" data-scene="icons"><div class="ov2-art" data-w="1509" data-h="864" data-fit="cover" style="width:1509px;height:864px;margin:-432px 0 0 -754.5px"><b class="sh" data-sx="10" data-sy="7" style="left:269.2px;top:299.6px;width:123.6px;height:123.6px;border-radius:26.6px;"></b><b class="sh" data-sx="10" data-sy="7" style="left:480.7px;top:299.6px;width:123.6px;height:123.6px;border-radius:26.6px;"></b><b class="sh" data-sx="10" data-sy="7" style="left:692.1px;top:299.6px;width:123.6px;height:123.6px;border-radius:26.6px;"></b><b class="sh" data-sx="10" data-sy="7" style="left:903.6px;top:299.6px;width:123.6px;height:123.6px;border-radius:26.6px;"></b><b class="sh" data-sx="10" data-sy="7" style="left:1115.0px;top:299.6px;width:123.6px;height:123.6px;border-radius:26.6px;"></b><b class="sh" data-sx="10" data-sy="7" style="left:269.2px;top:456.8px;width:123.6px;height:123.6px;border-radius:26.6px;"></b><b class="sh" data-sx="10" data-sy="7" style="left:480.7px;top:456.8px;width:123.6px;height:123.6px;border-radius:26.6px;"></b><b class="sh" data-sx="10" data-sy="7" style="left:692.1px;top:456.8px;width:123.6px;height:123.6px;border-radius:26.6px;"></b><b class="sh" data-sx="10" data-sy="7" style="left:903.6px;top:456.8px;width:123.6px;height:123.6px;border-radius:26.6px;"></b><b class="sh" data-sx="10" data-sy="7" style="left:1115.0px;top:456.8px;width:123.6px;height:123.6px;border-radius:26.6px;"></b><img src="../assets/overview/parallax/icon-tile-01.svg" alt="" data-sx="-14" data-sy="-9" style="left:264.4px;top:291.5px;width:123.7px;height:123.7px;" /><img src="../assets/overview/parallax/icon-tile-02.svg" alt="" data-sx="-14" data-sy="-9" style="left:478.2px;top:291.5px;width:123.7px;height:123.7px;" /><img src="../assets/overview/parallax/icon-tile-03.svg" alt="" data-sx="-14" data-sy="-9" style="left:692.1px;top:291.5px;width:123.7px;height:123.7px;" /><img src="../assets/overview/parallax/icon-tile-04.svg" alt="" data-sx="-14" data-sy="-9" style="left:905.9px;top:291.5px;width:123.7px;height:123.7px;" /><img src="../assets/overview/parallax/icon-tile-05.svg" alt="" data-sx="-14" data-sy="-9" style="left:1119.8px;top:291.5px;width:123.7px;height:123.7px;" /><img src="../assets/overview/parallax/icon-tile-06.svg" alt="" data-sx="-14" data-sy="-9" style="left:264.4px;top:449.9px;width:123.7px;height:123.7px;" /><img src="../assets/overview/parallax/icon-tile-07.svg" alt="" data-sx="-14" data-sy="-9" style="left:478.2px;top:449.9px;width:123.7px;height:123.7px;" /><img src="../assets/overview/parallax/icon-tile-08.svg" alt="" data-sx="-14" data-sy="-9" style="left:692.1px;top:449.9px;width:123.7px;height:123.7px;" /><img src="../assets/overview/parallax/icon-tile-09.svg" alt="" data-sx="-14" data-sy="-9" style="left:905.9px;top:449.9px;width:123.7px;height:123.7px;" /><img src="../assets/overview/parallax/icon-tile-10.svg" alt="" data-sx="-14" data-sy="-9" style="left:1119.8px;top:449.9px;width:123.7px;height:123.7px;" /></div></div>';
      if (k === 'layout') return '<div class="ov2-px" data-scene="layout"><div class="ov2-art" data-w="1509" data-h="864" data-fit="cover" style="width:1509px;height:864px;margin:-432px 0 0 -754.5px"><div class="pn" data-sx="7" data-sy="2" style="left:154.0px;top:233.8px;width:390.0px;height:394.9px;border-width:1.2px"><i style="left:25.3px;top:21.8px;width:76.1px;height:345.5px;"></i><i style="left:112.3px;top:21.8px;width:76.1px;height:345.5px;"></i><i style="left:199.2px;top:21.8px;width:76.1px;height:345.5px;"></i><i style="left:286.2px;top:21.8px;width:76.1px;height:345.5px;"></i><div class="pm" data-sx="-16" data-sy="-5" style="left:25.3px;top:198.6px;width:336.9px;height:451.4px;clip-path:polygon(0 100%,0 10.65%,50% 0,100% 10.65%,100% 100%)"><img src="../assets/overview/parallax/layout-aurora.jpg" alt="" data-sx="-11" data-sy="0" style="left:-139.4px;top:-54.5px;width:536.6px;height:249.5px;--sc:1.07" /></div></div><div class="pn" data-sx="7" data-sy="2" style="left:560.0px;top:233.8px;width:137.5px;height:262.9px;border-width:1.2px"><i style="left:4.8px;top:15.7px;width:27.7px;height:239.9px;"></i><i style="left:37.3px;top:15.7px;width:27.7px;height:239.9px;"></i><i style="left:69.9px;top:15.7px;width:27.7px;height:239.9px;"></i><i style="left:102.4px;top:15.7px;width:27.7px;height:239.9px;"></i><div class="pm" data-sx="-16" data-sy="-5" style="left:13.9px;top:25.0px;width:107.7px;height:314.0px;clip-path:polygon(0 6.4%,51.5% 0,100% 6.5%,100% 100%,0 100%)"><img src="../assets/overview/parallax/layout-portrait.jpg" alt="" data-sx="-11" data-sy="-2" style="left:-127.1px;top:0.0px;width:379.2px;height:237.0px;--sc:1.07" /></div></div><div class="pn" data-sx="7" data-sy="2" style="left:713.4px;top:233.8px;width:484.7px;height:260.4px;border-width:1.2px"><i style="left:27.7px;top:26.6px;width:42.8px;height:205.0px;"></i><i style="left:82.6px;top:26.6px;width:42.8px;height:205.0px;"></i><i style="left:137.4px;top:26.6px;width:42.8px;height:205.0px;"></i><i style="left:192.3px;top:26.6px;width:42.8px;height:205.0px;"></i><i style="left:247.2px;top:26.6px;width:42.8px;height:205.0px;"></i><i style="left:302.0px;top:26.6px;width:42.8px;height:205.0px;"></i><i style="left:356.9px;top:26.6px;width:42.8px;height:205.0px;"></i><i style="left:411.8px;top:26.6px;width:42.8px;height:205.0px;"></i><div class="pm" data-sx="-16" data-sy="-5" style="left:204.9px;top:26.6px;width:326.7px;height:205.0px;clip-path:polygon(85.36% 0,100% 50.5%,85.18% 100%,14.62% 100%,0 50.5%,14.76% 0)"><img src="../assets/overview/parallax/layout-city.jpg" alt="" data-sx="-11" data-sy="-3" style="left:-242.3px;top:-36.8px;width:548.5px;height:294.6px;--sc:1.07" /></div></div><div class="pn" data-sx="7" data-sy="2" style="left:1210.5px;top:233.8px;width:146.5px;height:260.4px;border-width:1.2px"><i style="left:12.1px;top:16.9px;width:26.4px;height:229.1px;"></i><i style="left:43.3px;top:16.9px;width:26.4px;height:229.1px;"></i><i style="left:74.5px;top:16.9px;width:26.4px;height:229.1px;"></i><i style="left:105.7px;top:16.9px;width:26.4px;height:229.1px;"></i><div class="pm" data-sx="-16" data-sy="-5" style="left:13.0px;top:-59.0px;width:118.1px;height:216.6px;clip-path:path(\'M33.39 0L85.55 0C92.87 0 98.8 5.93 98.8 13.24L98.8 10.76C98.8 14.72 102.01 17.93 105.97 17.93L104.87 17.93C112.18 17.93 118.12 23.86 118.12 31.18L118.12 185.46C118.12 192.77 112.18 198.7 104.87 198.7L105.97 198.7C102.01 198.7 98.8 201.91 98.8 205.88L98.8 203.39C98.8 210.71 92.87 216.64 85.55 216.64L33.39 216.64C26.07 216.64 20.14 210.71 20.14 203.39L20.14 205.88C20.14 201.91 16.93 198.7 12.97 198.7L13.24 198.7C5.93 198.7 0 192.77 0 185.46L0 31.18C0 23.86 5.93 17.93 13.24 17.93L12.97 17.93C16.93 17.93 20.14 14.72 20.14 10.76L20.14 13.24C20.14 5.93 26.07 0 33.39 0Z\')"><img src="../assets/overview/parallax/layout-story.jpg" alt="" data-sx="-11" data-sy="0" style="left:-149.7px;top:57.6px;width:346.3px;height:216.4px;--sc:1.07" /></div></div><div class="pn" data-sx="7" data-sy="2" style="left:557.6px;top:510.0px;width:798.2px;height:119.4px;border-width:1.2px"><i style="left:19.9px;top:19.9px;width:68.0px;height:77.2px;"></i><i style="left:96.3px;top:19.9px;width:68.0px;height:77.2px;"></i><i style="left:172.8px;top:19.9px;width:68.0px;height:77.2px;"></i><i style="left:249.2px;top:19.9px;width:68.0px;height:77.2px;"></i><i style="left:325.7px;top:19.9px;width:68.0px;height:77.2px;"></i><i style="left:402.1px;top:19.9px;width:68.0px;height:77.2px;"></i><i style="left:478.6px;top:19.9px;width:68.0px;height:77.2px;"></i><i style="left:555.0px;top:19.9px;width:68.0px;height:77.2px;"></i><i style="left:631.5px;top:19.9px;width:68.0px;height:77.2px;"></i><i style="left:707.9px;top:19.9px;width:68.0px;height:77.2px;"></i><div class="pm" data-sx="-16" data-sy="-5" style="left:172.7px;top:19.3px;width:450.4px;height:133.6px;clip-path:polygon(5.97% 0,94% 0,100% 21.2%,100% 79.2%,94.2% 100%,5.97% 100%,0 79.2%,0 21.2%)"><img src="../assets/overview/parallax/layout-stage.jpg" alt="" data-sx="-11" data-sy="0" style="left:-67.5px;top:-1.5px;width:711.4px;height:129.5px;--sc:1.07" /></div></div></div></div>';
      if (k === 'photo') return '<div class="ov2-px" data-scene="photo"><div class="ov2-art" data-w="1509" data-h="864" data-fit="cover" style="width:1509px;height:864px;margin:-432px 0 0 -754.5px"><img src="../assets/overview/parallax/photo-1.jpg" alt="" data-sx="0" data-sy="4" style="left:0.0px;top:-27.0px;width:1509.0px;height:1006.1px;" /><img src="../assets/overview/parallax/photo-2.webp" alt="" data-sx="-10" data-sy="-3" style="left:0.0px;top:-27.0px;width:1509.0px;height:1006.1px;" /><img src="../assets/overview/parallax/photo-3.webp" alt="" data-sx="-26" data-sy="-6" style="left:0.0px;top:-27.0px;width:1509.0px;height:1006.1px;" /></div></div>';
      // Typography (Figma 14733:56256): the word with a black copy 25px below it. The copies in between make it a solid block; on rollover
      // the far end of the block swings away from the cursor while the face (fill + outline, always together) leans toward it.
      var P = '../assets/overview/parallax/', N = 18, h = '', F = [14, 6], B = [-28, -12];
      var im = function (src, sx, sy, by, cls) { return '<img' + (cls ? ' class="' + cls + '"' : '') + ' src="' + P + src + '" data-sx="' + sx + '" data-sy="' + sy + '" alt="" draggable="false" style="left:249px;top:270px;width:1010.4px;--by:' + by + 'px" />'; };
      for (var i = 0; i < N; i++) { var t = i / N; h += im('type-fill.svg', (B[0] + (F[0] - B[0]) * t).toFixed(2), (B[1] + (F[1] - B[1]) * t).toFixed(2), (25 * (1 - t)).toFixed(2), 'l-side'); }
      return '<div class="ov2-px" data-scene="type"><div class="ov2-art" data-w="1509" data-h="864" data-fit="cover" style="width:1509px;height:864px;margin:-432px 0 0 -754.5px">' + h + im('type-fill.svg', F[0], F[1], 0) + im('type-outline.svg', F[0], F[1], 0) + '</div></div>';
    }
    var o2 = document.createElement('div'); o2.className = 'ov2';
    var pad = function (i) { return String(i + 1).padStart(2, '0'); };
    o2.innerHTML =
      '<a class="ov2-logo" href="/v2/overview.html" aria-label="Headout brand"><img src="../assets/overview/logo-headout-white.svg" width="222" height="32" alt="" /></a>' +
      '<div class="ov2-load" aria-hidden="true"><video class="ov2-blur" src="../assets/overview/home-hero-blur.mp4?v=2" muted loop playsinline preload="auto"></video>' +
        '<p class="ov2-load-line"><span>Home to the world\u2019s</span><i class="ov2-load-portal"></i><span>best experiences.</span></p></div>' +
      '<button class="ov2-menu" type="button" aria-label="Menu" aria-expanded="false" aria-controls="ov2-nav"><i></i><i></i></button>' +
      '<nav class="ov2-nav" id="ov2-nav" aria-label="Pages">' + SECS.map(function (s) { return '<a href="' + s.h + '">' + s.n + '</a>'; }).join('') + '</nav>' +
      '<div class="ov2-brand"><img src="../assets/overview/brand-wordmark-white.svg" width="1383" height="401" alt="brand" /></div>' +
      '<section class="ov2-hero" aria-label="Headout brand">' +
        '<div class="ov2-reel"><video muted playsinline preload="auto" poster="../assets/overview/reel/poster.jpg" aria-hidden="true"></video><video muted playsinline preload="none" aria-hidden="true"></video></div>' +
      '</section>' +
      SECS.map(function (s, i) {
        return '<section class="ov2-sec"><a class="ov2-stage" href="' + s.h + '" style="--g:' + s.g + (s.ink ? ';--ink:' + s.ink : '') + '" aria-label="' + s.n + ': ' + s.d + '">' +
          '<span class="ov2-count" aria-hidden="true">' + pad(i) + ' / ' + String(SECS.length).padStart(2, '0') + '</span>' +
          '<div class="ov2-media">' + (s.scene ? scene(s.scene) : s.v ? '<video src="' + s.v + '" muted loop playsinline preload="none"></video>' : '<img src="' + s.i + '" alt="" loading="lazy" />') + '</div>' +
          '<div class="ov2-copy"><b>' + s.n + '</b></div></a></section>';
      }).join('') +
      '<footer class="ov2-foot"><video class="ov2-blur" src="../assets/overview/home-hero-blur.mp4?v=2" muted loop playsinline preload="none" aria-hidden="true"></video>' +
        footLine() + '</footer>';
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
      var st = pxEl.closest('.ov2-stage'), ls = pxEl.querySelectorAll('[data-sx]'), art = pxEl.querySelector('.ov2-art'), tx = 0, ty = 0, x = 0, y = 0, rf = 0;
      function fit() { var k = 1, aw = +art.dataset.w, ah = +art.dataset.h;   // the artboard is scaled as one piece: to the screen's width, or to cover it
        art.style.setProperty('--k', (art.dataset.fit === 'cover' ? Math.max(st.clientWidth / aw, st.clientHeight / ah) : st.clientWidth / aw).toFixed(4));
        [].forEach.call(ls, function (l) { l.style.setProperty('--sx', (l.dataset.sx * k).toFixed(2)); l.style.setProperty('--sy', (l.dataset.sy * k).toFixed(2)); }); }
      fit(); addEventListener('resize', fit);
      function run() { x += (tx - x) * 0.07; y += (ty - y) * 0.07; pxEl.style.setProperty('--mx', x.toFixed(4)); pxEl.style.setProperty('--my', y.toFixed(4));
        rf = (Math.abs(tx - x) > 0.0005 || Math.abs(ty - y) > 0.0005) ? requestAnimationFrame(run) : 0; }
      function kick() { if (!rf) rf = requestAnimationFrame(run); }
      st.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch' || calm) return; var r = st.getBoundingClientRect(); if (!r.width || !r.height) return;
        tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2)); ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2)); kick(); });
      st.addEventListener('pointerleave', function () { tx = 0; ty = 0; kick(); });
    });
    var tick = false;
    // Lockup: as the landing scrolls away, "brand" shrinks from the big wordmark into the header and the logo slides left, so
    // "headout brand" ends up centred. Lockup proportions from the Figma lockup: 344.77 wide, logo 221.84, brand 107.7 starting at 237.07, 31.2 tall.
    var brandEl = o2.querySelector('.ov2-brand'), logoEl = o2.querySelector('.ov2-logo'), logoImg = logoEl.querySelector('img'), heroEl, menuEl = o2.querySelector('.ov2-menu');
    function lockup() {
      var vw = document.documentElement.clientWidth, vh = window.innerHeight, lr = logoImg.getBoundingClientRect();
      var k = lr.height / 31.2, W = vw * 0.9233, Hb = W * 400.35 / 1382.19;
      var q = Math.min(1, Math.max(0, window.scrollY / (vh * 0.8))); q = q * q * (3 - 2 * q);
      if (o2.classList.contains('is-open')) q = 1;                   // inside the menu the header is always the small "headout brand" lockup
      var x0 = (vw - W) / 2, y0 = vh - vh * 0.051 - Hb, s1 = 107.7 * k / W;
      var x1 = (vw - 344.77 * k) / 2 + 237.07 * k, y1 = logoEl.offsetTop;
      var sc = Math.pow(s1, q);                                      // scale eases geometrically, so it doesn't collapse in the first few pixels
      var f = (1 - sc) / (1 - s1);                                   // position follows the scale, keeping the path straight
      brandEl.style.transform = 'translate(' + (x0 + (x1 - x0) * f).toFixed(2) + 'px,' + (y0 + (y1 - y0) * f).toFixed(2) + 'px) scale(' + sc.toFixed(5) + ')';
      logoEl.style.setProperty('--lx', (61.465 * k * f).toFixed(2) + 'px');
      // tone: dark over a white band, white over footage
      var ym = lr.top + lr.height / 2, dark = false, darkM = false;
      heroEl = heroEl || o2.querySelector('.ov2-hero');
      if (heroEl.getBoundingClientRect().bottom <= ym) {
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
      if (window.scrollY > 10) return;                 // arriving mid-page (back button): no loader
      void o2.offsetWidth; o2.classList.add('is-intro'); root.classList.add('ov2-lock');
      var seekP = function () { try { blurV.currentTime = 25.2; blurV.playbackRate = 1; } catch (e) {} if (!calm) blurV.play().catch(function () {}); };   // starts on purple, then keeps moving at full speed like the footer   // the Purps scene of the blurred film
      if (blurV.readyState >= 1) seekP(); else blurV.addEventListener('loadedmetadata', seekP, { once: true });
      if (!calm) blurV.play().catch(function () {});
      introT = setTimeout(calm ? endIntro : zoomIn, calm ? 1600 : 2500);
    }
    intro();
  });
})();
