/* Белая мгла: обновление 03.12.2026.
   No stale offline snapshots. HTML, CSS, JS and JSON are network-fresh.
   Player progress in localStorage/IndexedDB is never touched. */
self.addEventListener('install',function(event){
  // Release the previous worker immediately.
  self.skipWaiting();
});

self.addEventListener('activate',function(event){
  event.waitUntil((async function(){
    // Delete only site-owned legacy caches. Keep local player data intact.
    const names=await caches.keys();
    await Promise.all(names.filter(function(name){
      return name.startsWith('belaya-mgla-');
    }).map(function(name){return caches.delete(name)}));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch',function(event){
  const request=event.request;
  if(request.method!=='GET')return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin)return;
  // Always validate navigation and UI code with the server. An unchanged
  // file can reuse its HTTP-cached bytes after a conditional response.
  if(request.mode==='navigate' || /\.(?:html|css|js|json|webmanifest)$/i.test(url.pathname)){
    event.respondWith(fetch(request,{cache:'no-cache'}));
  }
  // Images and media retain native browser caching to save bandwidth.
});
