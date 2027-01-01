// PROTOTYPE - NOT FOR PRODUCTION
// İniş: kapılar, dalgalar, ödüller, kök evi
import { tohumOku, T, PI, sin, cos, min, max, abs, hypot, floor, random, sik, yak, rng, sec, karistir, tune, kayit, yaz, tohumla, bas, ara, params, sonGirdi } from './cekirdek.js';
import { dokuHazirla, esya, malzeme, Figur, hareket } from './figur.js';
import * as S from './sahne.js';
import { G, oyuncuKur, odaBosalt, oyuncuAdim, mermiAdim, alanAdim, canliD, iyiles, kutKazan, maxCan, atHakki, arm, dal, yaz3, silahDegis, yavaslat, dur, bitirilebilir, oldur } from './dovus.js';
import { dogur, dusmanAdim, TUR } from './dusman.js';
import { SILAH, HAREKET } from './silahlar.js';
import { ZINCIR } from './hareketler.js';
import { TANRI, kartlar, armaganAl, damgalar, odulSec, odulBilgi, takim, takimVar, cagriMi, TAKIM } from './armagan.js';
import { GIRIS, SOZ, ACILIS, TAHT, BEY, ANI, CERCI } from './sozluk.js';
import { diyar, diyarNo, bolumNo, tur as bolumTur, dalgalar, doldur, DIYAR, SON_KAPI, beyKapisi } from './diyar.js';
import { OLAY } from './karsilasma.js';
import * as U from './arayuz.js';
import { cal, muzik, yanki, muzikHal, hazirla } from './ses.js';
import { gucAdim, kapiBasi } from './guc.js';
import { ustSifir, ustAdim, ETKI } from './ustalik.js';
export const R = { yer: 'ev', asama: '', dalga: 0, dalgalar: [], odul: null, sonraki: [], perde: 0, perdeH: 0, is: null, t: 0, etk: [], halk: [], sure: 0, baslik: null };
export const DUZEN = [
  { a: 9.5, b: 7, r: 3, sutunlar: [], kapi: [-3.4, 3.4] }, { a: 11, b: 7.4, r: 2.5, sutunlar: [[-4.6, .3], [4.6, .3]], kapi: [-3.6, 3.6] }, { a: 9.4, b: 8.6, r: 5.6, sutunlar: [[-3.9, -2.6], [3.9, -2.6], [-3.9, 2.8], [3.9, 2.8]], kapi: [-2.9, 2.9] }, { a: 12, b: 6.6, r: 2.2, sutunlar: [[-6.2, -1], [6.2, -1], [0, 1.6]], kapi: [-4, 4] }, { a: 10.5, b: 7.6, r: 4, sutunlar: [[-5, -2.4], [5, 2.4]], kapi: [-3.2, 3.2] },
];
const BOSODA = { a: 12, b: 9.2, r: 6, sutunlar: [], kapi: [0], sus: 6 };
export const temaAdi = k => diyar(k).tema, KIM_EV = { umay: 'Umay Ana', kam: 'Kam Ata', ayca: 'Ayça' };
/** Perde kapanır, iş yapılır, perde açılır. İş bir kez ve mutlaka çalışır */
// Her yerin modelleri: ortak olanlar, diyarın odası, düşmanları, beyi
const ORT = 'aybars kilic balta kargi yay gecit kanat canak kaya kemik cor cerci ates geyik kupa balbal davul hazine kok buzdik kaide'.split(' '), CAGRI = { 1: ['barak'], 2: ['barak'], 3: ['bekci'], 4: ['golge'] }; let yerNo = null, yerIs = null;
function modeller(n) { const t = S.TEMA[n < 0 ? 'ev' : DIYAR[n].tema], l = [...ORT, t.doku, t.madalyon, t.duvar, t.sutun, ...t.esya]; if (n < 0) return [...l, 'ulukayin', 'umay', 'kam', 'ayca', 'tug']; if (n === 4) l.push('taht'); for (const a of new Set([...DIYAR[n].havuz.map(x => x[0]), ...DIYAR[n].azman, DIYAR[n].bey, 'golge', ...(CAGRI[n] || [])])) { const q = TUR[a]; l.push(q.model); if (q.silah) l.push(q.silah[0]); if (q.silahL) l.push(q.silahL); } return l; }
export function yerHazirla(n, ilerle) { if (n === yerNo) return yerIs; yerNo = n; const p = dokuHazirla(modeller(n), S.cizer, ilerle).catch(e => { yerNo = null; G.olay?.('hata', String(e)); }).then(() => { if (yerIs === p) yerIs = null; }); return yerIs = p; }
export function gecis(f, n) { if (R.is) return; cal('gecis', { v: .6 }); R.is = f; R.kapiAd = null; R.isYer = n; R.bekY = 0; R.perdeH = 1; G.kontrol = false; }
function perdeAdim(dt) { R.perde = R.perdeH ? min(1, R.perde + dt / .32) : max(0, R.perde - dt / .4); if (R.is && R.perde >= 1) { if (R.isYer !== undefined && yerHazirla(R.isYer) && !params.has('manual') && (R.bekY += dt) < 9) return; const f = R.is; R.is = null; f(); R.perdeH = 0; G.kontrol = true; } }

