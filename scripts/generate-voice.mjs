// Explicit one-off generation, never called by npm build. Do not pass child data.
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {catalog} from '../public/engine.js';
import {spokenPrompt} from '../public/experience.js';
const fixed=['Hola, héroe. Tocá jugar para empezar. También podés elegir un juego o cambiar de héroe.','Elegí un juego. Palabras, letras, sílabas, números, dibujar o entender.','Elegí tu héroe. Araña o fuerza.','Héroe araña','Héroe fuerza','¡Bien hecho! Tocá seguir.','¡Muy bien! Tocá seguir.','¡Bien! Buscá la siguiente parte.','Probemos otra pieza.','Mirá la pieza marcada.','Probá otra vez.','Mirá la pista. Tocá la opción marcada.','Vamos a descansar un minuto. Respirá tranquilo, a tu ritmo.','Energía recargada. Tocá seguir cuando estés listo.','Gran entrenamiento. Gracias por practicar, héroe.','Hola, héroe. Vamos a jugar. Escuchá, mirá y tocá. ¡Muy bien!'];
const texts=[...new Set([...fixed,...catalog([]).map(spokenPrompt)])];
const args=new Set(process.argv.slice(2));
if(!args.has('--generate')){console.log('Consignas genéricas:',texts.length,'\nPara generar una sola vez: npm run voice:generate -- --generate');process.exit(0);}
if(!process.env.OPENAI_API_KEY)throw Error('Configurar OPENAI_API_KEY en la terminal, nunca en el código.');
const model=process.env.OPENAI_TTS_MODEL||'gpt-4o-mini-tts',voice=process.env.OPENAI_TTS_VOICE||'coral';
await mkdir('public/audio',{recursive:true});const manifest={};
for(const text of texts){
 const id=createHash('sha256').update(model+'\n'+voice+'\n'+text+'\nrioplatense-v1').digest('hex').slice(0,24),file='public/audio/'+id+'.mp3';
 let exists=false;try{exists=(await readFile(file)).length>0;}catch{}
 if(!exists){const response=await fetch('https://api.openai.com/v1/audio/speech',{method:'POST',headers:{Authorization:'Bearer '+process.env.OPENAI_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({model,voice,input:text,instructions:'Speak in native Latin American Spanish with a gentle Argentine Rioplatense accent. Clear, warm, patient, natural voice for a ten-year-old. Slow but not exaggerated, no background sounds, say exactly the input. Do not add words.',response_format:'mp3'})});if(!response.ok)throw Error('Speech API HTTP '+response.status+'; revisá modelo, saldo y acceso. No se mostrará la clave.');await writeFile(file,Buffer.from(await response.arrayBuffer()));}
 manifest[text]='./audio/'+id+'.mp3';console.log('Audio',Object.keys(manifest).length,'/',texts.length);
}
await writeFile('public/voice-pack.js','// Generated AI voice; generic prompts only.\nexport const voicePack=Object.freeze('+JSON.stringify(manifest,null,2)+');\nexport const voicePackInfo=Object.freeze({provider:"openai"});\n');
console.log('Listo. Revisar pronunciación y subir public/audio y public/voice-pack.js. No subir claves.');
