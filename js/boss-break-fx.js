/* ============================================================
   BOSS-BREAK-FX.JS — what the screen does when the boss bar hits zero
   ------------------------------------------------------------
   The Shards set (Sword Art Online) from "Anime Particle FX.html", V1 to V3,
   and what breaks in each is the word BREAK:
     v1 Polygon shatter   BREAK flickers, flashes white, bursts into polygons
     v2 Glass burst       BREAK cracks and explodes into shards
     v3 Data dissolve     BREAK forms under a scan beam, then breaks into data
   The drawing kit and the effects' motion are the original code. Changed: the
   source's avatar, crystal pane and crystal are the word (wordMask / wordImg,
   in the old BREAK banner's look), and each runs ~2.7 s instead of 4.4-6 s.
   Around them:

   - It is one IIFE, so its short names (W, H, R, ctx, add, glow ...) stay out
     of the app's one shared global scope. BossBreakFx is all it adds.
   - The stage is a full-screen canvas over the page (#boss-shatter-overlay,
     pointer-events: none, so the attempt stays usable). In place of the set's
     solid background it lays the set's colour over the page at 60% and lifts
     it again at the end -- unless "Darken screen" is off (o.dim).
   - It plays once and removes itself, rather than looping; it also stops if
     the boss bar it belongs to leaves the page, or the route changes.
   - shake() inside the effect follows the Boss break page's "No shake".

   js/practice.js calls BossBreakFx.play(); the choice is ssp.bossBreakFx.
   ============================================================ */
