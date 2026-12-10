import {catalog as baseCatalog,shuffle} from './engine.js';
export const SKILLS={
 match:{label:'Asociación visual',levels:['Igualar palabras','Imagen a palabra']},
 read:{label:'Lectura de palabras',levels:['Palabra a dibujo','Palabras en minúscula']},
 letters:{label:'Letras y sus nombres',levels:['Mayúsculas','Minúsculas']},
 syllables:{label:'Sílabas escuchadas',levels:['Sílabas simples','Sílabas en minúscula']},
 sounds:{label:'Conciencia silábica',levels:['Identificar sílaba inicial']},
 build:{label:'Construcción de palabras',levels:['Sílabas con modelo','Sílabas sin modelo','Letras sin modelo']},
 quantities:{label:'Número y cantidad',levels:['Hasta 5','Hasta 10','Hasta 20']},
 order:{label:'Orden numérico',levels:['Hasta 10','Hasta 20']},
 meaning:{label:'Comprensión de frases',levels:['Frases cortas','Frases nuevas']},
 trace:{label:'Trazado y motricidad',levels:['Práctica sin calificación']}
};
const DAY=86400000, intervals=[1,3,7,14,30];
const add=(q,skill,stage,target,transfer=false,extra={})=>({...q,skill,stage,target,transfer,...extra});
const item=(id,area,answer,options,extra)=>({id,area,answer,options,prompt:'Elegí la respuesta.',...extra});
const lower=s=>s.toLocaleLowerCase('es-AR');
const unique=x=>[...new Set(x)];
const buildChoices=(parts,distractors)=>[...parts,...unique(distractors).filter(x=>!parts.includes(x)).slice(0,2)];
export function adaptiveCatalog(custom=[]){
 const base=baseCatalog(custom),out=[],words=base.filter(q=>q.id.startsWith('word-')&&q.id.endsWith('-match')),read=base.filter(q=>q.id.startsWith('word-')&&q.read);
 const wordTexts=words.map(q=>q.answer),letterTexts=base.filter(q=>q.id.startsWith('letter-')).map(q=>q.answer);
 const addPair=(q,skill,stage,target,variant)=>{out.push(add(q,skill,stage,target));out.push(add({...q,id:q.id+'~v',...variant},skill,stage,target,true));};
 const distract=(answer,all)=>[answer,...all.filter(x=>x!==answer).sort((a,b)=>Math.abs(a.length-answer.length)-Math.abs(b.length-answer.length)||a.localeCompare(b)).slice(0,3)];
 for(const q of base){
  if(q.id.startsWith('word-')&&!q.read){
   addPair(q,'match',1,q.answer,{model:lower(q.model),options:q.options.map(lower),answer:lower(q.answer),prompt:'Buscá la palabra igual.'});
   const noModel={...q,id:'v2-picture-'+q.answer,model:undefined,hideModel:true,short:'Elegí la palabra.',spoken:'Mirá el dibujo y elegí la palabra.',options:distract(q.answer,wordTexts)};
   addPair(noModel,'match',2,q.answer,{options:noModel.options.map(lower),answer:lower(q.answer)});
  }else if(q.id.startsWith('word-')&&q.read){
   addPair(q,'read',1,q.model,{fontVariant:true}); // format transfer, not proof of decoding
   const low={...q,id:'v2-read-lower-'+q.model,model:lower(q.model)};
   addPair(low,'read',2,q.model,{model:lower(q.model),fontVariant:true});
  }else if(q.id.startsWith('letter-')){
   const l=q.answer;addPair(q,'letters',1,l,{options:distract(l,letterTexts),fontVariant:true});
   const low={...q,id:'v2-letter-lower-'+l,answer:lower(l),options:distract(l,letterTexts).map(lower),model:lower(l)};
   addPair(low,'letters',2,l,{fontVariant:true});
  }else if(q.id.startsWith('syllable-')){
   const s=q.answer;addPair(q,'syllables',1,s,{fontVariant:true});
   addPair({...q,id:'v2-syllable-lower-'+s,answer:lower(s),options:q.options.map(lower),model:lower(s)},'syllables',2,s,{fontVariant:true});
  }else if(q.build){
   const parts=q.options.slice();const other=base.filter(x=>x.syllable).map(x=>x.answer);
   const g={...q,sequence:parts};
   addPair(g,'build',1,q.answer,{options:buildChoices(parts,other),fontVariant:true});
   const h={...g,id:'v2-build-'+q.answer,hideModel:true,options:buildChoices(parts,other)};
   addPair(h,'build',2,q.answer,{fontVariant:true,options:buildChoices(parts,[...other].reverse())});
  }else if(q.id.startsWith('quantity-')){
   addPair(q,'quantities',q.count<=5?1:q.count<=10?2:3,q.answer,{countIcon:'⭐',spoken:'Contá las estrellas. Tocá el número.',fontVariant:true});
  }else if(q.id.startsWith('number-')){
   addPair(q,'order',Number(q.answer)<=10?1:2,q.answer,{fontVariant:true,short:'¿Qué número viene después?'});
  }else if(q.trace){out.push(add(q,'trace',1,q.model));}
  else if(q.id.startsWith('meaning-sentence-')){
   addPair(q,'meaning',1,q.model,{model:lower(q.model),fontVariant:true});
  }else if(q.id.startsWith('meaning-')){out.push(add(q,'read',1,q.model,false));}
 }
 for(const q of words){
  const target=q.answer,letters=[...target];
  if(letters.length<=8&&letters.length>=2){
   const seq=letters;const g=item('v2-spell-'+target,'trace',target,buildChoices(seq,letterTexts),{build:true,sequence:seq,hideModel:true,visual:q.visual,model:target,short:'Armá con letras.',spoken:'Armá la palabra '+target+'. Tocá las letras en orden.'});
   addPair(g,'build',3,target,{options:buildChoices(seq,[...letterTexts].reverse()),fontVariant:true});
  }
 }
 const initials=[['MAMÁ','👩','MA'],['MESA','🍽️','ME'],['PAPÁ','👨','PA'],['PELOTA','⚽','PE'],['LUNA','🌙','LU'],['PATO','🦆','PA'],['MANZANA','🍎','MAN'],['GATO','🐱','GA']];
 for(const [w,pic,s] of initials){
  const opts=distract(s,unique(initials.map(x=>x[2])));
  const q=item('v2-initial-'+w,'syllables',s,opts,{visual:pic,requiresAudio:true,short:'¿Cómo empieza?',spoken:'Escuchá: '+w+'. ¿Con qué sílaba empieza?',model:s});
  addPair(q,'sounds',1,w,{options:opts.map(lower),answer:lower(s),model:lower(s)});
 }
 const phrases=[['EL GATO TOMA AGUA','🐱 💧','🐶 🍎','🐱 ⚽'],['EL PERRO COME PAN','🐶 🍞','🐶 💧','🐱 🍞'],['LA PELOTA ES ROJA','🔴 ⚽','🔵 ⚽','🔴 🚗'],['EL PATO NADA','🦆 🌊','🐱 🌊','🦆 🍞'],['EL SOL BRILLA','☀️','🌙','🌧️'],['LA LUNA ESTÁ EN EL CIELO','🌙 ☁️','☀️ ☁️','🐱 🏠'],['EL GATO COME','🐱 🍽️','🐶 🍽️','🐱 💧'],['EL AUTO ES AZUL','🔵 🚗','🔴 🚗','🔵 ⚽']];
 for(const [i,[phrase,answer,...wrong]] of phrases.entries()){
   const stage=i<4?1:2;
   const q=item('v2-phrase-'+i,'meaning',answer,[answer,...wrong],{model:phrase,read:true,short:'Elegí el dibujo.'});
   addPair(q,'meaning',stage,phrase,{model:lower(phrase),fontVariant:true});
 }
 return out;
}
const assessed=a=>a.adaptiveVersion===2&&!a.practice&&a.mode!=='guided'&&['independent','assisted','skipped'].includes(a.outcome);
const passed=a=>a.outcome==='independent'&&!a.hints&&!a.errors;
const chronological=rows=>[...rows].sort((a,b)=>(a.at||0)-(b.at||0));
export function skillEvidence(pool,attempts,skill,stage){
 const qs=pool.filter(q=>q.skill===skill&&q.stage===stage&&!q.trace),by=new Map(qs.map(q=>[q.id,q]));
 const all=chronological(attempts.filter(a=>assessed(a)&&by.has(a.id))),recent=all.slice(-20),clean=recent.filter(passed);
 const days=new Set(recent.map(a=>a.day).filter(Boolean)),targets=new Set(clean.map(a=>by.get(a.id).target));
 const transfer=clean.some(a=>{const q=by.get(a.id);return q.transfer&&all.some(b=>passed(b)&&!by.get(b.id).transfer&&by.get(b.id).target===q.target&&b.day!==a.day&&a.at-b.at>=DAY);});
 const accuracy=recent.length?Math.round(100*clean.length/recent.length):null;
 const enough=recent.length>=10&&days.size>=3&&targets.size>=Math.min(4,new Set(qs.map(q=>q.target)).size);
 const mastered=Boolean(qs.length&&enough&&accuracy>=90&&transfer);
 const decision=!recent.length?'Explorar':mastered?'Consolidado en la app':accuracy<40?'Recuperar apoyos':accuracy<60?'Cambiar presentación':accuracy<80?'Reforzar':'Consolidar y comprobar';
 return {skill,stage,attempts:recent.length,days:days.size,targets:targets.size,accuracy,transfer,mastered,decision};
}
export function skillMap(pool,attempts){
 return Object.entries(SKILLS).map(([skill,s])=>{
  if(skill==='trace')return {skill,label:s.label,stage:1,max:1,mastered:0,practice:true,attempts:attempts.filter(a=>a.area==='trace'&&a.practice).length,decision:'Práctica motriz; sin dominio automático',stages:[]};
  const stages=s.levels.map((_,i)=>skillEvidence(pool,attempts,skill,i+1));let mastered=0;for(const e of stages){if(!e.mastered)break;mastered++;}
  const stage=Math.min(mastered+1,stages.length);return {...stages[stage-1],skill,label:s.label,stage,max:stages.length,mastered,stageLabel:s.levels[stage-1],stages};
 });
}
export function reviewInfo(rows,now=Date.now()){
 const r=chronological(rows.filter(a=>a.adaptiveVersion===2&&!a.practice&&a.mode!=='guided')),last=r.at(-1);if(!last)return {due:false,seen:false,streak:0,dueAt:null};
 const days=new Set();for(let i=r.length-1;i>=0;i--){if(!passed(r[i]))break;days.add(r[i].day);}
 const streak=days.size;const dueAt=(last.at||0)+DAY*intervals[Math.min(Math.max(0,streak-1),intervals.length-1)];
 return {due:now>=dueAt,seen:true,streak,dueAt,last};
}
export function confusions(pool,attempts){
 const by=new Map(pool.map(q=>[q.id,q])),counts=new Map();
 for(const a of attempts.filter(x=>x.adaptiveVersion===2).slice(-120)){const q=by.get(a.id);if(!q||!Array.isArray(a.wrongChoices))continue;
  for(const wrong of new Set(a.wrongChoices)){if(typeof wrong!=='string'||!wrong)continue;const expected=q.build?(q.sequence||q.options).join(' · '):q.answer;const key=q.skill+'|'+expected+'|'+wrong;const v=counts.get(key)||{skill:q.skill,expected,wrong,count:0,days:new Set()};v.count++;v.days.add(a.day);counts.set(key,v);}
 }
 return [...counts.values()].filter(x=>x.count>=2).map(x=>({...x,days:x.days.size})).sort((a,b)=>b.count-a.count).slice(0,8);
}
const pattern=['review','learn','review','probe','review','review','learn','review','review','learn','review','probe','review','learn','review','review','probe','review','learn','review'];
export function selectActivity(pool,attempts,{area='mixed',used=[],step=0,now=Date.now(),rng=Math.random}={}){
 const map=skillMap(pool,attempts),levels=new Map(map.map(s=>[s.skill,s])),byId=new Map(),byTarget=new Map();
 for(const a of attempts){if(!byId.has(a.id))byId.set(a.id,[]);byId.get(a.id).push(a);}
 const eligible=pool.filter(q=>(area==='mixed'||q.area===area)&&q.stage<= (levels.get(q.skill)?.stage||1));
 const unused=eligible.filter(q=>!used.includes(q.id));const list=unused.length?unused:eligible;if(!list.length)return null;
 for(const q of eligible){const k=q.skill+'|'+q.stage+'|'+q.target;const rows=byTarget.get(k)||[];rows.push(...(byId.get(q.id)||[]));byTarget.set(k,rows);}
 const mode=pattern[step%pattern.length],usedTargets=new Set(eligible.filter(q=>used.includes(q.id)).map(q=>q.skill+'|'+q.target));
 const usedSkills=new Map();for(const q of eligible.filter(x=>used.includes(x.id)))usedSkills.set(q.skill,(usedSkills.get(q.skill)||0)+1);const issues=confusions(pool,attempts);
 const ranked=list.map(q=>{
  const level=levels.get(q.skill),rows=byId.get(q.id)||[],allTarget=byTarget.get(q.skill+'|'+q.stage+'|'+q.target)||[],review=reviewInfo(rows,now),last=chronological(rows.filter(a=>a.adaptiveVersion===2)).at(-1);
  const prior=allTarget.some(a=>assessed(a)&&passed(a)&&now-a.at>=DAY&&a.day!==new Date(now).toLocaleDateString('sv-SE'));
  const transferReady=q.transfer&&prior;
  const guided=!q.trace&&last&&last.mode!=='guided'&&((last.outcome==='assisted'&&last.errors>=2)||last.outcome==='skipped');
  let score=rng()*2+(area==='mixed'?(usedSkills.get(q.skill)||0)*9:0);
  if(usedTargets.has(q.skill+'|'+q.target))score+=15;
  if(q.stage<level.stage)score+=review.due?-2:10;
  if(q.transfer&&!transferReady)score+=18;
  if(q.trace)score+=area==='mixed'?(step%6===4?-7:10):0;
  if(mode==='review'){score+=review.due?-18:review.seen?2:8;if(guided)score-=12;}
  if(mode==='learn'){score+=!review.seen?-10:review.due?-7:4;if(guided)score-=10;}
  if(mode==='probe'){score+=transferReady?-23:!review.seen?-5:review.due?-7:5;}
  if(level.attempts===0&&!q.trace)score-=5;
  const repeated=issues.filter(i=>i.skill===q.skill&&i.expected===q.answer);if(repeated.length&&mode!=='probe')score-=Math.min(6,repeated[0].count*2);
  if(level.accuracy!==null&&level.accuracy<60)score-=3;
  if(review.streak>=3&&!review.due)score+=10;
  const actual=q.trace?'practice':guided?'guided':transferReady?'probe':review.seen?'review':'learn';
  return {q,mode:actual,score,distractors:repeated.map(i=>i.wrong).filter(x=>q.options.includes(x)&&x!==q.answer),optionCount:q.transfer||q.stage>1||actual==='probe'||level.accuracy>=80&&level.attempts>=6?3:2};
 });
 ranked.sort((a,b)=>a.score-b.score);return ranked[0];
}
export function guidedOptions(q,plan){
 if(q.trace)return [];
 if(q.build)return shuffle(q.options.map((s,i)=>({s,i})));
 const n=plan?.optionCount||2;
 const wrong=unique([...(plan?.distractors||[]).filter(x=>q.options.includes(x)&&x!==q.answer),...shuffle(q.options.filter(x=>x!==q.answer))]);return shuffle([q.answer,...wrong.slice(0,n-1)]);
}