// ---- Kök evi ----
/** Biten inişten kalan her şeyi kaldırır; kahramanı yeniden kurmak çağırana kalır */
function sifirla() {
  Object.assign(R, { aniG: null, olayS: null, sinav: null, tur: '', yakin: null, odul: null, hizli: 0 }); odaBosalt(); evTemizle(); S.efektTemizle(); if (G.o) { G.o.f.birakBellek(); } Object.assign(G, { kapi: 0, armagan: {}, damga: [], al: 0, sal: 0, kutBu: 0, akce: 0, oz: 0, oldu: null, yenidenHak: 0, zaman: 1, durma: 0, yavas: 0, yazi: [], kirmizi: 0, istat: {}, boss: null, zorlu: 0, zincir: 0, zincirT: 0, dokunulmaz: true }); S.TON.uPus.value.set(0, 0, 0, 0); S.TON.uSolgun.value = 0;
}
/** Düşünce kök evine uğramadan yeni iniş */
export function yenidenIn() { yanki('kok'); U.bildirSil(); sifirla(); G.o = oyuncuKur(kayit.silah); R.konusuldu = {}; R.hizli = 1; inisBasla(); }
export function eveGit(ilk) {
  yanki('ev'); U.bildirSil();
  yerHazirla(-1);
  sifirla(); R.yer = 'ev'; R.asama = 'ev';
  if (kayit.iade) { U.bildir('Yeniden Tomurcuk değişti', `Artık tek kademe ve 1000 kut. Eskiden verdiğin ${kayit.iade} kut geri döndü.`); kayit.iade = 0; yaz(kayit); }
  S.odaKur({ a: 12, b: 8.4, r: 4, tema: 'ev', sutunlar: [], kapilar: [7], sus: 0, ek: g => { const a = esya('ulukayin'); a.position.set(-1, 0, -9.2); g.add(a); for (const [x, z, r, s] of [[-10.2, -3, 1, .9], [10.2, -2.6, 2, 1], [-10.4, 3, 4, .8], [10.2, 2.6, 5, .9]]) { const b = esya('balbal'); b.position.set(x, 0, z); b.rotation.y = r > 3 ? 1.4 * (x < 0 ? 1 : -1) : .6 * (x < 0 ? 1 : -1); b.scale.setScalar(s); g.add(b); S.oda.sutun.push({ x, z, r: .6 }); } } });
  S.oda.isik = { x: -1, y: 3.4, z: -3.6, r: '#ffd27a', g: 26, u: 15 }; S.oda.sutun.push({ x: -1, z: -9, r: 3.1 }); const o = G.o = oyuncuKur(kayit.silah); o.x = 0; o.z = 2.2; o.yn = 0; o.f.kok.rotation.y = 0; R.etk = []; R.halk = [];
  Object.keys(SILAH).forEach((ad, i) => { const x = -9 + i * 2.15, z = 1.2 + abs(i - 1.5) * .55, g = new T.Group(); g.position.set(x, 0, z); g.add(esya('kaide'), S.parilti('#2f8f96', 1.25)); const s = esya(ad); s.position.y = ad === 'yay' ? 1.38 : ad === 'kargi' ? 1.66 : 1.14; s.rotation.set(0, .5, ad === 'kilic' ? PI : 0); if (ad === 'kilic') s.position.y = 1.95; g.add(s); S.oda.grup.add(g); S.oda.sutun.push({ x, z, r: .5 }); R.etk.push({ x, z, r: 1.7, tur: 'silah', silah: ad, s, ad: () => kayit.silah === ad ? null : `${SILAH[ad].ad} al`, alt: `${SILAH[ad].tur}. ${SILAH[ad].soz}`, fn: () => { kayit.silah = ad; silahDegis(ad); yaz(kayit); cal('sec', { v: .8 }); cal(ad === 'yay' ? 'ger' : 'savur', { v: .5 }); S.sac(x, 1.4, z, 16, { r: '#bff5ee', h: 3 }); silahGoster(); U.bildir(SILAH[ad].ad, SILAH[ad].tur + '. ' + SILAH[ad].soz, 1); G.olay('silah', ad); } }); }); silahGoster();
  const kisi = (m, x, z, yn, dur) => { const f = new Figur(m, { dur, kenar: .5, s: { umay: 1.12, kam: 1.1, ayca: 1.02 }[m] }); f.kok.position.set(x, 0, z); f.kok.rotation.y = yn; S.sahne.add(f.kok); R.halk.push(f); S.oda.sutun.push({ x, z, r: .7 }); const e = { x, z, r: 2.4, tur: 'kisi', kim: m, f, yn0: yn, ad: () => KIM_EV[m] + ' ile konuş', fn: () => konus(m) }; R.etk.push(e); };
  if (kayit.sonSecim) kisi('ayca', 4.9, -1.6, -.7, {});
  R.etk.push({ x: -10.2, z: -3, r: 2.4, tur: 'ani', ad: () => kayit.ani.length ? `Anıları dinle (${kayit.ani.length}/${ANI.length})` : null, fn: () => U.anilarAc() }); kisi('umay', 2.6, -4.2, -.35, { kolUL: [-.35, 0, .05], kolUR: [-.35, 0, -.05], kolAL: [-.4, 0, 0], kolAR: [-.4, 0, 0] }); kisi('kam', -5.4, -4.4, .5, {}); R.etk.push({ x: -1, z: -5.2, r: 2.6, tur: 'agac', ad: () => "Ulukayın'ı büyüt", fn: () => U.agacAc() });
  const k = S.oda.kapi[0]; k.h = 1; k.iM.color.set('#3fb8d0'); R.halk.forEach(f => f.adimla(.01)); S.kam.hx = o.x; S.kam.hz = o.z; S.kameraAdim(.016, true); R.konusuldu = {}; if (ilk !== 'sessiz') muzik('ev').then(() => { if (R.yer === 'ev') hazirla('kok'); }); R.baslik = ilk ? null : { a: 'Kök evi', b: 'Ulukayın', t: 0 }; if (ilk === 'sessiz') o.f.oyna(HAREKET.uyan, 1.4); else if (!kayit.gorulen.includes('giris')) { o.f.oyna(HAREKET.uyan, .001); R.bek = { t: .1, f: () => U.resimAc(ACILIS, () => { kayit.gorulen.push('giris'); yaz(kayit); o.f.oyna(HAREKET.uyan); R.bek = { t: 1.3, f: () => U.konusAc(GIRIS) }; }) }; } else { o.f.oyna(HAREKET.uyan, 1.4); if (kayit.sonSecim && !kayit.gorulen.includes('son_' + kayit.sonSecim)) R.bek = { t: 1, f: () => konus('umay') }; }
}
function silahGoster() { for (const e of R.etk) if (e.tur === 'silah') e.s.visible = kayit.silah !== e.silah; }
function odulSil() { const m = R.odulG.simge; m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); R.odulG.removeFromParent(); R.odulG = null; }
function evTemizle() { for (const f of R.halk) f.birakBellek(); R.halk = []; R.etk = []; R.bek = null; if (R.odulG) { odulSil(); } }
export const yeniSoz = kim => SOZ.find(s => s.kim === kim && !s.hep && !kayit.gorulen.includes(s.id) && s.k(kayit));
export function konus(kim) { let s = R.konusuldu[kim] ? null : yeniSoz(kim); if (!s) { const l = SOZ.filter(x => x.kim === kim && x.hep && x.k(kayit)), y = l.filter(x => !kayit.gorulen.includes(x.id)); s = sec(y.length ? y : l); } R.konusuldu[kim] = 1; if (!kayit.gorulen.includes(s.id)) kayit.gorulen.push(s.id); yaz(kayit); U.konusAc(s.s); }

