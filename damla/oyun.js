// Damla: oyun döngüsü, kontroller, arayüz
import { T, V, sahne, kamera, cizer, cv, oran, boyut, kaliteDusur, isikTakip, yukle, hamur, duz, zaman, sac, parcacikAdim, parcacikSil, Damla, temizle, sik, kar, yum, yak, ara } from './sahne.js';
import BOLUM, { ada } from './dunya.js';
import * as Ses from './ses.js';
import C from './config.js';
const { PI, sin, cos, abs, hypot, max, min, random, atan2 } = Math, $ = q => document.querySelector(q), DT = 1 / 60;
const kayit = Object.assign({ ac: 0, ark: [0, 0, 0, 0, 0], bitti: 0 }, JSON.parse(localStorage.getItem('damla') || '{}')), kaydet = () => localStorage.setItem('damla', JSON.stringify(kayit));
const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;
let o = null, no = -1, t = 0, durdu = false, sarsinti = 0;
const p = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, hal: 1, hx: 0, hz: 0 };

// ---- Hedef işareti ----
const isaret = new T.Group(), halka = new T.Mesh(new T.TorusGeometry(1, .13, 8, 32), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .85 })); halka.rotation.x = PI / 2; isaret.add(halka); isaret.visible = false; sahne.add(isaret);
const dokunus = new T.Mesh(new T.RingGeometry(.55, .72, 28), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false })); dokunus.rotation.x = -PI / 2; dokunus.visible = false; dokunus.renderOrder = 4; sahne.add(dokunus); let dokT = 9;

// ---- Bölüm bağlamı ----
function yeni(n) {
  Ses.sus(); if (o) { o.arklar.forEach(a => sahne.remove(a.d.g)); sahne.remove(o.dam.g); temizle(o.g); } parcacikSil(); no = n; t = 0;
  const q = o = { g: new T.Group(), p, her: [], bekle: [], daire: [], engel: [], arklar: [], iz: [], sayi: 0, kip: 'dur', zs: [-99, 9], sinir: () => [-9, 9], h: () => 0, dam: new Damla(C.boy), ipT: 0, ipSon: 0, hz: null, btn: null, ses: null, basildi: null, ySu: 0, izin: { sicak: false, soguk: false }, buharT: 0,
    olana: f => new Promise(r => q.bekle.push([f, r])), sure: s => { const b = t + s; return q.olana(() => t >= b); },
    soyle: (a, s) => Ses.soyle(a, s), efekt: (a, x) => Ses.efekt(a, x), muzik: (a, d) => Ses.muzik(a, d), sars: v => { if (!azHareket) sarsinti = v; },
    hedef: (f, btn = null, ses = null) => { q.hz = f; q.btn = btn; q.ses = ses; q.ipT = 0; q.ipSon = C.ipucu; }, dugme: (a, b) => { q.izin = { sicak: a, soguk: b }; q.basildi = null; dugmeCiz(); },
    arkadas(x, z, dy) { const d = new Damla(C.arkBoy), a = { x, z, d, dy, y: 0, al: 0 }; q.arklar.push(a); sahne.add(d.g); }, yakinArkadas: () => q.arklar.filter(a => !a.al).sort((a, b) => hypot(a.x - p.x, a.z - p.z) - hypot(b.x - p.x, b.z - p.z))[0],
    halOl(h) { if (p.hal === h) return; p.hal = h; q.dam.halOl(h); q.buharT = 0; q.arklar.forEach(a => a.al && a.d.halOl(h)); Ses.efekt(['buz', 'su', 'buhar'][h]); const c = [[0xffffff, 0xbfe8ff], [0x5cc4ff, 0xbfefff], [0xffffff, 0xffe9d8]][h]; sac(h === 2 ? 26 : 18, p.x, p.y + .7, p.z, { r: .5, v: [0, h === 2 ? 2 : 1.5, 0], sv: 2.4, omur: .9, b: h === 2 ? [.6, 1.3] : [.28, .05], renk: c, a: h === 2 ? .55 : .95, yc: h === 2 ? -1 : 6 }); },
    birles(v) { q.birlesik = v; q.hedefBoy = v ? 2.1 : C.boy; }, dans(v) { q.dansta = v; }, bitir() { bitir(q); },
  };
  Object.assign(p, { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, hal: 1, hx: 0, hz: 0 }); q.hedefBoy = C.boy; sahne.add(q.g, q.dam.g); isaret.visible = dokunus.visible = false; tut = null;
  if (n < 0) { ada(q); q.dam.g.visible = false; } else {
    const b = BOLUM[n]; b.kur(q); q.arklar.forEach(a => { a.d.halOl(p.hal, true); a.y = arkY(a); }); q.dam.halOl(p.hal, true); p.y = q.kip === 'uc' ? 0 : q.kip === 'yuz' ? q.ySu : q.kip === 'ak' ? q.w(0) : q.h(0, 0); q.b = b; }
  document.body.dataset.ekran = n < 0 ? 'ev' : 'oyun'; q.dugme(false, false); sayiCiz(); kameraKur(1, true); cizer.compile(sahne, kamera); if (n < 0) durakCiz();
}
const arkY = a => a.dy ?? (o.kip === 'uc' ? 0 : o.kip === 'yuz' ? o.ySu : o.kip === 'ak' ? o.w(a.z) : o.h(a.x, a.z));