(function () {
const TAU=Math.PI*2,R=(a,b)=>a+Math.random()*(b-a),RI=(a,b)=>Math.floor(R(a,b+1)),PK=a=>a[Math.random()*a.length|0];
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,k)=>a+(b-a)*k,eo=k=>1-(1-k)**3,ei=k=>k*k*k;
/* The stage: made by play(), dropped by stop(). The source page had one fixed
   canvas here; the kit below reads these same names. */
let cv=null,vctx=null,tcv=null,tctx=null,ctx=null,W=0,H=0,S=1,D=1,T=0,BX=0,BY=0,E={},cur=null;
let raf=0,last=0,guard=null,shakeOn=true,dimOn=true;
const P=[];

/* ---------- drawing kit (from Anime Particle FX) ---------- */
const hex=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]};
const rgba=(h,a)=>{const c=hex(h);return`rgba(${c[0]},${c[1]},${c[2]},${a})`};
const cvs=(w,h)=>{const o=document.createElement('canvas');o.width=Math.max(1,Math.round(w));o.height=Math.max(1,Math.round(h));return o};
const SP={};
function spr(c,hot){const k=c+(hot?'h':'s');if(SP[k])return SP[k];const o=cvs(64,64),g=o.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);if(hot){gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.14,rgba(c,1));gr.addColorStop(.38,rgba(c,.38))}else{gr.addColorStop(0,rgba(c,.9));gr.addColorStop(.4,rgba(c,.4))}gr.addColorStop(1,rgba(c,0));g.fillStyle=gr;g.fillRect(0,0,64,64);return SP[k]=o}
function twk(c){const k='t'+c;if(SP[k])return SP[k];const o=cvs(64,64),g=o.getContext('2d');g.globalCompositeOperation='lighter';for(const v of[0,1]){const gr=v?g.createLinearGradient(32,0,32,64):g.createLinearGradient(0,32,64,32);gr.addColorStop(0,rgba(c,0));gr.addColorStop(.5,'rgba(255,255,255,1)');gr.addColorStop(1,rgba(c,0));g.fillStyle=gr;v?g.fillRect(30.5,0,3,64):g.fillRect(0,30.5,64,3)}g.drawImage(spr(c,1),18,18,28,28);return SP[k]=o}
const base=()=>ctx.setTransform(D,0,0,D,D*BX,D*BY);
function tf(x,y,r,sx,sy){const c=Math.cos(r),s=Math.sin(r);ctx.setTransform(D*c*sx,D*s*sx,-D*s*sy,D*c*sy,D*(x+BX),D*(y+BY))}
function add(o){const p=Object.assign({x:0,y:0,vx:0,vy:0,ax:0,ay:0,dr:0,t:0,life:1,s:3,c:'#ffffff',a:1,k:'g',rot:0,vr:0,fl:0,vf:0,dl:0,fi:.12,fo:.45},o);P.push(p);return p}
function stepP(dt){for(let i=P.length-1;i>=0;i--){const p=P[i];if(p.dl>0){p.dl-=dt;continue}p.t+=dt;if(p.t>=p.life){if(p.end)p.end(p);P[i]=P[P.length-1];P.pop();continue}p.vx+=p.ax*dt;p.vy+=p.ay*dt;if(p.dr){const f=Math.exp(-p.dr*dt);p.vx*=f;p.vy*=f}if(p.fn)p.fn(p,dt);p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;p.fl+=p.vf*dt}}
function drawP(){ctx.globalCompositeOperation='lighter';ctx.lineCap='round';for(let i=0;i<P.length;i++){const p=P[i];if(p.dl>0)continue;const u=p.t/p.life;let al=p.a*Math.min(1,u/p.fi,(1-u)/p.fo);if(al<=.004)continue;if(al>1)al=1;const s=p.s1==null?p.s:p.s+(p.s1-p.s)*u;ctx.globalAlpha=al;switch(p.k){
case'g':case's':ctx.drawImage(spr(p.c,p.k==='g'),p.x-s*2,p.y-s*2,s*4,s*4);break;
case'tw':{const z=s*2.4*(.75+.25*Math.sin(p.t*16+p.rot));ctx.drawImage(twk(p.c),p.x-z,p.y-z,z*2,z*2);break}
case'st':{const L=p.len||.04;ctx.strokeStyle=p.c;ctx.lineWidth=s;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-p.vx*L,p.y-p.vy*L);ctx.stroke();break}
case'sq':ctx.fillStyle=p.c;tf(p.x,p.y,p.rot,1,1);ctx.fillRect(-s/2,-s/2,s,s);base();break;
case'sh':{const v=p.v,f=Math.cos(p.fl);tf(p.x,p.y,p.rot,(Math.abs(f)<.06?.06:f)*s,s);ctx.beginPath();ctx.moveTo(v[0],v[1]);for(let j=2;j<v.length;j+=2)ctx.lineTo(v[j],v[j+1]);ctx.closePath();const gl=Math.abs(Math.sin(p.fl))**8;ctx.fillStyle=p.c2||'rgba(130,225,255,.5)';ctx.globalAlpha=al*(.45+.55*gl);ctx.fill();ctx.globalAlpha=al;ctx.strokeStyle=p.c;ctx.lineWidth=1/Math.max(.3,s);ctx.stroke();
 /* Added: a shard cut from a picture carries its piece of it (p.img, cut at
    p.ix,p.iy, p.ir either way), so the word breaks as one pane of glass. */
 if(p.img){ctx.save();ctx.clip();ctx.drawImage(p.img,(p.ix-p.ir)*D,(p.iy-p.ir)*D,p.ir*2*D,p.ir*2*D,-p.ir,-p.ir,p.ir*2,p.ir*2);ctx.restore()}
 base();break}
}}ctx.globalAlpha=1}
function emit(r,dt,f){let n=r*dt;while(n>=1||Math.random()<n){f();n--}}
const at=(E,k,c)=>{if(c&&!E['_'+k]){E['_'+k]=1;return true}return false};
function shake(E,d,m){if(!shakeOn)return;E.shk=d;E.sh0=d;E.shm=m}  // off with the Boss break page's "No shake"
function ring(x,y,r,w,c,a,sy=1){if(a<=0||r<=0)return;ctx.globalCompositeOperation='lighter';ctx.globalAlpha=cl(a);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.ellipse(x,y,r,r*sy,0,0,TAU);ctx.stroke()}
function glow(x,y,r,c,a,hot){if(a<=0||r<=0)return;ctx.globalCompositeOperation='lighter';ctx.globalAlpha=cl(a);ctx.drawImage(spr(c,hot),x-r,y-r,r*2,r*2)}
function shardV(r,n){const v=[],a0=R(0,TAU);for(let i=0;i<n;i++){const a=a0+i/n*TAU+R(-.4,.4),rr=r*R(.5,1.1);v.push(Math.cos(a)*rr,Math.sin(a)*rr)}return v}
function mask(draw){const o=cvs(W,H),g=o.getContext('2d',{willReadFrequently:true});g.fillStyle='#ffffff';const info=draw(g)||{},w=o.width,h=o.height,d=g.getImageData(0,0,w,h).data;info.cv=o;info.hit=(x,y)=>{x=x|0;y=y|0;return x>=0&&y>=0&&x<w&&y<h&&d[(y*w+x)*4+3]>110};info.pts=st=>{const r=[];let row=0;for(let y=0;y<h;y+=st,row++)for(let x=(row&1)*st/2;x<w;x+=st)if(d[((y|0)*w+(x|0))*4+3]>110)r.push([x,y]);return r};return info}
function tint(src,c,blur){const o=cvs(src.width,src.height),g=o.getContext('2d');if(blur){g.shadowColor=c;g.shadowBlur=blur}g.drawImage(src,0,0);g.globalCompositeOperation='source-in';g.fillStyle=c;g.fillRect(0,0,o.width,o.height);return o}

