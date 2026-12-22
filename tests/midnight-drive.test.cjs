const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const dir=require('node:path').join(__dirname,'..','public','relax','play');
const read=f=>fs.readFileSync(require('node:path').join(dir,f),'utf8');
const frame=[],ops=[],listeners={};
const gradient={addColorStop(){}};
const ctx=new Proxy({createRadialGradient:()=>gradient,createLinearGradient:()=>gradient,measureText:()=>({width:60})},{get(o,k){if(k in o)return o[k];return (...a)=>{if(!a.some(n=>typeof n==='number'&&!Number.isFinite(n))){if(['lineTo','fillText','quadraticCurveTo','bezierCurveTo','arc','fillRect','drawImage'].includes(k))ops.push([k,...a]);return}throw Error('nonfinite '+k+' '+a)}}});
const element=(id='')=>{
 const e={id,tagName:'BUTTON',attributes:{},style:{},classList:{add(){},remove(){},toggle(){}},children:[],hidden:true,value:id==='track'?'0':'23',paused:true,
 setAttribute(k,v){this.attributes[k]=v},removeAttribute(k){delete this.attributes[k]},getAttribute(k){return this.attributes[k]},
 addEventListener(k,v){(listeners[id+':'+k]??=[]).push(v)},getContext:()=>ctx,getBoundingClientRect:()=>({width:land.innerWidth,height:land.innerHeight,left:0,top:0}),
 hasPointerCapture:()=>false,setPointerCapture(){},replaceChildren(){},append(){},appendChild(){},querySelector(){return null},querySelectorAll(){return []},contains(){return false},focus(){},load(){}};
 if(id==='track'){e.options=Array.from({length:16},(_,i)=>({text:'Sound '+i,textContent:'Sound '+i}));Object.defineProperty(e,'selectedOptions',{get(){return [e.options[+e.value]]}})}
 return e;
};
const els={};const M=Object.create(Math);M.random=()=>.38;
const land=vm.createContext({Math:M,console,performance:{now:()=>0},innerWidth:1280,innerHeight:720,devicePixelRatio:1,matchMedia:()=>({matches:false,addEventListener(){}}),Audio:class{constructor(){return element('audio-file')}},
 document:{hidden:false,body:element('body'),getElementById:id=>els[id]??=element(id),querySelector:()=>null,createElement:()=>element(),addEventListener(){}},
 requestAnimationFrame:f=>{frame[0]=f;return 1},setTimeout:()=>1,clearTimeout(){},setInterval(){},addEventListener(){},Path2D:class{moveTo(){} bezierCurveTo(){} quadraticCurveTo(){} lineTo(){} closePath(){}},localStorage:{getItem:()=>null,setItem(){}},});
