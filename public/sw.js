const CACHE='lauti-hero-v2.0.3',AUDIO_CACHE='lauti-hero-azure-audio-v1';const ASSETS=['./','./index.html','./style.css','./print.css','./app.js','./engine.js','./adaptive.js','./store.js','./account-store.js','./checkpoint.js','./experience.js','./hero.js','./voice-pack.js','./azure-prompts.js','./cloud.js','./icon.svg','./maskable.svg','./manifest.webmanifest'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('lauti-hero-')&&k!==CACHE&&k!==AUDIO_CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
async function audioResponse(request){
 const cache=await caches.open(AUDIO_CACHE),fullRequest=new Request(request.url);let full=await cache.match(fullRequest);
 if(!full){full=await fetch(fullRequest);if(!full.ok||!(full.headers.get('content-type')||'').startsWith('audio/'))return full;try{await cache.put(fullRequest,full.clone());}catch{}}
 const range=request.headers.get('range');if(!range)return full;
 const bytes=await full.arrayBuffer(),length=bytes.byteLength,m=/^bytes=(\d*)-(\d*)$/.exec(range);
 let start=0,end=length-1;if(m){if(m[1]){start=Number(m[1]);if(m[2])end=Math.min(end,Number(m[2]));}else if(m[2])start=Math.max(0,length-Number(m[2]));else start=length;}else start=length;
 if(start>=length||end<start)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+length}});
 return new Response(bytes.slice(start,end+1),{status:206,headers:{'Content-Type':'audio/mpeg','Content-Range':'bytes '+start+'-'+end+'/'+length,'Content-Length':String(end-start+1),'Accept-Ranges':'bytes'}});
}
self.addEventListener('fetch',event=>{const url=new URL(event.request.url);if(event.request.method!=='GET'||url.origin!==self.location.origin)return;if(/\/audio\/azure-[a-f0-9]{32}\.mp3$/.test(url.pathname)){event.respondWith(audioResponse(event.request).catch(()=>fetch(event.request)));return;}event.respondWith(fetch(event.request).then(response=>{if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(c=>c.put(event.request,copy)).catch(()=>{}));}return response;}).catch(async()=>await caches.match(event.request)||(event.request.mode==='navigate'?await caches.match('./index.html'):Response.error())));});
