'use strict';
// Emergent Geometry: independently authored procedural artwork, adapted from the approved v0.4 preview.
// One simulation clock (MM supplies it); fixed chapter sequence, no independent requestAnimationFrame.
const emergentGeometry=(()=>{
let W=1,H=1,DPR=1,stage=0,prior=-1,transition=3.2,time=0,age=0,auto=true,zoom=1,seed=42064,priorAge=0,clock=null;
const TAU=Math.PI*2,duration=34,fade=3.2,chapterDuration=22,cosmicDuration=7*chapterDuration,history=[[],[],[],[]],effects=[];
const layerCanvases=[document.createElement('canvas'),document.createElement('canvas')],layers=layerCanvases.map(c=>c.getContext('2d',{alpha:false}));
const definitions=[
 ['ordered matter','Crystal lattice','Ordered atomic sites repeat into a crystalline structure.','ATOMIC','~10⁻¹⁰ m',[106,221,226],[157,128,249]],
 ['microscopic life','Cellular mosaic','Cell division and packing build intricate living tissues.','CELLULAR','~10⁻⁵ m',[156,232,181],[215,174,236]],
 ['living systems','Branching life','A tree reaches toward light while roots branch into the ground.','LIVING','~10⁻²–10² m',[116,224,167],[231,183,124]],
 ['large-scale universe','Cosmic evolution','Follow the expansion of the universe and the emergence of structure.','COSMIC','13.8 billion years',[135,182,255],[228,165,121]]
];
function rng(n){return()=>{n|=0;n=n+0x6D2B79F5|0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
const col=(c,a=1)=>'rgba('+c.join(',')+','+Math.max(0,Math.min(1,a))+')', clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
function glow(c,x,y,r,rgb,alpha){if(r<.3)return;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col(rgb,alpha));g.addColorStop(.25,col(rgb,alpha*.4));g.addColorStop(1,col(rgb,0));c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
function line(c,x,y,x2,y2,color,width=1){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()}
function background(c,s,t){c.fillStyle='#050b13';c.fillRect(0,0,W,H);const p=definitions[s];glow(c,W*.5,H*.39,Math.max(W,H)*.68,p[5],.075);glow(c,W*.14,H*.17,Math.max(W,H)*.45,p[6],.045);const R=rng(seed+399+s*17);for(let i=0;i<100;i++){const x=R()*W,y=R()*H,rad=.3+R()*1.25,a=.07+R()*.22;c.fillStyle=col(p[5],a*(.8+.2*Math.sin(t*.2+i)));c.beginPath();c.arc(x,y,rad,0,TAU);c.fill()}}
const focus=()=>({x:W*.5,y:H*(H>W?.34:.43),size:Math.min(W,H)*(W>H?.84:1)*zoom});
function crystal(c,t,elapsed){
 const f=focus(),p=definitions[0],s=f.size/8.6,R=rng(seed+5),a=.24+t*.028,b=.34+Math.sin(t*.11)*.12,nodes=[],index=new Map();
 function project(x,y,z){let X=x*Math.cos(a)+z*Math.sin(a),Z=z*Math.cos(a)-x*Math.sin(a),Y=y*Math.cos(b)-Z*Math.sin(b);Z=y*Math.sin(b)+Z*Math.cos(b);let d=1+Z*.044;return {x:f.x+X*s*d,y:f.y+Y*s*d,z:Z,d}}
 for(let x=-3;x<=3;x++)for(let y=-3;y<=3;y++)for(let z=-2;z<=2;z++){let dist=Math.sqrt(x*x+y*y+z*z);if(dist>4.6)continue;let k=x+','+y+','+z;let po=project(x,y,z),growth=smooth((elapsed+3-dist*1.45)/4);let o={...po,growth,k,x0:x,y0:y,z0:z,tw:R()*TAU};nodes.push(o);index.set(k,o)}
 for(const o of nodes)for(const [dx,dy,dz] of [[1,0,0],[0,1,0],[0,0,1]]){let q=index.get((o.x0+dx)+','+(o.y0+dy)+','+(o.z0+dz));if(!q)continue;let k=Math.min(o.growth,q.growth);if(k<=0)continue;line(c,o.x,o.y,q.x,q.y,col(p[5],k*(.12+.12*o.d)),.8);let phase=(t*.26+o.tw/TAU)%1;let xx=o.x+(q.x-o.x)*phase,yy=o.y+(q.y-o.y)*phase;if(o.tw<1.35){glow(c,xx,yy,5,p[6],.4*k)}}
 nodes.sort((a,b)=>a.z-b.z);for(const o of nodes){let rad=(2.2+o.d*2.1)*o.growth;if(rad<.3)continue;let rgb=(o.x0+o.y0+o.z0)%2?p[5]:p[6];glow(c,o.x,o.y,rad*3.7,rgb,.26*o.growth);c.fillStyle=col(rgb,.82*o.growth);c.beginPath();c.arc(o.x,o.y,rad,0,TAU);c.fill();c.fillStyle=col([246,255,255],.65*o.growth);c.beginPath();c.arc(o.x-rad*.28,o.y-rad*.27,rad*.38,0,TAU);c.fill()}
}
function dispersedMatter(c,t,u){
 const f=focus(),S=f.size*.79,p=definitions[0],q=cloudPoints(420,seed+72),k=smooth(u);
 for(const a of q){let x=f.x+a.x*S*1.1+Math.sin(t*.42+a.p)*12,y=f.y+a.y*S*.68+Math.cos(t*.31+a.p)*10;const rgb=a.z>.5?p[5]:p[6];speck(c,x,y,.7+a.j*2,rgb,.24+a.j*.47);if(a.j>.95)glow(c,x,y,8,rgb,.22)}
 // Solute particles diffuse around a small ordered nucleus.
 const r=4+S*.024*k;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const x=f.x+i*r,y=f.y+j*r;glow(c,x,y,10,p[5],.25*k);speck(c,x,y,2.2,p[5],.8*k)}
}
function nuclei(c,t,u){
 const f=focus(),S=f.size*.77,p=definitions[0],seeds=[[-.42,-.22],[.21,-.24],[.48,.21],[-.12,.34],[-.49,.16]],q=cloudPoints(220,seed+541);
 for(const a of q){const x=f.x+a.x*S*1.1+Math.sin(t*.25+a.p)*7,y=f.y+a.y*S*.7+Math.cos(t*.21+a.p)*7;speck(c,x,y,.55+a.j*1.6,a.z>.5?p[5]:p[6],.24+a.j*.38)}
 for(let h=0;h<seeds.length;h++){let [ox,oy]=seeds[h],x=f.x+ox*S,y=f.y+oy*S,g=smooth((u-h*.055)*1.4);const step=S*.042;glow(c,x,y,40,p[6],.18*g);
   for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){if(Math.hypot(i,j)>g*4.2)continue;let xx=x+i*step,yy=y+j*step,alpha=.5+.4*g; if(i<3&&Math.hypot(i+1,j)<=g*4.2)line(c,xx,yy,xx+step,yy,col(p[5],.30*g));if(j<3&&Math.hypot(i,j+1)<=g*4.2)line(c,xx,yy,xx,yy+step,col(p[5],.30*g));speck(c,xx,yy,2.1+g*.5,(i+j)%2?p[6]:p[5],alpha)}
 }
}
function faceted(c,x,y,w,h,a,rgb,alpha){
 c.save();c.translate(x,y);c.rotate(a);
 const pts=[[-w*.56,h*.45],[-w*.58,-h*.18],[0,-h*.65],[w*.60,-h*.21],[w*.55,h*.45],[0,h*.64]];
 function poly(indices,tint){c.beginPath();indices.forEach((i,j)=>{const p=pts[i];j?c.lineTo(...p):c.moveTo(...p)});c.closePath();c.fillStyle=col(rgb,tint*alpha);c.fill();c.strokeStyle=col(rgb,.65*alpha);c.lineWidth=.8;c.stroke()}
 poly([0,1,2,3,4,5],.12);poly([0,1,2,5],.17);poly([2,3,4,5],.28);line(c,0,-h*.65,0,h*.64,col([220,250,255],.67*alpha),1);c.restore();
}
function facets(c,t,u){
 const f=focus(),p=definitions[0],S=f.size*.4,R=rng(seed+782),k=smooth(u);
 for(let i=0;i<17;i++){let a=(R()-.5)*1.4,xx=f.x+(R()-.5)*S*1.7,yy=f.y+(R()-.5)*S*.9,w=S*(.13+R()*.3),h=S*(.45+R()*.7),g=smooth((u-i*.026)*2);if(g<.04)continue;glow(c,xx,yy,w*2.1,i%2?p[5]:p[6],.14*g);faceted(c,xx,yy,w*g,h*g,a+Math.sin(t*.09+i)*.04,i%3?p[5]:p[6],.8*g)}
}
function crystalJourney(c,t,elapsed){
 const ep=chapterIndex(0,elapsed),u=chapterProgress(elapsed);c.save();c.globalAlpha=chapterFade(0,ep,u);
 if(ep===0)dispersedMatter(c,t,u);else if(ep===1)nuclei(c,t,u);else if(ep===2)crystal(c,t,5+u*17);else facets(c,t,u);
 c.restore();
}
function cell(c,x,y,r,phi,rgb,t,alpha,showNucleus=true){if(r<2)return;const n=9,pts=[];for(let i=0;i<n;i++){let a=i/n*TAU+phi,rr=r*(.94+.10*Math.sin(a*3+phi)+.045*Math.sin(t*.4+a*4));pts.push([x+Math.cos(a)*rr,y+Math.sin(a)*rr])}c.beginPath();c.moveTo((pts[n-1][0]+pts[0][0])/2,(pts[n-1][1]+pts[0][1])/2);for(let i=0;i<n;i++){let a=pts[i],b=pts[(i+1)%n];c.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}c.closePath();const g=c.createRadialGradient(x,y,r*.1,x,y,r);g.addColorStop(0,col(rgb,.13*alpha));g.addColorStop(.82,col(rgb,.19*alpha));g.addColorStop(1,col(rgb,.24*alpha));c.fillStyle=g;c.fill();c.strokeStyle=col(rgb,.72*alpha);c.lineWidth=1.1;c.stroke();if(showNucleus){glow(c,x-r*.09,y+r*.06,r*.43,rgb,.24*alpha);c.beginPath();c.arc(x-r*.09,y+r*.06,r*.15,0,TAU);c.fillStyle=col(rgb,.68*alpha);c.fill()}for(let i=0;i<4;i++){let a=phi+i*1.9+t*.055;c.beginPath();c.arc(x+Math.cos(a)*r*.52,y+Math.sin(a)*r*.52,1.2,0,TAU);c.fillStyle=col(rgb,.45*alpha);c.fill()}}
function chromatid(c,x,y,sz,a,rgb,alpha){c.save();c.translate(x,y);c.rotate(a);line(c,-sz,-sz,sz,sz,col(rgb,alpha),1.5);line(c,-sz,sz,sz,-sz,col(rgb,alpha),1.5);c.restore()}
function division(c,x,y,r,phi,rgb,t,ep,u){
 const p=clamp(u,0,1),dx=Math.cos(phi),dy=Math.sin(phi),accent=[239,197,244];
 if(ep===3){
   const sep=smooth(p),dd=r*(.15+.78*sep);
   if(p<.63){
     const pinch=smooth(p/.63),l=r*(1+.35*pinch),neck=r*(.74-.69*pinch);
     c.save();c.translate(x,y);c.rotate(phi);c.beginPath();c.moveTo(-l,0);
     c.bezierCurveTo(-l,-r*.84,-r*.55,-r*.93,0,-neck);c.bezierCurveTo(r*.55,-r*.93,l,-r*.84,l,0);
     c.bezierCurveTo(l,r*.84,r*.55,r*.93,0,neck);c.bezierCurveTo(-r*.55,r*.93,-l,r*.84,-l,0);c.closePath();
     c.fillStyle=col(rgb,.22);c.fill();c.strokeStyle=col(rgb,.83);c.lineWidth=1.2;c.stroke();
     for(const dir of [-1,1]){glow(c,dir*r*(.33+.35*pinch),0,r*.31,accent,.58);speck(c,dir*r*(.33+.35*pinch),0,r*.12,rgb,.9)}
     c.restore();
   }else{const a=smooth((p-.63)/.37),distance=r*(.72+.20*a);for(const dir of [-1,1])cell(c,x+dx*distance*dir,y+dy*distance*dir,r*.66,phi+dir*.4,rgb,t,.9);}
   return;
 }
 cell(c,x,y,r*(ep===0?.78+.22*smooth(p):1),phi,rgb,t,.83,ep===0||ep===4);
 if(ep===1){
   glow(c,x,y,r*.39,accent,.28);
   // DNA replication: a stylized paired chromatin pattern, not two nuclei yet.
   for(let n=0;n<5;n++){let a=phi+n*TAU/5+t*.09,xx=x+Math.cos(a)*r*.20,yy=y+Math.sin(a)*r*.20;chromatid(c,xx,yy,r*.075,a,accent,.62);const k=smooth(p);chromatid(c,xx+Math.cos(a)*r*.11*k,yy+Math.sin(a)*r*.11*k,r*.075,a,accent,.6*k)}
 }else if(ep===2){
   const sep=smooth((p-.42)*2.2),ax=x-dx*r*.64,ay=y-dy*r*.64,bx=x+dx*r*.64,by=y+dy*r*.64;glow(c,ax,ay,r*.2,[255,218,147],.5);glow(c,bx,by,r*.2,[255,218,147],.5);
   for(let n=-2;n<=2;n++){const yy=n*r*.14,xx=x-dy*yy,zz=y+dx*yy;
     const lx=xx-dx*r*.36*sep,ly=zz-dy*r*.36*sep,rx=xx+dx*r*.36*sep,ry=zz+dy*r*.36*sep;
     line(c,ax,ay,lx,ly,col(rgb,.42),.65);line(c,bx,by,rx,ry,col(rgb,.42),.65);
     if(sep<.08)chromatid(c,lx,ly,r*.072,phi,accent,.91);else{for(const [xx1,yy1,sign] of [[lx,ly,-1],[rx,ry,1]]){const z=r*.075;line(c,xx1,yy1,xx1-dx*z*sign-dy*z,yy1-dy*z*sign+dx*z,col(accent,.91),1.4);line(c,xx1,yy1,xx1-dx*z*sign+dy*z,yy1-dy*z*sign-dx*z,col(accent,.91),1.4)}}
   }
 }
}
function cellular(c,t,elapsed){
 const ep=chapterIndex(1,elapsed),u=chapterProgress(elapsed),p=definitions[1],R=rng(seed+92);
 // Cover the viewport with a staggered grid, including peripheral cells. Each cell advances at a different pace.
 const radius=Math.max(clamp(Math.min(W,H)*.057*zoom,19,44),W/60,H/45),dx=radius*(ep===4?1.87:2.80),dy=radius*(ep===4?1.76:2.48),rows=Math.ceil(H/dy)+1,columns=Math.ceil(W/dx)+1;
 c.save();c.globalAlpha=chapterFade(1,ep,u);
 for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
   const phi=R()*TAU,jit=R(),offset=R(),r=radius*(.79+.22*R()),x=(i+.5*(j%2))*dx+(jit-.5)*radius*.78,y=j*dy+(offset-.5)*radius*.70;
   const xx=x+Math.sin(t*.24+phi)*radius*.075,yy=y+Math.cos(t*.21+phi)*radius*.075,rgb=(i+j)%4?p[5]:p[6],local=clamp(u*1.29-offset*.35,0,1);
   if(ep===4){
     // Daughter cells pack into a tissue-like mosaic, with intermittent local growth and division.
     let a=(t*.07+offset)%1;const pair=smooth(local);
     if((i+j)%5===0)division(c,xx,yy,r*.73,phi,rgb,t,a>.46?3:0,a>.46?(a-.46)/.54:a);
     else cell(c,xx,yy,r*(.86+.08*pair),phi,rgb,t,.91);
   }else division(c,xx,yy,r,phi,rgb,t,ep,local);
 }
 c.restore();
}
let branchCache=null;
function buildBranches(){
 const R=rng(seed+857),out=[];
 function grow(x,y,a,len,depth,delay,kind){
   if(depth<0||out.length>=1100)return;
   const bend=(R()-.5)*.36,dir=a+bend,tx=x+Math.cos(dir)*len,ty=y+Math.sin(dir)*len;
   out.push({x,y,tx,ty,depth,delay,phase:R()*TAU,kind});
   if(depth===0)return;
   const k=.65+R()*.12,turn=.25+R()*.43;
   // Prevent the crown from accidentally becoming a downward-growing root system.
   const bounded=d=>kind==='crown'?clamp(d,-Math.PI+.17,-.17):clamp(d,.10,Math.PI-.10);
   grow(tx,ty,bounded(dir-turn),len*k,depth-1,delay+2.05,kind);
   grow(tx,ty,bounded(dir+turn),len*k*(.86+R()*.18),depth-1,delay+2.25,kind);
 }
 const trunk=[{x:0,y:.18},{x:-.015,y:.05},{x:.008,y:-.10},{x:-.012,y:-.23}];
 for(let i=0;i<trunk.length-1;i++){const a=trunk[i],b=trunk[i+1];out.push({x:a.x,y:a.y,tx:b.x,ty:b.y,depth:8-i,delay:i*2,phase:R()*TAU,kind:'trunk'})}
 // Branches emerge at different heights, rising and spreading to both sides.
 for(const [i,a,l] of [[1,-2.65,.17],[1,-.46,.19],[2,-2.3,.18],[2,-.8,.19],[3,-1.52,.15]]) {
   const b=trunk[i];grow(b.x,b.y,a,l,6,i*2+.1,'crown');
 }
 for(let i=0;i<5;i++)grow(0,.18,.22+i*.66,.115+R()*.055,5,1+i*.30,'root');
 return out;
}
function living(c,t,elapsed){
 if(!branchCache)branchCache=buildBranches();
 const f=focus(),p=definitions[2],S=f.size*.56,baseY=H*(H>W?.34:.36),baseX=f.x;
 for(const b of branchCache){
   const k=smooth((elapsed+1-b.delay)/2);if(k<=0)continue;
   const x=baseX+b.x*S,y=baseY+b.y*S,x2=baseX+(b.x+(b.tx-b.x)*k)*S,y2=baseY+(b.y+(b.ty-b.y)*k)*S;
   const rgb=b.kind==='root'||b.kind==='trunk'?p[6]:b.depth>3?[176,210,144]:p[5],w=.45+b.depth*.45;
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+x2)/2+(y2-y)*.10*Math.sin(b.phase),(y+y2)/2-(x2-x)*.10*Math.sin(b.phase),x2,y2);
   c.strokeStyle=col(rgb,.08*k);c.lineWidth=w+5;c.stroke();c.strokeStyle=col(rgb,.58+.25*k);c.lineWidth=w;c.stroke();
   if(b.kind==='crown'&&b.depth<2&&k>.3){
     const a=.32+.16*Math.sin(t*.35+b.phase),r=2.1+Math.sin(b.phase)*.8;
     if(b.phase<1.5)glow(c,x2,y2,6,p[5],.16*k);c.fillStyle=col(p[5],a*k);c.beginPath();c.ellipse(x2,y2,r*1.8,r,.8*Math.sin(b.phase),0,TAU);c.fill();
   }else if(b.kind==='root'&&b.depth===0&&b.phase<1.5)glow(c,x2,y2,4,p[6],.23*k);
   if(b.depth>3){const v=(t*.10+b.phase/TAU)%1;glow(c,x+(x2-x)*v,y+(y2-y)*v,5,p[5],.32*k)}
 }
 glow(c,baseX,baseY+.18*S,22,p[6],.25);
}
function leaf(c,x,y,w,h,a,rgb,alpha){c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-w*.7,-h*.34,-w*.19,-h*.79,0,-h);c.bezierCurveTo(w*.88,-h*.65,w*.57,-h*.21,0,0);c.fillStyle=col(rgb,.31*alpha);c.fill();c.strokeStyle=col(rgb,.77*alpha);c.lineWidth=1;c.stroke();line(c,0,0,0,-h*.91,col(rgb,.65*alpha),.9);c.restore()}
function germination(c,t,u,ep){
 const f=focus(),S=f.size*.51,p=definitions[2],x=f.x,y=H*.36,seedR=S*.085,g=smooth(u);
 glow(c,x,y,seedR*4,p[6],.24);
 c.save();c.translate(x,y);c.rotate(-.42);c.beginPath();c.ellipse(0,0,seedR*(1+.1*g),seedR*.68,0,0,TAU);c.fillStyle=col(p[6],.24);c.fill();c.strokeStyle=col(p[6],.86);c.lineWidth=1.8;c.stroke();c.restore();
 const root=S*(ep===0?.25*g:.38),shoot=S*(ep===0?.10*g:.46*g);
 c.beginPath();c.moveTo(x,y+seedR*.4);c.bezierCurveTo(x+root*.24,y+root*.48,x-root*.22,y+root*.7,x-root*.03,y+root);c.strokeStyle=col(p[6],.92);c.lineWidth=2.4;c.stroke();
 for(let i=0;i<6;i++){const k=smooth((u-i*.10)*1.5),yy=y+root*(i+1)/8,xx=x+Math.sin(i)*root*.06,dir=i%2?-1:1;line(c,xx,yy,xx+dir*root*.38*k,yy+root*.19*k,col(p[6],.67*k),1.2)}
 if(shoot>1){c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-S*.07,y-shoot*.51,x+S*.025,y-shoot);c.strokeStyle=col(p[5],.91);c.lineWidth=2.4;c.stroke()}
 if(ep===1){const xx=x+S*.025,yy=y-shoot,k=smooth((u-.16)*1.7);leaf(c,xx,yy,S*.12*k,S*.23*k,-1.05,p[5],k);leaf(c,xx,yy,S*.12*k,S*.26*k,1.02,p[5],k);leaf(c,xx,yy-S*.047,S*.09*k,S*.22*k,.08,p[5],k)}
}
function livingJourney(c,t,elapsed){
 const ep=chapterIndex(2,elapsed),u=chapterProgress(elapsed);c.save();c.globalAlpha=chapterFade(2,ep,u);
 if(ep<2)germination(c,t,u,ep);
 else if(ep===2)living(c,t,2+u*17);
 else if(ep===3)living(c,t,22+u*10);
 else {
   living(c,t,28);const f=focus(),p=definitions[2],S=f.size*.56,Y=H*(H>W?.34:.36);
   // A flowering-tree example; blossoms and drifting seeds are artistic, not universal to plants.
   const g=smooth(u);for(const b of branchCache){if(b.kind!=='crown'||b.depth!==0||b.phase>.33)continue;let x=f.x+b.tx*S,y=Y+b.ty*S;const a=.6+.4*Math.sin(t*.34+b.phase);
     for(let i=0;i<5;i++){let a2=i*TAU/5,rr=3.2*zoom;speck(c,x+Math.cos(a2)*rr,y+Math.sin(a2)*rr,2.1*zoom,[246,191,195],g*a)}speck(c,x,y,1.9*zoom,[255,222,142],g)
   }for(const q of cloudPoints(44,seed+16)){let d=(t*.025+q.j)%1,x=f.x+q.x*S*.72+Math.sin(t*.24+q.p)*45*d,y=Y+q.y*S*.39+d*S*.19;glow(c,x,y,5,[230,197,131],.30*g*(1-d));speck(c,x,y,1.1,[230,197,131],.7*g*(1-d))}
 }
 c.restore();
}
let cosmicCache=null;
function buildCosmic(){const R=rng(seed+773),nodes=[];for(let i=0;i<21;i++){let a=R()*TAU,r=.10+R()*.49;nodes.push({x:Math.cos(a)*r*1.25,y:Math.sin(a)*r*.75,rad:.8+R()*2.4,p:R()*TAU})}const edges=[];nodes.forEach((a,i)=>{const near=nodes.map((b,j)=>({j,d:Math.hypot(a.x-b.x,a.y-b.y)})).filter(v=>v.j!==i).sort((a,b)=>a.d-b.d).slice(0,3);for(const n of near)if(!edges.some(e=>e.i===n.j&&e.j===i)){edges.push({i,j:n.j,p:R()*TAU,points:Array.from({length:23},()=>({x:(R()-.5)*.032,y:(R()-.5)*.032,a:R(),size:.3+R()*1.8}))})}});return{nodes,edges}}
function web(c,t,elapsed){if(!cosmicCache)cosmicCache=buildCosmic();let f=focus(),p=definitions[3],nodes=cosmicCache.nodes.map(n=>({x:f.x+n.x*f.size*1.37,y:f.y+n.y*f.size*1.37,rad:n.rad,p:n.p}));let k=smooth((elapsed+3)/12);for(const e of cosmicCache.edges){let a=nodes[e.i],b=nodes[e.j],mx=(a.x+b.x)/2+(b.y-a.y)*Math.sin(e.p)*.25,my=(a.y+b.y)/2-(b.x-a.x)*Math.sin(e.p)*.25;c.beginPath();c.moveTo(a.x,a.y);c.quadraticCurveTo(mx,my,b.x,b.y);c.strokeStyle=col(p[5],.085*k);c.lineWidth=7;c.stroke();c.strokeStyle=col(p[5],.3*k);c.lineWidth=.8;c.stroke();for(let i=0;i<e.points.length;i++){let q=e.points[i],v=(i/e.points.length+t*.012)%1,u=1-v,x=u*u*a.x+2*u*v*mx+v*v*b.x+q.x*f.size,y=u*u*a.y+2*u*v*my+v*v*b.y+q.y*f.size;c.fillStyle=col(i%4?p[5]:p[6],(.2+q.a*.55)*k);c.beginPath();c.arc(x,y,q.size,0,TAU);c.fill()}}for(const n of nodes){glow(c,n.x,n.y,18+n.rad*8,p[6],.14*k);glow(c,n.x,n.y,6+n.rad*3,p[5],.5*k);c.fillStyle=col([242,248,255],.9*k);c.beginPath();c.arc(n.x,n.y,n.rad*(.8+.2*Math.sin(t*.5+n.p)),0,TAU);c.fill()}
}
const crystalChapters=[
 ["Particles in solution","Atomic and molecular scale","Particles move through a fluid; the conditions can favor crystallization."],
 ["Crystal nucleation","A stable seed forms","Small ordered clusters appear when conditions allow stable nuclei to form."],
 ["Lattice growth","Repeating atomic sites","Particles attach in a repeating arrangement as the crystal grows."],
 ["Facets and crystal clusters","From lattice to visible form","Direction-dependent growth can create flat faces and mineral crystals."]
];
const cellChapters=[
 ["Interphase","Growth throughout the field","Many cells grow and carry out their usual functions at different rates."],
 ["DNA replication","S phase","Cells copy their genetic material before division; paired patterns illustrate chromosome duplication."],
 ["Mitosis","Chromosomes separate","Spindles organize and separate duplicated chromosomes toward opposite poles."],
 ["Cytokinesis","Daughter cells","Cell membranes constrict as two daughter cells form across the field."],
 ["Tissue growth","A living mosaic","Daughter cells pack into a tissue-like arrangement; nearby cells grow and divide asynchronously."]
];
const livingChapters=[
 ["Germination","A seed awakens","Water uptake activates growth; a primary root starts extending downward."],
 ["Seedling","First leaves","A shoot reaches upward, leaves unfold, and roots explore the soil."],
 ["Branching growth","Roots and canopy","A growing trunk divides into ascending limbs, lateral growth and fine root tips."],
 ["Mature tree","A connected living system","A crown gathers light while an extensive root network supports the tree."],
 ["Flowers and seed dispersal","A flowering-tree life cycle","Blossoms and seeds illustrate reproduction in a flowering tree; conditions and species differ."]
];
const chapters=[
 ["Hot early universe","~13.8 billion years ago","Space expands and cools; this is not an explosion into empty space."],
 ["First light and dark ages","~380,000 years onward","Atoms form, radiation travels freely, and gravity gathers gas."],
 ["Stellar nurseries","First hundreds of millions of years","Dense hydrogen and helium clouds collapse; the first stars ignite."],
 ["Stars and enrichment","Over billions of years","Stellar generations forge elements; some massive stars enrich gas in supernovae."],
 ["Galaxies assemble","First hundreds of millions of years onward","Stars and gas form galaxies that grow and merge alongside ongoing star formation."],
 ["A solar system","~4.6 billion years ago","A later cloud forms a young Sun and a rotating disk where planets accrete."],
 ["Clusters and cosmic web","Present-day large-scale view","Gravity gathers galaxies in clusters and filaments; this structure began forming much earlier."]
];
const journeys=[crystalChapters,cellChapters,livingChapters,chapters];
const layerDuration=s=>journeys[s].length*chapterDuration;
const chapterIndex=(s,elapsed)=>Math.min(journeys[s].length-1,Math.floor((Math.max(0,elapsed)%layerDuration(s))/chapterDuration));
const chapterProgress=elapsed=>(Math.max(0,elapsed)%chapterDuration)/chapterDuration;
const chapterFade=(s,ep,u)=>(ep===0?1:smooth(u*9))*(ep===journeys[s].length-1?1:smooth((1-u)*9));
function chapterAt(elapsed){return Math.min(chapters.length-1,Math.floor(Math.max(0,elapsed)%cosmicDuration/chapterDuration))}
function cloudPoints(n,rs){const R=rng(rs);return Array.from({length:n},()=>{const a=R()*TAU,r=Math.sqrt(R()),j=R();return {x:Math.cos(a)*r,y:Math.sin(a)*r,a,r,j,z:R(),p:R()*TAU}})}
let astroCache=null;
function astro(){if(!astroCache)astroCache={seed,field:cloudPoints(580,seed+80),dust:cloudPoints(510,seed+66),star:cloudPoints(230,seed+18),galaxy:cloudPoints(1800,seed+42)};return astroCache}
function speck(c,x,y,r,rgb,a){c.fillStyle=col(rgb,a);c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
function universe(c,t,u,f){
 const k=smooth(u),S=f.size*(.18+.85*k);
 // Uniformly expanding field across the viewpoint, with no privileged explosion centre.
 for(const q of astro().field){
   const xx=f.x+q.x*S*1.7,yy=f.y+q.y*S*.98;
   const a=.22+.45*q.j;const rgb=q.z>.55?[255,197+Math.floor(40*k),134+Math.floor(90*k)]:[255,121+Math.floor(100*k),97+Math.floor(100*k)];
   speck(c,xx,yy,.5+q.j*(2.3-1.1*k),rgb,a);
 }
 glow(c,f.x,f.y,f.size*.69,[250,170,116],.30*(1-k)+.035);
 glow(c,f.x-f.size*.24,f.y+f.size*.07,f.size*.51,[255,193,150],.18*(1-k)+.018);
}
function firstLight(c,t,u,f){
 const k=smooth(u),S=f.size*.73;
 for(const q of astro().field){let x=f.x+q.x*S*1.25,y=f.y+q.y*S*.76;const v=Math.sin(q.x*16+Math.sin(q.y*11)*2)*Math.cos(q.y*12);speck(c,x,y,.6+q.j*1.7,v>0?[225,145,103]:[99,152,220],(.18+.38*q.j)*(1-.55*k));}
 for(const q of astro().dust.slice(0,130)){const cl=.5+.5*Math.cos(q.x*12+q.y*7),x=f.x+q.x*S,y=f.y+q.y*S*.72;glow(c,x,y,10+q.j*24,[103,133,178],.025*k*cl)}
}
function nursery(c,t,u,f){
 const S=f.size*.68,k=smooth(u),cl=[[ -.28,-.11],[.22,.08],[.08,-.28],[-.05,.24]];
 for(let i=0;i<cl.length;i++){let [x,y]=cl[i];glow(c,f.x+x*S,f.y+y*S,S*(.34+.08*Math.sin(i)),i%2?[164,92,176]:[74,137,204],.23)}
 for(const q of astro().dust){let [x,y]=cl[Math.floor(q.z*4)],r=(.34+.13*Math.sin(q.p))*q.r*(1-.36*k);x=f.x+(x+q.x*r*1.7)*S;y=f.y+(y+q.y*r)*S;let rgb=q.z>.5?[189,107,191]:[104,174,217];if(q.j>.89)glow(c,x,y,S*(.055+q.r*.09),rgb,.15);speck(c,x,y,.45+q.j*1.35,rgb,.20+.52*q.j)}
 for(let i=0;i<cl.length;i++){let [x,y]=cl[i],b=smooth((u-.22-i*.11)*4);x=f.x+x*S;y=f.y+y*S;glow(c,x,y,30+b*45,[183,212,255],.75*b);speck(c,x,y,1+3*b,[244,250,255],b)}
}
function stellar(c,t,u,f){
 const S=f.size*.70,R=astro().star,k=smooth(u);
 for(let i=0;i<70;i++){let q=R[i],x=f.x+q.x*S,y=f.y+q.y*S*.73,r=.8+q.j*2.4,rgb=q.z<.28?[255,162,101]:q.z>.68?[149,196,255]:[248,239,204];glow(c,x,y,8+r*3,rgb,.12+q.j*.26);speck(c,x,y,r,rgb,.85)}
 const x=f.x+S*.22,y=f.y-S*.10,expand=smooth((u-.25)*2.3),rad=12+expand*S*.29;
 glow(c,x,y,40+expand*S*.22,[242,138,111],.42*(1-expand*.7));speck(c,x,y,3,[255,240,204],.9*(1-expand));
 for(const q of R.slice(0,140)){let a=q.a+t*.07,r=rad*(.68+q.j*.48),xx=x+Math.cos(a)*r,yy=y+Math.sin(a)*r*.83;glow(c,xx,yy,3+q.j*6,q.z>.5?[242,145,100]:[145,175,255],.16*expand*(1-.4*expand));speck(c,xx,yy, .5+q.j,[255,183,145],.45*expand)}
}
function spiral(c,x,y,S,t,opacity=1,offset=0,count=640){
 const q=astro().galaxy;glow(c,x,y,S*.49,[161,129,231],.10*opacity);glow(c,x,y,S*.18,[255,221,157],.48*opacity);
 for(let i=0;i<count;i++){const n=q[i],r=Math.pow(n.r,1.5)*S,a=(i%3)*TAU/3+r/S*4.1+offset+t*.045+(n.j-.5)*(.55+n.r*.56);const xx=x+Math.cos(a)*r,yy=y+Math.sin(a)*r*.59;const rgb=r<S*.25?[255,225,171]:n.z>.35?[152,186,255]:[224,139,192];speck(c,xx,yy,.45+n.z*1.2,rgb,opacity*(.27+n.j*.68))}
}
function galaxies(c,t,u,f){
 const S=f.size*.49,k=smooth(u);
 spiral(c,f.x-S*.15,f.y,S,t,.98,0,1700);spiral(c,f.x+S*.92*(1-.45*k),f.y-S*.39,S*.38,t,.76,2,240);
 spiral(c,f.x-S*.94,f.y+S*.56,S*.21,t,.48,1,125);
}
function solar(c,t,u,f){
 const S=f.size*.57,k=smooth(u),x=f.x,y=f.y,tilt=.55;
 glow(c,x,y,Math.max(22,S*.22),[255,187,94],.55);
 const sun=Math.max(5,S*.07),sunFill=c.createRadialGradient(x-sun*.26,y-sun*.25,sun*.05,x,y,sun);sunFill.addColorStop(0,'#fff6d4');sunFill.addColorStop(.60,'#ffd68a');sunFill.addColorStop(.92,'#f69b49');sunFill.addColorStop(1,'#b66032');c.fillStyle=sunFill;c.beginPath();c.arc(x,y,sun,0,TAU);c.fill();
 for(const q of astro().star){const xx=x+q.x*sun*.95,yy=y+q.y*sun*.95;const v=.1+.14*Math.sin(t*.6+q.p);speck(c,xx,yy,.65+q.j*1.1,[255,201,128],v)}
 for(const q of astro().dust){const r=(.20+q.r*.78)*S, a=q.a+t*(.12+.08*(1-q.r));speck(c,x+Math.cos(a)*r,y+Math.sin(a)*r*tilt,.38+q.j*.95,[191,164,129],(.16+.34*q.j)*(1-.63*k))}
 for(let i=0;i<8;i++){
   const r=S*(.16+i*.115),a=t*(.32/(1+i*.48))+i*2.7,xx=x+Math.cos(a)*r,yy=y+Math.sin(a)*r*tilt,b=smooth((u-.08-i*.042)*4),sz=(2.3+i*.4)*b;
   c.strokeStyle=col([164,189,219],.13*b);c.lineWidth=.7;c.beginPath();c.ellipse(x,y,r,r*tilt,0,0,TAU);c.stroke();
   glow(c,xx,yy,sz*4,[145,184,225],.31*b);speck(c,xx,yy,sz,i%3===0?[122,187,223]:i%3===1?[223,179,123]:[161,194,173],.94*b);
   if(i===5&&sz>.5){c.strokeStyle=col([222,190,136],.76*b);c.lineWidth=1.3;c.beginPath();c.ellipse(xx,yy,sz*2.2,sz*.78,-.30,0,TAU);c.stroke()}
 }
}
function cosmic(c,t,elapsed){
 const ep=chapterAt(elapsed),local=(Math.max(0,elapsed)%chapterDuration)/chapterDuration;
 const f=focus(),u=clamp(local,0,1);
 // Soft fades between chapters; no sudden white flash. First chapter begins already visible.
 const envelope=(ep===0?1:smooth(u*9))*(ep===6?1:smooth((1-u)*9));
 c.save();c.globalAlpha=envelope;
 if(ep===6){
   web(c,t,local*22+4);
   const points=cosmicCache.nodes;
   for(let i=0;i<points.length;i++){
     const n=points[i],x=f.x+n.x*f.size*1.37,y=f.y+n.y*f.size*1.37;
     // A node represents a cluster containing many galaxies, rather than a solitary star.
     for(let j=0;j<7;j++){const a=n.p+j*2.399+t*.024,r=(3+Math.sqrt(j)*5)*zoom;let xx=x+Math.cos(a)*r,yy=y+Math.sin(a)*r*.68;speck(c,xx,yy,.6+(j%3)*.32,[212,228,255],.66)}
     if(i%5===0)spiral(c,x,y,13*zoom,t,.72,n.p,78);
   }
 }
 else [universe,firstLight,nursery,stellar,galaxies,solar][ep](c,t,u,f);
 c.restore();
}
function drawSeed(c,s,o,t){const p=definitions[s],x=o.x*W,y=o.y*H,life=Math.max(0,t-o.t),k=smooth(life/2.5),a=Math.max(0,1-(life-22)/12);if(a<=0)return;let r=o.r*Math.min(W,H)*zoom*k;if(s===0){let pts=[];for(let i=0;i<6;i++){let v=i/6*TAU;pts.push([x+Math.cos(v)*r,y+Math.sin(v)*r])}for(let i=0;i<6;i++){let a1=pts[i],b=pts[(i+1)%6];line(c,a1[0],a1[1],b[0],b[1],col(p[5],a*.65),1);line(c,x,y,a1[0],a1[1],col(p[6],a*.38),1);glow(c,a1[0],a1[1],7,p[5],a*.45)}}else if(s===1){cell(c,x-r*.35,y,r*.63,o.phi,p[5],t,a);cell(c,x+r*.35,y,r*.58,o.phi+.8,p[6],t,a*k)}else if(s===2){for(let i=0;i<5;i++){let v=o.phi+i*TAU/5,xx=x+Math.cos(v)*r,yy=y+Math.sin(v)*r;line(c,x,y,xx,yy,col(p[5],a*.65),1.2);for(let j of [-1,1]){let a2=v+j*.55;line(c,xx,yy,xx+Math.cos(a2)*r*.55,yy+Math.sin(a2)*r*.55,col(p[6],a*.5),.8)}glow(c,xx,yy,4,p[5],a*.5)}}else{for(let i=0;i<9;i++){let v=o.phi+i*2.399,rr=r*Math.sqrt(i/9),xx=x+Math.cos(v)*rr,yy=y+Math.sin(v)*rr;line(c,x,y,xx,yy,col(p[5],a*.25),.6);glow(c,xx,yy,7,p[6],a*.35);c.fillStyle=col(p[5],a*.75);c.fillRect(xx,yy,2,2)}}glow(c,x,y,6,p[6],a*.55)}
function drawScene(c,s,t,elapsed){background(c,s,t);[crystalJourney,cellular,livingJourney,cosmic][s](c,t,elapsed);history[s].forEach(o=>drawSeed(c,s,o,t))}

const originalColors=definitions.map(a=>[a[5].slice(),a[6].slice()]);
function hue(rgb,shift){const a=rgb.map(v=>v/255),max=Math.max(...a),min=Math.min(...a),d=max-min,l=(max+min)/2;if(d===0)return rgb.slice();let h=max===a[0]?((a[1]-a[2])/d+6)%6:max===a[1]?(a[2]-a[0])/d+2:(a[0]-a[1])/d+4;h=(h+shift/60+6)%6;let sat=d/(1-Math.abs(2*l-1)),c=(1-Math.abs(2*l-1))*sat,x=c*(1-Math.abs(h%2-1)),m=l-c/2;return ([[c,x,0],[x,c,0],[0,c,x],[0,x,c],[x,0,c],[c,0,x]][Math.floor(h)]).map(v=>Math.round(255*(v+m)))}
function base(c,w,h,pal){
 W=w;H=h;DPR=Math.min(devicePixelRatio||1,1.7,Math.sqrt(2400000/(W*H)));
 for(let i=0;i<2;i++){const a=layerCanvases[i],ww=Math.round(W*DPR),hh=Math.round(H*DPR);if(a.width!==ww||a.height!==hh){a.width=ww;a.height=hh}layers[i].setTransform(DPR,0,0,DPR,0,0)}
 const shift=pal===1?0:pal===0?28:-36;definitions.forEach((d,i)=>{d[5]=hue(originalColors[i][0],shift);d[6]=hue(originalColors[i][1],shift)});
 background(c,stage,time);
}
function clear(){for(const h of history)h.length=0;effects.length=0}
function enter(t,paused=false){clock=t;time=0;stage=0;age=paused?12.7:0;prior=-1;transition=fade;auto=true;zoom=1;clear()}
function select(s,paused=false){s=(s+4)%4;auto=false;if(stage!==s){prior=stage;priorAge=age;stage=s;age=paused?chapterDuration*.6:0;transition=paused?fade:0}}
function selectChapter(n,paused=false){age=clamp(n,0,journeys[stage].length-1)*chapterDuration+chapterDuration*(paused?.58:.13);prior=-1;transition=fade}
function restart(paused=false){clear();age=paused?chapterDuration*.58:0;prior=-1;transition=fade;seed=(seed+173)>>>0;branchCache=null;cosmicCache=null;astroCache=null}
function step(t){const d=clock==null?0:clamp(t-clock,0,.12);clock=t;time+=d;age+=d;transition+=d;if(age>=layerDuration(stage)){if(auto){prior=stage;priorAge=age;stage=(stage+1)%4;age=0;transition=0}else age%=layerDuration(stage)}if(transition>=fade)prior=-1;for(let i=0;i<history.length;i++)history[i]=history[i].filter(o=>time-o.t<34)}
function render(c,t){step(t);drawScene(layers[0],stage,time,age);if(prior>=0&&transition<fade){drawScene(layers[1],prior,time,priorAge+transition);c.drawImage(layerCanvases[1],0,0,W,H);c.globalAlpha=smooth(transition/fade);c.drawImage(layerCanvases[0],0,0,W,H);c.globalAlpha=1}else c.drawImage(layerCanvases[0],0,0,W,H);
 const p=definitions[stage];for(const e of effects){const v=(time-e.t)/3.8;if(v<0||v>1)continue;let r=4+v*36;c.strokeStyle=col(p[5],(1-v)*.32);c.lineWidth=1;c.beginPath();c.arc(e.x*W,e.y*H,r,0,TAU);c.stroke();glow(c,e.x*W,e.y*H,10,p[6],.5*(1-v))}effects.splice(0,Math.max(0,effects.length-120));
}
function addSeed(x,y,trail=false){const R=rng(Math.floor(x*1300+y*239+performance.now())),o={x:clamp(x/W,0,1),y:clamp(y/H,0,1),r:trail?.024+R()*.025:.045+R()*.025,phi:R()*TAU,t:time};history[stage].push(o);if(history[stage].length>80)history[stage].shift();effects.push({...o})}
function addTrail(token,variant,point,old,t,final){if(!old||Math.hypot(point.x-old.x,point.y-old.y)>Math.max(9,Math.min(W,H)*.025)||final){addSeed(point.x,point.y,true);return {...point}}return old}
function view(){const ch=chapterIndex(stage,age);return{stage,chapter:ch,auto,chapters:journeys[stage].map(c=>c[0]),name:journeys[stage][ch][0],description:journeys[stage][ch][2],fraction:(age%layerDuration(stage))/layerDuration(stage)}}
// Audio assets: Freesound CC0, approved in v0.4. No external sound library or runtime network source.
let ac=null,output=null,loaded=null,samples={},voice=null,tails=new Set(),taps=new Set(),lastTap=-Infinity;
const files={chalice:'tap-chalice.wav',bowl:'tap-bowl.wav',trail:'trail-ring.wav'};
function ramp(param,value,seconds=.12){param.cancelScheduledValues(ac.currentTime);param.setTargetAtTime(value,ac.currentTime,seconds)}
function prepareAudio(){try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();output=ac.createGain();const limiter=ac.createDynamicsCompressor();limiter.threshold.value=-12;limiter.ratio.value=6;output.connect(limiter).connect(ac.destination);window.myceliumRecorder?.trackAudio(ac,limiter)}const resume=ac.resume();loaded??=Promise.all(Object.entries(files).map(async([key,file])=>{const res=await fetch('emergent-audio/'+file);if(!res.ok)throw Error('Sample unavailable');samples[key]=await ac.decodeAudioData(await res.arrayBuffer())})).catch(e=>{loaded=null;throw e});return Promise.all([resume,loaded]).then(()=>ac.state==='running').catch(()=>false)}catch{return Promise.resolve(false)}}
function playTap(x,y,level=1){if(!ac||ac.state!=='running'||!samples.chalice||document.hidden||ac.currentTime-lastTap<.13)return;lastTap=ac.currentTime;const src=ac.createBufferSource(),g=ac.createGain();src.buffer=(stage===0||stage===3)?samples.chalice:samples.bowl;src.playbackRate.value=[.8909,1,1.1225][clamp(Math.floor(x*3),0,2)];g.gain.value=.23*level;src.connect(g);let pan=null;if(ac.createStereoPanner){pan=ac.createStereoPanner();pan.pan.value=(x-.5)*.72;g.connect(pan).connect(output)}else g.connect(output);while(taps.size>=4){const old=taps.values().next().value;taps.delete(old);ramp(old.g.gain,0,.06);try{old.src.stop(ac.currentTime+.3)}catch{}}const record={src,g,pan};taps.add(record);src.onended=()=>{taps.delete(record);src.disconnect();g.disconnect();pan?.disconnect()};src.start()}
function stopTaps(){for(const v of taps){try{v.g.gain.setValueAtTime(0,ac.currentTime);v.src.stop()}catch{}}taps.clear()}
function updateTrail(x,y,level){if(!voice)return;const age=ac.currentTime-voice.started;ramp(voice.src.playbackRate,Math.pow(2,((x-.5)*2.2+Math.sin(age*.53)*.7)/12),.7);ramp(voice.filter.frequency,1700+2100*(1-y),.6);ramp(voice.g.gain,level,.42);if(voice.pan)ramp(voice.pan.pan,(x-.5)*.65,.55)}
function startTrail(x,y,level){if(!ac||ac.state!=='running'||!samples.trail||document.hidden||voice)return;const src=ac.createBufferSource(),g=ac.createGain(),filter=ac.createBiquadFilter();src.buffer=samples.trail;src.loop=true;src.playbackRate.value=1;g.gain.value=0;filter.type='lowpass';filter.frequency.value=2600;src.connect(filter).connect(g);const pan=ac.createStereoPanner?ac.createStereoPanner():null;if(pan)g.connect(pan).connect(output);else g.connect(output);voice={src,g,filter,pan,started:ac.currentTime};src.start();updateTrail(x,y,level)}
function stopTrail(immediate=false){if(immediate){for(const v of tails){try{v.g.gain.setValueAtTime(0,ac.currentTime);v.src.stop()}catch{}}tails.clear()}if(!voice)return;const v=voice;voice=null;tails.add(v);ramp(v.g.gain,0,immediate?.05:.72);try{v.src.stop(ac.currentTime+(immediate?.28:3.6))}catch{}v.src.onended=()=>{tails.delete(v);v.src.disconnect();v.g.disconnect();v.filter.disconnect();v.pan?.disconnect()}}
function setTrailLevel(n){if(voice)ramp(voice.g.gain,n,.1)}
return {base,enter,draw:render,tap:(x,y)=>addSeed(x,y,false),addTrail,clear,view,select,selectChapter,restart,setAuto:v=>auto=v,setZoom:v=>zoom=clamp(v,.7,2),prepareAudio,playTap,stopTaps,startTrail,updateTrail,stopTrail,setTrailLevel,totalDuration:462};
})();
