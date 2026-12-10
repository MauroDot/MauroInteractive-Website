'use strict';
const cases = {
 din: {
 "title": "The Window on Maple Street",
 "shelf": "Illustrated investigation",
 "intro": "“I took this from the sidewalk the night before my parents moved away. That was October 17, 1958. Mother always ordered the same pie, and half the places on Maple had red seats. Can you work out where they were without guessing from the menu?”",
 "by": "Marian Vale, in a letter to the newspaper",
 "evidence": [
  {
   "title": "Motor court postcard",
   "file": "juniper-motor-court.webp",
   "description": "A roadside motor court at dusk. The sign reads Juniper Motor Court. Above the lettering are three horizontal amber tubes, one above the other. The top tube is shorter; the lower two are the same length."
  },
  {
   "title": "Sidewalk photograph",
   "file": "maple-street-window.webp",
   "description": "In a diner booth, a couple sits behind a plate and coffee cups. The booth is red. In the glass, faint amber horizontal lines form a stack of three; the top line is shorter than the two below it. Interior lights and street reflections overlap."
  },
  {
   "title": "Maple Street survey",
   "file": "maple-survey.svg",
   "description": "North is up. Juniper Motor Court is on the north side of Maple. Both the Bellwether and Union storefronts have north-facing windows with a clear view of the motel sign. Clover is at Maple and Oak: it has a brick wall on Maple, and its only front window faces east onto Oak."
  },
  {
   "title": "Licensing ledger",
   "body": "Bellwether Diner, 20 Maple: dining room at this address opened May 1952.\n\nUnion Lunch, 24 Maple: storefront listed as a tailor’s shop through 1958. First food-service license issued February 1959.\n\nClover Diner, 2 Oak: dining room at this address opened September 1955."
  }
 ],
 "questions": [
  [
   "Where was the photograph taken?",
   [
    [
     "clover",
     "Clover Diner"
    ],
    [
     "union",
     "Union Lunch"
    ],
    [
     "starling",
     "Bellwether Diner"
    ]
   ]
  ],
  [
   "Which feature ties the glass to the motor court?",
   [
    [
     "red",
     "The red booth"
    ],
    [
     "reflection",
     "Three amber lines, with the shortest on top"
    ],
    [
     "cups",
     "Two coffee cups on the table"
    ]
   ]
  ],
  [
   "What does the frontage survey rule out?",
   [
    [
     "opposite",
     "Clover’s front window looks onto Oak, away from the sign"
    ],
    [
     "near",
     "All three addresses are close enough"
    ],
    [
     "union-side",
     "Union’s window faces away from Maple"
    ]
   ]
  ],
  [
   "Which entry settles the other possible address?",
   [
    [
     "clover-license",
     "Clover had a license by 1955"
    ],
    [
     "tailor",
     "Union’s address was still a tailor’s shop in October 1958"
    ],
    [
     "bellwether-license",
     "Bellwether opened before Clover"
    ]
   ]
  ]
 ],
 "answers": [
  "starling",
  "reflection",
  "opposite",
  "tailor"
 ],
 "hint": "A familiar booth doesn’t settle the address. First match a feature in the glass to something across the street. Then check both the window frontage and what occupied each address on the date in Marian’s letter.",
 "report": "The Maple Street clipping",
 "resolution": "The photograph was taken at the Bellwether Diner. The three amber tubes in the postcard match the stack seen in the window. The survey leaves two possible storefronts with a clear view of the sign. But on October 17, 1958, 24 Maple was still a tailor’s shop; Union Lunch didn’t open until 1959. Clover was open, but its glass faced the wrong street. No single exhibit answers the whole question."
},
 wil: {title:'The Lantern at Willow Pier', shelf:'Text-only preview case', intro:'A note asks the newspaper to identify where a lantern was hung for the last ferry. Three landings are listed in the harbor directory. Match the two details in the note to find the right one.',
  evidence:[
   {title:"The keeper's note",body:'I hung the lantern under the roof, out of the rain. When I set it down, I could hear the clock directly above me strike nine. Please tell Ruth where to look.'},
   {title:'Harbor directory',body:'Willow Pier: covered shelter, with a clock mounted over the bench.\n\nMarket Steps: covered shelter; the nearest clock is across the square.\n\nEast Slip: a clock over the landing bench, but no roof or shelter.'},
   {title:'Postcard from Ruth',body:"I remember the three stops. A roof alone won't narrow it down, and neither will a clock. My father always said to make both details fit the same place."}],
  questions:[['Where was the lantern?',[['willow','Willow Pier'],['market','Market Steps'],['east','East Slip']]],['What kept the lantern dry?',[['roof','A roof over the landing'],['box','A box on the bench']]],['Where was the clock?',[['above','Directly above the keeper'],['square','Across the square']]]], answers:['willow','roof','above'],
  hint:'Find the only landing with both a roof and a clock directly above the bench.', report:'The lantern at Willow Pier',
  resolution:'Only Willow Pier had both a shelter roof and a clock directly over the bench. Ruth found the lantern still hanging on its hook, just where her father had left it.'}
};
if (typeof murderCase !== 'undefined') {
 const m=murderCase;
 cases[m.id]={...m,shelf:'Branching investigation',intro:m.briefing,report:'The Briar House report',
  questions:m.findings.map(f=>[f.prompt,f.options.map(o=>[o.id,o.label])]),answers:m.findings.map(f=>f.answer),
  hint:'The findings don’t all fit the record. Compare the timing, the witness accounts, and the original documents before filing again.'};
}
function assess(mystery, values) {
 if (mystery.questions.some(([,opts],i)=>!opts.some(([id])=>id===values[i]))) return 'incomplete';
 return mystery.answers.every((id,i)=>id===values[i])?'correct':'incorrect';
}
function unlocked(lead,opened){return (lead.requires??[]).every(id=>opened.includes(id));}
function restore(m,item){
 const values=m.questions.map(([,opts],i)=>opts.some(([option])=>option===item.values[i])?item.values[i]:null);
 // Keep completion from the first edition of the diner case, without copying old answers into new questions.
 if(m===cases.din && item.edition!==2)return {values:[],solved:false,earlierCompleted:item.solved===true,edition:2};
 const opened=[];
 if(m.leads && Array.isArray(item.opened)){
  for(let i=0;i<m.leads.length;i++)for(const lead of m.leads)if(!opened.includes(lead.id)&&item.opened.includes(lead.id)&&unlocked(lead,opened))opened.push(lead.id);
 }
 const known=m.leads?.filter(l=>opened.includes(l.id)).flatMap(l=>l.evidence).map(e=>e.id)??[];
 const pinned=Array.isArray(item.pinned)?[...new Set(item.pinned.filter(id=>known.includes(id)))].slice(0,2):[];
 const solved=item.solved===true && assess(m,values)==='correct' && (!m.leads||opened.length===m.leads.length);
 return {values,solved,opened,pinned,earlierCompleted:item.earlierCompleted===true,notes:typeof item.notes==='string'?item.notes.slice(0,4000):'',edition:2};
}
if (typeof document === 'undefined') module.exports={cases,assess,unlocked,restore};
else {
 const key='mauro-postcard-desk-browser-v1', game=document.getElementById('game'), size=document.getElementById('textsize');
 const note=document.getElementById('store-note');
 let state={size:100,cases:{}}, active=null, saved=true;
 try{
  const old=JSON.parse(localStorage.getItem(key));
  if(old && [100,150,200].includes(old.size)){state.size=old.size; for (const [id,mystery] of Object.entries(cases)){
   const item=old.cases?.[id]; if(item && Array.isArray(item.values)){
    state.cases[id]=restore(mystery,item);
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
 function dialog(title, filler){
  const opener=document.activeElement, d=el('dialog',null,{'aria-label':title});
  const heading=el('h2',title,{tabindex:'-1'}), close=btn('Close',()=>d.close());
  d.append(heading,close,filler);d.onclose=()=>{d.remove();if(opener?.isConnected)opener.focus();};
  document.body.append(d);d.showModal();heading.focus();d.scrollTop=0;return d;
 }
 function caseList(focus=true){
  active=null;deskAudio.setCase(null);game.replaceChildren();
  const h=focusHeading('Choose a case'), cards=el('div',null,{class:'cards'});
  for(const [id,m] of Object.entries(cases)){
   const c=el('article',null,{class:'card'});
   const stored=state.cases[id], verb=stored?.solved?'Revisit':stored?'Continue':'Open';
   c.append(el('p',m.shelf,{class:'tag'}),el('h3',m.title),btn(verb+' '+m.title,()=>{active=id;deskAudio.setCase(id);deskAudio.cue("envelope");if(!stored){state.cases[id]=restore(m,{values:[],edition:2});save();}showCase();},true));
   if(stored?.earlierCompleted&&!stored.solved)c.insertBefore(el('p','Earlier edition completed. New evidence is ready to review.',{class:'fine'}),c.lastElementChild);
   if(m.summary)c.insertBefore(el('p',m.summary),c.lastElementChild);
   if(stored)c.append(actions(btn('Start over: '+m.title,()=>{const body=el('div',null);body.append(el('p','This clears only this case’s findings. Your text size and all other cases stay saved.'));const d=dialog('Start this case over?',body);body.append(actions(btn('Clear this case',()=>{delete state.cases[id];save();d.close();caseList();},true)));})));
   cards.append(c);
  }
  game.append(cards);if(focus)h.focus();
 }
 function artwork(e){
  return el('img',null,{src:'exhibits/'+e.file,alt:'',decoding:'async'});
 }
 function textBlock(container,value){for(const line of String(value).split(/\n\s*\n/))if(line.trim())container.append(el('p',line,{class:'document-text'}));}
 function exhibitView(e){
  const fig=el('figure',null,{class:'card'}), cap=el('figcaption',null);
  cap.append(el('h3',e.title));
  const transcript=el('details',null);transcript.append(el('summary','Read image description'));textBlock(transcript,e.description);
  cap.append(transcript);fig.append(artwork(e),cap,btn('Enlarge '+e.title.toLowerCase(),()=>{
   deskAudio.cue('paper');const body=el('div',null), desc=el('details',null);
   desc.append(el('summary','Read image description'));textBlock(desc,e.description);body.append(artwork(e),desc);dialog(e.title,body);
  }));return fig;
 }
 function evidenceDoc(e){
  const card=el('article',null,{class:'card investigation-document'});
  if(e.type)card.append(el('p',e.type,{class:'tag'}));
  card.append(el('h3',e.title));textBlock(card,e.text??e.body);return card;
 }
 function branchBoard(m,item){
  game.append(el('h3','Follow a lead'),el('p','Read any open lead. Comparing accounts opens follow-ups. You can revisit everything before filing.'));
  const status=el('p',item.opened.length+' of '+m.leads.length+' leads reviewed',{class:'tag'});
  const rows=el('div',null,{class:'cards lead-cards'});
  for(const lead of m.leads){
   const ready=unlocked(lead,item.opened), seen=item.opened.includes(lead.id);
   const card=el('article',null,{class:'card'});
   card.append(el('p',seen?'Reviewed':ready?'Available':'Follow-up',{class:'tag'}),el('h3',lead.title));
   if(ready){card.append(el('p',lead.summary),btn((seen?'Revisit: ':'Follow: ')+lead.title,()=>showLead(m,item,lead),!seen));}
   else card.append(el('p','Review first: '+lead.requires.map(id=>m.leads.find(l=>l.id===id).title).join('; ')+'.'));
   rows.append(card);
  }
  game.append(status,rows);
  const notePanel=el('details',null,{class:'case-notebook'});notePanel.append(el('summary','Your notebook'));
  const label=el('label','Private notes for this case',{for:'briar-notes'});
  const textarea=el('textarea',null,{id:'briar-notes',rows:'4',maxlength:'4000'});textarea.value=item.notes;
  textarea.oninput=()=>{item.notes=textarea.value;save();};
  notePanel.append(label,textarea,el('p','Notes are saved only in this browser.',{class:'fine'}));
  const docs=m.leads.filter(l=>item.opened.includes(l.id)).flatMap(l=>l.evidence);
  if(docs.length>1){
   const pick=[0,1].map((i)=>{const field=el('label',i?'Second exhibit':'First exhibit');const s=el('select',null);
    for(const e of docs)s.append(el('option',e.title,{value:e.id}));s.value=item.pinned[i]??docs[i].id;field.append(s);return {field,s};
   });
   const compareNote=el('p','',{role:'status'});
   const compare=btn('Compare exhibits',()=>{const ids=pick.map(p=>p.s.value);
    if(ids[0]===ids[1]){compareNote.textContent='Choose two different exhibits.';return;}
    compareNote.textContent='';item.pinned=ids;save();const grid=el('div',null,{class:'exhibits'});grid.append(...ids.map(id=>evidenceDoc(docs.find(e=>e.id===id))));dialog('Compare exhibits',grid);
   });
   const row=actions(...pick.map(p=>p.field),compare);row.classList.add('comparison-actions');notePanel.append(row,compareNote);
  }
  game.append(notePanel);
 }
 function showLead(m,item,lead){
  deskAudio.cue('paper');game.replaceChildren();
  const h=focusHeading(lead.title);game.append(actions(btn('Back to the case board',()=>showCase())),el('p',lead.summary));
  const grid=el('div',null,{class:'exhibits'});
  for(const e of lead.evidence)grid.append(evidenceDoc(e));
  game.append(grid);
  if(!item.opened.includes(lead.id))game.append(actions(btn('Mark reviewed and return',()=>{item.opened.push(lead.id);save();showCase();},true)));
  h.focus();
 }
 function showCase(){
  const m=cases[active], item=state.cases[active];
  game.replaceChildren();
  const h=focusHeading(m.title);
  game.append(actions(btn('Back to the desk',()=>{deskAudio.cue('paper');caseList();})));
  game.append(el('p',m.shelf,{class:'tag'}),el(m.by?'blockquote':'p',m.intro));
  if(m.by)game.append(el('p',m.by));
  if(item.solved){game.append(el('p','Case filed.',{role:'status'}),btn('Read the clipping',showReport,true));}
  if(m.leads){
   if(m.contentNote)game.append(el('p',m.contentNote,{class:'fine'}));
   branchBoard(m,item);
   if(!item.solved && item.opened.length<m.leads.length){
    game.append(el('p','Review the remaining leads to unlock the final report.',{class:'card'}));h.focus();return;
   }
  }else{
   game.append(el('h3','Evidence'));
   if(m.evidence.some(e=>e.file)){
    const imgs=m.evidence.filter(e=>e.file);
    game.append(actions(btn('Compare postcard and photograph',()=>{
     deskAudio.cue('paper');const grid=el('div',null,{class:'exhibits'});
     for(const e of imgs.slice(0,2)){const f=el('figure',null,{class:'card'}); const c=el('figcaption',e.title); const desc=el('details',null);
      desc.append(el('summary','Read image description'));textBlock(desc,e.description);f.append(artwork(e),c,desc);grid.append(f);}
     dialog('Compare postcard and photograph',grid);
    })));
    const grid=el('div',null,{class:'exhibits'});grid.append(...imgs.map(exhibitView));game.append(grid);
   }
   for(const e of m.evidence.filter(e=>!e.file)){const details=el('details',null);details.append(el('summary',e.title));
    details.ontoggle=()=>{if(details.open)deskAudio.cue('paper');};textBlock(details,e.body);game.append(details);
   }
  }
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
  const h=focusHeading(m.report);
  game.append(actions(btn('Back to the desk',()=>{deskAudio.cue('paper');caseList();}),btn('Review the evidence',()=>{deskAudio.cue('paper');showCase();})));
  const report=el('article',null,{class:'card'});
  textBlock(report,Array.isArray(m.resolution)?m.resolution.join('\n\n'):m.resolution);
  if(m.findings){
   report.append(el('h3','How the evidence fits'));const list=el('ol',null), all=m.leads.flatMap(l=>l.evidence);
   for(const f of m.findings){const li=el('li',null);textBlock(li,f.explanation);const sources=(f.evidenceIds??[]).map(id=>all.find(e=>e.id===id)).filter(Boolean);
    if(sources.length)li.append(el('p','In the file: '+sources.map(e=>e.title).join('; ')+'.',{class:'fine'}));list.append(li);
   }report.append(list);
  }
  game.append(el('p','Case filed',{class:'tag'}),report);h.focus();
 }
 function applySize(){size.value=String(state.size);document.documentElement.style.fontSize=state.size+'%';}
 size.onchange=()=>{state.size=Number(size.value);applySize();save();}; applySize();announceStorage();caseList(false);
}