/* ---------- particle behaviours the three effects use ---------- */
function popFn(p){for(let i=0;i<4;i++)add({k:'tw',c:'#bff6ff',s:R(1.2,2.6),x:p.x,y:p.y,vx:R(-40,40),vy:R(-50,20),dr:3,life:R(.35,.7),rot:R(0,9)})}
function wob(p,dt){p.vx+=Math.sin(p.t*7+p.y*.05)*30*dt}

/* ---------- the word that breaks ----------
   In place of the source's avatar (V1), crystal pane (V2) and crystal (V3):
   BREAK, in the old banner's colours (the app's mono face, 900, cyan with a
   pink/cyan split), set tight and only a little larger than the banner was:
   about 6% of the width, letters 0.06em apart (the user found 13% and 0.3em
   too big and too spread out). */
const WORD='BREAK';
function wordFont(){let f='';try{f=getComputedStyle(document.documentElement).getPropertyValue('--font-mono').trim()}catch(e){}return f||"'JetBrains Mono',Consolas,monospace"}
function wordDraw(g,m,how){g.font=`900 ${m.fs}px ${m.fam}`;g.textAlign='center';g.textBaseline='middle';let x=W/2;if('letterSpacing'in g){g.letterSpacing=m.sp+'px';x+=m.sp/2}g[how](WORD,x,H/2)}
/* Its mask and its box, read from the ink (not measureText, which not every
   browser widens for letter spacing). */