land.window=land;
const run=s=>vm.runInContext(s,land);
for(const f of ['starlit-highway.js','cosmic-web.js','lone-star-night.js','halloween-night.js','christmas-night.js','living-valley.js','synaptic-nocturne.js'])run(read(f));
run(read('index.html').match(/<script>\s*([\s\S]*?)<\/script>/)[1]);
assert.equal(run('world'),0);assert.equal(run('sketchOn||paletteDrift||sounding'),false);
run("let audioHits=0;rippleSound=()=>audioHits++;$('autoSketch').onclick();sim=2;tickSketch()");
assert.ok(run('sketch&&riverMarks.length&&ripples.length'));
run('for(let j=0;j<90;j++){sim+=.1;tickSketch()}');
assert.equal(run('audioHits'),0);
assert.equal(run('sketch'),null);
run("mix(3,0,9);$('paletteDrift').onclick();sim=paletteAt;animate(20)");
assert.equal(run('world'),3);assert.equal(run("+$('track').value"),9);assert.notEqual(run('pal'),0);
run('const pBefore=pal;cycleMode="playlist";sim=paletteAt;animate(40)');
assert.equal(run('pal===pBefore'),true);
run('cycleMode="";still();const ageBefore=highwayAge;const simBefore=sim;animate(60)');
assert.equal(run('ageBefore===highwayAge && simBefore===sim && !sketch'),true);
run('still();const ageUnpaused=highwayAge;animate(80)');
assert.equal(run('highwayAge>ageUnpaused'),true);
for(let w=0;w<10;w++){
 run('mix('+w+',0,9);sim=sketchAt+.1;tickSketch();sim+=.20;tickSketch();draw()');
 assert.equal(run('audioHits'),0);
 assert.ok(run('sketch.last'));
 run('sim=paletteAt;animate(last+20)');
 assert.equal(run('world'),w);assert.equal(run("+$('track').value"),9);assert.notEqual(run('pal'),0);
}
run('mix(3,0,9);innerWidth=390;innerHeight=844;resize();');
for(const layer of ['water','skyMotion']){
 const signatures=[];
 for(const frame of [5,8,12]){
  ops.length=0;run('starlitHighway.'+layer+'(g,W,H,'+frame+',1)');
  assert.ok(ops.length>20);
  signatures.push(JSON.stringify(ops));
 }
 assert.equal(new Set(signatures).size,3);
}
run('mix(4,1,10);cosmicWeb.clear()');
const cosmicFrames=[];
for(const t of [5,12,28]){
 ops.length=0;run('cosmicWeb.draw(g,'+t+')');cosmicFrames.push(JSON.stringify(ops));
}
assert.equal(new Set(cosmicFrames).size,3);
ops.length=0;run('cosmicWeb.draw(g,29.45)');
const calm=ops.length;
ops.length=0;run('cosmicWeb.tap(W*.49,H*.57,29);cosmicWeb.draw(g,29.45)');
assert.ok(ops.length>=calm+22,'Tap should preserve its distinct burst and traveling wave');
ops.length=0;run('cosmicWeb.draw(g,37.2)');
const expired=ops.length;
ops.length=0;run('cosmicWeb.clear();cosmicWeb.draw(g,37.2)');
assert.equal(ops.length,expired,'Tap particles, waves, and Afterglow should all expire');
assert.equal(run("$('autoShift').hidden || $('shiftNow').hidden"),false);
assert.equal(run("$('autoShift').getAttribute('aria-pressed')"),'false');
const cosmicStamp=()=>{ops.length=0;run('cosmicWeb.draw(g,50)');return JSON.stringify(ops);};
const originalWeb=cosmicStamp();
run("$('shiftNow').onclick()");
assert.equal(run("cosmicWeb.shifting() && $('shiftNow').disabled"),true);
run('cosmicWeb.step(3.25)');
const midWave=cosmicStamp();
assert.notEqual(midWave,originalWeb,'The wave should change actual drawn curves, not just a label');
ops.length=0;run('cosmicWeb.draw(g,53.45)');
const midWaveCalm=ops.length;
ops.length=0;run('cosmicWeb.tap(W*.49,H*.57,53);cosmicWeb.draw(g,53.45)');
assert.ok(ops.length>=midWaveCalm+22,'Tap burst survives the dimensional wave');
run('cosmicWeb.clear();still();');
const pausedWeb=cosmicStamp();
run('for(let j=0;j<100;j++)animate(last+25)');
assert.equal(cosmicStamp(),pausedWeb,'Pause freezes the same wave, even with simulated frame updates');
run('still();for(let j=0;j<140;j++)animate(last+25)');
assert.equal(run("cosmicWeb.shifting() || $('shiftNow').disabled"),false);
const newWeb=cosmicStamp();assert.notEqual(newWeb,originalWeb,'New connections persist once the wave finishes');
run("$('autoShift').onclick();for(let j=0;j<360;j++)animate(last+50)");
assert.equal(run("$('autoShift').getAttribute('aria-pressed')"),'true');
assert.equal(run('cosmicWeb.shifting()'),true,'A second wave is triggered by active time');
run("const cPaused=cosmicWeb.shifting(); mix(2,1,10); for(let j=0;j<160;j++)animate(last+50)");
assert.equal(run("cPaused && cosmicWeb.shifting() && $('autoShift').hidden && $('shiftNow').hidden"),true);
run("mix(4,0,10);for(let j=0;j<140;j++)animate(last+50)");
assert.equal(run('cosmicWeb.shifting()'),false,'Returning to the world resumes its wave');
assert.notEqual(cosmicStamp(),newWeb,'Later shifts produce another layout');
run("for(let j=0;j<300;j++)animate(last+50)");
assert.equal(run('cosmicWeb.shifting()'),true,'Auto Shift repeats without a second click');
run("$('autoShift').onclick();for(let j=0;j<590;j++)animate(last+50)");
assert.equal(run("!cosmicWeb.shifting() && !cosmicAuto && !sounding && +$('track').value===10"),true,'Disabling auto leaves the selected sound untouched');
run('mix(3,0,9)');
assert.equal(run("$('turnout').hidden"),false);
assert.ok(run('starlitHighway.sceneBeats(15).rain>.9'));
assert.equal(run('starlitHighway.sceneBeats(25).rain'),0);
assert.ok(run('starlitHighway.sceneBeats(39).tunnel>.9'));
assert.ok(run('starlitHighway.sceneBeats(49).bridge>.9&&starlitHighway.sceneBeats(49).tunnel===0'));
assert.equal(run('starlitHighway.sceneBeats(70).bridge'),0);
assert.ok(run('starlitHighway.sceneBeats(183).tunnel>.9'),'Vignettes repeat along the route');
for(const dims of [[390,844],[844,390]]){
 run('innerWidth='+dims[0]+';innerHeight='+dims[1]+';resize()');
 const frames=[];
 for(const t of [15,39,49,70]){
  ops.length=0;run('highwayAge='+t+';draw()');frames.push(JSON.stringify(ops));
 }
 assert.equal(new Set(frames).size,4);
}
run('innerWidth=390;innerHeight=844;resize();highwayAge=49');
run("$('turnout').onclick();for(let j=0;j<119;j++)animate(last+50)");
assert.equal(run("starlitHighway.parkAmount()===1 && $('turnout').textContent==='Resume drive'"),true);
run('const stoppedAt=highwayAge,skyOld=highwaySkyAge;animate(last+50)');
assert.equal(run('stoppedAt===highwayAge && highwaySkyAge>skyOld && !sounding'),true,'Only travel stops at the overlook');
assert.ok(ops.some(x=>x[0]==='fillText'&&x[1].includes('O V E R L O O K')));
ops.length=0;run('draw()');assert.ok(ops.some(x=>x[0]==='fillText'&&x[1]==='PARK'));
run("still();animate(last+50)");assert.equal(run("$('turnout').disabled&&starlitHighway.parkAmount()===1"),true);
run("still();$('turnout').onclick();for(let j=0;j<109;j++)animate(last+50)");
assert.equal(run('starlitHighway.parkAmount()===0 && highwayAge>stoppedAt'),true);
run('mix(4,0,9)');
assert.equal(run("$('turnout').hidden"),true);
run('mix(3,0,9)');
assert.equal(run("$('autoTurnout').getAttribute('aria-pressed')"),'false');
run("$('autoTurnout').onclick();let sampleDrive=0;for(let j=0;j<630;j++)sampleDrive+=.1*starlitHighway.roll(.1,sampleDrive)");
assert.equal(run("starlitHighway.isPullout()"),false,'Give the drive at least a minute');
run("for(let j=0;j<15;j++)sampleDrive+=.1*starlitHighway.roll(.1,sampleDrive);animate(last+30)");
assert.equal(run("starlitHighway.isPullout() && $('turnout').textContent==='Resume drive'"),true);
run("for(let j=0;j<53;j++)starlitHighway.roll(.1,sampleDrive);draw()");
assert.equal(run('starlitHighway.parkAmount()'),1);
ops.length=0;run('draw()');
run('for(let j=0;j<42;j++)starlitHighway.roll(.1,sampleDrive)');
ops.length=0;run('draw()');
const birdsNow=ops.filter(o=>o[0]==='quadraticCurveTo').length;
const starsNow=JSON.stringify(ops.filter(o=>o[0]==='arc').slice(-200));
run('for(let j=0;j<95;j++)starlitHighway.roll(.1,sampleDrive)');
ops.length=0;run('draw()');
assert.notEqual(JSON.stringify(ops.filter(o=>o[0]==='arc').slice(-200)),starsNow,'The sky continues moving while the car is parked');
assert.ok(birdsNow>=ops.filter(o=>o[0]==='quadraticCurveTo').length+10,'Five birds have animated wings over the lookout');
assert.equal(run('cosmicWeb.shifting()'),false,'The lookout’s sky does not alter the standalone Cosmic Web');
run("for(let j=0;j<155;j++)starlitHighway.roll(.1,sampleDrive)");
assert.equal(run("starlitHighway.isPullout()"),true,'Leave time to enjoy the lookout');
run("for(let j=0;j<92;j++)starlitHighway.roll(.1,sampleDrive);animate(last+30)");
assert.equal(run("starlitHighway.isPullout()"),false,'The overlook automatically gives way to the drive');
run("$('autoTurnout').onclick();for(let j=0;j<800;j++)starlitHighway.roll(.1,sampleDrive)");
assert.equal(run("!starlitHighway.isPullout() && !sounding && $('autoTurnout').getAttribute('aria-pressed')==='false'"),true);
run('mix(4,0,9)');assert.equal(run("$('autoTurnout').hidden"),true);
run('mix(3,0,9)');
const measures=[];
for(const t of [5,26,49,79,119,155]){
 ops.length=0;run('highwayAge='+t+';draw()');measures.push(ops.length);
}
assert.ok(new Set(measures).size>4);
assert.equal(run('W===390 && H===844 && !sounding'),true);
run("mix(4,0,10); $('deepField').onclick(); for(let i=0;i<60;i++) animate(last+50)");
assert.equal(run("cosmicWeb.depthView().strength===0 && $('deepField').getAttribute('aria-pressed')==='false' && +$('track').value===10 && !sounding"),true);
run("$('deepField').onclick(); for(let i=0;i<60;i++) animate(last+50); const onView=cosmicWeb.depthView()");
assert.equal(run("onView.strength===1 && Math.abs(onView.x)<.015 && !onView.gliding"),true);
run("$('autoShift').onclick(); for(let i=0;i<490;i++) animate(last+50)");
assert.equal(run("cosmicWeb.depthView().gliding && cosmicWeb.depthView().push>.22 && Math.abs(cosmicWeb.depthView().x)<.12"),true);
run("still();const pausedDeep=JSON.stringify(cosmicWeb.depthView()); for(let i=0;i<300;i++) animate(last+50)");
assert.equal(run("JSON.stringify(cosmicWeb.depthView())===pausedDeep && $('shiftNow').disabled"),true);
run("still();$('autoShift').onclick(); for(let i=0;i<390;i++) animate(last+50)");
assert.equal(run("!cosmicWeb.depthView().gliding && cosmicWeb.depthView().push===.1 && +$('track').value===10"),true);
run("const skyOnly=createCosmicWeb({transparentBackdrop:true});skyOnly.setDepth(true);skyOnly.base(g,W,H,1);skyOnly.setAuto(true);for(let i=0;i<500;i++)skyOnly.step(.05)");
assert.equal(run("skyOnly.depthView().strength===0 && !skyOnly.depthView().gliding"),true);
run("mix(3,0,9)");
assert.equal(run("$('deepField').hidden"),true);
run("mix(4,0,10);cosmicWeb.clear(); const echoStart=sim; cosmicWeb.tap(0,0,sim);");
assert.equal(run('cosmicWeb.echoCount()'),0,'Empty space does not trigger a distant relay');
run("cosmicWeb.tap(.49*W,.57*H,sim,{echo:false})");
assert.equal(run('cosmicWeb.echoCount()'),0,'Silent Auto Sketch taps do not trigger relays');
run("cosmicWeb.tap(.49*W,.57*H,sim);");
assert.equal(run('cosmicWeb.echoCount()'),1,'A real tap near a bright hub queues one relay');
ops.length=0;run('cosmicWeb.draw(g,echoStart+5.2)');
assert.ok(ops.some(o=>o[0]==='arc'&&o[3]===2.1),'A distant hub actually lights up after the relay reaches it');
run("for(let i=0;i<10;i++)cosmicWeb.tap(.49*W,.57*H,echoStart+.1);");
assert.equal(run('cosmicWeb.echoCount()'),3,'Rapid tapping stays bounded');
run('cosmicWeb.draw(g,echoStart+8)');assert.equal(run('cosmicWeb.echoCount()'),0,'Relays expire without building up');
run("cosmicWeb.tap(.49*W,.57*H,sim); mix(3,0,9);");
assert.equal(run("cosmicWeb.echoCount()===0 && !sounding"),true,'No relays leak into Highway or start audio');
run("mix(4,0,10); $('tidalFold').onclick();");
assert.equal(run("cosmicWeb.foldProgress()===0 && $('tidalFold').disabled && !$('lightMigration').hidden && !sounding"),true);
run("for(let i=0;i<142;i++)animate(last+50)");
assert.ok(run("cosmicWeb.foldProgress()>.31 && !cosmicWeb.shifting()"),'Fold is independent of Quantum Drift');
ops.length=0;run("cosmicWeb.draw(g,sim)");
assert.ok(ops.some(o=>o[0]==='arc'&&o[3]===2.25),'The wave brightens the tiny hubs');
run("still(); const heldFold=cosmicWeb.foldProgress(); for(let i=0;i<60;i++)animate(last+50)");
assert.equal(run("cosmicWeb.foldProgress()===heldFold && $('tidalFold').disabled"),true);
run("still(); for(let i=0;i<310;i++)animate(last+50);");
assert.equal(run("cosmicWeb.foldProgress()===null && !$('tidalFold').disabled && +$('track').value===10"),true);
run("$('lightMigration').onclick(); for(let i=0;i<40;i++)animate(last+50);");
assert.ok(run("cosmicWeb.migrationView().enabled && cosmicWeb.migrationView().routes>=3 && cosmicWeb.migrationView().routes<=5 && $('lightMigration').textContent.endsWith('on')"),'An opt-in migration branches across a bounded set of routes');
ops.length=0;run("cosmicWeb.draw(g,sim)");
assert.ok(ops.some(o=>o[0]==='arc'&&o[3]===2.05),'Migration paints a traveling lead point');
run("still(); const heldMigration=cosmicWeb.migrationView().age;for(let i=0;i<60;i++)animate(last+50)");
assert.equal(run("cosmicWeb.migrationView().age===heldMigration"),true);
run("still();$('lightMigration').onclick();for(let i=0;i<40;i++)animate(last+50)");
assert.equal(run("!cosmicWeb.migrationView().enabled && cosmicWeb.migrationView().routes===0 && !sounding"),true);
run("mix(3,0,9);skyOnly.setMigration(true);");
assert.equal(run("$('tidalFold').hidden && $('lightMigration').hidden && !skyOnly.startFold() && !skyOnly.migrationView().enabled"),true);
run("mix(4,1,10);");
const nebulaPositions=()=>{ops.length=0;run("cosmicWeb.draw(g,sim)");return JSON.stringify(ops.filter(o=>o[0]==='drawImage').map(o=>o.slice(2)));};
const mistBefore=nebulaPositions();assert.equal(JSON.parse(mistBefore).length,3);
run("for(let i=0;i<150;i++)animate(last+50)");
const mistMoved=nebulaPositions();assert.notEqual(mistBefore,mistMoved,'The three mist layers really change position');
run("still(); for(let i=0;i<200;i++)animate(last+50)");assert.equal(nebulaPositions(),mistMoved,'Reduced and paused motion freeze background drift');
run("still()");ops.length=0;run("skyOnly.draw(g,sim)");assert.equal(ops.some(o=>o[0]==='drawImage'),false,'Standalone background does not bleed into the Highway sky');
console.log('PASS: Cached nebula layers drift, pause, and remain standalone.');
console.log('PASS: Tidal Fold travels independently of Quantum Drift; opt-in Light Migration branches, pauses, and clears.');
console.log('PASS: Afterglow hub-only relay, destination bloom, bounded lifetime and clean scene handoff.');
console.log('PASS: Deep Field opt-out, automatic glide, pause/resume, audio selection and separate Highway sky.');
console.log('PASS: all ten worlds render and rotate palette; Auto Sketch paints silently; playlist guard, pause/resume, phone canvas, the three highway vignettes, and repeatable pause-safe Cosmic Web shifts.');

