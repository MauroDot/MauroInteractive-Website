
const vm=require('vm'),fs=require('fs'),assert=require('assert/strict');
const grad={addColorStop(){}};
const ctx=new Proxy({createRadialGradient:()=>grad,createLinearGradient:()=>grad}, {get:(o,k)=>k in o?o[k]:(()=>{}),set:(o,k,v)=>{o[k]=v;return true}});
const env=vm.createContext({Math,document:{createElement:()=>({width:0,height:0,getContext:()=>ctx})}});
vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,'..','public','relax','play','synaptic-nocturne.js'),'utf8'),env);
env.ctx=ctx;
for(const [w,h] of [[390,844],[844,390],[1280,720],[5120,1440]]){
 vm.runInContext('synapticNocturne.base(ctx,'+w+','+h+',1);synapticNocturne.enter(0);synapticNocturne.draw(ctx,0)',env);
 let prev=-1;for(let t=1;t<=3600;t++){
  vm.runInContext('synapticNocturne.draw(ctx,'+t+')',env);const s=vm.runInContext('synapticNocturne.stats()',env);
  assert.ok(s.connected&&s.growths.length<=2&&s.activePulses<=36&&s.connections<=s.cells+3&&s.layerPixels<=4200000);
  if(t%300===0){console.log(w+'x'+h+' time='+t+' generations='+s.generation+' possible='+s.possible);if(prev>=0)assert.ok(s.generation>prev,'creation stalled across five minutes');prev=s.generation}
 }
}
console.log('PASS one simulated hour each');
