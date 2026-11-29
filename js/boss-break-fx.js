/* ============================================================
   BOSS-BREAK-FX.JS — what the screen does when the boss bar hits zero
   ------------------------------------------------------------
   The Shards set (Sword Art Online) from "Anime Particle FX.html", V1 to V3:
     v1 Polygon shatter   an avatar flickers, flashes white, bursts into polygons
     v2 Glass burst       a crystal pane cracks and explodes into shards
     v3 Data dissolve     a crystal forms under a scan beam, then breaks into data
   The drawing kit and the three effects below are the original code. Only the
   stage around them changed:

   - It is one IIFE, so its short names (W, H, R, ctx, add, glow ...) stay out
     of the app's one shared global scope. BossBreakFx is all it adds.
   - The stage is a full-screen canvas over the page (#boss-shatter-overlay,
     pointer-events: none, so the attempt stays usable). In place of the set's
     solid background it lays the set's colour over the page at 60% and lifts
     it again at the end.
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
let raf=0,last=0,guard=null,shakeOn=true;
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
case'sh':{const v=p.v,f=Math.cos(p.fl);tf(p.x,p.y,p.rot,(Math.abs(f)<.06?.06:f)*s,s);ctx.beginPath();ctx.moveTo(v[0],v[1]);for(let j=2;j<v.length;j+=2)ctx.lineTo(v[j],v[j+1]);ctx.closePath();const gl=Math.abs(Math.sin(p.fl))**8;ctx.fillStyle=p.c2||'rgba(130,225,255,.5)';ctx.globalAlpha=al*(.45+.55*gl);ctx.fill();ctx.globalAlpha=al;ctx.strokeStyle=p.c;ctx.lineWidth=1/Math.max(.3,s);ctx.stroke();base();break}
}}ctx.globalAlpha=1}
function emit(r,dt,f){let n=r*dt;while(n>=1||Math.random()<n){f();n--}}
const at=(E,k,c)=>{if(c&&!E['_'+k]){E['_'+k]=1;return true}return false};
function shake(E,d,m){if(!shakeOn)return;E.shk=d;E.sh0=d;E.shm=m}  // off with the Boss break page's "No shake"
const prog=(t,t0,d1,d2)=>({h:eo(cl((t-t0)/d1)),tl:eo(cl((t-t0-d1*.4)/d2)),on:t>t0});
const ptAt=(pts,k)=>pts[Math.min(pts.length-1,Math.round(cl(k)*(pts.length-1)))];
function ring(x,y,r,w,c,a,sy=1){if(a<=0||r<=0)return;ctx.globalCompositeOperation='lighter';ctx.globalAlpha=cl(a);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.ellipse(x,y,r,r*sy,0,0,TAU);ctx.stroke()}
function glow(x,y,r,c,a,hot){if(a<=0||r<=0)return;ctx.globalCompositeOperation='lighter';ctx.globalAlpha=cl(a);ctx.drawImage(spr(c,hot),x-r,y-r,r*2,r*2)}
function gtext(s,x,y,z,wt,fam,c,a,sp){if(a<=0)return;ctx.save();ctx.font=`${wt} ${Math.round(z)}px ${fam}`;ctx.textAlign='center';ctx.textBaseline='middle';if(sp&&'letterSpacing'in ctx){ctx.letterSpacing=sp+'px';x+=sp/2}ctx.globalCompositeOperation='lighter';ctx.shadowColor=c;ctx.shadowBlur=z*.4*D;ctx.globalAlpha=cl(a*.85);ctx.fillStyle=c;ctx.fillText(s,x,y);ctx.shadowBlur=0;ctx.globalAlpha=cl(a);ctx.fillStyle='rgba(255,255,255,.82)';ctx.fillText(s,x,y);ctx.restore()}
function slash(x,y,a,L,g,w,c,al){if(al<=0||g<=0)return;const dx=Math.cos(a),dy=Math.sin(a),nx=-dy,ny=dx,x0=x-dx*L/2,y0=y-dy*L/2,x1=x0+dx*L*g,y1=y0+dy*L*g,mx=(x0+x1)/2,my=(y0+y1)/2;ctx.globalCompositeOperation='lighter';for(const[cc,wm,am]of[[c,2.6,.3],[c,1.3,.75],['#ffffff',.45,1]]){ctx.globalAlpha=cl(al*am);ctx.fillStyle=cc;ctx.beginPath();ctx.moveTo(x0,y0);ctx.quadraticCurveTo(mx+nx*w*wm,my+ny*w*wm,x1,y1);ctx.quadraticCurveTo(mx+nx*w*wm*.2,my+ny*w*wm*.2,x0,y0);ctx.fill()}}
function ribbon(pts,h,tl,w,lay,al){const n=pts.length-1,i0=Math.floor(cl(tl)*n),i1=Math.min(n,Math.ceil(cl(h)*n));if(i1-i0<2||al<=0)return;const Q=[];for(let i=i0;i<=i1;i++){const k=(i-i0)/(i1-i0),pr=Math.sin(Math.PI*k**1.3),a=pts[Math.max(0,i-1)],b=pts[Math.min(n,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1;Q.push([pts[i][0],pts[i][1],-dy/d*pr,dx/d*pr])}ctx.globalCompositeOperation='lighter';for(const[c,wm,am]of lay){const hw=w*wm/2;ctx.globalAlpha=cl(al*am);ctx.fillStyle=c;ctx.beginPath();for(let j=0;j<Q.length;j++){const q=Q[j];j?ctx.lineTo(q[0]+q[2]*hw,q[1]+q[3]*hw):ctx.moveTo(q[0]+q[2]*hw,q[1]+q[3]*hw)}for(let j=Q.length-1;j>=0;j--){const q=Q[j];ctx.lineTo(q[0]-q[2]*hw,q[1]-q[3]*hw)}ctx.closePath();ctx.fill()}}
function bolt(x1,y1,x2,y2,disp,depth){let pts=[[x1,y1],[x2,y2]];for(let d=0;d<depth;d++){const np=[pts[0]];for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,o=R(-1,1)*disp;np.push([(a[0]+b[0])/2-dy/L*o,(a[1]+b[1])/2+dx/L*o],b)}pts=np;disp*=.55}return pts}
function strokePts(pts,c,w,a){if(a<=0)return;ctx.strokeStyle=c;ctx.lineWidth=w;ctx.globalAlpha=cl(a);ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1]);ctx.stroke()}
function hexPath(x,y,r,rot,n=6){ctx.beginPath();for(let i=0;i<n;i++){const a=rot+i/n*TAU;i?ctx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r):ctx.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}ctx.closePath()}
function shardV(r,n){const v=[],a0=R(0,TAU);for(let i=0;i<n;i++){const a=a0+i/n*TAU+R(-.4,.4),rr=r*R(.5,1.1);v.push(Math.cos(a)*rr,Math.sin(a)*rr)}return v}
function pillar(x,y,w,h,c,a){if(w<.5||h<1||a<=0)return;ctx.globalCompositeOperation='lighter';ctx.globalAlpha=cl(a);const g=ctx.createLinearGradient(0,y-h,0,y);g.addColorStop(0,rgba(c,0));g.addColorStop(.7,rgba(c,.55));g.addColorStop(1,rgba(c,.9));ctx.fillStyle=g;ctx.fillRect(x-w,y-h,w*2,h);const g2=ctx.createLinearGradient(0,y-h,0,y);g2.addColorStop(0,'rgba(255,250,235,0)');g2.addColorStop(1,'rgba(255,250,235,.85)');ctx.fillStyle=g2;ctx.fillRect(x-w*.22,y-h,w*.44,h);glow(x,y,w*3,c,a*.8,true)}
function eye(x,y,z,c,a,fl){if(a<=0)return;glow(x,y,z*(1.7+fl*4),c,a*.3+fl*.6,false);ctx.globalAlpha=cl(a);ctx.drawImage(spr(c,1),x-z*1.8,y-z*.65,z*3.6,z*1.3);ctx.drawImage(spr('#ffffff',1),x-z*.9,y-z*.35,z*1.8,z*.7)}
function shuriken(x,y,z,rot){ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;tf(x,y,rot,1,1);ctx.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?z*.28:z;i?ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r):ctx.moveTo(r,0)}ctx.closePath();const g=ctx.createLinearGradient(-z,-z,z,z);g.addColorStop(0,'#f4f8ff');g.addColorStop(.5,'#8a96ad');g.addColorStop(1,'#2b3244');ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=1;ctx.stroke();ctx.fillStyle='#0b0d14';ctx.beginPath();ctx.arc(0,0,z*.12,0,TAU);ctx.fill();base()}
function poly(g,pts){g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(const q of pts)g.lineTo(q[0],q[1]);g.closePath();g.fill()}
/* a generic armoured swordsman silhouette, h tall, standing on by */
function figure(g,cx,by,h,sword){const u=h/100,X=x=>cx+x*u,Y=y=>by-y*u;
 g.beginPath();g.ellipse(X(0),Y(91),6.2*u,7.6*u,0,0,TAU);g.fill();
 poly(g,[[X(-4),Y(85)],[X(4),Y(85)],[X(4.5),Y(80)],[X(-4.5),Y(80)]]);
 poly(g,[[X(-19),Y(80)],[X(19),Y(80)],[X(21),Y(74)],[X(11),Y(48)],[X(-11),Y(48)],[X(-21),Y(74)]]);
 poly(g,[[X(-11),Y(50)],[X(-1),Y(50)],[X(-5),Y(0)],[X(-14),Y(0)]]);
 poly(g,[[X(1),Y(50)],[X(11),Y(50)],[X(15),Y(0)],[X(6),Y(0)]]);
 poly(g,[[X(-18),Y(79)],[X(-12),Y(74)],[X(-20),Y(44)],[X(-26),Y(46)]]);
 poly(g,[[X(18),Y(79)],[X(12),Y(74)],[X(21),Y(46)],[X(27),Y(48)]]);
 poly(g,[[X(-13),Y(52)],[X(13),Y(52)],[X(18),Y(12)],[X(10),Y(20)],[X(5),Y(9)],[X(0),Y(18)],[X(-6),Y(8)],[X(-11),Y(19)],[X(-18),Y(12)]]);
 if(sword){poly(g,[[X(22.5),Y(50)],[X(26),Y(50)],[X(32),Y(3)],[X(30.5),Y(0)]]);poly(g,[[X(18.5),Y(52)],[X(30),Y(52)],[X(30),Y(49)],[X(18.5),Y(49)]])}
 return{eyes:[[X(-2.4),Y(91.5)],[X(2.4),Y(91.5)]]}}