run("mix(4,1,15)");
assert.equal(run("fileTracks.get(15).src==='where-starlight-returns.mp3' && fileTracks.get(10).src==='cosmic-web.mp3' && +$('track').value===15 && !sounding"),true,'The new Soundscape is separate and never autoplays');

run("mix(3,0,9); starlitHighway.startDrive();");
assert.equal(run("starlitHighway.flightView().age"),null,'A flyby does not start as soon as the scene opens');
run("for(let i=0;i<160;i++)starlitHighway.roll(.1,15)");
assert.equal(run("starlitHighway.flightView().age"),null,"A flight waits for the shower to lighten");
run("starlitHighway.startDrive();for(let i=0;i<165;i++)starlitHighway.roll(.1,0)");
assert.ok(run("starlitHighway.flightView().age>4 && starlitHighway.flightView().age<5.1"));
ops.length=0;run("starlitHighway.nightFlight(g,W,H)");
assert.ok(ops.some(o=>o[0]==='arc'&&o[3]>=.72),'Aircraft lights are rendered');
ops.length=0;run("starlitHighway.nightFlight(g,W,H,1,true)");
assert.ok(ops.some(o=>o[0]==='lineTo')&&ops.every(o=>o[2]>H_LOOKUP()),'Reflections draw underneath the horizon');
function H_LOOKUP(){return run('H*.55');}
run("for(let i=0;i<70;i++)starlitHighway.roll(.1,18)");
ops.length=0;run("starlitHighway.nightFlight(g,W,H)");
assert.ok(ops.some(o=>o[0]==='lineTo'),'Trails remain after both aircraft exit');
run("for(let i=0;i<200;i++)starlitHighway.roll(.1,18)");
assert.equal(run("starlitHighway.flightView().age"),null,'Trails fully dissipate before the next rare flight');
run("still();const heldFlight=starlitHighway.flightView().time;for(let i=0;i<20;i++)animate(last+50)");
assert.equal(run("starlitHighway.flightView().time===heldFlight && !sounding"),true);
console.log('PASS: Night Flight crosses with two lights, reflects below the horizon, trails linger and clear, and motion pauses without audio.');

