// PROTOTYPE - NOT FOR PRODUCTION
// Çevrimdışı oynama. Dosya eklenir ya da değişirse listeyi ve sürümü güncelle
const P = 'birkatdaha-', C = P + '1', F = ['./', 'config.js', 'oyun.js', 'stil.css', 'manifest.json', 'gorsel/ikon-180.png', 'gorsel/ikon-512.png',
  ...'titan-latin titan-latin-ext figtree-latin figtree-latin-ext'.split(' ').map(a => `gorsel/${a}.woff2`), ...'gun bulut gece'.split(' ').map(a => `ses/${a}.mp3`)];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(F.map(u => new Request(u, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith(P) && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.open(C).then(c => c.match(r.mode === 'navigate' ? './' : r, { ignoreSearch: r.mode === 'navigate' })).then(m => m || fetch(r)));
});