function wordMask(){const fs=Math.round(Math.max(48,Math.min(W*.06,H*.11))),w0={fs,sp:fs*.06,fam:wordFont()};
 const m=Object.assign(mask(g=>{wordDraw(g,w0,'fillText')}),w0);let x0=W,x1=0,y0=H,y1=0;
 for(const[x,y]of m.pts(3)){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
 if(x1<=x0){x0=W/2-fs*1.6;x1=W/2+fs*1.6;y0=H/2-fs*.36;y1=H/2+fs*.36}
 return Object.assign(m,{x0,x1,y0,y1,cx:(x0+x1)/2,cy:(y0+y1)/2,w:x1-x0,h:y1-y0})}
/* The word in light, drawn once at full resolution: the crystal's colours top
   to bottom, a cyan glow, a pale rim. */
function wordImg(m){const o=cvs(W*D,H*D),g=o.getContext('2d');g.scale(D,D);const gr=g.createLinearGradient(0,m.y0,0,m.y1);gr.addColorStop(0,'#f2fdff');gr.addColorStop(.45,'#8fe9ff');gr.addColorStop(1,'#2f8fff');
 g.shadowColor='#3fc8ff';g.shadowBlur=m.fs*.18*D;g.fillStyle=gr;wordDraw(g,m,'fillText');g.shadowBlur=0;wordDraw(g,m,'fillText');
 g.strokeStyle='rgba(235,253,255,.85)';g.lineWidth=Math.max(1,m.fs/90);g.lineJoin='round';wordDraw(g,m,'strokeText');return o}
/* The old banner's chromatic split: a pink copy one way, a cyan one the other. */
function wordSplit(E,a,dx){if(a<=0)return;ctx.globalCompositeOperation='lighter';ctx.globalAlpha=cl(a);ctx.drawImage(E.pk,dx-5,2,W,H);ctx.drawImage(E.cy2,dx+5,-2,W,H)}
function wordPics(E,m){E.img=wordImg(m);E.pk=tint(m.cv,'#ff3c78');E.cy2=tint(m.cv,'#50f0ff')}

/* ---------- SHARDS (Sword Art Online), V1 to V3, breaking the word ----------
   Retimed to about the old break's 2.6 s (the source runs 4.4 to 6 s): each
   phase is shorter and the pieces fly a little faster, in the same order. */
const V1B=.7;                       // V1: the word bursts (source 1.55)
const GB=.7;                        // V2: the word cracks open (source .6)
const DU=.5,DH=.15,DD=1;            // V3: scan up, hold, sweep down (source 1, .3, 2.4)
function scanY(E,t){const b=E.b;return t<DU?lerp(b.bot,b.top,eo(t/DU)):t<DU+DH?b.top:lerp(b.top,b.bot,cl((t-DU-DH)/DD))}
const SA=[
{name:'Polygon shatter',desc:'BREAK flickers, flashes white and bursts into drifting blue polygons, the classic defeat shatter.',len:2.8,trail:.5,
init(E){const m=E.m=wordMask();E.cx=m.cx;E.cy=m.cy;wordPics(E,m);E.glo=tint(m.cv,'#3fc8ff',S*.05);E.wht=tint(m.cv,'#e8fbff',S*.03)},
tick(E,t,dt){const m=E.m;if(t<V1B-.1)emit(40,dt,()=>add({k:'sq',c:'#9feaff',s:R(1.5,3),x:R(m.x0,m.x1),y:R(m.y0,m.y1),vy:-R(30,80),life:R(.4,.8),a:.7}));
 /* By word, not by letter: the source's own shard size (S/34, ~27px) laid
    over the whole word, a cell kept if any of it touches a letter, and each
    shard carries its piece of the word -- so BREAK goes as one pane rather
    than each letter crumbling into dust along its outline. */
 if(at(E,'s',t>V1B)){const c=Math.max(7,S/34|0),cx=E.cx,my=E.cy,inCell=(x,y)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++)if(m.hit(x+c*(i+.5)/4,y+c*(j+.5)/4))return true;return false};
  const x00=cx-Math.ceil((cx-m.x0)/c)*c,y00=my-Math.ceil((my-m.y0)/c)*c;
  for(let y=y00;y<m.y1;y+=c)for(let x=x00;x<m.x1;x+=c){if(!inCell(x,y))continue;for(const[tri,ox,oy]of[[[0,0,c,0,0,c],c/3,c/3],[[c,0,c,c,0,c],2*c/3,2*c/3]]){const px=x+ox,py=y+oy;const v=tri.map((q,j)=>q-(j%2?oy:ox)),dx=px-cx,dy=py-my,L=Math.hypot(dx,dy)||1,sp=R(60,240);add({k:'sh',v,s:1,s1:.4,x:px,y:py,vx:dx/L*sp+R(-30,30),vy:dy/L*sp*.6-R(60,180),ay:-25,dr:1.1,vr:R(-4.5,4.5),vf:R(-6,6),fl:R(0,3),life:R(1,1.9),fi:.01,fo:.55,c:'#e8fbff',c2:'rgba(110,215,255,.55)',dl:R(0,.05),img:E.img,ix:px,iy:py,ir:c})}}
  for(let i=0;i<70;i++)add({k:'tw',c:'#bff6ff',s:R(1.5,3.5),x:R(m.x0,m.x1),y:R(m.y0,m.y1),vx:R(-80,80),vy:-R(30,160),dr:1.5,life:R(.4,.9),rot:R(0,9)})}},
under(E,t){if(t>=V1B)return;const fl=t>.15&&t<.45&&Math.random()<.16,a=cl(t/.15)*(fl?.35:.9),dx=fl?R(-8,8):0;wordSplit(E,a*.55,dx);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a;ctx.drawImage(E.glo,dx,0,W,H);ctx.globalCompositeOperation='source-over';ctx.drawImage(E.img,dx,0,W,H);const w=cl((t-.45)/.25);if(w>0){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=w;ctx.drawImage(E.wht,0,0,W,H)}},
top(E,t){const k=cl((t-V1B)/.4),r=E.m.w*.5;if(k>0&&k<1){glow(E.cx,E.cy,r*(.5+k*.6),'#bff6ff',(1-k)*.9,true);ring(E.cx,E.cy,r*(.2+eo(k)*.8),3*(1-k)+.5,'#bff6ff',1-k)}}},

