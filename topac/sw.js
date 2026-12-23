const P='topac-',C=P+'1',F=['./','oyun.js','sim.js','sahne.js','three.min.js','pixelify.woff2','pixelify-ext.woff2','rakam.woff2','manifest.json','icon-180.png','icon-512.png','ses/muzik.mp3',...['dugme','atil','vur','tik','duvar','blok','savustur','kalkan','hak','odul','patla','say','basla'].map(x=>'ses/'+x+'.wav')];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(P)&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// Dosyalar birbirine bağlı: hep aynı sürümden aç. Değişiklikte üstteki sürüm numarasını artır.
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(caches.open(C).then(c=>c.match(r.mode==='navigate'?'./':r)).then(m=>m||fetch(r)))});
