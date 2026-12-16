/* Original procedural artwork for Midnight Mycelium. No image or data downloads. */
const cosmicWeb = (() => {
 const TAU=Math.PI*2, clamp=(n)=>Math.max(0,Math.min(1,n)), mix=(a,b,t)=>a+(b-a)*t;
 const palettes=[
  ['#050718','#0c1536','#a187ff','#73cfff','#ffc79f','#e0ddff'],
  ['#030e19','#0a2432','#6a86f9','#66ead1','#ffca91','#d0fcff'],
  ['#10091c','#27112e','#e197ff','#8aacff','#ffab85','#ffe5db']
 ];
 const hubs=[[-.11,.62],[.12,.66],[.32,.34],[.49,.57],[.69,.29],[.89,.43],[1.10,.22],[.77,.76],[.99,.91],[.32,1.02],[.07,.07],[.58,-.10],[.54,.94],[.94,.02]];
 const pairs=[[0,1],[1,2],[1,3],[1,9],[2,3],[2,10],[2,11],[2,4],[3,4],[3,7],[3,9],[3,12],[4,5],[4,11],[4,13],[4,7],[5,6],[5,7],[5,8],[5,13],[7,8],[7,12],[9,12]];
 let width=1,height=1,unit=1,colors=palettes[0],nodes=[],threads=[],stars=[],waves=[],marks=[],seeds=[];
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
 function point(e,s,n=0){
  const b=Math.sin(Math.PI*s);
  const off=b*(e.bend+Math.sin(s*6+e.phase)*e.bend*.48+n);
  return [mix(e.a.x,e.b.x,s)+e.nx*off,mix(e.a.y,e.b.y,s)+e.ny*off];
 }
 function filament(g,e,offset,c,a,lineWidth){
  g.beginPath();
  for(let i=0;i<=28;i++){const [x,y]=point(e,i/28,offset);i?g.lineTo(x,y):g.moveTo(x,y);}
  g.strokeStyle=alpha(c,a);g.lineWidth=lineWidth;g.stroke();
 }
 function base(g,w,h,pal) {
  width=w;height=h;unit=Math.min(w,h);colors=palettes[pal%3];const c=colors,r=random(82017);
  const bg=g.createLinearGradient(0,0,w,h);bg.addColorStop(0,c[0]);bg.addColorStop(.5,c[1]);bg.addColorStop(1,c[0]);g.fillStyle=bg;g.fillRect(0,0,w,h);
  nodes=hubs.map(([x,y],i)=>({x:x*w,y:y*h,rot:(r()-.5)*Math.PI,glow:[1,2,3,4,5,7,12].includes(i)}));
  threads=pairs.map(([a,b],i)=>{
   const p=nodes[a],q=nodes[b],len=Math.hypot(q.x-p.x,q.y-p.y);
   return {a:p,b:q,ai:a,bi:b,nx:-(q.y-p.y)/len,ny:(q.x-p.x)/len,bend:unit*(r()-.5)*.16,phase:r()*TAU,color:c[2+i%3]};
  });
  g.save();g.globalCompositeOperation='screen';
  for(const [x,y,z,k] of [[.31,.36,.29,2],[.61,.25,.36,3],[.67,.73,.38,2],[.16,.69,.33,4],[.87,.47,.31,3]])glow(g,x*w,y*h,Math.max(w*.19,unit*z),c[k],.16);
  for(let i=0;i<900;i++){const x=r()*w,y=r()*h,z=r();dot(g,x,y,.27+z*z*.92,c[2+Math.floor(r()*4)],.10+z*.29);}
  for(const e of threads){
   filament(g,e,0,e.color,.045,unit*.044);
   filament(g,e,0,e.color,.095,unit*.016);
   for(let k=0;k<13;k++)filament(g,e,(r()-.5)*unit*.10,k%3===0?c[5]:e.color,.03+r()*.15,.52+r()*.83);
   for(let k=0;k<165;k++){
    const s=r(),offset=(r()+r()+r()-1.5)*unit*.06;
    const [x,y]=point(e,s,offset),z=r();
    dot(g,x+(r()-.5)*3,y+(r()-.5)*3,.25+z*z*1.05,e.color,.09+z*.33);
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
  stars=Array.from({length:61},()=>[r(),r(),r(),r()]);g.restore();
 }
 function draw(g,t){
  const c=colors;g.save();g.globalCompositeOperation='screen';
  for(const [x,y,z,k] of stars){
   const xx=x*width+Math.sin(t*.10+k*TAU)*z*8,yy=y*height+Math.cos(t*.13+x*TAU)*z*6;
   const a=.25+.22*Math.sin(t*.55+z*18);
   dot(g,xx,yy,.32+z*1.17,c[2+Math.floor(k*4)],a);
  }
  for(let i=0;i<threads.length;i++){
   const e=threads[i];
   for(let j=0;j<3;j++){
    const s=(t*(.021+j*.005)+i*.213+j*.36)%1;
    const [x,y]=point(e,s,Math.sin(t*.35+i+j)*unit*.011);
    const a=Math.sin(Math.PI*s)*(.48+j*.08);
    if(j===0)glow(g,x,y,12,e.color,a*.66);
    dot(g,x,y,.72+j*.34,j===0?c[5]:e.color,a);
   }
  }
  waves=waves.filter(w=>t-w.t<3.4);
  for(const w of waves){
   const age=t-w.t,p=clamp(age/3.4),a=Math.sin(Math.PI*Math.min(age/.25,1)/2)*(1-p)**1.4;
   glow(g,w.x,w.y,14+p*64,c[4],a*.32);
   g.beginPath();g.ellipse(w.x,w.y,5+p*69,4+p*49,w.rot,0,TAU);g.lineWidth=1;g.strokeStyle=alpha(c[3],a*.36);g.stroke();
   for(const e of threads){
    if(e.ai!==w.node&&e.bi!==w.node)continue;
    const progress=clamp((age-.13)/2.6),s=e.ai===w.node?progress:1-progress;
    const [x,y]=point(e,s);
    glow(g,x,y,15,e.color,a*.75);dot(g,x,y,1.45,c[5],a*.84);
   }
  }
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
 function tap(x,y,t){
  let node=0,val=Infinity;
  nodes.forEach((n,i)=>{const d=Math.hypot(x-n.x,y-n.y);if(d<val){val=d;node=i;}});
  waves.push({x,y,t,node,rot:Math.random()*Math.PI});if(waves.length>6)waves.shift();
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
 return {base,draw,tap,addTrail,clear(){waves=[];marks=[];seeds=[];}};
})();
