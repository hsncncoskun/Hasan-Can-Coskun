// PROTOTYPE - NOT FOR PRODUCTION
// İniş: kapılar, dalgalar, ödüller, kök evi
import { T, PI, sin, cos, min, max, abs, hypot, floor, random, sik, yak, rng, sec, karistir, tune, kayit, yaz, tohumla, bas, ara, params, sonGirdi } from './cekirdek.js';
import { esya, malzeme, Figur, hareket } from './figur.js';
import * as S from './sahne.js';
import { G, oyuncuKur, odaBosalt, oyuncuAdim, mermiAdim, alanAdim, canliD, iyiles, kutKazan, maxCan, atHakki, arm, dal, yaz3, silahDegis, yavaslat, dur, bitirilebilir } from './dovus.js';
import { dogur, dusmanAdim, TUR } from './dusman.js';
import { SILAH, HAREKET } from './silahlar.js';
import { TANRI, kartlar, armaganAl, damgalar, odulSec, odulBilgi, takim, cagriMi, TAKIM } from './armagan.js';
import { GIRIS, SOZ } from './sozluk.js';
import * as U from './arayuz.js';
import { cal, muzik } from './ses.js';
import { gucAdim, kapiBasi } from './guc.js';
export const R = { yer: 'ev', asama: '', dalga: 0, dalgalar: [], odul: null, sonraki: [], perde: 0, perdeH: 0, is: null, t: 0, etk: [], halk: [], sure: 0, baslik: null };
export const DUZEN = [
  { a: 9.5, b: 7, r: 3, sutunlar: [], kapi: [-3.4, 3.4] }, { a: 11, b: 7.4, r: 2.5, sutunlar: [[-4.6, .3], [4.6, .3]], kapi: [-3.6, 3.6] }, { a: 9.4, b: 8.6, r: 5.6, sutunlar: [[-3.9, -2.6], [3.9, -2.6], [-3.9, 2.8], [3.9, 2.8]], kapi: [-2.9, 2.9] }, { a: 12, b: 6.6, r: 2.2, sutunlar: [[-6.2, -1], [6.2, -1], [0, 1.6]], kapi: [-4, 4] }, { a: 10.5, b: 7.6, r: 4, sutunlar: [[-5, -2.4], [5, 2.4]], kapi: [-3.2, 3.2] },
];
const BOSODA = { a: 12, b: 9.2, r: 6, sutunlar: [], kapi: [0], sus: 6 };
export const temaAdi = k => k <= 3 ? 'kok' : k <= 6 ? 'demir' : 'saray';
const HAVUZ = k => ['cor', ...(k >= 2 ? ['yek'] : []), ...(k >= 3 ? ['arcura'] : []), ...(k >= 4 ? ['al'] : []), ...(k >= 6 ? ['kormos'] : [])], ILK = { 2: 'yek', 3: 'arcura', 4: 'al', 6: 'kormos' }, BUTCE = { 1: [2, 3], 2: [3.2, 4.2], 3: [4.2, 4.4, 4.4], 4: [5, 5, 5], 6: [6, 6, 6], 7: [6.6, 6.6, 6.6], 8: [7.4, 7.4, 7.4] };
export function dalgaKur(k) { if (k === 5) return [['tepegoz']]; if (k === 9) return [['erlik']]; if (k === 3) return [['arcura', 'yek'], doldur(k, BUTCE[3][1]), doldur(k, BUTCE[3][2])]; return BUTCE[k].map((b, i) => doldur(k, b, i === 0 && ILK[k])); }
function doldur(k, b, ilk) { const l = ilk ? [ilk] : []; let w = b - (ilk ? TUR[ilk].w : 0); const h = HAVUZ(k); while (w >= 1 && l.length < 6) { const o = h.filter(t => TUR[t].w <= w + .2 && !(t === 'arcura' && l.filter(x => x === t).length >= 1) && !(t === 'kormos' && l.filter(x => x === t).length >= 2)); if (!o.length) break; const t = sec(o); l.push(t); w -= TUR[t].w; } return l; }
/** Perde kapanır, iş yapılır, perde açılır. İş bir kez ve mutlaka çalışır */
export function gecis(f) { if (R.is) return; R.is = f; R.perdeH = 1; G.kontrol = false; }
function perdeAdim(dt) { R.perde = R.perdeH ? min(1, R.perde + dt / .32) : max(0, R.perde - dt / .4); if (R.is && R.perde >= 1) { const f = R.is; R.is = null; f(); R.perdeH = 0; G.kontrol = true; } }

