const P='kumpanya-',C=P+'1',F=['./','oyun.js','kural.js','veri.js','tasvir.js','baslik.woff2','as-latin-500.woff2','as-latin-700.woff2','as-latin-ext-500.woff2','as-latin-ext-700.woff2','manifest.json','icon-180.png','icon-512.png','ses/m-yol.mp3','ses/m-kavga.mp3',...['dugme','kesik','darbe','isik','soz','kirik','iyi','siper','dus','yara','alkis','tezahurat'].map(x=>'ses/'+x+'.wav')];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(P)&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// Dosyalar birbirine bağlı: hep aynı sürümden aç. Değişiklikte üstteki sürüm numarasını artır.
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(caches.open(C).then(c=>c.match(r.mode==='navigate'?'./':r)).then(m=>m||fetch(r)))});