function crystal(g,cx,cy,w,h,col){const A=[cx,cy-h/2],UL=[cx-w/2,cy-h*.12],LL=[cx-w*.3,cy+h*.22],B=[cx,cy+h/2],LR=[cx+w*.3,cy+h*.22],UR=[cx+w/2,cy-h*.12],C=[cx+w*.06,cy-h*.02];const F=[[[A,UL,C],'#9ff0ff'],[[A,C,UR],'#d8fbff'],[[UL,LL,B,C],'#3a9ef0'],[[C,B,LR,UR],'#62d2ff']];for(const[v,c]of F){g.fillStyle=col?c:'#ffffff';poly(g,v)}if(col){g.strokeStyle='rgba(235,253,255,.9)';g.lineWidth=1.5;g.lineJoin='round';for(const[v]of F){g.beginPath();g.moveTo(v[0][0],v[0][1]);for(const q of v)g.lineTo(q[0],q[1]);g.closePath();g.stroke()}}}
function crystalImg(cx,cy,w,h){const o=cvs(W*D,H*D),g=o.getContext('2d');g.scale(D,D);g.shadowColor='#3fc8ff';g.shadowBlur=S*.06*D;crystal(g,cx,cy,w,h,true);g.shadowBlur=0;crystal(g,cx,cy,w,h,true);return o}
function mask(draw){const o=cvs(W,H),g=o.getContext('2d',{willReadFrequently:true});g.fillStyle='#ffffff';const info=draw(g)||{},w=o.width,h=o.height,d=g.getImageData(0,0,w,h).data;info.cv=o;info.hit=(x,y)=>{x=x|0;y=y|0;return x>=0&&y>=0&&x<w&&y<h&&d[(y*w+x)*4+3]>110};info.pts=st=>{const r=[];let row=0;for(let y=0;y<h;y+=st,row++)for(let x=(row&1)*st/2;x<w;x+=st)if(d[((y|0)*w+(x|0))*4+3]>110)r.push([x,y]);return r};return info}
function tint(src,c,blur){const o=cvs(src.width,src.height),g=o.getContext('2d');if(blur){g.shadowColor=c;g.shadowBlur=blur}g.drawImage(src,0,0);g.globalCompositeOperation='source-in';g.fillStyle=c;g.fillRect(0,0,o.width,o.height);return o}