// ---- Kök evi ----
export function eveGit(ilk) {
  odaBosalt(); evTemizle(); S.efektTemizle(); if (G.o) { G.o.f.birakBellek(); } Object.assign(G, { kapi: 0, armagan: {}, damga: [], al: 0, sal: 0, kutBu: 0, oldu: null, yenidenHak: 0, zaman: 1, durma: 0, yavas: 0, yazi: [], kirmizi: 0, istat: {}, boss: null, dokunulmaz: true }); R.yer = 'ev'; R.asama = 'ev'; R.odul = null;
  S.TON.uPus.value.set(0, 0, 0, 0); S.TON.uSolgun.value = 0; S.odaKur({ a: 12, b: 8.4, r: 4, tema: 'ev', sutunlar: [], kapilar: [7], sus: 0, ek: g => { const a = esya('ulukayin'); a.position.set(-1, 0, -9.2); g.add(a); const i = new T.PointLight('#ffd27a', 26, 15, 1.5); i.position.set(-1, 3.4, -3.6); g.add(i); for (const [x, z, r, s] of [[-10, -4.5, 1, .9], [9.7, -5.4, 2, 1], [-10.4, 3, 4, .8], [10.2, 2.6, 5, .9]]) { const b = esya('balbal'); b.position.set(x, 0, z); b.rotation.y = r > 3 ? 1.4 * (x < 0 ? 1 : -1) : .6 * (x < 0 ? 1 : -1); b.scale.setScalar(s); g.add(b); S.oda.sutun.push({ x, z, r: .6 }); } } });
  S.oda.sutun.push({ x: -1, z: -9, r: 3.1 }); const o = G.o = oyuncuKur(kayit.silah); o.x = 0; o.z = 2.2; o.yn = 0; o.f.kok.rotation.y = 0; R.etk = []; R.halk = [];
  Object.keys(SILAH).forEach((ad, i) => { const x = -9 + i * 2.15, z = 1.2 + abs(i - 1.5) * .55, g = new T.Group(); g.position.set(x, 0, z); g.add(esya('kaide'), S.parilti('#2f8f96', 1.25)); const s = esya(ad); s.position.y = ad === 'yay' ? 1.38 : ad === 'kargi' ? 1.66 : 1.14; s.rotation.set(0, .5, ad === 'kilic' ? PI : 0); if (ad === 'kilic') s.position.y = 1.95; g.add(s); S.oda.grup.add(g); S.oda.sutun.push({ x, z, r: .5 }); R.etk.push({ x, z, r: 1.7, tur: 'silah', silah: ad, s, ad: () => kayit.silah === ad ? null : `${SILAH[ad].ad} al`, alt: `${SILAH[ad].tur}. ${SILAH[ad].soz}`, fn: () => { kayit.silah = ad; silahDegis(ad); yaz(kayit); cal('sec', { v: .8 }); cal(ad === 'yay' ? 'ger' : 'savur', { v: .5 }); S.sac(x, 1.4, z, 16, { r: '#bff5ee', h: 3 }); silahGoster(); U.bildir(SILAH[ad].ad, SILAH[ad].tur + '. ' + SILAH[ad].soz); G.olay('silah', ad); } }); }); silahGoster();
  const kisi = (m, x, z, yn, dur) => { const f = new Figur(m, { dur, kenar: .5, s: m === 'umay' ? 1.12 : 1.1 }); f.kok.position.set(x, 0, z); f.kok.rotation.y = yn; S.sahne.add(f.kok); R.halk.push(f); S.oda.sutun.push({ x, z, r: .7 }); const e = { x, z, r: 2.4, tur: 'kisi', kim: m, f, yn0: yn, ad: () => m === 'umay' ? 'Umay Ana ile konuş' : 'Kam Ata ile konuş', fn: () => konus(m) }; R.etk.push(e); };
  kisi('umay', 2.6, -4.2, -.35, { kolUL: [-.35, 0, .05], kolUR: [-.35, 0, -.05], kolAL: [-.4, 0, 0], kolAR: [-.4, 0, 0] }); kisi('kam', -5.4, -4.4, .5, {}); R.etk.push({ x: -1, z: -5.2, r: 2.6, tur: 'agac', ad: () => "Ulukayın'ı büyüt", fn: () => U.agacAc() });
  const k = S.oda.kapi[0]; k.h = 1; k.iM.color.set('#3fb8d0'); R.halk.forEach(f => f.adimla(.01)); S.kam.hx = o.x; S.kam.hz = o.z; S.kameraAdim(.016, true); R.konusuldu = {}; if (ilk !== 'sessiz') muzik('ev'); R.baslik = ilk ? null : { a: 'Kök evi', b: 'Ulukayın', t: 0 }; if (kayit.inis === 0 && !kayit.gorulen.includes('giris') && ilk !== 'sessiz') { kayit.gorulen.push('giris'); yaz(kayit); o.f.oyna(HAREKET.uyan); R.bek = { t: 1.3, f: () => U.konusAc(GIRIS) }; } else { o.f.oyna(HAREKET.uyan, 1.4); if (kayit.zafer && !kayit.gorulen.includes('ayca1') && ilk !== 'sessiz') R.bek = { t: 1, f: () => konus('umay') }; }
}
function silahGoster() { for (const e of R.etk) if (e.tur === 'silah') e.s.visible = kayit.silah !== e.silah; }
function odulSil() { const m = R.odulG.simge; m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); R.odulG.removeFromParent(); R.odulG = null; }
function evTemizle() { for (const f of R.halk) f.birakBellek(); R.halk = []; R.etk = []; R.bek = null; if (R.odulG) { odulSil(); } }
export const yeniSoz = kim => SOZ.find(s => s.kim === kim && !s.hep && !kayit.gorulen.includes(s.id) && s.k(kayit));
export function konus(kim) { let s = R.konusuldu[kim] ? null : yeniSoz(kim); if (!s) { const l = SOZ.filter(x => x.kim === kim && x.hep), y = l.filter(x => !kayit.gorulen.includes(x.id)); s = sec(y.length ? y : l); } R.konusuldu[kim] = 1; if (!kayit.gorulen.includes(s.id)) kayit.gorulen.push(s.id); yaz(kayit); U.konusAc(s.s); }

