const VERSION='lifewise-shell-v0.7.1-r2';
const SHELL=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./icon-maskable-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(VERSION).then(cache=>cache.addAll(SHELL))));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('lifewise-shell-')&&key!==VERSION)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const request=event.request, url=new URL(request.url), scope=new URL(self.registration.scope);
 if(request.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
 if(request.mode==='navigate'){
  event.respondWith((async()=>{try{const response=await fetch(request);if(response.ok)return response;}catch{}return (await caches.open(VERSION)).match('./index.html');})());
 }else if(SHELL.some(file=>new URL(file,scope).href===url.href)){
  event.respondWith((async()=>{const cache=await caches.open(VERSION);return await cache.match(request)||fetch(request)})());
 }
 // No third-party requests, barcode lookups, product photographs, or private data cached.
});