{name:'Glass burst',desc:'BREAK cracks and explodes; shards tumble, catch the light and pop into sparkles.',len:2.6,trail:.5,
init(E){const m=E.m=wordMask();E.cx=m.cx;E.cy=m.cy;wordPics(E,m);E.glo=tint(m.cv,'#5fd8ff',S*.04);E.pts=m.pts(Math.max(2,m.fs/30|0));
 E.cr=[];for(let i=0;i<9;i++){const a=i/9*TAU+R(-.2,.2);E.cr.push([a,R(.45,.7),a+R(.12,.3),R(.85,1.1)])}},
tick(E,t){if(at(E,'b',t>GB)){shake(E,.25,7);const n=Math.max(140,Math.min(320,E.pts.length/3|0));for(let i=0;i<n;i++){const q=PK(E.pts)||[E.cx,E.cy],a=Math.atan2(q[1]-E.cy,q[0]-E.cx)+R(-.6,.6),v=R(.25,1.3)*S*1.3;add({k:'sh',v:shardV(S*R(.012,.045),RI(3,4)),s:1,x:q[0],y:q[1],vx:Math.cos(a)*v,vy:Math.sin(a)*v-R(0,S*.5),ay:S*1.1,dr:2,vr:R(-9,9),vf:R(-12,12),fl:R(0,3),life:R(.6,1.3),fi:.01,fo:.2,c:'#effcff',c2:'rgba(140,225,255,.5)',end:popFn})}for(let i=0;i<70;i++){const a=R(0,TAU),v=R(.5,1.6)*S;add({k:'st',c:PK(['#ffffff','#9feaff']),s:R(1,2),x:E.cx,y:E.cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,dr:3.5,life:R(.3,.6),len:.05})}}},
under(E,t){if(t>GB)return;const k=t/GB,{cx,cy}=E,m=E.m,rx=m.w*.55,ry=m.h*.75,q=Math.sin(t*40)*k*2.5;glow(cx,cy,rx*(.9+k*.3),'#5fd8ff',.3+.5*k,false);
 wordSplit(E,(.3+.5*k)*.6,q);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.3+.5*k;ctx.drawImage(E.glo,q,0,W,H);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=cl(.55+.45*k);ctx.drawImage(E.img,q,0,W,H);
 if(k>.35){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=cl((k-.35)*2);ctx.strokeStyle='#e8fbff';ctx.lineWidth=1.5;ctx.beginPath();for(const[a,l1,a2,l2]of E.cr){ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(a)*rx*l1,cy+Math.sin(a)*ry*l1);ctx.lineTo(cx+Math.cos(a2)*rx*l2,cy+Math.sin(a2)*ry*l2)}ctx.stroke()}},
