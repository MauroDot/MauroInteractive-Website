const halloweenNight=(()=>{
 const TAU=Math.PI*2, palettes=[['#08091d','#312148','#855264','#120e23','#392743','255,159,85','174,158,247'],['#05141e','#173143','#506f76','#071720','#274951','226,172,98','143,244,213'],['#170c22','#42223f','#a55a54','#1d1120','#563045','255,177,99','252,171,204']];
 let W=1,H=1,m=1,c=palettes[0],stars=[],picks=[],bursts=[],trails=[],entered=0;
 const rgba=(s,a)=>`rgba(${s},${a})`;
 const rand=(s)=>()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};
 function orb(g,x,y,r,co,a){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,rgba(co,a));q.addColorStop(1,rgba(co,0));g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);}
 function oval(g,x,y,r,s,co){g.beginPath();g.ellipse(x,y,r,s,0,0,TAU);g.fillStyle=co;g.fill();}
 function poly(g,co,...v){g.beginPath();g.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);g.closePath();g.fillStyle=co;g.fill()}
 const ground=(u,j)=>H*(.64+j*.10+.027*Math.cos(u*8+j*1.8)+.025*Math.sin(u*13+j*.93));

 function footpath(g){
  g.save();g.scale(W,H);
  const doorstep=(ground(.35,0)+m*.018)/H;
  g.beginPath();g.moveTo(.341,doorstep);g.bezierCurveTo(.31,doorstep+.064,.57,.752,.48,.845);g.bezierCurveTo(.443,.908,.35,.963,.33,1);
  g.lineTo(.75,1);g.bezierCurveTo(.76,.921,.69,.878,.629,.825);g.bezierCurveTo(.55,.754,.416,doorstep+.067,.37,doorstep);g.closePath();
  const clay=g.createLinearGradient(0,.65,0,1);clay.addColorStop(0,rgba(c[5],.19));clay.addColorStop(.46,rgba(c[5],.075));clay.addColorStop(1,rgba(c[6],.052));g.fillStyle=clay;g.fill();g.restore();
  const dust=rand(75417);
  for(let j=0;j<84;j++){
   const u=dust(),v=dust(),y=H*(.781+.214*u),center=.55-.04*Math.sin(u*4),x=W*(center+(v-.5)*(.065+.158*u));
   oval(g,x,y,Math.max(.42,m*(.001+u*.002)),Math.max(.28,m*.0009),rgba(j%3===0?c[5]:c[6],.02+u*.047));
  }
 }
 function fence(g){
  // Notched, leaning pickets, with a broken rail toward the near end.
  const posts=[[.489,.747,.020,-.13],[.551,.774,.028,.20],[.611,.803,.036,-.28],[.665,.828,.045,.09],[.718,.863,.060,-.26],[.778,.900,.078,.23]];
  let prior;
  for(const [u,v,height,lean] of posts){
   const x=W*u,y=H*v,h=m*height,w=m*(.0024+height*.108),top=x+h*lean;
   if(prior){
    for(const level of [.35,.66]){
     const [px,py,ph,pt]=prior;
     g.beginPath();g.moveTo(px+(pt-px)*level,py-ph*level);
     if(u===.665&&level>.5)g.lineTo(px+(x-px)*.55,py+(y-py)*.55-h*.45);
     else g.lineTo(x+(top-x)*level,y-h*level);
     g.lineWidth=Math.max(1,h*.10);g.strokeStyle=c[3];g.stroke();
     g.lineWidth=Math.max(.45,h*.027);g.strokeStyle=rgba(c[6],.21);g.stroke();
    }
   }
   poly(g,c[3],x-w*.57,y,top-w*.53,y-h*.94,top+w*.19,y-h,top+w*.69,y-h*.88,x+w*.46,y);
   g.beginPath();g.moveTo(x-w*.53,y);g.lineTo(top-w*.51,y-h*.92);g.lineWidth=Math.max(.5,w*.17);g.strokeStyle=rgba(c[6],.27);g.stroke();
   prior=[x,y,h,top];
  }
 }
 function mist(g,x,y,r,stretch,color,a){
  if(a<=0)return;
  g.save();g.translate(x,y);g.scale(1,stretch);orb(g,0,0,r,color,a);g.restore();
 }
 function hollowFog(g,t,front){
  const age=Math.max(0,t-entered);
  if(!front){
   for(let i=0;i<4;i++){
    const x=W*(.12+i*.25+.16*Math.sin(age*.16+i*.9)),y=H*(.63+i*.043)+m*.014*Math.sin(age*.26-i);
    mist(g,x,y,Math.max(W*.36,m*.62),.087+i*.011,c[6],.061+i*.013);
   }
   return;
  }
  const p=(age%28)/28, envelope=Math.sin(Math.PI*p)**2;
  const x=W*(1.19-1.63*p),y=H*.833-m*.019*Math.sin(p*TAU),r=Math.max(W*.55,m*.73);
  mist(g,x,y,r,.15,c[6],.36*envelope);
  mist(g,x-W*.17,y+m*.024,r*.82,.107,c[6],.27*envelope);
  mist(g,x+W*.19,y-m*.02,r*.54,.077,c[6],.19*envelope);
  mist(g,x-W*.09,y+m*.017,r*.42,.12,c[5],.19*envelope);
 }
 function base(g,w,h,p){W=w;H=h;m=Math.min(w,h);c=palettes[p]||palettes[0];const r=rand(482965);const sky=g.createLinearGradient(0,0,0,h*.78);[c[0],c[1],c[2]].forEach((co,i)=>sky.addColorStop(i/2,co));g.fillStyle=sky;g.fillRect(0,0,w,h);stars=Array.from({length:125},()=>[r()*w,r()*h*.59,r(),r()*TAU]);for(const [x,y,z] of stars){g.fillStyle=rgba(c[6],.13+z*.39);g.fillRect(x,y,.6+z*1.3,.6+z*1.3)}
 const mx=w*.66,my=h*.25,mr=m*.069;orb(g,mx,my,mr*3.8,c[6],.35);oval(g,mx,my,mr,mr,'#fff1cf');g.save();g.beginPath();g.arc(mx,my,mr,0,TAU);g.clip();for(let i=0;i<23;i++){const a=r()*TAU,b=r()*mr,q=(.025+r()*.16)*mr;oval(g,mx+Math.cos(a)*b,my+Math.sin(a)*b,q,q,rgba('125,92,119',.10))}g.restore();
 for(let j=0;j<3;j++){g.beginPath();g.moveTo(0,h);for(let i=0;i<=80;i++)g.lineTo(i*w/80,ground(i/80,j));g.lineTo(w,h);g.closePath();g.fillStyle=j===0?c[4]:c[3];g.fill();g.strokeStyle=rgba(c[6],.10-j*.024);g.stroke();if(j===0){
  const x=w*.35,y=ground(.35,0)+m*.018,s=m*.126;g.fillStyle=c[3];g.fillRect(x-s*.50,y-s*.67,s,s*.67);poly(g,c[3],x-s*.62,y-s*.63,x-s*.14,y-s*1.28,x+s*.57,y-s*.62);g.fillRect(x+s*.18,y-s*1.09,s*.16,s*.46);g.fillRect(x-s*.56,y-s*.50,s*.20,s*.5);poly(g,c[3],x-s*.60,y-s*.49,x-s*.47,y-s*.76,x-s*.32,y-s*.49);for(const k of [-.26,0,.28]){const xx=x+s*k,yy=y-s*.41;orb(g,xx,yy,s*.17,c[5],.31);g.fillStyle=rgba(c[5],.79);g.fillRect(xx-s*.033,yy-s*.075,s*.066,s*.13);g.strokeStyle=c[3];g.beginPath();g.moveTo(xx,yy-s*.075);g.lineTo(xx,yy+s*.055);g.stroke()}
  g.fillStyle=rgba(c[6],.16);g.fillRect(x-s*.064,y-s*.245,s*.128,s*.245);
  g.fillStyle=c[3];g.fillRect(x-s*.048,y-s*.226,s*.096,s*.226);
  g.fillStyle=rgba(c[5],.42);g.fillRect(x-s*.043,y-s*.034,s*.086,Math.max(.65,s*.012));}
 }
 for(const [u,size,side] of [[.10,.23,1],[.91,.29,-1],[.03,.15,1],[.99,.18,-1]]){const y=ground(u,1)+m*.12,s=m*size,x=u*w;g.lineCap='round';g.strokeStyle=c[3];const stem=(x,y,d,a,len,width)=>{const ex=x+Math.cos(a)*len,ey=y+Math.sin(a)*len;g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a+.28*side)*len*.57,y+Math.sin(a+.28*side)*len*.57,ex,ey);g.stroke();if(d>0){stem(ex,ey,d-1,a-.39*side,len*.67,width*.58);stem(ex,ey,d-1,a+.81*side,len*.53,width*.46)}};stem(x,y,4,-1.75+.22*side,s,Math.max(2,s*.060))}
 footpath(g);
 picks=Array.from({length:14},(_,i)=>{const side=i<7;const u=side?.014+(i+r())*.048:.80+(i-7+r())*.027;const z=r();return [u*w,ground(u,2)+h*(.018+z*.13),m*(.010+z*.025),r()*TAU]});picks.sort((a,b)=>a[1]-b[1]);
 }
 function pumpkin(g,x,y,r,t,phase){const blink=.83+.09*Math.sin(t*1.13+phase)+.05*Math.sin(t*2.7+phase);orb(g,x,y,r*3,c[5],.14*blink);for(let k=-2;k<=2;k++)oval(g,x+k*r*.24,y,r*.66,r*(.70-Math.abs(k)*.045),`hsl(${22+Math.abs(k)*3} 63% ${22+(2-Math.abs(k))*8}%)`);g.lineWidth=Math.max(1,r*.12);g.strokeStyle='#74774a';g.beginPath();g.moveTo(x,y-r*.59);g.quadraticCurveTo(x-r*.09,y-r*.96,x+r*.14,y-r*.93);g.stroke();if(r<7)return;const a=rgba(c[5],blink);poly(g,a,x-r*.59,y-r*.06,x-r*.34,y-r*.26,x-r*.15,y-r*.015);poly(g,a,x+r*.13,y-r*.015,x+r*.34,y-r*.26,x+r*.59,y-r*.06);poly(g,a,x-r*.48,y+r*.22,x-r*.20,y+r*.38,x,y+r*.30,x+r*.22,y+r*.38,x+r*.48,y+r*.20,x+r*.24,y+r*.25,x+r*.15,y+r*.15,x-r*.04,y+r*.24,x-r*.17,y+r*.15,x-r*.28,y+r*.26);}
 function ghost(g,x,y,s,t,a){g.save();g.translate(x,y);const color=rgba(c[6],a);orb(g,0,0,s*2.3,c[6],a*.65);g.beginPath();g.moveTo(-s*.73,s*.58);g.bezierCurveTo(-s*.74,-s*.45,-s*.48,-s,s*.03,-s);g.bezierCurveTo(s*.57,-s,s*.81,-s*.45,s*.76,s*.55); for(let k=3;k>=0;k--){const cx=(k/3-.5)*s*1.48;g.lineTo(cx,s*(.43+.18*Math.sin(k*3.5+t*.8)))}g.closePath();g.fillStyle=color;g.fill();for(const z of [-1,1])oval(g,z*s*.19,-s*.28,s*.063,s*.10,rgba('27,22,46',a*1.35));g.restore()}
 function draw(g,t){for(const [x,y,z,p] of stars)if(z>.88)orb(g,x,y,2+z*3,c[6],.19+.13*Math.sin(t*.65+p));hollowFog(g,t,false);
 for(let i=0;i<3;i++){const u=.16+i*.32+.052*Math.sin(t*(.19+i*.025)+i),y=H*(.59-.049*i)+m*.025*Math.sin(t*.52+i*2);ghost(g,u*W,y,m*(.017+i*.002),t+i,.26+.075*Math.cos(t*.36+i));}

 fence(g);
 for(const [x,y,r,z] of picks)pumpkin(g,x,y,r,t,z);
 for(const [u,v,size,phase] of [[.61,.827,.036,1.7],[.663,.851,.022,3.9],[.389,.902,.033,5.2]]){
  const x=W*u,y=H*v,r=m*size;
  mist(g,x,y+r*.67,r*3.1,.25,c[5],.28);
  pumpkin(g,x,y,r,t,phase);
 }
 hollowFog(g,t,true);
 trails=trails.filter(v=>t-v.t<4.2);for(const v of trails){const dt=t-v.t,f=1-dt/4.2,x=v.x+Math.sin(v.p+dt)*dt*2,y=v.y-dt*(6+v.p);if(v.large&&v.ghost)ghost(g,x,y,v.r*2.7,t,f*.48);else {orb(g,x,y,v.r*(3.3+dt*.29),v.ghost?c[6]:c[5],f*.57);oval(g,x,y,Math.max(.2,v.r*f),Math.max(.2,v.r*f*.75),rgba(v.ghost?c[6]:c[5],f*.75));}}
 bursts=bursts.filter(b=>t-b.t<3.25);for(const b of bursts){const dt=t-b.t,f=1-dt/3.25;if(!b.ghost)pumpkin(g,b.x,b.y-dt*4,b.r*(.45+.55*Math.min(1,dt*4))*f,t,b.phase);else ghost(g,b.x,b.y-dt*15,b.r*(.55+.45*Math.min(1,dt*3)),t,f*.59);for(let k=0;k<12;k++){const a=b.phase+k*TAU/12,rr=(1-Math.exp(-dt*1.5))*(b.r*2.3+k*1.3),x=b.x+Math.cos(a)*rr,y=b.y+Math.sin(a)*rr-dt*8;orb(g,x,y,4,c[k%3?5:6],f*.63)}}}
 function tap(x,y,t){bursts.push({x,y,t,r:Math.max(7,m*.024),ghost:Math.random()<.29,phase:Math.random()*TAU});if(bursts.length>9)bursts.shift()}
 function addTrail(token,variant,point,last,t){const d=last?Math.hypot(point.x-last.x,point.y-last.y):0;if(last&&d<5)return last;const steps=Math.max(1,Math.min(27,Math.ceil(d/8))),ghost=variant>.47;let n=last?.n||0;for(let i=1;i<=steps;i++){const f=i/steps,x=last?last.x+(point.x-last.x)*f:point.x,y=last?last.y+(point.y-last.y)*f:point.y;trails.push({x,y,t,p:Math.random()*TAU,r:1+Math.random()*2,ghost,large:n++%9===0});}if(trails.length>180)trails.splice(0,trails.length-180);return {x:point.x,y:point.y,n}}
 return {base,draw,tap,addTrail,enter(t){entered=t},clear(){bursts=[];trails=[]}};
})();