run("if(freeze)still(); if(sketchOn)$('autoSketch').onclick(); mix(8,0,0); if(!worldweaverEnabled)$('worldweaver').onclick(); $('autoSketch').onclick();");
run("for(let i=0;i<236;i++){sim+=.1;tickSketch()}");
assert.equal(run("livingValley.inspect().auto.filter(s=>s.span>.90&&s.points>20).length"),2,'Auto Sketch fills both portrait and landscape-width ridgeline layers');
assert.ok(run("livingValley.inspect().birds>0 && !sounding"));
run("still();const valleyPaused=livingValley.inspect().points;for(let i=0;i<20;i++)animate(last+50)");
assert.equal(run("livingValley.inspect().points===valleyPaused && freeze"),true);
run("still();$('worldweaver').onclick(); livingValley.clear();for(let i=0;i<94;i++){sim+=.1;tickSketch()}");
assert.equal(run("livingValley.inspect().landscapePoints"),0,'Worldweaver off keeps the quiet light trace and plants no terrain');
assert.ok(run("livingValley.inspect().points>0 && !sounding"));
console.log('PASS: Living Valley draws two full-width layers, grows groves and birds, holds the paused landscape, and honors Worldweaver off.');

run("if(freeze)still(); if(sketchOn)$('autoSketch').onclick();mix(8,0,0);if(!worldweaverEnabled)$('worldweaver').onclick();livingValley.clear();");
assert.equal(run("livingValley.creekAt({x:W*.5,y:H*.2})"),false);
assert.equal(run("livingValley.creekAt({x:W*.5,y:H*.72})"),true);
run("let creekPrev=null; for(let i=0;i<=18;i++){creekPrev=livingValley.addCreek(991,{x:W*(.04+i*.05),y:H*(.74+.12*i/18+.038*Math.sin(i/2))},creekPrev,sim+i*.08,i===18)}");
assert.ok(run("livingValley.inspect().creeks[0].span>.89 && livingValley.inspect().landscapePoints===0"),'A low stroke makes a full creek, not a ridge');
ops.length=0;run("livingValley.draw(g,sim+2.5)");
const c1=JSON.stringify(ops.filter(o=>o[0]==='lineTo'));
ops.length=0;run("livingValley.draw(g,sim+3)");
const c2=JSON.stringify(ops.filter(o=>o[0]==='lineTo'));
assert.notEqual(c1,c2,'Highlights visibly travel along the water');
run("livingValley.draw(g,sim+24)");
assert.equal(run("livingValley.inspect().creeks.length"),0,'Finished creeks fade');
run("$('worldweaver').onclick()");
assert.equal(run("livingValley.creekAt({x:W*.5,y:H*.82})"),false,'Worldweaver off leaves the original light trail');
console.log('PASS: Moon Creek is an opt-in low gesture, shimmers, retains full width, and fades.');


