// Scroll slowly and one scroll is one scroll: every frame of the move is there to look at.
// Scroll fast and each scroll carries further, so the next section is never far away. It only multiplies the visitor's own scrolling.
//   v    = how fast they scroll, screens per second
//   gain = 1 + (MOST - 1) * smoothstep((v - SLOW) / (FAST - SLOW)), never past TOP screens a second,
//          and mostly let go near a section, so sections have weight and are hard to fly past by accident
// Sections are stops: whoever arrives at speed is caught there and the rest of that flick is used up. A new flick, a pause,
// or simply keeping on scrolling for HELD ms goes on. Slow scrolling is never caught, it just passes through.
// Wheel and trackpad only; touch, keys and the scroll bar keep their normal distance.
{
const SLOW=.8,FAST=3,     // screens a second: below SLOW nothing is added, at FAST all of it is
  MOST=4,                 // most a scroll is multiplied by
  TOP=8,                  // fastest travel this may add up to, screens a second
  GRIP=.65,NEAR=60,       // share of the boost let go at a section, and how far out that starts (% of the screen height)
  WIN=150,EASE_MS=50;     // speed is measured over WIN ms; wheel steps are smoothed over EASE_MS
const sm=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)},max=()=>document.documentElement.scrollHeight-innerHeight;
const HELD=600,GAP=150;
let drawn=0;     // pictures drawn since the last scroll event
let hold=null; // {t, peak, low}: caught at a section, and how this flick has been fading since
let v=0,tv=0,goal=null,set=0,tick=0;
const grip=y=>{let d=1e9;HERO.forEach((h,n)=>{const [a,b]=PL.S[n*2];d=Math.min(d,y<a?a-y:y>b?y-b:0)});return 1-sm(d/NEAR)};
window.pace=(v,y)=>{let g=1+(MOST-1)*sm((v-SLOW)/(FAST-SLOW));g=Math.max(1,Math.min(g,TOP/Math.max(v,.01)));return 1+(g-1)*(1-GRIP*grip(y))};
// first section edge between two places, and where to rest inside it: far enough in that going on takes little scrolling
function caught(a,b){for(let i=0;i<HERO.length;i++){const n=b>a?i:HERO.length-1-i,[s,z]=PL.S[n*2];
  if(b>a&&a<s&&b>=s)return n===HERO.length-1?PL.t:z-50;if(b<a&&a>z&&b<=z)return n?s+50:0}return null}
// strength is speed (px per 16 ms), not event size: a busy browser bundles several scrolls into one big event
const spent=(px,now)=>{const h=hold,gap=now-tv;if((gap>GAP&&drawn>5)||Math.sign(px)!==h.dir)return false;                  // paused (not just a stalled page) or turned round
  h.sum+=Math.abs(px);h.span+=gap;if(h.span<24)return true;const m=h.sum/h.span*16;h.sum=h.span=0;
  h.peak=Math.max(h.peak,m);if(m<h.peak*.5)h.faded=true;h.up=h.faded&&m>Math.max(h.low*1.6,h.low+8)?h.up+1:0;if(h.up>1)return false; // faded, then a new push
  if(!h.up)h.low=h.faded?h.low+(m-h.low)*.5:m;return!(now-h.t>HELD&&m>=h.peak*.75)};                                          // still pushing just as hard
addEventListener('wheel',ev=>{
  if(ev.defaultPrevented||ev.ctrlKey||!ev.deltaY||Math.abs(ev.deltaX)>Math.abs(ev.deltaY)||reduce||!e.checked||ev.target.closest?.('.cm-list,.cm-box,.bar.is-open,#menu'))return;
  ev.preventDefault();
  const px=ev.deltaY*(ev.deltaMode===1?40:ev.deltaMode===2?innerHeight:1),now=performance.now(),H=max();
  if(hold){if(spent(px,now)){tv=now;drawn=0;return}hold=null;v=0}
  if(goal===null||Math.sign(goal-scrollY)*px<0){goal=set=scrollY;tick=now}
  v=v*Math.exp(-(now-tv)/WIN)+Math.abs(px)/innerHeight/WIN*1000;tv=now;drawn=0;
  const from=goal/H*PL.t,to=from+px*pace(v,from)/H*PL.t,c=v>SLOW?caught(from,to):null;
  if(c!==null)hold={t:now,dir:Math.sign(px),peak:0,low:0,up:0,faded:false,sum:0,span:0};
  goal=Math.min(H,Math.max(0,(c??to)/PL.t*H));
},{passive:false});
(function loop(now){requestAnimationFrame(loop);drawn++;if(goal===null)return;
  if(Math.abs(scrollY-set)>2){goal=hold=null;return}                       // scrubber, menu or a key moved the page: let go
  const k=1-Math.exp(-Math.max(1,now-tick)/EASE_MS);tick=now;let y=scrollY+(goal-scrollY)*k;if(Math.abs(goal-y)<.6)y=goal;
  scrollTo({top:y,behavior:'instant'});set=scrollY;if(y===goal)goal=null;
})(performance.now());
}
