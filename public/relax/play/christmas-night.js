/* Christmas Night: a quiet, snowbound village and its northern lights. */
const christmasNight=(()=>{
let W,H,S,C,flakes=[],bursts=[],marks=[],houses=[],entered=0;
const palettes=[
['#090c24','#28244b','#697caa','#cee1f6','223,211,255','105,239,198','255,205,120'],
['#031925','#164955','#5c9b9c','#c5eeed','196,248,250','121,241,205','255,222,133'],
['#240b22','#67466c','#a58ca7','#fae6f2','255,223,244','255,174,198','255,211,125']];
const pi=Math.PI,T=pi*2,rgba=(c,a)=>'rgba('+c+','+Math.max(0,Math.min(1,a))+')';
const rand=(seed)=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
function orb(g,x,y,r,c,a){const b=g.createRadialGradient(x,y,0,x,y,r);b.addColorStop(0,rgba(c,a));b.addColorStop(.25,rgba(c,a*.4));b.addColorStop(1,rgba(c,0));g.fillStyle=b;g.fillRect(x-r,y-r,r*2,r*2);}
function poly(g,c,points){g.fillStyle=c;g.beginPath();for(const [x,y] of points)g.lineTo(x,y);g.closePath();g.fill();}
function bank(g,n,c){g.fillStyle=c;g.beginPath();g.moveTo(0,H);for(let x=0;x<=80;x++){const u=x/80;g.lineTo(W*u,H*(.53+n*.095+.034*Math.sin(u*9+n*1.3)+.021*Math.cos(u*18+n*.7)));}g.lineTo(W,H);g.closePath();g.fill();}
function tree(g,x,y,z,shade,snow){g.fillStyle='#293745';g.fillRect(x-z*.025,y-z*.19,z*.05,z*.22);for(let k=0;k<4;k++){const a=z*(.17+k*.04),v=y-z*(1-k*.22);poly(g,shade,[[x,v],[x-a,v+z*.35],[x+a,v+z*.35]]);poly(g,snow,[[x,v],[x-a*.9,v+z*.31],[x-a*.24,v+z*.25],[x+a*.26,v+z*.29],[x+a,v+z*.35]]);}}
function cabin(g,x,y,s,k){
g.fillStyle=k%2?'#4d3549':'#394254';g.fillRect(x-s*.55,y-s*.48,s*1.1,s*.5);
const ridge=y-s*(k===3?1.24:.86);
poly(g,'#1c2439',[[x-s*.67,y-s*.47],[x,ridge],[x+s*.67,y-s*.47]]);
poly(g,C[3],[[x-s*.67,y-s*.47],[x,ridge],[x+s*.67,y-s*.47],[x+s*.34,y-s*.51],[x+s*.07,y-s*.58],[x-s*.21,y-s*.51]]);
g.fillStyle='#483a4a';g.fillRect(x+s*.22,ridge+s*.06,s*.095,s*.23);
g.fillStyle='#201d31';g.fillRect(x-s*.08,y-s*.29,s*.16,s*.29);
return [x,y,s,ridge];
}
function base(g,w,h,p){
W=w; H=h;S=Math.min(W,H);C=palettes[p%3];const r=rand(53471),bg=g.createLinearGradient(0,0,0,H);
for(const [u,col] of [[0,C[0]],[.54,C[1]],[.76,C[2]],[1,C[3]]])bg.addColorStop(u,col);
g.fillStyle=bg;g.fillRect(0,0,W,H);
const mx=W*.76,my=H*.239,mr=S*.035;orb(g,mx,my,Math.min(H*.23,S*.31),C[4],.34);
g.fillStyle='#fffae7';g.beginPath();g.arc(mx,my,mr,0,T);g.fill();
for(let j=0;j<130;j++){g.fillStyle=rgba(C[4],.2+r()*.48);g.fillRect(r()*W,r()*H*.48,.6+r()*1.6,.6+r()*1.4);}
bank(g,0,'#454c73');bank(g,1,'#62769a');bank(g,2,C[2]);bank(g,3,C[3]);
for(let j=0;j<47;j++){const x=W*r(),y=H*(.64+r()*.12);tree(g,x,y,S*(.038+r()*.05),'#425b72',C[2]);}
houses=[];for(let j=0;j<7;j++){const x=W*(.14+j*.12),y=H*(.785+.035*Math.sin(j*.91));houses.push(cabin(g,x,y,S*(.067+(j===3?.043:r()*.018)),j));}
g.lineWidth=S*.016;g.strokeStyle=rgba(C[4],.62);g.beginPath();g.moveTo(W*.45,H);g.bezierCurveTo(W*.58,H*.87,W*.31,H*.875,W*.4,H*.815);g.stroke();
for(const [u,v,z] of [[.045,.91,.22],[.117,.95,.15],[.92,.92,.18],[.97,.96,.24]])tree(g,W*u,H*v,S*z,'#27495c',C[3]);
flakes=Array.from({length:115},()=>[r(),r(),r()*T,r(),r()]);
}
function star(g,x,y,s,c,a,angle=0){g.strokeStyle=rgba(c,a);g.lineWidth=Math.max(.55,s*.095);g.beginPath();
for(let i=0;i<6;i++){const q=angle+i*T/6,dx=Math.cos(q),dy=Math.sin(q);g.moveTo(x,y);g.lineTo(x+dx*s,y+dy*s);if(s>3){for(const d of [-.56,.56]){g.moveTo(x+dx*s*.64,y+dy*s*.64);g.lineTo(x+dx*s*.64+Math.cos(q+pi+d)*s*.24,y+dy*s*.64+Math.sin(q+pi+d)*s*.24);}}}g.stroke();}
// One quiet moment: a front window comes to life, then returns to its soft night light.
const smooth=(a,b,x)=>{const q=Math.max(0,Math.min(1,(x-a)/(b-a)));return q*q*(3-2*q);};
function windowBeat(t){const p=Math.max(0,t-entered)%42;return smooth(7,16,p)*(1-smooth(26,35,p));}
function snowLight(g,x,y,s,a){
 g.save();g.translate(x,y);g.scale(1,.24);orb(g,0,0,s*.72,C[6],a);g.restore();
}
function homeWindow(g,x,y,s,beat){
 const ww=s*.25,hh=s*.245;
 // Painted surround and a warm interior, with a tree silhouette against the pane.
 orb(g,x,y,s*.49,C[6],.19+.31*beat);
 g.fillStyle='#263143';g.fillRect(x-ww*.56,y-hh*.56,ww*1.12,hh*1.12);
 g.fillStyle=rgba(C[6],.28+.64*beat);g.fillRect(x-ww/2,y-hh/2,ww,hh);
 const shade=rgba('32,51,55',.36+.58*beat),tx=x+ww*.06,ty=y+hh*.39;
 g.fillStyle=shade;g.fillRect(tx-ww*.045,ty-hh*.06,ww*.09,hh*.14);
 for(let k=0;k<3;k++){
  const top=ty-hh*(.85-k*.20),span=ww*(.14+k*.12);
  poly(g,shade,[[tx,top],[tx-span,top+hh*.35],[tx+span,top+hh*.35]]);
 }
 if(beat>.01){for(let k=0;k<5;k++){const q=k/4, px=tx+(k%2?-.1:.1)*ww*q,py=ty-hh*(.78-q*.57);
  g.fillStyle=rgba(k%2?C[5]:C[6],beat*.9);g.beginPath();g.arc(px,py,Math.max(.33,s*.013),0,T);g.fill();
 }}
 g.lineWidth=Math.max(.7,s*.021);g.strokeStyle='#4d4655';g.strokeRect(x-ww/2,y-hh/2,ww,hh);
 g.fillStyle=rgba(C[4],.72);g.fillRect(x-ww*.58,y+hh*.52,ww*1.16,Math.max(.8,s*.025));
}
function draw(g,t){
g.save();
for(let b=0;b<3;b++){g.beginPath();for(let i=0;i<=65;i++){const u=i/65,y=H*(.345+b*.014+.027*Math.sin(u*5.8-t*.13+b*.8)+.014*Math.sin(u*14+t*.21));g.lineTo(u*W,y);}
const a=g.createLinearGradient(0,0,W,0);for(const [u,k] of [[0,0],[.32,.10],[.57,.27],[.72,.16],[.97,0]])a.addColorStop(u,rgba(C[5],k));g.strokeStyle=a;g.lineWidth=S*(.029-b*.007);g.stroke();}
const beat=windowBeat(t);
for(let i=0;i<houses.length;i++){
 const [x,y,s,ridge]=houses[i]; const a=.67+.055*Math.sin(i*.73+t*.26),main=i===3;
 snowLight(g,x+s*.08,y+s*.09,s,.12+(main?.29*beat:.035));
 for(const k of [-1,1]){const xx=x+k*s*.30,yy=y-s*.29;
  if(main&&k===1){homeWindow(g,xx,yy,s,beat);continue;}
  orb(g,xx,yy,s*.37,C[6],a*.42);g.fillStyle=rgba(C[6],a+.13);g.fillRect(xx-s*.07,yy-s*.09,s*.14,s*.18);
  g.fillStyle='#534453';g.fillRect(xx-s*.007,yy-s*.09,s*.014,s*.18);g.fillRect(xx-s*.07,yy-s*.009,s*.14,s*.018);
 }
 for(let k=0;k<3;k++){const ph=((t*.19+k/3+i*.317)%1+1)%1;orb(g,x+s*.27+ph*s*.35+Math.sin(ph*4+i)*s*.08,ridge+s*.07-ph*s*.39,s*(.085+ph*.14),C[4],.17*Math.sin(ph*pi));}
}
const tx=W*.55,ty=H*.858,ts=S*.11;tree(g,tx,ty,ts,'#22575a','#badbdc');
for(let j=0;j<16;j++){const q=j/15, y=ty-ts*(1-q*.88),x=tx+Math.sin(j*7.3)*ts*q*.23;orb(g,x,y,ts*.11,j%3===0?C[5]:C[6],.53+.2*Math.sin(t*.8+j));}
star(g,tx,ty-ts,ts*.095,C[6],.92,pi/6);
// Depth without a blizzard: tiny far flakes, a middle layer, and a few soft near flakes.
for(const layer of [0,1,2])for(const [x,y,p,z,v] of flakes){
 const depth=z<.42?0:z<.87?1:2;if(depth!==layer)continue;
 const speed=[.006,.011,.018][depth],drift=[.011,.018,.029][depth];
 const xx=(((x+t*(.0015+.003*z)+drift*Math.sin(p+t*.30))%1+1)%1)*W,yy=((y+t*(speed+z*.003))%1)*H;
 const sz=[.48,.8,1.45][depth]+z*[.38,.65,1.0][depth];
 g.fillStyle=rgba(C[4],[.22,.38,.55][depth]+z*.14);g.beginPath();g.arc(xx,yy,sz,0,T);g.fill();
 if(depth===2&&v>.60)orb(g,xx,yy,sz*3,C[4],.12);
}
marks=marks.filter(v=>t-v.t<3.4);for(const q of marks){const d=t-q.t,f=1-d/3.4, y=q.y+d*4;if(q.prev){g.strokeStyle=rgba(q.c,f*.27);g.lineWidth=1.15;g.beginPath();g.moveTo(q.prev.x,q.prev.y+(t-q.prev.t)*4);g.lineTo(q.x,y);g.stroke();}orb(g,q.x,y,q.r*2.2,q.c,f*.42);star(g,q.x,y,q.r,q.c,f*.8,q.r);}
bursts=bursts.filter(v=>t-v.t<2.7);for(const b of bursts){const d=t-b.t,f=1-d/2.7,v=1-Math.exp(-d*2),x=b.x+Math.cos(b.a)*b.speed*v,y=b.y+Math.sin(b.a)*b.speed*v+d*5;orb(g,x,y,b.r*3,b.c,f*.38);star(g,x,y,b.r*(.4+.6*v),b.c,f,b.a+d*.23);}
g.restore();
}
function tap(x,y,t){const phase=Math.random()*T;for(let i=0;i<19;i++)bursts.push({x,y,t,a:phase+i*T/19,speed:11+Math.random()*37,r:1.8+Math.random()*4,c:i%3?C[4]:C[6]});if(bursts.length>95)bursts.splice(0,bursts.length-95);}
function addTrail(token,variant,p,last,t){const d=last?Math.hypot(p.x-last.x,p.y-last.y):0;if(last&&d<5)return last;const n=Math.max(1,Math.min(23,Math.ceil(d/10)));let prev=last?.m;for(let i=1;i<=n;i++){const f=i/n,q={x:last?last.x+(p.x-last.x)*f:p.x,y:last?last.y+(p.y-last.y)*f:p.y,t,r:1.4+Math.random()*3.8,c:variant>.5?C[5]:C[4],prev:prev&&d<120?{x:prev.x,y:prev.y,t:prev.t}:null};marks.push(q);prev=q;}if(marks.length>140)marks.splice(0,marks.length-140);return {x:p.x,y:p.y,m:prev};}
return{base,draw,tap,addTrail,windowBeat,enter(t){entered=t;},clear(){bursts=[];marks=[];}};
})();
