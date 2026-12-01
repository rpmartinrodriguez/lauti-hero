import {initializeApp} from 'firebase/app';
import {getAuth,onAuthStateChanged,signInWithEmailAndPassword,signOut,sendPasswordResetEmail} from 'firebase/auth';
import {getFirestore,collection,doc,getDocsFromServer,getDocFromServer,writeBatch,serverTimestamp} from 'firebase/firestore';
const firebaseConfig={apiKey:"AIzaSyB7Z43xAgRQPswGIAp8N_HPcvMxQb8qgi8",authDomain:"academia-lau.firebaseapp.com",projectId:"academia-lau",storageBucket:"academia-lau.firebasestorage.app",messagingSenderId:"1043189808454",appId:"1:1043189808454:web:2f29f529eb90ad1e217947"};
const app=initializeApp(firebaseConfig);
const auth=getAuth(app),db=getFirestore(app);
export const ready=()=>auth.authStateReady();
export const user=()=>auth.currentUser;
export const watch=fn=>onAuthStateChanged(auth,fn);
export async function login(email,password){return (await signInWithEmailAndPassword(auth,email,password)).user;}
export const logout=()=>signOut(auth);
export const resetPassword=email=>sendPasswordResetEmail(auth,email);
export function key(row){if(typeof row.eventId==='string'&&/^[a-zA-Z0-9_-]{1,120}$/.test(row.eventId))return row.eventId;let h=2166136261;const s=JSON.stringify(row);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return 'legacy-'+String(row.at||0)+'-'+(h>>>0).toString(36);}
export function mergeRows(a,b){const map=new Map();for(const r of [...a,...b]){if(!r||typeof r!=='object')continue;const eventId=key(r);map.set(eventId,{...r,eventId});}return [...map.values()].sort((x,y)=>Number(x.at)-Number(y.at)||x.eventId.localeCompare(y.eventId));}
function requireOwner(uid){if(auth.currentUser?.uid!==uid)throw new Error('account-changed');}
export async function sync(uid,local,settingsDirty){
 requireOwner(uid);
 const attemptsRef=collection(db,'users',uid,'attempts'), sessionsRef=collection(db,'users',uid,'sessions'), settingsRef=doc(db,'users',uid,'profile','settings');
 const [as,ss,ps]=await Promise.all([getDocsFromServer(attemptsRef),getDocsFromServer(sessionsRef),getDocFromServer(settingsRef)]);
 requireOwner(uid);
 const remoteAttempts=as.docs.map(d=>({...d.data(),eventId:d.id})),remoteSessions=ss.docs.map(d=>({...d.data(),eventId:d.id}));
 const existingA=new Set(as.docs.map(d=>d.id)),existingS=new Set(ss.docs.map(d=>d.id));
 const attempts=mergeRows(remoteAttempts,local.attempts),sessions=mergeRows(remoteSessions,local.sessions);
 const writes=[];
 for(const row of attempts)if(!existingA.has(row.eventId))writes.push([doc(attemptsRef,row.eventId),row]);
 for(const row of sessions)if(!existingS.has(row.eventId))writes.push([doc(sessionsRef,row.eventId),row]);
 const remote=ps.exists()?ps.data():null;
 const evaluated=Boolean(remote?.evaluated||local.evaluated);
 const profile=settingsDirty||!remote?{theme:local.theme,settings:local.settings,custom:local.custom,evaluated}:{theme:remote.theme,settings:remote.settings,custom:remote.custom,evaluated};
 if(settingsDirty||!remote||evaluated!==remote.evaluated)writes.push([settingsRef,{...profile,updatedAt:serverTimestamp()}]);
 for(let i=0;i<writes.length;i+=200){requireOwner(uid);const batch=writeBatch(db);for(const [ref,value] of writes.slice(i,i+200))batch.set(ref,value);await batch.commit();}
 requireOwner(uid);
 return {attempts,sessions,...profile};
}
