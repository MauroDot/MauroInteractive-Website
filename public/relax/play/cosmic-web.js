/* Original procedural artwork for Midnight Mycelium. No image or data downloads. */
function createCosmicWeb({transparentBackdrop=false}={}){
 const TAU=Math.PI*2, clamp=(n)=>Math.max(0,Math.min(1,n)), mix=(a,b,t)=>a+(b-a)*t;
 const palettes=[
  ['#050718','#0c1536','#a187ff','#73cfff','#ffc79f','#e0ddff'],
  ['#030e19','#0a2432','#6a86f9','#66ead1','#ffca91','#d0fcff'],
  ['#10091c','#27112e','#e197ff','#8aacff','#ffab85','#ffe5db']
 ];
 const hubs=[[-.11,.62],[.12,.66],[.32,.34],[.49,.57],[.69,.29],[.89,.43],[1.10,.22],[.77,.76],[.99,.91],[.32,1.02],[.07,.07],[.58,-.10],[.54,.94],[.94,.02]];
 const pairs=[[0,1],[1,2],[1,3],[1,9],[2,3],[2,10],[2,11],[2,4],[3,4],[3,7],[3,9],[3,12],[4,5],[4,11],[4,13],[4,7],[5,6],[5,7],[5,8],[5,13],[7,8],[7,12],[9,12]];
 // Tenuous side connections emerge and dissolve between the familiar bright hubs.
 const crossingPairs=[[0,2],[1,10],[1,12],[2,12],[3,10],[3,13],[4,10],[4,12],[5,12],[6,7],[8,12],[11,13]];
 // The main galaxy cores are fixed, but the routes between them are not.
 const key=([a,b])=>a+':'+b, smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
 const anchors=[[1,2],[2,3],[3,4],[4,5],[4,7],[7,12],[0,1],[5,6]];
 const anchorKeys=new Set(anchors.map(key)), candidates=[];
 for(let a=0;a<hubs.length;a++)for(let b=a+1;b<hubs.length;b++){
  const dx=hubs[b][0]-hubs[a][0],dy=hubs[b][1]-hubs[a][1];
  if(!anchorKeys.has(key([a,b]))&&Math.hypot(dx,dy)<.74)candidates.push([a,b]);
 }
 let layout=null,shift=null,clock=0,due=Infinity,auto=false;
 const waveSeconds=6.5;
 // Keep the hubs behind the parallax layers so tap targets never wander.
 let depthTarget=transparentBackdrop?0:1,depthBlend=depthTarget,glide=null,autoWaves=0;
 const driftSeconds=18;
 let camera={x:0,y:0,push:0},nearDust=[],farDust=[],nebula=[],nebulaPalette=null;
 function buildNebula(c){
  if(transparentBackdrop||nebulaPalette===c)return;
  nebulaPalette=c;
  nebula=[c[2],c[3],c[4]].map(tint=>{
   const texture=document.createElement('canvas');texture.width=220;texture.height=220;
   const g=texture.getContext('2d'),mist=g.createRadialGradient(110,110,0,110,110,109);
   mist.addColorStop(0,alpha(tint,.67));mist.addColorStop(.36,alpha(tint,.36));mist.addColorStop(.72,alpha(tint,.11));mist.addColorStop(1,alpha(tint,0));
   g.fillStyle=mist;g.fillRect(0,0,220,220);return texture;
  });
  const r=random(30211);
  farDust=Array.from({length:90},()=>[r(),r(),r(),r()]);
 }
 function setDepth(on){if(!transparentBackdrop)depthTarget=on?1:0;}
 function depthView(){return {...camera,strength:depthBlend,gliding:!!glide && depthBlend>0};}
 function updateCamera(d){
  if(depthBlend!==depthTarget)depthBlend=depthTarget===1?Math.min(1,depthBlend+d/2.4):Math.max(0,depthBlend-d/2.4);
  const gain=smooth(depthBlend);
  let x=.014*Math.sin(clock*.14),y=.010*Math.sin(clock*.11+.65),push=.10;
  if(glide){
   const u=clamp((clock-glide.at)/driftSeconds),ease=Math.sin(Math.PI*u)**2;
   x+=glide.side*.098*ease;y-=.037*ease;push+=.90*ease;
   if(u===1)glide=null;
  }
  camera.x=x*gain;camera.y=y*gain;camera.push=push*gain;
 }
 let width=1,height=1,unit=1,colors=palettes[0],nodes=[],threads=[],bridges=[],stars=[],waves=[],marks=[],seeds=[];
 let echoes=[],edgesByKey=new Map();
 const echoDelay=1.55,echoHop=1.4,echoBloom=2.65;
 const riverSeconds=17;
 // Three routes through the negative space, with the glowing hubs kept clear.
 const currents=[
  [-.16,.21,.19,-.02,.66,.61,1.15,.57],
  [1.12,.78,.79,.42,.22,.89,-.14,.57],
  [.38,-.18,.87,.12,.51,.70,.64,1.18]
 ];
 let river=null,riverAt=Infinity,riverTurn=0;
 function scheduleRiver(){riverAt=auto&&!transparentBackdrop?clock+38+Math.random()*17:Infinity;}
 function startRiver(){
  if(transparentBackdrop||river||!layout)return false;
  river={at:clock,route:currents[riverTurn++%currents.length]};return true;
 }
 function riverProgress(){return river?clamp((clock-river.at)/riverSeconds):null;}
 const random=(seed)=>()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
 const alpha=(hex,a)=>hex+Math.round(255*clamp(a)).toString(16).padStart(2,'0');
 function dot(g,x,y,size,c,a){
  g.beginPath();g.arc(x,y,Math.max(.15,size),0,TAU);g.fillStyle=alpha(c,a);g.fill();
 }
 function glow(g,x,y,r,c,a){
  const d=g.createRadialGradient(x,y,0,x,y,r);
  d.addColorStop(0,alpha(c,a));d.addColorStop(.32,alpha(c,a*.28));d.addColorStop(1,alpha(c,0));
  g.fillStyle=d;g.fillRect(x-r,y-r,r*2,r*2);
 }
 function point(e,s,n=0,t=null){
  const b=Math.sin(Math.PI*s);
  const drift=t===null?0:unit*(.025*Math.sin(t*.19+e.phase)+.019*Math.sin(t*.31+s*TAU+e.phase));
  const off=b*(e.bend+Math.sin(s*6+e.phase)*e.bend*.48+n+drift);
  const z=t===null?0:(e.depth||0),parallax=b*b*z;
  const x=mix(e.a.x,e.b.x,s)+e.nx*off,y=mix(e.a.y,e.b.y,s)+e.ny*off;
  return [x+parallax*(unit*camera.x+(x-width*.5)*camera.push*.14),
          y+parallax*(unit*camera.y+(y-height*.5)*camera.push*.14)];
 }
 function filament(g,e,offset,c,a,lineWidth,t=null,segments=18){
  g.beginPath();
  for(let i=0;i<=segments;i++){const [x,y]=point(e,i/segments,offset,t);i?g.lineTo(x,y):g.moveTo(x,y);}
  g.strokeStyle=alpha(c,a);g.lineWidth=lineWidth;g.stroke();
 }
 function makeLayout(list,r){return new Map(list.map(pair=>[key(pair),{
  pair,bend:(r()-.5)*.31,phase:((pair[0]*.379+pair[1]*.613)%1)*TAU,lane:(pair[0]+pair[1]*2)%3
 }]));}
 function refreshEdges(){
  const keys=new Set([...layout.keys(),...(shift?shift.next.keys():[])]);
  threads=Array.from(keys,k=>{
   const from=layout.get(k),to=shift?.next.get(k),e=from||to,[a,b]=e.pair;
   const p=nodes[a],q=nodes[b],len=Math.hypot(q.x-p.x,q.y-p.y),x=(hubs[a][0]+hubs[b][0])/2-.5,y=(hubs[a][1]+hubs[b][1])/2-.5;
   return {a:p,b:q,ai:a,bi:b,nx:-(q.y-p.y)/len,ny:(q.x-p.x)/len,from,to,
    bend:e.bend*unit,phase:e.phase,color:colors[2+e.lane],depth:[.17,.48,.90][e.lane],
    position:shift?clamp(.5+(x*shift.dx+y*shift.dy)*.79):.5};
  });
  edgesByKey=new Map(threads.map(e=>[key([e.ai,e.bi]),e]));
 }
 function schedule(){due=auto?clock+12+Math.random()*11:Infinity;}
 function setAuto(on){if(auto!==on){auto=on;if(on)autoWaves=0;schedule();scheduleRiver();}}
 function startShift(){
  if(shift||!layout)return false;
  const r=random(Math.floor(Math.random()*0xffffffff)^((clock*1000)|0)^shiftSeed++);
  const order=candidates.map(pair=>({pair,rank:r()+(layout.has(key(pair))?.58:0)}))
   .sort((a,b)=>a.rank-b.rank).slice(0,15).map(o=>o.pair);
  const angle=r()*TAU;
  shift={started:clock,next:makeLayout([...anchors,...order],r),dx:Math.cos(angle),dy:Math.sin(angle)};
  refreshEdges();return true;
 }
 let shiftSeed=1;
 function step(d){
  clock+=d;
  if(!transparentBackdrop)updateCamera(d);
  if(river&&clock-river.at>=riverSeconds){river=null;scheduleRiver();}
  else if(!river&&clock>=riverAt)startRiver();
  if(shift&&clock-shift.started>=waveSeconds){layout=shift.next;shift=null;refreshEdges();schedule();}
  else if(!shift&&auto&&clock>=due&&startShift()){
   if(!transparentBackdrop&&depthTarget&&autoWaves++%2===0&&!glide)glide={at:clock,side:Math.cos(shift.dx*2.2)>0?1:-1};
  }
 }
 function shiftProgress(){return shift?clamp((clock-shift.started)/waveSeconds):0;}
 function drawFront(g,pos){
  const gx=.79*shift.dx/width,gy=.79*shift.dy/height,den=gx*gx+gy*gy;
  const dx=gx/den,dy=gy/den;
  const x=width*.5+(pos-.5)*dx,y=height*.5+(pos-.5)*dy;
  const band=g.createLinearGradient(x-dx*.19,y-dy*.19,x+dx*.19,y+dy*.19);
  const strength=Math.sin(Math.PI*shiftProgress())**.8;
  for(const [u,i,a] of [[0,3,0],[.26,2,.027],[.51,3,.091],[.58,5,.047],[1,3,0]])band.addColorStop(u,alpha(colors[i],a*strength));
  g.fillStyle=band;g.fillRect(0,0,width,height);
 }
 function base(g,w,h,pal) {
  width=w;height=h;unit=Math.min(w,h);colors=palettes[pal%3];const c=colors,r=random(82017);
  buildNebula(c);
  if(!transparentBackdrop){const bg=g.createLinearGradient(0,0,w,h);bg.addColorStop(0,c[0]);bg.addColorStop(.5,c[1]);bg.addColorStop(1,c[0]);g.fillStyle=bg;g.fillRect(0,0,w,h);}
  nodes=hubs.map(([x,y],i)=>({x:x*w,y:y*h,rot:(r()-.5)*Math.PI,glow:[1,2,3,4,5,7,12].includes(i)}));
  const edge=([a,b],i)=>{
   const p=nodes[a],q=nodes[b],len=Math.hypot(q.x-p.x,q.y-p.y);
   return {a:p,b:q,ai:a,bi:b,nx:-(q.y-p.y)/len,ny:(q.x-p.x)/len,bend:unit*(r()-.5)*.16,phase:r()*TAU,color:c[2+i%3],depth:.25+(i%3)*.16};
  };
  if(!layout)layout=makeLayout(pairs,random(82017));
  refreshEdges();
  bridges=crossingPairs.map((pair,i)=>edge(pair,23+i));
  g.save();g.globalCompositeOperation='screen';
  for(const [x,y,z,k] of [[.31,.36,.29,2],[.61,.25,.36,3],[.67,.73,.38,2],[.16,.69,.33,4],[.87,.47,.31,3]])glow(g,x*w,y*h,Math.max(w*.19,unit*z),c[k],.16);
  for(let i=0;i<900;i++){const x=r()*w,y=r()*h,z=r();dot(g,x,y,.27+z*z*.92,c[2+Math.floor(r()*4)],.10+z*.29);}
  for(const e of pairs.map(edge)){
   // Leave a dim dust bed behind the living, moving mesh.
   filament(g,e,0,e.color,.019,unit*.079);
   filament(g,e,0,e.color,.028,unit*.029);
   for(let k=0;k<112;k++){
    const s=r(),offset=(r()+r()+r()-1.5)*unit*.06;
    const [x,y]=point(e,s,offset),z=r();
    dot(g,x+(r()-.5)*3,y+(r()-.5)*3,.25+z*z*1.05,e.color,.05+z*.19);
   }
  }
  nodes.forEach((n,i)=>{
   if(!n.glow)return;
   const col=c[2+i%3],lens=unit*(i===3?.092:.062);
   glow(g,n.x,n.y,lens*1.75,col,.28);g.save();g.translate(n.x,n.y);g.rotate(n.rot);
   for(let k=0;k<240;k++){
    const s=r(),a=r()*TAU+s*6,radius=(s*s*.94+.06)*lens;
    dot(g,Math.cos(a)*radius,Math.sin(a)*radius*.44,.25+r()*1.05,k%4?col:c[5],.08+.45*(1-s));
   }
   g.restore();glow(g,n.x,n.y,lens*.60,col,.66);dot(g,n.x,n.y,1.9,c[5],.87);
  });
  stars=Array.from({length:61},()=>[r(),r(),r(),r()]);
  if(!transparentBackdrop){const rNear=random(46711);nearDust=Array.from({length:26},()=>[rNear(),rNear(),rNear(),rNear()]);}
  g.restore();
 }
 // Pick a bounded relay over the existing Quantum Drift mesh, not an invented line.
 function addEcho(node,t){
  if(transparentBackdrop)return;
  const home=nodes[node];
  let best=null;
  const choices=(n)=>threads.filter(e=>e.from&&(!shift||e.to)&&(e.ai===n||e.bi===n));
  const other=(e,n)=>e.ai===n?e.bi:e.ai;
  function consider(legs,destination){
   const far=nodes[destination];
   if(!far.glow)return;
   const score=Math.hypot((far.x-home.x)/width,(far.y-home.y)/height)+.11*(legs.length-1);
   if(!best||score>best.score)best={t,destination,legs,score};
  }
  function leg(e,n){return {key:key([e.ai,e.bi]),from:n};}
  for(const e of choices(node)){
   const mid=other(e,node);
   consider([leg(e,node)],mid);
   for(const f of choices(mid)){
    const end=other(f,mid);
    if(end!==node)consider([leg(e,node),leg(f,mid)],end);
   }
  }
  if(best){echoes.push(best);if(echoes.length>3)echoes.shift();}
 }
 function drawEchoes(g,t,c){
  echoes=echoes.filter(e=>t-e.t<echoDelay+echoHop*e.legs.length+echoBloom);
  for(const e of echoes){
   const age=t-e.t-echoDelay;
   if(age<0)continue;
   const arrival=echoHop*e.legs.length;
   if(age<arrival){
    const i=Math.floor(age/echoHop),leg=e.legs[i],line=edgesByKey.get(leg.key);
    if(!line||line.weight<.12)continue;
    const phase=smooth((age-i*echoHop)/echoHop),dir=line.ai===leg.from?1:-1;
    const s=dir>0?phase:1-phase,fade=Math.sin(Math.PI*phase)**.6*line.weight;
    for(let j=6;j>0;j--){
     const from=clamp(s-dir*j*.017),to=clamp(s-dir*(j-1)*.017);
     const [x,y]=point(line,from,0,t),[xx,yy]=point(line,to,0,t);
     g.beginPath();g.moveTo(x,y);g.lineTo(xx,yy);g.lineWidth=1.1;
     g.strokeStyle=alpha(c[4],fade*(.09+.32*(1-j/7)));g.stroke();
    }
    const [x,y]=point(line,s,0,t);
    glow(g,x,y,Math.max(9,unit*.022),c[4],fade*.25);
    dot(g,x,y,1.75,c[5],fade*.73);
   }else{
    const q=clamp((age-arrival)/echoBloom),n=nodes[e.destination];
    const energy=Math.sin(Math.PI*q)**1.3,ring=unit*(.019+.049*smooth(q));
    glow(g,n.x,n.y,unit*(.055+.038*q),c[4],energy*.37);
    glow(g,n.x,n.y,unit*.026,c[3],energy*.32);
    g.beginPath();g.ellipse(n.x,n.y,ring,ring*.47,n.rot,0,TAU);
    g.lineWidth=Math.max(.8,unit*.00145);g.strokeStyle=alpha(c[4],energy*.43);g.stroke();
    dot(g,n.x,n.y,2.1,c[5],energy*.57);
   }
  }
 }
 function riverPoint(s){
  const u=1-s, r=river.route;
  function at(i){return u*u*u*r[i]+3*u*u*s*r[i+2]+3*u*s*s*r[i+4]+s*s*s*r[i+6];}
  return [at(0)*width,at(1)*height];
 }
 function drawRiver(g,p){
  const center=mix(-.34,1.39,p),points=[],half=.096*unit;
  // Entry and exit happen beyond the screen. Taper both ends of the traveling current.
  for(let i=0;i<=48;i++){
   const s=i/48,[x,y]=riverPoint(s),[xx,yy]=riverPoint(Math.min(1,s+.003)),[px,py]=riverPoint(Math.max(0,s-.003));
   const dx=xx-px,dy=yy-py,len=Math.hypot(dx,dy)||1;
   const envelope=smooth(1-Math.abs(center-s)/.34);
   let clear=Infinity;
   for(const n of nodes)if(n.glow)clear=Math.min(clear,Math.hypot(x-n.x,y-n.y)-unit*.066);
   const w=Math.max(0,Math.min(half*envelope,clear*.72));
   points.push({s,x,y,nx:-dy/len,ny:dx/len,w});
  }
  g.save();g.globalCompositeOperation='source-over';
  // Nested full-length shapes produce a feathered edge without a per-frame blur filter.
  for(const [spread,shade] of [[1,.10],[.87,.14],[.72,.18],[.57,.22],[.42,.28],[.29,.31],[.17,.29]]){
   g.beginPath();
   for(let j=0;j<points.length;j++){const n=points[j],r=n.w*spread;const x=n.x+n.nx*r,y=n.y+n.ny*r;j?g.lineTo(x,y):g.moveTo(x,y);}
   for(let j=points.length-1;j>=0;j--){const n=points[j],r=n.w*spread;g.lineTo(n.x-n.nx*r,n.y-n.ny*r);}
   g.closePath();g.fillStyle=alpha('#01030c',shade);g.fill();
  }
  g.globalCompositeOperation='screen';
  for(let i=1;i<points.length;i+=2){
   const {s,x,y,nx,ny}=points[i],wake=center-s;
   const fade=smooth((wake-.22)/.13)*smooth((.59-wake)/.19);
   if(fade<=0)continue;
   const phase=Math.sin(i*37.11)*half*.63,px=x+phase*nx,py=y+phase*ny;
   if(nodes.some(n=>n.glow&&Math.hypot(px-n.x,py-n.y)<unit*.077))continue;
   const twinkle=.66+.34*Math.sin(clock*.8+i*5.1);
   dot(g,px,py,.52+(i%5)*.15,colors[2+(i%4)],fade*twinkle*.38);
  }
  g.restore();
 }
 function drawBackgroundDrift(g,c){
  if(transparentBackdrop||!nebula.length)return;
  g.save();g.globalCompositeOperation='screen';
  const layers=[[.32,.38,.017,.019,.90,.79],[.70,.53,.021,.014,.83,.90],[.55,.77,.012,.025,.76,1.02]];
  for(let i=0;i<layers.length;i++){
   const [x,y,fx,fy,wide,high]=layers[i],p=i*2.07;
   const cx=width*(x+.21*Math.sin(clock*fx+p)),cy=height*(y+.16*Math.cos(clock*fy+p));
   const w=width*wide,h=height*high;
   g.globalAlpha=.12+.26*(.5+.5*Math.sin(clock*(.026+i*.002)+p))**1.5;
   g.drawImage(nebula[i],cx-w/2,cy-h/2,w,h);
  }
  g.globalAlpha=1;
  function wrap(v){return ((v%1)+1)%1;}
  for(const [x,y,z,k] of farDust){
   const xx=wrap(x+clock*(.00016+z*.00025)+.031*Math.sin(clock*.023+k*TAU));
   const yy=wrap(y-clock*(.00009+z*.00014)+.024*Math.sin(clock*.021+x*TAU));
   const edge=smooth(Math.min(xx,1-xx,yy,1-yy)*12),pulse=.56+.44*Math.sin(clock*(.18+z*.22)+k*TAU);
   dot(g,xx*width,yy*height,.42+z*.90,c[k<.7?5:3],edge*(.10+.24*pulse));
  }
  g.restore();
 }
 function draw(g,t){
  const c=colors;
  drawBackgroundDrift(g,c);
  if(river)drawRiver(g,riverProgress());
  g.save();g.globalCompositeOperation='screen';
  for(const [x,y,z,k] of stars){
   const far=.035+z*.14;
   const xx=x*width+Math.sin(t*.10+k*TAU)*z*8-unit*camera.x*far,yy=y*height+Math.cos(t*.13+x*TAU)*z*6-unit*camera.y*far;
   const a=.25+.22*Math.sin(t*.55+z*18);
   dot(g,xx,yy,.32+z*1.17,c[2+Math.floor(k*4)],a);
  }
  const front=shift?mix(-.22,1.22,shiftProgress()):0;
  if(shift)drawFront(g,front);
  // Keep the bright hubs fixed so users can still aim their taps.
  for(const e of bridges){
   const p=clamp((Math.sin(t*.135+e.phase)-.04)/.96);
   if(p<.025)continue;
   const f=p*p*(3-2*p);
   filament(g,e,0,e.color,.19*f,Math.max(.72,unit*.00175),t,14);
   filament(g,e,unit*.010,c[5],.073*f,.65,t,13);
  }
  for(let i=0;i<threads.length;i++){
   const e=threads[i],u=shift?smooth((front-e.position+.14)/.28):0;
   const weight=shift?mix(e.from?1:0,e.to?1:0,u):1;e.weight=weight;
   if(weight<.012)continue;
   const a=e.from||e.to,b=e.to||a;
   e.bend=unit*(mix(a.bend,b.bend,u)+.055*Math.sin(Math.PI*u));
   const breath=.5+.5*Math.sin(t*.23+e.phase);
   filament(g,e,0,e.color,weight*(.045+breath*.028),Math.max(3,unit*.0075),t);
   filament(g,e,0,e.color,weight*(.32+breath*.12),Math.max(.85,unit*.00167),t);
   // A few close strands soften and widen as the view glides past them.
   if(camera.push>.12&&e.depth>.7){
    const lift=smooth((camera.push-.12)/.88)*weight;
    filament(g,e,unit*.044,e.color,.057*lift,Math.max(4,unit*.018),t,16);
    filament(g,e,unit*.044,c[5],.068*lift,Math.max(1,unit*.0026),t,16);
   }
   for(const j of [-2,-1,1,2]){
    const n=unit*j*(.013+.004*Math.sin(t*.24+e.phase+j));
    filament(g,e,n,Math.abs(j)===1?c[5]:e.color,weight*(.16-.035*Math.abs(j))*(.71+breath*.29),.69,t,14);
   }
   for(let k=0;k<2;k++){
    const phase=(t*(.039+k*.010)+e.phase/TAU+k*.51)%1,dir=(e.ai+e.bi+k)%3===0?-1:1;
    const at=dir>0?phase:1-phase,fade=weight*Math.sin(Math.PI*phase)**.75;
    const n=k===0?0:unit*.016;
    // Layer a soft tail on the curve; no blinking or jumps at the hubs.
    for(let j=7;j>0;j--){
     const x0=clamp(at-dir*j*.015),x1=clamp(at-dir*(j-1)*.015);
     if(x0===x1)continue;
     const [x,y]=point(e,x0,n,t),[xx,yy]=point(e,x1,n,t),f=(1-(j-1)/8)*fade;
     g.beginPath();g.moveTo(x,y);g.lineTo(xx,yy);
     g.lineWidth=k===0?2.1:1.1;g.strokeStyle=alpha(k===0?c[5]:e.color,f*(k===0?.35:.26));g.stroke();
    }
    const [x,y]=point(e,at,n,t);
    if(k===0)glow(g,x,y,Math.max(7,unit*.022),e.color,fade*.26);
    dot(g,x,y,k===0?1.55:1.03,k===0?c[5]:e.color,fade*(k===0?.73:.51));
   }
  }
  if(depthBlend>0){
   for(const [x,y,z,k] of nearDust){
    const size=.85+z*1.75,travel=.72+z*.66;
    const xx=x*width+unit*camera.x*travel+(x-.5)*width*camera.push*.18;
    const yy=y*height+unit*camera.y*travel+(y-.5)*height*camera.push*.18;
    const edge=smooth(Math.min(xx/width,1-xx/width,yy/height,1-yy/height)*9);
    dot(g,xx,yy,size,c[2+Math.floor(k*4)],edge*depthBlend*(.09+.23*camera.push));
   }
  }
  waves=waves.filter(w=>t-w.t<3.4);
  for(const w of waves){
   const age=t-w.t,p=clamp(age/3.4),a=Math.sin(Math.PI*Math.min(age/.25,1)/2)*(1-p)**1.4;
   glow(g,w.x,w.y,14+p*64,c[4],a*.32);
   g.beginPath();g.ellipse(w.x,w.y,5+p*69,4+p*49,w.rot,0,TAU);g.lineWidth=1;g.strokeStyle=alpha(c[3],a*.36);g.stroke();
   for(const e of threads){
    if(e.weight<.012||(e.ai!==w.node&&e.bi!==w.node))continue;
    const progress=clamp((age-.13)/2.6),s=e.ai===w.node?progress:1-progress;
    const [x,y]=point(e,s,0,t);
    glow(g,x,y,15,e.color,a*.75*e.weight);dot(g,x,y,1.45,c[5],a*.84*e.weight);
   }
  }
  if(echoes.length)drawEchoes(g,t,c);
  marks=marks.filter(m=>t-m.t<2.85);seeds=seeds.filter(m=>t-m.t<3.1);
  g.lineCap='round';
  for(let i=1;i<marks.length;i++){
   const a=marks[i-1],b=marks[i];if(a.id!==b.id)continue;
   const f=(1-clamp((t-b.t)/2.85))**1.8, k=Math.min(3,Math.floor(b.k*4));
   for(let j=-1;j<=1;j++){
    g.beginPath();g.moveTo(a.x+j*a.nx,a.y+j*a.ny);g.lineTo(b.x+j*b.nx,b.y+j*b.ny);
    g.lineWidth=j?1:4.5;g.strokeStyle=alpha(c[2+(k+(j===1?1:0))%4],f*(j?.56:.27));g.stroke();
   }
  }
  for(const m of seeds){
   const d=t-m.t,f=(1-clamp(d/3.1))**1.9,x=m.x+d*m.vx,y=m.y+d*m.vy;
   dot(g,x,y,m.r,m.color,f*.78);
  }
  g.restore();
 }
 function tap(x,y,t,{echo=true}={}){
  let node=0,val=Infinity;
  nodes.forEach((n,i)=>{const d=Math.hypot(x-n.x,y-n.y);if(d<val){val=d;node=i;}});
  waves.push({x,y,t,node,rot:Math.random()*Math.PI});if(waves.length>6)waves.shift();
  if(echo&&nodes[node]?.glow&&val<=unit*.115)addEcho(node,t);
  for(let i=0;i<22;i++){const phi=i*TAU/22+Math.random()*.6,v=10+Math.random()*23;seeds.push({x,y,t,vx:Math.cos(phi)*v,vy:Math.sin(phi)*v,r:.45+Math.random()*1.3,color:colors[2+i%4]});}
  if(seeds.length>250)seeds.splice(0,seeds.length-250);
 }
 function addTrail(id,k,p,last,t){
  const a=last||p,dx=p.x-a.x,dy=p.y-a.y,len=Math.hypot(dx,dy);
  if(last&&len<4)return last;
  const steps=Math.min(32,Math.max(1,Math.ceil(len/8))),phase=marks.length*.29+k*TAU;
  for(let i=1;i<=steps;i++){
   const x=mix(a.x,p.x,i/steps),y=mix(a.y,p.y,i/steps),w=4+3*Math.sin(phase+i*.4), nx=len?-dy/len*w:0,ny=len?dx/len*w:w;
   marks.push({id,x,y,nx,ny,t,k});
   const f=.5+Math.random()*2,s=Math.random()<.5?-1:1;
   seeds.push({x,y,t,vx:nx*s*f+(Math.random()-.5)*11,vy:ny*s*f+(Math.random()-.5)*11,r:.5+Math.random()*1.15,color:colors[2+(i+Math.floor(k*4))%4]});
  }
  if(marks.length>360)marks.splice(0,marks.length-360);
  if(seeds.length>250)seeds.splice(0,seeds.length-250);
  return p;
 }
 return {base,draw,tap,addTrail,setAuto,setDepth,depthView,startShift,startRiver,riverProgress,step,shifting:()=>!!shift,echoCount:()=>echoes.length,clear(){waves=[];marks=[];seeds=[];echoes=[];}};
}
const cosmicWeb=createCosmicWeb();
