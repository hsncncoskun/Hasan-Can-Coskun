const P='damla-',C=P+'3',F=['./','oyun.js','sahne.js','dunya.js','ses.js','sozler.js','config.js','three.min.js','modeller.glb','baloo.woff2','baloo-ext.woff2','manifest.json','icon-180.png','icon-512.png','ses/deniz.mp3','ses/bulut.mp3','ses/dag.mp3','ses/orman.mp3','ses/sarki.mp3',
  ...'hosgeldin ev d1 d2 d3 d4 b1 b2 b3 b4 b5 b6 g1 g2 g3 g4 g5 o1 o2 o3 o4 o5 o6 o7 n1 n2 n3 n4 son sicak soguk su buz buhar s1 s2 s3 s4 s5 a1 a2 a3'.split(' ').map(a=>`ses/soz/${a}.mp3`)];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(P)&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(caches.open(C).then(c=>c.match(r.mode==='navigate'?'./':r)).then(m=>m||fetch(r)))});
