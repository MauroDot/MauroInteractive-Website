/* Lone Star Night — procedural Hill Country after dark. */
const loneStarNight=(()=>{
 let W=1,H=1,P=0,m=1,sparks=[],trails=[],grass=[],flies=[],stars=[];
 const colors=[
  {top:'#060a20',mid:'#151a3c',edge:'#6b425a',land:'#101924',front:'#090e19',dust:'199,172,243',glow:'255,205,122',leaf:'91,109,82'},
  {top:'#050e1c',mid:'#112940',edge:'#285861',land:'#102228',front:'#09151c',dust:'156,218,231',glow:'211,235,154',leaf:'73,129,106'},
  {top:'#140c20',mid:'#432039',edge:'#8e4c51',land:'#261b28',front:'#130e19',dust:'243,192,199',glow:'255,211,150',leaf:'145,104,92'}
 ];
 let c=colors[0];
 const rgba=(n,a)=>'rgba('+n+','+a+')', TAU=Math.PI*2;
 const rng=n=>()=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296};
 const hill=(x,j)=>H*(.665+j*.061+.021*Math.cos(x*2.6+j*.93)+.022*Math.sin(x*5.5+j*1.6)+.008*Math.cos(x*11+j));
 function glow(g,x,y,r,color,a){
  if(r<=0||a<=0)return;
  const b=g.createRadialGradient(x,y,0,x,y,r);b.addColorStop(0,rgba(color,a));b.addColorStop(.29,rgba(color,a*.37));b.addColorStop(1,rgba(color,0));
  g.fillStyle=b;g.fillRect(x-r,y-r,2*r,2*r);
 }
 function base(g,w,h,p){
  W=w;H=h;m=Math.min(w,h);P=p;c=colors[p];
  const r=rng(43192),sky=g.createLinearGradient(0,0,0,H*.79);
  sky.addColorStop(0,c.top);sky.addColorStop(.57,c.mid);sky.addColorStop(1,c.edge);
  g.fillStyle=sky;g.fillRect(0,0,W,H);
  const cx=W*.61,cy=H*.31;
  g.save();g.translate(cx,cy);g.rotate(-.46);g.scale(1,.18);
  glow(g,0,0,Math.max(W*.66,H*.7),c.dust,.20);
  g.restore();
  for(let i=0;i<960;i++){const a=r()*2-1,b=(r()+r()+r()-1.5)/1.5,x=cx+a*W*.69,y=cy-a*Math.min(W*.25,H*.34)+b*m*.16;g.fillStyle=rgba(c.dust,.035+r()*.18*(1-Math.abs(b)));g.fillRect(x,y,.55+r()*1.3,.55+r()*1.3)}
  stars=Array.from({length:124},()=>[r()*W,r()*H*.64,r(),r()*TAU]);
  const moonX=W*.76,moonY=H*.235,moonR=Math.max(10,m*.029);
  glow(g,moonX,moonY,moonR*4,c.glow,.27);
  g.beginPath();g.arc(moonX,moonY,moonR,0,TAU);
  const lunar=g.createLinearGradient(moonX-moonR,moonY-moonR,moonX+moonR,moonY+moonR);lunar.addColorStop(0,'#fff2cf');lunar.addColorStop(1,'#e9c797');g.fillStyle=lunar;g.fill();
  g.save();g.clip();for(let j=0;j<22;j++){g.fillStyle='rgba(120,84,112,.08)';g.beginPath();g.arc(moonX+(r()-.5)*moonR*1.9,moonY+(r()-.5)*moonR*1.86,moonR*(.05+r()*.26),0,TAU);g.fill()}g.restore();
  for(let j=0;j<4;j++){
   g.beginPath();g.moveTo(0,H);
   for(let k=0;k<=150;k++)g.lineTo(k/150*W,hill(k/150,j));
   g.lineTo(W,H);g.closePath();
   g.fillStyle=[rgba(c.leaf,.48),c.land,c.land,c.front][j];g.fill();
   if(j===1||j===2){g.strokeStyle=rgba(c.dust,.085);g.lineWidth=1;g.stroke()}
  }
  // Dim ranch window, fence posts, and a windmill silhouette.
  const x=W*.19,y=hill(.19,1)+m*.012,s=Math.max(4,m*.017);
  g.fillStyle=c.front;g.fillRect(x-s,y-s,s*2.2,s);
  g.beginPath();g.moveTo(x-s*1.28,y-s);g.lineTo(x+s*.1,y-s*1.8);g.lineTo(x+s*1.45,y-s);g.closePath();g.fill();
  glow(g,x+s*.54,y-s*.48,s*1.9,c.glow,.48);
  g.fillStyle=rgba(c.glow,.83);g.fillRect(x+s*.46,y-s*.58,s*.27,s*.27);
  let old;
  for(let k=0;k<=9;k++){const u=.50+k*.044,xx=W*u,yy=hill(u,2)+m*.028,hh=m*.023;
   g.strokeStyle=rgba(c.leaf,.48);g.lineWidth=Math.max(1,m*.0017);g.beginPath();g.moveTo(xx,yy);g.lineTo(xx+hh*.12,yy-hh);g.stroke();
   if(old){g.lineWidth=.65;for(const shift of [.24,.66]){g.beginPath();g.moveTo(old[0],old[1]-hh*shift);g.lineTo(xx,yy-hh*shift);g.stroke()}}old=[xx,yy];
  }
  grass=Array.from({length:Math.min(154,Math.ceil(W/5))},(_,j)=>{const x=(j+r())/Math.min(154,Math.ceil(W/5));return [x*W,hill(x,3)+(r()-.18)*H*.19,m*(.014+r()*.087),r()*TAU,r(),r()]});
  flies=Array.from({length:27},()=>[r()*W,hill(r(),2)+(.025+r()*.13)*H,r()*TAU,r(),r()]);
 }
 function draw(g,t){
  for(const [x,y,z,ph] of stars){
   if(y>hill(x/W,0)-2)continue;
   const a=.27+z*.48+.12*Math.sin(t*.75+ph);g.fillStyle=rgba(c.dust,a);
   g.beginPath();g.arc(x,y,.35+z*1.3,0,TAU);g.fill();
   if(z>.965){g.strokeStyle=rgba(c.glow,a*.50);g.lineWidth=.65;g.beginPath();g.moveTo(x-3,y);g.lineTo(x+3,y);g.moveTo(x,y-3);g.lineTo(x,y+3);g.stroke()}
  }
  const wx=W*.80, wy=hill(.80,1)+m*.022,rr=m*.032, top=wy-m*.096;
  g.strokeStyle=rgba(c.leaf,.64);g.lineWidth=Math.max(1,m*.0022);
  g.beginPath();g.moveTo(wx-rr*.53,wy);g.lineTo(wx,top);g.lineTo(wx+rr*.53,wy);g.moveTo(wx-rr*.32,wy-m*.033);g.lineTo(wx+rr*.32,wy-m*.033);g.stroke();
  for(let k=0;k<9;k++){const a=t*.20+k*TAU/9;g.beginPath();g.moveTo(wx+Math.cos(a)*rr*.26,top+Math.sin(a)*rr*.26);g.lineTo(wx+Math.cos(a+.13)*rr,top+Math.sin(a+.13)*rr);g.stroke()}
  for(const [x,y,h,ph,z,seed] of grass){
   const bend=(Math.sin(t*.71+x/W*4)*.20+Math.sin(t*.34+ph)*.11+z*.18-.07)*h;
   g.lineWidth=.55+z*1.7;g.strokeStyle=rgba(c.leaf,.18+z*.56);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+bend*.23,y-h*.63,x+bend,y-h);g.stroke();
   if(z>.62){g.fillStyle=rgba(seed>.68?c.glow:c.leaf,.29+z*.27);g.beginPath();g.ellipse(x+bend,y-h,h*.039,h*.115,bend/h,0,TAU);g.fill()}
  }
  for(const [x,y,ph,z,k] of flies){
   const a=Math.max(0,Math.sin(t*(.52+z*.40)+ph))**2*.65;const xx=x+Math.cos(t*(.26+k*.16)+ph)*m*.035,yy=y+Math.sin(t*.45+ph)*m*.025;
   glow(g,xx,yy,7+z*8,c.glow,a*.71);g.fillStyle=rgba(c.glow,a);g.fillRect(xx,yy,1.4,1.4);
  }
  trails=trails.filter(v=>t-v.t<3.8);
  for(const v of trails){
   const f=Math.max(0,1-(t-v.t)/3.8),x=v.x+Math.sin((t-v.t)+v.ph)*3,y=v.y-(t-v.t)*4;
   if(v.link){g.strokeStyle=rgba(v.hue,f*.32);g.lineWidth=.8;g.beginPath();g.moveTo(v.link.x,v.link.y-(t-v.link.t)*4);g.quadraticCurveTo((v.link.x+x)/2,y-3,x,y);g.stroke()}
   glow(g,x,y,5+v.r,v.hue,f*.45);g.fillStyle=rgba(v.hue,f*.83);g.fillRect(x,y,v.r,v.r);
  }
  sparks=sparks.filter(s=>t-s.t<3);
  for(const s of sparks){
   const dt=t-s.t, f=Math.max(0,1-dt/3),d=(1-Math.exp(-dt*1.55))*s.speed;
   const x=s.x+Math.cos(s.a)*d,y=s.y+Math.sin(s.a)*d-dt*8;
   glow(g,x,y,5+s.r*2,s.hue,f*.61);g.fillStyle=rgba(s.hue,f*.88);
   g.beginPath();g.arc(x,y,s.r*f+.24,0,TAU);g.fill();
  }
 }
 function tap(x,y,t){
  const petals=Math.random()>.53,phase=Math.random()*TAU,n=petals?24:16;
  for(let i=0;i<n;i++)sparks.push({x,y,t,a:petals?phase+i*TAU/n:Math.random()*TAU,speed:(10+Math.random()*30)*(petals?1+.22*Math.sin(i*TAU*5/n):1),r:.7+Math.random()*1.4,hue:i%4===0?c.dust:c.glow});
  if(sparks.length>96)sparks.splice(0,sparks.length-96);
 }
 function addTrail(token,variant,p,last,t){
  const d=last?Math.hypot(last.x-p.x,last.y-p.y):0;if(last&&d<5)return last;
  const n=Math.max(1,Math.min(24,Math.ceil(d/9)));
  let link=last?.mark;
  for(let i=1;i<=n;i++){
   const f=i/n,x=last?last.x+(p.x-last.x)*f:p.x,y=last?last.y+(p.y-last.y)*f:p.y;
   const mark={x,y,t,link:variant>.46&&d<110&&link?{x:link.x,y:link.y,t:link.t}:null,r:.9+Math.random()*1.3,ph:Math.random()*TAU,hue:variant>.46?c.dust:c.glow};
   trails.push(mark);link=mark;
   if(Math.random()>.65)trails.push({...mark,x:x+(Math.random()-.5)*16,y:y+(Math.random()-.5)*14,link:null,r:1,hue:c.glow});
  }
  if(trails.length>150)trails.splice(0,trails.length-150);
  return {x:p.x,y:p.y,mark:link};
 }
 return {base,draw,tap,addTrail,clear(){sparks=[];trails=[]}};
})();
