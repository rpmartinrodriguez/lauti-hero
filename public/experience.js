const KEY='lauti-hero-voice-v12';
const locales=['es-ar','es-419','es-uy','es-mx','es-co','es-cl','es-pe','es-us','es-ve','es-ec','es-bo','es-py','es-cr','es-pa','es-do','es-gt','es-sv','es-hn','es-ni','es-pr','es-cu'];
const norm=s=>String(s||'').toLowerCase().replace(/_/g,'-');
export function voiceList(voices){return voices.filter(v=>/^es(?:-|$)/.test(norm(v.lang))).sort((a,b)=>rank(a)-rank(b)||String(a.name).localeCompare(String(b.name)));}
function rank(v){const lang=norm(v.lang),i=locales.indexOf(lang);return (i<0?(lang==='es'?60:100):i*2)+(v.localService===false?1:0);}
export function chooseVoice(voices,preferred=''){const sorted=voiceList(voices);return sorted.find(v=>v.voiceURI===preferred)||sorted[0]||null;}
export function voicePrefs(){try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');return {uri:typeof v.uri==='string'?v.uri:'',rate:[.7,.8,.9,1].includes(v.rate)?v.rate:.8,engine:v.engine==='system'?'system':'auto'};}catch{return {uri:'',rate:.8,engine:'auto'};}}
export function saveVoicePrefs(uri,rate,engine='auto'){try{localStorage.setItem(KEY,JSON.stringify({uri,rate,engine}));}catch{}}
export function isLatin(v){return !!v&&locales.includes(norm(v.lang));}
export function choicesFor(q,attempts,isEval=false){if(q.trace)return [];if(q.build)return q.options.map((s,i)=>({s,i}));const independent=attempts.filter(a=>a.area===q.area&&a.outcome==='independent').length;return [q.answer,...q.options.filter(x=>x!==q.answer).slice(0,isEval||independent>=6?2:1)];}
export function audioOnly(q){return q.requiresAudio??(q.area==='letters'||q.area==='syllables'&&!q.build);}
export function shortPrompt(q){if(q.short)return q.short;if(q.trace)return 'Dibujá con el dedo.';if(q.build)return 'Armá la palabra.';if(q.count)return '¿Cuántos hay?';if(q.read)return 'Elegí el dibujo.';if(audioOnly(q))return 'Escuchá y tocá.';if(q.id.startsWith('number-'))return '¿Cuál sigue?';return 'Buscá la palabra.';}
export function spokenPrompt(q){if(q.spoken)return q.spoken;if(q.trace)return 'Dibujá la letra '+q.model+' con tu dedo.';if(q.build)return 'Armá la palabra '+q.model+'. Tocá una parte por vez.';if(q.count)return 'Contá los escudos. Tocá el número.';if(q.read)return 'Mirá la palabra. Tocá el dibujo correcto.';return q.prompt;}
