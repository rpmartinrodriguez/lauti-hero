import {defaults} from './store.js';
const prefix='lauti-hero-account-v1:';
export function readAccount(uid){const base={data:defaults(),enabled:false,dirty:false,revision:0,lastSync:null};try{const value=JSON.parse(localStorage.getItem(prefix+uid)||'null');if(!value||!value.data)return base;const d=value.data;return {...base,...value,data:{...defaults(),...d,settings:{...defaults().settings,...d.settings},attempts:Array.isArray(d.attempts)?d.attempts:[],sessions:Array.isArray(d.sessions)?d.sessions:[],custom:Array.isArray(d.custom)?d.custom:[]}};}catch{return base;}}
export function writeAccount(uid,value){try{localStorage.setItem(prefix+uid,JSON.stringify(value));return true;}catch{return false;}}
export function eventId(){return globalThis.crypto?.randomUUID?.()||('event-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));}
