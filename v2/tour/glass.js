// Natural motion blur, the way a good camera records it. Nothing decorative: no added colour, no glow, no rainbow.
// The film itself says how every part of the picture moves and how near it is (motion/, made by pack_motion.py): a close pillar smears a lot, the sky
// behind it hardly at all, and what is near stays in front of what is far. Lamps in the dark are far brighter than a picture can store, so they leave
// a trail in their own colour, as they do on film.
// Passes: 1 find the lamps, 2 spread the strongest nearby movement, 3 draw the lamp trails, 4 blur by depth and add the trails.
// glass(image, {frame, move [a,c,z], gain, lift, fast 0..1, vw, vh, amt}) -> finished frame as a canvas, or null (then the plain blur runs)
// Until a frame's motion map has arrived the camera's average move stands in for it.
window.glass=(()=>{
  const W=1920,H=1080,el=document.createElement('canvas');el.width=W;el.height=H;
  const g=el.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!g)return null;
  const VS=`#version 300 es
  in vec2 q;uniform float up;out vec2 uv;void main(){uv=vec2(q.x*.5+.5,.5+q.y*.5*up);gl_Position=vec4(q,0.,1.);}`;
  const HEAD=`#version 300 es
  precision highp float;in vec2 uv;out vec4 o;uniform sampler2D T,S,D,X;uniform vec3 m;uniform float gain,lift,has;uniform vec2 view;uniform float fast,amt;
  const vec2 A=vec2(1.,.5625);const vec3 Y=vec3(.25,.6,.15);
  vec3 lin(vec3 c){return c*c;}
  float grain(){return fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;}
  // movement of a point while the shutter is open (frame widths) and its nearness (log2, 0 = average)
  float plane(vec2 q,float n){q=clamp(q,vec2(.5/240.,.5/135.),1.-vec2(.5/240.,.5/135.));return textureLod(D,vec2(q.x,(q.y+n)/3.),0.).r-.5;}
  vec2 cap(vec2 d){float l=length(d);return d*min(1.,.13/max(l,1e-5));}
  vec3 travel(vec2 q){vec2 p=(q-.5)*A;if(has<.5)return vec3(cap(m.xy+m.z*p),0.);
    vec2 f=vec2(plane(q,0.),plane(q,1.))*2.;return vec3(cap((sign(f)*f*f*.08+lift*p)*gain),plane(q,2.)*5.1);}
  vec2 pack(vec2 d){return .5+.5*sign(d)*sqrt(min(abs(d)/.13,1.));}vec2 unpack(vec2 c){c=c*2.-1.;return sign(c)*c*c*.13;}
  float out_(){return length((uv-.5)*2./view);}                 // 0 centre, 1 edge of what is on screen
  `;
  const FIND=HEAD+`void main(){
    vec3 c=lin(textureLod(T,uv,2.).rgb),near=lin(textureLod(T,uv,5.5).rgb);float l=dot(c,Y),n=dot(near,Y);
    float k=smoothstep(2.5,5.,l/(n+.03))*smoothstep(.30,.70,l); // a light source: bright in itself and alone in the dark. Sunlit stone, roofs and skies are not
    o=vec4(sqrt(c*k),1.);}`;
  const SPREAD=HEAD+`void main(){vec2 best=vec2(0.);float b=-1.,zz=-2.55,zf=2.55; // a fast near thing smears past its own outline, so its neighbours must know of it
    for(int y=-3;y<=3;y++)for(int x=-3;x<=3;x++){vec2 o2=vec2(x,y)*.018/A;vec3 v=travel(clamp(uv+o2,0.,1.));float l=length(v.xy)*(1.-.04*length(vec2(x,y)));if(l>b){b=l;best=v.xy;}zz=max(zz,v.z);zf=min(zf,v.z);}
    o=vec4(pack(best),zz/5.1+.5,zf/5.1+.5);} // blue, alpha: the nearest and farthest thing around`;
  const STRETCH=HEAD+`const int N=26;void main(){
    vec2 d=vec2(0.);for(int y=0;y<2;y++)for(int x=0;x<2;x++)d+=unpack(textureLod(X,uv+(vec2(x,y)-.5)*.014/A,0.).rg)*.25; // averaged, so a trail never breaks
    float L=length(d);if(L<2e-4||out_()<.3){o=vec4(0.,0.,0.,1.);return;}
    float here=(textureLod(X,uv,0.).b-.5)*5.1;float j=grain(),w=0.;vec3 s=vec3(0.);
    for(int i=0;i<N;i++){float k=(float(i)+.5+j)/float(N)*2.-1.; // -1..1 along the streak
      vec2 p=uv+d*k*.75/A;vec3 v=travel(clamp(p,0.,1.));float t=1.-abs(k);t*=t*(3.-2.*t);     // melts away at both ends
      float r=smoothstep(.45,1.05,length(v.xy)/max(L*abs(k)*.75,1e-5));        // does that light move far enough to reach here
      r*=1.-smoothstep(.35,1.1,here-v.z);                                  // and is nothing nearer around here to stand in its way
      s+=r*t*lin(textureLod(T,p,.8).rgb);w+=t;}
    s/=w;
    o=vec4(sqrt(min(s*2.,1.))+grain()/255.,1.);}`;
  const MIX=HEAD+`const int N=18;
    float shut(float k){return .5+.5*cos(6.2832*k);}              // the shutter opens and closes softly, so a smear has no hard ends
    void main(){
    float r=out_(),e=smoothstep(.42,1.12,r);vec3 c=lin(textureLod(T,uv,0.).rgb);
    if(e>0.){float j=grain();vec3 me=travel(uv);vec4 nb=textureLod(X,uv,0.);vec2 mine=me.xy*e*1.5,d=unpack(nb.rg)*e*1.5;float M_=length(mine),L=length(d);
      float zn=(nb.b-.5)*5.1,zf=(nb.a-.5)*5.1,split=mix(zf,zn,.5),two=smoothstep(.45,1.,zn-zf)*smoothstep(4e-4,2e-3,L);
      // one surface: blur along its own path
      vec3 b=vec3(0.);float w=0.,lod=clamp(log2(M_*1920./float(N))-.3,0.,2.2);
      for(int i=0;i<N;i++){float k=(float(i)+.5+j)/float(N)-.5,a=shut(k);b+=lin(textureLod(T,uv+mine*k/A,lod).rgb)*a;w+=a;}
      vec3 own=mix(c,b/w,smoothstep(0.,.0012,M_));c=own;
      // something near in front of something far: the near thing covers this point for the share of time it spends here, the far one shows the rest
      if(two>0.){vec3 nc=vec3(0.),fc=vec3(0.);float nw=0.,fw=0.;lod=clamp(log2(L*1920./float(N))-.3,0.,2.2);
        for(int i=0;i<N;i++){float k=(float(i)+.5+j)/float(N)-.5,a=shut(k);vec2 q=clamp(uv+d*k/A,0.,1.);float isn=smoothstep(split-.2,split+.2,travel(q).z);vec3 col=lin(textureLod(T,q,lod).rgb);
          nc+=col*a*isn;nw+=a*isn;fc+=col*a*(1.-isn);fw+=a*(1.-isn);}
        float cover=smoothstep(0.,1.,nw/(nw+fw)),inside=smoothstep(split-.2,split+.2,me.z);
        vec3 far=fc/max(fw,1e-3);
        if(inside<1.){vec3 oc=far*.02;float ow=.02;               // seen from the far side: its own short path, never picking up the near thing
          for(int i=0;i<10;i++){float k=(float(i)+.5+j)/10.-.5;vec2 q=clamp(uv+mine*k/A,0.,1.);float a=shut(k)*(1.-smoothstep(split-.2,split+.2,travel(q).z));oc+=lin(textureLod(T,q,.5).rgb)*a;ow+=a;}
          far=mix(oc/ow,far,inside);}
        c=mix(own,nc/max(nw,1e-3)*cover+far*(1.-cover),two);}
      vec2 h=vec2(1./960.,1./540.);vec3 s=vec3(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)s+=lin(textureLod(S,uv+vec2(x,y)*h*1.2,0.).rgb); // rounds off the grain
      c=1.-(1.-min(c,1.))*exp(-s/9.*.5*5.*e*fast*amt);}          // light only ever adds
    o=vec4(sqrt(clamp(c,0.,1.)),1.);}`;
  const make=fs=>{const P=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,fs]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw g.getShaderInfoLog(h);g.attachShader(P,h)}
    g.bindAttribLocation(P,0,'q');g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))throw g.getProgramInfoLog(P);const u=Object.fromEntries(['T','S','D','X','m','view','fast','amt','up','gain','lift','has'].map(n=>[n,g.getUniformLocation(P,n)]));g.useProgram(P);g.uniform1i(u.T,0);g.uniform1i(u.S,1);g.uniform1i(u.D,2);g.uniform1i(u.X,3);return{P,u}};
  let find,spread,stretch,mixp;try{find=make(FIND);spread=make(SPREAD);stretch=make(STRETCH);mixp=make(MIX)}catch(e){console.warn('glass off:',e);return null}
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
  const tex=(w,h,wrap,mips)=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);if(w)g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null);
    for(const[k,v]of[['WRAP_S',wrap],['WRAP_T',wrap],['MIN_FILTER',mips?'LINEAR_MIPMAP_LINEAR':'LINEAR'],['MAG_FILTER','LINEAR']])g.texParameteri(g.TEXTURE_2D,g['TEXTURE_'+k],g[v]);return t};
  const target=(w,h,mips)=>{const t=tex(w,h,'CLAMP_TO_EDGE',mips),f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);return{t,f,w,h}};
  const src=tex(0,0,'MIRRORED_REPEAT',true),spots=target(480,270,true),trails=target(960,540,false),near=target(160,90,false),maps=tex(0,0,'CLAMP_TO_EDGE',false);
  let lost=false,last=null,mapOf=-1;el.addEventListener('webglcontextlost',()=>lost=true);
  // motion maps arrive in packs beside the frames and are decoded a little ahead of the camera
  const V='fd5edb31',flow=(()=>{let ix,at=0,busy=0;const got=[],asked=[],bits=new Map;
    const load=k=>{if(!ix||k<0||k>=ix.packs.length||asked[k])return;asked[k]=1;fetch('../assets/overview/tour/motion/'+String(k).padStart(3,'0')+'.bin?v='+V).then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()}).then(b=>{let o=0;ix.packs[k].forEach((l,n)=>{got[k*ix.size+n]=new Blob([b.slice(o,o+l)],{type:'image/webp'});o+=l});work()}).catch(()=>setTimeout(()=>{asked[k]=0},2000))};
    const work=()=>{for(const[i,m]of bits)if(Math.abs(i-at)>40){m.close?.();bits.delete(i)}
      for(let k=0;k<=24&&busy<3;k++)for(const i of[at+k,at-k])if(got[i]&&!bits.has(i)&&busy<3){busy++;bits.set(i,{});createImageBitmap(got[i],{colorSpaceConversion:'none',premultiplyAlpha:'none'}).then(m=>bits.set(i,m),()=>bits.delete(i)).finally(()=>{busy--;work()})}};
    fetch('../assets/overview/tour/motion/index.json?v='+V).then(r=>r.json()).then(j=>{ix=j;go(at)}).catch(()=>{});
    const go=i=>{at=i;if(!ix)return;const k=Math.floor(i/ix.size);load(k);load(k+1);load(k-1);load(k+2);work()};
    return{go,get:i=>{const m=bits.get(i);return m?.width?m:null}}})();
  const run=(p,to,o,a,b)=>{g.useProgram(p.P);g.bindFramebuffer(g.FRAMEBUFFER,to?to.f:null);g.viewport(0,0,to?to.w:W,to?to.h:H);if(b){g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,b)}g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,a);
    g.uniform1f(p.u.up,to?1:-1);g.uniform3f(p.u.m,...o.move);g.uniform2f(p.u.view,o.vw,o.vh);g.uniform1f(p.u.fast,o.fast);g.uniform1f(p.u.amt,o.amt);g.uniform1f(p.u.gain,o.gain);g.uniform1f(p.u.lift,o.lift);g.uniform1f(p.u.has,mapOf>=0&&Math.abs(mapOf-o.frame)<4?1:0);g.drawArrays(g.TRIANGLES,0,3)};
  const f=(I,o)=>{if(lost)return null;flow.go(o.frame);
    g.activeTexture(g.TEXTURE3);g.bindTexture(g.TEXTURE_2D,null);g.activeTexture(g.TEXTURE2);g.bindTexture(g.TEXTURE_2D,maps);
    if(mapOf!==o.frame){const m=flow.get(o.frame);if(m){g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.NONE);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,m);g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.BROWSER_DEFAULT_WEBGL);mapOf=o.frame}}
    if(I!==last){g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,null);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,src);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,I);g.generateMipmap(g.TEXTURE_2D);last=I;
      run(find,spots,o,src);g.bindTexture(g.TEXTURE_2D,spots.t);g.generateMipmap(g.TEXTURE_2D)}
    g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,null);run(spread,near,o,src);g.activeTexture(g.TEXTURE3);g.bindTexture(g.TEXTURE_2D,near.t);run(stretch,trails,o,spots.t);run(mixp,null,o,src,trails.t);return el};f.go=flow.go;f.has=i=>!!flow.get(i);return f;
})();
