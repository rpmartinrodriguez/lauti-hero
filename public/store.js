const KEY='lauti-hero-v1';
export function defaults(){return {theme:'spider',settings:{block:4,rest:2,rounds:2,voice:true},attempts:[],sessions:[],custom:[],evaluated:false};}
export function load(){try{const d=JSON.parse(localStorage.getItem(KEY)||'null');if(!d||typeof d!=='object')return defaults();const base=defaults();return {...base,...d,settings:{...base.settings,...d.settings},attempts:Array.isArray(d.attempts)?d.attempts:[],sessions:Array.isArray(d.sessions)?d.sessions:[],custom:Array.isArray(d.custom)?d.custom:[]};}catch{return defaults();}}
export function save(data){try{localStorage.setItem(KEY,JSON.stringify(data));return true;}catch{return false;}}
export function reset(){try{localStorage.removeItem(KEY);}catch{}return defaults();}
