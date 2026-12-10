// Checkpoint stored atomically with the attempt history in the existing owner-specific local record.
export function makeCheckpoint(session,current,screen,restUntil,now=Date.now()){
 if(!session||!current||!['mission','rest'].includes(screen))return null;
 const {pool,...small}=session;
 return {version:1,savedAt:now,screen,restUntil:screen==='rest'?restUntil:0,session:JSON.parse(JSON.stringify(small)),current:JSON.parse(JSON.stringify(current))};
}
export function restoreCheckpoint(raw,pool,now=Date.now()){
 if(!raw||raw.version!==1||!['mission','rest'].includes(raw.screen))return null;
 const s=raw.session,c=raw.current;
 if(!s||!c?.q||!Array.isArray(c.options)||!Array.isArray(c.strokes)||!Array.isArray(c.pieces)||!Array.isArray(c.usedPieces)||!Array.isArray(c.wrongChoices)||!Array.isArray(s.used)||!Number.isInteger(s.target)||s.target<1||s.target>30||!Number.isInteger(s.done)||s.done<0||s.done>s.target||!Number.isFinite(s.started)||!Number.isFinite(s.blockStarted)||!Number.isFinite(raw.savedAt)||!pool.some(q=>q.id===c.q.id)||s.isEval&&!Array.isArray(s.queue))return null;
 const copy=JSON.parse(JSON.stringify({session:s,current:c})),gap=Math.max(0,now-raw.savedAt);
 copy.session.pool=pool;copy.session.started+=gap;copy.session.blockStarted+=gap;
 return {...copy,screen:raw.screen,restUntil:raw.restUntil};
}
export function checkpointProgress(raw){return raw?.version===1&&Number.isInteger(raw.session?.target)&&Number.isInteger(raw.session?.done)?{done:raw.session.done,target:raw.session.target,area:raw.session.area,at:raw.savedAt}:null;}
export function rangeRows(rows,days,now=Date.now()){return days==='all'?rows:rows.filter(x=>Number(x.at)>=now-Number(days)*86400000);}