/* ---------- particle behaviours the three effects use ---------- */
function popFn(p){for(let i=0;i<4;i++)add({k:'tw',c:'#bff6ff',s:R(1.2,2.6),x:p.x,y:p.y,vx:R(-40,40),vy:R(-50,20),dr:3,life:R(.35,.7),rot:R(0,9)})}
function wob(p,dt){p.vx+=Math.sin(p.t*7+p.y*.05)*30*dt}
function scanY(E,t){const b=E.b;return t<1?lerp(b.bot,b.top,eo(t)):t<1.3?b.top:lerp(b.top,b.bot,cl((t-1.3)/2.4))}

/* ---------- SHARDS (Sword Art Online), V1 to V3 ---------- */
const SA=[
{name:'Polygon shatter',desc:'An avatar flickers, flashes white and bursts into drifting blue polygons, the classic defeat shatter.',len:6,trail:.5,
init(E){E.h=Math.min(H*.66,S*.72);E.by=H*.5+E.h*.5;E.cx=cl(E.ox,E.h*.35,W-E.h*.35);const m=E.m=mask(g=>figure(g,E.cx,E.by,E.h,true));E.img=tint(m.cv,'#3fc8ff',S*.05);E.wht=tint(m.cv,'#e8fbff',S*.03)},
tick(E,t,dt){const{h,by,cx}=E;if(t<1.5)emit(30,dt,()=>add({k:'sq',c:'#9feaff',s:R(1.5,3),x:cx+R(-h*.25,h*.25),y:by-R(0,h),vy:-R(20,60),life:R(.6,1.2),a:.7}));
 if(at(E,'s',t>1.55)){const c=Math.max(7,S/34|0),my=by-h*.55;for(let y=by-h*1.02;y<by;y+=c)for(let x=cx-h*.4;x<cx+h*.4;x+=c){for(const[tri,ox,oy]of[[[0,0,c,0,0,c],c/3,c/3],[[c,0,c,c,0,c],2*c/3,2*c/3]]){const px=x+ox,py=y+oy;if(!E.m.hit(px,py))continue;const v=tri.map((q,j)=>q-(j%2?oy:ox)),dx=px-cx,dy=py-my,L=Math.hypot(dx,dy)||1,sp=R(30,150);add({k:'sh',v,s:1,s1:.4,x:px,y:py,vx:dx/L*sp+R(-20,20),vy:dy/L*sp*.6-R(40,130),ay:-25,dr:.9,vr:R(-3.5,3.5),vf:R(-5,5),fl:R(0,3),life:R(1.6,3.3),fi:.01,fo:.55,c:'#e8fbff',c2:'rgba(110,215,255,.55)',dl:R(0,.06)})}}
  for(let i=0;i<70;i++)add({k:'tw',c:'#bff6ff',s:R(1.5,3.5),x:cx+R(-h*.3,h*.3),y:by-R(0,h),vx:R(-60,60),vy:-R(20,120),dr:1.5,life:R(.6,1.4),rot:R(0,9)})}},
under(E,t){if(t>=1.55)return;const fl=t>.45&&t<1.05&&Math.random()<.16;ctx.globalCompositeOperation='lighter';ctx.globalAlpha=cl(t/.4)*(fl?.35:.9);ctx.drawImage(E.img,fl?R(-8,8):0,0,W,H);const w=cl((t-1.05)/.45);if(w>0){ctx.globalAlpha=w;ctx.drawImage(E.wht,0,0,W,H)}},
top(E,t){const k=cl((t-1.55)/.45);if(k>0&&k<1){glow(E.cx,E.by-E.h*.5,E.h*(.5+k*.6),'#bff6ff',(1-k)*.9,true);ring(E.cx,E.by-E.h*.5,E.h*(.2+eo(k)*.8),3*(1-k)+.5,'#bff6ff',1-k)}}},

{name:'Glass burst',desc:'A crystal pane cracks and explodes; shards tumble, catch the light and pop into sparkles.',len:4.4,trail:.5,
init(E){E.cx=E.ox;E.cy=E.oy;E.r=S*.13},
tick(E,t){if(at(E,'b',t>.6)){shake(E,.25,7);for(let i=0;i<140;i++){const a=R(0,TAU),v=R(.25,1.3)*S*1.3;add({k:'sh',v:shardV(S*R(.012,.045),RI(3,4)),s:1,x:E.cx+R(-E.r*.5,E.r*.5),y:E.cy+R(-E.r*.5,E.r*.5),vx:Math.cos(a)*v,vy:Math.sin(a)*v-R(0,S*.5),ay:S*1.1,dr:2,vr:R(-9,9),vf:R(-12,12),fl:R(0,3),life:R(.9,2.1),fi:.01,fo:.2,c:'#effcff',c2:'rgba(140,225,255,.5)',end:popFn})}for(let i=0;i<70;i++){const a=R(0,TAU),v=R(.5,1.6)*S;add({k:'st',c:PK(['#ffffff','#9feaff']),s:R(1,2),x:E.cx,y:E.cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,dr:3.5,life:R(.3,.6),len:.05})}}},
under(E,t){if(t>.6)return;const k=t/.6,{cx,cy,r}=E;glow(cx,cy,r*(2+k),'#5fd8ff',.3+.5*k,false);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.3+.5*k;ctx.fillStyle='rgba(120,215,255,.35)';ctx.strokeStyle='#e8fbff';ctx.lineWidth=1.5;hexPath(cx,cy,r*(1-.05*Math.sin(t*40)*k),t*.4);ctx.fill();ctx.stroke();
 if(k>.35){ctx.globalAlpha=cl((k-.35)*2);ctx.beginPath();for(let i=0;i<7;i++){const a=i/7*TAU+.3;ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(a)*r*.55,cy+Math.sin(a)*r*.55);ctx.lineTo(cx+Math.cos(a+.25)*r*.92,cy+Math.sin(a+.25)*r*.92)}ctx.stroke()}},
top(E,t){const k=cl((t-.6)/.5);if(k>0&&k<1){glow(E.cx,E.cy,S*(.2+.3*k),'#ffffff',1-k,true);ring(E.cx,E.cy,eo(k)*S*.7,5*(1-k)+.5,'#bff6ff',1-k)}}},

