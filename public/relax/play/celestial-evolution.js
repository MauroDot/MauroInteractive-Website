/* Celestial Evolution — original procedural artwork for Midnight Mycelium.
   Inspired by Ian Heinzinger's AVA Universe. No AVA source/assets or recorded audio used.
   Artistic stellar life-cycle paths based on NASA's star-lifecycle descriptions. */
'use strict';
const celestialEvolution=(()=>{
const paths=[
[[0,'Stellar nursery','Cold clouds of gas and dust gather under gravity. A new star begins here.'],[1,'Protostar','A warm core forms within a rotating disk of material.'],[2,'Main sequence','Hydrogen fusion sustains a luminous, gently churning star.'],[3,'Red giant','The outer envelope expands as hydrogen in the core runs low.'],[4,'Planetary nebula','Glowing shells of expelled gas unfurl into space.'],[5,'White dwarf','The remaining compact core slowly cools across immense stretches of time.']],
[[0,'Stellar nursery','Dense pockets of a molecular cloud collapse under gravity.'],[1,'Protostar','Material spirals inward, building a hot, massive young star.'],[6,'Blue massive star','A hot, massive star burns through fuel much faster than our Sun.'],[7,'Red supergiant','The star swells as successive fusion stages change its interior.'],[8,'Core-collapse supernova','A luminous shockfront moves outward, scattering newly forged elements.'],[9,'Supernova remnant','Expanding filaments carry enriched material into the galaxy.'],[10,'Neutron star / pulsar','A compact stellar remnant; some neutron stars sweep beams through space.']],
[[0,'Stellar nursery','Gas and dust gather into dense, star-forming regions.'],[1,'Protostar','Gravity feeds a growing central core.'],[6,'Blue massive star','An intensely luminous star rapidly consumes its fuel.'],[7,'Red supergiant','The star enters a short, turbulent late stage.'],[8,'Core-collapse supernova','For this illustrative path, a massive core collapses and ejects material.'],[9,'Supernova remnant','The shockwave expands and enriches its surroundings.'],[11,'Stellar black hole','A collapsed core remains. Nearby matter may glow in an accretion disk.']],
[[5,'White dwarf in a binary','A compact star orbits a companion that can supply material.'],[12,'Accreting white dwarf','Gas from a companion can accumulate around the white dwarf.'],[8,'Type Ia supernova','A thermonuclear explosion can destroy a white dwarf, unlike core collapse.'],[9,'Expanding remnant','Enriched debris disperses; this path does not leave a neutron star.']]
];
const palettes=[[173,196,255],[255,171,104],[255,225,160],[250,103,76],[111,232,219],[191,220,255],[139,181,255],[255,120,75],[255,196,155],[150,150,255],[137,225,255],[238,177,102],[222,191,255]];
const vert='attribute vec2 p; void main(){gl_Position=vec4(p,0.,1.);}';
const frag=`
precision highp float;
uniform vec2 res;uniform float t,a,b,mixv,progress,oldProgress,seed,palette;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){float v=0.,amp=.5;for(int k=0;k<5;k++){v+=amp*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;amp*=.5;}return v;}
float starfield(vec2 p,float s){vec2 q=p*s;vec2 id=floor(q),f=fract(q)-.5;float rnd=h(id+seed);f-=vec2(h(id+4.8),h(id+9.2))*.55-.275;return pow(max(0.,1.-length(f)*5.),6.)*smoothstep(.70,1.,rnd)*(0.64+.36*sin(t*.7+rnd*30.));}
vec3 bg(vec2 p){float fog=fb(p*2.1+vec2(t*.005,seed));float band=exp(-pow((p.y+.26*p.x+.25*sin(p.x*1.9))*2.5,2.));vec3 col=vec3(.013,.018,.045)+pow(fog,2.4)*band*vec3(.15,.09,.27)+pow(fb(p*4.1+seed+9.),2.8)*band*vec3(.05,.13,.22);col+=starfield(p,23.)*vec3(.75,.85,1.)*.75+starfield(p+2.,42.)*vec3(1.,.84,.66)*.42+starfield(p-2.,79.)*.27;return col;}
vec3 disk(vec2 p,vec3 c,float r0,float tilt,float spread){vec2 q=mat2(.93,.37,-.37,.93)*p;q.y/=tilt;float r=length(q);float ang=atan(q.y,q.x);float bands=.4+.6*fb(vec2(cos(ang),sin(ang))*4.5+vec2(r*17.-t*.15));float d=exp(-pow((r-r0)/spread,2.))*bands;return c*d*(.45+.55*smoothstep(-.5,.2,q.x));}
vec3 sphere(vec2 p,float r,vec3 c,float mode){float d=length(p);if(d>r*1.9){return c*.09*exp(-(d-r)*5./r);}vec2 q=p/r;float rr=dot(q,q);float z=sqrt(max(0.,1.-rr));vec2 surf=q*4.5+vec2(t*.06,0.);float a1=fb(surf+vec2(fb(surf*2.+t*.1),fb(surf*2.-t*.08))*2.5);float a2=fb(surf*7.+vec2(t*.1,-t*.03));float cells=smoothstep(.24,.83,a1*.83+a2*.17);float limb=pow(z,.45);float inside=1.-smoothstep(r*.993,r*1.008,d);vec3 core=c*(.31+1.25*cells)*(.24+.76*limb)+vec3(1.,.88,.68)*pow(cells,5.)*.7;float corona=exp(-abs(d-r)*14./r)*(.42+.58*fb(vec2(cos(atan(p.y,p.x)),sin(atan(p.y,p.x)))*12.+vec2(d*12.-t*.15)));return inside*core+(1.-inside)*c*corona*.6+c*.09*exp(-max(0.,d-r)*5./r);}
vec3 shell(vec2 p,float radius,float detail,vec3 c){float r=length(p);float u=atan(p.y,p.x);float f=fb(vec2(cos(u),sin(u))*3.7+vec2(r*6.-t*.035));float ring=exp(-pow((r-radius-(f-.5)*detail)/(.035+.015*f),2.));float haze=exp(-pow((r-radius)/(.16+detail),2.))*pow(f,2.);return c*(ring*(.23+f*.7)+haze*.6);}
vec3 scene(vec2 p,float id,float progress){float r=length(p);float ang=atan(p.y,p.x);vec3 col=bg(p);col*=mix(vec3(1.),palette<1.5?vec3(.75,1.08,1.28):vec3(1.30,.85,.72),palette<.5?0.:.28);
if(id<.5){float v=fb(p*3.+vec2(seed,t*.025));float w=fb(p*5.5+vec2(v*3.,seed));col+=pow(v,3.)*exp(-r*r*1.4)*vec3(.59,.25,.82)*1.9+pow(w,4.)*exp(-r*r*.9)*vec3(.13,.7,.79)*2.;col+=vec3(.85,.64,.38)*exp(-r*8.)*.43;}
else if(id<1.5){col+=disk(p,vec3(1.,.5,.18),.48,.30,.31);col+=sphere(p,.15,vec3(1.,.55,.21),0.);float jets=exp(-abs(p.x+.27*p.y)*28.)*exp(-r*2.)*(1.-exp(-r*12.));col+=jets*vec3(.38,.6,1.)*.34;}
else if(id<2.5){col+=sphere(p,.43,vec3(1.,.62,.21),0.);}
else if(id<3.5){col+=sphere(p,.60,vec3(.96,.225,.085),0.);}
else if(id<4.5){col+=shell(p,.42,.19,vec3(.17,.93,.8))+shell(p,.67,.19,vec3(.59,.29,1.))*.6+shell(p,.29,.12,vec3(1.,.46,.31))*.5+sphere(p,.068,vec3(.8,.92,1.),0.);}
else if(id<5.5){col+=shell(p,.66,.23,vec3(.28,.47,.77))*.17+sphere(p,.087,vec3(.75,.89,1.),0.);}
else if(id<6.5){col+=sphere(p,.51,vec3(.35,.65,1.),0.);}
else if(id<7.5){col+=sphere(p,.70,vec3(1.,.30,.13),0.);}
else if(id<8.5){float rad=.13+.91*smoothstep(0.,1.,progress);col+=sphere(p,.06+.13*exp(-progress*8.),vec3(1.,.82,.56),0.)*exp(-progress*3.);col+=shell(p,rad,.25,vec3(1.,.56,.29))*.75+shell(p,rad*.8,.19,vec3(.56,.44,1.))*.65;float fil=pow(fb(vec2(cos(ang),sin(ang))*6.+vec2(r*11.-t*.15)),3.)*exp(-pow((r-rad)/.25,2.));col+=fil*vec3(.95,.45,.22);}
else if(id<9.5){col+=shell(p,.65,.34,vec3(.78,.31,.33))*.7+shell(p,.81,.25,vec3(.31,.55,1.))*.7+shell(p,.36,.10,vec3(.3,.83,.89))*.22;}
else if(id<10.5){col+=sphere(p,.059,vec3(.72,.95,1.),0.);float theta=t*.25;vec2 q=mat2(cos(theta),sin(theta),-sin(theta),cos(theta))*p;float beam=exp(-abs(q.y)*23.)*exp(-r*1.9)*(1.-exp(-r*16.));col+=beam*vec3(.31,.74,1.)*.55;col+=shell(p,.50,.07,vec3(.22,.5,.85))*.12;}
else if(id<11.5){col+=disk(p,vec3(1.,.57,.22),.37,.32,.16)*1.25;float lens=exp(-pow((r-.23)/.026,2.));col+=lens*vec3(1.,.62,.25)*.72;col*=smoothstep(.168,.194,r);}
else {vec2 q=p-vec2(.43,.13);col+=sphere(q,.23,vec3(1.,.42,.17),0.);col+=disk(p+vec2(.25,.06),vec3(.8,.65,1.),.22,.34,.13);col+=sphere(p+vec2(.25,.06),.070,vec3(.76,.9,1.),0.);float bridge=exp(-abs(p.y-.3*p.x)*22.)*exp(-pow((p.x-.06)*4.,2.));col+=bridge*vec3(.6,.42,.9)*.35;}
return col;}
void main(){vec2 p=(2.*gl_FragCoord.xy-res)/min(res.x,res.y);p.y-=.08;vec3 c=scene(p,b,progress);if(mixv<.999){c=mix(scene(p,a,oldProgress),c,smoothstep(0.,1.,mixv));}c=1.-exp(-c*1.13);c=pow(max(c,0.),vec3(.95));gl_FragColor=vec4(c,1.);}
`;
const chords=[[48,55,60,64,67],[45,52,57,60,64],[48,55,59,62,67],[43,50,55,59,62],[50,57,62,65,69],[45,52,60,64,67],[47,54,59,62,66],[43,50,55,60,62],[48,55,60,65,67],[45,52,57,64,71],[50,57,61,64,69],[40,47,52,55,59],[45,52,57,64,67]];const hz=m=>440*Math.pow(2,(m-69)/12);
let width=1,height=1,pal=0,route=0,index=0,tour=true,paused=false,elapsed=0,time=0,last=0,prior=0,oldProgress=0,fade=1,seed=3,active=false,stageLength=30,speed=1;
let canvas,gl,program,pending=false,failed=false,loc={},lastFrame=-1,lastCountdown=-1,particles=[],seeds=[],rings=[],trailPoints=[],sound=null,notice=()=>{};
const star=()=>paths[route][index];
function view(){return {route,index,tour,paused,elapsed,speed,nextIn:Math.max(0,Math.ceil((stageLength-elapsed)/speed)),stage:star()[1],description:star()[2],count:paths[route].length,stages:paths[route].map(p=>p[1]),ready:!!program,failed,palette:pal,particles:particles.length,seeds:seeds.length,trailPoints:trailPoints.length,trailSpan:trailPoints.length?Math.hypot(trailPoints.at(-1).x-trailPoints[0].x,trailPoints.at(-1).y-trailPoints[0].y):0,trailOldestAge:trailPoints.length?Math.max(0,last-trailPoints[0].t):0,trailMaxGap:trailPoints.reduce((d,p,j)=>j&&trailPoints[j-1].token===p.token?Math.max(d,Math.hypot(p.x-trailPoints[j-1].x,p.y-trailPoints[j-1].y)):d,0)};}
function announce(){notice(view());if(sound) sound.retune(star()[0]);}
function subscribe(fn){notice=fn}
function enter(t){active=true;last=t;announce();}
function leave(){active=false;clear()}
function setPath(value){prior=star()[0];oldProgress=elapsed/stageLength;let v=String(value);tour=v==='tour';route=tour?0:Math.max(0,Math.min(paths.length-1,Number(v)||0));index=0;elapsed=0;fade=0;seed+=.07;lastFrame=-1;announce()}
function setStage(i){prior=star()[0];oldProgress=elapsed/stageLength;index=Math.max(0,Math.min(paths[route].length-1,Number(i)||0));elapsed=0;fade=0;lastFrame=-1;announce()}
function next(){if(index===paths[route].length-1&&tour){prior=star()[0];oldProgress=elapsed/stageLength;route=(route+1)%paths.length;index=0;elapsed=0;fade=0;seed+=.13;lastFrame=-1;announce()}else setStage((index+1)%paths[route].length)}
function togglePause(){paused=!paused;announce()}function resumeEvolution(){paused=false;announce()}function setSpeed(v){speed=Math.max(.3,Math.min(3,Number(v)||1));notice(view())}
function clear(){particles=[];rings=[];seeds=[];trailPoints=[]}
function rgb(c,a){return 'rgba('+c.join(',')+','+a+')'}
function seedAt(x,y,t,burst){let col=palettes[star()[0]];if(burst){seeds.push({x,y,t,col});rings.push({x,y,t,col});}for(let i=0;i<(burst?22:4);i++){const a=Math.random()*Math.PI*2,v=(burst?55:24)*Math.random(),life=burst?2+Math.random()*3:6+Math.random()*4;particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t,life,col,size:.7+Math.random()*1.7})}particles=particles.slice(-1200);rings=rings.slice(-16);seeds=seeds.slice(-20)}
function tap(x,y,t){seedAt(x,y,t,true)}
function addTrail(token,variant,point,old,t,final=false){
 const spacing=Math.max(6,Math.min(width,height)*.013),col=palettes[star()[0]];
 if(!old){trailPoints.push({x:point.x,y:point.y,t,token,col});seedAt(point.x,point.y,t,false);return point}
 const dx=point.x-old.x,dy=point.y-old.y,d=Math.hypot(dx,dy);
 if(d<spacing&&!final)return old;
 if(d<.1)return old;
 // Fill gaps between even widely spaced touch events, keeping the previous emitted point.
 const count=Math.min(140,Math.max(1,Math.ceil(d/spacing)));
 for(let j=1;j<=count;j++){const x=old.x+dx*j/count,y=old.y+dy*j/count;trailPoints.push({x,y,t,token,col});if(j%3===0||j===count)seedAt(x,y,t,false)}
 if(trailPoints.length>2200)trailPoints=trailPoints.slice(-2200);
 return point;
}
function graphicsFailed(){failed=true;pending=false;program=null;announce()}
function prepare(){if(pending||program||failed)return;pending=true;try{canvas=document.createElement('canvas');gl=canvas.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});if(!gl){graphicsFailed();return;}canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();graphicsFailed()});fit();const sh=(kind,src)=>{const s=gl.createShader(kind);gl.shaderSource(s,src);gl.compileShader(s);return s};const vs=sh(gl.VERTEX_SHADER,vert),fs=sh(gl.FRAGMENT_SHADER,frag),p=gl.createProgram(),parallel=gl.getExtension('KHR_parallel_shader_compile');gl.attachShader(p,vs);gl.attachShader(p,fs);gl.linkProgram(p);const finish=()=>{if(failed)return;if(parallel&&!gl.getProgramParameter(p,parallel.COMPLETION_STATUS_KHR)){setTimeout(finish,60);return}try{if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('Celestial shader did not link');gl.useProgram(p);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const v=gl.getAttribLocation(p,'p');gl.enableVertexAttribArray(v);gl.vertexAttribPointer(v,2,gl.FLOAT,false,0,0);for(const u of ['res','t','a','b','mixv','progress','oldProgress','seed','palette'])loc[u]=gl.getUniformLocation(p,u);program=p;pending=false;lastFrame=-1;announce();}catch{graphicsFailed()}};finish()}catch{graphicsFailed()}}
function fit(){if(!canvas||!gl)return;const d=Math.min(1.15,1100/Math.max(width,height));let w=Math.max(1,Math.round(width*d)),h=Math.max(1,Math.round(height*d));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);lastFrame=-1;}}
function base(ctx,w,h,p){width=w;height=h;pal=p;ctx.fillStyle='#050711';ctx.fillRect(0,0,w,h);if(!canvas&&!pending&&!failed){pending=true;requestAnimationFrame(()=>setTimeout(()=>{pending=false;prepare()},65))}fit();}
function glow(ctx,x,y,r,c,a){const g=ctx.createRadialGradient(x,y,0,x,y,Math.max(1,r));g.addColorStop(0,rgb(c,a));g.addColorStop(1,rgb(c,0));ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}
function fallback(ctx){ctx.fillStyle='#050711';ctx.fillRect(0,0,width,height);const id=star()[0],c=palettes[id],m=Math.min(width,height),x=width*.5,y=height*.46;for(let i=0;i<145;i++){const a=Math.sin(i*12.9898)*43758.5453,b=Math.sin(i*78.233)*43758.5453;ctx.fillStyle='rgba(220,232,255,'+(.20+(i%6)*.10)+')';ctx.fillRect((a-Math.floor(a))*width,(b-Math.floor(b))*height,1+(i%9===0),1+(i%9===0));}glow(ctx,x,y,m*.48,c,.28);let radius=m*([.18,.075,.215,.30,.20,.039,.255,.35,.04,.12,.028,.09,.06][id]);if([0,1,4,8,9,11,12].includes(id)){ctx.save();ctx.translate(x,y);ctx.rotate(-.27);ctx.strokeStyle=rgb(c,.43);ctx.lineWidth=m*.013;for(let k=0;k<5;k++){ctx.beginPath();ctx.ellipse(0,0,radius+m*(.10+k*.03),Math.max(2,(radius+m*(.10+k*.03))*(id===1||id===11||id===12?.33:.85)),0,0,Math.PI*2);ctx.stroke()}ctx.restore()}if(id!==0&&id!==9){glow(ctx,x,y,radius*1.55,c,.65);const grad=ctx.createRadialGradient(x-radius*.22,y-radius*.28,radius*.07,x,y,radius);grad.addColorStop(0,'#fff1d6');grad.addColorStop(.55,rgb(c,1));grad.addColorStop(1,'#351832');ctx.fillStyle=id===11?'#030306':grad;ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill()}}
function draw(ctx,t,freeze=false){const dt=Math.max(0,Math.min(.10,t-last));last=t;time+=dt;if(!paused){elapsed+=dt*speed;if(elapsed>=stageLength)next()}fade=freeze?1:Math.min(1,fade+dt*.48);if(freeze)lastFrame=-1;const nextIn=Math.max(0,Math.ceil((stageLength-elapsed)/speed));if(nextIn!==lastCountdown){lastCountdown=nextIn;notice(view())}
 if(program&&gl){try{if(lastFrame<0||time-lastFrame>=.034){fit();gl.uniform2f(loc.res,canvas.width,canvas.height);gl.uniform1f(loc.t,time);gl.uniform1f(loc.a,prior);gl.uniform1f(loc.b,star()[0]);gl.uniform1f(loc.mixv,fade);gl.uniform1f(loc.progress,Math.min(1,elapsed/stageLength));gl.uniform1f(loc.oldProgress,oldProgress);gl.uniform1f(loc.seed,seed);gl.uniform1f(loc.palette,pal);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);lastFrame=time;}ctx.drawImage(canvas,0,0,width,height)}catch{graphicsFailed();fallback(ctx)}}else fallback(ctx);
 ctx.save();ctx.globalCompositeOperation='lighter';
 trailPoints=trailPoints.filter(p=>t-p.t<14);
 ctx.lineCap='round';ctx.lineJoin='round';
 for(let j=1;j<trailPoints.length;j++){const a=trailPoints[j-1],b=trailPoints[j];if(a.token!==b.token)continue;
  const age=Math.max(0,t-a.t),f=1-Math.max(0,age-3)/11,opacity=.56*f*f;
  ctx.strokeStyle=rgb(b.col,opacity*.23);ctx.lineWidth=5.2;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
  ctx.strokeStyle=rgb(b.col,opacity);ctx.lineWidth=1.35;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
 }
 particles=particles.filter(p=>t-p.t<p.life);for(const p of particles){const age=Math.max(0,t-p.t),a=(1-age/p.life)*.66;ctx.fillStyle=rgb(p.col,a);ctx.beginPath();ctx.arc(p.x+p.vx*age*.70,p.y+p.vy*age*.70,p.size,0,Math.PI*2);ctx.fill()}rings=rings.filter(r=>t-r.t<2.6);for(const r of rings){let a=t-r.t;ctx.strokeStyle=rgb(r.col,(1-a/2.6)*.24);ctx.lineWidth=1;ctx.beginPath();ctx.arc(r.x,r.y,5+a*32,0,Math.PI*2);ctx.stroke()}seeds=seeds.filter(s=>t-s.t<7);for(const s of seeds){let age=t-s.t,alpha=Math.max(0,Math.min(1,age/1.6,(7-age)/2.5)),r=10+Math.max(0,3-age)*6;glow(ctx,s.x,s.y,r,s.col,alpha*.8);glow(ctx,s.x,s.y,Math.max(1,r*.20),[255,255,255],alpha*.85)}ctx.restore();
}
function createSound(ac,bus){
 let disposed=false,voices=[],nodes=[],notes=chords[active?star()[0]:0],counter=0;
 const keep=n=>(nodes.push(n),n),filter=keep(ac.createBiquadFilter());filter.type='lowpass';filter.frequency.value=1300;filter.Q.value=.17;
 const dry=keep(ac.createGain()),wet=keep(ac.createGain()),reverb=keep(ac.createConvolver());dry.gain.value=.72;wet.gain.value=.34;filter.connect(dry).connect(bus);filter.connect(wet).connect(reverb).connect(bus);
 const length=Math.round(ac.sampleRate*3.2),imp=ac.createBuffer(2,length,ac.sampleRate);for(let j=0;j<2;j++){let d=imp.getChannelData(j),last=0;for(let i=0;i<length;i++){last=.72*last+.28*(Math.random()*2-1);d[i]=last*Math.pow(1-i/length,3)*.58}}reverb.buffer=imp;
 const base=[.31,.22,.16,.10,.07];
 for(let i=0;i<5;i++){const gain=keep(ac.createGain());gain.gain.value=.0001;gain.connect(filter);const oscs=[];for(let j=0;j<3;j++){const o=keep(ac.createOscillator()),p=keep(ac.createGain());o.type='sine';o.frequency.value=hz(notes[i])*(j+1);o.detune.value=[-2,2,0][j];p.gain.value=[1,.11,.035][j];o.connect(p).connect(gain);o.start();oscs.push(o)}voices.push({gain,oscs})}
 const noisebuf=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),data=noisebuf.getChannelData(0);let v=0;for(let i=0;i<data.length;i++){v=(v+.025*(Math.random()*2-1))/1.025;data[i]=v*2.5}const noise=keep(ac.createBufferSource()),nf=keep(ac.createBiquadFilter()),ng=keep(ac.createGain());noise.buffer=noisebuf;noise.loop=true;nf.type='bandpass';nf.frequency.value=250;nf.Q.value=.6;ng.gain.value=.045;noise.connect(nf).connect(ng).connect(filter);noise.start();
 function retune(id){if(disposed)return;notes=chords[Math.max(0,Math.min(chords.length-1,id))];let now=ac.currentTime;voices.forEach((v,i)=>{v.oscs.forEach((o,j)=>o.frequency.setTargetAtTime(hz(notes[i])*(j+1),now,2.7));v.gain.gain.setTargetAtTime(base[i],now,2.1)});filter.frequency.setTargetAtTime(1150+id*43,now,4)}
 let lastChime=-Infinity;const tails=new Set();
 function chime(){if(disposed||ac.currentTime-lastChime<.7)return;const now=ac.currentTime;lastChime=now;const f=hz(notes[2+Math.floor(Math.random()*3)]+12),gain=ac.createGain();gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.065,now+.45);gain.gain.exponentialRampToValueAtTime(.0001,now+4.8);gain.connect(filter);const pair=[];for(let j=0;j<2;j++){const o=ac.createOscillator(),p=ac.createGain();o.frequency.value=f*(j+1);p.gain.value=j?.09:1;o.connect(p).connect(gain);o.start(now);o.stop(now+5);pair.push(o,p)}const entry={gain,pair};tails.add(entry);pair[0].onended=()=>{if(!tails.delete(entry))return;for(const n of pair)n.disconnect();gain.disconnect()}}
 retune(active?star()[0]:0);
 const timer=setInterval(()=>{if(disposed)return;const now=ac.currentTime;voices.forEach((v,i)=>v.gain.gain.setTargetAtTime(base[i]*(.72+Math.random()*.48),now,3.5));counter++;if(!active&&counter%6===0)retune((Math.floor(counter/6)+1)%chords.length);if(counter%2===0&&Math.random()>.38)chime()},4800);
 const obj={retune,chime,stop(){if(disposed)return;disposed=true;clearInterval(timer);for(const {gain,pair} of tails){for(const n of pair){try{n.stop?.()}catch{}n.disconnect()}gain.disconnect()}tails.clear();for(const n of nodes){try{n.stop?.()}catch{}try{n.disconnect()}catch{}}if(sound===obj)sound=null}};sound=obj;return obj;
}
function chime(){sound?.chime()}
function liveTrail(ac,destination){
 const mix=ac.createGain();mix.gain.value=1;mix.connect(destination);
 const tails=new Set(),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 let running=false,finished=false,last=null,lastStrike=-Infinity,travel=0,target=0,brightness=.7,strikes=0;
 function clean(){if(finished||running||tails.size)return;finished=true;src.onended?.()}
 function strike(point,w,h){
  if(!running||tails.size>=19)return;
  const now=ac.currentTime,nx=clamp(point.x/w,0,1),ny=clamp(point.y/h,0,1);
  const notes=chords[star()[0]],choice=Math.min(4,Math.floor(nx*5));
  // The same chord family as the tap chime, voiced like small glass/metal wind bells.
  const midi=notes[choice]+(notes[choice]<55?24:12);
  target=hz(midi);brightness=.35+.65*(1-ny);strikes++;
  const gain=ac.createGain(),panner=typeof ac.createStereoPanner==='function'?ac.createStereoPanner():null;
  if(panner){panner.pan.value=(nx-.5)*.8;gain.connect(panner).connect(mix)}else gain.connect(mix);
  const peak=.65+Math.random()*.08,attack=.035+Math.random()*.025,decay=5.4+Math.random()*.6;
  gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(peak,now+attack);gain.gain.exponentialRampToValueAtTime(peak*.47,now+.85);gain.gain.exponentialRampToValueAtTime(peak*.13,now+2.75);gain.gain.exponentialRampToValueAtTime(.0001,now+decay);
  const partials=[[1,.81,0],[2,.18*brightness,2.8],[2.74,.08*brightness,1.65],[4.08,.035*brightness,.65]];
  const pairs=partials.map(([ratio,weight,duration])=>{
   const o=ac.createOscillator(),p=ac.createGain();o.type='sine';o.frequency.value=target*ratio;
   p.gain.setValueAtTime(weight,now);if(duration)p.gain.exponentialRampToValueAtTime(.0001,now+duration);
   o.connect(p).connect(gain);o.start(now);o.stop(now+decay+.08);return [o,p];
  });
  const entry={gain,panner,pairs};tails.add(entry);
  pairs[0][0].onended=()=>{if(!tails.delete(entry))return;for(const pair of pairs)for(const n of pair)n.disconnect();gain.disconnect();panner?.disconnect();clean()};
 }
 function move(point,w,h){
  if(finished||!point||!(w>0&&h>0))return;
  const now=ac.currentTime;
  if(last)travel+=Math.hypot(point.x-last.x,point.y-last.y)/Math.max(1,Math.min(w,h));
  last={x:point.x,y:point.y,w,h};
  if(!running)return;
  // Travel, not holding still, makes individual strikes; no oscillator glissando or drone.
  if(now-lastStrike>=.30&&travel>=.035){travel=0;lastStrike=now;strike(point,w,h)}
 }
 const src={
  onended:null,
  move,
  start(){if(running||finished)return;running=true;if(last){lastStrike=ac.currentTime;strike(last,last.w,last.h)}},
  stop(when=ac.currentTime){if(finished)return;running=false;for(const {pairs} of tails)for(const [o] of pairs){if(when<=ac.currentTime+.05)try{o.stop(when)}catch{}}clean()},
  disconnect(){try{mix.disconnect()}catch{}},
  view(){return {kind:'live-wind-chimes',target,brightness,strikes,activeBells:tails.size,running:running&&!finished}}
 };
 return src;
}
return {base,draw,tap,addTrail,enter,leave,setPath,setStage,next,togglePause,resumeEvolution,setSpeed,subscribe,view,clear,createSound,chime,liveTrail};
})();