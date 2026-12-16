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
  for(const [x,y,b,m] of stars){
   if(b>.79)continue;
   dot(g,x*W,y*h,.24+b*1.18,m>.83?c[3]:c[5],.24+b*.43);
  }
  glow(g,sunx,suny,sun*2.2,c[2],.46);g.save();g.beginPath();g.arc(sunx,suny,sun,0,TAU);g.clip();
  const moon=g.createLinearGradient(0,suny-sun,0,suny+sun);moon.addColorStop(0,c[5]);moon.addColorStop(.46,c[4]);moon.addColorStop(1,c[2]);g.fillStyle=moon;g.fillRect(sunx-sun,suny-sun,sun*2,sun*2);
  g.fillStyle=c[1];for(let j=0;j<6;j++){const y=suny+sun*(.02+j*.158);g.fillRect(sunx-sun,y,sun*2,sun*(.032+.014*j))}
  g.restore();
 }
 function geometry(W,H,t){
  const horizon=H*.54,baseY=H*.97,half=W*.71;
  const bend=.090*Math.sin(t*.077)+.030*Math.sin(t*.16);
  const center=z=>W*(.50+bend*(1-z*z)+.022*Math.sin(t*.12+z*3.1)*z*(1-z));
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
   const d=fract(k/13+t*.12),z=d*d,near=Math.min(1,(d+.032)*(d+.032));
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
 }
 const ease=n=>{const x=clamp(n);return x*x*(3-2*x)};
 let runSeed=207591;
 function startDrive(){runSeed=197000+Math.floor(Math.random()*2000000000)}
 const route=[0,1,2,0,2,1];
 const terrain=Array.from({length:3},(_,kind)=>Array.from({length:3},(_,layer)=>{
  const r=seeded(11173+layer*91+kind*637);
  return Array.from({length:38},(_,i)=>[i/37,r(),r(),r()]);
 }));
 const cloudSeed=seeded(86462),clouds=Array.from({length:8},()=>[cloudSeed(),cloudSeed(),cloudSeed(),cloudSeed()]);
 // Distant surface waves stay almost still; their reflections widen toward the car.
 const waterNoise=seeded(152931),wavelets=Array.from({length:82},()=>[waterNoise(),waterNoise(),waterNoise(),waterNoise()]);
 function water(g,W,H,t,pal){
  const c=C[pal%3],h=H*.54,depth=H-h,xy=geometry(W,H,t);
  const lake=g.createLinearGradient(0,h,0,H);
  lake.addColorStop(0,'#1b142e');lake.addColorStop(.30,'#15142a');lake.addColorStop(1,'#090e23');
  g.fillStyle=lake;g.fillRect(0,h,W,depth);
  for(const side of [-1,1]){
   g.save();g.beginPath();
   const outside=side<0?0:W;
   g.moveTo(outside,h);
   for(let k=0;k<=24;k++)g.lineTo(...xy(side*1.04,k/24));
   g.lineTo(outside,H);g.closePath();g.clip();
   const wash=g.createRadialGradient(W*(side<0?.14:.88),h+depth*.34,0,
      W*(side<0?.14:.88),h+depth*.34,Math.max(W*.29,depth*.62));
   wash.addColorStop(0,rgba(side<0?c[4]:c[3],.18));wash.addColorStop(1,rgba(c[2],0));
   g.fillStyle=wash;g.fillRect(0,h,W,depth);
   for(let i=0;i<wavelets.length;i++){
    const [u,v,n,b]=wavelets[i],z=.025+.96*v*v;
    const x=outside+(xy(side*1.04,z)[0]-outside)*u+W*.014*Math.sin(t*(.31+n*.17)+i*1.7);
    const y=h+depth*z+Math.sin(t*.55+i)*depth*.006,w=W*(.005+b*.047)*(.22+z*.88);
    const moon=side>0&&i%3!==0,col=moon?c[i%4?4:5]:c[i%3?3:4];
    const slow=.46+.40*Math.sin(t*(.66+n*.28)+i*2.5);
    const a=(.14+z*.21)*slow*(.64+b*.36)*(1-z*.45);
    g.beginPath();g.moveTo(x-w,y);g.quadraticCurveTo(x,y+H*(.002+.007*z),x+w,y);
    g.strokeStyle=rgba(col,a);g.lineWidth=.55+1.65*z;g.stroke();
   }
   g.restore();
  }
 }
 function skyMotion(g,W,H,t,pal){
  const c=C[pal%3],L=Math.min(W,H),h=H*.54,mx=W*.70,my=H*.35,mr=L*.137;
  g.save();g.beginPath();g.rect(0,0,W,h);g.clip();
  // A dim, slow-moving veil behind the animated stars, never a flash.
  for(let i=0;i<4;i++){
   const drift=Math.sin(t*.19+i*.22),y=H*(.12+i*.018+drift*.022);
   g.beginPath();g.moveTo(-5,y+H*.083);
   g.bezierCurveTo(W*.25,y-H*.12,W*.56,y+H*.12*drift,W+5,y-H*.075);
   g.strokeStyle=rgba(c[i%2?3:4],.044+i*.007);g.lineWidth=Math.max(3,L*(.012+i*.008));g.stroke();
  }
  for(const [x,y,b,m] of stars){
   if(b<=.79)continue;
   const xx=x*W,yy=y*H*.53;
   if((xx-mx)**2+(yy-my)**2<mr*mr)continue;
   const p=.5+.5*Math.sin(t*(.57+m*1.12)+x*71+y*41);
   const color=m>.75?c[3]:c[5],bright=.24+.62*p*p,r=.60+b*(.48+.64*p);
   dot(g,xx,yy,r,color,bright);
   if(b>.94){
    const s=(2.0+3.2*p)*Math.max(.68,Math.min(1.25,L/620));
    line(g,xx-s,yy,xx+s,yy,color,.13+p*p*.38,.7);line(g,xx,yy-s,xx,yy+s,color,.13+p*p*.38,.7);
   }
  }
  g.restore();
 }
 function backdrop(g,W,H,t,pal){
  const c=C[pal%3],d=Math.min(W,H),h=H*.54;
  g.save();
  g.beginPath();g.rect(0,0,W,h);g.clip();
  for(const [x,y,a,b] of clouds){
   const xx=(fract(x+t*(.003+b*.002))*1.65-.32)*W,yy=H*(.16+y*.31)+Math.sin(t*.13+b*8)*H*.013;
   g.save();g.translate(xx,yy);g.scale(1,.18+a*.10);
   for(let k=0;k<3;k++)glow(g,(k-1)*d*.13,Math.sin(t*.13+k+b*6)*d*.054,d*(.11+.13*b),k===1?c[4]:c[1],.17+a*.08);
   g.restore();
  }
  const pass=Math.floor(t/15),r=seeded(runSeed+pass*281),event=pass===0?0:Math.floor(r()*3),age=t%15;
  const at=2.6+r()*2.4,dur=event===0?5.8:3.5,ph=(age-at)/dur;
  if(ph>0&&ph<1){
   const fade=Math.sin(Math.PI*ph);
   if(event===0){
    for(let i=0;i<5;i++){
     const x=W*(.39+ph*.55)-i*d*.032,y=H*(.346+i*.013+Math.sin(ph*4+i)*.009),k=d*(.011+(i%3)*.002);
     g.beginPath();g.moveTo(x-k,y);g.quadraticCurveTo(x-k*.62,y+Math.sin(age*10+i)*k*.70,x,y+k*.2);g.quadraticCurveTo(x+k*.56,y+Math.sin(age*10+i+.3)*k*.70,x+k,y);
     g.strokeStyle=rgba('#0b0718',fade*.94);g.lineWidth=Math.max(.8,k*.17);g.stroke();
    }
   }else if(event===1){
    const x=W*(.21+ph*.6),y=H*(.13+.13*ph);
    for(let i=0;i<6;i++)line(g,x-d*(i+1)*.020,y-d*(i+1)*.010,x-d*i*.020,y-d*i*.010,c[5],fade*(.63-i*.083),1.3);
    glow(g,x,y,d*.032,c[3],fade*.38);dot(g,x,y,1.6,c[5],fade);
   }else{
    for(let i=0;i<3;i++){
     const x=W*(.18+i*.16),y=H*(.21+.038*Math.sin(i+ph*4)),rad=d*(.019+.055*ph);
     ellipse(g,x,y,rad,rad*.45,c[3+i%2],fade*.28,1,-.42);
     glow(g,x,y,rad,c[3+i%2],fade*.20);
    }
   }
  }
  g.restore();
  function district(kind,alpha){
   if(alpha<=0)return;
   g.save();g.globalAlpha=alpha;
   for(let layer=0;layer<3;layer++){
    const base=h+layer*H*.008,col=['#28203f','#17162c','#100e20'][layer];
    const offset=Math.sin(t*.08)*(layer+1)*.015;
    if(kind===1){
     for(const [x,a,b,u] of terrain[kind][layer]){
      if(Math.abs(x-.5)<.11-layer*.012)continue;
      const xx=(x+offset)*W,ww=W*(.010+b*.020),hh=H*(.016+a*.158)*(1-layer*.20);
      g.fillStyle=col;g.fillRect(xx,base-hh,ww,hh+H*.024);
      if(a>.73)line(g,xx+ww*.55,base-hh,xx+ww*.55,base-hh-H*.019,c[4],.43);
      if(layer!==0)for(let n=1;n<6;n++)if(fract(u+n*.327)<.54){
       g.fillStyle=rgba(n%2?c[3]:c[5],.19+n*.045);
       g.fillRect(xx+ww*.22,base-hh+n*hh/7,Math.max(.8,ww*.18),Math.max(.6,H*.002));
      }
     }
    }else{
     g.beginPath();g.moveTo(-W*.15,base+H*.09);
     for(const [x,a,b] of terrain[kind][layer]){
      const open=1-.91*Math.exp(-((x-.50)**2)/.024);
      const peaks=kind===2?(.048+a*.165)*(1-layer*.18):.010+(Math.sin(x*22+layer)*.5+.5)*.016+a*.009;
      g.lineTo((x*1.14-.07+offset)*W,base-peaks*H*open);
     }
     g.lineTo(W*1.15,base+H*.09);g.closePath();
     const banks=g.createLinearGradient(0,base,0,base+H*.09);
     banks.addColorStop(0,col);banks.addColorStop(1,rgba(col,0));g.fillStyle=banks;g.fill();
     if(layer===0){g.strokeStyle=rgba(c[4],kind===2?.26:.15);g.stroke()}
    }
   }
   g.restore();
  }
  const step=Math.floor(t/24),k=step%route.length,fade=ease((t%24-20)/4);
  district(route[k],1-fade);district(route[(k+1)%route.length],fade);
 }
 function traffic(g,W,H,t,pal){
  const c=C[pal%3],xy=geometry(W,H,t),n=Math.floor(t/13),r=seeded(runSeed+127+n*1709);
  const side=r()>.50?1:-1,phase=(t%13-2-r()*1.8)/7.1;
  if(phase<=0||phase>=1)return;
  const z=.075+phase*phase*.92,[x,y]=xy(side*.61,z),u=Math.min(W,H)*(.011+z*.084),a=ease(phase/.16)*ease((1-phase)/.18);
  g.save();g.globalAlpha=a;
  g.fillStyle='#140c20';g.beginPath();g.moveTo(x-u,y);g.lineTo(x-u,y-u*.27);g.lineTo(x-u*.65,y-u*.47);g.lineTo(x-u*.39,y-u*.73);g.lineTo(x+u*.39,y-u*.73);g.lineTo(x+u*.65,y-u*.47);g.lineTo(x+u,y-u*.27);g.lineTo(x+u,y);g.closePath();g.fill();
  line(g,x-u*.63,y-u*.46,x+u*.63,y-u*.46,c[3],.56,Math.max(1,u*.03));
  for(const q of [-1,1]){const xx=x+q*u*.70;glow(g,xx,y-u*.17,u*.64,c[2],.41);line(g,xx-u*.13,y-u*.17,xx+u*.13,y-u*.17,c[4],.92,Math.max(1,u*.073))}
  g.restore();
 }
 function dashboard(g,W,H,t,pal,kind){
  const c=C[pal%3],cols=kind===0?[c[3],c[4]]:kind===1?['#ffd596','#fb896b']:['#6efbcc','#83afff'];
  const cx=W*.5, y=H*(W<H?.938:.925),u=Math.max(13,Math.min(W*.082,H*.105)),top=y-u*.72;
  const bg=g.createLinearGradient(0,top,0,H);bg.addColorStop(0,kind===1?'#38251e':kind===2?'#172c39':'#261c3a');bg.addColorStop(.42,'#0c101e');bg.addColorStop(1,'#060611');
  g.beginPath();g.moveTo(0,H*.973);
  g.bezierCurveTo(W*.16,H*.89,cx-u*2.9,top+u*.60,cx-u*2.48,top+u*.22);
  g.bezierCurveTo(cx-u*1.17,top-u*.38,cx+u*1.20,top-u*.38,cx+u*2.48,top+u*.22);
  g.bezierCurveTo(cx+u*2.9,top+u*.60,W*.84,H*.89,W,H*.973);g.lineTo(W,H);g.lineTo(0,H);g.closePath();
  g.fillStyle=bg;g.fill();g.strokeStyle=rgba(cols[1],.51);g.lineWidth=1.2;g.stroke();
  g.textAlign='center';g.textBaseline='middle';
  const readout=(txt,x,yy,size,col,a)=>{g.font=size+'px monospace';g.fillStyle=rgba(col,a);g.fillText(txt,x,yy)};
  const pulse=.5+.28*Math.sin(t*.48)+.14*Math.sin(t*.85),speed=String(Math.round(47+pulse*12)).padStart(2,'0');
  if(kind===2){
   g.fillStyle='#091a21';g.fillRect(cx-u*1.97,y-u*.37,u*3.94,u*.76);
   for(let i=0;i<12;i++){const x=cx-u*1.80+i*u*.14;line(g,x,y+u*.17,x,y-u*(.03+.17*i/12),cols[0],i/12<pulse?.83:.18,u*.075);line(g,2*cx-x,y+u*.17,2*cx-x,y-u*(.03+.17*i/12),cols[1],i/12<1-pulse?.82:.18,u*.075)}
   readout(speed,cx,y-u*.06,u*.43,cols[0],.95);readout('CRUISE',cx,y+u*.25,u*.14,cols[1],.69);
  }else{
   for(const sign of [-1,1]){
    const x=cx+sign*u*1.30,r=u*.47,col=cols[sign<0?0:1];dot(g,x,y,r,'#0a0b15',1);ellipse(g,x,y,r,r,col,.55,1.2);
    for(let k=0;k<12;k++){const a=(.78+k*.13)*Math.PI;line(g,x+Math.cos(a)*r*.71,y+Math.sin(a)*r*.71,x+Math.cos(a)*r*.9,y+Math.sin(a)*r*.9,col,k%3?.48:.80,1)}
    const n=(1.05+pulse*.58+sign*.14)*Math.PI;
    line(g,x,y,x+r*.68*Math.cos(n),y+r*.68*Math.sin(n),col,.92,1.2);dot(g,x,y,1.5,col,.9);
   }
   readout(kind===1?'FM  88.3':'NIGHT',cx,y-u*.12,u*.21,cols[0],.85);
   readout(kind===1?'STEREO':'D R I V E',cx,y+u*.16,u*.16,cols[1],.70);
  }
 }
 function hood(g,W,H,t,pal){
  const stage=Math.floor(t/18),fade=ease((t%18-15.4)/2.6),offset=runSeed%3;
  g.save();dashboard(g,W,H,t,pal,(stage+offset)%3);
  if(fade>0){g.globalAlpha=fade;dashboard(g,W,H,t,pal,(stage+offset+1)%3);}
  g.restore();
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
 return {base,road,hood,bandGlow,water,skyMotion,backdrop,traffic,startDrive,tap,beginTrail,addTrail,trace,clear(){taps=[];paths=[];motes=[]}};
})();