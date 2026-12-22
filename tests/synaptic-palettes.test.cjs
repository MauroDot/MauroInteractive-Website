// A palette is presentation state, not neural-world simulation state.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','public','relax','play','synaptic-nocturne.js'),'utf8');
const gradient={addColorStop(){}};
function scene(w,h){
 const ctx=new Proxy({createRadialGradient:()=>gradient,createLinearGradient:()=>gradient},{get:(o,k)=>k in o?o[k]:(()=>{}),set:(o,k,v)=>{o[k]=v;return true}});
 const env=vm.createContext({Math,document:{createElement:()=>({width:0,height:0,getContext:()=>ctx})},ctx});
 vm.runInContext(source,env);
 return {run:code=>vm.runInContext(code,env),stats:()=>vm.runInContext('JSON.stringify(synapticNocturne.stats())',env)};
}
for(const [w,h] of [[390,844],[844,390],[1280,720],[5120,1440]]){
 const original=scene(w,h),drift=scene(w,h);
 for(const x of [original,drift])x.run('synapticNocturne.base(ctx,'+w+','+h+',1);synapticNocturne.enter(0);synapticNocturne.draw(ctx,0)');
 let palette=1,changes=0,midGrowth=0,midBirth=0;
 for(let t=1;t<=3600;t++){
   for(const x of [original,drift])x.run('synapticNocturne.draw(ctx,'+t+')');
   if(t%13===0||t%17===0){
     const s=JSON.parse(drift.stats());if(s.growths.some(g=>g.stage==='growing'))midGrowth++;if(s.transition!==null)midBirth++;
     palette=(palette+1)%3;drift.run('synapticNocturne.recolor(ctx,'+w+','+h+','+palette+')');changes++;
     assert.equal(drift.stats(),JSON.stringify(s),'recolor changed state at '+t);
   }
   assert.equal(drift.stats(),original.stats(),'palette drift diverged at '+t+' '+w+'x'+h);
 }
 const end=JSON.parse(drift.stats());assert.ok(end.generation>=200&&midGrowth>0&&midBirth>0&&end.connected);
 console.log(w+'x'+h+': '+changes+' palette changes, '+midGrowth+' during growth, '+midBirth+' during birth; '+end.generation+' identical generations');
}
