import * as T from './vendor/three.module.js';
const $=id=>document.getElementById(id),TAU=Math.PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function seeded(s){return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
const temp=new T.Object3D(), Y=new T.Vector3(0,1,0);
const lerp=(a,b,t)=>a+(b-a)*t;
export function createWalk(){
 const canvas=$('walkCanvas'),renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.4));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.NoToneMapping;
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(67,1,.06,300);camera.rotation.order='YXZ';
 const hemi=new T.HemisphereLight('#d8e8ff','#817568',1.35),sunlight=new T.DirectionalLight('#ffebc4',1.3);scene.add(hemi,sunlight);scene.fog=new T.FogExp2('#abc5d3',.017);
 const skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{top:{value:new T.Color()},bottom:{value:new T.Color()},middle:{value:new T.Color()},bow:{value:0},bowCenter:{value:new T.Vector3(0,-.22,-1).normalize()}},vertexShader:'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 v; uniform vec3 top,middle,bottom,bowCenter; uniform float bow; vec3 rainbowColor(float t){vec3 a=vec3(.65,.16,.13),b=vec3(.95,.58,.20),c=vec3(.92,.85,.33),d=vec3(.22,.69,.39),e=vec3(.20,.50,.82),f=vec3(.52,.29,.78); if(t<.2)return mix(a,b,t*5.); if(t<.4)return mix(b,c,(t-.2)*5.); if(t<.6)return mix(c,d,(t-.4)*5.); if(t<.8)return mix(d,e,(t-.6)*5.); return mix(e,f,(t-.8)*5.);} void main(){float h=clamp(normalize(v).y*1.4,0.0,1.0);vec3 c=mix(bottom,middle,smoothstep(0.0,0.47,h));c=mix(c,top,smoothstep(0.4,1.0,h));float a=acos(clamp(dot(normalize(v),bowCenter),-1.,1.)); float t=clamp((.72-a)/.078,0.,1.); float b=smoothstep(.628,.655,a)*(1.-smoothstep(.707,.733,a)); c=mix(c,rainbowColor(t),bow*b*.67); gl_FragColor=vec4(c,1.0);\n#include <colorspace_fragment>\n}'});
 const skyDome=new T.Mesh(new T.SphereGeometry(220,24,14),skyMat);scene.add(skyDome);
 const sun=new T.Mesh(new T.SphereGeometry(3.1,20,12),new T.MeshBasicMaterial({color:'#fff0c4',fog:false}));scene.add(sun);
 let r=seeded(928),sp=[];for(let i=0;i<360;i++){const a=r()*TAU,b=.09+r()*1.4;sp.push(190*Math.cos(a)*Math.cos(b),190*Math.sin(b),190*Math.sin(a)*Math.cos(b))}
 const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(sp,3));const stars=new T.Points(sg,new T.PointsMaterial({color:'#eef6ff',size:.46,transparent:true,opacity:0,fog:false,depthWrite:false}));scene.add(stars);
 // Cloud sprites are locally painted from smooth seeded puffs; no photographic assets.
 const cc=document.createElement('canvas');cc.width=256;cc.height=96;const cx=cc.getContext('2d');for(let i=0;i<45;i++){let x=22+r()*216,y=30+r()*38,rr=12+r()*24;let g=cx.createRadialGradient(x,y,0,x,y,rr);g.addColorStop(0,'rgba(255,255,255,.40)');g.addColorStop(1,'rgba(255,255,255,0)');cx.fillStyle=g;cx.fillRect(x-rr,y-rr,rr*2,rr*2)}const cloudTex=new T.CanvasTexture(cc);const clouds=[];
 for(let i=0;i<24;i++){const m=new T.SpriteMaterial({map:cloudTex,transparent:true,depthWrite:false,fog:false,opacity:.5});const o=new T.Sprite(m),a=r()*TAU,rad=50+r()*100,w=24+r()*40;scene.add(o);clouds.push({o,a,rad,w,h:21+r()*22});o.scale.set(w,w*.29,1)}
 const mats={ground:new T.MeshLambertMaterial({vertexColors:true,flatShading:true}),path:new T.MeshLambertMaterial({color:'#bba691',vertexColors:true,flatShading:true}),bark:new T.MeshLambertMaterial({flatShading:true}),pine:new T.MeshLambertMaterial({vertexColors:false,flatShading:true}),leaves:new T.MeshLambertMaterial({vertexColors:false,flatShading:true}),rocks:new T.MeshLambertMaterial({vertexColors:false,flatShading:true}),grass:new T.MeshLambertMaterial({vertexColors:false,side:T.DoubleSide,flatShading:true}),water:new T.MeshStandardMaterial({color:'#668da6',roughness:.28,metalness:.12,side:T.DoubleSide}),stone:new T.MeshLambertMaterial({vertexColors:false,flatShading:true})};
 let previousPanelHidden=false,drawerOpen=false;let treeColliders=[],groundGroup=null,leafMesh=null,grassMesh=null,river=null,waterGlints=null,flowerMesh=null,seed=-1,phaseOffset=0,active=false,auto=false,yaw=0,pitch=-.025,pos=new T.Vector3(),travel=0,stepCarry=0,walkDist=0,lastSurface='',lastStep='',lastStepIndex=-1;const held=new Set();let drag=null,rafFrame=0;const ROUTE_START=19,ROUTE_END=-44,REVERSE_END=39,REVERSE_START=-42,BLEND_SECONDS=2.4;let loopPending=null,blendElapsed=0,loopCount=0;
 function pathX(z){return 3.2*Math.sin(z*.065+phaseOffset)+.8*Math.sin(z*.15+phaseOffset*.6)}
 function riverX(z){return pathX(z)+13+2*Math.sin(z*.075+1)}
 function terrainH(x,z){let a=.42*Math.sin(x*.19+phaseOffset)+.57*Math.sin(z*.12+x*.065)+.26*Math.sin(x*.46-z*.18+phaseOffset);
  const side=Math.max(0,Math.abs(x-pathX(z))-13);a+=Math.min(13,side*.23)*(1+.47*Math.sin(z*.09+phaseOffset));a+=Math.max(0,-z-32)*.15*(1+.30*Math.sin(x*.14+phaseOffset));a+=Math.max(0,z-35)*.09;return a}
 function groundY(x,z){const cell=184/84,i=clamp(Math.floor((z+92)/cell),0,83),j=clamp(Math.floor((x+92)/cell),0,83),x0=-92+j*cell,z0=-92+i*cell,u=clamp((x-x0)/cell,0,1),v=clamp((z-z0)/cell,0,1);const a=terrainH(x0,z0),b=terrainH(x0+cell,z0),c=terrainH(x0,z0+cell),d=terrainH(x0+cell,z0+cell);return u+v<=1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v)}
 function shade(rng,a=.72,b=1.06){const n=lerp(a,b,rng());return new T.Color(n,n,n)}
 const geo={trunk:new T.CylinderGeometry(.65,1,1,7),pine:new T.ConeGeometry(1,1,7),leaf:new T.IcosahedronGeometry(1,0),rock:new T.DodecahedronGeometry(1,0),block:new T.BoxGeometry(1,1,1),blade:new T.BufferGeometry()};
 geo.blade.setAttribute('position',new T.Float32BufferAttribute([-.08,0,0,.08,0,0,.15,1,.08, -.08,0,0,.15,1,.08,-.08,.52,.03],3));geo.blade.computeVertexNormals();
 function instanceMesh(geometry,material,entries){let inst=new T.InstancedMesh(geometry,material,entries.length);entries.forEach((e,i)=>{temp.position.set(...e.p);temp.scale.set(...e.s);if(e.q)temp.quaternion.copy(e.q);else temp.rotation.set(0,e.a||0,0);temp.updateMatrix();inst.setMatrixAt(i,temp.matrix);if(e.c)inst.setColorAt(i,e.c)});inst.instanceMatrix.needsUpdate=true;inst.computeBoundingSphere();groundGroup.add(inst);return inst}
 function segment(entries,start,end,r,col){const v=end.clone().sub(start),p=start.clone().add(end).multiplyScalar(.5),q=new T.Quaternion().setFromUnitVectors(Y,v.clone().normalize());entries.push({p:p.toArray(),s:[r,v.length(),r],q,c:col})}
 function tree(x,z,h,ever,rng,barks,pines,leaves){treeColliders.push({x,z,r:.24+h*.035});let y=groundY(x,z);let base=new T.Vector3(x,y,z),top=new T.Vector3(x+.12,y+h,z-.16);segment(barks,base,top,h*.034,shade(rng,.63,.99));
 if(ever){for(let j=0;j<5;j++){let k=j/5,w=h*(.22-.14*k),ht=h*.39; pines.push({p:[x,y+h*(.27+.13*j),z],s:[w,ht,w],a:rng()*TAU,c:shade(rng,.52,1.04)})}}
 else{for(let j=0;j<7;j++){let a=j*2.399+rng()*.6,st=base.clone().lerp(top,.38+j*.066),end=new T.Vector3(x+Math.cos(a)*h*(.22+.15*rng()),y+h*(.60+.34*rng()),z+Math.sin(a)*h*(.22+.15*rng()));segment(barks,st,end,h*.012,shade(rng,.69,1));for(let k=0;k<3;k++){let e=end.clone().add(new T.Vector3((rng()-.5)*h*.21,h*.09+rng()*h*.08,(rng()-.5)*h*.21));segment(barks,end,e,h*.0055,shade(rng,.75,1));leaves.push({p:e.toArray(),s:[h*.14,h*.10,h*.14],a:rng()*TAU,c:shade(rng,.57,1.12)})}}}}
 function strip(center,width,mat,yOffset=.08){let positions=[],cols=[],idx=[],rr=seeded(seed^873),rows=240,across=6;for(let i=0;i<=rows;i++){let z=55-i*110/rows;for(let j=0;j<=across;j++){let x=center(z)+(j/across-.5)*width*(.88+.12*Math.sin(z*.45));positions.push(x,groundY(x,z)+yOffset,z);let n=.79+.21*rr();cols.push(n,n,n)}if(i<rows)for(let j=0;j<across;j++){let k=i*(across+1)+j;idx.push(k,k+1,k+across+1,k+1,k+across+2,k+across+1)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.setIndex(idx);g.computeVertexNormals();const o=new T.Mesh(g,mat);groundGroup.add(o);return o}
 function rebuild(next){if(groundGroup){scene.remove(groundGroup);groundGroup.traverse(o=>{if(o.geometry&&!Object.values(geo).includes(o.geometry))o.geometry.dispose();if(o.isInstancedMesh)o.dispose()})}
 seed=next;treeColliders=[];phaseOffset=(next%3000)/477;const rr=seeded(next^0x2a8a1d);groundGroup=new T.Group();scene.add(groundGroup);
 // Fixed-seed rolling landscape, faceted mountains and local terrain.
 let positions=[],col=[],indices=[],n=84,span=184;for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){let x=-span/2+j*span/n,z=-span/2+i*span/n,yy=terrainH(x,z);positions.push(x,yy,z);let v=clamp(.79+.10*Math.sin(x*.28+z*.18)+rr()*.20,.56,1.12);col.push(v,v,v)}
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){let k=i*(n+1)+j;indices.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(indices);g.computeVertexNormals();groundGroup.add(new T.Mesh(g,mats.ground));
 // Trail, river and glimmering banks.
 strip(pathX,3.6,mats.path,.11);river=strip(riverX,5.1,mats.water,.11);
 const pathPebbles=[],rocks=[],barks=[],pines=[],leaves=[],grass=[],flowers=[],stones=[];for(let i=0;i<115;i++){let z=-63+rr()*116,x=pathX(z)+(rr()<.5?-1:1)*(5+rr()*30);if(Math.abs(x-riverX(z))<4)continue;let h=3.1+rr()*5.9;tree(x,z,h,rr()<.55,rr,barks,pines,leaves)}
 // Nearby framing trees and wildflowers add scale to the arch.
 for(const [off,z,h,e] of [[-5,8,6,false],[5,6,5.4,true],[-6,-12,7,true],[7,-20,6,false],[-4,-1,4,false]])tree(pathX(z)+off,z,h,e,rr,barks,pines,leaves);
 for(let i=0;i<1550;i++){let z=-49+rr()*93,x=pathX(z)+(rr()<.5?-1:1)*(2+rr()*22);if(Math.abs(x-riverX(z))<3)continue;let y=groundY(x,z),h=.10+rr()*.31;grass.push({p:[x,y-.01,z],s:[h,h,h],a:rr()*TAU,c:shade(rr,.54,1.18)});if(rr()<.065)flowers.push({p:[x,y+.19,z],s:[.083,.06,.083],a:rr()*TAU,c:shade(rr,.85,1.14)})}
 for(let i=0;i<235;i++){let z=-51+rr()*100,x=pathX(z)+(rr()<.5?-1:1)*(2.05+rr()*24),v=.09+rr()*.58;rocks.push({p:[x,groundY(x,z)+v*.18,z],s:[v,v*(.35+rr()*.50),v*(.65+rr()*.6)],a:rr()*TAU,c:shade(rr,.52,1.08)})}
 for(let i=0;i<950;i++){let z=-47+rr()*91,x=pathX(z)+(rr()-.5)*3.15,v=.018+rr()*.042;pathPebbles.push({p:[x,groundY(x,z)+.124,z],s:[v,v*.29,v*.65],a:rr()*TAU,c:shade(rr,.55,1.05)})}
 const az=-9,ax=pathX(az),ay=groundY(ax,az),half=2.4,bottom=2.45;for(let side of [-1,1])for(let j=0;j<5;j++){const x=ax+side*half,y=ay+.28+j*.52;stones.push({p:[x,y,az],s:[.85,.48,.92],a:(rr()-.5)*.06,c:shade(rr,.63,1.15)})}
 for(let j=0;j<15;j++){let a=(j+.5)*Math.PI/15,x=ax+Math.cos(a)*half,y=ay+bottom+Math.sin(a)*half;const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),a-Math.PI/2);stones.push({p:[x,y,az],s:[.53,.85,.96],q,c:shade(rr,.70,1.11)})}
 instanceMesh(geo.trunk,mats.bark,barks);instanceMesh(geo.pine,mats.pine,pines);leafMesh=instanceMesh(geo.leaf,mats.leaves,leaves);grassMesh=instanceMesh(geo.blade,mats.grass,grass);flowerMesh=instanceMesh(geo.leaf,mats.leaves,flowers);instanceMesh(geo.rock,mats.rocks,rocks);instanceMesh(geo.rock,mats.rocks,pathPebbles);instanceMesh(geo.block,mats.stone,stones);
 // Scattered, softly shaded rocks and moss at the trail edge.
 const wp=[];for(let j=0;j<90;j++){const z=53-rr()*106,x=riverX(z)+(rr()-.5)*4.2;wp.push({x,z,r:.15+rr()*.8,phase:rr()*TAU})}
 const gl=new T.BufferGeometry();gl.setAttribute('position',new T.BufferAttribute(new Float32Array(wp.length*6),3));waterGlints={o:new T.LineSegments(gl,new T.LineBasicMaterial({color:'#e1f3ff',transparent:true,opacity:.17,depthWrite:false})),wp};groundGroup.add(waterGlints.o);
 pos.set(pathX(ROUTE_START),0,ROUTE_START);yaw=0;pitch=-.025;stepCarry=0;travel=0;clearBlend();
 }
 // Near-camera rain and snow particles have separate motion and intensity.
 const pn=320,pr=seeded(551),pp=Array.from({length:pn},()=>({x:pr()*26-13,y:pr()*11,z:pr()*26-13,v:.6+pr()*1.4,a:pr()*TAU}));
 const snowGeo=new T.BufferGeometry();snowGeo.setAttribute('position',new T.BufferAttribute(new Float32Array(pn*3),3));const flake=document.createElement('canvas');flake.width=32;flake.height=32;const fc=flake.getContext('2d'),fg=fc.createRadialGradient(16,16,0,16,16,16);fg.addColorStop(0,'#fff');fg.addColorStop(.55,'rgba(255,255,255,.92)');fg.addColorStop(1,'rgba(255,255,255,0)');fc.fillStyle=fg;fc.fillRect(0,0,32,32);const snow=new T.Points(snowGeo,new T.PointsMaterial({map:new T.CanvasTexture(flake),color:'#eef8ff',size:.10,transparent:true,opacity:.83,depthWrite:false}));snow.frustumCulled=false;scene.add(snow);
 const rainGeo=new T.BufferGeometry();rainGeo.setAttribute('position',new T.BufferAttribute(new Float32Array(pn*6),3));const rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:'#d8ecff',transparent:true,opacity:.5,depthWrite:false}));rain.frustumCulled=false;scene.add(rain);
 const blendCanvas=$('loopBlend'),blendContext=blendCanvas.getContext('2d');
 function clearBlend(){loopPending=null;blendElapsed=0;blendCanvas.hidden=true;blendCanvas.style.opacity='0';canvas.dataset.blending='false'}
 function captureLoop(direction){blendCanvas.width=canvas.width;blendCanvas.height=canvas.height;blendContext.clearRect(0,0,blendCanvas.width,blendCanvas.height);blendContext.drawImage(canvas,0,0);blendCanvas.style.opacity='1';blendCanvas.hidden=false;loopPending={direction,automatic:auto,offset:clamp(pos.x-pathX(pos.z),-1.2,1.2),yaw,pitch};blendElapsed=0;canvas.dataset.blending='true'}
 function restartRoute(){const pending=loopPending;if(!pending)return;
  if(pending.automatic){pos.z=ROUTE_START;pos.x=pathX(pos.z);const dx=pathX(pos.z-1.5)-pos.x;yaw=Math.atan2(-dx,1.5);pitch=-.04}
  else{pos.z=pending.direction<0?ROUTE_START:REVERSE_START;pos.x=pathX(pos.z)+pending.offset;yaw=pending.yaw;pitch=pending.pitch}
  loopPending=null;loopCount++;canvas.dataset.loopCount=String(loopCount);canvas.dataset.loopMode=pending.automatic?'auto':'manual'
 }
 const lens=$('lensCanvas'),lc=lens.getContext('2d'),lensRng=seeded(704932),drops=[],flakes=[];let lw=1,lh=1,ldpr=1,rainCarry=0,snowCarry=0;
 function clearLens(){drops.length=0;flakes.length=0;rainCarry=snowCarry=0;lc.clearRect(0,0,lw,lh);lens.dataset.rainCount='0';lens.dataset.snowCount='0'}
 function resizeLens(w,h){lw=w;lh=h;ldpr=Math.min(devicePixelRatio||1,1.5);lens.width=Math.round(w*ldpr);lens.height=Math.round(h*ldpr);lc.setTransform(ldpr,0,0,ldpr,0,0)}
 function lensDrop(){let x=lensRng(),y=lensRng(),size=4+Math.pow(lensRng(),1.8)*17;return {x,y,r:size,age:0,life:3.6+lensRng()*8.7,elong:.8+lensRng()*.6,drift:lensRng()*.008,phase:lensRng()*TAU}}
 function drawLens(s){lc.clearRect(0,0,lw,lh);if(!$('lensToggle').checked){clearLens();return}
  const dt=s.paused?0:Math.min(.12,s.dt),scale=Math.max(.65,Math.min(1.25,Math.min(lw,lh)/600));
  rainCarry+=dt*s.rain*3.9;snowCarry+=dt*s.snow*2.7;
  if(s.rain>.20&&drops.length===0){for(let i=0;i<8;i++)drops.push(lensDrop())}
  if(s.snow>.20&&flakes.length===0){for(let i=0;i<7;i++)flakes.push({...lensDrop(),r:2.5+lensRng()*6.4,life:2.5+lensRng()*5.0})}
  while(rainCarry>=1){rainCarry--;if(drops.length<25)drops.push(lensDrop())}
  while(snowCarry>=1){snowCarry--;if(flakes.length<22)flakes.push({...lensDrop(),r:2+lensRng()*6.5,life:2.0+lensRng()*5.5})}
  // Adhered liquid beads: soft translucent center, dark refraction rim and curved high-light,
  // with larger droplets eventually sliding downward under gravity.
  for(let i=drops.length-1;i>=0;i--){let d=drops[i];d.age+=dt*(s.rain>.08?1:2.7);const t=d.age/d.life;if(t>=1||d.y>1.08){drops.splice(i,1);continue}let moving=Math.max(0,t-.27),v=(.021+.085*(d.r/22))*moving;d.y+=dt*v;d.x+=dt*d.drift*Math.sin(d.phase+d.age*.24);
   const x=d.x*lw,y=d.y*lh,r=d.r*scale,ry=r*(d.elong+.9*moving),opacity=Math.min(1,t*8,(1-t)*3)*(.32+.52*s.rain);lc.save();lc.translate(x,y);lc.scale(1,ry/r);lc.globalAlpha=opacity;
   if(moving>.08){let tr=lc.createLinearGradient(0,-r*3.0,0,r*.3);tr.addColorStop(0,'rgba(240,250,255,0)');tr.addColorStop(.58,'rgba(220,236,245,.15)');tr.addColorStop(1,'rgba(210,231,247,.34)');lc.fillStyle=tr;lc.beginPath();lc.ellipse(0,-r*.7,r*.28,r*1.85,0,0,TAU);lc.fill()}
   let grad=lc.createRadialGradient(-r*.30,-r*.32,r*.06,0,0,r);grad.addColorStop(0,'rgba(230,249,255,.18)');grad.addColorStop(.55,'rgba(206,229,244,.035)');grad.addColorStop(.85,'rgba(20,36,48,.08)');grad.addColorStop(1,'rgba(13,25,36,.38)');lc.fillStyle=grad;lc.beginPath();lc.arc(0,0,r,0,TAU);lc.fill();lc.strokeStyle='rgba(15,30,41,.42)';lc.lineWidth=.7;lc.stroke();
   lc.strokeStyle='rgba(243,251,255,.72)';lc.lineWidth=Math.max(.75,r*.10);lc.lineCap='round';lc.beginPath();lc.arc(0,0,r*.79,Math.PI*1.05,Math.PI*1.54);lc.stroke();lc.strokeStyle='rgba(231,247,255,.26)';lc.lineWidth=.9;lc.beginPath();lc.arc(0,0,r*.87,.15*Math.PI,.62*Math.PI);lc.stroke();lc.restore()
  }
  // Soft flakes briefly adhere to the lens, melt and dissolve; lens edges can crystallize.
  for(let i=flakes.length-1;i>=0;i--){let d=flakes[i];d.age+=dt*(s.snow>.08?1:3);let t=d.age/d.life;if(t>=1){flakes.splice(i,1);continue}const r=d.r*scale*(1-.28*t),x=d.x*lw,y=d.y*lh;lc.save();lc.translate(x,y);lc.globalAlpha=Math.min(1,t*8,(1-t)*4)*(.26+.53*s.snow);let g=lc.createRadialGradient(0,0,0,0,0,r*2.0);g.addColorStop(0,'rgba(250,255,255,.91)');g.addColorStop(.44,'rgba(224,241,255,.57)');g.addColorStop(1,'rgba(216,235,255,0)');lc.fillStyle=g;lc.beginPath();lc.arc(0,0,r*2,0,TAU);lc.fill();lc.strokeStyle='rgba(249,255,255,.9)';lc.lineWidth=.65;for(let k=0;k<3;k++){let a=d.phase+k*Math.PI/3;lc.beginPath();lc.moveTo(-Math.cos(a)*r,-Math.sin(a)*r);lc.lineTo(Math.cos(a)*r,Math.sin(a)*r);lc.stroke()}lc.restore()}
  lens.dataset.rainCount=String(drops.length);lens.dataset.snowCount=String(flakes.length)
 }
  function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);resizeLens(w,h);camera.aspect=w/h;camera.updateProjectionMatrix()}window.addEventListener('resize',resize);resize();
 const clips={};for(const surf of ['snow','grass','gravel'])clips[surf]=Array.from({length:4},(_,i)=>{let a=new Audio('audio/steps/'+surf+'-'+(i+1)+'.wav');a.preload='none';return a});
 function stopSound(){Object.values(clips).flat().forEach(a=>{a.pause();a.currentTime=0})}
 function footstep(surf,vol){if(vol<=0)return;let i=Math.floor(Math.random()*4);if(surf===lastStep&&i===lastStepIndex)i=(i+1)%4;const a=clips[surf][i];a.volume=Math.min(1,vol*.65);a.currentTime=0;a.play().then(()=>{canvas.dataset.lastStep=surf;canvas.dataset.stepCount=String(Number(canvas.dataset.stepCount||0)+1)}).catch(()=>{});lastStep=surf;lastStepIndex=i}
 function setDrawer(v){drawerOpen=!!v;$('drawerContents').hidden=!drawerOpen;$('drawerToggle').setAttribute('aria-expanded',String(drawerOpen));$('drawerChevron').textContent=drawerOpen?'▾':'▴'}
 function setAuto(v){v=!!v;if(v===auto)return;auto=v;$('autoWalk').textContent='Auto walk: '+(auto?'On':'Off');$('autoWalk').setAttribute('aria-pressed',String(auto));document.body.classList.toggle('auto-walking',auto);$('autoDrawer').hidden=!auto;setDrawer(false);
  if(auto){held.clear();previousPanelHidden=$('panel').hidden;$('panel').hidden=true;$('show').hidden=true}
  else{clearBlend();$('panel').hidden=previousPanelHidden;$('show').hidden=!previousPanelHidden;$('identity').hidden=previousPanelHidden;$('hint').hidden=previousPanelHidden;document.body.classList.toggle('controls-hidden',previousPanelHidden)}
 }
 $('drawerToggle').onclick=()=>setDrawer(!drawerOpen);$('autoStop').onclick=()=>{setAuto(false);canvas.focus({preventScroll:true})};
 $('autoSettings').onclick=()=>{setDrawer(false);$('panel').hidden=false;$('identity').hidden=false;document.body.classList.remove('controls-hidden');$('show').hidden=true};
 $('autoScenic').onclick=()=>exit();$('lensToggle').onchange=()=>{if(!$('lensToggle').checked)clearLens()};

 function isEditing(e){return /INPUT|SELECT|TEXTAREA|BUTTON/.test(e.target.tagName)}
 const keyMap={w:'forward',arrowup:'forward',s:'back',arrowdown:'back',a:'left',d:'right',arrowleft:'turnleft',arrowright:'turnright'};
 addEventListener('keydown',e=>{if(!active)return;if(e.key==='Escape'){exit();return}if(isEditing(e))return;const k=keyMap[e.key.toLowerCase()];if(k){e.preventDefault();setAuto(false);held.add(k)}});
 addEventListener('keyup',e=>{const k=keyMap[e.key.toLowerCase()];if(k)held.delete(k)});addEventListener('blur',()=>{held.clear();drag=null});document.addEventListener('visibilitychange',()=>{if(document.hidden){held.clear();drag=null;stopSound()}});
 canvas.addEventListener('pointerdown',e=>{if(!active)return;canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,id:e.pointerId};if(auto)setAuto(false)});
 canvas.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;yaw-=(e.clientX-drag.x)*.004; pitch=clamp(pitch-(e.clientY-drag.y)*.004,-.70,.62);drag.x=e.clientX;drag.y=e.clientY});
 canvas.addEventListener('pointerup',()=>drag=null);canvas.addEventListener('pointercancel',()=>drag=null);
 for(const b of document.querySelectorAll('[data-move]')){const k=b.dataset.move; b.addEventListener('pointerdown',e=>{e.preventDefault();setAuto(false);b.setPointerCapture(e.pointerId);held.add(k);canvas.focus({preventScroll:true})});for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>held.delete(k))}
 $('autoWalk').onclick=()=>{setAuto(!auto);canvas.focus({preventScroll:true})};
 function enter(next){if(seed!==next)rebuild(next);active=true;canvas.hidden=false;lens.hidden=false;clearLens();$('world').hidden=true;$('walkHUD').hidden=false;document.body.classList.add('walking');$('walkMode').textContent='Return to scenic view';$('walkMode').setAttribute('aria-pressed','true');resize();canvas.focus({preventScroll:true});}
 function exit(){active=false;held.clear();drag=null;clearBlend();setAuto(false);stopSound();canvas.hidden=true;lens.hidden=true;clearLens();$('world').hidden=false;$('walkHUD').hidden=true;document.body.classList.remove('walking');$('walkMode').textContent='Enter 3D walk';$('walkMode').setAttribute('aria-pressed','false');}
 $('returnView').onclick=exit;
 const c=new T.Color(),base=new T.Color(),snowWhite=new T.Color('#e1e9e8');
 function frame(s){if(!active)return;if(seed!==s.seed)rebuild(s.seed);const p=s.palette,sky=s.sky,dt=s.paused?0:Math.min(.05,s.dt);const speed=1.9;if(loopPending&&dt)restartRoute();let mx=0,mz=0,turn=(held.has('turnleft')?1:0)-(held.has('turnright')?1:0);yaw+=turn*dt*1.1;
  if(auto&&dt){let tz=pos.z-1.5,tx=pathX(tz);let dx=tx-pos.x,dz=tz-pos.z,desired=Math.atan2(-dx,-dz),delta=Math.atan2(Math.sin(desired-yaw),Math.cos(desired-yaw));yaw+=delta*Math.min(1,dt*1.7);pitch=lerp(pitch,-.04,dt*.7);let l=Math.hypot(dx,dz)||1;mx=dx/l;mz=dz/l}
  else{let f=(held.has('forward')?1:0)-(held.has('back')?1:0),side=(held.has('right')?1:0)-(held.has('left')?1:0),len=Math.hypot(f,side)||1;f/=len;side/=len;mx=-Math.sin(yaw)*f+Math.cos(yaw)*side;mz=-Math.cos(yaw)*f-Math.sin(yaw)*side;}
  let nx=clamp(pos.x+mx*speed*dt,-29,29),nz=clamp(pos.z+mz*speed*dt,-49,45);
  if(Math.abs(nx-riverX(nz))<2.7){nx=pos.x;nz=pos.z}
  // Keep users from walking through the arch's masonry, but let them walk beneath the opening.
  let ax=pathX(-9);if(Math.abs(nz+9)<.65&&Math.abs(Math.abs(nx-ax)-2.4)<.6){nx=pos.x;nz=pos.z}
  if(treeColliders.some(t=>Math.hypot(nx-t.x,nz-t.z)<t.r)){nx=pos.x;nz=pos.z}let moved=Math.hypot(nx-pos.x,nz-pos.z);pos.x=nx;pos.z=nz;travel+=moved;stepCarry+=moved;
  let surf=p.snow>.47?'snow':Math.abs(pos.x-pathX(pos.z))<1.7?'gravel':'grass';if(surf!==lastSurface){lastSurface=surf;$('surface').textContent={snow:'Snow-covered ground',gravel:'Gravel path',grass:'Grass and woodland'}[surf]}if(stepCarry>=.84){stepCarry%=.84;if(s.audio)footstep(surf,s.steps)}if(!s.audio)for(const arr of Object.values(clips))for(const a of arr)if(!a.paused)a.pause();
  let bob=moved>.0001?Math.sin(travel*TAU/.84)*.022:0;pos.y=groundY(pos.x,pos.z)+1.66+bob;camera.position.copy(pos);camera.rotation.set(pitch,yaw,0,'YXZ');
  skyMat.uniforms.top.value.set(sky.sky[0]);skyMat.uniforms.middle.value.set(sky.sky[1]);skyMat.uniforms.bottom.value.set(sky.sky[2]);skyDome.position.copy(pos);stars.position.copy(pos);stars.material.opacity=sky.night*(1-s.cloud*.55);
  const day=s.day,sa=(day-.25)*TAU,sh=Math.sin(sa),sx=Math.cos(sa),isDay=day>.16&&day<.79;hemi.intensity=.28+sky.light*1.02;hemi.color.set(sky.sky[2]);sunlight.intensity=.13+sky.light*.99*(1-s.cloud*.42);sunlight.color.set(isDay?'#ffe4bb':'#abc9ff');sunlight.position.set(sx*40,Math.abs(sh)*38+16,-35);
  sun.position.set(pos.x+sx*106,pos.y+Math.max(6,Math.abs(sh)*81),pos.z-110);sun.material.color.set(isDay?p.sun:'#d9e7ff');sun.visible=s.cloud<.92;sun.scale.setScalar(isDay?1:.68);skyMat.uniforms.bow.value=s.rainbow;skyMat.uniforms.bowCenter.value.set(-sx*.23,-.22,-1).normalize();canvas.dataset.rainbow=s.rainbow.toFixed(4);
  scene.fog.color.set(sky.sky[2]);scene.fog.density=.011+s.mist*.019+s.cloud*.004+s.rain*.009;
  mats.ground.color.set(p.land);mats.path.color.set(p.snow>.47?'#d8e1e2':'#b6a28a');mats.bark.color.set(p.trunk);mats.pine.color.copy(c.set(p.shade).lerp(snowWhite,p.snow*.78));mats.leaves.color.set(p.leaf);mats.rocks.color.copy(c.set(p.mid).lerp(snowWhite,p.snow*.32));mats.grass.color.set(p.green>.3?p.shade:p.bank);mats.water.color.set(p.water);mats.stone.color.copy(c.set('#9ba29a').lerp(snowWhite,p.snow*.40));leafMesh.visible=p.green+p.bloom>.10&&p.snow<.87;leafMesh.material.opacity=1;grassMesh.visible=p.snow<.76;flowerMesh.visible=p.bloom>.47;
  for(let i=0;i<clouds.length;i++){let k=clouds[i],a=k.a+s.sim*.005*(.4+s.wind);k.o.position.set(pos.x+Math.cos(a)*k.rad,k.h+pos.y,pos.z+Math.sin(a)*k.rad);k.o.material.opacity=clamp(s.cloud*1.8-i/24,0,1)*(.18+.42*sky.light)}
  let arr=snowGeo.attributes.position.array,ra=rainGeo.attributes.position.array;
  for(let i=0;i<pn;i++){let d=pp[i],xx=pos.x+((d.x+s.sim*s.wind*.37+13)%26+26)%26-13,zz=pos.z+d.z,y=pos.y-2+((d.y-s.sim*.55*d.v+10000)%11);arr.set([xx+Math.sin(s.sim*.7+d.a)*.35,y,zz],i*3);let ry=pos.y-2+((d.y-s.sim*8*d.v+10000)%11);ra.set([xx,ry,zz,xx-.10*s.wind,ry+.34*d.v,zz+.055],i*6)}
  snowGeo.attributes.position.needsUpdate=true;rainGeo.attributes.position.needsUpdate=true;snowGeo.setDrawRange(0,Math.floor(pn*s.snow));rainGeo.setDrawRange(0,Math.floor(pn*s.rain)*2);snow.visible=s.snow>.025;rain.visible=s.rain>.025;
  const wa=waterGlints.o.geometry.attributes.position.array;waterGlints.wp.forEach((g,i)=>{let y=groundY(g.x,g.z)+.15,wiggle=Math.sin(s.sim*1.4+g.phase)*g.r*.42;wa.set([g.x-g.r+wiggle,y,g.z,g.x+g.r+wiggle,y,g.z],i*6)});waterGlints.o.geometry.attributes.position.needsUpdate=true;
  renderer.render(scene,camera);
  // Capture the last rendered forward-looking frame, then continue at a forward-facing start
  // under a short dissolving overlay. Keep the live sky, seasonal clock, lens and audio running.
  if(dt&&blendCanvas.hidden){
   if(auto&&pos.z<=ROUTE_END)captureLoop(-1);
   else if(!auto&&moved>0&&mz<-.001&&pos.z<=ROUTE_END)captureLoop(-1);
   else if(!auto&&moved>0&&mz>.001&&pos.z>=REVERSE_END)captureLoop(1)
  }
  else if(!blendCanvas.hidden&&!loopPending){blendElapsed+=dt;const t=clamp(blendElapsed/BLEND_SECONDS,0,1),e=t*t*(3-2*t);blendCanvas.style.opacity=String(1-e);if(t>=1)clearBlend()}
  drawLens(s);canvas.dataset.routeZ=pos.z.toFixed(3);canvas.dataset.auto=String(auto);canvas.dataset.yaw=yaw.toFixed(3);canvas.dataset.surface=surf;canvas.dataset.distance=travel.toFixed(2);canvas.dataset.season=String(s.phase.toFixed(3));canvas.dataset.drawCalls=String(renderer.info.render.calls);
 }
 return {get active(){return active},enter,exit,frame,stopSound};
}