top(E,t){const k=cl((t-GB)/.45);if(k>0&&k<1){glow(E.cx,E.cy,S*(.2+.3*k),'#ffffff',1-k,true);ring(E.cx,E.cy,eo(k)*S*.7,5*(1-k)+.5,'#bff6ff',1-k)}}},

{name:'Data dissolve',desc:'BREAK materialises under a scan beam, then the beam sweeps back down and breaks it into data.',len:2.7,trail:.4,
init(E){const m=wordMask(),pad=m.fs*.15;E.b={cx:m.cx,cy:m.cy,h:m.h,w:m.w,top:m.y0-pad,bot:m.y1+pad};E.img=wordImg(m);E.st=Math.max(3,m.fs/20|0);E.pts=m.pts(E.st).sort((a,b)=>a[1]-b[1]);E.pi=0},
tick(E,t){if(t<DU+DH)return;const y=scanY(E,t);while(E.pi<E.pts.length&&E.pts[E.pi][1]<y){const q=E.pts[E.pi++];add({k:Math.random()<.7?'sq':'g',c:PK(['#7fe6ff','#ffffff','#3aa8ff','#bff6ff']),s:R(1.5,E.st*.9),x:q[0],y:q[1],vx:R(10,80),vy:-R(25,120),ay:-25,vr:R(-4,4),life:R(.6,1.1),fi:.01,fo:.7,a:.9,fn:wob})}},
under(E,t){const b=E.b,y=scanY(E,t);if(y<b.bot){ctx.save();ctx.beginPath();ctx.rect(0,y,W,b.bot-y);ctx.clip();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.drawImage(E.img,0,0,W,H);ctx.globalAlpha=.12;ctx.fillStyle='#000';for(let yy=b.top+((t*40)%4);yy<b.bot;yy+=4)ctx.fillRect(b.cx-b.w*.6,yy,b.w*1.2,1.5);ctx.restore()}
 if(t<DU||(t>DU+DH&&t<DU+DH+DD+.05)){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.9;ctx.drawImage(spr('#5fe3ff',0),b.cx-b.w*.65,y-S*.03,b.w*1.3,S*.06);ctx.fillStyle='#e8fbff';ctx.fillRect(b.cx-b.w*.56,y-1,b.w*1.12,2)}}},
];

/* Which effect is which, for the Boss break page. `hit` is the second the
   break lands, when js/practice.js shakes the layout (none: no impact). */
const FX=[
  {id:'v1',fx:SA[0],hit:V1B,hint:'BREAK bursts into blue polygons'},
  {id:'v2',fx:SA[1],hit:GB,hint:'BREAK cracks and explodes into glass'},
  {id:'v3',fx:SA[2],hit:null,hint:'a scan beam breaks BREAK into data'}
];

/* ---------- engine (from Anime Particle FX, played once over the page) ---------- */
const SA_BG='4,9,18';          // the Shards set's stage colour, #040912
const DIM=.6;                  // how much of it is laid over the page
const BUDGET=2600000;          // device pixels per canvas; past this a little softer