// ---- Geçiş ----
const perde = $('#perde'); let gecis = false;
async function git(n) { if (gecis) return; gecis = true; const hizli = window.game?.hizli; perde.className = 'kapa'; if (!hizli) await new Promise(r => setTimeout(r, 620)); yeni(n); if (n >= 0 || Ses.calanMuzik() !== 'sarki') Ses.muzik(n < 0 ? 'deniz' : BOLUM[n].muzik); durdu = false; ciz(); perde.className = 'ac'; gecis = false; if (!hizli) await new Promise(r => setTimeout(r, 350)); if (n >= 0 && no === n && o.b) o.b.akis(o); else if (n < 0 && acildi) Ses.soyle('ev', { bos: true }); }
function bitir(q) { if (q !== o || q.son) return; q.son = true; const n = no; kayit.ark[n] = max(kayit.ark[n], q.sayi); kayit.ac = max(kayit.ac, min(4, n + 1)); if (n === 4) kayit.bitti++; kaydet(); git(n === 4 ? -1 : n + 1); }

// ---- Girdi ----
let tut = null, tus = {}; const ray = new T.Raycaster(), nd = new T.Vector2(), duzlem = new T.Plane(new V(0, 1, 0), 0), vur = new V();
function hedefle() {
  if (!tut || !o || no < 0) return; nd.set(tut.x / innerWidth * 2 - 1, 1 - tut.y / innerHeight * 2);
  if (o.kip === 'kay' || o.kip === 'ak') { const d = hypot(kamera.position.y - p.y, kamera.position.z - p.z); p.hx = kamera.position.x + nd.x * d * Math.tan(kamera.fov * PI / 360) * kamera.aspect; return; }
  ray.setFromCamera(nd, kamera); duzlem.constant = -p.y; if (ray.ray.intersectPlane(duzlem, vur) && vur.z > p.z - 26) { p.hx = vur.x; p.hz = vur.z; } else { p.hx = p.x + nd.x * 14; p.hz = p.z - 14; }
}
cv.addEventListener('pointerdown', e => { Ses.uyandir(); tut = { x: e.clientX, y: e.clientY, id: e.pointerId }; hedefle(); if (o && no >= 0 && o.kip !== 'dur') { dokT = 0; dokunus.position.set(p.hx, p.y + .15, o.kip === 'kay' || o.kip === 'ak' ? p.z : p.hz); Ses.efekt('plop'); } });
addEventListener('pointermove', e => { if (tut && e.pointerId === tut.id) { tut.x = e.clientX; tut.y = e.clientY; } });
for (const a of ['pointerup', 'pointercancel']) addEventListener(a, e => { if (tut && e.pointerId === tut.id) tut = null; });
const TUS = { ArrowLeft: 'a', ArrowRight: 'd', ArrowUp: 'w', ArrowDown: 's', KeyA: 'a', KeyD: 'd', KeyW: 'w', KeyS: 's' };
addEventListener('keydown', e => { if (TUS[e.code] && no >= 0) { tus[TUS[e.code]] = 1; e.preventDefault(); } else if (e.repeat) return; else if (e.code === 'KeyE') bas('sicak'); else if (e.code === 'KeyQ') bas('soguk'); else if (e.code === 'Escape' && !$('#panel').open && no >= 0) git(-1); });
addEventListener('keyup', e => { if (TUS[e.code]) tus[TUS[e.code]] = 0; }); addEventListener('blur', () => { tus = {}; tut = null; });
let sonBas = -9;
function bas(b) {
  Ses.uyandir(); if (!o || no < 0 || !o.izin[b] || t - sonBas < .45) return; sonBas = t; o.ipT = 0; o.ipSon = C.ipucu; o.basildi = b; if (no === 1) return;
  const y = p.hal + (b === 'sicak' ? 1 : -1); if (y < 0 || y > 2 || (o.bosluk && y < 2 && p.z > o.bosluk[0] - .5 && p.z < o.bosluk[1] - 1)) { // uçurumun üstünde su olunmaz
    Ses.efekt('olmaz'); o.dam.zipla(-3); return; } o.halOl(y); Ses.soyle(['buz', 'su', 'buhar'][y], { bos: true });
}

