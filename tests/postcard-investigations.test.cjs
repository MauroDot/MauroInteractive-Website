const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const root=require('node:path').join(__dirname,'../public/postcard-desk/play');
const story=fs.readFileSync(root+'/briar-house.js','utf8'), script=fs.readFileSync(root+'/desk.js','utf8');
const stateKey='mauro-postcard-desk-browser-v1';
const boots = (store) => {
 let focused;
 class E{
   constructor(tag){this.tag=tag;this.children=[];this.props={};this.textContent='';this.isConnected=true;this.classList={add() {}};}
   get lastElementChild(){return this.children.at(-1)}
   setAttribute(k,v){this.props[k]=v;}
   append(...ns){this.children.push(...ns);ns.forEach(n=>{n.parent=this;});}
   insertBefore(n,b){this.children.splice(this.children.indexOf(b),0,n);n.parent=this;}
   replaceChildren(){for(const c of this.children)c.isConnected=false;this.children=[];}
   showModal(){this.open=true;}
   close(){this.open=false;this.onclose?.();}
   remove(){this.parent.children=this.parent.children.filter(n=>n!==this);}
   focus(){focused=this;}
 }
 const game=new E('div'), size=new E('select'), note=new E('p'), body=new E('body');
 const elements={game,textsize:size,'store-note':note};
 const document={body,documentElement:{style:{}},get activeElement(){return focused;},createElement:t=>new E(t),getElementById:id=>elements[id]};
 const box={document,localStorage:{getItem:key=>store[key],setItem:(k,v)=>store[k]=v},deskAudio:{setCase(){},cue(){}}};
 vm.createContext(box);vm.runInContext(story,box);vm.runInContext(script,box);
 const flat=e=>[e,...e.children.flatMap(flat)];
 const find=(name,root=game)=>flat(root).find(x=>x.textContent===name);
 const click=(name,root=game)=>{const b=find(name,root);assert.ok(b,'Missing button: '+name);b.focus();b.onclick();};
 const pick=(i,value)=>{const e=flat(game).find(x=>x.props.name==='q'+i&&x.props.value===value);assert.ok(e);e.onchange();};
 const file=()=>flat(game).find(x=>x.tag==='form').onsubmit({preventDefault(){}});
 return {game,size,body,document,flat,find,click,pick,file};
};
const testModel = () => {
 const box={module:{exports:{}}};vm.createContext(box);vm.runInContext(story,box);vm.runInContext(script,box);
 const {cases,assess,unlocked,restore}=box.module.exports;
 const b=cases['briar-house'], tokens=b.leads.map(l=>l.id);
 assert.equal(b.leads.length,8);assert.equal(b.findings.length,4);
 let orderCount=0;
 const walk=opened=>{
  if(opened.length===tokens.length){orderCount++;return;}
  for(const l of b.leads)if(!opened.includes(l.id)&&unlocked(l,opened))walk([...opened,l.id]);
 };
 walk([]);assert.ok(orderCount>10);assert.equal(assess(b,[]),'incomplete');assert.equal(assess(b,b.answers),'correct');
 for(let i=0;i<b.answers.length;i++){const a=[...b.answers];a[i]=b.questions[i][1].find(([id])=>id!==a[i])[0];assert.equal(assess(b,a),'incorrect');}
 assert.equal(restore(b,{values:b.answers,opened:['coat','bogus'],notes:'memo',solved:true}).solved,false);
 assert.equal(restore(b,{values:b.answers,opened:[...tokens].reverse(),notes:'memo',solved:true}).solved,true);
 assert.equal(restore(cases.wil,{values:['willow','roof','above'],solved:true}).solved,true);
 assert.equal(restore(cases.din,{values:['starling','reflection','opposite'],solved:true}).earlierCompleted,true);
 console.log(orderCount+' valid review orders; verdict, prerequisites, and earlier-save model passed.');
};
testModel();
const old=JSON.stringify({size:200,cases:{din:{values:['starling','reflection','opposite'],solved:true},wil:{values:['willow','roof','above'],solved:true}}});
const store={[stateKey]:old};let r=boots(store);
assert.equal(r.size.value,'200');assert.ok(r.find('Revisit The Lantern at Willow Pier'));assert.ok(r.find('Earlier edition completed. New evidence is ready to review.'));
r.click('Continue The Window on Maple Street');r.click('Compare postcard and photograph');const images=r.flat(r.body).filter(n=>n.tag==='img');assert.equal(images.length,2);assert.ok(images.every(x=>x.props.src.endsWith('.webp')));
assert.equal(r.document.activeElement.textContent,'Compare postcard and photograph');r.click('Close',r.body);assert.equal(r.document.activeElement.textContent,'Compare postcard and photograph');
r.file();assert.ok(r.find('Choose one answer in each group before filing.'));
r.pick(0,'union');r.pick(1,'reflection');r.pick(2,'opposite');r.pick(3,'tailor');r.file();assert.ok(!r.find('The Maple Street clipping'));
r.pick(0,'starling');r.file();assert.ok(r.find('The Maple Street clipping'));r.click('Back to the desk');
r.click('Open The Last Bell at Briar House');assert.ok(!r.find('File your findings'));assert.ok(!r.find('Follow: Trace the coat after the photograph'));
r.click('Follow: Read the sale papers');r.click('Mark reviewed and return');
r.click('Follow: Follow the lane to the clerk’s office');r.click('Mark reviewed and return');assert.ok(!r.find('Follow: Ask about the missing page'));
r.click('Follow: Hear Owen’s side');r.click('Mark reviewed and return');
const box=r.flat(r.game).find(x=>x.tag==='textarea');box.value='Compare red coat and tape.';box.oninput();
r.click('Compare exhibits');assert.ok(r.find('Compare exhibits',r.body));r.click('Close',r.body);
r=boots(store);assert.ok(r.find('Revisit The Window on Maple Street'));assert.ok(r.find('Revisit The Lantern at Willow Pier'));
r.click('Continue The Last Bell at Briar House');assert.ok(r.find('3 of 8 leads reviewed'));assert.equal(r.flat(r.game).find(x=>x.tag==='textarea').value,'Compare red coat and tape.');
for(const title of ['Speak with the Bell sisters','Ask about the missing page','Rebuild the scene','Pin down the four minutes','Trace the coat after the photograph']){
 r.click('Follow: '+title);r.click('Mark reviewed and return');
}
const answers=['mara','calls','lane','parent'];
for(let i=0;i<4;i++)r.pick(i,answers[i]);
r.pick(0,'vera');r.file();assert.ok(!r.find('The Briar House report'));
r.pick(0,'mara');r.file();assert.ok(r.find('How the evidence fits'));assert.equal(r.document.activeElement.textContent,'The Briar House report');
r.click('Back to the desk');r.click('Start over: The Last Bell at Briar House');r.click('Clear this case',r.body);
r=boots(store);assert.ok(r.find('Open The Last Bell at Briar House'));assert.ok(r.find('Revisit The Window on Maple Street'));assert.ok(r.find('Revisit The Lantern at Willow Pier'));assert.equal(r.size.value,'200');
console.log('DOM flows passed: both investigations, wrong findings, evidence comparison/focus, save/resume, and isolated reset.');