// Synaptic Nocturne preserves prior numeric IDs and integrates the normal player.
run('mix(9,1,15);synapticNocturne.enter(sim)');
assert.equal(run("worlds.length===10 && worlds[8]==='Living Valley' && worlds[9]==='Synaptic Nocturne'"),true);
assert.equal(run("driftWorlds.length===10 && driftWorlds.includes(9)"),true);
assert.equal(run("valid({world:9,pal:1,sound:15,hold:180})"),true);
for(let j=0;j<20;j++){
 const set=new Set();
 run('driftWorldDeck.length=0');
 let prev=-1;
 for(let k=0;k<10;k++){const i=run('drawDriftChoice(driftWorldDeck,driftWorlds,'+prev+')');assert.ok(!set.has(i));set.add(i);prev=i}
 assert.equal(set.size,10);
 assert.ok(set.has(9));
}
for(const [w,h] of [[390,844],[844,390],[1280,720]]){
 run('innerWidth='+w+';innerHeight='+h+';resize()');
 assert.ok(run('synapticNocturne.stats().cells>=7 && synapticNocturne.stats().connections>=synapticNocturne.stats().cells-1'));
 run('synapticNocturne.tap(W*.28,H*.15,sim)');
 assert.ok(run('synapticNocturne.stats().activePulses>0'));
 const signatures=[];
 for(let j=0;j<8;j++){ops.length=0;run('sim+=.30;synapticNocturne.draw(g,sim)');signatures.push(JSON.stringify(ops))}
 assert.ok(new Set(signatures).size>4);
 run('var trailLast=null;for(let j=0;j<600;j++){trailLast=synapticNocturne.addTrail(2,.6,{x:W*(.1+(j%60)/80),y:H*.42},trailLast,sim+j*.01)}');
 assert.ok(run('synapticNocturne.stats().traces<=132 && synapticNocturne.stats().activePulses<=36'));
 run('synapticNocturne.clear()');
 assert.equal(run('synapticNocturne.stats().activePulses+synapticNocturne.stats().traces'),0);
}
run('mix(9,2,15);if(!freeze)still()');const pausedSyn=run('sim');
run('for(let j=0;j<80;j++)animate(last+40)');
assert.equal(run('sim'),pausedSyn);
run('if(freeze)still();mix(0,0,15);mix(9,1,15)');
assert.equal(run("synapticNocturne.stats().activePulses+synapticNocturne.stats().traces"),0);
assert.equal(run("+$('track').value"),15);
console.log("PASS: Synaptic Nocturne, all ten-world shuffle rounds, original IDs, palettes, portrait/landscape, bounded signals and gestures, pause/re-entry.");