// ---- Oyun adımı ----
function adim() {
  const dt = DT, q = o; t += dt; zaman.value += dt; for (let i = q.her.length; i--;) q.her[i](dt, t);
  for (const b of [...q.bekle]) if (b[0]()) { q.bekle.splice(q.bekle.indexOf(b), 1); b[1](); }
  parcacikAdim(dt); if (no < 0) return; hedefle();
  const kx = (tus.d || 0) - (tus.a || 0), kz = (tus.s || 0) - (tus.w || 0), K = q.kip; if (kx || kz) { p.hx = p.x + kx * 4; p.hz = p.z + kz * 4; } else if (tus.basili) { p.hx = p.x; p.hz = p.z; } tus.basili = kx || kz; if (q.tasi) { p.hx = q.tasi.x; p.hz = q.tasi.z; } // rüzgâr ya da akıntı taşıyor
  const [x0, x1] = q.sinir(p.z);
  if (K === 'kay' || K === 'ak') {
    const V0 = K === 'kay' ? C.kayHiz : C.akHiz * (1 + .7 * yum(3, 0, abs(p.z - (q.b.S ?? 999) + 2))); p.vz = yak(p.vz, -V0, 1.2, dt); const m = q.c(p.z), hx = sik(p.hx, x0, x1); if (!tut && !kx) p.hx = yak(p.hx, sik(p.hx, m - 3, m + 3), 1.5, dt); p.vx = yak(p.vx, sik((hx - p.x) * 5, -C.yanHiz, C.yanHiz), 9, dt); p.x += p.vx * dt; p.z += p.vz * dt; p.x = sik(p.x, x0, x1);
    const g = K === 'kay' ? q.h(p.x, p.z) : q.w(p.z), g1 = K === 'kay' ? q.h(p.x, p.z + p.vz * dt) : q.w(p.z + p.vz * dt); p.vy -= C.yercekimi * dt; p.y += p.vy * dt; const hava = p.y > g + .25; if (p.y <= g) { if (q.havada > .25) { q.dam.zipla(-5); Ses.efekt(K === 'kay' ? 'vur' : 'sicra'); sac(16, p.x, g + .2, p.z, { r: .5, v: [0, 2.5, -4], sv: 2, omur: .7, b: [.5, .1], renk: [0xffffff, 0xd8ecff], yc: 7 }); } p.y = g; p.vy = (g1 - g) / dt; q.havada = 0; } else if (hava) q.havada = (q.havada || 0) + dt;
    if (!(q.havada > 0) && random() < .6) sac(1, p.x + ara(-.4, .4), p.y + .12, p.z + .5, { r: .15, v: [ara(-1, 1), 1.6, 2], sv: .7, omur: .6, b: [.34, .05], renk: K === 'kay' ? [0xffffff, 0xdcecff] : [0xffffff, 0xaeeeff], yc: 5 });
  } else if (K === 'yuksel') { p.vy = yak(p.vy, 5.2, 1.4, dt); p.y += p.vy * dt; p.x += sin(t * 2) * .012; if (random() < .4) sac(1, p.x, p.y - .3, p.z, { r: .4, v: [0, -1, 0], sv: .5, omur: 1, b: [.5, 1.1], renk: [0xffffff], a: .4 });
  } else if (K === 'in') { p.vy = yak(p.vy, -2.6, 1.5, dt); p.y = max(p.y + p.vy * dt, q.h(p.x, p.z) + .1); p.x += sin(t * 2.4) * .03; if (random() < .5) sac(1, p.x, p.y + 1, p.z, { r: .6, v: [0, 1, 0], sv: .6, omur: 1, b: [.25, .05], renk: [0xffffff, 0xcfe8ff] });
  } else if (K !== 'dur') {
    const fly = p.hal === 2 || K === 'uc', hiz = K === 'uc' || fly ? C.ucHiz : K === 'yuz' ? C.yuzHiz : p.hal === 0 ? C.buzHiz : C.yuruHiz, tut_ = p.hal === 0 && K === 'yuru' ? C.buzTutus : fly ? C.buharTutus : C.suTutus; let hx = p.hx, hz = p.hz;
    // Kapıya yaklaşınca ortaya doğru yardım et
    for (const e of q.engel) if (!e.serbest && abs(p.z - e.z) < 3.4 && hz < p.z - .5 && (hz < e.z || p.z < e.z)) hx = sik(hx, -.8, .8);
    const dx = hx - p.x, dz = hz - p.z, d = hypot(dx, dz), v = min(hiz, d * 3.2), ux = d > .05 ? dx / d * v : 0, uz = d > .05 ? dz / d * v : 0; p.vx = yak(p.vx, ux, tut_, dt); p.vz = yak(p.vz, uz, tut_, dt); let nx = p.x + p.vx * dt, nz = p.z + p.vz * dt;
    for (const e of q.engel) { const s = e.z + .95; if (p.z >= s && nz < s && !e.gec(p)) { nz = s; if (p.vz < -2.5 && t - (e.son ?? -9) > 1) { e.son = t; Ses.efekt('olmaz'); q.dam.zipla(-3.5); } p.vz = p.hal === 0 ? 2.4 : 0; if (t - (e.soz ?? -99) > 9) { e.soz = t; if (q.izin.sicak || q.izin.soguk) Ses.soyle(e.olmaz, { bos: true }); } } const s2 = e.z - .95; if (!e.serbest && p.z < s2 && nz > s2 && !e.gec(p)) nz = s2; }
    for (const c of q.daire) { const a = nx - c.x, b = nz - c.z, r = hypot(a, b); if (r < c.r) { nx = c.x + a / r * c.r; nz = c.z + b / r * c.r; } }
    // Aranan arkadaş arkada kalmasın; uzun süre bulunamazsa kendisi gelsin
    const ar = q.hz === q.yakinArkadas && q.arklar.filter(a => !a.al).sort((a, b) => b.z - a.z)[0]; if (ar) { nz = max(nz, min(p.z, ar.z - 4)); if (q.ipT > C.arkadasGelir) { const n = q.yakinArkadas(), u = hypot(p.x - n.x, p.z - n.z); n.x += (p.x - n.x) / u * 3.2 * dt; n.z += (p.z - n.z) / u * 3.2 * dt; } }
    p.x = sik(nx, x0, x1); p.z = sik(nz, q.zs[0], q.zs[1]);
    const bos = q.bosluk && p.z > q.bosluk[0] && p.z < q.bosluk[1], kapida = q.engel.some(e => !e.serbest && abs(p.z - e.z) < 3); let g = K === 'uc' ? 0 : K === 'yuz' ? q.ySu + sin(t * 2) * .07 : p.hal === 2 ? (bos ? 1.6 : q.h(p.x, p.z) + C.buharYuk) + (kapida && !q.engel[0].gec?.({ hal: 1 }) && abs(p.z - q.engel[0].z) < 3 ? 3.6 : 0) + sin(t * 1.8) * .18 : q.h(p.x, p.z); if (p.hal !== 2 && bos) g = 0; p.y = yak(p.y, g, p.hal === 2 || K === 'uc' ? 3.5 : 16, dt);
    if (K === 'yuru' && p.hal === 2) { q.buharT += dt; if (q.buharT > C.buharSure && !bos && !kapida) { q.halOl(1); Ses.soyle('o6', { bos: true }); } }
    const hz_ = hypot(p.vx, p.vz); if (hz_ > 2 && random() < (K === 'yuz' ? .5 : .28)) sac(1, p.x, p.y + .1, p.z + .3, { r: .25, v: [0, .8, 0], sv: .5, omur: .7, b: p.hal === 2 ? [.4, 1] : [.24, .05], renk: p.hal === 2 ? [0xffffff] : [0xffffff, 0x9fe6ff], a: p.hal === 2 ? .35 : .8, yc: 2 });
  }
  // Damla'nın duruşu: hareket ederken yarı dönük, durunca bize bakar
  const D = q.dam, hizli = hypot(p.vx, p.vz) > 1.2, oto = K === 'kay' || K === 'ak'; let yon = oto ? sik(p.vx * .11, -.9, .9) : hizli && !Ses.konusuyor() ? atan2(p.vx, p.vz + (p.vz < 0 ? 5 : 0)) : 0; if (K === 'dur' && q.dansta) yon = sin(t * 2) * .5; if (oto && q.havada > .15) yon = (q.havada * 9) % (2 * PI); D.yon += atan2(sin(yon - D.yon), cos(yon - D.yon)) * (1 - Math.exp(-8 * dt)); D.boy = yak(D.boy, q.hedefBoy, 3, dt);
  D.ince = yak(D.ince, q.engel.some(e => e.ince && abs(p.z - e.z) < 1.3) && p.hal ? .42 : 1, 14, dt); D.adim(dt, Ses.agiz()); D.g.position.set(p.x, p.y + (q.dansta ? abs(sin(t * 4)) * .5 : 0), p.z); D.g.rotation.z = yak(D.g.rotation.z, sik(-p.vx * .035, -.3, .3), 8, dt); D.g.rotation.x = K === 'yuru' && p.hal === 1 ? sin(t * 11) * .05 * min(1, abs(p.vz) + abs(p.vx)) : 0;
  // Arkadaşlar: iz üzerinde sırayla gelir
  const son = q.iz[0]; if (!son || hypot(p.x - son.x, p.z - son.z, p.y - son.y) > .22) { q.iz.unshift({ x: p.x, y: p.y, z: p.z }); if (q.iz.length > 70) q.iz.pop(); }
  let s = 0; for (const a of q.arklar) {
    if (!a.al) { const py = p.y; a.d.adim(dt); a.d.g.position.set(a.x, a.y + abs(sin(t * 3 + a.x)) * .3 + .1, a.z); a.d.yon = sin(t * 1.4 + a.z) * .4; if (random() < .05) sac(1, a.x, a.y + 1, a.z, { r: .5, v: [0, .8, 0], sv: .2, omur: 1, b: [.2, .05], renk: [0xffffff, 0xffe9a0] }); if (hypot(p.x - a.x, p.z - a.z) < C.topla + (oto ? 1 : 0)) { a.al = ++q.sayi; a.d.halOl(p.hal); a.d.zipla(7); D.zipla(3); Ses.efekt('arkadas', a.al); Ses.soyle('s' + a.al, { kes: Ses.konusuyor() && a.al === 5 }); q.ipT = 0; q.ipSon = C.ipucu; sac(18, a.x, a.y + .7, a.z, { r: .3, v: [0, 2.5, 0], sv: 2.6, omur: .9, b: [.28, .05], renk: [0xffe27a, 0xffffff, 0x8fe3ff], yc: 5 }); sayiCiz(); } continue; }
    s++; const aci = s / q.sayi * 2 * PI + t * 1.3, iz = q.dansta ? { x: p.x + cos(aci) * 3, y: p.y + abs(sin(t * 4 + s)) * .8, z: p.z + sin(aci) * 2.4 } : q.birlesik ? { x: p.x + cos(aci) * .5, y: p.y + .3, z: p.z + sin(aci) * .4 } : q.iz[min(q.iz.length - 1, 1 + s * 6)] || p, g = a.d.g.position; g.x = yak(g.x, iz.x, 9, dt); g.y = yak(g.y, iz.y + (q.dansta || q.birlesik ? 0 : abs(sin(t * 7 + s)) * .16), 10, dt); g.z = yak(g.z, iz.z, 9, dt); a.d.yon = D.yon * .8; a.d.boy = yak(a.d.boy, q.birlesik ? .02 : C.arkBoy, 5, dt); a.d.g.visible = a.d.boy > .05; a.d.adim(dt);
  }
  if (q.yagmur > 0) { q.yagmur -= dt; sac(7, p.x, p.y - .6, p.z, { r: 1.2, v: [0, -9, 0], sv: 2.6, omur: 1.25, b: [.28, .2], renk: [0x5cc4ff, 0x9fe0ff], yc: 6, sur: .1 }); }
  if (q.karYag && random() < .8) sac(1, p.x + ara(-13, 13), p.y + ara(6, 10), p.z + ara(-16, 6), { r: 1, v: [0, -2.2, 0], sv: .6, omur: 5, b: [.22, .2], renk: [0xffffff], sur: 0 });
  if (q.konfeti > 0) { q.konfeti -= dt; if (random() < .5) sac(3, p.x + ara(-8, 8), p.y + ara(5, 9), p.z + ara(-8, 2), { r: .3, v: [0, 1, 0], sv: 2, omur: 2.4, b: [.34, .2], renk: [0xff5d5d, 0xffcf3f, 0x6fd45a, 0x4aa8f0, 0xff8fb3, 0x9a7be0], yc: 3 }); }
  // İpuçları
  q.ipT += dt; const h = q.hz?.(), btn = typeof q.btn === 'function' ? q.btn() : q.btn; parla(btn && q.ipT > .8 ? btn : null); isaret.visible = !!h && q.ipT > C.isaret && !q.son; if (isaret.visible) { const y = K === 'uc' ? 0 : K === 'yuz' ? q.ySu : max(q.h(h.x, h.z), q.bosluk && h.z > q.bosluk[0] && h.z < q.bosluk[1] ? 0 : -99); isaret.position.set(h.x, y + .35 + sin(t * 4) * .12, h.z); isaret.scale.setScalar(1.25 + sin(t * 4) * .15); if (Math.floor(t * 9) !== Math.floor((t - dt) * 9)) { const k = (t * .9) % 1; sac(1, kar(p.x, h.x, k), kar(p.y, y, k) + .7, kar(p.z, h.z, k), { r: .08, v: [0, .4, 0], sv: .1, omur: .8, b: [.34, .05], renk: [0xffffff, 0xffe27a] }); } }
  if (q.ses && q.ipT > q.ipSon) { q.ipSon = q.ipT + C.ipucuTekrar; Ses.soyle(btn || q.ses, { bos: true }); }
}

