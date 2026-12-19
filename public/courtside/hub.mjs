export const WIDTH=94, HEIGHT=50, HOOP=5.25, RADIUS=23.75, CORNER=3;
export const RIM_DOT=4.6;
const joint=HOOP+Math.sqrt(RADIUS**2-(HEIGHT/2-CORNER)**2);
const n=x=>Number(x.toFixed(5));
export const floorPoint=(x,y)=>[n(31+x*458/WIDTH),n(29+y*222/HEIGHT)];
const xy=(x,y)=>floorPoint(x,y).join(' ');
const end=(team,x)=>team?WIDTH-x:x;
export const basket=team=>floorPoint(end(team,HOOP),25);
export const foul=team=>floorPoint(end(team,19),25);
export function courtShot(x,y){
 if(!Number.isFinite(x)||!Number.isFinite(y)||x<=0||x>=WIDTH||y<=0||y>=HEIGHT||Math.abs(x-WIDTH/2)<1e-7)return null;
 const team=x<WIDTH/2?0:1, dx=team?WIDTH-x:x, dy=Math.abs(y-25);
 // The parallel corner line, not a full circle, continues to the baseline.
 const beyond=dx<=joint?dy>22+1e-7:Math.hypot(dx-HOOP,dy)>RADIUS+1e-7;
 const dunk=Math.hypot((dx-HOOP)*458/WIDTH,dy*222/HEIGHT)<=RIM_DOT;
 return {team,points:beyond?3:2,dunk,shot:{x:n(x),y:n(y)}};
}
const rx=n(RADIUS*458/WIDTH), ry=n(RADIUS*222/HEIGHT);
const ends=[0,1].map(t=>{
 const x=k=>end(t,k), [bx,by]=basket(t), [fx,fy]=foul(t);
 return '<path class="court-lines court-three" d="M'+xy(x(0),3)+' L'+xy(x(joint),3)+' A'+rx+' '+ry+' 0 0 '+(t?0:1)+' '+xy(x(joint),47)+' L'+xy(x(0),47)+'"/>'+
 '<path class="court-lines" d="M'+xy(x(0),17)+' L'+xy(x(19),17)+' L'+xy(x(19),33)+' L'+xy(x(0),33)+' M'+xy(x(4),22)+' L'+xy(x(4),28)+'"/>'+
 '<ellipse class="court-lines" cx="'+fx+'" cy="'+fy+'" rx="29.234" ry="26.64"/><circle class="court-hoop" cx="'+bx+'" cy="'+by+'" r="'+RIM_DOT+'"/>';
}).join('');
export function courtSVG(extra=''){
 return '<svg viewBox="0 0 520 280" aria-hidden="true" focusable="false"><rect class="court-floor" x="13" y="13" width="494" height="254" rx="12"/><rect class="court-boundary" x="31" y="29" width="458" height="222"/><path class="court-lines" d="M31 29h458v222H31Z M260 29v222"/><ellipse class="court-center" cx="260" cy="140" rx="29.234" ry="26.64"/>'+ends+extra+'</svg>';
}
export function highlightUrl(value){
 if(typeof value!=='string')return null;
 let url;try{url=new URL(value);}catch{return null;}
 return url.protocol==='https:'&&!url.username&&!url.password&&!url.port?url:null;
}
export function youtubeHighlightId(url){
 if(!url)return null;
 const {hostname,pathname,searchParams}=url;
 const path=pathname.split('/').slice(1);
 let id=null;
 if(hostname==='youtu.be'&&path.length===1)id=path[0];
 if(['youtube.com','www.youtube.com','m.youtube.com'].includes(hostname)){
  if(pathname==='/watch')id=searchParams.get('v');
  else if(path.length===2&&['shorts','live','embed'].includes(path[0]))id=path[1];
 }
 return /^[A-Za-z0-9_-]{11}$/.test(id??'')?id:null;
}
const root=document.getElementById('courtside-hub');
if(root){
 const endpoint=new URL(root.dataset.endpoint||location.origin), get=p=>fetch(new URL(p,endpoint),{signal:AbortSignal.timeout(6500)}).then(r=>{if(!r.ok)throw Error();return r.json();});
 const el=(tag,text,cls)=>{const x=document.createElement(tag);if(text)x.textContent=text;if(cls)x.className=cls;return x;};
 const at=(id)=>root.querySelector('#'+id);
 let pinned=false,current=null,active=null,lastSignature='',busy=false,lastHistory='';
 function clock(){
  if(!active)return;
  const t=active.clock, elapsed=t.at&&active.status!=='final'?Math.max(0,Date.now()-t.at):0;
  const n=Math.ceil(Math.max(0,t.ms-elapsed)/1000),value=active.period==='Final'||active.status==='final'?'Final':active.period+' • '+Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
  if(at('hub-clock').textContent!==value)at('hub-clock').textContent=value;
 }
 const player=at('hub-highlight-player'), playerTitle=at('hub-highlight-title'),
  playerFrame=at('hub-highlight-frame'), closePlayer=at('hub-highlight-close'),
  playerLink=at('hub-highlight-source');
 let playing=null, clipGame=null;
 function updatePlayerButtons(){
  for(const button of at('hub-highlights').querySelectorAll('button[data-highlight-id]'))
   button.setAttribute('aria-expanded',String(button.dataset.highlightId===playing?.id));
 }
 function hideHighlight(restoreFocus=false){
  const id=playing?.id;
  playing=null;playerFrame.replaceChildren();player.hidden=true;
  updatePlayerButtons();
  if(restoreFocus&&id)at('hub-highlights').querySelector('button[data-highlight-id="'+id+'"]')?.focus();
 }
 closePlayer.addEventListener('click',()=>hideHighlight(true));
 function openHighlight(id,title,url){
  if(playing?.id===id){hideHighlight(true);return;}
  const iframe=el('iframe');
  iframe.title='YouTube highlight: '+title;
  iframe.referrerPolicy='strict-origin-when-cross-origin';
  iframe.allow='encrypted-media; fullscreen; picture-in-picture';
  iframe.allowFullscreen=true;
  iframe.src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=0';
  playing={id,url:url.href};playerTitle.textContent=title;playerLink.href=url.href;
  playerFrame.replaceChildren(iframe);player.hidden=false;
  updatePlayerButtons();closePlayer.focus();
 }
 function showHighlights(g){
  const clips=at('hub-highlights');
  const entries=g.posts.filter(p=>p.type==='clip').flatMap(p=>{
   const url=highlightUrl(p.url);return url?[{p,url,id:youtubeHighlightId(url)}]:[];
  });
  const signature=g.id+JSON.stringify(entries.map(({p})=>p));
  if(clips.dataset.signature===signature)return;
  if(clipGame!==g.id||playing&&!entries.some(({id,url})=>id===playing.id&&url.href===playing.url))hideHighlight();
  clipGame=g.id;clips.dataset.signature=signature;clips.replaceChildren();
  const seen=new Set();
  for(const {p,url,id} of entries){
   const li=el('li',null,'hub-highlight'), link=el('a',p.text+' · '+p.source);
   link.href=url.href;link.target='_blank';link.rel='noopener noreferrer';li.append(link);
   if(id&&!seen.has(id)){
    const button=el('button','Load video');
    button.type='button';button.dataset.highlightId=id;
    button.setAttribute('aria-controls','hub-highlight-player');
    button.setAttribute('aria-label','Load video: '+p.text);
    button.addEventListener('click',()=>openHighlight(id,p.text,url));
    li.append(button);seen.add(id);
   }
   clips.append(li);
  }
  updatePlayerButtons();
  if(!clips.childNodes.length)clips.append(el('li','No highlights posted yet.'));
 }
 function show(g){
  active=g;
  if(!g){at('hub-status').textContent='Waiting for the first game update.';return;}
  const signature=g.id+':'+g.sequence;
  if(signature===lastSignature)return;
  lastSignature=signature;clock();
  [0,1].forEach(i=>{at('hub-team-'+i).textContent=g.teams[i];at('hub-score-'+i).textContent=g.score[i];});
  const markers=g.posts.filter(p=>p.shot).slice(0,36).reverse().map(p=>{
   const [x,y]=floorPoint(p.shot.x,p.shot.y);
   return '<circle class="hub-shot hub-shot-'+p.team+'" cx="'+x+'" cy="'+y+'" r="'+(p.points===3?'5':'4')+'"></circle>';
  }).join('');
  at('hub-court').innerHTML=courtSVG(markers);
  const list=at('hub-plays');list.replaceChildren();
  for(const p of g.posts.filter(p=>p.type==='score')){
   list.append(el('li',p.period+' · '+g.teams[p.team]+' +'+p.points+(p.finish==='dunk'?' (Dunk)':'')));
  }
  if(!list.childNodes.length)list.append(el('li','No scoring plays posted yet.'));
  showHighlights(g);
 }
 async function refresh(){
  if(busy||document.hidden)return;busy=true;
  try{
   const game=await get('/v1/current');if(!pinned)show(game);
   current=game;
   const status=at('hub-status');let word='Waiting for the first game update.';
   if(active)word=active.status==='final'?'Final score':pinned?'Past game':active.status==='live'?'Desk updates live · Video may run behind':'Break · '+active.status;
   if(status.textContent!==word)status.textContent=word;
  }catch{at('hub-status').textContent='Game updates temporarily unavailable. The stream link still works.';}
  finally{busy=false;}
 }
 async function history(){
  if(document.hidden)return;
  try{
   const h=await get('/v1/history'), signature=JSON.stringify(h);
   if(signature===lastHistory)return;lastHistory=signature;
   const list=at('hub-past');list.replaceChildren();
   for(const item of h){
    const li=el('li'), button=el('button',item.teams[0]+' '+item.score[0]+'–'+item.score[1]+' '+item.teams[1]+' · '+new Date(item.updatedAt).toLocaleDateString(undefined,{timeZone:'America/Chicago'}));
    button.type='button';button.addEventListener('click',async()=>{try{const archived=await get('/v1/games/'+encodeURIComponent(item.id));pinned=true;show(archived);at('hub-status').textContent='Past game · Final score';at('hub-scoreboard').focus();}catch{at('hub-status').textContent='Could not open this game.';}});li.append(button);list.append(li);
   }
   if(!list.childNodes.length)list.append(el('li','Finished games will appear here.'));
  }catch{}
 }
 at('hub-current').addEventListener('click',()=>{pinned=false;show(current);void refresh();at('hub-scoreboard').focus();});
 void refresh();void history();setInterval(refresh,5000);setInterval(history,30000);setInterval(clock,500);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){void refresh();void history();}});
}
