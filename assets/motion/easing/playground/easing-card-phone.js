// Phone scenes for the easing card, built from Karthig's iPhone screen recordings of the Headout app (proteus).
// The screens are the recorded frames themselves (1290 × 2796, iPhone 430 × 932 pt at 3x); only what moves is rebuilt.
// The page calls PhoneScenes.create(el, api) and then .show(kind), .play(take), .frame(now, take).
(() => {
  const css = `
@font-face { font-family: 'Halyard Display'; font-weight: 500; src: url(assets/fonts/HalyardDisplay-Medium.woff2) format('woff2'); }
/* the artifact host adds img { max-width: 100% }; these strips are meant to be wider than the screen */
.phone img, .browser img { max-width: none; }
.phone { position: absolute; left: 0; top: 0; box-sizing: border-box; width: 464.78px; height: 966.78px; border: 0.87px solid #3b3b3b; border-radius: 78.2px; background: #000;
  box-shadow: inset 0 0 0 2.32px #dfdfda, inset 0 0 0 3.19px #686864, inset 0 0 0 7.25px #adada8, 0 2px 6px rgba(0,0,0,.06), 0 19px 42px rgba(0,0,0,.1); transform-origin: 50% 50%; }
/* the phone from the iconography page (style-mixed.mp4), measured at 3.45 px per pt: dark outline 0.87, silver band 2.32, dark line 0.87,
   grey band 4.06, black bezel 9.27 = 17.39 pt each side; screen corners 62, outer 78.2 */
.phone .scr { position: absolute; left: 16.52px; top: 16.52px; width: 430px; height: 932px; border-radius: 62px; overflow: hidden; background: #fff; isolation: isolate; }
.phone .scene > .bg { position: absolute; left: 0; top: 0; width: 430px; height: 932px; display: block; }
/* the reference's Dynamic Island: 118.5 × 33.6 pt, 13.9 pt below the top of the screen (the recording pill is painted out of the screenshots) */
.phone .island { position: absolute; z-index: 30; left: 155.75px; top: 13.9px; width: 118.5px; height: 33.6px; border-radius: 16.8px; background: #000; }
.phone .scene { position: absolute; inset: 0; }
.phone .row { position: absolute; left: 0; width: 430px; overflow: hidden; background: #fff; touch-action: pan-y; cursor: grab; }
.phone .row:active { cursor: grabbing; }
.phone .row img { position: absolute; left: 0; top: 0; display: block; will-change: transform; pointer-events: none; user-select: none; }
/* Enter: the product page and the Read more swipesheet built from the site's own code, not from stills. Sources: espeon PR #588
   (AiReviewSummaryCard, merge c33ed4b), espeon ReviewsSection / PinnedReviews / ReviewCard / Swipesheet, eevee 7.2.5 (Button, Link,
   Avatar, Swipesheet tokens), onix icons, next-deimos (productWrapper, accordion "Highlights", section navigator, sticky book bar,
   AiSummaryReadMoreContent). Laid out at the phone's real 430 px viewport. The site's halyard-text 300 is the Book cut. */
@font-face { font-family: 'halyard-text'; font-weight: 300; src: url(assets/fonts/HalyardText-Book.woff2) format('woff2'); }
@font-face { font-family: 'halyard-text'; font-weight: 500; src: url(assets/fonts/HalyardText-Medium.woff2) format('woff2'); }
@font-face { font-family: 'halyard-text'; font-weight: 600; src: url(assets/fonts/HalyardText-SemiBold.woff2) format('woff2'); }
.phone .e-vp { position: absolute; left: 0; top: 0; width: 430px; height: 932px; background: #fff; color: #444; font-family: halyard-text, -apple-system, sans-serif; line-height: 0.9375; will-change: transform; }
.phone .e-vp *, .phone .e-sheet * { box-sizing: border-box; margin: 0; }
.phone :where(.e-vp, .e-sheet) :where(button) { font: inherit; color: inherit; background: none; border: 0; padding: 0; cursor: pointer; }
.phone .e-flow { position: absolute; left: 0; right: 0; padding: 0 16px; }
.phone .e-rate { display: flex; align-items: center; gap: 4px; margin-bottom: 12px; color: #e5006e; }
.phone .e-rate h2 { display: inline; font-size: 18px; line-height: 24px; font-weight: 600; }
.phone .e-rate h2 span { font-weight: 300; padding-left: 6px; }
.phone .e-car { display: flex; gap: 16px; width: calc(100% + 48px); margin-left: -24px; padding-right: 24px; overflow: hidden; }
.phone .e-car > :first-child { margin-left: 24px; }
.phone .e-ai { position: relative; display: flex; flex-direction: column; flex: 0 1 auto; padding: 12px 12px 0; border-radius: 12px; border: 1px solid transparent;
  background: linear-gradient(#fff, #fff) padding-box, linear-gradient(135deg, #FFB8DA 0%, #FCECF5 100%) border-box; box-shadow: 0 2px 6px -2px #F0F0F0;
  min-height: 184px; max-height: 212px; min-width: 366px; margin: 1px 0 6px; overflow: hidden; }
.phone .e-ai .wash { position: absolute; inset: 0; border-radius: inherit; pointer-events: none; background-image: linear-gradient(125deg, rgba(229,0,110,.06) 1.82%, rgba(229,0,110,0) 43%); }
.phone .e-ai .inset { position: absolute; inset: -0.5px; border-radius: inherit; pointer-events: none; box-shadow: inset 0 -4px 0 0 #FFE1EE; }
.phone .e-ai .shader { position: absolute; top: 0; right: 0; width: 97px; height: 60px; pointer-events: none; border-top-right-radius: 12px; overflow: hidden;
  -webkit-mask-image: radial-gradient(130% 150% at 100% 0%, #000 20%, transparent 78%); mask-image: radial-gradient(130% 150% at 100% 0%, #000 20%, transparent 78%); }
.phone .e-ai .shader svg { position: absolute; top: 0; right: 0; animation: eDrift 10s linear infinite; }
.phone .e-ai .shader circle { animation: eTwinkle 2.5s ease-in-out infinite; }
@keyframes eDrift { to { transform: translateY(-60px); } }
@keyframes eTwinkle { 50% { fill-opacity: 0; } }
.phone .e-ai .content { position: relative; display: flex; flex-direction: column; gap: 8px; width: 100%; flex: 1; min-width: 0; }
.phone .e-ai h3 { font-size: 15px; line-height: 20px; font-weight: 500; color: #222; }
.phone .e-boost { display: flex; align-items: center; gap: 4px; opacity: .75; padding-bottom: 4px; }
.phone .e-boost svg { width: 12px; height: 12px; flex-shrink: 0; }
.phone .e-boost span { font-size: 12px; line-height: 16px; font-weight: 300; white-space: nowrap; color: #e5006e;
  background: linear-gradient(91.63deg, #E5006E 7.09%, #660031 15.16%, #E5006E 41.92%); -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; }
.phone .e-ai .stack { position: relative; display: flex; flex: 1 0 0; min-height: 0; }
.phone .e-ai .layer { position: absolute; inset: 0; display: flex; flex-direction: column; }
.phone .e-ai .clamp { height: 83px; overflow: hidden; }
.phone .e-p { font-size: 14px; line-height: 20px; font-weight: 300; color: #444; word-break: break-word; }
.phone .e-ai .e-p, .phone .e-rc .e-p { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 4; overflow: hidden; }
.phone .e-link { display: flex; align-items: flex-start; gap: 4px; width: fit-content; font-size: 14px; line-height: 16px; font-weight: 500; color: #222; }
.phone .e-ai .e-link { margin-top: auto; margin-bottom: 14px; }
.phone .e-link i { display: flex; align-items: flex-end; justify-content: center; width: 12px; height: 12px; margin-top: 3px; }
.phone .e-link i span { display: inline-flex; margin-top: 2px; }
.phone .e-rc { position: relative; display: flex; flex-direction: column; padding-top: 12px; border-radius: 12px; background: #fff; min-width: 366px; max-height: 212px; margin: 1px 0 6px; overflow: hidden;
  box-shadow: 0 -4px 0 0 #E2E2E280 inset, 0 2px 6px -2px #E2E2E2, 0 0 0 1px #E2E2E2; }
.phone .e-rc .hd { display: flex; flex-direction: column; padding: 0 12px; }
.phone .e-rc .who { display: flex; align-items: center; }
.phone .e-rc .av { display: flex; align-items: center; justify-content: center; width: 38px; height: 38px; margin-right: 8px; border-radius: 50%; color: #fff; font-size: 21px; font-weight: 600; }
.phone .e-rc .av b { font-weight: 600; margin-bottom: 2px; }
.phone .e-rc .stars { display: flex; align-items: center; gap: 4px; margin-top: 8px; }
.phone .e-rc .stars > span { display: flex; gap: 2px; }
.phone .e-rc .stars em { font-style: normal; font-size: 15px; line-height: 20px; font-weight: 500; color: #e5006e; }
.phone .e-rc .body { flex: 1; padding: 0 12px; margin-top: 4px; }
.phone .e-rc .e-link { margin: 4px 12px 12px; }
.phone .e-all { display: flex; justify-content: center; width: 100%; margin-top: 12px; padding: 12px 16px; border: 1px solid #f8f8f8; border-radius: 12px; background: #f8f8f8; color: #444; }
.phone .e-all span, .phone .e-cta span { font-size: 16px; line-height: 20px; font-weight: 500; margin-bottom: 2px; }
.phone .e-acc { margin-top: 24px; border-bottom: 1px solid #e2e2e2; padding-bottom: 28px; }
.phone .e-acc h2 { display: flex; align-items: center; justify-content: space-between; padding: 24px 0; color: #444; font-size: 21px; line-height: 28px; font-weight: 600; }
.phone .e-acc h2 svg { transform: rotate(180deg); }
.phone .e-nav { position: absolute; z-index: 2; right: 16px; bottom: 80px; display: inline-flex; width: 41px; height: 41px; border-radius: 8px; background: #222; box-shadow: 0 2px 12px 0 rgba(0,0,0,.35); }
.phone .e-nav span { position: absolute; left: 26%; height: 1.5px; width: 48%; background: #fff; border-radius: 1px; }
.phone .e-nav span:nth-child(1) { top: calc(50% - 7px); } .phone .e-nav span:nth-child(2) { top: calc(50% - 0.75px); } .phone .e-nav span:nth-child(3) { top: calc(50% + 5.5px); }
.phone .e-bar { position: absolute; z-index: 3; left: 0; right: 0; bottom: 0; display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; background: #fff; box-shadow: 0 -2px 12px rgba(84,84,84,.1); }
.phone .e-bar::after { content: ''; position: absolute; top: 100%; left: 0; right: 0; height: 100px; background-color: inherit; }   /* the site's own white under the bar: it fills the page lift */
.phone .e-bar small { display: block; font-size: 12px; line-height: 16px; font-weight: 300; color: #888; }
.phone .e-bar strong { display: block; font-size: 18px; line-height: 24px; font-weight: 600; color: #444; }
.phone .e-cta { flex-grow: 1; max-width: 182px; display: flex; justify-content: center; padding: 12px 16px; border-radius: 12px; background: #8000ff !important; border: 1px solid #7300e5 !important; color: #fff !important; }
.phone .dim { position: absolute; inset: 0; z-index: 10; background: #000; opacity: 0; pointer-events: none; }
/* espeon Swipesheet (contained, default header): 16 px top corners, 20 px top padding, 52 × 6 handle, sticky 53 px header with its divider */
.phone .e-sheet { position: absolute; z-index: 11; left: 0; right: 0; display: flex; flex-direction: column; background: #fff; border-radius: 16px 16px 0 0; padding-top: 20px;
  font-family: halyard-text, -apple-system, sans-serif; line-height: 0.9375; color: #444; will-change: transform; }
.phone .e-sheet .handle { position: absolute; top: 6px; left: 50%; transform: translateX(-50%); width: 52px; height: 6px; border-radius: 6px; background: #f0f0f0; }
.phone .e-sheet header { display: flex; justify-content: space-between; align-items: center; padding: 0 16px 16px; border-bottom: 1px solid #e2e2e2; }
.phone .e-sheet h6 { flex: 1; min-width: 0; font-size: 16px; line-height: 20px; font-weight: 500; color: #444; }
.phone .e-sheet .x { display: flex; align-items: center; justify-content: center; width: 36px; height: 36px; border-radius: 8px; color: #444; }
.phone .e-sheet .x span { display: flex; width: 12px; height: 12px; margin-bottom: 2px; }
.phone .e-sheet .bd { display: flex; flex-direction: column; gap: 8px; padding: 16px 16px 24px; }
.phone .e-sheet .e-p { white-space: pre-wrap; }
.phone .ent-home { position: absolute; z-index: 12; left: 195.9px; top: 913.4px; width: 39.18px; height: 7.84px; border-radius: 4px; background: #717171; }
.phone .hit { position: absolute; z-index: 5; left: 16px; width: 398px; height: 50px; border: 0; background: none; cursor: pointer; }
/* Exit: the screen half of a MacBook in the phone's style: the same thin grey edge, dark ring and even black bezel (9.83 px)
   round the 1285 × 848 screen. No browser bar, no keyboard. */
/* framed like the reference: equal gap above and to the left, the lid runs off the right and bottom edges */
.browser { position: absolute; left: 0; top: 0; width: 1316px; height: 756px; transform-origin: 0 0; }
.browser .notch { display: none; position: absolute; z-index: 2; left: 50%; top: 7px; width: 168px; margin-left: -84px; height: 32px; border-radius: 0 0 12px 12px; background: #000; }
.browser .notch::after { content: ''; position: absolute; left: 50%; top: 11px; width: 8px; height: 8px; margin-left: -4px; border-radius: 50%; background: #1d1f26; box-shadow: inset 0 0 0 2px #0b0c10; }
.browser .lid { position: absolute; left: 0; top: 0; box-sizing: border-box; width: 1316px; height: 756px; border-radius: 47px; background: linear-gradient(180deg, #000, #303030); }
/* the screen's backing is the bezel's black and the page overlaps it by 1 px, so no light seam shows at the edge when scaled */
.browser .vp { position: absolute; left: 15.3px; top: 15.3px; width: 1285px; height: 725px; border-radius: 33px; overflow: hidden; background: #000; isolation: isolate; }
/* the page sits below the notch (macOS full screen keeps the menu bar strip black) and is a 1440 px wide laptop browser scaled into the 1285 px screen:
   a 1200 px column centred with 120 px either side, the logo set in with it, not in the corner */
.browser .site { position: absolute; left: 0; top: 32px; width: 1440px; height: 914px; overflow: hidden; background: #fff; transform-origin: 0 0; transform: scale(.89236); color: #222;
  font: 300 16px/1.4 'Halyard Text', 'Helvetica Neue', Arial, sans-serif; }
.site * { box-sizing: border-box; margin: 0; }
.site .logo { position: absolute; left: 114px; top: 15px; height: 42px; width: auto; }
.site .search { position: absolute; left: 400px; top: 14px; width: 360px; height: 44px; padding: 0 16px 0 22px; display: flex; align-items: center; justify-content: space-between; border: 1px solid #dcdcdc; border-radius: 10px; background: #f7f7f7; color: #6b6b6b; font-size: 15px; }
.site .acct { position: absolute; right: 120px; top: 0; height: 72px; display: flex; align-items: center; gap: 22px; font-size: 15px; font-weight: 400; }
.site .acct span { display: flex; align-items: center; gap: 7px; }
.site .acct i { width: 1px; height: 16px; background: #c4c4c4; }
.site .btn { height: 42px; padding: 0 18px; display: flex; align-items: center; border: 1px solid #dcdcdc; border-radius: 9px; background: #fff; font-weight: 500; }
.site .btn.dk { border-color: #222; background: #222; color: #fff; }
.site .nav { position: absolute; left: 120px; right: 120px; top: 72px; height: 44px; display: flex; align-items: center; gap: 36px; color: #555; font-size: 15px; }
.site .nav span:last-child { margin-left: auto; display: flex; align-items: center; gap: 7px; }
.site .nav span:first-child { display: flex; align-items: center; gap: 9px; }
.site .hero { position: absolute; left: 0; right: 0; top: 116px; height: 324px; background: linear-gradient(100deg, #fcefe9 0%, #fdf5f1 42%, #e9f2fb 100%); }
.site h1 { position: absolute; left: 120px; top: 166px; font: 500 46px/54px 'Halyard Display', 'Halyard Text', Arial, sans-serif; letter-spacing: -.4px; }
.site .sub { position: absolute; left: 120px; top: 236px; width: 660px; font-size: 18px; color: #444; }
.site .tr { position: absolute; top: 296px; height: 72px; padding: 0 22px; display: flex; align-items: center; gap: 16px; border: 1px solid #eee; border-radius: 16px; background: #fff; box-shadow: 0 1px 4px rgba(0,0,0,.06); font: 400 17px/24px 'Halyard Text', Arial, sans-serif; color: #222; text-align: left; }
.site .tr img { height: 30px; width: auto; padding-right: 16px; border-right: 1px solid #e4e4e4; box-sizing: content-box; }
.site .tr.go { cursor: pointer; will-change: transform; }
.site .tr .chev { margin-left: auto; }
.site .himg { position: absolute; left: 852px; top: 148px; width: 468px; height: 239px; border-radius: 18px; object-fit: cover; }
.site .chips { position: absolute; left: 120px; top: 468px; width: 1200px; height: 44px; display: flex; gap: 12px; overflow: hidden; }
.site .chip { flex: none; height: 42px; padding: 0 18px; display: flex; align-items: center; gap: 9px; border: 1px solid #dcdcdc; border-radius: 21px; background: #fff; font-size: 16px; font-weight: 500; }
.site .cards { position: absolute; left: 120px; top: 540px; width: 1200px; display: flex; gap: 20px; }
.site .card { width: 285px; }
.site .card img { display: block; width: 285px; height: 178px; border-radius: 14px; object-fit: cover; }
.site .card .rt { margin-top: 12px; font-size: 14px; color: #555; }
.site .card .rt b { color: #c8185a; font-weight: 500; }
.site .card h4 { margin-top: 4px; font: 500 19px/25px 'Halyard Text', Arial, sans-serif; }
.site .card .ln { margin-top: 6px; display: flex; align-items: center; gap: 8px; font-size: 15px; color: #444; }
.site .card .pr { margin-top: 14px; font-size: 14px; color: #666; }
.site .card .pr b { display: block; font: 500 24px/30px 'Halyard Text', Arial, sans-serif; color: #222; }
.site .ov { position: absolute; inset: 0; z-index: 5; background: rgba(0,0,0,.8); opacity: 0; pointer-events: none; }
.site .md { position: absolute; z-index: 6; left: 366px; top: 240px; width: 707px; height: 435px; border-radius: 22px; overflow: hidden; background: #fdfdfd; opacity: 0; visibility: hidden; transform-origin: 50% 50%; will-change: transform, opacity; }
.site .mh { height: 72px; padding: 0 28px 0 28px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #e6e6e6; }
.site .mh h2 { font: 500 24px/30px 'Halyard Text', Arial, sans-serif; letter-spacing: -.1px; }
.site .x { position: relative; flex: none; width: 44px; height: 44px; margin-right: -14px; display: grid; place-items: center; border: 0; border-radius: 50%; background: none; cursor: pointer; padding: 0; }
.site .x .xb { position: absolute; inset: 0; border-radius: 50%; background: rgba(0,0,0,.09); opacity: 0; transform: scale(.6); }
.site .x svg { position: relative; display: block; }
.site .grid { position: absolute; left: 28px; right: 28px; top: 96px; display: grid; grid-template-columns: 1fr 1fr; column-gap: 40px; }
.site .cell { height: 169px; }
.site .cell .ic { height: 68px; display: flex; align-items: flex-start; }
.site .cell .ic img { display: block; width: auto; }
.site .cell h3 { font: 500 22px/30px 'Halyard Text', Arial, sans-serif; }
.site .cell p { margin-top: 2px; font-size: 16px; line-height: 22px; color: #555; }
/* touch circle: dark fill + thin light ring, so it reads on light screens and on the 80% black backdrop; size, ring and opacity set per frame */
.scene .tc { position: absolute; z-index: 25; left: 0; top: 0; box-sizing: border-box; border-radius: 50%; background: #000; border: 0 solid #fff; opacity: 0; pointer-events: none; }
`;
  const style = document.createElement('style'); style.textContent = css; document.head.appendChild(style);
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  // cubic-bezier(x1, y1, x2, y2) as a function of progress 0..1 (Newton steps, then bisection)
  const cubic = (x1, y1, x2, y2) => {
    const B = (t, p1, p2) => 3 * (1 - t) * (1 - t) * t * p1 + 3 * (1 - t) * t * t * p2 + t * t * t;
    const dB = (t, p1, p2) => 3 * (1 - t) * (1 - t) * p1 + 6 * (1 - t) * t * (p2 - p1) + 3 * t * t * (1 - p2);
    return (x) => {
      if (x <= 0 || x >= 1) return clamp(x);
      let t = x;
      for (let i = 0; i < 6; i++) { const d = dB(t, x1, x2); if (Math.abs(d) < 1e-6) break; t = clamp(t - (B(t, x1, x2) - x) / d); }
      if (Math.abs(B(t, x1, x2) - x) > 1e-4) { let lo = 0, hi = 1; for (let i = 0; i < 30; i++) { t = (lo + hi) / 2; B(t, x1, x2) < x ? (lo = t) : (hi = t); } }
      return B(t, y1, y2);
    };
  };
  const A = 'assets/easing/';

  // Touch circle: a light dot that plays the gesture each auto demo stands for. touchDot(scene, box, w, api) returns
  // dot(x, y, alpha, scale) in the box's own units (pt / px); its size stays api.touch().size px on screen at any device scale.
  const TOUCH_OFF = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  function touchDot(scene, box, w, api) {
    const d = document.createElement('div'); d.className = 'tc'; scene.appendChild(d);
    return (x, y, a, s = 1) => {
      const t = api.touch?.();
      if (TOUCH_OFF || !t || a <= 0) { d.style.opacity = 0; return; }
      const k = box.getBoundingClientRect().width / w || 1;   // screen px per unit, read live so create()'s framing can change freely
      Object.assign(d.style, { left: x + 'px', top: y + 'px', width: t.size / k + 'px', height: t.size / k + 'px',
        background: t.color || '#000', borderWidth: (t.stroke ?? 1.5) / k + 'px', borderColor: t.strokeColor || '#fff',
        opacity: (a * t.opacity) / 100, transform: `translate(-50%, -50%) scale(${s})` });
    };
  }
  // a tap that releases at `at` ms: fades in 300 ms before, presses (to 0.85) 120 ms before, lets go at `at`, gone 150 ms later
  const tapAt = (t, at) => ({ a: smooth((t - at + 300) / 120) * (1 - smooth((t - at) / 150)), s: 1 - 0.15 * smooth((t - at + 120) / 80) + 0.15 * smooth((t - at) / 150) });

  // ---------------- Standard: home screen rows, scrolled by finger (recording 17-55-20) ----------------
  // Both rows are plain horizontal React Native FlatLists (DestinationCarousel, CollectionsCarousel): no snapping, no
  // decelerationRate prop, so iOS UIScrollView defaults. Measured from the recording at 60 fps:
  //   momentum: speed × 0.998 every ms (measured 0.99785; RN 'normal' = 0.998)
  //   edge: a critically damped spring back to the edge, ω = 10.8 rad/s (fit to 0.17 pt)
  //   drag past an edge: iOS rubber band, offset = (1 − 1 / (x · 0.55 / 430 + 1)) · 430
  //   flick speeds in the recording: cards ≈ 0.9 pt/ms, cities ≈ 1.9–2.2 pt/ms
  // Strips are stitched from the recording's own frames; offsets are in pt, 0 = as on the home screen.
  const DECEL = 0.998, LN = Math.log(DECEL), OMEGA = 10.8 / 1000, BAND = 0.55, VIEW = 430;
  const ROWS = {
    cities: { top: 305, h: 120, img: 'home-cities.jpg', w: 2694 / 3, x0: 25, max: 1158 / 3 },
    cards: { top: 590, h: 268, img: 'home-cards.jpg', w: 4692 / 3, x0: 0, max: 3402 / 3 },
  };
  // the auto demo: the cities row (the only row in frame) glides between resting offsets (pt) on the card's curve and duration,
  // so the handles and the duration wheel change it. A curve that overshoots stretches past the ends with the iOS rubber band.
  const STOPS = [180, 360, 170, 0];

  function standard(scr, api) {
    const el = document.createElement('div'); el.className = 'scene';
    el.innerHTML = `<img class="bg" src="${A}home.jpg" alt="">` + Object.entries(ROWS).map(([k, r]) =>
      `<div class="row" data-row="${k}" style="top:${r.top}px;height:${r.h}px"><img src="${A}${r.img}" alt="" style="width:${r.w}px;height:${r.h}px"></div>`).join('');
    scr.appendChild(el);
    const R = {};
    const draw = (r) => (r.img.style.transform = `translateX(${-(r.x0 + r.x)}px)`);
    el.querySelectorAll('.row').forEach((row) => {
      const k = row.dataset.row;
      R[k] = { ...ROWS[k], img: row.firstElementChild, x: 0, v: 0, mode: 'rest' }; // mode: rest | drag | coast | spring
      draw(R[k]);
    });
    const band = (o) => (1 - 1 / ((o * BAND) / VIEW + 1)) * VIEW;      // how far content moves when pulled o past an edge
    const unband = (b) => (b >= VIEW ? 1e6 : (VIEW * (1 / (1 - b / VIEW) - 1)) / BAND);
    const outside = (r) => r.x < 0 || r.x > r.max;

    const release = (r, v) => { r.v = v; r.mode = outside(r) ? 'spring' : Math.abs(v) > 0.002 ? 'coast' : 'rest'; };
    function step(r, dt) {                                  // exact per-frame solutions, so the frame rate doesn't matter
      if (r.mode === 'coast') {
        const k = Math.pow(DECEL, dt), nx = r.x + (r.v * (k - 1)) / LN;
        if (nx < 0 || nx > r.max) {                         // crosses an edge: coast to it, then the bounce spring takes over
          const e = nx < 0 ? 0 : r.max, d = Math.abs(e - r.x), t = Math.log(1 - (d * -LN) / Math.abs(r.v)) / LN;
          const tt = Number.isFinite(t) ? clamp(t, 0, dt) : dt;
          r.v *= Math.pow(DECEL, tt); r.x = e; r.mode = 'spring'; step(r, dt - tt); return;
        }
        r.x = nx; r.v *= k;
        if (Math.abs(r.v) < 0.002) { r.v = 0; r.mode = 'rest'; }
      } else if (r.mode === 'spring') {                     // critically damped: x = e + (o0 + (v0 + ω·o0)·t)·e^(−ωt)
        const e = r.x < r.max / 2 ? 0 : r.max, o0 = r.x - e, c = r.v + OMEGA * o0, ex = Math.exp(-OMEGA * dt);
        r.x = e + (o0 + c * dt) * ex; r.v = (c - OMEGA * (o0 + c * dt)) * ex;
        if (Math.abs(r.x - e) < 0.05 && Math.abs(r.v) < 0.001) { r.x = e; r.v = 0; r.mode = 'rest'; }
      }
    }

    // your own finger: 1:1 while dragging (rubber band past the ends), then iOS momentum from your release speed
    let user = null, auto = null, restAt = 0, n = 0, last = null;
    el.querySelectorAll('.row').forEach((row) => {
      const r = R[row.dataset.row];
      row.addEventListener('pointerdown', (e) => {
        e.preventDefault(); row.setPointerCapture(e.pointerId);
        if (auto?.r === r) auto = null;
        r.mode = 'drag'; r.v = 0;
        const raw = r.x < 0 ? -unband(-r.x) : r.x > r.max ? r.max + unband(r.x - r.max) : r.x; // undo the band so the grab doesn't jump
        user = { r, px: e.clientX, raw, s: [[performance.now(), r.x]] };
      });
      row.addEventListener('pointermove', (e) => {
        if (!user || user.r !== r) return;
        const raw = user.raw - (e.clientX - user.px) / api.scale();
        r.x = raw < 0 ? -band(-raw) : raw > r.max ? r.max + band(raw - r.max) : raw; draw(r);
        const now = performance.now(); user.s.push([now, r.x]); while (user.s.length > 2 && now - user.s[0][0] > 80) user.s.shift();
      });
      const up = () => {
        if (!user || user.r !== r) return;
        const s = user.s, a = s[0], b = s[s.length - 1], dt = b[0] - a[0];
        const v = dt > 0 && performance.now() - b[0] < 60 ? (b[1] - a[1]) / dt : 0; // a finger that paused lifts with no speed
        user = null; release(r, v);
      };
      row.addEventListener('pointerup', up); row.addEventListener('pointercancel', up);
    });

    const moving = () => Object.values(R).some((r) => r.mode !== 'rest');
    // the demo finger: presses PRESS ms before the glide, moves with the content, lifts over LIFT ms after it
    const PRESS = 200, LIFT = 150, dot = touchDot(el, scr, 430, api);
    let fing = null;   // the auto take the finger is playing
    return {
      el, extra: PRESS + LIFT, view: [-17.39, 432],   // phone top to just above the location banner
      busy: (now) => !!user || !!auto || moving() || now < restAt + 900,
      play(take) {
        const r = R.cities;
        if (r.mode === 'rest') fing = auto = { r, from: r.x, to: STOPS[n++ % STOPS.length], take };
      },
      frame(now) {
        const dt = last === null ? 16.7 : clamp(now - last, 0, 50); last = now;
        if (auto && !user) {
          const a = auto, u = clamp((now - a.take.t0 - PRESS) / a.take.dur), raw = a.from + (a.to - a.from) * a.take.ease(u);
          a.r.mode = 'drag'; a.r.x = raw < 0 ? -band(-raw) : raw > a.r.max ? a.r.max + band(raw - a.r.max) : raw; draw(a.r);
          if (u >= 1) { a.r.x = a.to; a.r.mode = 'rest'; draw(a.r); auto = null; restAt = now; }
        }
        // the content scrolls by −x, so the finger does too, centred on the screen so the whole drag stays in view
        if (fing && (user || (fing !== auto && now - fing.take.t0 < PRESS + fing.take.dur))) fing = null;   // your own drag took over
        if (fing) {
          const f = fing, t = now - f.take.t0, d = f.to - f.from, raw = f.from + d * f.take.ease(clamp((t - PRESS) / f.take.dur));
          const lift = smooth((t - PRESS - f.take.dur) / LIFT);
          dot(215 + d / 2 - (raw - f.from), ROWS.cities.top + ROWS.cities.h / 2, smooth(t / 120) * (1 - lift), 1 - 0.15 * smooth((t - 80) / 120) + 0.15 * lift);
          if (lift >= 1) fing = null;
        } else dot(0, 0, 0);
        const was = moving();
        Object.values(R).forEach((r) => { if (r.mode === 'coast' || r.mode === 'spring') { step(r, dt); draw(r); } });
        if (was && !moving()) restAt = now;
      },
    };
  }

  // ---------------- Enter: Read more on an experience page opens the "Highlights from guests" swipesheet ----------------
  // Built from the site's code (sources in the CSS note above), at the phone's 430 px viewport. The page and the sheet are separate
  // parts with their own controls (card settings "Enter scene", api.ent()): the page (viewport, sticky book bar and all) lifts off the
  // screen's bottom edge and the book bar's own 100 px of white fills the gap; the sheet always starts fully below the screen edge and
  // its white always runs down to it, however high its content sits. On the site the sheet slides up from translateY(100%) in 300 ms
  // on functional.enter (0, 0, .3, 1) with the backdrop (60% black) fading in on the same timing: the card's Enter curve and duration.
  const SUMMARY = 'Travellers consistently praised the salt sculptures, chapels, and cathedral as awe-inspiring. Guests found guides engaging and often funny. Several visitors suggest wearing comfortable shoes for the stairs; an elevator brings you back up.';
  const SPARK = (id) => `<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0.5" x2="1" y2="0.5" gradientUnits="objectBoundingBox"><stop offset="0.0709" stop-color="#E5006E"/><stop offset="0.1516" stop-color="#660031"/><stop offset="0.4192" stop-color="#E5006E"/></linearGradient></defs>
    <path fill="url(#${id})" d="M12.5 1.04166C12.7923 1.04166 13.0455 1.24421 13.1098 1.52931L13.5587 3.5223C13.8864 4.97731 15.0227 6.11357 16.4777 6.44133L18.4707 6.89027C18.7559 6.9545 18.9584 7.20774 18.9584 7.5C18.9584 7.79226 18.7559 8.0455 18.4707 8.10972L16.4777 8.55866C15.0227 8.88641 13.8864 10.0227 13.5587 11.4777L13.1098 13.4707C13.0455 13.7558 12.7923 13.9583 12.5 13.9583C12.2078 13.9583 11.9545 13.7558 11.8903 13.4707L11.4414 11.4777C11.1136 10.0227 9.97735 8.88641 8.52235 8.55866L6.52934 8.10972C6.24423 8.0455 6.04169 7.79226 6.04169 7.5C6.04169 7.20774 6.24423 6.9545 6.52934 6.89027L8.52235 6.44133C9.97735 6.11357 11.1136 4.97731 11.4414 3.5223L11.8903 1.52931C11.9545 1.24421 12.2078 1.04166 12.5 1.04166Z"/>
    <path fill="url(#${id})" d="M5.83335 9.375C6.12561 9.375 6.37885 9.5775 6.44308 9.86267L6.76375 11.2862C6.98271 12.2582 7.74179 13.0173 8.71377 13.2362L10.1374 13.5569C10.4225 13.6212 10.625 13.8744 10.625 14.1667C10.625 14.4589 10.4225 14.7122 10.1374 14.7764L8.71377 15.0971C7.74179 15.316 6.98271 16.0751 6.76375 17.0471L6.44308 18.4707C6.37885 18.7558 6.12561 18.9583 5.83335 18.9583C5.5411 18.9583 5.28785 18.7558 5.22363 18.4707L4.90296 17.0471C4.684 16.0751 3.92492 15.316 2.9529 15.0971L1.52934 14.7764C1.24423 14.7122 1.04169 14.4589 1.04169 14.1667C1.04169 13.8744 1.24423 13.6212 1.52934 13.5569L2.9529 13.2362C3.92492 13.0173 4.684 12.2582 4.90296 11.2862L5.22363 9.86267C5.28785 9.5775 5.5411 9.375 5.83335 9.375Z"/></svg>`;
  const STAR = (c) => `<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path fill="${c}" d="M7.12745 1.54814C7.48501 0.817286 8.51487 0.817286 8.87243 1.54814L10.3539 4.57625C10.4957 4.86607 10.769 5.06702 11.0851 5.11395L14.1666 5.82024C14.9639 5.9386 15.2821 6.92995 14.7059 7.5L12.54 9.6459C12.3114 9.87195 12.2071 10.1971 12.2607 10.5159L13.0225 13.8471C13.1577 14.6511 12.3245 15.2638 11.6108 14.8852L8.45185 13.3168C8.16883 13.1667 7.83105 13.1667 7.54803 13.3168L4.25333 14.8852C3.53963 15.2638 2.70646 14.6511 2.84161 13.8471L3.73923 10.5159C3.79282 10.1971 3.68844 9.87195 3.45993 9.6459L1.29415 7.5C0.717904 6.92995 1.03615 5.93859 1.83338 5.82024L4.91477 5.11395C5.23091 5.06702 5.50418 4.86607 5.64597 4.57624L7.12745 1.54814Z"/></svg>`;
  const CHEV = (w = 12, h = 12) => `<svg width="${w}" height="${h}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6L7.11612 10.1161C7.53278 10.5328 7.74112 10.7411 8 10.7411C8.25888 10.7411 8.46722 10.5328 8.88388 10.1161L13 6"/></svg>`;
  // espeon AiReviewSummaryCard constants: a 6 px lattice, ~50% of cells lit by hash, r 1.5, opacity .5, twinkle 2.5 s; the tile is drawn twice so the drift wraps
  const DOTS = (() => {
    const hash = (x, y) => Math.abs(Math.sin(x * 127.1 + y * 311.7) * 43758.5453) % 1, out = [];
    for (let gy = 0; gy < 10; gy++) for (let gx = 0; gx < Math.ceil(152 / 6) + 1; gx++) if (hash(gx, gy) < 0.5) {
      const d = (hash(gx + 999, gy + 999) * 2.5).toFixed(3), cx = gx * 6 + 3, cy = gy * 6 + 3;
      out.push(`<circle cx="${cx}" cy="${cy}" r="1.5" fill="#ff007a" fill-opacity=".5" style="animation-delay:${d}s"/><circle cx="${cx}" cy="${cy + 60}" r="1.5" fill="#ff007a" fill-opacity=".5" style="animation-delay:${d}s"/>`);
    }
    return `<svg width="152" height="120" viewBox="0 0 152 120" aria-hidden="true">${out.join('')}</svg>`;
  })();
  function enter(scr, api) {
    const el = document.createElement('div'); el.className = 'scene';
    // the page's scroll position: the Show all button ends 168 px above the viewport bottom, as in the recording (378 of its 2.25 px)
    el.innerHTML = `<div class="e-vp">
      <div class="e-flow" style="bottom:39px">
        <div class="e-rate">${STAR('#e5006e').replace('width="16" height="16"', 'width="15" height="15"')}<h2>4.5/5<span>(6,596)</span></h2></div>
        <div class="e-car">
          <div class="e-ai"><div class="wash"></div><div class="inset"></div><div class="shader">${DOTS}</div>
            <div class="content"><div><h3>Highlights from guests</h3></div><div class="e-boost">${SPARK('e-spark-card')}<span>Summarised from last 12 months</span></div>
              <div class="stack"><div class="layer"><div class="clamp"><p class="e-p">${SUMMARY}</p></div>
                <button type="button" class="e-link e-more">Read more<i><span>${CHEV()}</span></i></button></div></div></div></div>
          <div class="e-rc"><div class="hd"><div class="who"><span class="av" style="background:#2744B7"><b>K</b></span></div>
            <div class="stars"><span>${STAR('#e5006e').repeat(5)}</span><em>5/5</em></div></div>
            <div class="body"><p class="e-p">After the long walk down, the guide kept us laughing all the way through the chambers.</p></div>
            <span class="e-link">Read more<i>${CHEV()}</i></span></div>
        </div>
        <button type="button" class="e-all"><span>Show all 6.5K reviews</span></button>
        <div class="e-acc"><h2>Highlights${CHEV(18, 16)}</h2></div>
      </div>
      <div class="e-nav" aria-hidden="true"><span></span><span></span><span></span></div>
      <div class="e-bar"><div><small>from</small><strong>&pound;28.65</strong></div><span class="e-cta"><span>Check availability</span></span></div>
    </div>
    <div class="dim"></div>
    <div class="e-sheet" role="dialog" aria-label="Highlights from guests"><i class="handle"></i>
      <header><h6>Highlights from guests</h6><span class="x"><span><svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12.667 3.33326L3.33362 12.6666M3.33362 3.33326L12.667 12.6666"/></svg></span></span></header>
      <div class="bd"><div class="e-boost">${SPARK('e-spark-sheet')}<span>Summarised from last 12 months</span></div><p class="e-p">${SUMMARY}</p></div>
    </div><i class="ent-home"></i>`;
    scr.appendChild(el);
    const vp = el.querySelector('.e-vp'), sheet = el.querySelector('.e-sheet'), dim = el.querySelector('.dim'), more = el.querySelector('.e-more');
    more.addEventListener('click', () => api.replay());
    const DEF = { pageLift: 24, sheetLift: 24, dim: 60, lead: 700, wait: 0, clear: 150 };
    const cfg = () => ({ ...DEF, ...(api.ent?.() || {}) });
    const SKIRT = 200;   // white below the sheet's visible part, so a curve that overshoots never lifts it off the screen edge
    let shown = 0, H = 0;
    const dot = touchDot(el, scr, 430, api);
    const layout = (c) => {   // the two parts, placed from the settings (read every frame, so the sliders show live)
      vp.style.transform = `translateY(${-c.pageLift}px)`;
      sheet.style.bottom = -SKIRT + 'px'; sheet.style.paddingBottom = c.sheetLift + SKIRT + 'px';
      if (sheet.offsetHeight) H = sheet.offsetHeight - SKIRT;   // what shows above the screen edge at rest: the travel, so p = 0 is fully under the edge (0 while the scene is hidden)
    };
    const place = (c, p, fade = 1) => { sheet.style.transform = H > 0 ? `translateY(${H * (1 - p)}px)` : 'translateY(100%)'; sheet.style.opacity = fade; dim.style.opacity = (c.dim / 100) * clamp(p) * fade; };
    layout(DEF); place(DEF, 0);
    return {
      el, busy: () => false, view: [570, 949.39],
      get extra() { const c = cfg(); return c.lead + c.wait; },
      reset() { const c = cfg(); layout(c); place(c, 0); },   // cut to from another scene: the page as it was before the tap
      play() { shown = parseFloat(dim.style.opacity) > 0.01 ? 1 : 0; },
      frame(now, take) {
        const c = cfg(), t = now - take.t0, tap = tapAt(t, c.lead);
        layout(c);
        const r = more.getBoundingClientRect(), s = scr.getBoundingClientRect(), k = s.width / 430 || 1;   // the touch lands on Read more wherever the page sits
        dot((r.left + r.width / 2 - s.left) / k, (r.top + r.height / 2 - s.top) / k, tap.a, tap.s);
        if (t < c.clear && shown) return place(c, 1, 1 - t / c.clear);   // the last take's sheet clears away before the next tap
        const go = c.lead + c.wait;
        place(c, t < go ? 0 : take.ease(clamp((t - go) / take.dur)));
      },
    };
  }

  // ---------------- Exit: closing the photo gallery on a Headout experience page (desktop) ----------------
  // Taken from the live page (headout.com, Wollman Rink Ice Skating Tickets) at 1440 x 914: the page, the gallery's own photos and
  // the sizes are the site's. The gallery is the site's modal: a 90% black backdrop (rgba(0,0,0,.9)) and the content (title, 32 px
  // close button, main photo with 1/7 + Next, six more photos) that slides in from the bottom edge and, on close, slides back out
  // through it. Measured in the browser: transform: translateY(100vh) <-> 0, 500 ms, cubic-bezier(.7, 0, .3, 1); the content stays
  // fully opaque and the backdrop is there at once on open and goes the moment the content has left (no fade, no scale).
  // The story is the whole round trip: a click on "View all images" opens the gallery, it holds, the pointer travels to the close
  // button and clicks it, and only then does the close play, on the card's curve and duration.
  function exit(vp, api) {
    const W = 1440, H = 812, S = 1285 / W, TOP = 0;   // the whole 1440 px page in the 1285 px screen, from the very top (no menu bar strip, as in the Figma clip)
    const P = (x, y) => [x * S, TOP + y * S];   // page px -> screen px
    const el = document.createElement('div'); el.className = 'scene'; el.style.cssText = 'position:absolute;inset:0';
    const abs = (x, y, w, h) => `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
    const DY = 0;   // the page is one 1440 x 812 window (the gallery is centred in it: measured on the live site)
    const slots = [[984, 162], [1160, 162], [984, 278], [1160, 278], [984, 394], [1160, 394], [984, 510]];
    el.innerHTML = `<div style="position:absolute;left:0;top:${TOP}px;width:${W}px;height:${H}px;transform-origin:0 0;transform:scale(${S});color:#222">
      <div style="position:absolute;inset:-12px;background:#fff"></div>
      <img src="${A}exit-gal-page.jpg" alt="" style="${abs(0, 0, W, 914)};display:block">
      <button type="button" class="go" aria-label="View all images" style="${abs(1165, 242, 143, 36)};opacity:0;border:0;padding:0;cursor:pointer"></button>
      <div class="ov" style="position:absolute;inset:-12px;background:rgba(0,0,0,.9);visibility:hidden;pointer-events:none"></div>
      <div class="md" role="dialog" aria-label="Photo gallery" style="position:absolute;inset:0;visibility:hidden">
        <h2 style="position:absolute;left:120px;top:${108 + DY}px;margin:0;font:600 24px/28px 'Halyard Text','Helvetica Neue',Arial,sans-serif;color:#fff;white-space:nowrap">Wollman Rink Ice Skating Tickets with Skate Rental</h2>
        <button type="button" class="x" aria-label="Close media gallery" style="${abs(1288, 106 + DY, 32, 32)};display:flex;align-items:center;justify-content:center;padding:0;border:0;border-radius:4px;background:rgba(255,255,255,.3);cursor:pointer">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round"><path d="M13.3334 2.66669L2.66669 13.3334M2.66669 2.66669L13.3334 13.3334"/></svg></button>
        <img src="${A}exit-gal-main.jpg" alt="" style="${abs(120, 162 + DY, 800, 500)};display:block;border-radius:12px">
        <i style="${abs(952, 162 + DY, 1, 500)};background:rgba(255,255,255,.1)"></i>
        ${slots.map(([x, y], i) => `<img src="${A}exit-gal-t${i + 1}.jpg" alt="" style="${abs(x, y + DY, 160, 100)};display:block;border-radius:${i ? 8 : 10}px">`).join('')}
      </div></div>`;
    vp.appendChild(el);
    const ov = el.querySelector('.ov'), md = el.querySelector('.md'), x = el.querySelector('.x'), go = el.querySelector('.go');
    x.addEventListener('click', () => api.replay());
    go.addEventListener('click', () => api.replay());
    // the story, in ms from the take's start: click "View all images", the gallery slides up, it holds, the pointer travels to the close button and clicks it, the close plays
    const TAP1 = 450, OPEN = 500, GO = 1100, ARRIVE = 1500, LEAD = 1950;
    const enter = cubic(0.7, 0, 0.3, 1);   // the site's own curve for the gallery sliding in (500 ms); the close below runs on the card's curve
    const C1 = P(1236, 260), C2 = P(1304, 122 + DY);   // the "View all images" button's centre, the close button's centre
    const dot = touchDot(el, vp, 1285, api);
    const lerp = (a, b, u) => a + (b - a) * u;
    return {
      el, extra: LEAD, busy: () => false, play() {},
      reset() { md.style.visibility = 'hidden'; ov.style.visibility = 'hidden'; },   // the page as it was before the click
      frame(now, take) {
        const t = now - take.t0, o = enter(clamp((t - TAP1) / OPEN)), p = t < LEAD ? 0 : take.ease(clamp((t - LEAD) / take.dur));
        const closed = t < TAP1 || (t >= LEAD && t - LEAD >= take.dur);   // before the click, and once the gallery has left the screen
        const shown = closed ? 'hidden' : 'visible';
        md.style.visibility = ov.style.visibility = shown;
        md.style.transform = `translateY(${H * (t < LEAD ? 1 - o : p)}px)`;
        // the close button gives a little as the click lands
        const press = smooth((t - (LEAD - 120)) / 80) * (1 - smooth((t - LEAD) / 220));
        x.style.transform = `scale(${1 - 0.1 * press})`;
        // the pointer: presses "View all images", travels to the close button, presses it
        const t1 = tapAt(t, TAP1), t2 = tapAt(t, LEAD), m = smooth((t - GO) / (ARRIVE - GO));
        dot(lerp(C1[0], C2[0], m), lerp(C1[1], C2[1], m), Math.max(t1.a, smooth((t - (GO - 100)) / 150) * (1 - smooth((t - LEAD) / 150))), t < GO - 50 ? t1.s : t2.s);
      },
    };
  }

  window.PhoneScenes = {
    create(host, api) {
      host.innerHTML = `<div class="bgx" style="position:absolute;inset:0;background:url(assets/easing/exit-bg.jpg) center/cover;opacity:0;pointer-events:none"></div><div class="phone"><div class="scr"><div class="island"></div></div></div><div class="browser"><div class="lid"><div class="vp"></div><div class="notch"></div></div></div>`;
      const phone = host.querySelector('.phone'), scr = phone.querySelector('.scr'), browser = host.querySelector('.browser'), bgx = host.querySelector('.bgx');
      let cur = null, k = 0.35;
      api.scale = () => k;
      const scenes = { standard: standard(scr, api), enter: enter(scr, api), exit: exit(browser.querySelector('.vp'), api) };
      const PHONES = [scenes.standard, scenes.enter];
      // framing for a scene: zoom k and vertical offset ty (px) so screen rows view[0]..view[1] fill the card
      // (pt; -17.39 / 949.39 reach the phone's top / bottom edge); scenes without a view show the whole phone
      const framing = (sc) => {
        if (!sc?.view) { const kk = clamp((host.clientHeight - 20) / 966.78, 0.2, 1); return { k: kk, ty: 0 }; }
        // every phone scene shares one zoom (the one that fits the tallest view), so Standard <-> Enter only travels, never scales:
        // a view that starts at the phone's top keeps its top edge, the others keep their bottom edge
        const H = Math.max(...Object.values(scenes).filter((x) => x.view).map((x) => x.view[1] - x.view[0])), pad = 14;
        let [a, b] = sc.view.map((y) => y + 17.39);
        if (sc.view[0] <= 0) b = a + H; else a = b - H;
        const kk = clamp(Math.min((host.clientHeight - 2 * pad) / H, (host.clientWidth - 24) / 464.78), 0.2, 1);
        return { k: kk, ty: (483.39 - (a + b) / 2) * kk };
      };
      // A device's pose in the card: centre x, y (px), scale s, opacity o. rest(sc) is the framing a scene settles on.
      const rest = (sc) => {
        const w = host.clientWidth, h = host.clientHeight;
        if (sc === scenes.exit) {
          // MacBook framed like the Brand guidelines clip (Portal brand guidelines, "Main clip · Product"): the lid's top-right corner
          // sits 9.2% in from the right and 14% down from the top of a 577 × 395 clip, the lid running off the left and bottom,
          // over a blurred photo. Scale: 0.49 of the lid per 577 px of card width.
          // a card taller than the clip's 577 x 395 zooms in a little more, so the screen always runs off the bottom edge as in the clip
          const s = Math.max(0.05, 0.49 * w / 577, 0.001245 * h);
          return { x: 0.9072 * w - 658 * s, y: 0.1392 * h + 378 * s, s, o: 1 };
        }
        const f = framing(sc);
        return { x: w / 2, y: h / 2 + f.ty, s: f.k, o: 1 };
      };
      // The device not in use waits, invisible, laid over the one in use (same centre, same width). Phone <-> MacBook is then
      // one camera move: both devices travel and scale together and swap at half the time (a match cut).
      const over = (a, wa, wb) => ({ x: a.x, y: a.y, s: (a.s * wa) / wb, o: 0 });
      const goal = (sc) => { const a = rest(sc); return sc === scenes.exit ? { m: a, p: over(a, 1316, 464.78) } : { p: a, m: over(a, 464.78, 1316) }; };
      let pose = null;   // {p: phone, m: MacBook}, on screen now
      const put = (g) => {
        pose = g; const { p, m } = g; k = p.s;
        phone.style.transform = `translate(${p.x - 232.39}px, ${p.y - 483.39}px) scale(${p.s})`;   // origin: the phone's centre
        browser.style.transform = `translate(${m.x - 658 * m.s}px, ${m.y - 378 * m.s}px) scale(${m.s})`;   // origin: top left
        phone.style.opacity = p.o; browser.style.opacity = m.o; bgx.style.opacity = m.o; phone.hidden = !(p.o > 0); browser.hidden = !(m.o > 0);
      };
      // Every tab change is one camera move. Standard <-> Enter: the phone's screen cuts to the next scene at exactly half the time,
      // where the move is fastest, so the cut hides inside the motion. Duration and ease come from the card's Curve change setting
      // (api.move), so the scene, the curve handles and the tab highlight always land together; default 900 ms on (.75, 0, .25, 1).
      const moveCfg = (phones) => { const m = api.move?.(phones) || { ms: 900, in: 75, out: 75 };   // phones: Standard <-> Enter (else phone <-> MacBook)
        return { ms: clamp(m.ms, 0, 3000), ease: cubic(m.in / 100, 0, 1 - m.out / 100, 1), leave: m.leave ?? 30, arrive: m.arrive ?? 30 }; };
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      let tr = null;   // {t0, from, to, cut}: poses from -> to; the phone's screen shows `cut` from half time
      let onScreen = null;   // the scene on the phone's screen
      const screen = (sc) => { onScreen = sc; PHONES.forEach((s) => (s.el.hidden = s !== sc)); };
      const fit = () => { if (!tr && cur) put(goal(cur)); };
      new ResizeObserver(fit).observe(host);
      return {
        has: (kind) => kind in scenes,
        show(kind) {
          const prev = cur, next = scenes[kind] || null;
          if (tr && next === cur) return;   // re-tapped the tab it is already moving to: keep moving
          if (prev && next !== prev) prev.el.querySelectorAll('.tc').forEach((d) => (d.style.opacity = 0));   // the scene left stops gesturing
          cur = next;
          if (!cur) { tr = null; return; }   // Magic: the device host hides
          // cut to from out of view: the scene as it was before its demo (a scene still on screen is left as it is)
          if (cur !== prev && (cur.el.hidden || !(pose?.p.o > 0))) cur.reset?.();
          const to = goal(cur), cut = PHONES.includes(cur) ? cur : onScreen;
          phone.style.zIndex = +(to.p.o > 0); browser.style.zIndex = +(to.m.o > 0);   // the device arriving draws on top
          const mv = moveCfg(PHONES.includes(prev) && PHONES.includes(cur));
          if (still || !prev || cur === prev || !mv.ms) { tr = null; screen(cut); put(to); return; }
          const dev = !(PHONES.includes(prev) && PHONES.includes(cur));   // phone <-> MacBook: no morph, the leaving device slides out, the new one slides in
          tr = { t0: api.now(), from: pose, to, cut, ms: mv.ms, ease: mv.ease, dev, leave: mv.leave, arrive: mv.arrive };   // a re-tap mid-move starts from what is on screen
          if (!(pose.p.o > 0)) screen(cut);   // the phone is out of view: change its screen now
        },
        // a take started during the move waits for the camera to land (shifts the card's own clock for this take)
        play: (take) => { if (tr) take.t0 = Math.max(take.t0, tr.t0 + tr.ms); cur?.play(take); },
        frame(now, take) {
          if (tr) {
            const u = clamp((now - tr.t0) / tr.ms), e = tr.ease(u);
            if (tr.dev) {
              // Phone <-> MacBook, no morph and no scale: the device on screen stays where it is and slides `leave` px away, speeding up;
              // at exactly half the time the other device takes over `arrive` px from the opposite side of its resting
              // place and slides in, slowing down. The speed peaks at the cut, so the two moves read as one motion.
              const lv = tr.from.p.o > 0 ? 'p' : 'm', inc = lv === 'p' ? 'm' : 'p', eh = tr.ease(0.5) || 0.5;
              const dir = lv === 'p' ? 1 : -1;   // phone -> MacBook: out to the left, in from the right; MacBook -> phone: the mirror image
              const a = tr.from[lv], b = tr.to[inc];
              const out = { x: a.x - dir * tr.leave * clamp(e / eh), y: a.y, s: a.s, o: u < 0.5 ? 1 : 0 };
              const inn = { x: b.x + dir * tr.arrive * (1 - clamp((e - eh) / (1 - eh))), y: b.y, s: b.s, o: u < 0.5 ? 0 : 1 };
              put({ [lv]: u < 0.5 ? out : { ...out, x: a.x - dir * tr.leave }, [inc]: inn });
            } else {
              // Standard <-> Enter: the phone travels between its two framings and its screen cuts to the next scene at half the time
              const mix = (a, b) => ({ x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, s: a.s + (b.s - a.s) * e, o: a.o + (b.o - a.o) * (e >= 0.5 ? 1 : 0) });
              put({ p: mix(tr.from.p, tr.to.p), m: mix(tr.from.m, tr.to.m) });
            }
            if (u >= 0.5 && onScreen !== tr.cut) screen(tr.cut);
            if (u >= 1) { tr = null; fit(); }
          }
          cur?.frame(Math.max(now, take.t0), take);   // a scene's clock holds at its take's start until the camera lands
        },
        extra: () => cur?.extra || 0,
        busy: (now) => !!cur?.busy(now),
      };
    },
  };
})();
