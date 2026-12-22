/* Synaptic Nocturne - stylized microscopy, not a biological simulation. */
const synapticNocturne=(()=>{
 const TAU=Math.PI*2, MAX_PULSES=36, MAX_TRACES=132;
 const palettes=[
  ['#09091a','#111c38','154,116,244','103,234,221','255,184,224','203,244,255'],
  ['#04141e','#102c38','79,175,215','137,239,212','255,229,173','208,254,244'],
  ['#170b22','#352037','216,127,203','151,163,247','255,193,149','251,221,245']
 ];
 let W=1,H=1,S=1,C=palettes[0],cells=[],edges=[],particles=[],pulses=[],traces=[],flares=[],nextAt=null,sequence=0,lastTick=-Infinity;
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
 const rgba=(c,a)=>'rgba('+c+','+clamp(a)+')';
 const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const mix=(a,b,t)=>a+(b-a)*t;
 const unit=a=>({x:Math.cos(a),y:Math.sin(a)});
 const at=(c,d,r)=>({x:c.x+d.x*r,y:c.y+d.y*r});
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 function dot(g,x,y,r,color,a=1){g.fillStyle=rgba(color,a);g.beginPath();g.arc(x,y,Math.max(.15,r),0,TAU);g.fill()}
 function glow(g,x,y,r,c,a){if(a<=0)return;const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,rgba(c,a));gr.addColorStop(.36,rgba(c,a*.30));gr.addColorStop(1,rgba(c,0));g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}
 function curve(a,b,bend){const dx=b.x-a.x,dy=b.y-a.y;return [a,{x:a.x+dx*.34-dy*bend,y:a.y+dy*.34+dx*bend},{x:a.x+dx*.68+dy*bend*.72,y:a.y+dy*.68-dx*bend*.72},b]}
 function point(c,t){const u=1-t;return{x:u*u*u*c[0].x+3*u*u*t*c[1].x+3*u*t*t*c[2].x+t*t*t*c[3].x,y:u*u*u*c[0].y+3*u*u*t*c[1].y+3*u*t*t*c[2].y+t*t*t*c[3].y}}
 function stroke(g,c,from,to,width,color,a){
  if(to<=from)return;g.beginPath();for(let i=0;i<=20;i++){const p=point(c,mix(from,to,i/20));if(!i)g.moveTo(p.x,p.y);else g.lineTo(p.x,p.y)}
  g.lineWidth=Math.max(.45,width);g.strokeStyle=rgba(color,a);g.lineCap='round';g.lineJoin='round';g.stroke();
 }
 // A tapering, translucent membrane rather than an unvarying line.
 function sheath(g,c,from,to,r0,r1,color,alpha=1){
  const left=[],right=[],n=22;
  for(let j=0;j<=n;j++){const t=mix(from,to,j/n),p=point(c,t),a=point(c,clamp(t-.002)),b=point(c,clamp(t+.002)),L=Math.max(.001,dist(a,b));const r=mix(r0,r1,Math.pow(j/n,.72))*(1+.06*Math.sin(j*.77));const dx=(b.y-a.y)/L*r,dy=-(b.x-a.x)/L*r;left.push({x:p.x+dx,y:p.y+dy});right.push({x:p.x-dx,y:p.y-dy})}
  g.beginPath();g.moveTo(left[0].x,left[0].y);for(const p of left.slice(1))g.lineTo(p.x,p.y);for(const p of right.reverse())g.lineTo(p.x,p.y);g.closePath();
  g.fillStyle=rgba(color,.17*alpha);g.fill();g.lineWidth=.85;g.strokeStyle=rgba(C[5],.29*alpha);g.stroke();stroke(g,c,from,to,Math.min(2,r1*.9),color,.32*alpha);
 }
 function membrane(g,n,f=1){
  const poly=[],div=36;
  for(let i=0;i<div;i++){const a=i/div*TAU,r=n.r*f*(.93+.13*Math.sin(a*3+n.phase)+.09*Math.sin(a*5-n.phase*1.7)+.045*Math.cos(a*9+n.phase));poly.push(at(n,unit(a),r))}
  g.beginPath();const last=poly[div-1],first=poly[0];g.moveTo((last.x+first.x)/2,(last.y+first.y)/2);
  for(let i=0;i<div;i++){const p=poly[i],q=poly[(i+1)%div];g.quadraticCurveTo(p.x,p.y,(p.x+q.x)/2,(p.y+q.y)/2)}g.closePath();
 }
 function dendrite(g,n,angle,depth,r,alpha){
  const start=at(n,unit(angle),n.r*.59),len=n.r*(1.55+r()*1.8),end=at(start,unit(angle+(r()-.5)*.6),len);
  const c=curve(start,end,(r()-.5)*.38),color=n.color;
  sheath(g,c,0,1,n.r*.18,Math.max(.8,n.r*.011),color,alpha);
  if(depth>0)for(let j=0;j<2;j++){const q=point(c,.42+r()*.43),a2=angle+(j?1:-1)*(.40+r()*.72),end2=at(q,unit(a2),n.r*(.65+r()*1.2)),b=curve(q,end2,(r()-.5)*.30);sheath(g,b,0,1,n.r*.042,.65,color,alpha*.72);if(r()>.35){const u=point(b,.62),v=at(u,unit(a2+(j?-.63:.63)),n.r*.67);stroke(g,curve(u,v,.13),0,1,.75,C[5],.22*alpha)}}
 }
 function soma(g,n,r,alpha=1){
  glow(g,n.x,n.y,n.r*2.1,n.color,.13*alpha);
  membrane(g,n);const sh=g.createRadialGradient(n.x-n.r*.28,n.y-n.r*.31,n.r*.05,n.x,n.y,n.r*1.15);
  sh.addColorStop(0,rgba(n.color,.56*alpha));sh.addColorStop(.35,rgba(n.color,.28*alpha));sh.addColorStop(.78,rgba(C[2],.25*alpha));sh.addColorStop(1,rgba(C[5],.46*alpha));g.fillStyle=sh;g.fill();g.lineWidth=Math.max(1.1,n.r*.026);g.strokeStyle=rgba(C[5],.64*alpha);g.stroke();
  membrane(g,n,.92);g.lineWidth=Math.max(.5,n.r*.012);g.strokeStyle=rgba(n.color,.62*alpha);g.stroke();
  g.save();membrane(g,n,.87);g.clip();
  // Original granular cytoplasm and internal fibers; no stock imagery.
  for(let j=0;j<55;j++){const a=r()*TAU,rr=n.r*.82*Math.sqrt(r()),p=at(n,unit(a),rr),z=n.r*(.015+r()*.052);dot(g,p.x,p.y,z,j%3===0?C[4]:C[5],(.05+r()*.23)*alpha);if(j%6===0)dot(g,p.x+z*.2,p.y-z*.2,z*.4,C[5],.31*alpha)}
  for(let j=0;j<6;j++){const a=j*TAU/6+n.phase,q=at(n,unit(a),n.r*.82);stroke(g,curve(n,q,.30*Math.sin(j+n.phase)),.32,1,.8,C[5],.20*alpha)}
  const cx=n.x+n.r*.11*Math.cos(n.phase),cy=n.y+n.r*.11*Math.sin(n.phase),nr=n.r*.35;
  const nucleus=g.createRadialGradient(cx-nr*.28,cy-nr*.23,nr*.04,cx,cy,nr);nucleus.addColorStop(0,rgba(C[2],.82*alpha));nucleus.addColorStop(.63,rgba('9,16,37',.92*alpha));nucleus.addColorStop(1,rgba(n.color,.79*alpha));g.fillStyle=nucleus;g.beginPath();g.ellipse(cx,cy,nr,nr*.83,n.phase,0,TAU);g.fill();g.lineWidth=1;g.strokeStyle=rgba(C[5],.48*alpha);g.stroke();
  for(let j=0;j<14;j++){const a=r()*TAU,rr=nr*.64*Math.sqrt(r());dot(g,cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*.8,nr*(.06+r()*.11),C[5],.12*alpha)}
  dot(g,cx-nr*.12,cy+nr*.06,nr*.16,C[4],.38*alpha);g.restore();
 }
 function resetActivity(){pulses=[];traces=[];flares=[];nextAt=null;sequence=0;lastTick=-Infinity;for(const cell of cells){cell.lit=-100;cell.strength=0;cell.touched=-100}}
 function base(g,w,h,p){
  W=w;H=h;S=Math.min(w,h);C=palettes[p]||palettes[0];const r=rng(120622);
  const bg=g.createLinearGradient(0,0,W,H);bg.addColorStop(0,C[0]);bg.addColorStop(.53,C[1]);bg.addColorStop(1,C[0]);g.fillStyle=bg;g.fillRect(0,0,W,H);
  for(let i=0;i<6;i++)glow(g,W*r(),H*r(),S*(.23+r()*.38),i%2?C[2]:C[3],.085+r()*.065);
  // Out-of-focus tissue behind the foreground neurons, cached once per scene/palette.
  for(let i=0;i<12;i++){
   const n={x:W*r(),y:H*r(),r:S*(.024+r()*.033),phase:r()*TAU,color:i%2?C[2]:C[3]};
   for(let j=0;j<3;j++)dendrite(g,n,j*TAU/3+n.phase,0,r,.24);
   glow(g,n.x,n.y,n.r*2.2,n.color,.09);membrane(g,n);g.fillStyle=rgba(n.color,.045);g.fill();g.strokeStyle=rgba(n.color,.15);g.lineWidth=1.1;g.stroke();dot(g,n.x,n.y,n.r*.28,C[2],.06);
  }
  const positions=W>=H?[[.10,.28],[.32,.16],[.62,.24],[.87,.31],[.76,.66],[.48,.61],[.19,.70],[.38,.91],[.89,.88]]:[[.28,.15],[.73,.24],[.23,.40],[.72,.48],[.37,.64],[.77,.80],[.18,.88]];
  cells=positions.map(([x,y],i)=>({id:i,x:x*W,y:y*H,r:S*(.055+r()*.033),phase:r()*TAU,color:i%3===0?C[2]:C[3],links:[]}));
  // A sparse connected network plus a few local branches, not a complete graph.
  edges=[];const pairs=[];for(let i=0;i<cells.length;i++)for(let j=i+1;j<cells.length;j++)pairs.push([i,j,dist(cells[i],cells[j])]);pairs.sort((a,b)=>a[2]-b[2]);
  const parent=cells.map((_,i)=>i);const root=i=>parent[i]===i?i:(parent[i]=root(parent[i]));
  function connect(i,j,len){const a=cells[i],b=cells[j],dir={x:(b.x-a.x)/len,y:(b.y-a.y)/len};const path=curve(at(a,dir,a.r*.60),at(b,dir,-b.r*.62),(r()-.5)*.37),gap=.026;const e={i,j,path,len,split:.70+r()*.13,gap};a.links.push(edges.length);b.links.push(edges.length);edges.push(e)}
  for(const [i,j,len] of pairs)if(root(i)!==root(j)){parent[root(i)]=root(j);connect(i,j,len)}
  for(const [i,j,len] of pairs)if(edges.length<cells.length+3&&len<S*.52&&cells[i].links.length<3&&cells[j].links.length<3&&!edges.some(e=>e.i===i&&e.j===j))connect(i,j,len);
  for(const n of cells){const count=4+Math.floor(r()*2);for(let j=0;j<count;j++)dendrite(g,n,j*TAU/count+n.phase+(r()-.5)*.26,1,r,.78)}
  for(const e of edges){const a=cells[e.i],b=cells[e.j],u=e.split;
   sheath(g,e.path,0,u,a.r*.24,Math.max(1.7,S*.0031),a.color,.92);
   // distal branch is drawn in reverse in the same path, widening into the target soma
   sheath(g,e.path,u+e.gap,1,Math.max(1.3,S*.0025),b.r*.21,b.color,.88);
   for(const v of [u,u+e.gap]){const q=point(e.path,v);dot(g,q.x,q.y,Math.max(1.6,S*.0035),C[5],.43)}
   const tip=point(e.path,u);glow(g,tip.x,tip.y,S*.016,C[4],.22);
  }
  for(const n of cells)soma(g,n,r);
  particles=Array.from({length:65},()=>[r(),r(),r(),r()*TAU,r()]);
  resetActivity();
 }
 function nearest(x,y){let idx=0,best=Infinity;for(const n of cells){const d=Math.hypot(x-n.x,y-n.y);if(d<best){best=d;idx=n.id}}return {idx,best}}
 function awaken(idx,t,a){const n=cells[idx];if(!n)return;n.lit=t;n.strength=Math.max(n.strength*.42,a);}
 function send(idx,t,strength,hops,previous=-1){
  const n=cells[idx];if(!n||!hops)return;awaken(idx,t,strength);
  const choices=n.links.filter(k=>k!==previous);
  for(const k of choices.slice(0,hops===3?2:1)){
   if(pulses.length>=MAX_PULSES)break;const e=edges[k],reverse=e.j===idx;
   pulses.push({k,reverse,at:t+.12,dur:clamp(e.len/(S*.29),.88,2.9),strength,hops});
  }
 }
 function advance(t){
  if(t===lastTick)return;lastTick=t;
  if(nextAt===null)nextAt=t+1.6;
  if(t>=nextAt&&cells.length){const id=(sequence*3+1)%cells.length;sequence++;send(id,t,.49,3);nextAt=t+4.5+(sequence%3)*1.3}
  const arrived=[],active=[];for(const p of pulses){if(t>=p.at+p.dur)arrived.push(p);else active.push(p)}pulses=active;
  for(const p of arrived){const e=edges[p.k],to=p.reverse?e.i:e.j;awaken(to,t,p.strength*.76);if(p.hops>1)send(to,t+.13,p.strength*.68,p.hops-1,p.k)}
  traces=traces.filter(p=>t-p.at<5.1);flares=flares.filter(p=>t-p.at<2.8);
 }
 function draw(g,t){
  advance(t);g.save();
  for(const [x,y,z,k,d] of particles){const u=((x+t*.0013*(.4+z)+.014*Math.sin(t*.22+k))%1+1)%1,v=((y-t*.0017*(.35+d)+.009*Math.sin(t*.16+k))%1+1)%1;dot(g,u*W,v*H,.5+z*1.23,C[5],.04+.20*z)}
  for(const n of cells){const d=t-n.lit;if(d>=0&&d<2.8){
   const env=(1-Math.exp(-d*5))*Math.exp(-d*1.5),a=env*n.strength;
   glow(g,n.x,n.y,n.r*2.3,n.color,.62*a);membrane(g,n,1.015);g.strokeStyle=rgba(C[5],.8*a);g.lineWidth=Math.max(1.4,n.r*.038);g.stroke();
   glow(g,n.x,n.y,n.r*.60,C[4],.44*a);
  }}
  // Sparse cytoplasmic specks drift inside the sheath. The static cell granules
  // and subtle distant layer leave the signal as the clearest motion.
  for(let i=0;i<edges.length;i++){
   const e=edges[i],p=(t*.048+i*.327)%1,u=p*e.split,q=point(e.path,u);
   const a=.13+.14*Math.sin(Math.PI*p);
   dot(g,q.x,q.y,Math.max(.55,S*.0012),C[5],a);
   if(i%3===0)dot(g,q.x+S*.0015,q.y-S*.0013,Math.max(.5,S*.0008),C[4],a*.65);
  }
  for(const p of pulses){
   const u=clamp((t-p.at)/p.dur);if(t<p.at)continue;const e=edges[p.k],q=p.reverse?1-u:u,tail=p.reverse?Math.min(1,q+.18):Math.max(0,q-.18);
   const a=Math.min(q,tail),b=Math.max(q,tail),head=point(e.path,q),energy=p.strength*Math.min(1,u*5,(1-u)*7);
   // Keep the actual cleft visibly open; only the small transfer bloom lives there.
   for(const [lo,hi] of [[a,Math.min(b,e.split)],[Math.max(a,e.split+e.gap),b]])if(hi>lo){
    stroke(g,e.path,lo,hi,Math.max(1.9,S*.006),C[3],.50*energy);
    stroke(g,e.path,lo,hi,Math.max(.9,S*.0024),C[5],.94*energy);
   }
   if(q<=e.split||q>=e.split+e.gap){glow(g,head.x,head.y,S*.049,C[3],.61*energy);dot(g,head.x,head.y,Math.max(1.4,S*.0044),C[5],.96*energy);}

   if(q>=e.split-.035&&q<=e.split+e.gap+.035){const gap=point(e.path,e.split+e.gap/2);glow(g,gap.x,gap.y,S*.045,C[4],.46*p.strength);for(let j=0;j<5;j++){const a=j*TAU/5+t*.65;dot(g,gap.x+Math.cos(a)*S*.009,gap.y+Math.sin(a)*S*.009,1.2,C[4],.78*energy)}}
  }
  for(const s of traces){const age=t-s.at,f=clamp(1-age/5.1),grow=clamp(age/.75),a=f*f*(.28+.5*grow);
   stroke(g,s.path,0,Math.max(.015,grow),Math.max(.75,s.r*.37),s.color,a);
   if(s.branch){const tip=point(s.branch,grow);stroke(g,s.branch,0,grow,Math.max(.65,s.r*.16),s.color,a*.72);glow(g,tip.x,tip.y,s.r*2.2,s.color,a*.24)}
  }
  for(const f of flares){const age=t-f.at,a=clamp(1-age/2.8);glow(g,f.x,f.y,S*(.026+.022*age),C[4],a*.30)}
  g.restore();
 }
 function tap(x,y,t){if(!cells.length)return;const n=nearest(x,y);send(n.idx,t,1,3);if(flares.length<18)flares.push({x,y,at:t})}
 function addTrail(token,variant,p,last,t){
  if(!cells.length)return last;const d=last?dist(last,p):0;if(last&&d<5)return last;
  const id=nearest(p.x,p.y),n=cells[id.idx];if(id.best<n.r*2.6&&t-n.touched>.65){n.touched=t;send(n.id,t,.66,2)}
  if(last&&d<Math.max(110,S*.28)){
   const c=curve(last,p,.18*Math.sin(token+d)),mid=point(c,.56),heading=Math.atan2(p.y-last.y,p.x-last.x),end=at(mid,unit(heading+(variant>.5?.97:-.97)),Math.min(S*.06,12+d*.55));
   traces.push({path:c,branch:(traces.length%3===0)?curve(mid,end,.20):null,at:t,r:Math.max(2,S*.005),color:variant>.5?C[4]:C[3]});
   if(traces.length>MAX_TRACES)traces.splice(0,traces.length-MAX_TRACES);
  }
  return {x:p.x,y:p.y};
 }
 return{base,draw,tap,addTrail,enter(){resetActivity()},clear(){resetActivity()},stats(){return {cells:cells.length,connections:edges.length,activePulses:pulses.length,traces:traces.length,lit:cells.filter(n=>lastTick-n.lit>=0&&lastTick-n.lit<2.8).length}}};
})();
