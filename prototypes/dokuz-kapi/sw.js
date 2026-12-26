// PROTOTYPE - NOT FOR PRODUCTION
// Çevrimdışı oynama. Dosya eklenir ya da değişirse listeyi ve sürümü güncelle
const P = 'dokuzkapi-', C = P + '12', F = ['./', 'config.js', 'oyun.js', 'stil.css', 'manifest.json',
  ...Array.from({ length: 10 }, (_, i) => `varlik${i + 1}.js`),
  ...'umay kam erlik tepegoz aybars ayca ulgen odana yelana kizagan ayaz yerana yelbegen temir altin cerci h_gol h_buz h_kapi h_uyan h_dev h_ay h_terazi h_han h_taht h_unut son kapak kece'.split(' ').map(a => `gorsel/${a}.webp`), 'gorsel/ikon-180.png', 'gorsel/ikon-512.png',
  ...'grenze-latin-800 grenze-latin-ext-800 alegreya-sans-latin-500 alegreya-sans-latin-ext-500 alegreya-sans-latin-800 alegreya-sans-latin-ext-800'.split(' ').map(a => `gorsel/${a}.woff2`),
  ...'ev kok kok2 buz buz2 demir demir2 kurgan kurgan2 saray saray2 tepegoz yelbegen temir altin erlik son'.split(' ').map(a => `ses/${a}.mp3`)];
// ozet.json her dosyanın parmak izini tutar: değişmeyen dosya eski önbellekten alınır, inen dosya doğrulanır. Güncelleme böylece 39 MB yerine değişen kadar iner
const iz = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 16);
async function kur() {
  const yeni = await fetch(new Request('ozet.json', { cache: 'reload' })), oz = await yeni.clone().json(), c = await caches.open(C); let eski = null, eo = {};
  for (const a of await caches.keys()) if (a.startsWith(P) && a !== C) { const k = await caches.open(a), m = await k.match('ozet.json'); if (m) { eski = k; eo = await m.json(); } }
  const l = [...F]; const isci = async () => { for (let u; (u = l.shift());) { let r = null; if (eski && eo[u] === oz[u]) r = await eski.match(u); if (!r) { r = await fetch(new Request(u, { cache: 'reload' })); if (!r.ok) throw Error('inmedi: ' + u); if (oz[u] && await iz(await r.clone().arrayBuffer()) !== oz[u]) throw Error('eski dosya: ' + u); } await c.put(u, r); } };
  await Promise.all(Array.from({ length: 10 }, isci)); await c.put('ozet.json', yeni);
}
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(kur()); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith(P) && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.open(C).then(c => c.match(r.mode === 'navigate' ? './' : r)).then(m => m || fetch(r)));
});
