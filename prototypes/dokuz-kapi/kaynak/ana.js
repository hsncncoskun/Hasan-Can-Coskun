// PROTOTYPE - NOT FOR PRODUCTION
// Ana döngü: sabit adım, zaman oyunları, sahneler, denetim kancaları
import { pelTak } from './pelerin.js';
import { T, clock, params, STEP, CHEAP, tune, kayit, yaz, tohumla, vurulan, basili, bas, kolOku, min, max, hypot, yak, sonGirdi, tohumOku } from './cekirdek.js';
import * as S from './sahne.js';
import { Figur, varlikYukle, gecDoku, dokuHazirla, dokuYenile, isinmaKur, esya } from './figur.js';
import { n as PARCA } from './varlik.json';
import { G, silahDegis } from './dovus.js';
import { TUR } from './dusman.js';
import { R, eveGit, inisAdim, kapiyaGir, inisBasla, gecis, devamEt, beyDiz, yolSil, yerHazirla, yenidenIn } from './inis.js';
import { SILAH } from './silahlar.js';
import { ZINCIR, AGIR, CIKIS } from './hareketler.js';
import { dus } from './dusman3.js';
import { diyarNo } from './diyar.js';
import { OLAY } from './karsilasma.js';
import * as U from './arayuz.js';
import * as A from './armagan.js';
import * as V from './dovus.js';
import * as P from './guc.js';
import { cal, muzik, uyandir, sustur, kapali, durum, kis, kulak } from './ses.js';
// Kapsayıcı sorgusu bilmeyen eski tarayıcı (iOS 15 ve öncesi): aynı kurallar @media olarak eklenir
if (!globalThis.CSS?.supports?.('container-type', 'size')) fetch('stil.css').then(r => r.text()).then(t => { const e = document.createElement('style'); e.textContent = t.replaceAll('@container ', '@media ').replace(/(\d)cq([wh])\b/g, '$1v$2').replace(/@font-face[^}]*}/g, ''); document.head.append(e); }).catch(() => { });
const olaylar = []; let sahne = 'title', kare = 0; const sahneYap = a => { sahne = a; document.body.dataset.sahne = a; U.gorunum(); };
G.olay = (a, ...v) => {
  olaylar.push([a, +G.t.toFixed(2), typeof v[0] === 'string' || typeof v[0] === 'number' ? v[0] : v[0]?.tur || '']); if (olaylar.length > 400) olaylar.shift();
  if (a === 'oldu') { kayit.olum++; kayit.sonOlum = G.oldu.tur; kayit.yol = null; yaz(kayit); const b = G.boss; if (b && !b.oldu) G.oldu.bey = { ad: b.ad, oran: max(1, Math.round(100 * b.can / b.maxC)) }; G.bek = { t: 1.6, f: () => { sahneYap('over'); muzik('ev'); U.olduAc(() => { sahneYap('play'); gecis(() => eveGit(), -1); }, () => { sahneYap('play'); gecis(yenidenIn, 0); }); } }; }
  if (a === 'bitir') { kis(.25); G.kisT = .9; if (v[1].boss && v[1].son) { const b = kayit.bey[v[1].tur] ||= { gor: 1, yen: 0 }; b.yen++; yaz(kayit); } if (v[1].son && v[1].tur === 'erlik') { G.secim = v[0]; kayit.zafer++; kayit.sonOlum = ''; kayit.sonSecim = v[0]; kayit.sonlar[v[0]] = (kayit.sonlar[v[0]] || 0) + 1; kayit.yol = null; yaz(kayit); G.bek = { t: 2.8, f: () => { sahneYap('results'); muzik('son'); U.sonAc(G.secim, () => { sahneYap('play'); gecis(() => eveGit(), -1); }); } }; } }
  if (a === 'karsila') { kis(.4); G.kisT = .5; } if (a === 'enerjiyok' && !G.enSoz) { G.enSoz = 1; U.bildir('Gücün dolmadı', 'Vurdukça turkuaz çubuk dolar. Yarıyı geçince özel vuruş hazırdır.', 1); }
  if (a === 'sersem' && !kayit.gorulen.includes('bitirici')) { kayit.gorulen.push('bitirici'); U.bildir('Düşman sersemledi', 'Yanına git. Canını AL, silahın bu iniş boyunca güçlenir. SAL, Ulukayın büyür.', 1); G.uzun = v[0]; if (v[0]) v[0].sersemT = 9; } if (a === 'sonsersem') beyDiz(v[0]); if (a === 'kut' || a === 'silah') yaz(kayit);
};
function duraklat() { if (sahne !== 'play' || U.acik()) return; sahneYap('pause'); cal('ac', { v: .5 }); kis(.35); U.durAc(() => { sahneYap('play'); kis(1); }, () => { sahneYap('play'); yolSil(); gecis(() => eveGit(), -1); }); }
const sakla = () => { try { navigator.storage?.persist?.().catch(() => { }); } catch { } }; // tarayıcıdan kaydı silmemesini ister
function basla() { sakla(); U.kapat(); sahneYap('play'); uyandir(); cal('sec', { v: .8 }); gecis(() => { kayitBasi(); }, -1); } const kayitBasi = () => { yolSil(); eveGit(true); }; function devam() { sakla(); U.kapat(); sahneYap('play'); uyandir(); cal('sec', { v: .8 }); gecis(devamEt, diyarNo(kayit.yol?.k || 1)); }
document.addEventListener('visibilitychange', () => { if (document.hidden) { basili.clear(); duraklat(); } });
// Telefon belleği sıkışınca ekran kartı bağlantısını kesebilir. Oyun durur, siyah ekran yerine bilgi görünür, bağlantı dönünce her şey yeniden yüklenir
let kayip = null; S.cv.addEventListener('webglcontextlost', () => { olaylar.push(['cizimkaybi']); basili.clear(); duraklat(); S.kaliteAyarla(max(1, S.kalite - 1)); kayit.cz = [S.kalite, Date.now()]; yaz(kayit); if (kayip) return; kayip = document.createElement('div'); kayip.id = 'kayip'; kayip.innerHTML = '<p>Görüntü yenileniyor</p>'; document.body.append(kayip); const k = kayip; setTimeout(() => { if (kayip !== k) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'dgm ana'; b.textContent = 'Oyunu yeniden aç'; b.onclick = () => location.reload(); k.append(b); }, 6000); });
S.cv.addEventListener('webglcontextrestored', async () => { try { S.cizimYenile(); await dokuYenile(S.cizer); await isit(); } catch (e) { hata(e); } kayip?.remove(); kayip = null; });
// ---- Adım ----
function adim(dt) {
  kare++; kolOku(); U.kolGezin(); if (vurulan.has('KeyM')) { sustur(!kapali); U.bildir(kapali ? 'Ses kapalı' : 'Ses açık', '', 1); } const dursun = U.acik();
  if (sahne === 'title') { G.t += dt; S.kam.hx = -1 + Math.sin(G.t * .13) * 2; S.kam.hz = -2.2; S.kam.hyakin = S.ekran.dik ? 1.0 : 1.2; S.kam.y = 1.6; for (const f of R.halk) f.adimla(dt); G.o?.f.adimla(dt, 0); S.odaAdim(dt); S.efektAdim(dt); S.kameraAdim(dt); vurulan.clear(); return; }
  if (sahne === 'figures') { G.t += dt; for (const f of FG) f.adimla(dt, 0); S.odaAdim(dt); S.kameraAdim(dt, true); vurulan.clear(); return; }
  if (!dursun && bas('dur') && sahne === 'play') { duraklat(); vurulan.clear(); return; }
  if (dursun) { S.odaAdim(dt * .5); if (sahne === 'over' || sahne === 'results' || R.yer === 'ev') { S.efektAdim(dt); for (const f of R.halk) f.adimla(dt); } if (sahne !== 'results' && sahne !== 'over') vurulan.clear(); return; }
  // Zaman: anlık durma her şeyi dondurur, ağır çekim yavaşlatır
  G.zincirT = max(0, (G.zincirT || 0) - dt); if (!G.zincirT) G.zincir = 0; if (G.kisT > 0 && (G.kisT -= dt) <= 0) kis(1); if (G.bek && (G.bek.t -= dt) <= 0) { const f = G.bek.f; G.bek = null; f(); vurulan.clear(); return; }
  if (G.durma > 0) { G.durma -= dt; S.kameraAdim(dt); S.efektAdim(dt * .12); return; } G.yavas = max(0, G.yavas - dt); G.zaman = yak(G.zaman, G.yavas > 0 ? tune.agir_cekim : 1, G.yavas > 0 ? 40 : 9, dt); const d = dt * G.zaman; G.t += d; inisAdim(d); U.ogretAdim(d); S.odaAdim(d); S.efektAdim(d); S.kameraAdim(dt); S.TON.uSolgun.value = G.o?.hal === 'ol' ? min(.85, S.TON.uSolgun.value + dt * .7) : 0; vurulan.clear();
}
// ---- Figür sahnesi ----
let FG = [], FAD = []; function figurler() {
  S.odaKur({ a: 15, b: 8, r: 3, tema: 'kok', sutunlar: [], kapilar: [], sus: 0 }); const l = [['aybars', -10.6, 3.2, 'Aybars'], ...['cor', 'yek', 'al', 'arcura', 'kormos'].map((t, i) => [t, -7.4 + i * 3.1, 3.2, TUR[t].ad]), ['umay', 8.3, 3.2, 'Umay Ana'], ['kam', 10.9, 3.2, 'Kam Ata'], ...['barak', 'konc', 'kiynak', 'bekci'].map((t, i) => [t, -9 + i * 4.1, -.7, TUR[t].ad]), ['ayca', 6.4, -.7, 'Ayça'], ['cerci', 9.6, -.7, 'Çerçi'], ...['tepegoz', 'yelbegen', 'temir', 'altin', 'erlik'].map((t, i) => [t, -9.6 + i * 4.8, -5.2, TUR[t].ad])]; dokuHazirla([...new Set(['z_kok', 'm_kok', 'duvar_kok', 'sutun_kok', 'canak', 'kilic', ...l.flatMap(([m]) => TUR[m] ? [TUR[m].model, TUR[m].silah?.[0], TUR[m].silahL].filter(Boolean) : [m])])], S.cizer); for (const [m, x, z, ad] of l) { const q = TUR[m], f = new Figur(q ? q.model : m, { s: q ? q.s : 1.05, dur: q ? q.dur : m === 'aybars' ? SILAH.kilic.dur : {}, isi: q?.isi }); if (q?.silah) f.silahTak(q.silah[0], 'R', q.silah[1], q.silah[2]); if (q?.silahL) f.silahTak(q.silahL, 'L', .4, 1.1); if (m === 'aybars') f.silahTak('kilic', 'R', .34); f.kok.position.set(x, 0, z); f.kok.rotation.y = .25; S.sahne.add(f.kok); pelTak(f); FG.push(f); FAD.push([x, z, ad]); } S.kam.hx = 0; S.kam.hz = .6; S.kam.y = .4; S.kam.hyakin = S.ekran.dik ? .4 : .7;
}
function figurYazi() { const c = S.hc; c.clearRect(0, 0, S.ekran.w, S.ekran.h); for (const [x, z, a] of FAD) { const [px, py] = S.izdus(x, 0, z + .9); c.font = '800 20px Alegreya, sans-serif'; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = '#0c0912'; c.strokeText(a, px, py + 22); c.fillStyle = '#ece2cd'; c.fillText(a, px, py + 22); } }
// ---- Çizim ve kalite ----
function ciz(dt) { S.boyutBak(); kulak.x = S.kam.x; const p = document.querySelector('.pencere:last-of-type'); if (!(U.acik() && p?.id === 'anlati')) S.ciz3(dt); if (sahne === 'figures') figurYazi(); else U.ciz(dt); }
/** İki çizim arası en az süre. Pencere açıkken ya da kimse kıpırdamıyorken 60 kare çizmek yalnızca pili harcar ve telefonu ısıtır */
const durgun = () => { const o = G.o; return !!o && !R.is && !R.perde && !R.baslik && !G.bek && !R.bek && !G.bitis && !(G.durma > 0) && !G.yazi.length && o.hal === 'serbest' && hypot(o.vx, o.vz) < .15 && hypot(S.kam.x - S.kam.hx, S.kam.z - S.kam.hz) < .06 && S.kam.sars < .02 && !(R.yer === 'inis' && (R.asama === 'savas' || G.d.some(d => !d.oldu))); };
const aralik = () => { if (sahne === 'title' || U.acik()) return 1 / (sahne === 'title' ? tune.kare_durgun : tune.kare_pencere); const t = kayit.pil ? 0 : 1 / tune.kare_tasarruf; return durgun() ? max(t, 1 / tune.kare_durgun) : t; };
let cizT = 0, son = 0, birikim = 0, kayma = 0, kotu = 0, olcT = 0, olcN = 0, ilkK = null, kilit = false; const manuel = params.has('manual');
/** Kareler yavaşsa çözünürlüğü basamak basamak indirir. En alta inmek de hızlandırmadıysa sorun çözünürlük değildir (düşük güç kipi 30 kareye kilitler): netliği geri verir */
function kaliteBak(dt) {
  if (CHEAP || kilit || document.hidden || kayip || dt > .4 || R.perde > 0) return; olcT += dt; olcN++; if (dt > (kayit.pil ? .0215 : .042)) kotu++; if (olcT < 2) return; const o = olcT / olcN, k = kotu / olcN; olcT = olcN = kotu = 0; if (k < .4) return;
  if (S.kalite > 0) { ilkK ??= [S.kalite, o]; S.kaliteAyarla(S.kalite - 1); } else { kilit = true; if (ilkK && o > ilkK[1] * .85) { S.kaliteAyarla(ilkK[0]); kayit.cz = null; yaz(kayit); return; } } kayit.cz = [S.kalite, Date.now()]; yaz(kayit);
}
U.pilDegisince(() => { S.pilAyarla(kayit.pil); kilit = false; ilkK = null; kayit.cz = null; olcT = olcN = kotu = 0; });
function dongu(ts) {
  requestAnimationFrame(dongu); const t = window.GAME_CLOCK ? clock.now() : ts / 1000; let dt = t - son; son = t; if (!(dt > 0)) return; kaliteBak(dt); if (dt > .25) dt = .05; if (kayip) return;
  // Saat 1 ms'ye yuvarlanır ve titrer: 60 ve 120 Hz'de süre tam kareye oturtulur, yoksa bir kare hiç, ardındaki iki adım ilerler ve oyun takılıyor görünür. Aradaki fark birikince geri verilir
  const k = Math.round(dt * 120), d = k / 120; if (k > 0 && k < 7 && Math.abs(dt - d) < .0011) { kayma += dt - d; dt = d; if (Math.abs(kayma) > STEP) { dt += kayma; kayma = 0; } }
  birikim = min(birikim + dt, .1); let n = 0; while (birikim >= STEP - 1e-5 && n < 5) { birikim -= STEP; n++; try { adim(STEP); ard = 0; } catch (e) { hata(e); if (++ard === 90) bozuk(); } } cizT += n * STEP; if (n && cizT >= aralik() - .001) { const d = cizT; cizT = 0; try { ciz(min(d, .1)); } catch (e) { hata(e); } }
}
/** ilk: yüklemede örnek bir oda ve figürlerle; yoksa (bağlantı kopup gelince) eldeki sahneyle */
async function isit(ilk) {
  isinmaKur(true); const g = P.gucIsit(), f = []; try { if (ilk) { S.odaKur({ a: 9, b: 7, r: 3, tema: 'kok', sutunlar: [[2, 0]], kapilar: [-3, 3] }); const k = document.createElement('canvas'); k.width = k.height = 4; for (const x of S.oda.kapi) S.kapiSimge(x, k, '#ffffff'); for (const m of ['aybars', 'cor']) { const q = new Figur(m); q.silahTak('kilic', 'R', .34); if (m === 'aybars') pelTak(q); q.kok.position.set(0, 0, 0); S.sahne.add(q.kok); f.push(q); } g.add(esya('kaya'), esya('ok'), S.parilti('#ffffff')); S.kameraAdim(.016, true); } S.isitCiz(g); } finally { for (const q of f) q.birakBellek(); isinmaKur(false); P.gucTemizle(); }
}
/** Adım üst üste hata verirse oyun sessizce donmasın: kayıt bölümün başında durur, oradan sürer */
let ard = 0; function bozuk() { if (document.getElementById('kayip')) return; const k = document.createElement('div'), b = document.createElement('button'); k.id = 'kayip'; k.innerHTML = '<p>Bir şey ters gitti.<br>Bölümün başından devam edebilirsin.</p>'; b.type = 'button'; b.className = 'dgm ana'; b.textContent = 'Oyunu yeniden aç'; b.onclick = () => location.reload(); k.append(b); document.body.append(k); }
let hataN = 0; const hata = e => { olaylar.push(['hata', String(e?.stack || e)]); if (hataN++ < 5) console.error(e); };
// ---- Açılış ----
export function ac() {
  S.boyut(); S.dokulariYukle(); tohumla(+params.get('seed') || tune_seed()); const sc = params.get('scene'); if (sc === 'figures') { sahneYap('figures'); figurler(); } else { eveGit('sessiz'); sahneYap('title'); S.kam.x = S.kam.hx = -1; S.kam.z = S.kam.hz = -2.2; R.baslik = null; U.baslikAc(basla, devam); if (sc === 'play') { U.kapat(); sahneYap('play'); eveGit(true); } muzik('ev'); }
  S.kameraAdim(.016, true); S.ciz3(); document.fonts?.load('800 20px Grenze', 'ğşıİ').catch(() => { }); document.fonts?.load('800 20px Alegreya', 'ğşıİ').catch(() => { }); const y = document.getElementById('yukleniyor'); y.classList.add('bitti'); setTimeout(() => y.remove(), 600); son = clock.now(); if (manuel) ciz(0); else requestAnimationFrame(dongu);
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !params.has('scene')) { const eski = navigator.serviceWorker.controller; navigator.serviceWorker.register('sw.js').catch(() => { }); /* Yeni sürüm indiyse: başlıktaysa hemen açılır, oyundaysa haber verilir */ if (eski) navigator.serviceWorker.addEventListener('controllerchange', () => { if (sahne === 'title' && document.querySelectorAll('.pencere').length === 1) location.reload(); else U.bildir('Yeni sürüm indi', 'Oyunu kapatıp açınca gelir.'); }, { once: true }); }
}
const tune_seed = () => CONFIG.seed.value;
const oyun = {
  get scene() { return sahne; }, get state() { const o = G.o; return { sahne, yer: R.yer, asama: R.asama, kapi: G.kapi, pencere: U.acik() ? document.querySelector('.pencere:last-of-type')?.id : null, x: o?.x, z: o?.z, can: o?.can, maxC: o?.maxC, en: o?.en, hal: o?.hal, silah: o?.silah, d: G.d.map(d => ({ tur: d.tur, x: d.x, z: d.z, can: d.can, hal: d.hal, sersem: d.sersem, gizli: !!d.gizli, son: !!d.son })), kut: kayit.kut, al: G.al, sal: G.sal, dalga: R.dalga, t: G.t, kare, seed: tohumOku(), ses: durum(), kalite: S.kalite, armagan: Object.keys(G.armagan), perde: R.perde }; },
  events: olaylar, press(k) { vurulan.add(k); dispatchEvent(new KeyboardEvent('keydown', { code: k, key: k })); basili.delete(k); }, hold(k, v = true) { v ? basili.add(k) : basili.delete(k); }, step(n = 1) { for (let i = 0; i < n; i++) adim(STEP); ciz(STEP * n); }, hizli(n) { for (let i = 0; i < n; i++) adim(STEP); }, G, R, S, kayit,
  yeniFigur(ad) { const q = TUR[ad], f = new Figur(q ? q.model : ad, { s: q ? q.s : 1, dur: q ? q.dur : {}, isi: q?.isi, yuru: q?.yuru }); if (q?.silah) f.silahTak(q.silah[0], 'R', q.silah[1], q.silah[2]); if (q?.silahL) f.silahTak(q.silahL, 'L', .4, 1.1); return pelTak(f); },
  pozla(f, tur, t) { f.birak(); f.gecis = 1; f.hiz = 0; const v = SILAH[G.o.silah], h = { h0: v.hafif[0], h1: v.hafif[1 % v.hafif.length], h2: v.hafif[2 % v.hafif.length], agir: v.agir, ozel: v.ozel, cikis: CIKIS[G.o.silah], a1: AGIR[G.o.silah][0], a2: AGIR[G.o.silah][1] }[tur] || (/^z\d\d$/.test(tur) ? ZINCIR[G.o.silah][tur[1] - 1].hafif[tur[2]] : null); if (tur === 'kos') { f.hiz = f.yuru.tam || 4; f.faz = t; f.adimla(1e-4, f.hiz); } else if (h) { f.oyna(h.har); f.gecis = 1; f.adimla(t, 0); f.gecis = 1; f.adimla(1e-5, 0); } else if (TUR[tur.split(':')[0]]) { const s = TUR[tur.split(':')[0]].sal[+tur.split(':')[1]]; f.oyna(s.har); f.gecis = 1; f.adimla(t, 0); f.adimla(1e-5, 0); } else f.adimla(1e-4, 0); f.gecis = 1; f.adimla(1e-5, tur === 'kos' ? f.yuru.tam || 4 : 0); },
  dusDene: (f, x, z) => dus(f, x, z, 0),
  kapiyaGir, inisBasla, devamEt, eveGit, OLAY, D: V, gecDoku, yerHazirla, gecisDene: k => gecis(() => kapiyaGir(k, { t: 'kut' }), diyarNo(k)), silahDegis, U, A, V, P,
};
window.onerror = (m, s, l, k, e) => { olaylar.push(['hata', String(e?.stack || m)]); };
// ---- Yükleme: model parçaları sırayla iner, çubuk dolar ----
(async () => {
  const y = document.getElementById('yukleniyor'), oran = v => y.style.setProperty('--y', v.toFixed(3)); let bit = 0;
  const parca = (i, d = 0) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = `varlik${i}.js`; s.onload = () => { oran(++bit / PARCA * .8); s.remove(); ok(); }; s.onerror = () => { s.remove(); d < 3 ? setTimeout(() => parca(i, d + 1).then(ok, no), 600 * (d + 1)) : no(Error('parça inmedi: ' + i)); }; document.head.append(s); });
  try { await Promise.all(Array.from({ length: PARCA }, (_, i) => parca(i + 1))); await varlikYukle(); await yerHazirla(-1, v => oran(.8 + v * .16)); S.pilAyarla(kayit.pil); if (kayit.cz && Date.now() - kayit.cz[1] < 864e5) S.kaliteAyarla(kayit.cz[0]); window.game = oyun; S.boyut(); await isit(true); oran(1); ac(); }
  catch (e) { console.error(e); olaylar.push(['hata', String(e?.stack || e)]); y.classList.add('hata'); y.innerHTML = 'Oyun dosyaları inmedi<button type="button">Tekrar dene</button>'; y.querySelector('button').onclick = () => location.reload(); }
})();