// ---- Kamera ----
const kp = new V(), kb = new V(), ist = new V(), bk = new V(), ofs = new V();
function kameraKur(dt, hemen) {
  if (no < 0) { const u = oran < 1 ? 19 / oran ** .75 : 29, y = oran < 1 ? 3 : 2.2; kamera.position.set(0, u * .46, u * .93); kamera.lookAt(0, y, 0); isikTakip(ist.set(0, 0, 0), 16); return; }
  const c = o.kam || (oran < 1 ? C.kam.dik : C.kam.yatik), uz = oran < .6 ? 1.12 : 1, ax = o.c ? kar(p.x, o.c(p.z), .45) : p.x * .82; ist.set(ax + c[0], p.y + c[1] * uz, p.z + c[2] * uz); bk.set(ax, p.y + (c[4] ?? .8), p.z + c[3]); if (o.bak) { bk.y += o.bak.y; ist.y -= 2.5; }
  if (o.kip === 'kay') { ist.y += 1; bk.y -= 2.2; } if (o.kip === 'yuksel') ist.y -= 4; if (o.kip === 'ak') ist.y = max(ist.y, o.w(ist.z) + 6);
  const k = hemen ? 1 : 1 - Math.exp(-5 * dt), kz = hemen ? 1 : 1 - Math.exp(-(o.kip === 'kay' || o.kip === 'ak' ? 14 : 5) * dt); kp.x += (ist.x - kp.x) * k; kp.y += (ist.y - kp.y) * k; kp.z += (ist.z - kp.z) * kz; kb.x += (bk.x - kb.x) * k; kb.y += (bk.y - kb.y) * k; kb.z += (bk.z - kb.z) * kz;
  kamera.position.copy(kp); if (sarsinti > .01) { sarsinti *= Math.exp(-5 * dt); kamera.position.x += sin(t * 70) * sarsinti * .4; kamera.position.y += cos(t * 57) * sarsinti * .4; } kamera.lookAt(kb); isikTakip(p, o.kip === 'uc' ? 30 : 22);
}
const okE = $('#ok'); // işaret ekranın dışındaysa kenarda ok göster
function okCiz() {
  const g = isaret.visible && no >= 0; let a = 0, X = 0, Y = 0, dis = false; if (g) { dv.copy(isaret.position).project(kamera); X = dv.x; Y = -dv.y; if (dv.z > 1) { X = -X; Y = abs(Y) + 1; } dis = abs(X) > .9 || Y > .9 || Y < -.78; }
  okE.classList.toggle('var', dis); if (!dis) return; const kx = 1 - 100 / innerWidth, ky0 = 1 - 230 / innerHeight, ky1 = oran < 1 ? 1 - 420 / innerHeight : 1 - 180 / innerHeight; a = atan2(Y, X); okE.style.transform = `translate(${((sik(X, -kx, kx) + 1) / 2 * innerWidth).toFixed(1)}px,${((sik(Y, -ky0, ky1) + 1) / 2 * innerHeight).toFixed(1)}px) rotate(${a.toFixed(3)}rad)`;
}
function ciz() { okCiz(); if (no < 0) durakYer(); if (dokT < .6) { dokT += .016; dokunus.visible = true; dokunus.scale.setScalar(1 + dokT * 2); dokunus.material.opacity = .8 * (1 - dokT / .6); } else dokunus.visible = false; cizer.render(sahne, kamera); }