// ---- İniş ----
export function inisBasla() {
  kayit.inis++; yaz(kayit); evTemizle(); tohumla(params.has('seed') ? +params.get('seed') : (Date.now() ^ random() * 1e9) | 0); Object.assign(G, { armagan: {}, damga: [], al: 0, sal: 0, kutBu: 0, kapi: 0, yenidenHak: dal('tomurcuk'), umayHak: 0, yukN: 0, agirN: 0, cark: tune.cark + dal('kismet'), istat: {}, dokunulmaz: false }); R.sure = 0; R.yer = 'inis'; const o = G.o; o.maxC = maxCan(); o.can = o.maxC; o.en = 40; o.cg = 0; o.kalkan = 0; o.buzK = 0; o.f.u.uIsi.value = 1.6;
  const g = sec(Object.keys(TANRI)); kapiyaGir(1, { t: 'tanri', g }); if (dal('tohum')) { const h = sec(Object.keys(TANRI)); R.bek = { t: .5, f: () => U.kartAc({ baslik: TANRI[h].ad, tanri: h, soz: 'Göğün tohumu tuttu. Bununla başla.', kart: kartlar(h), yenile: () => kartlar(h) }, c => { al(c); }) }; }
}
export function kapiyaGir(k, odul) {
  odaBosalt(); S.efektTemizle(); if (R.odulG) { odulSil(); } G.kapi = k; G.besikOldu = 0; G.yazi = []; G.boss = null; R.asama = 'savas'; R.odul = odul; R.t = 0; R.dalga = 0; R.dalgalar = dalgaKur(k); if (k > kayit.enDerin) { kayit.enDerin = k; yaz(kayit); } const b = k === 5 || k === 9; let d; if (b) d = BOSODA; else { R.sonD = k === 1 ? 0 : sec(DUZEN.map((x, i) => i).filter(i => i !== R.sonD)); d = DUZEN[R.sonD]; }
  R.sonraki = k === 9 ? [] : k === 4 ? [{ t: 'tepegoz' }] : k === 8 ? [{ t: 'erlik' }] : null; const tek = b || k === 4 || k === 8; S.odaKur({ ...d, tema: temaAdi(k), kapilar: k === 9 ? [] : tek ? [0] : d.kapi, sus: b ? 6 : 5, aralik: k === 9 ? 4.3 : 0, ek: k === 9 ? g => { const t = esya('taht'); t.position.set(0, 0, -d.b - 2.3); g.add(t); } : null });
  const o = G.o; o.x = 0; o.z = d.b - 1.6; o.vx = o.vz = 0; o.yn = PI; o.f.kok.rotation.y = PI; o.hal = 'serbest'; o.donY = o.donE = 0; o.zin = 0; o.f.birak(); { const g = o.f.tut.sil || o.f.tut.silL; if (g) g.g.visible = true; } o.dok = 1; kapiBasi(); o.atHak = atHakki(); S.kam.hx = 0; S.kam.hz = 0; S.kameraAdim(.016, true); R.bekD = b ? 1.4 : .9; R.baslik = { a: `${k}. Kapı`, b: k === 5 ? 'Tepegöz' : k === 9 ? 'Erlik Han' : S.TEMA[temaAdi(k)].ad, t: 0 }; muzik(k === 5 ? 'tepegoz' : k === 9 ? 'erlik' : temaAdi(k)); G.olay('kapi', k);
}
function dalgaDogur() { const l = R.dalgalar[R.dalga++]; l.forEach((t, i) => { const boss = TUR[t].boss; const d = dogur(t, boss ? { yer: [0, -4.4] } : {}); if (boss) { G.boss = d; cal('kukre', { v: 1, hiz: t === 'erlik' ? .8 : 1 }); S.sars(.6); d.bekle = 1.2; } if (!kayit.gorulen.includes('t_' + t) && !boss) { kayit.gorulen.push('t_' + t); U.bildir(TUR[t].ad, TUR[t].soz); } }); }
/** Armağanı ver, ilk kez olanı bir cümleyle anlat */
function al(c) { const e = takim(c.tanri); armaganAl(c); const s = takim(c.tanri); if (cagriMi(c.id)) U.bildir('Çağrın hazır: ' + c.ad, sonGirdi === 'dokunma' ? 'Sağda beliren düğmeye dokun. Vurdukça yeniden dolar.' : 'F tuşuyla sal. Vurdukça yeniden dolar.'); else if (c.tur !== 'birlesik' && s > e && (s === 2 || s === 4)) { U.bildir(`${TANRI[c.tanri].ad} takımı: ${s} armağan`, TAKIM[c.tanri][s / 2 - 1]); cal('sal', { v: .7 }); } }
/** 3. ve 7. kapıda tanıdık bir tanrı ikinci bir armağan verir; Tepegöz'den sonra silah da damgalanır */
function ekOdul(sonra) { if (G.kapi === 5 && damgalar().length) return odulVer({ t: 'damga' }, sonra); if (G.kapi !== 3 && G.kapi !== 7) return sonra(); const l = Object.keys(TANRI).filter(t => takim(t)), g = sec(l.length ? l : Object.keys(TANRI)), ver = () => kartlar(g); U.kartAc({ baslik: TANRI[g].ad, tanri: g, soz: 'Yolun uzun. Bir armağan daha al.', kart: ver(), yenile: ver }, c => { al(c); sonra(); }); }
export function odulVer(o, sonra) {
  if (o.t === 'can') { iyiles(tune.oda_can); cal('sal', { v: .8 }); U.bildir('Can yenilendi', `+${tune.oda_can} can`); return sonra(); } if (o.t === 'kut') { const n = Math.round(tune.oda_kut + G.kapi * 2); kutKazan(n); cal('kut', { v: .8 }); U.bildir('Kut buldun', `Ulukayın için +${n}`); return sonra(); }
  if (o.t === 'damga') { const l = damgalar(); if (!l.length) return odulVer({ t: 'kut' }, sonra); return U.kartAc({ baslik: 'Silah damgası', soz: `${SILAH[G.o.silah].ad} yeni bir iz taşıyacak.`, kart: karistir(l).slice(0, tune.kart) }, c => { G.damga.push(c.id); sonra(); }); }
  U.kartAc({ baslik: TANRI[o.g].ad, tanri: o.g, soz: sec(TANRI[o.g].soz), kart: kartlar(o.g, o.kadim), yenile: () => kartlar(o.g, o.kadim) }, c => { al(c); sonra(); });
}
function odulKoy() { const o = R.odul, b = odulBilgi(o), g = new T.Group(); let x = 0, z = -1.5; for (let i = 0; i < 12 && S.oda.sutun.some(s => hypot(s.x - x, s.z - z) < s.r + 1); i++) { x = (rng() - .5) * 6; z = (rng() - .5) * 5; } g.position.set(x, 0, z); g.add(esya('kaide'), S.parilti(b.renk, 1.9)); const t = new T.CanvasTexture(U.simge(b.ikon, b.renk, 128, 1)); t.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.PlaneGeometry(1.5, 1.5), new T.MeshBasicMaterial({ map: t, transparent: true, fog: false })); m.position.y = 1.7; m.rotation.x = -.6; m.renderOrder = 8; g.add(m); g.simge = m; S.sahne.add(g); R.odulG = g; R.odulY = { x, z, renk: b.renk }; cal('armagan', { v: .8 }); S.sac(x, 1, z, 30, { r: b.renk, h: 4, yk: 7, o: .9 }); S.parla(x, 2, z, b.renk, 90); }
export function kapilariAc() {
  R.asama = 'kapi'; if (!R.sonraki) { const a = odulSec([]), b = odulSec([a]); R.sonraki = [a, b]; } S.oda.kapi.forEach((k, i) => { const o = R.sonraki[i], b = odulBilgi(o); k.h = 1; k.odul = o; S.kapiSimge(k, U.simge(b.ikon, b.renk, 160, 1), b.renk); }); cal('kapi', { v: .9 }); S.sars(.25);
}
function odaBitti() { const s = arm('sut'); if (s) iyiles(8 * s); G.o.dok = .5; if (G.kapi === 5) { iyiles(tune.can * .4); R.odul = { t: 'tanri', g: sec(Object.keys(TANRI)), kadim: 1 }; } R.asama = 'odul'; R.t = 0; R.bekO = .7; }
export function inisAdim(dt) {
  perdeAdim(dt); if (R.baslik && (R.baslik.t += dt) > 2.6) R.baslik = null; if (R.bek && (R.bek.t -= dt) <= 0) { const f = R.bek.f; R.bek = null; f(); } R.t += dt; const o = G.o; if (R.yer === 'inis') gucAdim(dt);
  if (R.yer === 'ev') {
    for (const f of R.halk) f.adimla(dt); let e = null, eu = 9; for (const q of R.etk) { const u = hypot(q.x - o.x, q.z - o.z); if (q.f) { const h = u < 5 ? Math.atan2(o.x - q.x, o.z - q.z) : q.yn0; if (q.kim === 'umay') q.f.kok.rotation.y += sik(Math.atan2(sin(h - q.f.kok.rotation.y), cos(h - q.f.kok.rotation.y)), -2 * dt, 2 * dt); } if (q.tur === 'silah') q.s.rotation.y += dt * .7; if (u < q.r && u < eu && q.ad()) { eu = u; e = q; } } R.yakin = R.bek || R.is ? null : e; if (e && G.kontrol && !R.bek && (bas('al') || bas('onay') && !bas('kacin'))) { e.fn(); return; }
    const k = S.oda.kapi[0]; if (k && !R.is && abs(o.x - k.x) < 1.4 && o.z < -S.oda.b + 1.2) { cal('kapi', { v: .7 }); gecis(inisBasla); }
  } else {
    if (o.hal !== 'ol' && R.asama !== 'son') R.sure += dt; if (R.asama === 'savas') { if (R.bekD > 0 && (R.bekD -= dt) <= 0) dalgaDogur(); else if (R.bekD <= 0) { const n = canliD().length; if (R.dalga < R.dalgalar.length && n <= (G.kapi >= 4 && R.dalgalar[0].length > 2 ? 1 : 0)) { R.bekD = .55; } else if (R.dalga >= R.dalgalar.length && n === 0 && o.hal !== 'ol' && o.hal !== 'bitir') { G.boss = null; if (G.kapi === 9) { if (R.asama !== 'son') { R.asama = 'son'; R.t = 0; } } else odaBitti(); } } }
    else if (R.asama === 'odul') { if (R.bekO > 0) { if ((R.bekO -= dt) <= 0) odulKoy(); } else if (R.odulG) { R.odulG.simge.position.y = 1.7 + sin(R.t * 2.4) * .12; if (random() < .4) S.zerre(R.odulY.x + ara(-.6, .6), ara(.4, 1.6), R.odulY.z + ara(-.6, .6), { r: R.odulY.renk, vy: 1.4, g: -.4, b: .1, o: .8, s: 1 }); if (hypot(o.x - R.odulY.x, o.z - R.odulY.z) < 1.35 && o.hal !== 'saldir') { R.asama = 'sec'; const q = R.odul; S.sac(R.odulY.x, 1.4, R.odulY.z, 24, { r: R.odulY.renk, h: 5 }); odulSil(); odulVer(q, () => ekOdul(kapilariAc)); } } }
    else if (R.asama === 'kapi' && !R.is) for (const k of S.oda.kapi) if (k.h && abs(o.x - k.x) < 1.45 && o.z < -S.oda.b + 1.35) { const q = k.odul, n = G.kapi + 1; cal('kapi', { v: .7 }); gecis(() => kapiyaGir(n, q)); break; }
  }
  oyuncuAdim(dt); dusmanAdim(dt); mermiAdim(dt); alanAdim(dt);
  S.gorunur([o, ...G.d.filter(d => !d.oldu && !d.gizli)]);
  // Kamera: oyuncu ile en yakın düşmanların arası, oda dışına taşmadan
  let hx = o.x, hz = o.z; if (G.odak) { hx = G.odak.x; hz = G.odak.z; } else { let w = 1; for (const d of G.d) if (!d.oldu) { const u = hypot(d.x - o.x, d.z - o.z), k = d.boss ? .8 : .22 * max(0, 1 - u / 13); hx += d.x * k; hz += d.z * k; w += k; } hx /= w; hz /= w; const mx = S.ekran.dik ? 3.6 : 5.5, mz = 4.2; hx = sik(hx, o.x - mx, o.x + mx); hz = sik(hz, o.z - mz, o.z + mz); }
  const gx = max(0, S.oda.a + .6 - Math.tan(S.kamera.fov * PI / 360) * S.kamera.aspect * S.ekran.uz), gz = max(1.2, S.oda.b - (S.ekran.dik ? 6.5 : 4.6)); if (!G.odak) { hx = sik(hx, -gx, gx); hz = sik(hz, -gz - .6, gz); } S.kam.hx = hx; S.kam.hz = hz - (G.boss && !G.odak ? S.ekran.h < 520 ? .9 : 1.2 : 0); if (R.yer === 'ev') { S.kam.hyakin = 1.04; S.kam.hz -= 1.3; } else if (!G.bitis) S.kam.hyakin = G.boss ? (S.ekran.dik ? .84 : S.ekran.h < 520 ? .7 : .82) : 1; S.kam.y = G.boss ? .6 : 0;
}
