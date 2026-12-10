import {mkdir,writeFile,readFile,copyFile,rename} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {createHash} from 'node:crypto';
import {genericPrompts,speechMarkup,regionValid} from '../public/azure-prompts.js';
const FORMAT='audio-24khz-48kbitrate-mono-mp3', REV='azure-ar-v1';
export function clipId(text,voice){return createHash('sha256').update(JSON.stringify([REV,FORMAT,voice,speechMarkup(text,voice)])).digest('hex').slice(0,32);}
async function validFile(path){try{const b=await readFile(path);return validMp3(b);}catch{return false;}}
export function validMp3(bytes){return bytes.length>128&&((bytes[0]===73&&bytes[1]===68&&bytes[2]===51)||(bytes[0]===255&&(bytes[1]&224)===224));}
async function synthesize({text,voice},key,region,fetcher){
 const response=await fetcher('https://'+region+'.tts.speech.microsoft.com/cognitiveservices/v1',{
  method:'POST',headers:{'Ocp-Apim-Subscription-Key':key,'Content-Type':'application/ssml+xml','X-Microsoft-OutputFormat':FORMAT,'User-Agent':'LAUTI-HERO-build'},body:speechMarkup(text,voice),signal:AbortSignal.timeout(15000)});
 if(!response.ok)throw new Error('Azure Speech HTTP '+response.status);
 const bytes=Buffer.from(await response.arrayBuffer());if(!validMp3(bytes))throw new Error('Respuesta de audio inválida');
 return bytes;
}
export async function generateAzurePack({outputDir='dist',cacheDir='node_modules/.cache/lauti-azure',key=process.env.AZURE_SPEECH_KEY,region=process.env.AZURE_SPEECH_REGION,fetcher=fetch,prompts=genericPrompts(),log=console.log}={}){
 const list=prompts,chars=list.reduce((n,p)=>n+p.text.length,0);
 if(!key&&!region){log('Azure Speech: sin credenciales; se conserva el motor de voz anterior.');return {enabled:false,count:0,total:list.length};}
 if(!key||!regionValid(region)){log('Azure Speech: configuración incompleta o región inválida; se conserva la voz anterior.');return {enabled:false,count:0,total:list.length};}
 const root=resolve(outputDir),cache=resolve(cacheDir),audio=join(root,'audio');await mkdir(audio,{recursive:true});await mkdir(cache,{recursive:true});
 const manifest={};let generated=0,reused=0,failed=0,stop=false;
 // Bounded catalog, sequential requests. No caller-controlled text or runtime API.
 for(const p of list){
  const id=clipId(p.text,p.voice),name='azure-'+id+'.mp3',cached=join(cache,name),dest=join(audio,name);
  try{
   if(await validFile(cached)){await copyFile(cached,dest);reused++;}
   else {if(stop)continue;const bytes=await synthesize(p,key,region,fetcher);const temp=cached+'.tmp';await writeFile(temp,bytes);await rename(temp,cached);await copyFile(cached,dest);generated++;}
   manifest[p.text]='./audio/'+name;
  }catch(e){failed++;log('Azure Speech: '+(/^Azure Speech HTTP \d+$/.test(e.message)?e.message:'no se pudo generar o guardar un audio')+'; se conservará el respaldo.');stop=true;}
 }
 const count=Object.keys(manifest).length;
 if(count){await writeFile(join(root,'voice-pack.js'),'// Generated build output; no credentials or personal data.\nexport const voicePack=Object.freeze('+JSON.stringify(manifest,null,2)+');\nexport const voicePackInfo=Object.freeze('+JSON.stringify({provider:'azure',count,total:list.length})+');\n');}
 log('Azure Speech: '+count+'/'+list.length+' audios; '+generated+' nuevos, '+reused+' reutilizados, '+failed+' fallidos. Catálogo: '+chars+' caracteres de texto.');
 return {enabled:count>0,count,total:list.length,generated,reused,failed};
}
