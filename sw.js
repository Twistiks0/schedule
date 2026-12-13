const CACHE='raspisanie-v1';
const FILES=['./','index.html','schedule.json','manifest.webmanifest','apple-touch-icon.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
// сначала сеть (чтобы приходили обновления), без сети или при медленной - сохранённая копия
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const net=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok)cache.put(e.request,r.clone());return r});
    const saved=await cache.match(e.request,{ignoreSearch:true});
    if(!saved)return net;
    return Promise.race([net.then(r=>r.ok?r:saved),new Promise(res=>setTimeout(()=>res(saved),2500))]).catch(()=>saved);
  })());
});