function start(x,y){P.length=0;E={ox:x??W/2,oy:y??H/2,shk:0};T=0;BX=BY=0;tctx.setTransform(1,0,0,1,0,0);tctx.clearRect(0,0,tcv.width,tcv.height);ctx=vctx;try{cur.init&&cur.init(E)}catch(err){console.error(err)}}
function step(dt){T+=dt;if(cur.len&&T>cur.len){stop();return}
 if(E.shk>0){E.shk-=dt;const m=E.shm*Math.max(0,E.shk)/E.sh0;BX=R(-m,m);BY=R(-m,m)}else{BX=0;BY=0}
 try{cur.tick&&cur.tick(E,T,dt);stepP(dt);
  /* was: fill the stage with the set's colour. Here: clear, and lay that
     colour over the page, fading in over a quarter second and out at the end. */
  ctx=vctx;ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.clearRect(0,0,cv.width,cv.height);
  const dim=dimOn?DIM*cl(Math.min(T/.2,(cur.len-T)/.45)):0;if(dim>0){ctx.fillStyle=`rgba(${SA_BG},${dim})`;ctx.fillRect(0,0,cv.width,cv.height)}
  base();
  cur.under&&cur.under(E,T);
  ctx=tctx;ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='destination-out';ctx.globalAlpha=cur.trail??.35;ctx.fillStyle='#000';ctx.fillRect(0,0,tcv.width,tcv.height);base();drawP();
  ctx=vctx;ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1;ctx.drawImage(tcv,0,0);base();
  cur.top&&cur.top(E,T)}catch(err){if(!cur._err){cur._err=1;console.error(err)}}
 if(!cv)return;
 ctx=vctx;ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.shadowBlur=0;
 /* The last half second the whole layer fades, so nothing still drifting is cut off. */
 cv.style.opacity=String(cl((cur.len-T)/.4))}
function frame(now){raf=0;if(!cv)return;if(!cv.isConnected||(guard&&!guard.isConnected)){stop();return}
 const dt=Math.min(.05,Math.max(0,(now-(last||now))/1000));last=now;step(dt);if(cv)raf=requestAnimationFrame(frame)}

function onRoute(){stop()}
/** Take the effect off the page, if one is playing. */
function stop(){if(raf)cancelAnimationFrame(raf);raf=0;window.removeEventListener('hashchange',onRoute);
 if(cv&&cv.parentNode)cv.parentNode.removeChild(cv);cv=vctx=tcv=tctx=null;ctx=null;P.length=0;E={};cur=null;guard=null}

/**
 * Play one effect over the whole page.
 * @param {string} id   'v1' | 'v2' | 'v3' (anything else plays v1)
 * @param {{shake?:boolean, dim?:boolean, guard?:Element, x?:number, y?:number}} [o]
 *   dim: lay the set's dark blue over the page (the Boss break page's "Darken screen").
 *   guard: stop if this element leaves the page (the boss bar it belongs to).
 * @returns {{hit:number|null, len:number}|null} when the break lands and how long it runs
 */
function play(id,o={}){
  const f=FX.find(x=>x.id===id)||FX[0];
  stop();
  const w=window.innerWidth,h=window.innerHeight;if(w<2||h<2)return null;
  W=w;H=h;S=Math.min(W,H);D=Math.min(1.5,window.devicePixelRatio||1,Math.sqrt(BUDGET/(W*H)));
  cv=document.createElement('canvas');cv.id='boss-shatter-overlay';cv.className='boss-shatter-overlay';cv.setAttribute('aria-hidden','true');
  tcv=document.createElement('canvas');
  cv.width=tcv.width=Math.round(W*D);cv.height=tcv.height=Math.round(H*D);
  vctx=cv.getContext('2d');tctx=tcv.getContext('2d');
  document.body.appendChild(cv);
  cur=f.fx;cur._err=0;shakeOn=o.shake!==false;dimOn=o.dim!==false;guard=o.guard||null;
  start(o.x,o.y);
  window.addEventListener('hashchange',onRoute);
  last=0;raf=requestAnimationFrame(frame);
  return{hit:f.hit,len:cur.len};
}

window.BossBreakFx={
  /** V1 to V3, for the Boss break page. */
  variants:FX.map((x,i)=>({id:x.id,v:'V'+(i+1),name:x.fx.name,hint:x.hint,desc:x.fx.desc})),
  play,
  stop,
  playing:()=>!!cv,
  /* For tools/test-boss-break-fx.js: run the open effect n seconds without the frame loop. */
  _step:sec=>{for(let i=0;i<Math.round(sec*60)&&cv;i++)step(1/60)},
  _count:()=>P.length,
  _shift:()=>Math.max(Math.abs(BX),Math.abs(BY))
};
})();
