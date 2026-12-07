'use strict';
function createDeskAudio(makeAudio, status, musicButton, effectsButton) {
  const beds={main:'../media/main-theme.wav',wil:'audio/willow-pier.wav'};
  const cues={envelope:'audio/envelope.wav',paper:'audio/paper.wav',solved:'audio/case-filed.wav'};
  let track='main', music=null, effect=null, musicOn=false, effectsOn=false;
  const setPressed=(button,on)=>button.setAttribute('aria-pressed',String(on));
  function stopMusic(){music?.pause();music=null;}
  function startMusic(){
    stopMusic();
    const playing=makeAudio(beds[track]); music=playing;
    playing.preload='none'; playing.loop=true; playing.volume=track==='main'?.34:.72;
    const blocked=()=>{if(music!==playing)return;stopMusic();musicOn=false;setPressed(musicButton,false);status.textContent='Music could not start. Try Music again.';};
    try { playing.play()?.catch(blocked); } catch { blocked(); }
  }
  function playCue(name){
    if(!effectsOn||!cues[name])return;
    effect?.pause();
    const clip=makeAudio(cues[name]);effect=clip;clip.preload='none';clip.volume=.65;
    try { clip.play()?.catch(()=>{}); } catch { /* Clues remain readable without audio. */ }
  }
  musicButton.addEventListener('click',()=>{
    musicOn=!musicOn;setPressed(musicButton,musicOn);status.textContent='';
    if(musicOn)startMusic();else stopMusic();
  });
  effectsButton.addEventListener('click',()=>{
    effectsOn=!effectsOn;setPressed(effectsButton,effectsOn);
    if(effectsOn)playCue('paper');
    else {effect?.pause();effect=null;}
  });
  return {cue:playCue,setCase(id){
    const next=id==='wil'?'wil':'main';
    if(next!==track){track=next;if(musicOn)startMusic();}
  }};
}
const deskAudio=typeof document==='undefined'?null:createDeskAudio(
  (url)=>new Audio(url),document.getElementById('audio-status'),
  document.getElementById('toggle-music'),document.getElementById('toggle-effects')
);
if(typeof module!=='undefined')module.exports={createDeskAudio};
