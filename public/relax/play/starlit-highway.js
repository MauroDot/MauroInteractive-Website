/* Starlit Highway: engine-free Canvas scenery and bounded procedural gestures. */
const starlitHighway=(()=>{
 const TAU=Math.PI*2,clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n)),fract=n=>n-Math.floor(n);
 const rgba=(h,a)=>'rgba('+[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)).join(',')+','+clamp(a)+')';
 const C=[
 ['#07061d','#241451','#e4499b','#50eaff','#f27acb','#ffccaa'],
 ['#050a21','#1a2964','#7b56ff','#64f3d4','#a3a1ff','#d6f6ff'],
 ['#10061c','#49204b','#ed6482','#7ce8ff','#ffaa80','#ffd2ae']
 ];
 function seeded(a){return ()=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return a/4294967296}}
 const starRnd=seeded(373711),stars=Array.from({length:210},()=>[starRnd(),starRnd(),starRnd(),starRnd()]);
 const mist=Array.from({length:510},()=>{const x=starRnd(),u=starRnd()+starRnd()+starRnd()-1.5;return [x,u,starRnd(),starRnd()]});
 let taps=[],paths=[],motes=[],tapBag=[],trailBag=[];
 const lastChoice=new WeakMap();
 function choice(bag,n){if(!bag.length){for(let i=0;i<n;i++)bag.push(i);for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}if(bag[n-1]===lastChoice.get(bag))[bag[n-1],bag[0]]=[bag[0],bag[n-1]]}const v=bag.pop();lastChoice.set(bag,v);return v}
 function dot(g,x,y,r,col,a){g.fillStyle=rgba(col,a);g.beginPath();g.arc(x,y,Math.max(.1,r),0,TAU);g.fill()}
 function glow(g,x,y,r,col,a){if(r<.1)return;const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,rgba(col,a));q.addColorStop(.32,rgba(col,a*.38));q.addColorStop(1,rgba(col,0));g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)}
 function line(g,x,y,X,Y,col,a,w=1){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=rgba(col,a);g.lineWidth=w;g.stroke()}
 function ellipse(g,x,y,rx,ry,col,a,w=1,rot=0){g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),rot,0,TAU);g.lineWidth=w;g.strokeStyle=rgba(col,a);g.stroke()}
 function base(g,W,H,pal){
  const c=C[pal%3],h=H*.53,L=Math.min(W,H),sunx=W*.70,suny=H*.35,sun=L*.134;
  const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,c[0]);sky.addColorStop(.38,c[1]);sky.addColorStop(.54,'#40204c');sky.addColorStop(.69,'#1a102d');sky.addColorStop(1,'#080617');g.fillStyle=sky;g.fillRect(0,0,W,H);
  glow(g,W*.49,h,L*.68,c[2],.36);glow(g,W*.17,H*.29,L*.72,c[3],.14);glow(g,W*.42,H*.18,L*.50,c[4],.20);
  for(const [x,u,a,b] of mist){const y=H*(.39-.38*x+u*.18);if(y<0||y>h)continue;dot(g,x*W,y,.35+b*1.2,a>.75?c[3]:c[4],.07+a*.20)}
  for(const [x,y,b,m] of stars){dot(g,x*W,y*h,.22+b*1.35,m>.83?c[3]:c[5],.26+b*.51);if(b>.986){line(g,x*W-3,y*h,x*W+3,y*h,c[5],.33);line(g,x*W,y*h-3,x*W,y*h+3,c[5],.33)}}
  glow(g,sunx,suny,sun*2.2,c[2],.46);g.save();g.beginPath();g.arc(sunx,suny,sun,0,TAU);g.clip();
  const moon=g.createLinearGradient(0,suny-sun,0,suny+sun);moon.addColorStop(0,c[5]);moon.addColorStop(.46,c[4]);moon.addColorStop(1,c[2]);g.fillStyle=moon;g.fillRect(sunx-sun,suny-sun,sun*2,sun*2);
  g.fillStyle=c[1];for(let j=0;j<6;j++){const y=suny+sun*(.02+j*.158);g.fillRect(sunx-sun,y,sun*2,sun*(.032+.014*j))}
  g.restore();
  for(let layer=0;layer<3;layer++){
   const rand=seeded(11173+layer*91);g.beginPath();g.moveTo(0,h);
   for(let i=0;i<31;i++){const x=i/30;const valley=1-.87*Math.exp(-Math.pow((x-.50)/.204,2));const height=H*(.022+rand()*(.11-layer*.017))*valley;g.lineTo(x*W,h+layer*H*.014-height)}
   g.lineTo(W,h+H*.13);g.lineTo(0,h+H*.13);g.closePath();
   g.fillStyle=['#211639','#161128','#0f0c23'][layer];g.fill();
   if(layer===0){g.strokeStyle=rgba(c[4],.18);g.lineWidth=1;g.stroke()}
  }
  const rand=seeded(4182);for(let i=0;i<72;i++){const x=(rand()*.92+.04)*W;if(Math.abs(x-W*.51)<W*.085)continue;const y=h+rand()*H*.042;dot(g,x,y,.35+rand()*1.02,i%3?c[4]:c[3],.22+rand()*.37)}
 }
 function geometry(W,H,t){
  const horizon=H*.54,baseY=H*.97,half=W*.71;
  const center=z=>W*(.51+.038*Math.sin(t*.14+z*z*4)*(1-z*.40)-.018*z);
  return (side,z)=>[center(z)+side*(W*.017+half*z),horizon+(baseY-horizon)*z];
 }
 function road(g,W,H,t,pal){
  const c=C[pal%3],xy=geometry(W,H,t);
  function band(left,right,col){
   g.beginPath();let q=xy(left,0);g.moveTo(...q);for(let i=1;i<=24;i++)g.lineTo(...xy(left,i/24));for(let i=24;i>=0;i--)g.lineTo(...xy(right,i/24));g.closePath();g.fillStyle=col;g.fill();
  }
  const pav=g.createLinearGradient(0,H*.54,0,H);pav.addColorStop(0,'#27213e');pav.addColorStop(.63,'#121126');pav.addColorStop(1,'#0a0b19');
  band(-1.33,1.33,'#120d27');band(-1,1,pav);
  function edge(side,col,op,w){g.beginPath();g.moveTo(...xy(side,0));for(let k=1;k<32;k++)g.lineTo(...xy(side,k/31));g.lineWidth=w;g.strokeStyle=rgba(col,op);g.stroke()}
  for(const side of [-1,1]){const color=side<0?c[4]:c[3];edge(side,color,.11,10);edge(side,color,.27,4);edge(side,color,.76,1.25);edge(1.16*side,color,.19,1)}
  for(let k=0;k<26;k++){
   const depth=fract(k/26+t*.12),z=depth*depth*.99;
   const x1=xy(-1.35,z),x2=xy(-1.02,z),x3=xy(1.02,z),x4=xy(1.35,z),a=.08+.23*z;
   line(g,...x1,...x2,c[4],a,1.2*z+.4);line(g,...x3,...x4,c[3],a,1.2*z+.4)
  }
  for(let k=0;k<13;k++){
   const d=fract(k/13+t*.13),z=d*d,near=Math.min(1,(d+.032)*(d+.032));
   for(const mid of [-.34,.34]){
    const x1=xy(mid,z),x2=xy(mid,near),a=(.16+.30*z)*(1-Math.pow(z,12));
    line(g,...x1,...x2,c[5],a,Math.max(.6,z*5));
   }
  }
  for(let k=0;k<10;k++){
   const d=fract(k*.10+t*.115),z=d*d;if(z<.025||z>.92)continue;
   for(const side of [-1,1]){const [x,y]=xy(side*1.03,z),color=side<0?c[4]:c[3];const h=H*.056*z;
    line(g,x,y,x,y-h,color,.38,Math.max(.6,z*2));dot(g,x,y-h,.70+z*2,color,.75);glow(g,x,y-h,5+24*z,color,.33)}
  }
  const start=fract(t*.021+.31),[carX,carY]=xy(.22,start*start*.84),d=W*.042*start;
  for(const side of [-1,1]){dot(g,carX+side*d,carY,1+start*1.3,c[4],.68);glow(g,carX+side*d,carY,3+start*12,c[2],.36)}
 }
 function hood(g,W,H,t,pal){
  const c=C[pal%3],cx=W*.5,y=H*.935,unit=Math.max(17,Math.min(W*.084,H*.09)),left=cx-unit*1.45,right=cx+unit*1.45;
  const body=g.createLinearGradient(0,H*.855,0,H);body.addColorStop(0,'#15142b');body.addColorStop(.48,'#090916');body.addColorStop(1,'#050511');
  g.beginPath();g.moveTo(0,H*.967);g.quadraticCurveTo(W*.20,H*.905,W*.35,H*.928);g.quadraticCurveTo(W*.40,H*.83,cx,H*.85);g.quadraticCurveTo(W*.60,H*.83,W*.65,H*.928);g.quadraticCurveTo(W*.80,H*.905,W,H*.967);g.lineTo(W,H);g.lineTo(0,H);g.closePath();g.fillStyle=body;g.fill();g.lineWidth=1.5;g.strokeStyle=rgba(c[4],.40);g.stroke();
  for(const [j,x] of [[0,left],[1,right]]){
   const r=unit*.57,col=j?c[4]:c[3];dot(g,x,y,r,'#090c1b',1);ellipse(g,x,y,r,r,col,.43,1.1);
   for(let k=0;k<13;k++){const a=(.77+k*.119)*Math.PI;const u=r*(k%3?.77:.67);line(g,x+u*Math.cos(a),y+u*Math.sin(a),x+r*.87*Math.cos(a),y+r*.87*Math.sin(a),col,k%3?.43:.73,1)}
   const n=(j?1.74:1.30)+.12*Math.sin(t*.45+j*1.9)+.046*Math.sin(t*.93+j);
   line(g,x,y,x+r*.64*Math.cos(n*Math.PI),y+r*.64*Math.sin(n*Math.PI),col,.9,1.1);dot(g,x,y,1.6,col,.87);
  }
  const w=unit*.59;g.fillStyle='#101932';g.fillRect(cx-w,y-unit*.28,w*2,unit*.56);
  g.font=Math.max(6,unit*.23)+'px monospace';g.textAlign='center';g.fillStyle=rgba(c[3],.74);g.fillText('NIGHT',cx,y-unit*.02);
  g.font=Math.max(5,unit*.17)+'px monospace';g.fillStyle=rgba(c[5],.52);g.fillText('DRIVE',cx,y+unit*.20);
  for(let i=0;i<6;i++)line(g,cx+w*.25+i*unit*.06,y+unit*.35,cx+w*.29+i*unit*.06,y+unit*.35,c[4],.35);
 }
 function bandGlow(g,W,H,t,pal){
  const c=C[pal%3];
  g.save();g.globalCompositeOperation='screen';
  for(let i=0;i<5;i++){const y=H*(.28+i*.027)+Math.sin(t*.44+i)*H*.018;
   g.beginPath();g.moveTo(0,y+H*.16);g.bezierCurveTo(W*.30,y+H*.04,W*.72,y-H*.12,W,y-H*.18);g.strokeStyle=rgba(c[i%2?3:4],.038+i*.007);g.lineWidth=1+i*1.8;g.stroke()}
  g.restore();
 }
 function tap(x,y,t,pal){
  const k=choice(tapBag,4),rnd=seeded((Math.random()*4294967295)>>>0),phase=rnd()*TAU;
  taps.push({x,y,t,k,phase,pal,parts:Array.from({length:k===1?13:23},(_,i)=>[phase+i*TAU/23+rnd()*.45,.42+rnd()*.66,.4+rnd()*.60])});if(taps.length>7)taps.shift();
  return k;
 }
 function beginTrail(){return choice(trailBag,4)}
 function addTrail(id,k,point,prev,t,pal){
  const from=prev??point,dx=point.x-from.x,dy=point.y-from.y,len=Math.hypot(dx,dy);
  if(prev&&len<4)return prev;
  const n=Math.min(32,Math.max(1,Math.ceil(len/8)));
  const a=len?Math.atan2(dy,dx):0,c=C[pal%3];
  for(let j=1;j<=n;j++){
   const x=from.x+dx*j/n,y=from.y+dy*j/n;paths.push({id,k,x,y,a,t,pal});
   if(j%2||n===1){
    const r=Math.random(),side=Math.random()<.5?-1:1,dir=a+side*(1.25+r*.7);
    motes.push({x,y,vx:Math.cos(dir)*(10+r*39),vy:Math.sin(dir)*(10+r*36)-9,t,k,life:1.3+r*1.25,r,color:c[3+(j%3)]});
   }
  }
  if(paths.length>410)paths.splice(0,paths.length-410);if(motes.length>275)motes.splice(0,motes.length-275);
  return point;
 }
 function trace(g,t){
  paths=paths.filter(p=>t-p.t<2.35);motes=motes.filter(p=>t-p.t<p.life);taps=taps.filter(p=>t-p.t<2.65);
  g.save();g.globalCompositeOperation='screen';g.lineCap='round';
  for(let i=1;i<paths.length;i++){
   const a=paths[i-1],b=paths[i];if(a.id!==b.id)continue;
   const c=C[b.pal%3],life=clamp(1-(t-b.t)/2.35)**1.65;if(life<.01)continue;
   const mode=b.k;line(g,a.x,a.y,b.x,b.y,c[mode===1?4:3],life*.17,mode===2?14:10);
   if(mode!==1||i%3!==0)line(g,a.x,a.y,b.x,b.y,c[mode===2?5:3],life*.72,mode===2?2.2:1.4);
   if(mode!==3||i%3===0){const aa=a.a+Math.PI*.5,ba=b.a+Math.PI*.5,w=mode===2?7:mode===0?5:3;
    line(g,a.x+Math.cos(aa)*w,a.y+Math.sin(aa)*w,b.x+Math.cos(ba)*w,b.y+Math.sin(ba)*w,c[4],life*.54,1.3)}
  }
  for(const m of motes){
   const d=t-m.t,f=clamp(1-d/m.life)**1.5,x=m.x+m.vx*d,y=m.y+m.vy*d;
   if(m.k===1)line(g,x,y,x-m.vx*.16,y-m.vy*.16,m.color,f*.77,.8+m.r);
   else if(m.k===3){line(g,x-2.4,y,x+2.4,y,m.color,f*.71,.8);line(g,x,y-2.4,x,y+2.4,m.color,f*.71,.8)}
   else{dot(g,x,y,.7+m.r*1.8,m.color,f*.75);if(m.k===2)ellipse(g,x,y,2+m.r*4,2+m.r*4,m.color,f*.53,.8)}
  }
  for(const q of taps){
   const age=t-q.t,p=clamp(age/2.65),expand=1-(1-p)**2.5,a=(1-p)**1.8*Math.min(1,age/.14),c=C[q.pal%3],rad=7+90*expand;
   if(q.k===0||q.k===3){ellipse(g,q.x,q.y,rad,rad*(q.k===3?.43:.76),c[3],a*.70,1.6,q.phase);ellipse(g,q.x,q.y,rad*.66,rad*.43,c[4],a*.49,1.1,-q.phase)}
   let last=null;
   for(let i=0;i<q.parts.length;i++){
    const [theta,d,s]=q.parts[i],ang=theta+(q.k===3?expand:0),r=rad*d,x=q.x+Math.cos(ang)*r,y=q.y+Math.sin(ang)*r*(q.k===1?.65:.90)-p*22,color=c[3+i%3];
    if(q.k===1&&last&&i%4!==0)line(g,...last,x,y,color,a*.55,.88);
    if(q.k===2)line(g,x,y,x-Math.cos(ang)*(7+16*expand),y-Math.sin(ang)*(7+16*expand),color,a*.76,1+s);
    else if(i%4===0){line(g,x-4*s,y,x+4*s,y,color,a*.83);line(g,x,y-4*s,x,y+4*s,color,a*.83)}
    else dot(g,x,y,.65+1.8*s,color,a*.88);
    last=[x,y];
   }
   glow(g,q.x,q.y,16+rad*.65,c[4],a*.45);
  }
  g.restore();
 }
 return {base,road,hood,bandGlow,tap,beginTrail,addTrail,trace,clear(){taps=[];paths=[];motes=[]}};
})();