// ---- Arayüz ----
const dS = $('#sicak'), dK = $('#soguk'); dS.onclick = () => bas('sicak'); dK.onclick = () => bas('soguk'); let parlak = null;
function dugmeCiz() { dS.classList.toggle('var', o.izin.sicak); dK.classList.toggle('var', o.izin.soguk); dS.disabled = !o.izin.sicak; dK.disabled = !o.izin.soguk; }
function parla(b) { if (b === parlak) return; parlak = b; dS.classList.toggle('parla', b === 'sicak'); dK.classList.toggle('parla', b === 'soguk'); }
const DAM = '<svg viewBox="0 0 24 30"><path d="M12 1.5C16 8 22 13 22 19.5a10 10 0 0 1-20 0C2 13 8 8 12 1.5Z"/></svg>'; $('#sayac').innerHTML = DAM.repeat(C.arkadas);
function sayiCiz() { [...$('#sayac').children].forEach((e, i) => e.classList.toggle('dolu', i < o.sayi)); $('#sayac').setAttribute('aria-label', `${o.sayi} arkadaş`); }
const duraklar = [...document.querySelectorAll('.durak')]; duraklar.forEach((d, i) => d.onclick = () => { Ses.uyandir(); if (i > kayit.ac) { Ses.efekt('olmaz'); d.classList.remove('sallan'); void d.offsetWidth; d.classList.add('sallan'); return; } Ses.efekt('dugme'); git(i); });
function durakCiz() { duraklar.forEach((d, i) => { d.classList.toggle('kilit', i > kayit.ac); d.classList.toggle('siradaki', i === kayit.ac && !kayit.bitti); d.querySelector('.ark').innerHTML = DAM.repeat(kayit.ark[i]); d.setAttribute('aria-disabled', i > kayit.ac); }); }
const dv = new V(); function durakYer() { o.duraklar.forEach((v, i) => { dv.copy(v).applyMatrix4(o.g.matrixWorld).project(kamera); duraklar[i].style.transform = `translate(${((dv.x + 1) / 2 * innerWidth).toFixed(1)}px,${((1 - dv.y) / 2 * innerHeight).toFixed(1)}px)`; }); }
$('#eve').onclick = () => { Ses.efekt('dugme'); git(-1); }; const panel = $('#panel'); $('#ayar').onclick = () => { Ses.uyandir(); panel.showModal(); }; $('#kapat').onclick = () => panel.close(); panel.onclick = e => { if (e.target === panel) panel.close(); };
const sesD = [...document.querySelectorAll('.ses')], sesCiz = () => sesD.forEach(d => { d.setAttribute('aria-pressed', Ses.acik); d.classList.toggle('kapali', !Ses.acik); }); sesD.forEach(d => d.onclick = () => { Ses.uyandir(); Ses.sesAc(!Ses.acik); sesCiz(); }); sesCiz();
let siliyor = 0; $('#sifirla').onclick = e => { if (!siliyor) { siliyor = 1; e.target.textContent = 'Emin misiniz? Silmek için tekrar dokunun'; setTimeout(() => { siliyor = 0; e.target.textContent = 'İlerlemeyi sıfırla'; }, 4000); return; } Object.assign(kayit, { ac: 0, ark: [0, 0, 0, 0, 0], bitti: 0 }); kaydet(); durakCiz(); siliyor = 0; e.target.textContent = 'İlerleme sıfırlandı'; };
Ses.altyaziBagla(s => { const a = $('#altyazi'); a.textContent = s; a.classList.toggle('var', !!s); });
let acildi = false; $('#basla').onclick = () => { Ses.uyandir(); acildi = true; document.body.classList.add('acildi'); Ses.efekt('zafer'); Ses.muzik('deniz'); Ses.soyle('hosgeldin'); Ses.onYukle(); };

