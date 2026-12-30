// The visitor drives: the picture stops where they stop. Only when they stop just short of a section
// does it settle the last bit into place, like the end of their own scroll. It never travels between sections.
{
const PAUSE=140,           // ms without scrolling before it settles
  REACH=45,                // how close to a section it has to be, in % of the screen height
  TIME=700;                // ms
let armed=false,dir=1,last=0,touching=false,ride=null,seen=scrollY,mine=-1;
const top=y=>y/PL.t*(document.documentElement.scrollHeight-innerHeight),here=()=>scrollY/(document.documentElement.scrollHeight-innerHeight)*PL.t;
const off=()=>reduce||!e.checked||held||document.querySelector('.cm-list:not([hidden]),.cm-catch:not([hidden]),.cm-box:not([hidden]),.bar.is-open');
const stop=()=>{ride=null;armed=false},scrolled=()=>{ride=null;armed=true;last=performance.now()};
// just inside the hold, on the side they came from
function next(){const y=here();for(let n=0;n<HERO.length;n++){const a=n?land(n)+8:0,b=n===HERO.length-1?PL.t:n?land(n)+HOLD-20:0;if(dir>0&&y<a&&a-y<=REACH+8)return a+4;if(dir<0&&y>b&&y-b<=REACH+20)return Math.max(0,b-4)}return-1}
addEventListener('wheel',ev=>{if(!ev.ctrlKey&&ev.deltaY){dir=Math.sign(ev.deltaY);scrolled()}},{passive:true});
addEventListener('touchstart',()=>{touching=true;ride=null},{passive:true});
addEventListener('touchmove',scrolled,{passive:true});
for(const t of['touchend','touchcancel'])addEventListener(t,()=>{touching=false;last=performance.now()},{passive:true});
addEventListener('pointerdown',ev=>{if(ev.pointerType!=='touch')stop()},true);
addEventListener('keydown',ev=>{if(ev.target.closest?.('input,textarea,.scrub'))return stop();const d={ArrowDown:1,PageDown:1,' ':ev.shiftKey?-1:1,ArrowUp:-1,PageUp:-1}[ev.key];if(d&&!ev.target.closest?.('button,a')){dir=d;scrolled()}else stop()},true);
(function loop(now){requestAnimationFrame(loop);const y=scrollY;
  if(ride){
    if(off()||Math.abs(y-mine)>3)return stop();      // something else moved the page
    const k=Math.min(1,(now-ride.t)/ride.d),s=1-(1-k)**3;
    scrollTo({top:ride.a+(ride.b-ride.a)*s,behavior:'instant'});seen=mine=scrollY;if(k===1)stop();return}
  if(y!==seen){if(armed){last=now;if(touching||Math.abs(y-seen)>.5)dir=Math.sign(y-seen)}seen=y;return}
  if(!armed||touching||now-last<PAUSE)return;
  if(off())return stop();
  const n=next();if(n<0)return stop();
  mine=y;ride={a:y,b:Math.round(top(n)),t:now,d:TIME};
})(performance.now());
}
