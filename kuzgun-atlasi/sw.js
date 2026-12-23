const P='atlas-',C=P+'2',F=['./','manifest.json','icon-180.png','icon-512.png','veri.js','motor.js','arazi.webp','yukseklik.bin'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(P)&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  const k=r.mode==='navigate'?'./':r,n=fetch(r).then(async x=>{if(x.ok)await(await caches.open(C)).put(k,x.clone());return x});
  e.waitUntil(n.catch(()=>{}));e.respondWith(caches.open(C).then(c=>c.match(k)).then(m=>m||n))});