// ---- İniş ----
const bosIn = () => ({ armagan: {}, damga: [], al: 0, sal: 0, kutBu: 0, akce: 20 * dal('kese'), oz: 0, kapi: 0, yenidenHak: min(1, dal('tomurcuk')), muska: 0, yukN: 0, agirN: 0, cark: tune.cark + dal('kismet'), istat: {}, ofke: 0, olayV: [], olayD: 0, dokunulmaz: false, oldu: null });
export function inisBasla() {
  R.enEski = kayit.enDerin;   kayit.inis++; kayit.yol = null; yaz(kayit); evTemizle(); tohumla(params.has('seed') ? +params.get('seed') : (Date.now() ^ random() * 1e9) | 0); Object.assign(G, bosIn()); G.ofke = min(tune.ofke_en, kayit.zafer || 0); R.sure = 0; R.yer = 'inis'; const o = G.o; o.maxC = maxCan(); o.can = o.maxC; o.en = 40; o.cg = 0; o.kalkan = 0; o.buzK = 0; o.f.u.uIsi.value = 1.6;
  const g = sec(Object.keys(TANRI)); kapiyaGir(1, { t: 'tanri', g }); if (dal('tohum')) { const h = sec(Object.keys(TANRI)); R.bek = { t: .5, f: () => U.kartAc({ baslik: TANRI[h].ad, tanri: h, soz: 'Göğün tohumu tuttu. Bununla başla.', kart: kartlar(h), yenile: () => kartlar(h) }, c => { al(c); }) }; }
}
// Yarım kalan iniş: her kapıda yazılır. Ölünce, bırakınca ya da bitince silinir; ölüm her zaman en başa döndürür
const YOL = ['armagan', 'damga', 'al', 'sal', 'kutBu', 'akce', 'oz', 'yenidenHak', 'muska', 'yukN', 'agirN', 'cark', 'istat', 'ofke', 'olayV', 'olayD', 'enSoz'];
function yolYaz(k, odul, tohum) { const o = G.o, y = { k, odul, tohum, sonD: R.sonD, sure: R.sure, can: o.can, en: o.en, cg: o.cg, silah: o.silah, enEski: R.enEski }; for (const a of YOL) y[a] = G[a]; kayit.yol = JSON.parse(JSON.stringify(y)); yaz(kayit); }
export const yolSil = () => { if (kayit.yol) { kayit.yol = null; yaz(kayit); } };
export function devamEt() {
  const y = kayit.yol; if (!y) return inisBasla(); evTemizle(); Object.assign(G, bosIn()); const c = JSON.parse(JSON.stringify(y)); for (const a of YOL) if (c[a] !== undefined) G[a] = c[a]; G.yenidenHak = min(1, G.yenidenHak); R.sure = c.sure; R.enEski = c.enEski ?? kayit.enDerin; R.yer = 'inis'; R.sonD = c.sonD; if (G.o.silah !== c.silah && SILAH[c.silah]) silahDegis(c.silah); const o = G.o; o.maxC = maxCan(); o.can = min(o.maxC, max(1, c.can)); o.en = c.en; o.cg = c.cg; o.kalkan = 0; o.buzK = 0; o.f.u.uIsi.value = 1.6 + min(3, G.al * .35); tohumla(c.tohum); kapiyaGir(c.k, c.odul);
}
const BEYAD = k => ({ tepegoz: 'Tepegöz', yelbegen: 'Yelbegen', temir: 'Temir Kağan', altin: 'Altın Han', erlik: 'Erlik Han' })[diyar(k).bey];
/** Ortadaki eşya: karşılaşmanın, konağın ve anıların durduğu yer */
function ortaKoy(ad, x, z, s = 1) { const e = esya(ad); e.position.set(x, 0, z); e.scale.setScalar(s); S.oda.grup.add(e); return e; }
const parca = (k, tr) => tr === 'bey' ? diyar(k).bey : tr === 'konak' ? 'ev' : diyar(k).muzik + (bolumNo(k) >= 5 ? '2' : '');
/** Bölümün başlığında yazan ödül; konak, karşılaşma ve beyde başlık zaten söyler */
const odulSoz = (o, tr) => { if (!o || ['bey', 'konak', 'olay'].includes(tr) || !['tanri', 'can', 'damga', 'kut', 'oz', 'akce'].includes(o.t)) return ''; const ad = odulBilgi(o).ad; return 'Ödül: ' + (o.t !== 'tanri' ? ad : o.kadim ? `${ad}, kadim armağan` : `${ad} armağanı`); };
export function kapiyaGir(k, odul) {
  yerHazirla(diyarNo(k)); yolYaz(k, odul, tohumOku()); odaBosalt(); S.efektTemizle(); if (R.odulG) odulSil(); for (const f of R.halk) f.birakBellek(); R.halk = []; R.etk = []; R.yakin = null; R.aniG = null; R.olayS = null; R.bek = null; const olay = odul?.t === 'olay', tr = olay ? 'olay' : bolumTur(k), bey = tr === 'bey', son = k >= SON_KAPI, dy = diyar(k), b = bolumNo(k); if (b === 1) G.olayD = 0;
  G.kapi = k; G.zorlu = odul?.zorlu ? 1 : 0; ustSifir(); G.ders = k === 1 && !kayit.ogrendi; G.besikOldu = 0; G.yazi = []; G.boss = null; R.tur = tr; R.asama = tr === 'olay' ? 'olay' : tr === 'konak' ? 'konak' : 'savas'; R.odul = odul; R.t = 0; R.dalga = 0; R.sinav = null; R.dalgalar = olay ? [] : dalgalar(k, TUR); if (k > kayit.enDerin) { kayit.enDerin = k; yaz(kayit); }
  if (tr === 'sinav') sinavKur(k); let d; if (bey) d = BOSODA; else if (tr === 'konak') d = { ...DUZEN[0], kapi: [0] }; else { R.sonD = k === 1 || olay ? 0 : sec(DUZEN.map((x, i) => i).filter(i => i !== R.sonD)); d = DUZEN[R.sonD]; }
  const nt = son ? '' : bolumTur(k + 1); R.sonraki = nt === 'bey' ? [{ t: 'bey', bey: diyar(k + 1).bey }] : nt === 'konak' ? [{ t: 'konak' }] : null; const tek = !!R.sonraki;
  yanki(dy.tema); cal('kapi_kap', { v: .7 }); if (b === 1) cal('diyar', { v: .8, gec: .35 });
  S.odaKur({ ...d, tema: dy.tema, kapilar: son ? [] : tek ? [0] : bey ? [-3.4, 3.4] : d.kapi, sus: bey ? 6 : 5, aralik: son ? 4.3 : 0, ek: son ? g => { const t = esya('taht'); t.position.set(0, 0, -d.b - 2.3); g.add(t); } : null });
  const o = G.o; o.x = 0; o.z = d.b - 1.6; o.vx = o.vz = 0; o.yn = PI; o.f.kok.rotation.y = PI; o.hal = 'serbest'; o.donY = o.donE = 0; o.zin = 0; o.yavasT = 0; o.f.birak(); { const g = o.f.tut.sil || o.f.tut.silL; if (g) g.g.visible = true; } o.dok = 1; kapiBasi(); o.atHak = atHakki(); S.kam.hx = 0; S.kam.hz = 0; S.kameraAdim(.016, true); R.bekD = bey ? 1.2 : tr === 'azman' ? 1.2 : .9;
  R.baslik = b === 1 ? { a: `${diyarNo(k) + 1}. Diyar`, b: dy.ad, c: dy.soz, t: 0, s: G.ders ? 2.6 : 4.2 } : { a: `${dy.ad}, ${b}. bölüm`, b: bey ? BEYAD(k) : { azman: 'Azman', sinav: R.sinav?.ad, konak: 'Konak', olay: 'Karşılaşma' }[tr] || (G.zorlu ? 'Zorlu kapı' : `${b}. Kapı`), c: odulSoz(odul, tr), t: 0, s: 2.8 }; if (b === 1 && !G.ders) R.bekD = 2.4; if (R.hizli) { R.hizli = 0; R.bekD = .9; R.baslik.s = 1.8; } muzik(parca(k, tr)).then(() => { if (G.kapi === k && R.yer === 'inis') hazirla(son ? 'son' : parca(k + 1, nt)); }); if (tr === 'konak') konakKur(); if (olay) olayKur(); if (k === 41 && !kayit.gorulen.includes('taht')) { kayit.gorulen.push('taht'); yaz(kayit); R.bek = { t: .6, f: () => U.resimAc(TAHT) }; } G.olay('kapi', k); if (b === 1 && diyarNo(k)) { const z = ZINCIR[o.silah][diyarNo(k)]; U.bildir('Yeni hareket: ' + z.ad, ETKI[z.etki][1]); }
  if (k > 1 && R.asama === 'savas' && !bey && !kayit.gorulen.includes('ust')) { kayit.gorulen.push('ust'); U.bildir('Vuruşlarını karıştır', 'Hafif, ağır, özel, kaçınıp vurma. Çeşit arttıkça akçe kazanırsın, çağrın çabuk dolar.'); }
  if (G.ofke && k === 1 && !kayit.gorulen.includes('ofke' + G.ofke)) { kayit.gorulen.push('ofke' + G.ofke); U.bildir(`Erlik'in Öfkesi ${G.ofke}`, 'Onu yendiğini unutmadı. 10. bölümden sonra düşmanlar daha çabuk ve sert. Kut da daha çok.'); }
  if (G.zorlu && !kayit.gorulen.includes('zorlu')) { kayit.gorulen.push('zorlu'); U.bildir('Zorlu kapı', 'Düşmanlar daha dayanıklı ve sert. Sonunda kadim armağan var.'); }
}
// ---- Konak: ateş, Çerçi ----
const kes = (a, b) => Math.round(a * tune.fiyat * (1 + tune.fiyat_diyar * diyarNo(G.kapi)) / 5) * 5 || b;
function konakKur() {
  const s = 1.15; ortaKoy('ates', 0, -.6, s); S.alevKoy(S.oda.grup, 0, -.6, .15, 1.15); S.oda.sutun.push({ x: 0, z: -.6, r: .8 }); S.oda.isik = { x: 0, y: 1.8, z: -.6, r: '#ffb060', g: 40, u: 14 }; let isindi = 0, soz = 0;
  R.etk.push({ x: 0, z: -.6, r: 2.5, tur: 'ates', ad: () => isindi ? null : 'Ateşin başına otur', alt: `Canının %${Math.round(100 * (tune.konak_can + .1 * dal('ates')))}'i yenilenir`, fn: () => { isindi = 1; cal('sal', { v: .8 }); S.sac(0, 1, -.6, 30, { r: '#ffb060', h: 3, yk: 7, o: 1 }); iyiles(Math.round(G.o.maxC * (tune.konak_can + .1 * dal('ates')))); G.o.en = tune.enerji; U.bildir('Isındın', 'Gücün de doldu.'); } });
  const f = new Figur('cerci', { s: 1.05, dur: { kolUL: [-.3, 0, .2], kolUR: [-.3, 0, -.2], kolAL: [-.7, 0, 0], kolAR: [-.7, 0, 0] }, kenar: .5 }); f.kok.position.set(-4.4, 0, -2.6); f.kok.rotation.y = .6; S.sahne.add(f.kok); R.halk.push(f); S.oda.sutun.push({ x: -4.4, z: -2.6, r: .8 });
  R.raf = rafKur(); R.etk.push({ x: -4.4, z: -2.6, r: 2.7, tur: 'kisi', kim: 'cerci', f, yn0: .6, ad: () => 'Çerçi ile konuş', alt: 'Akçeyle alışveriş', fn: () => { const dk = () => U.dukkanAc(R.raf, almaIs); if (soz) return dk(); soz = 1; let l; const go = id => { if (kayit.gorulen.includes(id)) return 0; kayit.gorulen.push(id); yaz(kayit); return 1; }; const n = diyarNo(G.kapi); if (go('cerci_ilk')) l = CERCI.ilk; else { const i = CERCI.diyar[n].findIndex((_, i) => !kayit.gorulen.includes(`ce_${n}_${i}`)); if (i >= 0) { go(`ce_${n}_${i}`); l = CERCI.diyar[n][i]; } else l = [['cerci', sec(CERCI.hep)]]; } U.konusAc(l, dk); } }); kapilariAc();
}
function rafKur() {
  const T_ = Object.keys(TANRI), g1 = sec(T_), g2 = sec(T_.filter(x => x !== g1)), l = karistir([{ id: 'tanri', g: g1, ad: TANRI[g1].ad + ' armağanı', soz: 'Kartlardan birini seçersin.', ikon: TANRI[g1].ikon, renk: TANRI[g1].renk, f: kes(50) }, { id: 'tanri', g: g2, kadim: 1, ad: 'Kadim armağan: ' + TANRI[g2].ad, soz: 'Bütün kartlar kadim gelir.', ikon: TANRI[g2].ikon, renk: '#ffc34d', f: kes(95) }, { id: 'oz', ad: 'Can özü', soz: 'En yüksek canın 20 artar.', ikon: 'oz', renk: '#ff8f8f', f: kes(55) }, { id: 'cark', ad: 'Aşık kemiği', soz: 'Kartları iki kez daha yeniden çekersin.', ikon: 'kismet', renk: '#ffc34d', f: kes(25) }, { id: 'bileyi', ad: 'Bileyi taşı', soz: 'Silahın keskinleşir: üç AL gücü.', ikon: 'bileyi', renk: '#e0a860', f: kes(45) }, ...(damgalar().length ? [{ id: 'damga', ad: 'Silah damgası', soz: 'Silahını değiştirir.', ikon: 'damga', renk: '#e0a860', f: kes(75) }] : [])]).slice(0, 4); if (!G.muska && !G.yenidenHak && rng() < tune.muska_sans) l[3] = { id: 'muska', ad: 'Çerçi\'nin muskası', soz: 'Çok nadir bulunur. Bu inişte bir kez ölümden dönersin.', ikon: 'muska', renk: '#a6f0c4', f: kes(tune.muska_fiyat) };
  return [{ id: 'as', ad: 'Sıcak aş', soz: 'Canının %40\'ı yenilenir.', ikon: 'as_', renk: '#9ff0a8', f: kes(25) }, ...l].map(x => ({ ...x, var: 1 }));
}
/** Satın alınan malın işi; armağan ve damga kart açar */
function almaIs(m, sonra) {
  const o = G.o; if (m.id === 'as') iyiles(Math.round(o.maxC * .4)); else if (m.id === 'oz') { G.oz += 20; o.maxC = maxCan(); iyiles(20); } else if (m.id === 'cark') G.cark += 2; else if (m.id === 'bileyi') { G.al += 3; o.f.u.uIsi.value = 1.6 + min(3, G.al * .35); } else if (m.id === 'muska') { G.muska = 1; G.yenidenHak++; } else return odulVer(m.id === 'damga' ? { t: 'damga' } : { t: 'tanri', g: m.g, kadim: m.kadim }, sonra); sonra();
}
// ---- Karşılaşma ----
function olayKur() {
  G.olayD++; const l = OLAY.filter(x => !G.olayV.includes(x.id)), q = R.olayQ = sec(l.length ? l : OLAY); G.olayV.push(q.id); ortaKoy(q.esya, 0, -1, { hazine: 1.1, geyik: 1, davul: 1.1, kaide: 1.4, buzdik: 1.3 }[q.esya] || 1.15); if (q.esya === 'ates') S.alevKoy(S.oda.grup, 0, -1, .1, .7); S.oda.grup.add((() => { const p = S.parilti('#d9c8ff', 3.2, .05); p.position.x = 0; p.position.z = -1; return p; })()); S.oda.sutun.push({ x: 0, z: -1, r: .9 });
}
function olayBasla() {
  const is = [], son = []; let sav = null; const A = { armagan: k => is.push(s => odulVer({ t: 'tanri', g: sec(Object.keys(TANRI)), kadim: k }, s)), damga: () => is.push(s => odulVer({ t: 'damga' }, s)), damgaVar: () => damgalar().length > 0, savas: t => { sav = t || 1; }, sonra: f => { son.push(f); } };
  const yurut = (l, bit) => { const f = l.shift(); f ? f(() => yurut(l, bit)) : bit(); }, bitti = () => { if (!sav) return kapilariAc(); R.asama = 'savas'; R.dalga = 0; R.bekD = .7; const b = tune.dalga + diyarNo(G.kapi) * tune.dalga_diyar; R.dalgalar = sav === 'golge' ? [['golge']] : sav === 'cor' ? [['cor', 'cor', 'cor'], ['cor', 'cor']] : [doldur(G.kapi, b + 1, TUR)]; R.olayS = () => { son.forEach(f => f()); yurut(is, kapilariAc); }; };
  U.olayAc(R.olayQ, A, () => { const l = is.splice(0); yurut(l, bitti); });
}
// ---- Sınav ----
function sinavKur(k) {
  const d = diyarNo(k); if (rng() < .5) { R.dalgalar = []; R.sinav = { ad: 'Dayan', soz: `${Math.round(tune.sinav_sure + d * 2)} saniye ayakta kal. Düşmanlar bitmez.`, t: tune.sinav_sure + d * 2, n: 3 + (d > 0) + (d > 2), ara: .8 }; } else { const kc = d === 1 || d === 2 ? ['cor', 'barak'] : ['cor']; R.dalgalar = Array.from({ length: 4 }, () => Array.from({ length: 5 + (d > 1) }, () => sec(kc))); R.sinav = { ad: 'Sürü', soz: 'Küçükler, ama çoklar.', canK: .7 }; }
}
function sinavAdim(dt) {
  const q = R.sinav; if (q.t === undefined || R.bekD > 0) return; q.t -= dt; const l = canliD(); if (q.t <= 0) { q.t = undefined; q.bitti = 1; cal('sersem', { v: .9 }); S.halka(G.o.x, G.o.z, 14, '#ffc34d', .8, .7); for (const d of l) { d.cagri = 1; d.sonOlum = null; oldur(d, 'sinav', {}); } return; }
  if (l.length < q.n && (q.b = (q.b || 0) - dt) <= 0) { q.b = q.ara; const t = sec(doldur(G.kapi, 3.2, TUR).concat('cor')); dogur(t, { canK: .75 }); }
}
function dalgaDogur() {
  const l = R.dalgalar[R.dalga++]; if (!l) return; l.forEach(t0 => {
    const azman = t0[0] === '*', t = azman ? t0.slice(1) : t0, boss = TUR[t].boss, d = dogur(t, boss ? { yer: [0, -4.4] } : azman ? { azman: 1, yer: [0, -2.4] } : { canK: R.sinav?.canK }); if (boss || azman) { G.boss = d; cal(boss ? 'k_' + t : 'kukre', { v: 1 }); S.sars(.6); d.bekle = 1.2; } else if (G.ders) d.bekle = 2.4;
    if (boss || azman && t === 'golge') R.bek = { t: 1.05, f: () => beySoz(t) }; else if (azman) U.bildir(d.ad, { hizli: 'Adımları çabuk. Kovalama, bekle.', dalgali: 'Her vuruşu yeri sarsar. Dalganın içinden kaçınarak geç.', cagiran: 'Çorlar onu yalnız bırakmaz.', zirhli: 'Derisi kalın. Sersemletince yumuşar.' }[d.huy]); else if (!kayit.gorulen.includes('t_' + t)) { kayit.gorulen.push('t_' + t); U.bildir(TUR[t].ad, TUR[t].soz); }
  });
}
/** Bey konuşmaları: ilk karşılaşma uzun, sonrakiler sırayla kısa */
function beySoz(t) { const q = BEY[t], b = kayit.bey[t] ||= { gor: 0, yen: 0 }; if (!q) return; R.baslik = null; const s = b.gor ? q.yine[(b.gor - 1) % q.yine.length] : q.ilk; b.gor++; yaz(kayit); U.konusAc(s); }
/** Bey diz çöktü: konuşur, ilk seferinde resimle anlatır; sonra oyuncu seçer */
export function beyDiz(d) {
  const q = BEY[d.tur], b = kayit.bey[d.tur] ||= { gor: 1, yen: 0 }, bit = () => { d.sus = 0; U.bildir(d.ad + ' diz çöktü', 'Yanına git ve kararını ver.', 1); }; d.sus = 1; R.bek = { t: 1, f: () => { if (q.diz) U.konusAc(q.diz, bit); else if (!b.yen && q.sonra) U.konusAc(q.sonra, () => U.resimAc(q.resim, bit)); else U.konusAc([q.son], bit); } };
}
/** Armağanı ver, ilk kez olanı bir cümleyle anlat */
function al(c) { const e = takim(c.tanri); armaganAl(c); const s = takim(c.tanri); if (cagriMi(c.id)) U.bildir('Çağrın hazır: ' + c.ad, sonGirdi === 'dokunma' ? 'Sağda beliren düğmeye dokun. Vurdukça yeniden dolar.' : 'F tuşuyla sal. Vurdukça yeniden dolar.'); else if (c.tur !== 'birlesik' && s > e && (s === 2 || s === 4)) { U.bildir(`${TANRI[c.tanri].ad} takımı: ${s} armağan`, TAKIM[c.tanri][s / 2 - 1]); cal('sal', { v: .7 }); } }
/** İlk diyarın 3. bölümünde ikinci bir armağan; beylerden sonra silah damgası; sınavdan sonra akçe */
function ekOdul(sonra) {
  if (R.tur === 'sinav') { const n = Math.round(tune.oda_akce * .7); G.akce += n; U.bildir('Sınavı geçtin', `+${n} akçe`); return sonra(); } if (R.tur === 'bey' && damgalar().length) return odulVer({ t: 'damga' }, sonra); if (G.kapi !== 3) return sonra();
  const l = Object.keys(TANRI).filter(t => takim(t)), g = sec(l.length ? l : Object.keys(TANRI)), ver = () => kartlar(g); U.kartAc({ baslik: TANRI[g].ad, tanri: g, soz: 'Yolun uzun. Bir armağan daha al.', kart: ver(), yenile: ver }, c => { al(c); sonra(); });
}
export function odulVer(o, sonra) {
  if (o.t === 'can') { const n = Math.round(max(tune.oda_can, G.o.maxC * tune.oda_can / 100)); iyiles(n); cal('sal', { v: .8 }); U.bildir('Can yenilendi', `+${n} can`); return sonra(); } if (o.t === 'kut') { const n = Math.round(tune.oda_kut + G.kapi); kutKazan(n); cal('kut', { v: .8 }); U.bildir('Kut buldun', `Ulukayın için +${n}`); return sonra(); }
  if (o.t === 'oz') { G.oz += tune.oda_oz; G.o.maxC = maxCan(); iyiles(tune.oda_oz); cal('sal', { v: .8 }); U.bildir('Can özü', `En yüksek canın ${tune.oda_oz} arttı.`); return sonra(); } if (o.t === 'akce') { const n = Math.round(tune.oda_akce * (1 + .15 * diyarNo(G.kapi))); G.akce += n; cal('para', { v: .8 }); U.bildir('Akçe buldun', `+${n} akçe. Çerçi dokuzuncu bölümde bekler.`); return sonra(); }
  if (o.t === 'damga') { const l = damgalar(); if (!l.length) return odulVer({ t: 'kut' }, sonra); return U.kartAc({ baslik: 'Silah damgası', soz: `${SILAH[G.o.silah].ad} yeni bir iz taşıyacak.`, kart: karistir(l).slice(0, tune.kart) }, c => { G.damga.push(c.id); sonra(); }); }
  U.kartAc({ baslik: TANRI[o.g].ad, tanri: o.g, soz: sec(TANRI[o.g].soz), kart: kartlar(o.g, o.kadim), yenile: () => kartlar(o.g, o.kadim) }, c => { al(c); sonra(); });
}
function odulKoy() { const o = R.odul, b = odulBilgi(o), g = new T.Group(); let x = 0, z = -1.5; for (let i = 0; i < 12 && S.oda.sutun.some(s => hypot(s.x - x, s.z - z) < s.r + 1); i++) { x = (rng() - .5) * 6; z = (rng() - .5) * 5; } g.position.set(x, 0, z); g.add(esya('kaide'), S.parilti(b.renk, 1.9)); const t = new T.CanvasTexture(U.simge(b.ikon, b.renk, 128, 1)); t.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.PlaneGeometry(1.5, 1.5), new T.MeshBasicMaterial({ map: t, transparent: true, fog: false })); m.position.y = 1.7; m.rotation.x = -.6; m.renderOrder = 8; g.add(m); g.simge = m; S.sahne.add(g); R.odulG = g; R.odulY = { x, z, renk: b.renk }; cal('armagan', { v: .8 }); S.sac(x, 1, z, 30, { r: b.renk, h: 4, yk: 7, o: .9 }); S.parla(x, 2, z, b.renk, 90); }
export function kapilariAc() {
  R.asama = 'kapi'; if (!R.sonraki) { const nt = bolumTur(G.kapi + 1), ek = nt === 'azman' ? { azman: 1, kadim: 1 } : nt === 'sinav' ? { sinav: 1 } : {}, T_ = Object.keys(TANRI), ck = d => nt === 'azman' ? { t: 'tanri', g: sec(T_.filter(g => g !== d?.g)), ...ek } : { ...odulSec([d]), ...ek }; const a = ck(), b = ck(a); delete a.w; delete b.w; R.sonraki = [a, b]; if ((nt === 'savas') && bolumNo(G.kapi + 1) > 1 && R.tur !== 'olay' && G.olayD < 2 && rng() < tune.olay_sans) R.sonraki[rng() < .5 ? 0 : 1] = { t: 'olay' }; else if ((nt === 'savas' || nt === 'yanki') && G.kapi + 1 >= tune.zorlu_ilk && rng() < tune.zorlu_sans) { const i = rng() < .5 ? 0 : 1, d = R.sonraki[1 - i]; R.sonraki[i] = { t: 'tanri', g: sec(T_.filter(g => g !== d.g)), kadim: 1, zorlu: 1 }; } }
  S.oda.kapi.forEach((k, i) => { const o = R.sonraki[i], b = odulBilgi(o); k.h = 1; k.odul = o; S.kapiSimge(k, U.simge(b.ikon, b.renk, 160, 1), o.zorlu ? '#ff3a26' : b.renk); }); cal('kapi_ac', { v: .8 }); S.sars(.25); if (R.tur === 'yanki') aniKoy();
}
/** Yedinci bölüm: Ayça'nın ödediği, henüz bulunmamış bir anı */
function aniKoy() { const i = ANI.findIndex((a, i) => a[0] === diyarNo(G.kapi) && !kayit.ani.includes(i)); if (i < 0) return; const g = new T.Group(); let x = 0, z = 1.6; for (let j = 0; j < 14 && (S.oda.sutun.some(s => hypot(s.x - x, s.z - z) < s.r + 1) || hypot(G.o.x - x, G.o.z - z) < 2); j++) { x = (rng() - .5) * 7; z = (rng() - .5) * 6; } g.position.set(x, 0, z); g.add(S.parilti('#ffe2a0', 2.6, .05)); const t = new T.CanvasTexture(U.simge('ani', '#ffe2a0', 128, 1)); t.colorSpace = T.SRGBColorSpace; t.userData.atik = 1; const m = new T.Mesh(new T.PlaneGeometry(1.3, 1.3), new T.MeshBasicMaterial({ map: t, transparent: true, fog: false })); m.userData.atik = 1; m.position.y = 1.3; m.rotation.x = -.6; m.renderOrder = 8; g.add(m); S.oda.grup.add(g); R.aniG = { g, m, x, z, i }; cal('armagan', { v: .5, hiz: 1.4 }); if (!kayit.gorulen.includes('ani_ilk')) { kayit.gorulen.push('ani_ilk'); U.bildir('Bir fener yanıyor', 'Birinin unuttuğu bir şey bu. Yanına git.'); } }
function aniAl() { const a = R.aniG; R.aniG = null; a.g.visible = false; kayit.ani.push(a.i); yaz(kayit); S.sac(a.x, 1.3, a.z, 26, { r: '#ffe2a0', h: 3, yk: 6 }); cal('sal', { v: .6, hiz: 1.2 }); U.konusAc(ANI[a.i][2], () => { kutKazan(12); U.bildir(`Anı: ${ANI[a.i][1]}`, `Kök evinde yeniden dinleyebilirsin. ${kayit.ani.length}/${ANI.length}`); }, { ani: ANI[a.i][1] }); }
function odaBitti() { G.boss = null; const s = 8 * arm('sut') + (takimVar('umay', 4) ? G.o.maxC * .05 : 0); if (s) iyiles(s); G.o.dok = .5; if (R.olayS) { const f = R.olayS; R.olayS = null; R.asama = 'olay2'; R.bek = { t: .8, f }; return; } if (R.tur === 'bey') { iyiles(Math.round(G.o.maxC * tune.bey_can)); R.odul = { t: 'tanri', g: sec(Object.keys(TANRI)), kadim: 1 }; } R.asama = 'odul'; R.t = 0; R.bekO = .7; }
/** Yakındaki eşya ya da kişi: düğmesi görünür, basınca işi yapılır */
function etkAdim(dt, o) {
  for (const f of R.halk) f.adimla(dt); let e = null, eu = 9; for (const q of R.etk) { const u = hypot(q.x - o.x, q.z - o.z); if (q.f) { const h = u < 5 ? Math.atan2(o.x - q.x, o.z - q.z) : q.yn0; if (q.kim !== 'kam') q.f.kok.rotation.y += sik(Math.atan2(sin(h - q.f.kok.rotation.y), cos(h - q.f.kok.rotation.y)), -2 * dt, 2 * dt); } if (q.tur === 'silah') q.s.rotation.y += dt * .7; if (u < q.r && u < eu && q.ad()) { eu = u; e = q; } } R.yakin = R.bek || R.is ? null : e; if (e && G.kontrol && !R.bek && (bas('al') || bas('onay') && !bas('kacin'))) { e.fn(); return 1; } return 0;
}
export function inisAdim(dt) {
  muzikHal(R.yer === 'ev' || R.tur === 'konak' || R.asama === 'savas' ? 1 : 0);
  perdeAdim(dt); if (R.baslik && R.yer === 'inis' && R.baslik.t > .6 && G.d.some(d => !d.oldu && d.hal !== 'dog')) R.baslik.s = min(R.baslik.s || 2.6, R.baslik.t + .4); /* dövüş başlayınca ad ortada kalmaz */ if (R.baslik && (R.baslik.t += dt) > (R.baslik.s || 2.6)) R.baslik = null; if (R.bek && (R.bek.t -= dt) <= 0) { const f = R.bek.f; R.bek = null; f(); } R.t += dt; const o = G.o; if (R.yer === 'inis') gucAdim(dt);
  if (R.yer === 'ev') {
    if (etkAdim(dt, o)) return;
    const k = S.oda.kapi[0]; if (k && !R.is && abs(o.x - k.x) < 1.4 && o.z < -S.oda.b + 1.2) { gecis(inisBasla, 0); }
  } else {
    if (o.hal !== 'ol' && R.asama !== 'son') R.sure += dt; if (R.etk.length && etkAdim(dt, o)) return; if (R.aniG) { const a = R.aniG; a.m.position.y = 1.3 + sin(R.t * 2) * .1; if (random() < .3) S.zerre(a.x + ara(-.5, .5), ara(.2, 1.4), a.z + ara(-.5, .5), { r: '#ffe2a0', vy: 1, g: -.4, b: .09, o: .9, s: 1 }); if (hypot(o.x - a.x, o.z - a.z) < 1.3 && !R.is) { aniAl(); return; } }
    if (R.asama === 'olay') { if (o.z < 2.1 && !R.is && R.t > .5) { R.asama = 'olay1'; olayBasla(); return; } }
    else if (R.asama === 'savas') { if (R.sinav && !R.sinav.soyledi && R.bekD < .5) { R.sinav.soyledi = 1; U.bildir('Sınav: ' + R.sinav.ad, R.sinav.soz); } if (R.sinav) sinavAdim(dt); if (G.ders && !U.ogr && !R.dalga && R.t < tune.ders_bekle) ; else if (R.bekD > 0 && (R.bekD -= dt) <= 0) dalgaDogur(); else if (R.bekD <= 0) { const n = canliD().length; if (R.dalga < R.dalgalar.length && n <= (G.kapi >= 4 && R.dalgalar[0].length > 2 ? R.sinav ? 2 : 1 : 0)) { R.bekD = .55; } else if (R.dalga >= R.dalgalar.length && n === 0 && !(R.sinav?.t > 0) && o.hal !== 'ol' && o.hal !== 'bitir') { G.boss = null; if (G.kapi >= SON_KAPI) { if (R.asama !== 'son') { R.asama = 'son'; R.t = 0; } } else odaBitti(); } } }
    else if (R.asama === 'odul') { if (R.bekO > 0) { if ((R.bekO -= dt) <= 0) odulKoy(); } else if (R.odulG) { R.odulG.simge.position.y = 1.7 + sin(R.t * 2.4) * .12; if (random() < .4) S.zerre(R.odulY.x + ara(-.6, .6), ara(.4, 1.6), R.odulY.z + ara(-.6, .6), { r: R.odulY.renk, vy: 1.4, g: -.4, b: .1, o: .8, s: 1 }); if (hypot(o.x - R.odulY.x, o.z - R.odulY.z) < 1.35 && o.hal !== 'saldir') { R.asama = 'sec'; const q = R.odul; S.sac(R.odulY.x, 1.4, R.odulY.z, 24, { r: R.odulY.renk, h: 5 }); odulSil(); odulVer(q, () => ekOdul(kapilariAc)); } } }
    else if (R.asama === 'kapi' && !R.is) for (const k of S.oda.kapi) if (k.h && abs(o.x - k.x) < 1.45 && o.z < -S.oda.b + 1.35) { const q = k.odul, n = G.kapi + 1; gecis(() => kapiyaGir(n, q), diyarNo(n)); R.kapiAd = odulBilgi(q); break; }
  }
  ustAdim(dt, G.d.some(d => !d.oldu && d.hal !== 'dog')); oyuncuAdim(dt); dusmanAdim(dt); mermiAdim(dt); alanAdim(dt);
  S.gorunur([o, ...G.d.filter(d => !d.oldu && !d.gizli)]);
  // Kamera: oyuncu ile en yakın düşmanların arası, oda dışına taşmadan
  let hx = o.x, hz = o.z; if (G.odak) { hx = G.odak.x; hz = G.odak.z; } else { let w = 1; for (const d of G.d) if (!d.oldu) { const u = hypot(d.x - o.x, d.z - o.z), k = d.boss ? .8 : .22 * max(0, 1 - u / 13); hx += d.x * k; hz += d.z * k; w += k; } hx /= w; hz /= w; const mx = S.ekran.dik ? 3.6 : 5.5, mz = 4.2; hx = sik(hx, o.x - mx, o.x + mx); hz = sik(hz, o.z - mz, o.z + mz); }
  const gx = max(0, S.oda.a + .6 - Math.tan(S.kamera.fov * PI / 360) * S.kamera.aspect * S.ekran.uz), gz = max(1.2, S.oda.b - (S.ekran.dik ? 6.5 : 4.6)); if (!G.odak) { hx = sik(hx, -gx, gx); hz = sik(hz, -gz - .6, gz); } S.kam.hx = hx; S.kam.hz = hz - (G.boss && !G.odak ? S.ekran.h < 520 ? tune.bey_kamera : 1.2 : 0); if (R.yer === 'ev') { S.kam.hyakin = 1.04; S.kam.hz -= 1.3; } else if (!G.bitis) S.kam.hyakin = G.boss && !G.boss.azman ? (S.ekran.dik ? .84 : S.ekran.h < 520 ? .7 : .82) : 1; S.kam.y = G.boss ? .6 : 0;
  // Kahraman köşede bile düğmelerin ve göstergelerin dışında kalan orta bölümde: oda sınırı bundan sonra gelir
  if (!G.odak && !G.bitis) S.kamTut(o.x, o.z);
}
