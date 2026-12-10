import {adaptiveCatalog} from './adaptive.js';
import {spokenPrompt} from './experience.js';
export const TEACHER='es-AR-ElenaNeural', HERO='es-AR-TomasNeural';
export const TEST_TEACHER='Hola, héroe. Escuchá, mirá y tocá. Vamos a aprender juntos.';
export const TEST_HERO='¡Hola, héroe! Vamos a entrenar nuestros poderes. ¡Vos podés!';
const HERO_TEXTS=['Hola, héroe. Tocá jugar para empezar. También podés elegir un juego o cambiar de héroe.','Elegí un juego. Palabras, letras, sílabas, números, dibujar o entender.','Elegí tu héroe. Araña o fuerza.','Héroe araña','Héroe fuerza','¡Bien hecho! Tocá seguir.','¡Muy bien! Tocá seguir.','¡Bien! Buscá la siguiente parte.','Probemos otra pieza.','Mirá la pieza marcada.','Probá otra vez.','Mirá la pista. Tocá la opción marcada.','Vamos a descansar un minuto. Respirá tranquilo, a tu ritmo.','Energía recargada. Tocá seguir cuando estés listo.','Gran entrenamiento. Gracias por practicar, héroe.',TEST_HERO];
export function genericPrompts(){
 const map=new Map();
 for(const q of adaptiveCatalog([])){const text=spokenPrompt(q);if(typeof text==='string'&&text.trim())map.set(text,TEACHER);}
 map.set(TEST_TEACHER,TEACHER);
 for(const text of HERO_TEXTS)map.set(text,HERO);
 return [...map].map(([text,voice])=>({text,voice}));
}
export function escapeXml(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));}
export function speechMarkup(text,voice){
 if(![TEACHER,HERO].includes(voice))throw Error('Voz no autorizada');
 // Keep full syllables intact; do not synthesize isolated phonemes as assessment.
 return '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="es-AR"><voice name="'+voice+'"><prosody rate="-5%">'+escapeXml(text)+'</prosody></voice></speak>';
}
export function regionValid(region){return typeof region==='string'&&/^[a-z][a-z0-9]{1,30}$/.test(region);}
