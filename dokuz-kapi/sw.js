// PROTOTYPE - NOT FOR PRODUCTION
// Çevrimdışı oynama. Dosya eklenir ya da değişirse listeyi ve sürümü güncelle
const P = 'dokuzkapi-', C = P + '6', F = ['./', 'config.js', 'oyun.js', 'stil.css', 'manifest.json',
  ...Array.from({ length: 10 }, (_, i) => `varlik${i + 1}.js`),
  ...'umay kam erlik tepegoz aybars ayca ulgen odana yelana kizagan ayaz yerana yelbegen temir altin cerci h_gol h_buz h_kapi h_uyan h_dev h_ay h_terazi h_han h_taht h_unut son kapak kece'.split(' ').map(a => `gorsel/${a}.webp`), 'gorsel/ikon-180.png', 'gorsel/ikon-512.png',
  ...'grenze-latin-800 grenze-latin-ext-800 alegreya-sans-latin-500 alegreya-sans-latin-ext-500 alegreya-sans-latin-800 alegreya-sans-latin-ext-800'.split(' ').map(a => `gorsel/${a}.woff2`),
  ...'ev kok buz demir kurgan saray tepegoz yelbegen temir altin erlik son'.split(' ').map(a => `ses/${a}.mp3`)];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(F.map(u => new Request(u, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith(P) && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.open(C).then(c => c.match(r.mode === 'navigate' ? './' : r)).then(m => m || fetch(r)));
});
