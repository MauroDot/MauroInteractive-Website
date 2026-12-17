/* Living Valley / Worldweaver. Original procedural art; no assets or network. */
const livingValley=(()=>{
 const themes=[
 ['#090c24','#292450','#5a456d','#110e23','#4f4b82','#b5a5e5','#78ddbd','#ffb8d4','#4e857b','#dfa5fd'],
 ['#030f20','#133b50','#406868','#051622','#257385','#83e5e6','#abedba','#a2cfff','#46817e','#74eaff'],
 ['#180e26','#633551','#c08070','#221426','#905669','#ffc28b','#c6ecad','#ffd5a9','#6c9277','#ffddbd']
 ];
 let W=1,H=1,C=themes[0],strokes=[],blooms=[],weave=true,particles=[],birds=[];
 let panoramaPhase=0,creeks=[];
 const creekZone=.64;
 const lim=(v,a,b)=>Math.max(a,Math.min(b,v)), smooth=v=>{v=lim(v,0,1);return v*v*(3-2*v)};
 function rnd(s){return ((Math.sin(s*127.1+73.7)*43758.5453)%1+1)%1}
 function grad(g,x0,y0,x1,y1,stops){const a=g.createLinearGradient(x0,y0,x1,y1);for(const [p,c] of stops)a.addColorStop(p,c);return a;}
 function base(g,w,h,p){
  W=w;H=h;C=themes[p]||themes[0];
  g.fillStyle=grad(g,0,0,0,H,[[0,C[0]],[.55,C[1]],[.72,C[2]],[1,C[3]]]);g.fillRect(0,0,W,H);
  const m=Math.min(W,H),cx=W*.72,cy=H*.225,r=m*.053;
  const halo=g.createRadialGradient(cx,cy,r*.22,cx,cy,r*3.5);halo.addColorStop(0,C[5]+'70');halo.addColorStop(1,C[5]+'00');
  g.fillStyle=halo;g.fillRect(cx-r*3.5,cy-r*3.5,r*7,r*7);
  g.fillStyle=C[7];g.beginPath();g.arc(cx,cy,r,0,Math.PI*2);g.fill();
  g.save();g.globalAlpha=.87;g.fillStyle=C[0];g.beginPath();g.arc(cx+r*.34,cy-r*.2,r*.89,0,Math.PI*2);g.fill();g.restore();
  for(let i=0;i<110;i++){const x=rnd(i+70)*W,y=rnd(i+200)*H*.56;g.globalAlpha=.16+rnd(i+400)*.51;g.fillStyle=i%5?C[5]:C[7];g.beginPath();g.arc(x,y,.28+rnd(i+670)*1.12,0,Math.PI*2);g.fill()}g.globalAlpha=1;
  for(let row=0;row<4;row++){
   g.beginPath();for(let i=0;i<=68;i++){const x=i/68,y=.62+row*.066+.035*Math.sin(x*15+row*4)+.017*Math.sin(x*39+row)+.007*Math.sin(x*102);i?g.lineTo(x*W,y*H):g.moveTo(0,y*H)}
   g.lineTo(W,H);g.lineTo(0,H);g.closePath();g.fillStyle=row===3?C[3]:C[4]+['62','70','79'][row];g.fill();
  }
  const floor=grad(g,0,H*.82,0,H,[[0,C[3]+'00'],[1,C[0]]]);g.fillStyle=floor;g.fillRect(0,H*.82,W,H*.18);
 }
 const maxStrokePoints=176;
 // Keep both ends and preferentially retain bends, not just the latest samples.
 function reservePoint(a){
  if(a.length<maxStrokePoints)return;
  let best=1,score=Infinity;
  for(let i=1;i<a.length-1;i++){
   const l=a[i-1],m=a[i],r=a[i+1];
   const ax=(m.x-l.x)*W,ay=(m.y-l.y)*H,bx=(r.x-m.x)*W,by=(r.y-m.y)*H;
   const span=Math.hypot(ax,ay)+Math.hypot(bx,by),chord=Math.hypot(ax+bx,ay+by);
   const cost=span+9*(span-chord)+6*Math.abs(ax*by-ay*bx)/Math.max(1,chord);
   if(cost<score){best=i;score=cost;}
  }
  a.splice(best,1);
 }
 function start(id,t,layer=null){
  const s={id,t,last:t,pts:[],seq:0,dist:0,flora:0,hasBirds:false,layer};
  if(strokes.length>=12){const i=strokes.findIndex(s=>s.layer!==null);strokes.splice(i<0?0:i,1);}
  strokes.push(s);return s;
 }
 function planPanorama(){
  const phase=panoramaPhase++,layer=phase%2,cycle=Math.floor(phase/2);
  const templates=[
   [.48,.31,.14,.34,.19,.38,.27,.46,.52],
   [.64,.51,.32,.56,.45,.31,.48,.61,.63],
   [.49,.37,.24,.40,.16,.29,.19,.35,.51],
   [.65,.48,.54,.33,.53,.40,.32,.50,.66],
   [.53,.27,.18,.38,.33,.16,.32,.23,.46],
   [.60,.47,.34,.46,.58,.45,.34,.51,.67]
  ];
  const profile=templates[(cycle%3)*2+layer].map((y,i)=>lim(y+(rnd(phase*39+i)-.5)*.091,.12,.69));
  return {layer,profile,dir:cycle%2===0?1:-1,duration:layer?8.7:7.8,rest:layer?15.0:2.2};
 }
 function panoramaPoint(plan,q){
  const u=plan.dir>0?q:1-q,p=u*(plan.profile.length-1),i=Math.min(plan.profile.length-2,Math.floor(p)),v=p-i;
  const a=plan.profile[i],b=plan.profile[i+1];
  const y=a+(b-a)*(.81*v+.19*smooth(v))+.009*Math.sin(p*5.5);
  return {x:W*(.045+.91*u),y:H*y};
 }
 function addTrail(id,variant,point,previous,t,final=false,layer=null){
  let s=strokes[strokes.length-1];if(!s||s.id!==id)s=start(id,t,layer);
  const x=point.x/W,y=point.y/H,old=previous||{x,y},len=previous?Math.hypot((x-old.x)*W,(y-old.y)*H):0;
  const unit=Math.max(8,Math.min(23,Math.min(W,H)*.021));
  if(previous&&len<(final?.05:unit*.77))return previous;
  const n=previous?lim(Math.ceil(len/unit),1,72):1, d=len/Math.max(n,1),lag=previous?Math.max(.01,t-old.t):.09;
  for(let j=1;j<=n;j++){
   const k=j/n,xx=old.x+(x-old.x)*k,yy=old.y+(y-old.y)*k,seed=id*73+s.seq++*13+s.dist*3.4+j;
   s.dist+=d;s.last=t;
   const terrain={x:xx,y:yy,ink:t,t:t+Math.min(.26,.012*j),seed,dense:layer===0?.44:layer===1?.86:lim(1-len/lag/850,.1,1),weave};
   reservePoint(s.pts);s.pts.push(terrain);
   if(weave&&rnd(seed+90)<(.36+terrain.dense*.54)&&particles.length<190){const tokens=terrain.dense>.68?3:1;s.flora++;for(let q=0;q<tokens&&particles.length<190;q++)particles.push({x:xx+(rnd(seed+q+8)-.5)*.085,y:lim(yy+.11+rnd(seed+q+47)*.12,.42,.95),seed:seed+q*.31,t:t+1+rnd(seed+q)*2});}
   if(weave&&layer!==0&&!s.hasBirds&&s.flora>=10&&s.dist>Math.min(W,H)*.24){s.hasBirds=true;for(let b=0;b<3&&birds.length<21;b++)birds.push({x:xx,y:lim(yy+.07,.32,.73),t:t+2.1+b*.34,dir:rnd(id)>.5?1:-1,n:b});}
  }return {x,y,t};
 }
 function tap(x,y,t){if(blooms.length>=10)blooms.shift();blooms.push({x:x/W,y:y/H,t});}
 function pine(g,x,y,h,v,seed,t){
  if(h<2)return;g.save();g.translate(x,y);g.rotate(Math.sin(t*.67+seed)*.04);g.fillStyle=C[8];g.fillRect(-h*.027,-h*.61,h*.054,h*.64);
  for(let z=2;z>=0;z--){const oy=-h*(.22+z*.248),b=h*(.29-z*.06);g.fillStyle=z===2?C[6]:C[8];g.beginPath();g.moveTo(0,oy-h*.34);g.quadraticCurveTo(-b*.36,oy-h*.09,-b,oy+h*.12);g.quadraticCurveTo(0,oy+h*.24,b,oy+h*.12);g.quadraticCurveTo(b*.39,oy-h*.10,0,oy-h*.34);g.fill();}
  g.globalAlpha*=.52; g.strokeStyle=C[6];g.lineWidth=Math.max(.4,v*.7);g.beginPath();g.moveTo(0,-h*.95);g.lineTo(-h*.12,-h*.63);g.lineTo(0,-h*.64);g.stroke();g.restore();
 }
 function crest(v,grow,row){const ground=.73+row*.105,top=.16+row*.105,peak=top+(ground-.065-top)*lim(v.y,0,1);return ground+(peak-ground)*grow;}
 function ridges(g,s,t,decay){
  const a=s.pts.filter(v=>v.weave&&t>=v.t);
  if(!a.length)return;const m=Math.min(W,H),far=s.layer===0,auto=s.layer!==null;g.save();g.globalAlpha=decay*(far?.63:1);
  for(let row=far?0:auto?1:0;row<(far?1:2);row++){
   const offset=row*.013,ground=(.73+row*.105)*H;
   g.fillStyle=grad(g,0,H*.18,0,ground,auto?[[0,C[5]],[.52,C[4]+'e7'],[.82,C[4]+'78'],[1,C[3]+'00']]:[[0,C[5]],[.55,row?C[4]:C[4]+'d9'],[1,C[3]+'7a']]);
   g.strokeStyle=C[5]+(row?'4c':'91');g.lineWidth=Math.max(.7,m*.0013);g.beginPath();
   for(let i=0;i<a.length;i++){const v=a[i],x=(v.x+offset)*W,p=smooth((t-v.t-row*.24)/(2+row*.4)),y=crest(v,p,row)*H,prev=a[i-1];if(i===0){g.moveTo(x-m*.06,ground);g.lineTo(x,y);}else{const oldX=(prev.x+offset)*W,oldY=crest(prev,smooth((t-prev.t-row*.24)/(2+row*.4)),row)*H;g.lineTo((oldX+x)/2,(oldY+y)/2+Math.min(14,Math.abs(x-oldX)*.46)*(rnd(v.seed)-.37));g.lineTo(x,y);}}
   const end=a[a.length-1];g.lineTo((end.x+offset)*W+m*.07,ground);g.lineTo((a[0].x+offset)*W-m*.06,ground);g.closePath();g.fill();if(!auto)g.stroke();
  }
  if(auto){
   // A faint broken highlight gives the high crests some moonlit relief.
   g.globalAlpha=decay*(far?.33:.49);g.lineWidth=Math.max(.62,m*.0014);g.strokeStyle=C[7];
   for(let i=1;i<a.length;i++){
    const v=a[i],p=a[i-1],row=far?0:1,grow=smooth((t-v.t-.35)/(2+row*.4));
    if(v.y>.36||grow<.12||rnd(v.seed+2)<.23)continue;
    const offset=row*.013,gp=smooth((t-p.t-.35)/(2+row*.4));
    g.beginPath();g.moveTo((p.x+offset)*W,crest(p,gp,row)*H);
    g.lineTo((v.x+offset)*W,crest(v,grow,row)*H);g.stroke();
   }
  }
  const treeUnit=m*(far?.034:.072);
  for(let i=0;i<a.length;i++){
   const v=a[i];if((far&&i%5)||(i%2&&v.dense<.7))continue;
   const age=t-v.t-.73-rnd(v.seed+4)*.65;if(age<0)continue;
   const x=(v.x+(rnd(v.seed+7)-.5)*.034)*W;
   const y=(auto?(far?.63:.745)+(rnd(v.seed+11)-.5)*.16:lim(v.y+.15+rnd(v.seed+11)*.13,.47,.95))*H;
   const scale=(.55+rnd(v.seed+6)*1.08)*smooth(age/2.4);g.globalAlpha=decay*(far?.52:1)*(.68+rnd(v.seed+32)*.32);pine(g,x,y,treeUnit*scale,1,v.seed,t);
  }g.restore();
 }
 function creekAt(point){return weave&&point.y>=H*creekZone;}
 function addCreek(id,point,previous,t,final=false){
  let creek=creeks.at(-1);
  if(!creek||creek.id!==id){
   creek={id,last:t,distance:0,pts:[]};creeks.push(creek);if(creeks.length>4)creeks.shift();
  }
  const x=lim(point.x/W,.006,.994),y=lim(point.y/H,creekZone-.045,.966),old=previous||{x,y};
  const len=previous?Math.hypot((x-old.x)*W,(y-old.y)*H):0,unit=Math.min(W,H);
  const gap=lim(unit*.012,4,10);
  if(previous&&len<(final?.3:gap))return previous;
  const n=previous?lim(Math.ceil(len/gap),1,120):1;
  for(let i=1;i<=n;i++){
   creek.distance+=len/n;const q=i/n;
   reservePoint(creek.pts);
   creek.pts.push({x:old.x+(x-old.x)*q,y:old.y+(y-old.y)*q,t,d:creek.distance});
  }
  creek.last=t;return {x,y};
 }
 function runWater(g,t){
  const unit=Math.min(W,H);creeks=creeks.filter(s=>t-s.last<34);
  for(const s of creeks){
   if(s.pts.length<2||s.distance<Math.max(13,unit*.035))continue;
   const a=s.pts[0],b=s.pts.at(-1),first=lim((t-a.t)/.70,0,1),opacity=smooth(first)*(1-smooth((t-s.last-17)/17));
   if(opacity<.003)continue;
   const flow=b.y<a.y-.018?-1:1;
   const depth=lim(((a.y+b.y)*.5-.57)/.39,0,1);
   const width=Math.max(3.4,unit*(.019+.020*depth)),pts=s.pts;
   g.save();g.lineCap='round';g.lineJoin='round';
   function creekPath(){
    g.beginPath();g.moveTo(a.x*W,a.y*H);
    for(let j=1;j<pts.length-1;j++){const p=pts[j],q=pts[j+1];g.quadraticCurveTo(p.x*W,p.y*H,(p.x+q.x)*W*.5,(p.y+q.y)*H*.5);}
    g.lineTo(b.x*W,b.y*H);
   }
   creekPath();g.globalAlpha=opacity*.52;g.strokeStyle=C[3];g.lineWidth=width*1.85;g.stroke();
   g.globalAlpha=opacity*.18;g.strokeStyle=C[5];g.lineWidth=width*1.25;g.stroke();
   g.globalAlpha=opacity*.96;g.strokeStyle=C[1];g.lineWidth=width;g.stroke();
   g.globalAlpha=opacity*.48;g.strokeStyle=C[9];g.lineWidth=width*.58;g.stroke();
   g.globalAlpha=opacity*.50;g.strokeStyle=C[5];g.lineWidth=width*.31;g.stroke();
   // A moving set of bright, tapered fragments follows the actual bends.
   for(let j=1;j<pts.length;j++){
    const p=pts[j],q=pts[j-1],dx=(p.x-q.x)*W,dy=(p.y-q.y)*H,len=Math.hypot(dx,dy);if(len<.05)continue;
    const eddy=Math.sin(p.d*.067)+.44*Math.sin(p.d*.141+s.id);
    const crest=.5+.5*Math.sin(p.d/Math.max(14,unit*.051)-flow*t*2.18);
    if(crest>.58){
     const off=Math.sin(p.d*.030-flow*t*.79)*width*.21,nx=-dy/len*off,ny=dx/len*off;
     g.beginPath();g.moveTo(q.x*W+nx,q.y*H+ny);g.lineTo(p.x*W+nx,p.y*H+ny);
     g.lineWidth=Math.max(.65,width*(.10+eddy*.045));g.strokeStyle=C[7];g.globalAlpha=opacity*crest**3*.84;g.stroke();
    }
    const spacing=Math.max(27,unit*.09);
    if(Math.floor(p.d/spacing)!==Math.floor(q.d/spacing)){
     const side=rnd(s.id+j)>.45?1:-1,k=width*(.72+.34*rnd(s.id-j)),rx=p.x*W-side*dy/len*k,ry=p.y*H+side*dx/len*k;
     const r=Math.max(1.1,width*(.11+.09*rnd(p.d)));
     if(rnd(s.id+j+8)>.53){g.strokeStyle=C[6];g.globalAlpha=opacity*.41;g.lineWidth=Math.max(.55,width*.045);for(let n=-1;n<=1;n++){g.beginPath();g.moveTo(rx+n*r*.56,ry);g.quadraticCurveTo(rx+n*r,ry-r*2.1,rx+n*r*.67+side*r*.7,ry-r*3.8);g.stroke();}}
     g.fillStyle=C[4];g.globalAlpha=opacity*.78;g.beginPath();g.ellipse(rx,ry,r*1.45,r*.80,.08,0,Math.PI*2);g.fill();
     g.fillStyle=C[5];g.globalAlpha=opacity*.48;g.beginPath();g.ellipse(rx-r*.20,ry-r*.24,r*.83,r*.40,.08,0,Math.PI*2);g.fill();
    }
   }
   g.restore();
  }
 }
 function trace(g,s,t,decay){
  const pts=s.pts.filter(p=>t-p.ink<(p.weave?5:12));if(!pts.length)return;
  g.save();g.lineCap='round';g.lineJoin='round';
  for(let k=0;k<2;k++){g.lineWidth=k?1.65:6;g.strokeStyle=k?C[9]:C[5];for(let i=1;i<pts.length;i++){const p=pts[i],q=pts[i-1],life=p.weave?5:12;g.globalAlpha=decay*(k?.66:.16)*(1-smooth((t-p.ink)/life));g.beginPath();g.moveTo(q.x*W,q.y*H);g.lineTo(p.x*W,p.y*H);g.stroke();}}
  const p=pts[pts.length-1];g.globalAlpha=.85*decay*(1-smooth((t-p.ink)/2));g.fillStyle=C[7];g.beginPath();g.arc(p.x*W,p.y*H,2.7,0,Math.PI*2);g.fill();g.restore();
 }
 function draw(g,t){
  g.save();const m=Math.min(W,H);
  g.fillStyle=grad(g,0,H*.55,0,H*.89,[[0,C[5]+'00'],[.46,C[5]+'23'],[1,C[5]+'00']]);g.globalAlpha=.54+.16*Math.sin(t*.36);g.fillRect(0,H*.55,W,H*.34);g.globalAlpha=1;
  const decay=s=>1-smooth((t-s.last-(s.layer===null?16:23))/(s.layer===null?16:15));
  strokes=strokes.filter(s=>decay(s)>.001);
  for(const layer of [0,1,null])for(const s of strokes){if(s.layer===layer)ridges(g,s,t,decay(s));}
  // Three soft, drifting fog banks separate the ridges from the foreground.
  for(let row=0;row<3;row++){
   const x=W*(.5+.43*Math.sin(t*(.047+row*.016)+row*2.13)),y=H*(.49+row*.115+.033*Math.cos(t*.075+row*2.1));
   g.save();g.translate(x,y);g.scale(1,.082+row*.013);
   const r=Math.max(W*.49,m*.57),mist=g.createRadialGradient(0,0,0,0,0,r);
   mist.addColorStop(0,C[5]+(row===1?'30':'22'));mist.addColorStop(.48,C[5]+'13');mist.addColorStop(1,C[5]+'00');
   g.globalAlpha=.73+Math.sin(t*.11+row)*.21;g.fillStyle=mist;g.fillRect(-r,-r,r*2,r*2);g.restore();
  }
  runWater(g,t);
  for(const s of strokes)trace(g,s,t,decay(s));
  particles=particles.filter(f=>t-f.t<12);for(const f of particles){
   const age=t-f.t;if(age<0)continue;const seed=f.seed,x=(f.x+Math.sin(age*.69+seed)*.026+age*.003)*W,y=(f.y-age*.007+Math.sin(age*.5+seed)*.012)*H;
   g.save();g.globalAlpha=.75*smooth(age/.7)*(1-smooth((age-7)/5));g.translate(x,y);g.rotate(age*.56+seed);g.fillStyle=rnd(seed+18)>.6?C[7]:C[6];const l=2+rnd(seed+3)*m*.007;g.beginPath();g.moveTo(-l,0);g.quadraticCurveTo(0,-l,l*.95,0);g.quadraticCurveTo(0,l*.87,-l,0);g.fill();g.restore();
  }
  birds=birds.filter(b=>t-b.t<10);for(const b of birds){
   const a=t-b.t;if(a<0)continue;const x=(b.x+b.dir*(.037*a+b.n*.019))*W,y=(b.y-.026*a+Math.sin(a*.49+b.n)*.023)*H,z=5+m*.007;
   g.globalAlpha=smooth(a/.7)*(1-smooth((a-6)/4));g.strokeStyle=C[7];g.lineWidth=Math.max(.9,m*.00125);const flap=Math.sin(a*5.8+b.n);g.beginPath();g.moveTo(x-z,y-z*.4*flap);g.quadraticCurveTo(x-z*.54,y-z*.55,x,y);g.quadraticCurveTo(x+z*.54,y-z*.55,x+z,y-z*.4*flap);g.stroke();g.globalAlpha=1;
  }
  blooms=blooms.filter(b=>t-b.t<4.3);for(const b of blooms){
   const age=t-b.t,grow=smooth(age/1.1),alpha=1-smooth((age-1.5)/2.8),x=b.x*W,y=b.y*H;
   g.save();g.translate(x,y);g.globalAlpha=alpha*.78;g.fillStyle=C[9];g.strokeStyle=C[6];g.lineWidth=1;
   const len=m*.055*grow;
   for(let k=0;k<7;k++){g.rotate(Math.PI*2/7);g.beginPath();g.moveTo(0,0);g.bezierCurveTo(len*.21,-len*.20,len*.71,-len*.25,len,0);g.bezierCurveTo(len*.67,len*.29,len*.29,len*.20,0,0);g.stroke();}
   g.beginPath();g.arc(0,0,Math.max(1,3*grow),0,Math.PI*2);g.fill();g.restore();
  }g.restore();
 }
 function clear(){strokes=[];blooms=[];particles=[];birds=[];panoramaPhase=0;creeks=[];}
 return {base,draw,tap,addTrail,clear,planPanorama,panoramaPoint,creekAt,addCreek,setWeave(v){weave=!!v;},inspect(){return {strokes:strokes.length,creeks:creeks.filter(s=>s.pts.length>1&&s.distance>=Math.max(13,Math.min(W,H)*.035)).map(s=>({points:s.pts.length,span:Math.max(...s.pts.map(p=>p.x))-Math.min(...s.pts.map(p=>p.x))})),auto:strokes.filter(s=>s.layer!==null).map(s=>({layer:s.layer,points:s.pts.length,span:s.pts.length?Math.max(...s.pts.map(p=>p.x))-Math.min(...s.pts.map(p=>p.x)):0})),points:strokes.reduce((n,s)=>n+s.pts.length,0),landscapePoints:strokes.reduce((n,s)=>n+s.pts.filter(v=>v.weave).length,0),birds:birds.length,particles:particles.length,blooms:blooms.length};}};
})();
