'use strict';
const cases = {
 din: {title:'Two Diners and a Neon Star', shelf:'Illustrated case', intro:"“I took this from the sidewalk. That's my mother and father in the booth. The Starling and the Clover both had those red seats. Can you tell me which diner it was?”", by:'Marian Vale, in a letter to the newspaper',
  evidence:[
   {title:'Motel postcard',file:'starlight-motel.png',description:'The Starlight Motel postcard shows a gold neon star on a pole. Three curved streaks trail off to the left.'},
   {title:'Sidewalk photograph',file:'marian-diner-photo.png',description:'Through the diner window, a couple shares a slice of pie in a red booth. A gold shooting star is reflected in the dark upper-right glass. Three curved trails extend to its right.'},
   {title:'Street map',file:'street-map.svg',description:"North is up. Starlight Motel is on the north side of Maple Street. Across the street, Starling Diner's front window faces north. Clover Diner is east of Starling. Its front window faces east onto Oak Street."}],
  questions:[['Which diner was it?',[['starling','Starling Diner'],['clover','Clover Diner']]],['Photograph evidence',[['red','The red vinyl booth seats'],['reflection','A reversed shooting star in the window']]],['Map evidence',[['opposite','A front window directly opposite the motel'],['near','Both diners are near the motel']]]], answers:['starling','reflection','opposite'],
  hint:"Those choices don't identify the diner. Check the reflection and the front windows, then try again.", report:'Newspaper clipping',
  resolution:"Marian Vale's sidewalk photograph places her parents at the Starling Diner. The gold star in the glass is the Starlight Motel's neon sign, its tail reversed in reflection. Across Maple Street, only the Starling's front window faced that sign."},
 wil: {title:'The Lantern at Willow Pier', shelf:'Text-only preview case', intro:'A note asks the newspaper to identify where a lantern was hung for the last ferry. Three landings are listed in the harbor directory. Match the two details in the note to find the right one.',
  evidence:[
   {title:"The keeper's note",body:'I hung the lantern under the roof, out of the rain. When I set it down, I could hear the clock directly above me strike nine. Please tell Ruth where to look.'},
   {title:'Harbor directory',body:'Willow Pier: covered shelter, with a clock mounted over the bench.\n\nMarket Steps: covered shelter; the nearest clock is across the square.\n\nEast Slip: a clock over the landing bench, but no roof or shelter.'},
   {title:'Postcard from Ruth',body:"I remember the three stops. A roof alone won't narrow it down, and neither will a clock. My father always said to make both details fit the same place."}],
  questions:[['Where was the lantern?',[['willow','Willow Pier'],['market','Market Steps'],['east','East Slip']]],['What kept the lantern dry?',[['roof','A roof over the landing'],['box','A box on the bench']]],['Where was the clock?',[['above','Directly above the keeper'],['square','Across the square']]]], answers:['willow','roof','above'],
  hint:'Find the only landing with both a roof and a clock directly above the bench.', report:'The lantern at Willow Pier',
  resolution:'Only Willow Pier had both a shelter roof and a clock directly over the bench. Ruth found the lantern still hanging on its hook, just where her father had left it.'}
};
function assess(mystery, values) {
 if (mystery.questions.some(([,opts],i)=>!opts.some(([id])=>id===values[i]))) return 'incomplete';
 return mystery.answers.every((id,i)=>id===values[i])?'correct':'incorrect';
}
if (typeof document === 'undefined') module.exports={cases,assess};
else {
 const key='mauro-postcard-desk-browser-v1', game=document.getElementById('game'), size=document.getElementById('textsize');
 const note=document.getElementById('store-note');
 let state={size:100,cases:{}}, active=null, saved=true;
 try{
  const old=JSON.parse(localStorage.getItem(key));
  if(old && [100,150,200].includes(old.size)){state.size=old.size; for (const [id,mystery] of Object.entries(cases)){
   const item=old.cases?.[id]; if(item && Array.isArray(item.values)){
    const values=mystery.questions.map(([,opts],i)=>opts.some(([option])=>option===item.values[i])?item.values[i]:null);
    state.cases[id]={values,solved:item.solved===true && assess(mystery,values)==='correct'};
   }
  }}
 }catch{saved=false;}
 function save() {
  try {localStorage.setItem(key,JSON.stringify(state));saved=true;}catch{saved=false;}
  announceStorage();
 }
 function announceStorage(){note.textContent=saved?'Progress stays in this browser. It does not sync with the Windows edition.':'This browser is not saving progress. You can still play, but closing this page may clear your work.';}
 function el(tag, text, props={}){const n=document.createElement(tag);if(text!==null)n.textContent=text;for(const [k,v] of Object.entries(props))n.setAttribute(k,v);return n;}
 function btn(text,action,primary=false){const b=el('button',text,{type:'button'});if(primary)b.className='primary';b.onclick=action;return b;}
 function focusHeading(text){const h=el('h2',text,{tabindex:'-1'});game.append(h);return h;}
 function actions(...items){const row=el('div',null,{class:'actions'});row.append(...items);return row;}
 function dialog(title, filler){const d=el('dialog',null,{'aria-label':title});const close=btn('Close',()=>d.close());d.append(el('h2',title),filler,close);d.onclose=()=>d.remove();document.body.append(d);d.showModal();close.focus();return d;}
 function caseList(focus=true){
  active=null;deskAudio.setCase(null);game.replaceChildren();
  const h=focusHeading('Choose a case'), cards=el('div',null,{class:'cards'});
  for(const [id,m] of Object.entries(cases)){
   const c=el('article',null,{class:'card'});
   const stored=state.cases[id], verb=stored?.solved?'Revisit':stored?'Continue':'Open';
   c.append(el('p',m.shelf,{class:'tag'}),el('h3',m.title),btn(verb+' '+m.title,()=>{active=id;deskAudio.setCase(id);deskAudio.cue("envelope");if(!stored){state.cases[id]={values:[],solved:false};save();}showCase();},true));
   if(stored)c.append(actions(btn('Start over: '+m.title,()=>{const body=el('div',null);body.append(el('p','This clears only this case’s findings. Your text size and the other case stay saved.'));const d=dialog('Start this case over?',body);body.append(actions(btn('Clear this case',()=>{delete state.cases[id];save();d.close();caseList();},true)));})));
   cards.append(c);
  }
  game.append(cards);if(focus)h.focus();
 }
 function artwork(e){
  const img=el('img',null,{src:'exhibits/'+e.file,alt:''});
  const positions={'starlight-motel.png':[386,235,3.5],'marian-diner-photo.png':[1536*.74,1024*.24,-4]};
  const spot=positions[e.file];
  if(!spot)return img;
  // Match the desktop composition in source pixels; the SVG scales with the photo.
  const [x,y,s]=spot, ns='http://www.w3.org/2000/svg', plate=el('div',null,{class:'star-exhibit'});
  const svgNode=(tag,attrs)=>{const node=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>node.setAttribute(k,v));return node;};
  const svg=svgNode('svg',{class:'neon-overlay',viewBox:'0 0 1536 1024','aria-hidden':'true',focusable:'false'});
  const group=svgNode('g',{transform:'translate('+x+' '+y+') scale('+s+' '+Math.abs(s)+')'});
  const tails='M-61 14 C-43 3 -23 -3 8 -6 M-49 20 C-32 10 -14 5 7 2 M-35 23 C-22 16 -8 12 9 10';
  const star=Array.from({length:10},(_,i)=>{const a=i*Math.PI/5-Math.PI/2,r=i%2===0?23:10;return (i===0?'M':'L')+(29+Math.cos(a)*r).toFixed(4)+' '+(Math.sin(a)*r).toFixed(4);}).join(' ')+' Z';
  group.append(svgNode('path',{d:tails,fill:'none',stroke:'#203c42','stroke-width':'5','stroke-linecap':'round'}),
   svgNode('path',{d:tails,fill:'none',stroke:'#ffca6c','stroke-width':'2.6','stroke-linecap':'round'}),
   svgNode('path',{d:star,fill:'#203c42',stroke:'#ffca6c','stroke-width':'3.2'}));
  svg.append(group);plate.append(img,svg);return plate;
 }
 function showCase(){
  const m=cases[active], item=state.cases[active];
  game.replaceChildren();
  game.append(actions(btn('Back to the desk',()=>{deskAudio.cue('paper');caseList();})));
  const h=focusHeading(m.title);
  game.append(el('p',m.shelf,{class:'tag'}),el(m.by?'blockquote':'p',m.intro));
  if(m.by)game.append(el('p',m.by));
  if(item.solved){game.append(el('p','Case filed.',{role:'status'}),btn('Read the clipping',showReport,true));}
  game.append(el('h3','Evidence'));
  if(m.evidence[0].file){
   const exhibit=el('div',null,{class:'exhibits'});
   for(const e of m.evidence){
    const fig=el('figure',null,{class:'card'});const cap=el('figcaption',null);
    cap.append(el('h3',e.title),el('p',e.description));
    fig.append(artwork(e),cap,btn('Enlarge '+e.title.toLowerCase(),()=>{deskAudio.cue('paper');const content=el('div',null);content.append(artwork(e),el('p',e.description));dialog(e.title,content);}));
    exhibit.append(fig);
   }game.append(exhibit);
  }else for(const e of m.evidence){const details=el('details',null); details.append(el('summary',e.title)); details.ontoggle=()=>{if(details.open)deskAudio.cue('paper');};for(const line of e.body.split('\n\n'))details.append(el('p',line));game.append(details);}
  if(!item.solved){
   game.append(el('h3','Your findings'));
   const form=el('form',null), feedback=el('p','',{role:'status'});
   m.questions.forEach(([question,opts],index)=>{
    const f=el('fieldset',null); f.append(el('legend',question));
    for(const [id,title] of opts){const label=el('label',null);const radio=el('input',null,{type:'radio',name:'q'+index,value:id});radio.checked=item.values[index]===id;radio.onchange=()=>{item.values[index]=id;save();feedback.textContent='';};label.append(radio,el('span',title));f.append(label);}form.append(f);
   });
   const submit=el('button','File your findings',{type:'submit',class:'primary'});form.append(actions(submit),feedback);
   form.onsubmit=(event)=>{event.preventDefault();const result=assess(m,item.values);if(result==='correct'){item.solved=true;save();deskAudio.cue('solved');showReport();}else feedback.textContent=result==='incorrect'?m.hint:'Choose one answer in each group before filing.';};
   game.append(form);
  } h.focus();
 }
 function showReport(){
  const m=cases[active];game.replaceChildren();
  game.append(actions(btn('Back to the desk',()=>{deskAudio.cue('paper');caseList();}),btn('Review the evidence',()=>{deskAudio.cue('paper');showCase();})));
  const h=focusHeading(m.report);
  game.append(el('p','Case filed',{class:'tag'}),el('p',m.resolution,{class:'card'}));h.focus();
 }
 function applySize(){size.value=String(state.size);document.documentElement.style.fontSize=state.size+'%';}
 size.onchange=()=>{state.size=Number(size.value);applySize();save();}; applySize();announceStorage();caseList(false);
}