{name:'Data dissolve',desc:'A crystal materialises under a scan beam, then the beam sweeps back down and breaks it into data.',len:5.6,trail:.4,
init(E){const h=Math.min(H*.74,S*.8),w=h*.52;E.b={cx:E.ox,cy:H/2,h,w,top:H/2-h/2-6,bot:H/2+h/2+6};const m=mask(g=>crystal(g,E.ox,H/2,w,h,false));E.img=crystalImg(E.ox,H/2,w,h);E.st=Math.max(4,S/95|0);E.pts=m.pts(E.st).sort((a,b)=>a[1]-b[1]);E.pi=0},
tick(E,t){if(t<1.3)return;const y=scanY(E,t);while(E.pi<E.pts.length&&E.pts[E.pi][1]<y){const q=E.pts[E.pi++];add({k:Math.random()<.7?'sq':'g',c:PK(['#7fe6ff','#ffffff','#3aa8ff','#bff6ff']),s:R(1.5,E.st*.9),x:q[0],y:q[1],vx:R(5,50),vy:-R(15,80),ay:-25,vr:R(-4,4),life:R(.9,1.9),fi:.01,fo:.7,a:.9,fn:wob})}},
under(E,t){const b=E.b,y=scanY(E,t);if(y<b.bot){ctx.save();ctx.beginPath();ctx.rect(0,y,W,b.bot-y);ctx.clip();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.drawImage(E.img,0,0,W,H);ctx.globalAlpha=.12;ctx.fillStyle='#000';for(let yy=b.top+((t*40)%4);yy<b.bot;yy+=4)ctx.fillRect(b.cx-b.w*.6,yy,b.w*1.2,1.5);ctx.restore()}
 if(t<1||(t>1.3&&t<3.75)){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.9;ctx.drawImage(spr('#5fe3ff',0),b.cx-b.w*1.1,y-S*.03,b.w*2.2,S*.06);ctx.fillStyle='#e8fbff';ctx.fillRect(b.cx-b.w*.8,y-1,b.w*1.6,2)}}},
];

