'use strict';
const $=s=>document.querySelector(s), canvas=$('#world'),ctx=canvas.getContext('2d');
const stages=[
 {label:'A HOLIDAY POSTCARD · 2026',title:'The Lights That<br>Lead Me Home',ded:'For Mom, Carole &amp; Becky',text:'Some lights shine no matter how far apart we are. Follow the three lanterns through the winter woods, and carry a little love into the new year.'},
 {label:'THE FIRST LIGHT · TINA',title:'For my mom',ded:'Tina, with all my love',text:'Mom, I love you more than words can say. Thank you for being my mom and for all the love you have given me. I hope this little winter world brings a smile to your face and a little peace to your heart. Happy holidays, Mom.'},
 {label:'THE SECOND LIGHT · CAROLE',title:'For my sister Carole',ded:'A light just for you',text:'Carole, I want you to know how much I love and appreciate you. Even when we are far apart, family is always close to my heart. I hope your holidays are filled with joy, laughter and little moments of wonder.'},
 {label:'THE THIRD LIGHT · BECKY',title:'For my sister Becky',ded:'A light just for you',text:'Becky, I love you and I am grateful to have you as my sister. May this season bring you warmth, beautiful memories and time to simply enjoy life. I am wishing you happiness, today and throughout the new year.'},
 {label:'A NEW DAWN · 2027',title:'Happy holidays &amp;<br>a beautiful new year',ded:'To my entire family',text:'Mom, Carole and Becky, no matter how far apart we may be, you are always close to my heart. I love you all, and I am grateful to have you in my life. To our entire family, may the holidays bring warmth, peace and happiness, and may the new year bring beautiful things into all our lives.\n\nWith all my love, Tom.'}
];
let W=1,H=1,D=1,stage=0,visited=new Set(),auto=false,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,sound=false,autotimer=null,dawn=0,clock=0,last=performance.now(),snow=[],motes=[],landmarks=[],nightBg,dayBg,wide=true;
const clamp=(a,b,c)=>Math.max(b,Math.min(c,a)), mix=(a,b,t)=>a+(b-a)*t;
function random(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
function color(a,b,t){return 'rgb('+a.map((x,i)=>Math.round(mix(x,b[i],t))).join(',')+')'}
function path(c,points,fill){c.beginPath();points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fillStyle=fill;c.fill()}
function glow(c,x,y,r,rgba,alpha=1){c.save();c.globalAlpha=alpha;let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba);g.addColorStop(1,'rgba(255,191,95,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()}
function pine(c,x,y,h,depth,day,r){
 const w=h*(0.18+r()*.1), needle=color([11,31,44],[57,78,86],day), lit=color([63,91,112],[174,184,182],day), shade=color([25,49,64],[99,118,121],day);
 c.save();c.translate(x,y);c.globalAlpha=depth;
 c.fillStyle=color([29,40,48],[88,75,70],day);c.fillRect(-h*.009,-h*.9,h*.018,h*.92);
 const tiers=10+Math.floor(r()*7);
 for(let i=0;i<tiers;i++){
  let a=i/(tiers-1), top=-h+a*h*.80,bottom=top+h*(.21+a*.035),half=w*(.1+a*.95), skew=(r()-.5)*half*.2;
  path(c,[[skew,top],[-half*.7,bottom-h*.035],[-half,bottom],[0,bottom-h*.04],[half,bottom],[half*.72,bottom-h*.065]],needle);
  for(let j=0;j<5;j++){let f=(j+1)/6,xx=half*f,yy=mix(top,bottom,.67+f*.29);
   c.strokeStyle=shade;c.lineWidth=Math.max(.4,h*.004);c.beginPath();c.moveTo(-xx,yy);c.lineTo(-xx*.45,yy-h*.036);c.moveTo(xx,yy);c.lineTo(xx*.45,yy-h*.036);c.stroke();
  }
  c.strokeStyle=lit;c.lineWidth=Math.max(1,h*.012*(.6+r()*.8));c.lineCap='round';c.beginPath();c.moveTo(-half*.88,bottom-h*.032);c.quadraticCurveTo(-half*.53,bottom-h*.056,-half*.22,top+h*.063);c.moveTo(half*.82,bottom-h*.038);c.quadraticCurveTo(half*.42,bottom-h*.08,half*.14,top+h*.055);c.stroke();
 }
 c.restore();
}
function cottage(c,x,y,s,day){
 c.save();c.translate(x,y);c.scale(s,s);
 glow(c,-16,12,105,'rgba(250,179,73,.37)',1-day*.55);
 const front=color([77,46,38],[132,93,72],day),side=color([38,41,45],[116,112,111],day),snow=color([177,200,218],[243,225,204],day);
 path(c,[[-64,0],[26,0],[26,63],[-64,63]],front);
 path(c,[[26,0],[65,-14],[65,43],[26,63]],side);
 path(c,[[-74,0],[-20,-52],[36,0]],color([54,64,73],[130,111,106],day));
 path(c,[[-20,-52],[21,-65],[76,-15],[36,0]],color([43,60,76],[155,137,130],day));
 path(c,[[-78,-2],[-20,-57],[39,-3],[34,5],[-19,-47],[-68,7]],snow);
 path(c,[[-20,-57],[22,-70],[79,-18],[68,-10],[20,-60],[36,0]],snow);
 c.fillStyle=color([47,44,49],[112,85,72],day);c.fillRect(25,-72,12,33);
 c.fillStyle=snow;c.fillRect(22,-75,18,5);
 c.strokeStyle='#2e2e376f';c.lineWidth=1;for(let i=7;i<62;i+=6){c.beginPath();c.moveTo(-63,i);c.lineTo(25,i);c.stroke()}
 for(const xx of [-48,-5]){glow(c,xx+9,24,28,'rgba(255,196,91,.44)');c.fillStyle='#3c2d29';c.fillRect(xx-2,9,21,25);c.fillStyle='#ffd890';c.fillRect(xx,11,17,21);c.strokeStyle='#9c582c';c.lineWidth=2;c.beginPath();c.moveTo(xx+8.5,11);c.lineTo(xx+8.5,32);c.moveTo(xx,21.5);c.lineTo(xx+17,21.5);c.stroke();c.fillStyle=snow;c.fillRect(xx-3,33,23,3)}
 c.fillStyle='#292c35';c.fillRect(-26,38,16,25);c.fillStyle='#ad8050';c.fillRect(-15,49,2,2);
 path(c,[[40,11],[56,5],[56,26],[40,32]],'#ffce82');c.strokeStyle='#845a39';c.lineWidth=2;c.beginPath();c.moveTo(48,9);c.lineTo(48,29);c.stroke();
 glow(c,-22,61,35,'rgba(250,197,92,.4)');
 c.restore();
}
function geometry(){wide=W>650;const x=wide?W*.72:W*.63,y=wide?H*.48:H*.285,scale=Math.min(wide?W/1050:W/520,H/650)*1.24;return {x,y,scale,horizon:wide?H*.49:H*.34}}
function background(isDay){
 let c=document.createElement('canvas');c.width=Math.round(W*D);c.height=Math.round(H*D);let g=c.getContext('2d');g.scale(D,D);
 let r=random(403);const {x:cx,y:cy,scale:s,horizon:hy}=geometry(),day=isDay?1:0;
 const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,day?'#294b75':'#071529');sky.addColorStop(.33,day?'#c98b97':'#213e5a');sky.addColorStop(.58,day?'#f4ddbc':'#65788e');sky.addColorStop(1,day?'#99a9b9':'#354b63');g.fillStyle=sky;g.fillRect(0,0,W,H);
 if(!isDay){
  for(let i=0;i<180;i++){let x=r()*W,y=r()*hy*.9,rad=.4+r()*1.05;g.beginPath();g.fillStyle='rgba(221,235,255,'+(.16+r()*.65)+')';g.arc(x,y,rad,0,Math.PI*2);g.fill()}
  const mx=W*(wide?.82:.82),my=H*.12,mr=clamp(W*.027,16,40);
  glow(g,mx,my,mr*5,'rgba(193,221,255,.12)');g.fillStyle='#e7edee';g.beginPath();g.arc(mx,my,mr,0,Math.PI*2);g.fill();g.fillStyle='#c8d9df88';g.beginPath();g.arc(mx-mr*.26,my+mr*.18,mr*.34,0,Math.PI*2);g.fill();
  for(let i=0;i<5;i++){g.strokeStyle='rgba(101,190,167,'+(0.024+i*.009)+')';g.lineWidth=11+i*9;g.beginPath();g.moveTo(W*.20,H*(.12+i*.009));g.bezierCurveTo(W*.42,H*.02,W*.75,H*.28,W*.96,H*.13);g.stroke()}
 }else{let sx=W*.66,sy=hy*.61;glow(g,sx,sy,W*.29,'rgba(255,217,147,.62)');g.fillStyle='#fff1b7';g.beginPath();g.arc(sx,sy,clamp(W*.032,19,46),0,Math.PI*2);g.fill()}
 // Layered snowy ridges and distant pines.
 for(let layer=0;layer<3;layer++){let pts=[[0,H],[0,hy*(.55+.14*layer)]];for(let i=0;i<14;i++){let x=i*W/13,y=hy*(.57+layer*.15)+(.25*r()-.16)*hy;pts.push([x,y])}pts.push([W,H]);path(g,pts,day?['#8796a8','#718895','#577483'][layer]:['#344d69','#29435b','#213a4d'][layer])}
 for(let layer=0;layer<3;layer++){let n=layer===0?65:layer===1?44:24;for(let i=0;i<n;i++){let x=i*W/(n-1)+(r()-.5)*W/n, h=(.045+layer*.041+r()*.036)*H;pine(g,x,hy+(layer*.039+r()*.022)*H,h,.33+layer*.2,day,r)}}
 // Snowy meadow, undulating banks, and distant cottage.
 const ground=g.createLinearGradient(0,hy,0,H);ground.addColorStop(0,day?'#d6d8dc':'#9eb5cd');ground.addColorStop(.55,day?'#c4cbd3':'#6b86a3');ground.addColorStop(1,day?'#b0c3d0':'#38546e');g.fillStyle=ground;g.beginPath();g.moveTo(0,hy+H*.01);g.bezierCurveTo(W*.26,hy-H*.035,W*.52,hy+H*.05,W,hy-H*.01);g.lineTo(W,H);g.lineTo(0,H);g.closePath();g.fill();
 const bottomX=wide?W*.53:W*.48;
 g.beginPath();g.moveTo(cx-15*s,cy+55*s);g.bezierCurveTo(cx-50*s,hy+H*.15,bottomX+W*.14,H*.77,bottomX-W*.18,H);g.lineTo(bottomX+W*.26,H);g.bezierCurveTo(bottomX+W*.31,H*.77,cx+80*s,hy+H*.15,cx+33*s,cy+55*s);g.closePath();let pg=g.createLinearGradient(0,cy,0,H);pg.addColorStop(0,day?'#d5cec8':'#aeb3ba');pg.addColorStop(1,day?'#e8d8c4':'#8a9eac');g.fillStyle=pg;g.fill();
 for(let j=0;j<20;j++){let xx=r()*W,yy=hy+r()*(H-hy);g.strokeStyle=day?'#fff4dc38':'#dcebf52f';g.lineWidth=1+r()*1.2;g.beginPath();g.moveTo(xx,yy);g.quadraticCurveTo(xx+10,yy-6,xx+20+r()*65,yy+2);g.stroke()}
 cottage(g,cx,cy,s,day);
 // Tall foreground spruce frame; leave the warm clearing unobstructed.
 for(let side=0;side<2;side++){for(let i=0;i<12;i++){let x=(side?W*(.82+r()*.24):W*(-.06+r()*.28));let y=hy+H*(.13+r()*.55),h=H*(.22+r()*.45);pine(g,x,y,h,.73+r()*.23,day,r)}}
 for(let i=0;i<100;i++){let xx=r()*W, yy=hy+r()*(H-hy);g.fillStyle=day?'#fffaed50':'#d5e4ed48';g.fillRect(xx,yy,.6+r()*2,.5+r()*.7)}
 return c;
}
function resize(){
 const b=canvas.getBoundingClientRect();W=Math.max(1,b.width);H=Math.max(1,b.height);D=Math.min(devicePixelRatio||1,1.6);canvas.width=Math.round(W*D);canvas.height=Math.round(H*D);
 nightBg=background(false);dayBg=background(true);
 const geom=geometry();landmarks=wide?[[W*.60,H*.76],[W*.72,H*.67],[W*.84,H*.77]]:[[W*.28,H*.265],[W*.51,H*.33],[W*.78,H*.39]];
 let r=random(19);snow=Array.from({length:Math.min(270,Math.ceil(W*H/3900))},()=>({x:r()*W,y:r()*H,r:.55+r()*2.2,v:9+r()*31,s:r()*Math.PI*2,a:.2+r()*.6}));
}
function lantern(x,y,i,t){
 const s=clamp(W/1100,.55,1.2),active=stage===i+1,visitedNow=visited.has(i+1),gl=.80+Math.sin(t*.002+i*2)*.11;
 ctx.save();ctx.translate(x,y);ctx.scale(s,s);glow(ctx,0,0,65,'rgba(255,195,86,.44)',(active?1:visitedNow?.9:.65)*gl);
 ctx.fillStyle='#282c32';ctx.fillRect(-3,-4,6,61);ctx.fillStyle='#bdd3e3';ctx.beginPath();ctx.ellipse(0,59,19,4,0,0,Math.PI*2);ctx.fill();
 path(ctx,[[-16,-31],[0,-45],[16,-31]],'#232a31');ctx.fillStyle='#694d33';ctx.fillRect(-13,-30,26,31);
 ctx.fillStyle=active?'#ffefb2':'#f6bd63';ctx.fillRect(-10,-27,20,26);ctx.fillStyle='#fff2a8';ctx.beginPath();ctx.ellipse(0,-11,4,9,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#493e35';ctx.lineWidth=2;ctx.strokeRect(-13,-30,26,31);ctx.beginPath();ctx.moveTo(0,-30);ctx.lineTo(0,2);ctx.stroke();ctx.fillStyle='#d7e0e6';ctx.fillRect(-17,-32,34,3);ctx.fillRect(-14,1,28,4);
 glow(ctx,0,-12,27,'rgba(255,230,153,.42)',gl);ctx.restore();
}
function sparks(x,y,n=14){if(paused)return;for(let i=0;i<n;i++){let a=Math.random()*Math.PI*2,v=7+Math.random()*42;motes.push({x,y,vx:Math.cos(a)*v,vy:-14-Math.random()*34+Math.sin(a)*v*.3,r:1+Math.random()*2.4,life:1.5+Math.random()*3,max:0});motes[motes.length-1].max=motes[motes.length-1].life}if(motes.length>300)motes.splice(0,motes.length-300)}
function frame(now){const dt=Math.min(.045,(now-last)/1000);last=now;if(!paused){clock+=dt*1000;dawn=mix(dawn,stage===4?1:0,Math.min(1,dt*.45));}else dawn=stage===4?1:0;
 ctx.setTransform(D,0,0,D,0,0);ctx.globalAlpha=1;ctx.drawImage(nightBg,0,0,W,H);if(dawn>.001){ctx.globalAlpha=dawn;ctx.drawImage(dayBg,0,0,W,H);ctx.globalAlpha=1}
 // Chimney smoke drifting through the winter air.
 const q=geometry();for(let i=0;i<8;i++){let z=(clock*.00008+i/8)%1,xx=q.x+32*q.scale-z*60*q.scale,yy=q.y-78*q.scale-z*90*q.scale;ctx.fillStyle='rgba(189,204,218,'+(.08*(1-z))+')';ctx.beginPath();ctx.arc(xx,yy,3+z*14,0,Math.PI*2);ctx.fill()}
 landmarks.forEach((p,i)=>lantern(p[0],p[1],i,clock));
 for(const b of snow){if(!paused){b.y+=b.v*dt;b.x+=(Math.sin(clock*.0005+b.s)*12+3)*dt;if(b.y>H+5){b.y=-5;b.x=Math.random()*W}if(b.x>W+5)b.x=-5;if(b.x<-5)b.x=W+5}ctx.fillStyle='rgba(255,248,240,'+(b.a*(1-dawn*.34))+')';ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,Math.PI*2);ctx.fill()}
 if(!paused){for(const p of motes){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.994;p.life-=dt}motes=motes.filter(p=>p.life>0)}for(let p of motes){let a=clamp(p.life/p.max,0,1);glow(ctx,p.x,p.y,12+p.r*2,'rgba(255,195,70,.53)',a);ctx.fillStyle='rgba(255,236,164,'+a+')';ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill()}
 requestAnimationFrame(frame);
}
const wind=$('#wind'),piano=$('#piano'),birds=$('#birds'),chime=$('#chime'),narrator=$('#narrator');
let voicePlaying=false,listenAll=false,voiceSerial=0,voiceAdvance=null;
function updateVoiceMix(){wind.volume=voicePlaying?.055:.20;piano.volume=voicePlaying?.075:.34;birds.volume=voicePlaying?.03:.12;chime.volume=voicePlaying?.06:.24}
function voiceUI(){const b=$('#listen');b.textContent=voicePlaying?'■ Stop message':'▶ Hear Tom’s message';b.setAttribute('aria-pressed',String(voicePlaying));$('#listenAll').textContent=listenAll?'Stop listening journey':'Listen to all';$('#listenAll').setAttribute('aria-pressed',String(listenAll))}
function stopVoice(cancelAll=true){voiceSerial++;clearTimeout(voiceAdvance);narrator.pause();if(cancelAll)listenAll=false;voicePlaying=false;updateVoiceMix();voiceUI()}
function playVoice(all=false){stopVoice(false);if(all)listenAll=true;let mySerial=++voiceSerial;const chapter=stage;narrator.src='audio/narration/'+chapter+'.mp3';narrator.currentTime=0;voicePlaying=true;updateVoiceMix();voiceUI();clearTimeout(autotimer);
 narrator.play().catch(()=>{if(mySerial===voiceSerial){stopVoice();$('#live').textContent='Tap Hear Tom’s message to try again.'}});
}
narrator.addEventListener('ended',()=>{voicePlaying=false;updateVoiceMix();voiceUI();if(listenAll){if(stage===4){listenAll=false;voiceUI()}else{const token=voiceSerial;voiceAdvance=setTimeout(()=>{if(token===voiceSerial&&listenAll){go(stage+1,false,true);playVoice(true)}},1500)}}else if(auto)schedule()});
narrator.addEventListener('error',()=>{if(voicePlaying){stopVoice();$('#live').textContent='Could not play the greeting. The written message remains available.'}});
$('#listen').onclick=()=>{if(voicePlaying){stopVoice();if(auto)schedule()}else{listenAll=false;playVoice()}};
$('#listenAll').onclick=()=>{if(listenAll){stopVoice();return}setAuto(false);stopVoice();go(0,false);playVoice(true)};
voiceUI();

function setSound(on){
 sound=on;$('#sound').setAttribute('aria-pressed',String(on));$('#sound span').textContent=on?'Sound on':'Sound off';
 updateVoiceMix();
 if(on){Promise.allSettled([wind.play(),piano.play()]).then(results=>{if(results.every(x=>x.status==='rejected')){setSound(false);$('#live').textContent='Sound could not start. Tap Sound off to try again.'}});if(stage===4)birds.play().catch(()=>{})}
 else [wind,piano,birds,chime].forEach(a=>a.pause());
}
function setAuto(on){if(on&&listenAll)stopVoice();auto=on;clearTimeout(autotimer);for(let id of ['#auto','#auto2']){$(id).setAttribute('aria-pressed',String(on));$(id).textContent=on?'Pause journey':'Auto journey'}if(on){if(stage===4)go(0,false);if(stage===0)go(1,false);schedule()}}
function schedule(){clearTimeout(autotimer);if(voicePlaying)return;if(auto&&stage<4)autotimer=setTimeout(()=>{go(stage+1,false);schedule()},stage===0?9000:17000);else if(stage===4&&auto)setAuto(false)}
function go(n,manual=true,keepVoiceJourney=false){
 stopVoice(!keepVoiceJourney);stage=clamp(n,0,4);if(stage>0&&stage<4)visited.add(stage);const q=stages[stage];
 $('#story').dataset.stage=String(stage);$('#chapter').textContent=q.label;$('#title').innerHTML=q.title;$('#dedication').innerHTML=q.ded;$('#message').textContent=q.text;
 $('.story-actions').hidden=stage!==0;$('#stepActions').hidden=stage===0;$('#next').textContent=stage===4?'Start over':stage===3?'New Year sunrise':'Next light';
 document.querySelectorAll('[data-stage].lantern').forEach(b=>{let s=+b.dataset.stage;b.classList.toggle('active',s===stage);b.classList.toggle('visited',visited.has(s));b.setAttribute('aria-pressed',String(s===stage))});
 if(stage>0&&stage<4){let p=landmarks[stage-1];if(p)sparks(p[0],p[1]-20,32);if(sound&&!keepVoiceJourney){chime.currentTime=0;chime.play().catch(()=>{})}}
 if(sound){if(stage===4)birds.play().catch(()=>{});else birds.pause()}
 if(manual&&auto)schedule();if(stage===4&&auto)setAuto(false);voiceUI();
}
$('#begin').onclick=()=>go(1);$('#back').onclick=()=>go(stage-1);$('#next').onclick=()=>{if(stage===4){setAuto(false);visited.clear();go(0)}else go(stage+1)};
$('#auto').onclick=$('#auto2').onclick=()=>setAuto(!auto);$('#restart').onclick=()=>{setAuto(false);visited.clear();go(0);motes=[]};
document.querySelectorAll('.lantern').forEach(b=>b.onclick=()=>go(+b.dataset.stage));
$('#sound').onclick=()=>setSound(!sound);
function setMotion(p){paused=p;$('#motion').setAttribute('aria-pressed',String(p));$('#motion span').textContent=p?'Resume motion':'Pause motion';if(p&&auto)setAuto(false)}
$('#motion').onclick=()=>setMotion(!paused);setMotion(paused);
$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}};
$('#about').onclick=()=>$('#creditDialog').showModal();$('#closeCredits').onclick=()=>$('#creditDialog').close();
let lastSpark=0,dragging=false;canvas.addEventListener('pointerdown',e=>{dragging=true;let b=canvas.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top,hit=landmarks.findIndex(p=>Math.hypot(x-p[0],y-(p[1]-12))<35);if(hit>=0)go(hit+1);else sparks(x,y,19)});canvas.addEventListener('pointermove',e=>{if(dragging&&performance.now()-lastSpark>42){let b=canvas.getBoundingClientRect();sparks(e.clientX-b.left,e.clientY-b.top,4);lastSpark=performance.now()}});document.addEventListener('pointerup',()=>dragging=false);document.addEventListener('pointercancel',()=>dragging=false);
window.addEventListener('resize',resize);new ResizeObserver(resize).observe(canvas);resize();go(0,false);requestAnimationFrame(frame);