// ---- Döngü ----
let onceki = 0, birik = 0, kare = 0, topl = 0;
function dongu(z) {
  requestAnimationFrame(dongu); const g = min(.1, (z - onceki) / 1000 || 0); onceki = z; if (durdu || !o || document.hidden || window.game.elle) return; birik += g; let n = 0; while (birik >= DT && n++ < 5) { adim(); birik -= DT; } if (n >= 5) birik = 0; kameraKur(g || DT); ciz();
  topl += g; if (++kare === 90) { if (topl / 90 > .027) kaliteDusur(); kare = 0; topl = 0; }
}
window.game = { isaret: () => { if (!isaret.visible) return null; dv.copy(isaret.position).project(kamera); return { x: (dv.x + 1) / 2, y: (1 - dv.y) / 2 }; }, dokun: (x, y) => { tut = { x: x * innerWidth, y: y * innerHeight, id: -1 }; hedefle(); tut = null; }, hizli: false, elle: false, durum: () => ({ bolum: no, x: +p.x.toFixed(2), y: +p.y.toFixed(2), z: +p.z.toFixed(2), hal: p.hal, kip: o?.kip, sayi: o?.sayi, t: +t.toFixed(1), izin: o?.izin, btn: typeof o?.btn === 'function' ? o.btn() : o?.btn, hedef: (h => h && { x: h.x, z: h.z })(o?.hz?.()), ark: (a => a?.x)(o?.arklar.filter(a => !a.al && a.z < p.z + 1)[0]), bilgi: cizer.info.render }), git, bas, hedefe: (x, z) => { p.hx = x; p.hz = z; }, async ilerlet(sn, f) { for (let i = 0; i < sn * 60; i++) { f?.(); adim(); kameraKur(DT); if (i % 6 === 0) await 0; if (i % 60 === 0) await new Promise(r => setTimeout(r)); } ciz(); }, kayit, yer: (x, z) => { p.x = p.hx = x; p.z = p.hz = z; kameraKur(1, true); } };
(async () => { try { await yukle(); } catch (e) { $('#yukle').textContent = 'Oyun yüklenemedi. Sayfayı yenileyin.'; throw e; } yeni(-1); document.body.classList.add('hazir'); boyut(); perde.className = 'ac'; requestAnimationFrame(dongu); })();
if ('serviceWorker' in navigator && location.protocol === 'https:') { const eski = navigator.serviceWorker.controller; navigator.serviceWorker.register('sw.js'); navigator.serviceWorker.addEventListener('controllerchange', () => { if (eski && !acildi) location.reload(); }); } // yeni sürüm başlangıç ekranındayken kendisi yüklensin
