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
  const c=C[pal%3],h=H*.53,L=Math.min(W,H);
  const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,c[0]);sky.addColorStop(.38,c[1]);sky.addColorStop(.54,'#40204c');sky.addColorStop(.69,'#1a102d');sky.addColorStop(1,'#080617');g.fillStyle=sky;g.fillRect(0,0,W,H);
  glow(g,W*.49,h,L*.68,c[2],.36);glow(g,W*.17,H*.29,L*.72,c[3],.14);glow(g,W*.42,H*.18,L*.50,c[4],.20);
  for(const [x,u,a,b] of mist){const y=H*(.39-.38*x+u*.18);if(y<0||y>h)continue;dot(g,x*W,y,.35+b*1.2,a>.75?c[3]:c[4],.07+a*.20)}
  for(const [x,y,b,m] of stars){
   if(b>.79)continue;
   dot(g,x*W,y*h,.24+b*1.18,m>.83?c[3]:c[5],.24+b*.43);
  }
  retroMoon(g,W,H,pal);
 }
 function retroMoon(g,W,H,pal){
  const c=C[pal%3],sunx=W*.70,suny=H*.35,sun=Math.min(W,H)*.134;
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
 function startDrive(){runSeed=197000+Math.floor(Math.random()*2000000000);pullout=false;parkMix=0;dwell=0;overlookAge=0;visit=0;skyCycle=null;skyFirstWave=false;flightClock=0;flight=null;flightLast=-Infinity;flightDue=12;flightCount=0;}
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
  const pulse=.5+.28*Math.sin(t*.48)+.14*Math.sin(t*.85),park=parkAmount(),moving=1-park;
  const speed=String(Math.round((47+pulse*12)*moving)).padStart(2,'0');
  if(kind===2){
   g.fillStyle='#091a21';g.fillRect(cx-u*1.97,y-u*.37,u*3.94,u*.76);
   for(let i=0;i<12;i++){const x=cx-u*1.80+i*u*.14;line(g,x,y+u*.17,x,y-u*(.03+.17*i/12),cols[0],i/12<pulse*moving?.83:.18,u*.075);line(g,2*cx-x,y+u*.17,2*cx-x,y-u*(.03+.17*i/12),cols[1],i/12<(1-pulse)*moving?.82:.18,u*.075)}
   readout(speed,cx,y-u*.06,u*.43,cols[0],.95);readout(park>.97?'PARK':'CRUISE',cx,y+u*.25,u*.14,cols[1],.69);
  }else{
   for(const sign of [-1,1]){
    const x=cx+sign*u*1.30,r=u*.47,col=cols[sign<0?0:1];dot(g,x,y,r,'#0a0b15',1);ellipse(g,x,y,r,r,col,.55,1.2);
    for(let k=0;k<12;k++){const a=(.78+k*.13)*Math.PI;line(g,x+Math.cos(a)*r*.71,y+Math.sin(a)*r*.71,x+Math.cos(a)*r*.9,y+Math.sin(a)*r*.9,col,k%3?.48:.80,1)}
    const n=(.82+moving*(.23+pulse*.58+sign*.14))*Math.PI;
    line(g,x,y,x+r*.68*Math.cos(n),y+r*.68*Math.sin(n),col,.92,1.2);dot(g,x,y,1.5,col,.9);
   }
   readout(kind===1?'FM  88.3':'NIGHT',cx,y-u*.12,u*.21,cols[0],.85);
   readout(park>.97?'PARK':kind===1?'STEREO':'D R I V E',cx,y+u*.16,u*.16,cols[1],.70);
  }
 }
 function hood(g,W,H,t,pal){
  const stage=Math.floor(t/18),fade=ease((t%18-15.4)/2.6),offset=runSeed%3;
  g.save();const alpha=g.globalAlpha;dashboard(g,W,H,t,pal,(stage+offset)%3);
  if(fade>0){g.globalAlpha=alpha*fade;dashboard(g,W,H,t,pal,(stage+offset+1)%3);}
  g.restore();
 }
 function bandGlow(g,W,H,t,pal){
  const c=C[pal%3];
  g.save();g.globalCompositeOperation='screen';
  for(let i=0;i<5;i++){const y=H*(.28+i*.027)+Math.sin(t*.44+i)*H*.018;
   g.beginPath();g.moveTo(0,y+H*.16);g.bezierCurveTo(W*.30,y+H*.04,W*.72,y-H*.12,W,y-H*.18);g.strokeStyle=rgba(c[i%2?3:4],.038+i*.007);g.lineWidth=1+i*1.8;g.stroke()}
  g.restore();
 }
 // Vignettes use the same active drive clock: pausing motion freezes the weather and the route.
 let pullout=false,parkMix=0,autoRide=false,dwell=0,overlookAge=0,visit=0;
 const transitionSeconds=5.2,driveSeconds=64,restSeconds=36;
 let skyCycle=null,skyFirstWave=false;
 function setPullout(on){
  if(pullout===on)return;
  pullout=on;dwell=0;
  if(on){overlookAge=0;visit++;skyFirstWave=false;if(!flight&&flightClock-flightLast>30)flightDue=Math.min(flightDue,flightClock+9); }
 }
 function setAutoRide(on){if(autoRide!==on){autoRide=on;dwell=0;}}
 function roll(dt,t){
  const settled=pullout?parkMix===1:parkMix===0;
  if(autoRide&&settled){
   dwell+=dt;
   if(pullout&&dwell>=restSeconds)setPullout(false);
   else if(!pullout&&dwell>=driveSeconds){
    const b=sceneBeats(t),phase=t%144;
    // Finish any weather or tunnel-and-bridge run already in progress.
    if(b.rain<.003&&b.tunnel<.003&&b.bridge<.003&&!(phase>=27&&phase<63))setPullout(true);
   }
  }
  parkMix=clamp(parkMix+(pullout?1:-1)*dt/transitionSeconds);
  if(pullout||parkMix>0){overlookAge+=dt;if(skyCycle)skyCycle.art.step(dt);}
  advanceFlight(dt,t);
  return 1-ease(parkMix);
 }
 function parkAmount(){return ease(parkMix);}
 function sceneBeats(t){
  const loop=t%144,pass=loop-29;
  const tunnel=ease((pass-2)/2.8)*ease((16.8-pass)/2.8);
  const bridge=ease((pass-13)/3.3)*ease((34-pass)/4.5);
  const rain=Math.max(ease((loop-9)/3)*ease((22-loop)/4),ease((loop-89)/3)*ease((104-loop)/4));
  return {pass,tunnel,bridge,rain};
 }
 function arch(g,x,floor,rx,ry){
  g.moveTo(x-rx,floor);g.lineTo(x-rx,floor-ry*.42);
  g.bezierCurveTo(x-rx,floor-ry*.81,x-rx*.57,floor-ry,x,floor-ry);
  g.bezierCurveTo(x+rx*.57,floor-ry,x+rx,floor-ry*.81,x+rx,floor-ry*.42);
  g.lineTo(x+rx,floor);g.closePath();
 }
 function tunnelScene(g,W,H,t,pal,b){
  const {pass,tunnel}=b,xy=geometry(W,H,t),[vx,vy]=xy(0,0),L=Math.min(W,H);
  if(pass<0||pass>=17)return;
  g.save();
  if(pass<5){
   const u=ease(pass/5),rx=W*(.025+u*.73),ry=H*(.045+u*.94),floor=vy+H*(.016+u*.46);
   g.globalAlpha=ease(pass/.9)*ease((5-pass)/1.7);
   g.beginPath();g.moveTo(vx-rx*2.0,floor);g.lineTo(vx-rx*1.46,floor-ry*.62);
   g.lineTo(vx-rx*.68,floor-ry*1.17);g.lineTo(vx+rx*.52,floor-ry*1.10);
   g.lineTo(vx+rx*1.5,floor-ry*.50);g.lineTo(vx+rx*2.0,floor);g.closePath();
   g.fillStyle='#150e21';g.fill();
   g.beginPath();arch(g,vx,floor,rx,ry);g.fillStyle='#080714';g.fill();
   g.strokeStyle=rgba('#a9765d',.64);g.lineWidth=1+u*8;g.stroke();
  }
  if(tunnel>.002){
   const exit=ease((pass-9.9)/5.1);
   const xr=W*(.027+exit*.93),yr=H*(.045+exit*1.13),floor=vy+H*(.026+exit*.49);
   const ceiling=g.createLinearGradient(0,0,0,H);ceiling.addColorStop(0,'#070710');ceiling.addColorStop(.53,'#1c1226');ceiling.addColorStop(1,'#0c0c18');
   g.globalAlpha=tunnel;g.beginPath();g.rect(-2,-2,W+4,H+4);arch(g,vx,floor,xr,yr);g.fillStyle=ceiling;g.fill('evenodd');
   for(const side of [-1,1]){g.beginPath();g.moveTo(...xy(side,0));for(let i=1;i<=24;i++)g.lineTo(...xy(side,i/24));g.strokeStyle=rgba('#bc785a',.40*(1-exit));g.lineWidth=1.6;g.stroke();}
   for(let i=0;i<10;i++){const d=fract(i/10+t*.117),z=d*d;for(const j of [-.34,.34])line(g,...xy(j,z),...xy(j,Math.min(1,(d+.029)**2)),'#ffe0a3',.33*ease(d/.16)*(1-exit),1+z*3);}
   g.save();g.beginPath();g.rect(-2,-2,W+4,H+4);arch(g,vx,floor,xr,yr);g.clip('evenodd');
   for(let j=0;j<9;j++){
    const u=fract(j/9+t*.164),z=u*u,f=ease(u/.14)*ease((1-u)/.18);
    if(z<.006||f<.01)continue;
    const [cx,y]=xy(0,z),rx=W*(.025+z*.72),ry=H*(.04+z*.90);
    g.beginPath();arch(g,cx,y,rx,ry);
    g.strokeStyle=rgba('#af6d61',f*(.20+z*.20));g.lineWidth=1+6*z;g.stroke();
    for(const side of [-1,1]){
     const x=cx+side*rx*.64,ly=y-ry*.82;
     glow(g,x,ly,5+L*.095*z,'#ffad60',f*.53);
     line(g,x-rx*.08,ly,x+rx*.08,ly+1,'#ffd397',f*.85,1+4*z);
     glow(g,cx+side*rx*.58,y,4+L*.060*z,'#da804f',f*.30);
    }
   }
   g.restore();
  }
  g.restore();
 }
 function moonBridge(g,W,H,t,pal,a){
  if(a<.002)return;
  const c=C[pal%3],xy=geometry(W,H,t),L=Math.min(W,H);
  g.save();g.globalAlpha=a;
  for(const side of [-1,1]){
   for(const yoff of [.050,.019]){
    g.beginPath();
    for(let k=0;k<=32;k++){const z=k/32,[x,y]=xy(side*1.10,z);k?g.lineTo(x,y-H*yoff*z):g.moveTo(x,y-H*yoff*z);}
    g.strokeStyle=rgba(side<0?c[4]:c[3],yoff>.03?.61:.28);g.lineWidth=yoff>.03?2.4:1;g.stroke();
   }
   for(let k=0;k<14;k++){
    const u=fract(k/14+t*.13),z=u*u,[x,y]=xy(side*1.10,z),hh=H*.052*z,f=ease((1-u)/.125)*ease(u/.14);
    line(g,x,y,x,y-hh,c[3],f*.50,1+2*z);
    if(k%3===0)glow(g,x,y-hh,5+L*.027*z,c[4],f*.37);
   }
  }
  // Slow strips of moonlight spread toward the near bank, outside the pavement.
  for(const side of [-1,1]){
   g.save();g.beginPath();const edge=side>0?W:0;g.moveTo(edge,H*.54);
   for(let k=0;k<=24;k++)g.lineTo(...xy(side*1.09,k/24));
   g.lineTo(edge,H);g.closePath();g.clip();
   for(let k=0;k<27;k++){
    const z=.04+k*.034,y=H*(.54+.46*z),x=W*(side>0?.705+.19*z:.27-.13*z)+Math.sin(t*.85+k*3.2)*W*.015;
    const w=W*(.010+.075*z)*(.60+.38*Math.sin(k*7.8+t*.52));
    line(g,x-w,y,x+w,y,c[5],(side>0?.32:.14)*(.58+.4*Math.sin(t*.73+k*2.7))*(1-z*.45),1+z);
   }
   g.restore();
  }
  g.restore();
 }
 const rainRng=seeded(928462),glass=Array.from({length:58},()=>[rainRng(),rainRng(),rainRng(),rainRng()]);
 function passingRain(g,W,H,t,pal,a){
  if(a<.002)return;
  const c=C[pal%3],L=Math.min(W,H),xy=geometry(W,H,t),cycle=t%6.4,sweep=cycle<1.7?Math.sin(Math.PI*cycle/1.7):0;
  g.save();g.globalAlpha=a;
  for(const [rx,ry,size,speed] of glass){
   const x=W*(rx+.017*Math.sin(t*.9+ry*8)),y=H*(.10+.73*fract(ry+t*(.035+.042*speed)));
   if(sweep>.15&&y>H*(.8-.58*sweep)&&Math.abs(rx-.5)<.12+.34*sweep)continue;
   const r=Math.max(.6,L*(.0017+.004*size));
   dot(g,x,y,r,'#10213b',.46);line(g,x-r*.55,y-r*.75,x+r*.36,y+r*.55,c[5],.20+size*.19,Math.max(.55,r*.38));
   if(size>.72)line(g,x,y-r*1.1,x-r*.8,y-r*4.4,c[3],.17,.8);
  }
  for(let k=0;k<11;k++){
   const z=.16+k*.07,[x,y]=xy(k%2?-.48:.48,z),w=L*(.012+.06*z);
   glow(g,x+Math.sin(t*.8+k)*w*.65,y,w,c[k%2?4:3],.137*(1-z*.26));
  }
  if(sweep>0){
   g.globalAlpha=a*ease(sweep/.17);
   for(const side of [-1,1]){
    const x=W*(side<0?.28:.75),y=H*.925,len=Math.min(W*.40,H*.54);
    const theta=(side<0?-.06:-.13)-sweep*(side<0?2.25:2.10);
    const u=x+Math.cos(theta)*len,v=y+Math.sin(theta)*len;
    line(g,x,y,u,v,'#080b15',.90,3.3);line(g,x,y-1,u,v-1,c[3],.18,.8);
   }
  }
  g.restore();
 }
 // Night Flight uses active scene time, independent of road speed and audio.
 let flight=null,flightClock=0,flightDue=12,flightLast=-Infinity,flightCount=0;
 const flightDuration=8.5,trailLife=17;
 function advanceFlight(dt,t){
  flightClock+=dt;
  if(flight&&flightClock-flight.at>=flightDuration+trailLife+1.7){
   flight=null;flightDue=flightClock+58+Math.random()*44;
  }
  if(!flight&&flightClock>=flightDue){
   const b=sceneBeats(t);
   if(parkMix<.7&&(b.tunnel>.02||b.rain>.50)){flightDue=flightClock+2;return;}
   const i=flightCount++,r=seeded(runSeed+i*607);
   flight={at:flightClock,dir:i%2===0?1:-1,curvature:(r()-.5)*.060};
   flightLast=flightClock;
  }
 }
 function flightView(){return {time:flightClock,age:flight?flightClock-flight.at:null,direction:flight?.dir||0};}
 function flightPath(W,H,u,lane){
  const turn=flight.dir===1?u:1-u,offset=lane*.019;
  const x=W*(-.06+1.12*turn),y=H*(.35+offset+(turn-.68)*(-.13+flight.curvature)+.026*Math.sin((turn-.68)*Math.PI));
  return [x,y];
 }
 const lavender='#bf91ff',cool='#b0cbff';
 function flightFade(now,then){
  return ease((now-then)/.21)*(1-ease((now-then)/trailLife));
 }
 function nightFlight(g,W,H,a=1,reflection=false){
  if(!flight||a<.003)return;
  const age=flightClock-flight.at,L=Math.min(W,H);
  g.save();g.globalCompositeOperation='screen';
  for(let lane=0;lane<2;lane++){
   const now=age-1.18*lane,u=clamp(now/flightDuration),col=lane?cool:lavender;
   if(now<=0)continue;
   for(let i=1;i<=36;i++){
    const p0=(i-1)/36,p1=i/36;if(p0>=u)break;
    const q=Math.min(p1,u),old=now-q*flightDuration,fade=flightFade(now,q*flightDuration)*a;
    if(fade<.007)continue;
    const [x0,y0]=flightPath(W,H,p0,lane),[x1,y1]=flightPath(W,H,q,lane);
    const spread=ease(old/trailLife),wisp=Math.sin(p0*23+now*.65+lane*2)*spread*L*.018;
    if(reflection){
     // Broken horizontal streaks rather than a second, sharp sky image.
     for(let j=0;j<3;j++){
      const ripple=Math.sin(flightClock*1.27+i*1.79+j*2.4);
      const z=.675+(H*.39-y1)/H*.76+j*.028;
      const rx=x1+L*(.017+.007*j)*ripple,ry=H*z+wisp*.22;
      const length=L*(.014+.015*j+.018*spread)*(.63+.36*ripple);
      line(g,rx-length,ry,rx+length,ry,col,fade*(.13-.024*j)*(.56+.44*ripple),.85+1.05*j);
     }
    }else{
     line(g,x0,y0+wisp,x1,y1+wisp,col,fade*.16,Math.max(2.4,L*.010*(.42+spread)));
     line(g,x0,y0+wisp,x1,y1+wisp,col,fade*.55,Math.max(.65,L*.0028*(1-spread*.65)));
     if(old>3&&i%2===0){
      const flicker=.72+.28*Math.sin(i*2.7+flightClock*.54);
      dot(g,x1+wisp*.36,y1+wisp*1.9,.55+1.0*spread,col,fade*.48*flicker);
     }
    }
   }
   if(now<flightDuration&&!reflection){
    const [x,y]=flightPath(W,H,u,lane),[xx,yy]=flightPath(W,H,u+.015,lane);
    const fade=ease(u/.045)*ease((1-u)/.045)*a;
    if(fade>.005){
     const size=Math.max(4.3,L*.015);
     g.save();g.translate(x,y);g.rotate(Math.atan2(yy-y,xx-x));
     // Tiny silhouettes are intentionally legible against the moon, with steady lights.
     g.globalCompositeOperation='source-over';
     g.beginPath();g.moveTo(size*.72,0);g.lineTo(size*.02,size*.14);g.lineTo(-size*.57,size*.48);
     g.lineTo(-size*.36,0);g.lineTo(-size*.57,-size*.48);g.lineTo(size*.02,-size*.14);g.closePath();
     g.fillStyle=rgba('#100c28',fade*.84);g.fill();
     line(g,-size*.38,0,size*.70,0,col,fade*.94,Math.max(.9,L*.0016));
     dot(g,size*.62,0,Math.max(.72,L*.0019),'#fff0fe',fade*.92);
     g.restore();
    }
   }
  }
  g.restore();
 }
 function lookoutBirds(g,W,H,pal){
  const c=C[pal%3],L=Math.min(W,H),beat=Math.floor(overlookAge/31),local=overlookAge%31;
  const seed=seeded(runSeed+visit*83+beat*307),offset=seed(),scales=[1,.89,.75,.72,.57];
  const across=(age,reverse,lo,count)=>{
   const u=(local-age)/10.8;if(u<=0||u>=1)return;
   const dir=reverse?-1:1,p=reverse?1-u:u,x=W*(.14+.94*p),y=H*(lo+.060*Math.sin(u*Math.PI)-.023*u);
   const fade=ease(u/.13)*ease((1-u)/.16);
   for(let i=0;i<count;i++){
    const wing=L*(.013+.004*offset)*scales[i],xx=x-dir*(i*.021+Math.floor(i/2)*.016)*W,yy=y+(i*.012+(i%2)*.009)*H;
    const flap=.38+.57*Math.sin(local*(4.6+offset)+i*1.29),ink='#120f22';
    g.beginPath();g.moveTo(xx-wing,yy-wing*flap);
    g.quadraticCurveTo(xx-wing*.52,yy-wing*(.47+flap*.35),xx,yy);
    g.quadraticCurveTo(xx+wing*.52,yy-wing*(.35+flap*.39),xx+wing,yy-wing*flap*.80);
    g.lineWidth=Math.max(.9,wing*.16);g.lineCap='round';g.strokeStyle=rgba(ink,fade*.91);g.stroke();
    line(g,xx-wing*.14,yy-1,xx+wing*.32,yy-1,c[5],.24*fade,.72);
   }
  };
  across(5.4,beat%2===1,.355,5);
  across(20.6,beat%2===0,.42,3);
 }
 const skyRand=seeded(107346),deepStars=Array.from({length:136},()=>[skyRand(),skyRand(),skyRand(),skyRand()]);
 function driftingCosmos(g,w,h,t,pal){
  const c=C[pal%3],L=Math.min(w,h);
  const dark=g.createLinearGradient(0,0,0,h);dark.addColorStop(0,'#030718');dark.addColorStop(.63,'#120e2d');dark.addColorStop(1,'#281936');
  g.fillStyle=dark;g.fillRect(0,0,w,h);
  for(let j=0;j<5;j++){
   const x=w*(.12+j*.205+Math.sin(t*.048+j*1.21)*.093),y=h*(.30+j*.070+Math.sin(t*.066+j)*.106);
   g.save();g.translate(x,y);g.rotate(-.34+j*.065+Math.sin(t*.039+j)*.12);g.scale(1,.29+j*.026);
   glow(g,0,0,Math.max(L*.43,w*.21),j%2?c[3]:c[4],.18+.038*Math.sin(t*.072+j));g.restore();
  }
  for(const [x,y,z,k] of deepStars){
   const xx=fract(x+t*(.0016+.0047*z))*w,yy=h*(y+.031*Math.sin(t*.11+k*8)),tw=.58+.42*Math.sin(t*(.43+k)*.6+k*72);
   const a=(.20+.64*z)*(.57+.4*tw)*ease(xx/(w*.07))*ease((w-xx)/(w*.075));
   dot(g,xx,yy,.32+z*z*1.20,k>.75?c[3]:c[5],a);
   if(z>.963)glow(g,xx,yy,7+z*2,c[4],a*.22);
  }
 }
 function cosmicSky(g,W,H,pal,a){
  if(a<.002)return;
  const scale=Math.min(1,1080/W,506/(H*.60)),w=Math.max(2,Math.round(W*scale)),h=Math.max(2,Math.round(H*.60*scale));
  if(!skyCycle){
   const plate=document.createElement('canvas'),wash=document.createElement('canvas');
   const art=createCosmicWeb({transparentBackdrop:true});art.setAuto(true);
   skyCycle={plate,wash,art,pal:-1};
  }
  const {plate,wash,art}=skyCycle;
  if(plate.width!==w||plate.height!==h||skyCycle.pal!==pal){
   plate.width=wash.width=w;plate.height=wash.height=h;skyCycle.pal=pal;
   art.base(plate.getContext('2d'),w,h,(pal+1)%3);
  }
  if(overlookAge>=7&&!skyFirstWave){skyFirstWave=true;art.startShift();}
  const layer=wash.getContext('2d');
  layer.save();layer.globalAlpha=1;layer.globalCompositeOperation='source-over';
  layer.clearRect(0,0,w,h);driftingCosmos(layer,w,h,overlookAge,pal);layer.drawImage(plate,0,0);
  art.draw(layer,overlookAge);
  const fade=layer.createLinearGradient(0,0,0,h);
  fade.addColorStop(0,'#fff');fade.addColorStop(.63,'#fff');fade.addColorStop(1,'rgba(255,255,255,0)');
  layer.globalCompositeOperation='destination-in';layer.fillStyle=fade;layer.fillRect(0,0,w,h);
  layer.restore();
  g.save();g.globalAlpha=a*.77;g.drawImage(wash,0,0,W,H*.60);
  g.globalAlpha=a;retroMoon(g,W,H,pal);g.restore();
 }
 function outlook(g,W,H,t,pal,a){
  if(a<.002)return;
  const c=C[pal%3],h=H*.51,L=Math.min(W,H);
  cosmicSky(g,W,H,pal,a);
  nightFlight(g,W,H,a);
  g.save();g.globalAlpha=a;
  const far=g.createLinearGradient(0,h-H*.13,0,H);
  far.addColorStop(0,rgba(c[0],0));far.addColorStop(.22,'#181429');far.addColorStop(.48,'#141b33');far.addColorStop(1,'#070c1c');
  g.fillStyle=far;g.fillRect(0,h-H*.13,W,H);
  for(let side=0;side<2;side++){
   g.beginPath();g.moveTo(0,h+H*(.040+side*.034));
   for(let i=0;i<=35;i++){
    const x=i/35,y=h+H*(side*.036+(side?.035:.016)*Math.sin(x*15+side)-(.05+side*.016)*Math.sin(x*3.2));
    g.lineTo(x*W,y);
   }
   g.lineTo(W,h+H*(.080+side*.034));g.lineTo(0,h+H*(.080+side*.034));g.closePath();
   g.fillStyle=side?'#101326':'#231933';g.fill();
  }
  glow(g,W*.69,H*.70,L*.38,c[3],.14);
  for(let i=0;i<wavelets.length;i++){
   const [x,rz,u,v]=wavelets[i],z=rz*rz,y=H*(.565+.35*z)+H*.004*Math.sin(t*.55+i);
   const xx=W*(x+.009*Math.sin(t*.28+i)),wl=W*(.007+.05*v)*(.35+z);
   const light=Math.exp(-((x-.70)**2)/(.004+.034*z));
   line(g,xx-wl,y,xx+wl,y,light>.35?c[5]:c[3],(.10+.24*light)*(.62+.34*Math.sin(t*.58+u*62)),.65+z);
  }
  nightFlight(g,W,H,1,true);
  lookoutBirds(g,W,H,pal);
  const labelSize=Math.max(9,Math.min(13,W*.027));
  g.font=labelSize+'px monospace';g.textAlign='center';g.fillStyle=rgba(c[5],.52);g.fillText('M O O N R I S E   O V E R L O O K',W*.5,H*.839);
  g.restore();
 }
 function journey(g,W,H,drive,t,pal){
  const b=sceneBeats(drive),park=parkAmount(),active=1-park;
  if(active>.002){
   g.save();g.globalAlpha=active;
   moonBridge(g,W,H,drive,pal,b.bridge*active);tunnelScene(g,W,H,drive,pal,{...b,tunnel:b.tunnel*active});
   g.restore();
  }
  outlook(g,W,H,t,pal,park);
  g.save();g.globalAlpha=1-park*.50;hood(g,W,H,drive,pal);g.restore();
  // A warm instrument-panel reflection travels past without changing screen brightness.
  const lamp=(.46+.42*Math.sin(drive*TAU*1.48));
  if(b.tunnel*active>.015)glow(g,W*.55,H*.925,Math.min(W,H)*.194,'#ffab69',b.tunnel*active*lamp*.20);
  passingRain(g,W,H,drive,pal,b.rain*active);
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
 return {base,road,hood,bandGlow,water,skyMotion,backdrop,traffic,journey,nightFlight,flightView,sceneBeats,setPullout,setAutoRide,isPullout:()=>pullout,roll,parkAmount,startDrive,tap,beginTrail,addTrail,trace,clear(){taps=[];paths=[];motes=[]}};
})();