const VERSION='lifewise-shell-v2.3.13-photo-sample-fallback';
const SHELL=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./icon-maskable-512.png'];
const OCR=['./tesseract.min.js','./worker.min.js','./tesseract-core-lstm.js','./tesseract-core-lstm.wasm','./eng.traineddata.gz'];
self.addEventListener('install',event=>event.waitUntil(caches.open(VERSION).then(cache=>cache.addAll(SHELL.map(f=>new Request(new URL(f,self.registration.scope),{cache:'reload'}))))));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const cache=await caches.open(VERSION);
 for(const key of await caches.keys())if(key.startsWith('lifewise-shell-')&&key!==VERSION){
  const old=await caches.open(key);
  for(const file of OCR){const url=new URL(file,self.registration.scope).href;if(!await cache.match(url)){const response=await old.match(url);if(response)await cache.put(url,response);}}
  await caches.delete(key);
 }
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const request=event.request, url=new URL(request.url), scope=new URL(self.registration.scope);
 if(request.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
 if(request.mode==='navigate'){
  event.respondWith((async()=>{try{const response=await fetch(request,{cache:"no-cache"});if(response.ok)return response;}catch{}return (await caches.open(VERSION)).match('./index.html');})());
 }else if(OCR.some(file=>new URL(file,scope).href===url.href)){
  event.respondWith((async()=>{const cache=await caches.open(VERSION);const cached=await cache.match(request);if(cached)return cached;const response=await fetch(request);if(response.ok)await cache.put(request,response.clone());return response;})());
 }else if(SHELL.some(file=>new URL(file,scope).href===url.href)){
  event.respondWith((async()=>{const cache=await caches.open(VERSION);return await cache.match(request)||fetch(request)})());
 }
 // No third-party requests, barcode lookups, product photographs, or private data cached.
});
