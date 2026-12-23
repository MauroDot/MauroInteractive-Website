'use strict';
// The field recordings and musical performances are CC0 assets, not generated
// oscillators. Procedural scoring decides when they play and how they blend.
window.createValleySoundscape=function(){
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 const musicTracks=[
 {id:'choir',label:'Ethereal choir',url:'audio/choir-loop.mp3',mood:'night'},
 {id:'piano',label:'Sleepy upright piano',url:'audio/landscape/piano.mp3',mood:'day'},
 {id:'evening',label:'Quiet evening piano',url:'audio/landscape/evening.mp3',mood:'day'},
 {id:'drone',label:'Piano clouds',url:'audio/landscape/drone.mp3',mood:'night'}
 ];
 const beds=['wind','leaves','rain','birds','night','crickets','creek'];
 let ac,master,musicBus,natureBus,wildBus,enabled=false,token=0,frame=null,nextMix=0,musicChoice=null,retryMusicAt=0,playToken=0,current=null,incoming=null,deck=[],lastTrack='',musicStatus='Audio off',wolfAt=Infinity,wasNight=false,wolfCount=0,wolf=null;
 const buffers=new Map(),loading=new Map(),loops=new Map(),activeMusic=new Set();let controls={music:.32,nature:.62,wildlife:.54,score:'auto'};
 function bus(value){const g=ac.createGain();g.gain.value=value;return g}
 function initialize(){const C=window.AudioContext||window.webkitAudioContext;if(!C)throw Error('Web Audio is unavailable');ac=new C();master=bus(.9);const limit=ac.createDynamicsCompressor();limit.threshold.value=-8;limit.knee.value=16;limit.ratio.value=8;limit.attack.value=.015;limit.release.value=.38;master.connect(limit).connect(ac.destination);musicBus=bus(controls.music);natureBus=bus(controls.nature);wildBus=bus(controls.wildlife);musicBus.connect(master);natureBus.connect(master);wildBus.connect(master)}
 async function load(id,url){if(buffers.has(id))return buffers.get(id);if(loading.has(id))return loading.get(id);const task=(async()=>{const res=await fetch(url);if(!res.ok)throw Error(id+' '+res.status);const b=await ac.decodeAudioData(await res.arrayBuffer());buffers.set(id,b);return b})().finally(()=>loading.delete(id));loading.set(id,task);return task}
 function source(buffer,output,{loop=false,at=ac.currentTime,offset=0,level=0}={}){const s=ac.createBufferSource(),g=bus(level);s.buffer=buffer;s.loop=loop;s.connect(g).connect(output);s.start(at,offset);return {s,g,at,end:loop?Infinity:at+buffer.duration-offset,dead:false}}
 function kill(v,delay=.09){if(!v||v.dead)return;v.dead=true;let now=ac.currentTime;try{v.g.gain.cancelScheduledValues(now);v.g.gain.setTargetAtTime(0,now,.015);v.s.stop(now+delay)}catch{}v.s.onended=()=>{v.s.disconnect();v.g.disconnect();activeMusic.delete(v)}}
 function level(g,value,time=.45){g.gain.setTargetAtTime(clamp(value),ac.currentTime,time)}
 function mixLevels(f){const warm=1-Math.max(f.snow,(f.snowfall||0)*.85),night=smooth((f.night-.28)/.62),day=1-night,wet=clamp(f.rain),breeze=clamp(f.wind);return {
 wind:(.14+.29*breeze+.08*f.snow)*(1-.18*wet),
 leaves:warm*(.08+.30*breeze)*(1-.43*wet),
 rain:.74*wet,
 birds:day*warm*(.10+.31*Math.exp(-Math.pow((f.day-.29)/.19,2)))*(1-.86*wet),
 night:night*(.20+.08*warm)*(1-.65*wet),
 crickets:night*Math.pow(warm,1.5)*(.17+.18*f.green)*(1-.86*wet),
 creek:(.12+.21*warm+.07*f.bloom)*(1-.25*wet)
 }}
 async function startBeds(gen){await Promise.allSettled(beds.map(async id=>{const b=await load(id,'audio/landscape/'+id+'.mp3');if(!enabled||gen!==token)return;const out=['birds','night','crickets'].includes(id)?wildBus:natureBus;const v=source(b,out,{loop:true,offset:Math.random()*b.duration,level:0});loops.set(id,v)}));if(enabled&&gen===token)document.documentElement.dataset.natureReady=String(loops.size)}
 function scorePick(f){if(controls.score!=='auto')return musicTracks.find(x=>x.id===controls.score)||musicTracks[0];if(!deck.length){deck=[...musicTracks];for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}}let preferred=deck.findIndex(t=>t.id!==lastTrack&&t.mood===(f?.night>.55?'night':'day'));if(preferred<0)preferred=deck.findIndex(t=>t.id!==lastTrack);if(preferred<0)preferred=0;return deck.splice(preferred,1)[0]}
 function updateStatus(){const n=document.getElementById('scoreNow');if(n&&n.textContent!==musicStatus)n.textContent=musicStatus;document.documentElement.dataset.nowMusic=current?.track.id||''}
 async function startTrack(f,gen){if(!enabled||gen!==token||incoming||ac.currentTime<retryMusicAt)return;const id=++playToken,track=scorePick(f);incoming={track,id,pending:true};try{const b=await load(track.id,track.url);if(!enabled||gen!==token||id!==playToken)return;let now=ac.currentTime,fade=Math.min(4.5,b.duration*.22);const v=source(b,musicBus,{level:0});v.track=track;activeMusic.add(v);v.g.gain.setValueAtTime(0,now);v.g.gain.linearRampToValueAtTime(1,now+fade);let fadeOut=Math.max(now+fade,v.end-fade);v.g.gain.setValueAtTime(1,fadeOut);v.g.gain.linearRampToValueAtTime(0,v.end);if(current){const old=current;try{const og=old.g.gain;og.cancelAndHoldAtTime?og.cancelAndHoldAtTime(now):og.cancelScheduledValues(now);og.linearRampToValueAtTime(0,Math.min(old.end,now+fade));old.s.stop(Math.min(old.end,now+fade)+.02)}catch{}old.s.onended=()=>{old.s.disconnect();old.g.disconnect();activeMusic.delete(old);if(old.track.id!==track.id)buffers.delete(old.track.id)}}current=v;v.s.onended=()=>{v.s.disconnect();v.g.disconnect();activeMusic.delete(v);if(current===v){current=null;buffers.delete(track.id)}};lastTrack=track.id;musicChoice=controls.score;musicStatus=track.label;updateStatus()}catch(e){retryMusicAt=ac.currentTime+5;musicStatus='Music unavailable · nature still plays';updateStatus();console.warn('Valley music',track.id,e)}finally{if(id===playToken)incoming=null}}
 async function howl(gen){try{const b=await load('wolf','audio/landscape/wolf.mp3');if(!enabled||gen!==token||!frame||frame.night<.64||document.hidden||controls.wildlife<=0)return;wolf=source(b,wildBus,{level:.38});wolfCount++;document.documentElement.dataset.wolfCount=String(wolfCount);wolf.s.onended=()=>{wolf?.s.disconnect();wolf?.g.disconnect();wolf=null}}catch(e){console.warn('Wolf recording unavailable',e)}}
 function schedule(){if(!enabled||!frame)return;const f=frame,t=ac.currentTime;if(t>=nextMix){nextMix=t+.20;const values=mixLevels(f);for(const [id,v] of loops)level(v.g,values[id]);document.documentElement.dataset.natureMix=JSON.stringify(Object.fromEntries(Object.entries(values).map(([id,v])=>[id,+v.toFixed(3)])));const isNight=f.night>.68;if(isNight&&!wasNight)wolfAt=t+9+Math.random()*16;if(!isNight){wolfAt=Infinity;if(wolf){kill(wolf);wolf=null}}wasNight=isNight;if(isNight&&t>=wolfAt&&!wolf&&!document.hidden){wolfAt=t+75+Math.random()*100;howl(token)}}
 if(!incoming&&(!current||current.end-t<=4.5||musicChoice!==controls.score)&&controls.music>0)startTrack(f,token)}
 let timer=null;
 function setControls(v){const old=controls;controls={...old,...v};if(ac){level(musicBus,controls.music,.12);level(natureBus,controls.nature,.12);level(wildBus,controls.wildlife,.12)}if(enabled&&old.score!==controls.score&&controls.music>0){if(incoming){playToken++;incoming=null}startTrack(frame,token)}}
 async function start(){if(enabled)return true;try{if(!ac)initialize();await ac.resume();if(ac.state!=='running')return false;enabled=true;master.gain.cancelScheduledValues(ac.currentTime);master.gain.setTargetAtTime(.9,ac.currentTime,.025);token++;musicStatus='Preparing the valley…';updateStatus();const g=token;nextMix=0;retryMusicAt=0;wasNight=false;wolfAt=Infinity;startBeds(g);if(controls.music>0)startTrack(frame,g);clearInterval(timer);timer=setInterval(schedule,200);return true}catch(e){console.warn('Valley audio',e);return false}}
 function stop(){if(!ac)return;enabled=false;master.gain.cancelScheduledValues(ac.currentTime);master.gain.setValueAtTime(0,ac.currentTime);token++;playToken++;clearInterval(timer);timer=null;for(const v of loops.values())kill(v);loops.clear();for(const v of activeMusic)kill(v);activeMusic.clear();kill(wolf);current=incoming=wolf=null;wolfAt=Infinity;wasNight=false;musicStatus='Audio off';updateStatus();document.documentElement.dataset.natureReady='0';document.documentElement.dataset.natureMix='{}'}
 function update(f){frame=f}
 window.addEventListener('pagehide',stop);
 return {start,stop,setControls,update,mixLevels}
};