/* Which effect is which, for the Boss break page. `hit` is the second the
   break lands, when js/practice.js shakes the layout (none: no impact). */
const FX=[
  {id:'v1',fx:SA[0],hit:1.55,hint:'the avatar bursts into blue polygons'},
  {id:'v2',fx:SA[1],hit:.6,hint:'a crystal pane cracks and explodes'},
  {id:'v3',fx:SA[2],hit:null,hint:'a scan beam breaks a crystal into data'}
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
  const dim=DIM*cl(Math.min(T/.25,(cur.len-T)/.6));if(dim>0){ctx.fillStyle=`rgba(${SA_BG},${dim})`;ctx.fillRect(0,0,cv.width,cv.height)}
  base();
  cur.under&&cur.under(E,T);
  ctx=tctx;ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='destination-out';ctx.globalAlpha=cur.trail??.35;ctx.fillStyle='#000';ctx.fillRect(0,0,tcv.width,tcv.height);base();drawP();
  ctx=vctx;ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1;ctx.drawImage(tcv,0,0);base();
  cur.top&&cur.top(E,T)}catch(err){if(!cur._err){cur._err=1;console.error(err)}}
 if(!cv)return;
 ctx=vctx;ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.shadowBlur=0;
 /* The last half second the whole layer fades, so nothing still drifting is cut off. */
 cv.style.opacity=String(cl((cur.len-T)/.5))}
function frame(now){raf=0;if(!cv)return;if(!cv.isConnected||(guard&&!guard.isConnected)){stop();return}
 const dt=Math.min(.05,Math.max(0,(now-(last||now))/1000));last=now;step(dt);if(cv)raf=requestAnimationFrame(frame)}

function onRoute(){stop()}
/** Take the effect off the page, if one is playing. */
function stop(){if(raf)cancelAnimationFrame(raf);raf=0;window.removeEventListener('hashchange',onRoute);
 if(cv&&cv.parentNode)cv.parentNode.removeChild(cv);cv=vctx=tcv=tctx=null;ctx=null;P.length=0;E={};cur=null;guard=null}

/**
 * Play one effect over the whole page.
 * @param {string} id   'v1' | 'v2' | 'v3' (anything else plays v1)
 * @param {{shake?:boolean, guard?:Element, x?:number, y?:number}} [o]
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
  cur=f.fx;cur._err=0;shakeOn=o.shake!==false;guard=o.guard||null;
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