// Christmas world: staged front-window light, deterministic cycle, portrait/landscape and pause.
run('mix(7,0,9);christmasNight.enter(100)');
assert.equal(run('christmasNight.windowBeat(100)'),0);
assert.ok(run('christmasNight.windowBeat(111)>.25 && christmasNight.windowBeat(111)<.8'));
assert.equal(run('christmasNight.windowBeat(120)'),1);
assert.equal(run('christmasNight.windowBeat(135)'),0);
assert.equal(run('christmasNight.windowBeat(162)'),1);
for(const [w,h] of [[390,844],[844,390],[1280,720]]){
 run('innerWidth='+w+';innerHeight='+h+';resize();christmasNight.enter(100)');
 for(const tm of [100,111,120,131,140]){
  ops.length=0;run('christmasNight.draw(g,'+tm+')');assert.ok(ops.length>100);
 }
}
run('sim=120;christmasNight.enter(100);if(!freeze)still();');
const pausedXmas=run('sim');
run('for(let j=0;j<80;j++)animate(last+40)');
assert.equal(run('sim'),pausedXmas);
run('if(freeze)still();mix(0,0,9);mix(7,0,9);');
assert.equal(run('christmasNight.windowBeat(sim)'),0);
assert.equal(run("+$('track').value"),9);
console.log('PASS: Christmas window reveal, depth snow, mobile layouts, pause and clean re-entry.');



