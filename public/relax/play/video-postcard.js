/* Client-side video postcards. No permissions or uploads. */
window.myceliumRecorder=(()=>{
 "use strict";
 const audioOutputs=new Map();
 let audioSession=null;
 const MAX=60000, MAX_BYTES=36*1024*1024;
 function bridge(ctx,node){
  if(!audioSession||audioSession.links.some(x=>x.ctx===ctx&&x.node===node))return;
  const {mix,bus,links}=audioSession;
  if(ctx===mix){node.connect(bus);links.push({ctx,node,target:bus});return}
  const target=ctx.createMediaStreamDestination();node.connect(target);
  const source=mix.createMediaStreamSource(target.stream);source.connect(bus);
  links.push({ctx,node,target,source});
 }
 function trackAudio(ctx,node){
  if(!ctx||!node)return;
  if(!audioOutputs.has(ctx))audioOutputs.set(ctx,new Set());
  audioOutputs.get(ctx).add(node);
  try{bridge(ctx,node)}catch{}
 }
 function closeAudio(){
  const a=audioSession;audioSession=null;if(!a)return;
  for(const {node,target,source} of a.links){try{node.disconnect(target)}catch{};try{source?.disconnect()}catch{};if(source)for(const t of target.stream.getTracks())t.stop()}
  a.mix.close().catch(()=>{});
 }
 function openAudio(){
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
  const mix=new AC(),bus=mix.createMediaStreamDestination();audioSession={mix,bus,links:[]};
  mix.resume().catch(()=>{});
  for(const [ctx,nodes] of audioOutputs)for(const node of nodes)bridge(ctx,node);
  return bus.stream.getAudioTracks()[0]||null;
 }
 function mount(){
  const sky=document.getElementById('sky'),full=document.getElementById('full'),MR=window.MediaRecorder;
  if(!sky||!full||!MR||!window.HTMLCanvasElement?.prototype.captureStream||!window.HTMLDialogElement)return;
  const button=document.createElement('button');button.type='button';button.textContent='Record';
  button.setAttribute('aria-haspopup','dialog');full.after(button);
  const dialog=document.createElement('dialog');dialog.setAttribute('aria-label','Video postcard');
  dialog.style.cssText='box-sizing:border-box;width:min(calc(100% - 24px),455px);max-height:92dvh;overflow:auto;padding:20px;border:1px solid #ac76cc;border-radius:17px;color:#fff4ff;background:#171022';
  dialog.innerHTML='<h2 style="margin:0 0 9px">Video postcard</h2><p>Record up to one minute of this world, including your taps and trails. The controls, microphone and camera aren’t recorded.</p><label style="padding:0"><input style="width:auto" type="checkbox" data-sound> Include generated tones and effects</label><p style="opacity:.78;font-size:.9em">Music tracks and the welcome voice aren’t exported. Switching tabs stops the recording.</p><p data-status role="status" aria-live="polite"></p><video data-preview controls playsinline preload="metadata" hidden style="width:100%;max-height:45dvh"></video><div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px"><button type="button" data-start>Start recording</button><button type="button" data-save hidden>Save video</button><button type="button" data-share hidden>Share video</button><button type="button" data-close>Close</button></div>';
  document.body.append(dialog);
  const stopOverlay=document.createElement('button');stopOverlay.type='button';stopOverlay.hidden=true;stopOverlay.textContent='● Stop recording';
  stopOverlay.style.cssText='position:fixed;z-index:12;top:calc(12px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);background:#391329;color:#fff4ff;border-color:#e995be;pointer-events:auto;white-space:nowrap';
  document.body.append(stopOverlay);
  const at=s=>dialog.querySelector('[data-'+s+']');
  const preview=at('preview'),status=at('status'),start=at('start'),save=at('save'),share=at('share'),sound=at('sound');
  if(!(window.AudioContext||window.webkitAudioContext))sound.closest('label').hidden=true;
  let run=null,last=null;
  function name(){return 'Midnight-Mycelium-'+(new Date()).toISOString().replace(/[:.]/g,'-')+'.'+last.ext}
  function shareFile(){return new File([last.blob],name(),{type:last.blob.type})}
  function present(){
   const has=!!last;preview.hidden=save.hidden=!has;
   if(has&&preview.src!==last.url)preview.src=last.url;
   let ok=false;try{ok=has&&!!navigator.canShare?.({files:[shareFile()]})}catch{}
   share.hidden=!ok;
  }
  function open(){present();if(!dialog.open)dialog.showModal()}
  function clearVideoSession(r){
   clearTimeout(r.timer);cancelAnimationFrame(r.frame);
   for(const t of r.stream.getTracks())t.stop();closeAudio();
   run=null;button.textContent='Record';button.removeAttribute('aria-label');start.disabled=false;stopOverlay.hidden=true;
  }
  function stop(){if(run?.rec.state==='recording'){run.rec.stop();button.textContent='Finishing…';button.disabled=true;stopOverlay.hidden=true}}
  function begin(){
   if(run||document.hidden)return;
   let stream;
   try{
    const c=document.createElement('canvas'),d=c.getContext('2d',{alpha:false});if(!d||!sky.width||!sky.height)throw Error('Canvas unavailable');
    const scale=Math.min(1,1280/Math.max(sky.width,sky.height));
    c.width=Math.max(2,Math.floor(sky.width*scale/2)*2);c.height=Math.max(2,Math.floor(sky.height*scale/2)*2);
    const paint=()=>{const s=Math.min(c.width/sky.width,c.height/sky.height);d.fillStyle='#07041b';d.fillRect(0,0,c.width,c.height);d.drawImage(sky,(c.width-sky.width*s)/2,(c.height-sky.height*s)/2,sky.width*s,sky.height*s)};
    paint();stream=c.captureStream(30);
    let audio=false;if(sound.checked){const tr=openAudio();if(tr){stream.addTrack(tr);audio=true}}
    const options=audio?['video/mp4;codecs=avc1.42001E,mp4a.40.2','video/webm;codecs=vp8,opus','video/mp4','video/webm']:['video/mp4;codecs=avc1.42001E','video/webm;codecs=vp8','video/mp4','video/webm'];
    let rec;for(const mimeType of [...options,'']){try{if(!mimeType||MR.isTypeSupported(mimeType)){rec=new MR(stream,{...(mimeType?{mimeType}:{}),videoBitsPerSecond:2_900_000,audioBitsPerSecond:96_000});break}}catch{}}
    if(!rec)throw Error('Recording unavailable');
    const r={rec,stream,parts:[],bytes:0,lastFrame:0,error:false};run=r;
    rec.ondataavailable=e=>{if(e.data.size){r.parts.push(e.data);r.bytes+=e.data.size;if(r.bytes>MAX_BYTES)stop()}};
    rec.onerror=()=>{r.error=true;stop()};
    rec.onstop=()=>{
     clearVideoSession(r);button.disabled=false;
     if(!r.error&&r.bytes){
      const type=r.parts[0]?.type||rec.mimeType||'video/webm',ext=type.startsWith('video/mp4')?'mp4':'webm';
      const blob=new Blob(r.parts,{type:'video/'+ext});
      preview.pause();if(last)URL.revokeObjectURL(last.url);
      last={blob,ext,url:URL.createObjectURL(blob)};
      status.textContent='Postcard ready. Save or share your '+ext.toUpperCase()+' video.';
     }else status.textContent='No new video was saved. Try a longer recording.';
     start.textContent=last?'Record a new video':'Start recording';open();
    };
    const tick=t=>{if(run!==r||r.rec.state!=='recording')return;if(t-r.lastFrame>=32){paint();r.lastFrame=t}r.frame=requestAnimationFrame(tick)};
    preview.pause();rec.start(1000);r.frame=requestAnimationFrame(tick);r.timer=setTimeout(stop,MAX);
    button.textContent='● Stop';button.setAttribute('aria-label','Stop recording');start.disabled=true;stopOverlay.hidden=false;dialog.close();
   }catch{if(run)clearVideoSession(run);else{stream?.getTracks().forEach(t=>t.stop());closeAudio()}status.textContent='This browser couldn’t start recording. Try a current browser.';open()}
  }
  button.onclick=()=>run?stop():open();stopOverlay.onclick=stop;start.onclick=begin;at('close').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>preview.pause());
  save.onclick=()=>{if(!last)return;const a=document.createElement('a');a.href=last.url;a.download=name();document.body.append(a);a.click();a.remove()};
  share.onclick=async()=>{if(!last)return;try{await navigator.share({files:[shareFile()],title:'A Midnight Mycelium postcard'})}catch(e){if(e.name!=='AbortError')status.textContent='Sharing didn’t work here. Save the video and send it from your device.'}};
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  addEventListener('pagehide',()=>{stop();if(last)URL.revokeObjectURL(last.url)});
 }
 return {trackAudio,mount};
})();
