const C='abonelik-4',F=['./','manifest.json','icon-180.png','icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('abonelik-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// Önbellekten hemen aç, yeni sürümü arkada indir
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  // Alt klasörlerdeki diğer uygulamalara karışma
  if(new URL(r.url).pathname.slice(new URL(registration.scope).pathname.length).match(/^(nobetci-eczane|is-planim|oyun)/))return;
  const k=r.mode==='navigate'?'./':r;
  const n=fetch(r).then(async x=>{if(x.ok)await(await caches.open(C)).put(k,x.clone());return x});
  e.waitUntil(n.catch(()=>{}));e.respondWith(caches.match(k).then(m=>m||n))});