// A new synapse grows between two unconnected nodes, leaves a cleft, and
// transfers once; additional disjoint pairs and idea-lights are bounded.
for(const [w,h] of [[390,844],[844,390],[1280,720]]){
 run('innerWidth='+w+';innerHeight='+h+';resize();mix(9,1,15);synapticNocturne.enter(100);synapticNocturne.draw(g,100)');
 assert.ok(run('synapticNocturne.stats().possible>0'));
 assert.equal(run('synapticNocturne.stats().growth'),null);
 run('synapticNocturne.draw(g,104)');
 const start=run('synapticNocturne.stats().growth');
 assert.equal(start.stage,'growing');assert.equal(start.a,0);assert.ok(start.gap>1);
 run('synapticNocturne.draw(g,108)');
 const mid=run('synapticNocturne.stats().growth');
 assert.equal(mid.stage,'growing');assert.ok(mid.a>0&&mid.a<1&&mid.b>0&&mid.b<1);
 run('synapticNocturne.draw(g,111.7)');
 const formed=run('synapticNocturne.stats().growth');
 assert.equal(formed.stage,'formed');assert.equal(formed.a,1);assert.equal(formed.b,1);assert.equal(formed.arrived,false);
 run('synapticNocturne.draw(g,113.1)');
 const transfer=run('synapticNocturne.stats().growth');
 assert.equal(transfer.stage,'transfer');assert.ok(transfer.signal>0&&transfer.signal<1);
 run('synapticNocturne.draw(g,115)');
 assert.equal(run('synapticNocturne.stats().growth.arrived'),true);
 assert.ok(run('synapticNocturne.stats().ideaClusters>0'));
 let gstate=run('synapticNocturne.stats().growths');
 assert.equal(new Set(gstate.flatMap(e=>e.pair)).size,gstate.length*2,'active pairs use distinct cells');
 const same=JSON.stringify(run('synapticNocturne.stats().growths'));
 run('synapticNocturne.draw(g,115)');
 assert.equal(JSON.stringify(run('synapticNocturne.stats().growths')),same);
 run('synapticNocturne.draw(g,128)');
 assert.equal(run('synapticNocturne.stats().growth.stage'),'fading');
 run('synapticNocturne.draw(g,131)');
 assert.ok(run('synapticNocturne.stats().growths.every(e=>e.age<26.1)'));
 for(let j=0;j<80;j++){run('synapticNocturne.draw(g,'+(132+j*.72)+')');assert.ok(run('synapticNocturne.stats().growths.length<=2 && synapticNocturne.stats().ideaClusters<=8 && synapticNocturne.stats().activePulses<=36'));}
 run('synapticNocturne.clear()');assert.equal(run('synapticNocturne.stats().growths.length+synapticNocturne.stats().ideaClusters'),0);
}
console.log('PASS: staged growth, disjoint new pairs, visible clefts, transfer particles, idea clusters, fade, bounded repeat and deterministic redraw across viewports.');


