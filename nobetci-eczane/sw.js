const C='nobet-1',F=['./','manifest.json','icon-180.png','icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('nobet-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// Nöbet verisi hiçbir zaman bu önbellekten gelmez, uygulama onu kendi saklar
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('veri.json'))return;
  const k=r.mode==='navigate'?'./':r,n=fetch(r).then(async x=>{if(x.ok)await(await caches.open(C)).put(k,x.clone());return x});
  e.waitUntil(n.catch(()=>{}));e.respondWith(caches.open(C).then(c=>c.match(k)).then(m=>m||n))});