// Evolving focal cells: a newly formed junction becomes a persistent body,
 // a retired one fades, and the cached graph remains bounded and connected.
for(const [w,h] of [[390,844],[844,390],[1280,720]]){
 run('innerWidth='+w+';innerHeight='+h+';resize();mix(9,1,15);synapticNocturne.enter(100);synapticNocturne.draw(g,100)');
 const initial=run('synapticNocturne.stats().cells');
 run('synapticNocturne.draw(g,104);synapticNocturne.draw(g,108);synapticNocturne.draw(g,112);synapticNocturne.draw(g,115)');
 assert.equal(run('synapticNocturne.stats().generation'),1);
 const junction=run('synapticNocturne.stats().junction');
 assert.ok(junction.x>=0&&junction.x<=w&&junction.y>=0&&junction.y<=h);
 assert.ok(Math.hypot(junction.x-junction.oldX,junction.y-junction.oldY)>5);
 assert.equal(run('synapticNocturne.stats().bodyIds.filter(id=>id===1).length'),1);
 assert.equal(run('synapticNocturne.stats().transition'),0);
 run('synapticNocturne.draw(g,118)');
 assert.ok(run('synapticNocturne.stats().transition>0 && synapticNocturne.stats().transition<1'));
 const state=JSON.stringify(run('synapticNocturne.stats()'));
 run('synapticNocturne.draw(g,118)');
 assert.equal(JSON.stringify(run('synapticNocturne.stats()')),state);
 for(let j=0;j<330;j++){
  run('synapticNocturne.draw(g,'+(122+j*1.5)+')');
  assert.ok(run('synapticNocturne.stats().connected && synapticNocturne.stats().cells==='+initial+' && synapticNocturne.stats().connections<=synapticNocturne.stats().cells+3 && synapticNocturne.stats().layerPixels<=4200000 && synapticNocturne.stats().growths.length<=2 && synapticNocturne.stats().activePulses<=36'));
 }
 assert.ok(run('synapticNocturne.stats().generation>=6'),'many successive generations in each orientation');
}
console.log('PASS: actual junction becomes a persistent cell; previous cells retire, cached transitions and graph remain bounded over 8 minutes per viewport.');
