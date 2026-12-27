// PROTOTYPE - NOT FOR PRODUCTION
// Dövüş: oyuncu, hasar, sersemletme, bitirici, mermiler
import { pelTak } from './pelerin.js';
import { T, PI, sin, cos, min, max, abs, hypot, atan2, sqrt, floor, random, sik, kar, yak, aciF, aciYak, ara, tune, kayit, rng, bas, tut, yon, sonGirdi } from './cekirdek.js';
import { fare } from './cekirdek.js';
import { Figur, geo, esya, malzeme, hareket } from './figur.js';
import { SILAH, KOSU, HAREKET } from './silahlar.js';
import * as S from './sahne.js';
import { cal } from './ses.js';
import * as P from './guc.js';
import { takimVar } from './armagan.js';
import { hafifSec, agirSec } from './hareketler.js';
/** Bir inişin ve odanın bütün durumu */
export const G = { t: 0, o: null, d: [], m: [], alan: [], zaman: 1, durma: 0, yavas: 0, bitis: null, kontrol: true, kapi: 0, armagan: {}, damga: [], al: 0, sal: 0, kutBu: 0, akce: 0, oz: 0, olay: () => { }, yazi: [], ogret: null, istat: {} };
export const arm = id => { const a = G.armagan[id]; return a ? a.k * (1 + .5 * (a.sev - 1)) : 0; }, damga = id => G.damga.includes(id), dal = id => kayit.dal[id] || 0;
export const canliD = () => G.d.filter(d => !d.oldu); const V3 = new T.Vector3, V4 = new T.Vector3, V5 = new T.Vector3, IZ = { kilic: [.25, 1.25], balta: [.5, 1.2], kargi: [.9, 1.65] };
/** Aynı kişiye art arda gelen sayılar üst üste binmez, tek sayıda toplanır. d: sayının sahibi, on: önündeki işaret */
export function yazSayi(d, y, n, r, b, on = '') {
  const q = d.sayi; if (q && q.t < .6 && G.t - q.ilk < tune.sayi_topla && G.yazi.includes(q)) { q.n += n; q.s = on + q.n; if (b >= q.b) { q.b = b; q.r = r; } q.t = min(q.t, .22); q.pop = .1; q.x = d.x; q.y = y; q.z = d.z; return; }
  if (q) q.t = max(q.t, .7); yaz3(d.x, y, d.z, on + n, r, b); d.sayi = Object.assign(G.yazi[G.yazi.length - 1], { n, ilk: G.t });
}
export function yaz3(x, y, z, s, r = '#f4ead6', b = 20) { if (G.yazi.length > 40) G.yazi.shift(); G.yazi.push({ x: x + ara(-.25, .25), y, z, s: String(s), r, b, t: 0 }); }
/** Zamanı oynatan üç şey: anlık durma, ağır çekim, bitirici */
export const dur = s => { G.durma = max(G.durma, s * tune.durma); }, yavaslat = s => { G.yavas = max(G.yavas, s); };
export const titret = ms => { if (kayit.titresim && sonGirdi !== 'klavye') try { navigator.vibrate?.(ms); } catch { } };

// ---- Alan testi: işaretle aynı biçim ----
export function icinde(s, x, z, yn, px, pz, pr = 0) {
  const dx = px - x, dz = pz - z, ile = dx * sin(yn) + dz * cos(yn), yan = dx * cos(yn) - dz * sin(yn);
  if (s.sekil === 'duz') return ile > -pr - .3 - (s.geri || 0) && ile < s.uz + pr && abs(yan) < s.en / 2 + pr; if (s.sekil === 'cember') { const o = s.on || 0; return hypot(ile - o, yan) < s.r + pr; }
  const u = hypot(dx, dz); if (u > s.r + pr) return false; if (s.ic && u < s.ic - pr) return false; if (u < .6 + pr) return true; return abs(atan2(yan, ile)) < s.aci / 2 + Math.asin(min(1, pr / u));
}

// ---- Oyuncu ----
export function oyuncuKur(silah) {
  const s = SILAH[silah], f = new Figur('aybars', { dur: s.dur, kosu: { ...s.dur, ...KOSU[silah] }, yuru: { tam: 6, adim: 1.75, kol: silah === 'kilic' ? .5 : .15, sag: .4, bacak: 1.0, zipla: .09, egil: .1 }, kenar: .9 });
  f.silahTak(silah, s.el, .34); S.sahne.add(f.kok); pelTak(f); const maxC = maxCan();
  const o = { f, silah, s, x: 0, z: 0, vx: 0, vz: 0, yn: PI, can: maxC, maxC, en: 40, hal: 'serbest', t: 0, dok: 0, atB: 0, atHak: 1, zin: 0, zinT: 0, tam: {}, r: .45, kal: 0, y: 0, donY: 0, cg: 0 }; f.kok.rotation.y = o.yn; return o;
}
export const maxCan = () => Math.round(tune.can + dal('kok') * 12 + 20 * arm('kanat') + (takimVar('umay', 2) ? 15 : 0) + (G.oz || 0));
export function silahDegis(ad) { const o = G.o, s = SILAH[ad]; o.f.silahTak(null, 'R'); o.f.silahTak(null, 'L'); o.silah = ad; o.s = s; o.zin = 0; o.f.silahTak(ad, s.el, .34); const p = new Figur('aybars', { dur: s.dur, kosu: { ...s.dur, ...KOSU[ad] } }); o.f.dur = p.dur; o.f.kosu = p.kosu; p.birakBellek(); }
export const atHakki = () => 1 + (arm('cifte') ? 1 : 0); const atBekle = () => tune.atilma_bekle * (1 - .12 * dal('yaprak')) * (1 - min(.5, .15 * arm('ayak')));
const hizi = () => tune.hiz * (1 + .08 * arm('ayak')) * P.hizEk() * (G.o.yavasT > 0 ? .62 : 1), vurHiz = () => G.o.s.hiz * (1 + .1 * arm('keskin')) * P.vurHizEk();
/** AL gücü: her alış biraz daha az ekler, tavana yaklaşır */
export const alGuc = (n = G.al) => tune.al_tavan * (1 - Math.exp(-n * tune.al_guc / tune.al_tavan));
function guc(v) { const o = G.o; return tune[o.silah + '_guc'] * (1 + alGuc()) * (1 + .06 * dal('govde')) * (1 + .12 * arm('ofke')) * (arm('direnc') && o.can < o.maxC * .4 ? 1 + .3 * arm('direnc') : 1) * P.gucEk(); }
export const enerji = n => { const o = G.o; const e0 = o.en; o.en = min(tune.enerji, o.en + n * (1 + .4 * arm('sicak'))); if (e0 < tune.enerji_ozel && o.en >= tune.enerji_ozel) cal('hazir', { v: .5 }); };
/** Yumuşak nişan: çubuğun yönüne yakın düşmanı seç */
function hedef(yn, menzil, aci) { let e = null, ep = 1e9; for (const d of G.d) { if (d.oldu || d.gizli) continue; const u = hypot(d.x - G.o.x, d.z - G.o.z) - d.r, a = abs(aciF(yn, atan2(d.x - G.o.x, d.z - G.o.z))); if (u > menzil || a > aci) continue; const p = u + a * 2.2; if (p < ep) { ep = p; e = d; } } return e; }
function nisan() { const o = G.o; if (fare.nisan && sonGirdi === 'klavye') { const [fx, fz] = S.yerde(fare.x, fare.y), a = atan2(fx - o.x, fz - o.z), h = hedef(a, o.s.menzil ? 14 : tune.hedef_mesafe, tune.hedef_aci * PI / 360 * .7); o.hedef = h; o.yn = h ? atan2(h.x - o.x, h.z - o.z) : a; return h; } const q = yon(), yn = q.h > .2 ? atan2(q.x, q.y) : o.yn, uz = o.s.menzil ? 14 : tune.hedef_mesafe, h = hedef(yn, uz, tune.hedef_aci * PI / 360 * (q.h > .2 ? 1 : 1.6)) || (q.h > .2 ? null : hedef(yn, o.s.menzil ? 14 : 3.4, PI)); o.hedef = h; o.yn = h ? atan2(h.x - o.x, h.z - o.z) : yn; return h; }
function saldir(v, tur, carp = 1) {
  const o = G.o; const h = nisan(); o.hal = 'saldir'; o.v = v; o.tur = tur; o.t = 0; if (o.golge) { carp *= 1 + .6 * arm('golge'); o.golge = 0; } o.carp = carp; o.sonV = tur === 'hafif' && o.zin === 0; if (tur === 'ozel') P.ozelBasladi(); o.vuruldu = new Set; o.n = 0; o.attiMi = false; o.f.oyna(v.har, vurHiz()); o.zinT = 0; o.ileri = v.ileri; if (h && v.ileri > 0 && !v.atilis) { const u = hypot(h.x - o.x, h.z - o.z) - h.r - o.r - .55; o.ileri = sik(u, 0, v.ileri * 1.7); } o.donBas = o.f.kok.rotation.y;
  cal(tur === 'ozel' ? 'ozel' : o.s.menzil ? (tur === 'agir' ? 'ger' : 'yay') : v.agir || o.silah === 'balta' ? 'savur2' : 'savur', { v: v.agir ? .62 : .5, hiz: o.silah === 'balta' ? (v.agir ? .84 : .98) : o.silah === 'kargi' ? 1.1 : 1 }); if (tur === 'ozel' || v.agir && random() < .6) cal('efor', { v: .34 });
}
const kapsa = v => { const o = G.o; let s = v.sekil; if (!s) return null; s = { ...s }; if (o.silah === 'kargi' && damga('uzun')) { if (s.uz) s.uz *= 1.25; if (s.r) s.r *= 1.18; } if (o.silah === 'balta' && v.agir && damga('dag')) s.r *= 1.4; return s; };
function vurusAn(v, k) {
  const o = G.o; if ((v.mermi || v.atilis) && o.hedef && !o.hedef.oldu && !o.hedef.gizli) o.yn = atan2(o.hedef.x - o.x, o.hedef.z - o.z); const s = kapsa(v), son = o.tur === 'hafif' && o.zin === 0; let ha = v.hasar * guc() * o.carp; if (o.silah === 'kilic' && son && damga('dis')) ha *= 2; if (o.silah === 'kilic' && o.tur === 'ozel' && damga('goz')) ha *= 1.6; if (o.silah === 'kargi' && v.agir && damga('del')) ha *= 1.6; if (o.silah === 'yay' && v.agir && damga('gok')) ha *= 1.6;
  P.vurusOldu(v, o.tur, son && k === 1, ha, k === 1);
  if (v.iz && s) S.kesik(o.x, v.iz.egX ? 1.25 : .95, o.z, o.yn, { ...v.iz, r1: v.iz.r1 * (s.r ? s.r / v.sekil.r : 1), s: v.iz.s, r: G.al ? '#ffe3a0' : '#bff5ee' }); if (v.sap) { S.saplama(o.x - sin(o.yn) * (v.atilis ? 3 : 0), 1.25, o.z - cos(o.yn) * (v.atilis ? 3 : 0), o.yn, (s.uz || s.r) + (v.atilis ? 3 : .2), .9 * v.sap, G.al ? '#ffd98a' : '#9ff5ee'); }
  if (v.mermi) { let n = v.mermi.say || 1; if (o.silah === 'yay' && o.tur === 'hafif' && damga('catal')) n += 1; if (o.tur === 'ozel' && o.silah === 'kargi' && damga('ikiz')) n = 3; for (let i = 0; i < n; i++) mermiAt({ ...v.mermi, x: o.x + sin(o.yn) * .7, z: o.z + cos(o.yn) * .7, yn: o.yn + (i - (n - 1) / 2) * (v.mermi.yelpaze || .17), dost: 1, hasar: ha, sersem: v.sersem, itme: v.itme, tur: o.tur, dur: v.dur, iz: o.silah === 'yay' && o.tur === 'hafif' && damga('izci') ? 1 : 0, pat: o.silah === 'yay' && o.tur === 'agir' && damga('pu') ? 24 : 0 }); cal(o.silah === 'yay' ? 'ok' : 'savur2', { v: .6, hiz: o.tur === 'agir' ? .88 : 1 }); S.tekme(-sin(o.yn), -cos(o.yn), v.agir || o.tur === 'ozel' ? .3 : .08); }
  if (v.yagmur) { const h = o.hedef, q = v.yagmur, b = damga('yagmur'), x = h ? h.x : o.x + sin(o.yn) * 6, z = h ? h.z : o.z + cos(o.yn) * 6; G.alan.push({ tur: 'yagmur', x, z, r: q.r * (b ? 1.35 : 1), t: .25, bit: q.sure * (b ? 1.5 : 1), ara: q.ara, n: 0, hasar: ha, sersem: v.sersem, h }); G.alan[G.alan.length - 1].isr = S.isaret(x, z, 0, { sekil: 'cember', r: q.r * (b ? 1.35 : 1), sol: .5 }, q.sure * (b ? 1.5 : 1), '#5fe0d8'); }
  if (v.yer) { const on = s.on || 0, x = o.x + sin(o.yn) * on, z = o.z + cos(o.yn) * on; cal('yer', { v: .9 }); if (v.yarik) { const kol = damga('deprem') ? [-.42, 0, .42] : [0]; for (const a of kol) { yarik(o.x, o.z, o.yn + a, v.yarik); for (const d of G.d) if (!d.oldu && !o.vuruldu.has(d) && icinde(s, o.x, o.z, o.yn + a, d.x, d.z, d.r)) { o.vuruldu.add(d); hasarVer(d, ha, { x: sin(o.yn + a), z: cos(o.yn + a), itme: v.itme, sersem: v.sersem, dur: v.dur, tur: 'ozel', agir: 1 }); } } } else { S.halka(x, z, s.r * 1.15, '#ffcf8a', .35, .5); S.tozKalk(x, z, 12); S.sac(x, .2, z, 16, { r: '#ffb14a', h: 7, yk: 5 }); } S.parla(x, 1, z, '#ffb870', 50); }
  if (v.sars && (v.yer || v.agir)) S.sars(v.sars * .6);
  if (!s || v.yarik || v.mermi) return; let vur = 0; const yeni = v.cok ? new Set : o.vuruldu; for (const d of G.d) if (!d.oldu && !yeni.has(d) && icinde(s, o.x, o.z, o.yn, d.x, d.z, d.r)) { yeni.add(d); vur++; const u = hypot(d.x - o.x, d.z - o.z) || 1, x = kar((d.x - o.x) / u, sin(o.yn), .5), z = kar((d.z - o.z) / u, cos(o.yn), .5); hasarVer(d, ha, { x, z, itme: o.silah === 'kilic' && o.tur === 'ozel' && damga('goz') ? -4 : v.itme, sersem: v.sersem, dur: v.dur, sars: v.sars, tur: o.tur, agir: v.agir || son, son }); }
  for (const m of G.m) if (!m.dost && !m.bitti && m.kes !== false && icinde(s, o.x, o.z, o.yn, m.x, m.z, m.r)) { m.bitti = 1; S.sac(m.x, m.y, m.z, 8, { r: m.renk }); cal('sek', { v: .4 }); }
  if (vur) titret(v.agir || son ? 28 : 12);
}
function yarik(x, z, yn, uz) { for (let i = 1; i <= 9; i++) { const u = i / 9 * uz, a = x + sin(yn) * u, b = z + cos(yn) * u; S.sac(a, .15, b, 7, { r: i % 2 ? '#ffb14a' : '#ff6a2a', h: 2.6, yk: 8, o: .6 }); S.duman(a, .2, b, { b: 1, vy: 1.2 }); } S.saplama(x, .12, z, yn, uz, .9, '#ffb14a', .5); }
function kacin() {
  P.kacinBasladi();  const o = G.o, q = yon(); o.hal = 'atil'; o.t = 0; o.atHak--; o.atB = max(o.atB, 0); o.yn = q.h > .2 ? atan2(q.x, q.y) : o.yn; o.axx = sin(o.yn); o.axz = cos(o.yn); o.dok = max(o.dok, tune.atilma_sure + .06); o.f.oyna(HAREKET.atil, .22 / tune.atilma_sure); cal('kacin', { v: .5 }); S.tozKalk(o.x, o.z, 6); o.f.flas(0, .06, .07); G.istat.kacin = (G.istat.kacin || 0) + 1;
  if (arm('adim') && !(o.adimT > G.t)) { const l = P.yakin(o.x, o.z, tune.adim_r).slice(0, tune.adim_say); if (l.length) { o.adimT = G.t + tune.adim_ara; S.halka(o.x, o.z, tune.adim_r, '#8fd8ff', .3, .4); for (const d of l) { S.simsek(o.x, 1, o.z, d.x, 1.2, d.z); hasarVer(d, 14 * arm('adim'), { tur: 'tanri', el: 'gok', x: d.x - o.x, z: d.z - o.z, itme: 3 }); } cal('simsek', { v: .35 }); } } if (arm('iz')) o.izT = 0;
}
/** Kaçınma bekleme süresi dolunca hak geri gelir */
function hakDoldur(dt) { const o = G.o, n = atHakki(); if (o.atHak < n) { o.atB += dt; if (o.atB >= atBekle()) { o.atB = 0; o.atHak++; } } else o.atB = 0; }
export const bitirilebilir = () => { const o = G.o; let e = null, eu = tune.bitir_menzil; for (const d of G.d) if (!d.oldu && d.hal === 'sersem' && !d.sus) { const u = hypot(d.x - o.x, d.z - o.z) - d.r - (d.son ? 3 : 0); if (u < eu) { eu = u; e = d; } } return e; };
function bitirBasla(d, sec) {
  bitirV(); const o = G.o; o.donE = 0; o.hal = 'bitir'; o.t = 0; o.dok = 3; const u = hypot(d.x - o.x, d.z - o.z) || 1, dx = (d.x - o.x) / u, dz = (d.z - o.z) / u, m = d.r + o.r + (d.boss ? .75 : .62); G.bitis = { d, sec, t: 0, x0: o.x, z0: o.z, x1: d.x - dx * m, z1: d.z - dz * m, vur: 0 }; o.yn = atan2(dx, dz); o.f.oyna(HAREKET.bitir); if (!d.boss) d.yn = o.yn + PI; d.sersemT = max(d.sersemT, 3); S.kam.hyakin = S.ekran.dik ? 1.28 : 1.5; cal('bitir_bas', { v: .7 }); G.istat.bitir = (G.istat.bitir || 0) + 1;
}
function bitirAdim(dt) {
  const b = G.bitis, o = G.o, d = b.d; b.t += dt; const k = min(1, b.t / .16); o.x = kar(b.x0, b.x1, k); o.z = kar(b.z0, b.z1, k); G.odak = { x: (o.x + d.x) / 2, z: (o.z + d.z) / 2 };
  if (!b.vur && b.t >= .54) {
    b.vur = 1; dur(.17); S.sars(.7); titret(60); const al = b.sec === 'al'; cal('bitir_vur', { v: 1 }); cal(al ? 'al' : 'sal', { v: .9 }); S.parla(d.x, 1.6, d.z, '#ffc34d', 130); S.sac(d.x, 1.3, d.z, 30, { r: '#ffc34d', h: 7, yk: 7, o: .8, b: .16 }); S.halka(d.x, d.z, 3.4, '#ffc34d', .5, .35);
    const kutN = max(1, Math.round((d.kut || 3) * tune.sal_kut * (1 + .5 * arm('bereket')) * (1 + .15 * dal('recine'))));
    if (al) { G.al++; iyiles(tune.al_can * (1 + .5 * arm('bereket'))); S.iplik(d.x, 1.4, d.z, v => o.f.uc(v, .7, o.s.el === 'L' ? 'silL' : 'sil'), '#ffc34d', 7, .75, () => { o.f.u.uIsi.value = 1.6 + min(3, G.al * .35); S.sac(o.x, 1.4, o.z, 14, { r: '#ffc34d', h: 3 }); }); yaz3(d.x, 2.9, d.z, 'AL: silahın güçlendi', '#ffc34d', 19); }
    else { G.sal += kutN; kutKazan(kutN); const x = d.x, z = d.z; S.iplik(x, 1.4, z, v => v.set(x + sin(G.t * 3) * .6, 12, z - 5), '#ffe9a8', 9, 1.2); yaz3(d.x, 2.9, d.z, `SAL: Ulukayın +${kutN} kut`, '#ffe9a8', 19); }
    P.bitirdi(); G.olay('bitir', b.sec, d); if (d.boss && !d.son || d.azman && d.can > d.maxC * tune.azman_bitir) { d.sersemT = 0; d.sersem = 0; d.sersemMax *= tune.boss_direnc; d.hal = 'yaklas'; d.bekle = 1.1; d.f.birak(); hasarVer(d, d.maxC * (d.boss ? tune.boss_bitir : tune.azman_bitir) + 40 * guc(), { x: sin(o.yn), z: cos(o.yn), itme: 0, sersem: 0, tur: 'bitir', agir: 1, zorla: 1 }); } else oldur(d, 'bitir', { x: sin(o.yn), z: cos(o.yn) });
  }
  if (b.t >= 1.05) { G.bitis = null; G.odak = null; o.hal = 'serbest'; o.dok = .5; S.kam.hyakin = 1; }
}
export function iyiles(n) { const o = G.o, e = o.can; o.can = min(o.maxC, o.can + n); const f = Math.round(o.can - e); if (f > 0) yazSayi(o, 2.4, f, '#9ff0a8', 20, '+'); return f; }
export function kutKazan(n) { G.kutBu += n; kayit.kut += n; kayit.topSal += n; G.olay('kut', n); }
export function oyuncuAdim(dt) {
  const o = G.o, q = G.kontrol ? yon() : { x: 0, y: 0, h: 0 }; o.t += dt; if (o.yavasT > 0) o.yavasT -= dt; o.dok = max(0, o.dok - dt); o.zinT += dt; if (o.zinT > .75 && o.hal === 'serbest') o.zin = 0; hakDoldur(dt); if (o.kal > 0) o.kal -= dt; if (o.kalkan > 0 && (o.kalkT -= dt) <= 0) { o.kalkan = 0; o.buzK = 0; }
  if (G.kontrol) for (const e of ['hafif', 'agir', 'ozel', 'kacin', 'karsila']) if (bas(e)) o.tam = { e, t: tune.tampon }; if (o.tam.t > 0) o.tam.t -= dt; else o.tam.e = null; if (G.kontrol && tut('hafif') && !o.tam.e && o.hal !== 'atil') o.tam = { e: 'hafif', t: .05 };
  if (o.hal === 'ol') { o.donE = 0; o.vx = o.vz = 0; o.f.adimla(dt, 0); return; } if (o.hal === 'bitir') { bitirAdim(dt); o.f.kok.position.set(o.x, 0, o.z); o.f.kok.rotation.y = aciYak(o.f.kok.rotation.y, o.yn, 30, dt); o.f.adimla(dt, 0); return; }
  const iste = o.tam.e, e = () => { o.tam.e = null; }; let hv = 0, hx = 0, hz = 0;
  const bh = G.kontrol && (bas('al') || bas('sal')) && o.hal !== 'yara' ? bitirilebilir() : null; if (bh) { bitirBasla(bh, bas('al') ? 'al' : 'sal'); return; }
  if (G.kontrol && bas('cagri') && o.hal !== 'yara' && P.cagri()) { if (canliD().length && P.cagir()) { /* çağrı vuruşu bozmaz */ } else if (o.cg < tune.cagri) cal('yok', { v: .4 }); }
  const basla = () => {
    if (iste === 'kacin' && o.atHak > 0) { e(); kacin(); return true; } if (iste === 'karsila') { e(); o.hal = 'karsila'; o.t = 0; const h = nisan(); o.f.oyna(HAREKET.karsila); cal('kacin', { v: .3, hiz: 1.15 }); return true; }
    if (iste === 'ozel') { e(); if (o.en >= tune.enerji_ozel) { o.en -= tune.enerji_ozel; if (o.s.ozel.dokunulmaz) o.dok = max(o.dok, o.s.ozel.dokunulmaz); saldir(o.s.ozel, 'ozel'); const on = kayit.ozelN ||= {}; if ((on[o.silah] = (on[o.silah] || 0) + 1) <= 3) yaz3(o.x, 2.7, o.z, o.s.ozel.ad, '#8df0e6', 19); return true; } cal('yok', { v: .4 }); G.olay('enerjiyok'); return false; }
    if (iste === 'agir') { e(); if (o.s.agir.dokunulmaz) o.dok = max(o.dok, o.s.agir.dokunulmaz); saldir(agirSec(o), 'agir', o.zin === 2 ? 1.25 : 1); o.zin = 0; return true; } if (iste === 'hafif') { e(); const i = o.zin % o.s.hafif.length, dk = o.sonAt !== undefined && G.t - o.sonAt < .32; o.zin = (i + 1) % o.s.hafif.length; saldir(hafifSec(o, i, dk), 'hafif', dk ? (o.silah === 'kilic' && damga('donus') ? 1.8 * 1.25 : 1.25) : 1); if (dk && o.ileri >= 0) o.ileri += .9; o.sonAt = undefined; return true; } return false;
  };
  if (o.hal === 'serbest') { if (basla()) return oyuncuAdim2(dt, 0, 0, 0); if (q.h > .12) { hv = hizi() * min(1, q.h * 1.08); hx = q.x / q.h; hz = q.y / q.h; o.yn = atan2(q.x, q.y); } }
  else if (o.hal === 'atil') { const k = tune.atilma * (1 + .12 * arm('cifte')) / tune.atilma_sure; hv = k; hx = o.axx; hz = o.axz; o.vx = hx * hv; o.vz = hz * hv; if (arm('iz') && (o.izT = (o.izT || 0) - dt) <= 0) { o.izT = .055; G.alan.push({ tur: 'ates', x: o.x, z: o.z, r: 1.0, t: 0, bit: 2.2, ara: .05, tek: 'izB', her: .3, n: 0, hasar: 4.5 * arm('iz') }); } P.kacinAdim(dt); if (random() < .7) S.zerre(o.x + ara(-.3, .3), ara(.3, 1.6), o.z + ara(-.3, .3), { r: '#7fe9e0', b: .12, o: .3, g: 0 }); if (o.t >= tune.atilma_sure) { o.hal = 'serbest'; o.sonAt = G.t; o.f.birak(); o.f.flas(0, 0, 0); o.vx *= .35; o.vz *= .35; P.kacinBitti(); } }
  else if (o.hal === 'karsila') { if (o.t >= tune.karsila_sure || (o.t > .22 && iste && iste !== 'karsila')) { o.hal = 'serbest'; o.f.birak(); } }
  else if (o.hal === 'yara') { if (iste === 'kacin' && o.t > .12 && o.atHak > 0) { e(); kacin(); } else if (o.t > .3) { o.hal = 'serbest'; o.f.birak(); } }
  else if (o.hal === 'saldir') {
    const v = o.v, h = vurHiz(), t = o.t * h; const al = v.cok ? v.cok[o.n] : (o.n ? undefined : v.an); if (al !== undefined && t >= al) { o.n++; vurusAn(v, o.n); if (o.hal !== 'saldir') return oyuncuAdim2(dt, 0, 0, 0); } if (o.sonV && o.silah === 'kargi' && damga('dg') && o.n === 1 && t >= v.an + .2) { o.n = 2; o.vuruldu = new Set; vurusAn(v, 2); cal('savur2', { v: .4 }); }
    const a0 = v.atilis ? v.an - v.atilis * .5 : max(0, v.an - .1), a1 = v.cok ? v.sure * .85 : v.atilis ? a0 + v.atilis : v.an + .05; if (t > a0 && t < a1 && o.ileri) { hv = o.ileri / ((a1 - a0) / h); hx = sin(o.yn); hz = cos(o.yn); o.vx = hx * hv; o.vz = hz * hv; if (v.cok && q.h > .2) { o.vx = q.x * 4.2; o.vz = q.y * 4.2; hv = 4.2; hx = q.x; hz = q.y; } } else { o.vx *= .7; o.vz *= .7; }
    if (v.don) { const ds = v.donS || v.sure * .9, k = sik((t - (v.donB ?? v.an - .1)) / ds); o.donY = -k * PI * 2 * v.don; } if (v.gizle) { const g = o.f.tut.sil || o.f.tut.silL; if (g) g.g.visible = !(t > v.an && t < v.an + v.gizle); }
    if (v.agir && t < v.an && random() < .5) { const p = o.f.uc(V3, .9, o.s.el === 'L' ? 'silL' : 'sil'); S.zerre(p.x, p.y, p.z, { r: '#bff5ee', b: .1, o: .25, g: 0 }); }
    if (iste === 'kacin' && o.atHak > 0 && (t < v.an * .85 || t > v.an + .06)) { bitirV(); e(); kacin(); } else if (iste === 'karsila' && t > v.bag * .85) { bitirV(); basla(); } else if (t >= v.bag && iste) { bitirV(); if (!basla()) o.hal = 'serbest'; } else if (t >= v.bag + .08 && q.h > .3) { bitirV(); o.f.birak(); } else if (t >= v.sure) bitirV();
  }
  oyuncuAdim2(dt, hv, hx, hz);
}
function bitirV() { const o = G.o; o.hal = 'serbest'; o.zinT = 0; o.donY = 0; const g = o.f.tut.sil || o.f.tut.silL; if (g) g.g.visible = true; }
function oyuncuAdim2(dt, hv, hx, hz) {
  const o = G.o; if (o.hal === 'serbest') { const k = 1 - Math.exp(-tune.ivme * dt); o.vx += (hx * hv - o.vx) * k; o.vz += (hz * hv - o.vz) * k; } else if (o.hal !== 'atil' && o.hal !== 'saldir') { const k = Math.exp(-9 * dt); o.vx *= k; o.vz *= k; }
  if (o.hal !== 'saldir') o.donY = 0;
  // Saldırırken düşmanın içine girme
  o.x += o.vx * dt; o.z += o.vz * dt; if (o.hal !== 'atil') for (const d of G.d) if (!d.oldu && !d.gizli) { const x = o.x - d.x, z = o.z - d.z, u = hypot(x, z), m = o.r + d.r * .9; if (u < m && !(o.v?.atilis && o.hal === 'saldir')) { const k = u || 1; const it = (m - u) * (d.agirlik > 3 ? 1 : .6); o.x += x / k * it; o.z += z / k * it; } } S.sinirla(o, o.r);
  const f = o.f, h = hypot(o.vx, o.vz); f.kok.position.set(o.x, 0, o.z); const g = aciYak(f.kok.rotation.y - (o.donE || 0), o.yn, o.hal === 'saldir' ? 34 : 17, dt); o.donE = o.donY; f.kok.rotation.y = g + o.donY; f.adimla(dt, o.hal === 'serbest' ? h : 0); if (o.hal === 'saldir' && !o.s.menzil && o.t > o.v.an * .45 && o.t < (o.v.cok ? o.v.cok[o.v.cok.length - 1] + .12 : o.v.an + .16)) { const [u0, u1] = IZ[o.silah]; f.uc(V4, u0); f.uc(V5, u1); S.silahIzi(V4, V5, G.al ? '#ffc766' : o.silah === 'balta' ? '#ff9a5a' : '#7ff0e4'); } if (o.hal === 'serbest' && h > 3) { const p = floor(f.faz / PI); if (p !== o.sonP) { o.sonP = p; cal(S.oda.tema === 'buz' ? 'adim_buz' : 'adim', { v: .3, hiz: ara(.92, 1.08) }); if (random() < .5) S.duman(o.x, .1, o.z, { b: .35, o: .4 }); } }
  if (o.yanT > 0) { o.yanT -= dt; f.flas(o.yanT * 4, o.yanT * .4, o.yanT * .3); if (o.yanT <= 0) f.flas(0, 0, 0); }
}
/** Oyuncuya hasar. Dönüş: 'yok' | 'karsila' | 'vur' */
export function oyuncuVur(ha, k = {}) {
  const o = G.o; if (!o || o.hal === 'ol' || o.hal === 'bitir' || G.dokunulmaz || !G.kontrol) return 'yok'; if (o.dok > 0) { if (o.hal === 'atil' && !o.kacinT) { o.kacinT = 1; P.tamKacti(); G.olay('kacti'); } return 'yok'; }
  if (o.hal === 'karsila' && k.karsilanir !== false) {
    if (o.t <= tune.karsila_tam + .03 * dal('halka')) { o.dok = .45; o.hal = 'serbest'; o.f.oyna(HAREKET.karsiladi); dur(.1); yavaslat(.55); S.sars(.35); titret(35); cal('karsila', { v: 1 }); const x = o.x + sin(o.yn) * .8, z = o.z + cos(o.yn) * .8; S.sac(x, 1.4, z, 26, { r: '#ffe9b0', h: 9, yk: 5, b: .14 }); S.halka(o.x, o.z, 3, '#8df0e6', .35, .3); S.parla(x, 1.6, z, '#bff5ee', 90); enerji(18); yaz3(o.x, 2.6, o.z, 'KARŞILADIN', '#8df0e6', 21); G.istat.karsila = (G.istat.karsila || 0) + 1; G.olay('karsila');
      if (k.d && !k.d.oldu) { k.d.sersemKat(tune.karsila_sersem * (k.d.boss ? .55 : 1)); if (!k.d.oldu && k.d.hal !== 'sersem') k.d.irkilt(.7); } if (arm('kalkan')) { for (const d of canliD()) if (hypot(d.x - o.x, d.z - o.z) < 6.5) { S.simsek(o.x, 1.4, o.z, d.x, 1.3, d.z); hasarVer(d, 30 * arm('kalkan'), { sersem: 18, tur: 'tanri', el: 'gok', x: d.x - o.x, z: d.z - o.z, itme: 4 }); } cal('simsek', { v: .6 }); } P.karsiladi(k.d); return 'karsila'; }
    ha *= 1 - tune.karsila_kes; cal('blok', { v: .7 }); S.sac(o.x + sin(o.yn) * .6, 1.3, o.z + cos(o.yn) * .6, 8, { r: '#c9d4dc' }); k = { ...k, itme: (k.itme || 5) * .6, blok: 1 };
  }
  ha *= tune.d_hasar * (1 + tune.d_hasar_artis * (min(G.kapi, 10) - 1) + tune.d_hasar_derin * max(0, G.kapi - 10)) * (kayit.kolay ? tune.kolay_hasar : 1) * (o.silah === 'kilic' || o.silah === 'balta' ? tune.yakin_hasar : 1) * P.alinanEk(); if (o.silah === 'balta' && o.hal === 'saldir' && damga('zirh')) ha *= .5; ha = max(1, Math.round(ha)); if (o.kalkan > 0) { const e = min(o.kalkan, ha); o.kalkan -= e; ha -= e; if (o.kalkan <= 0) P.zirhKirildi(); if (ha <= 0) { o.dok = .3; cal('blok', { v: .6 }); return 'vur'; } }
  o.can -= ha; o.dok = G.kapi > tune.derin_bolum ? tune.hasar_sonrasi_derin : tune.hasar_sonrasi; o.yanT = .22; G.istat.alinan = (G.istat.alinan || 0) + ha; yaz3(o.x, 2.3, o.z, '-' + ha, '#ff6a4a', 22); S.sars(.25 + min(.5, ha / 50)); dur(.05); titret(50); cal('vur_agir', { v: .45, hiz: 1.15 }); cal('yara', { v: .62, gec: .02 }); G.kirmizi = 1; const u = hypot(k.x || 0, k.z || 0) || 1; o.vx = (k.x || 0) / u * (k.itme ?? 6); o.vz = (k.z || 0) / u * (k.itme ?? 6); S.sac(o.x, 1.2, o.z, 10, { r: '#e9dfca', h: 5 });
  if (o.can <= 0) { if (G.yenidenHak > 0) { G.yenidenHak--; o.can = Math.round(o.maxC * .4); o.dok = 2; cal('sal', { v: 1 }); S.halka(o.x, o.z, 6, '#ffc34d', .7, .6); S.parla(o.x, 2, o.z, '#ffc34d', 160); yavaslat(.8); yaz3(o.x, 3, o.z, 'Yeniden tomurcuk', '#ffc34d', 24); for (const d of canliD()) if (hypot(d.x - o.x, d.z - o.z) < 6) d.sersemKat(40); G.olay('dirildi'); return 'vur'; } o.can = 0; bitirV(); o.hal = 'ol'; o.t = 0; o.f.oyna(HAREKET.ol); HAREKET.ol.kal = true; G.oldu = { kim: k.d ? k.d.ad : k.kim || 'Yeraltı', tur: k.d ? k.d.tur : k.tur || 'alan' }; yavaslat(1.2); cal('ol', { v: 1 }); G.olay('oldu'); return 'vur'; }
  if (arm('besik') && !G.besikOldu && o.can < o.maxC * .3) { G.besikOldu = 1; o.kalkan = max(o.kalkan || 0, 25 * arm('besik')); o.kalkT = max(o.buzK ? o.kalkT : 0, 12); cal('sal', { v: .6 }); yaz3(o.x, 2.9, o.z, "Umay'ın beşiği", '#fff3cf', 20); }
  if (k.us) { if (!(o.yavasT > 0)) yaz3(o.x, 2.9, o.z, 'Üşüdün', '#cfe6ff', 18); o.yavasT = max(o.yavasT || 0, k.us); } P.vuruldu(); if (!k.blok && !k.hafif && ha >= 5 && o.hal !== 'atil') { const zirh = o.boruT > 0 || o.hal === 'saldir' && (o.silah === 'balta' || o.tur === 'ozel'); if (!zirh) { bitirV(); o.hal = 'yara'; o.t = 0; o.f.oyna(HAREKET.yara); } } return 'vur';
}

// ---- Düşmana hasar ----
const MALZ = { tas: 'm_tas', demir: 'm_demir', kemik: 'm_kemik', buz: 'm_buz' };
/** Vuruş sesi: silahın kendisi, vurulan şeyin malzemesi, ağır vuruşta gövdeye inen darbe, arada düşmanın iniltisi */
function vurSes(d, k) {
  const s = G.o.silah, h = ara(.94, 1.06), m = MALZ[d.ses], x = d.x; cal(s === 'yay' ? 'vur_ok' : 'vur_' + s, { v: (k.agir ? .8 : .66) * (m ? .72 : 1), hiz: h * (k.agir ? .9 : 1), x }); if (m) cal(m, { v: k.agir ? .7 : .5, hiz: h * (d.boss ? .8 : 1), x }); if (k.agir) cal('vur_agir', { v: .8, hiz: h, x });
  if (!d.boss && d.can > 0 && G.t - (d.inT || -9) > 1.4 && random() < (k.agir ? .6 : .3)) { d.inT = G.t; cal('c_yara', { v: .34, hiz: (d.sesHiz || 1) * (d.azman ? .75 : 1), gec: .03, x }); }
}
export function hasarVer(d, ha, k = {}) {
  if (d.oldu || d.dokunulmaz) { if (d.dokunulmaz && !d.oldu && !d.son) cal('blok', { v: .3, x: d.x }); return 0; } const o = G.o, dogrudan = k.tur !== 'tanri' && k.tur !== 'yanik' && k.tur !== 'patlama', u = hypot(k.x || 0, k.z || 0) || 1, nx = (k.x || 0) / u, nz = (k.z || 0) / u;
  if (d.kalkan && dogrudan && !k.zorla && d.hal !== 'sersem' && d.kalkan(nx, nz, k)) { ha *= d.q.kalkanK || .22; k = { ...k, sersem: (k.sersem || 0) * (k.agir ? 1.1 : .35), itme: 0 }; cal('blok', { v: .6, x: d.x }); S.sac(d.x - nx * d.r, 1.2, d.z - nz * d.r, 6, { r: '#ffb14a' }); } if (d.huy === 'zirhli' && d.hal !== 'sersem') ha *= .72; if (d.hal === 'sersem') ha *= 1.25; ha *= P.hedefEk(d, k, dogrudan); ha = max(1, Math.round(ha * ara(.94, 1.06)));
  d.can -= ha; d.yanT = .11; G.istat.verilen = (G.istat.verilen || 0) + ha; if (dogrudan) { P.cagriDol(ha); enerji(k.tur === 'ozel' ? 0 : tune.enerji_vurus * (k.agir ? 1.6 : 1)); G.zincir = (G.zincir || 0) + 1; G.zincirT = 2.2; G.istat.zincir = max(G.istat.zincir || 0, G.zincir); }
  yazSayi(d, d.boy + .3, ha, k.el ? P.EL[k.el] : k.tur === 'tanri' ? '#d6fbf6' : k.tur === 'yanik' || k.tur === 'patlama' ? '#ff9a4a' : k.agir ? '#ffd98a' : '#f4ead6', k.agir ? 25 : k.tur === 'yanik' ? 14 : 19);
  if (dogrudan) { dur(k.dur ?? .04); if (k.sars) S.sars(k.sars * .8); S.tekme(nx, nz, k.agir ? .32 : .12); S.sac(d.x - nx * d.r * .6, min(1.5, d.boy * .6), d.z - nz * d.r * .6, k.agir ? 18 : 9, { r: k.agir ? '#ffd08a' : '#e8fffb', yon: atan2(nx, nz), aci: .8, h: k.agir ? 12 : 8, yk: 4 }); S.patlak(d.x - nx * d.r * .5, min(1.5, d.boy * .6), d.z - nz * d.r * .5, k.agir ? '#ffbf6a' : '#9ff5ee', k.agir ? 1.5 : .85, k.agir ? .24 : .16); if (k.agir) { S.tozKalk(d.x, d.z, 5); S.catlak(d.x, d.z, 1.3, '#ffa04a', 2.4); S.parla(d.x, 1.5, d.z, '#ffd9a0', 45); } vurSes(d, k); }
  // Armağanların vuruş etkileri
  if (dogrudan && k.tur !== 'bitir') { if (k.tur === 'hafif' && arm('kivilcim')) { let e = null, eu = 5.5; for (const q of G.d) if (q !== d && !q.oldu) { const w = hypot(q.x - d.x, q.z - d.z); if (w < eu) { eu = w; e = q; } } e = e || d; S.simsek(d.x + ara(-.3, .3), e === d ? 5 : 1.3, d.z, e.x, 1.2, e.z, '#8fd8ff', .08); hasarVer(e, 6 * arm('kivilcim'), { sersem: 3, tur: 'tanri', el: 'gok' }); cal('simsek', { v: .16, hiz: 1.25, x: e.x }); } P.vurusDegdi(d, k); }
  if (k.el || k.tur === 'patlama') P.elDegdi(d, k, ha); if (d.oldu) return ha; if (d.can <= 0) { if (d.sonOlum) { d.can = 1; d.sonOlum(k); return ha; } oldur(d, k.tur, { x: nx, z: nz, itme: k.itme || 4, el: k.el }); return ha; }
  if (k.sersem) d.sersemKat(k.sersem * (dogrudan || d.boss || d.duvarda && k.tur === 'patlama' || G.kapi <= 10 && kayit.enDerin <= 10 ? 1 : tune.sersem_guc) * (1 + .25 * arm('bilek')) * (1 + .1 * dal('dal')) * (d.sersemC || 1)); if (d.oldu || d.hal === 'sersem') return ha; if (dogrudan || k.agir) d.itil(nx, nz, (k.itme || 0) * (1 + .6 * arm('savuran')), k); return ha;
}
export function patla(x, z, r, ha, renk = '#ff7a2a', el) { S.halka(x, z, r, renk, .32, .6); S.sac(x, .8, z, 20, { r: renk, h: 7, yk: 6 }); S.duman(x, .8, z, { b: 1.6, r: '#4a3038' }); S.parla(x, 1.2, z, renk, 70); cal('patla', { v: .5, x }); for (const d of [...G.d]) if (!d.oldu && hypot(d.x - x, d.z - z) < r + d.r) hasarVer(d, ha, { x: d.x - x, z: d.z - z, itme: 4, sersem: 8, ...(el ? { tur: 'tanri', el } : { tur: 'patlama' }) }); }
export function oldur(d, tur, k = {}) { if (d.oldu) return; d.oldu = true; d.can = 0; d.olT = 0; d.hal = 'ol'; P.coz(d); d.kx = (k.x || 0) * (k.itme || 0) * .8; d.kz = (k.z || 0) * (k.itme || 0) * .8; d.f.titre = 0; d.dus(k.x || 0, k.z || 0); G.istat.oldu = (G.istat.oldu || 0) + 1; if (!d.boss) { cal('c_ol', { v: .5, hiz: (d.sesHiz || 1) * (d.azman ? .7 : 1), x: d.x }); cal('dus', { v: .55, hiz: d.agirlik > 2 ? .8 : 1.05, gec: .24, x: d.x }); if (MALZ[d.ses]) cal(MALZ[d.ses], { v: .5, hiz: .8, gec: .05, x: d.x }); } S.sac(d.x, 1, d.z, tur === 'bitir' ? 24 : 16, { r: '#ffc34d', h: 5, yk: 5, o: .8 }); if (tur !== 'bitir' && !d.cagri) kutKazan(1); if (!d.cagri) { const n = Math.round((d.q.w || 6) * tune.akce_dus * (d.azman ? 4 : 1) * (1 + .1 * dal('kese'))); G.akce += n; S.sac(d.x, .8, d.z, min(12, n * 2), { r: '#ffd98a', h: 3, yk: 7, o: .5, b: .1 }); } if (arm('koz') && tur !== 'patlama') G.alan.push({ tur: 'koz', x: d.x, z: d.z, t: 0, bit: .22 }); P.dusmanOldu(d, k); G.olay('oldur', d, tur); }

// ---- Mermiler ve alanlar ----
const mG = new T.IcosahedronGeometry(1, 2), mM = {}; const parlakMal = r => mM[r] ||= new T.MeshBasicMaterial({ color: new T.Color(r).multiplyScalar(2) });
export function mermiAt(m) { let g; if (m.ad) { g = new T.Group(); const a = esya(m.ad, { golge: false }); a.rotation.x = PI / 2; a.scale.setScalar(m.buyuk || 1); g.add(a); } else { g = new T.Mesh(mG, parlakMal(m.renk || '#7dffb0')); if (m.yassi) g.scale.set(m.r, .1, m.r * .34); else g.scale.set(m.r * .7, m.r * .7, m.r * 1.1); } if (m.ad) S.kuyruk(g, m.renk || '#9ff5ee', 1.9 * (m.buyuk || 1), .5); else { const k = g; g = new T.Group(); g.add(k); S.kuyruk(g, m.renk || '#7dffb0', m.r * 7, m.r * 3.6, 1); } g.rotation.y = m.yn; S.sahne.add(g); const n = { y: 1.2, omur: 3, ...m, g, t: 0, vx: sin(m.yn) * m.hiz, vz: cos(m.yn) * m.hiz, vur: new Set, renk: m.renk || '#9ff5ee' }; g.position.set(n.x, n.y, n.z); G.m.push(n); return n; }
export function mermiAdim(dt) {
  for (let i = G.m.length - 1; i >= 0; i--) {
    const m = G.m[i]; m.t += dt; if (m.guden && !m.dost && G.o) { const a = atan2(G.o.x - m.x, G.o.z - m.z); m.yn += sik(aciF(m.yn, a), -m.guden * dt, m.guden * dt); m.vx = sin(m.yn) * m.hiz; m.vz = cos(m.yn) * m.hiz; m.g.rotation.y = m.yn; } if (m.iz && m.dost) { let e = null, eu = 7; for (const d of G.d) if (!d.oldu && !d.gizli && !m.vur.has(d)) { const w = hypot(d.x - m.x, d.z - m.z); if (w < eu && abs(aciF(m.yn, atan2(d.x - m.x, d.z - m.z))) < 1.1) { eu = w; e = d; } } if (e) { m.yn += sik(aciF(m.yn, atan2(e.x - m.x, e.z - m.z)), -7 * dt, 7 * dt); m.vx = sin(m.yn) * m.hiz; m.vz = cos(m.yn) * m.hiz; m.g.rotation.y = m.yn; } } m.x += m.vx * dt; m.z += m.vz * dt; m.g.position.set(m.x, m.y, m.z);  if (random() < .8) S.zerre(m.x, m.y, m.z, { r: m.renk, b: .1 * (m.buyuk || 1) + (m.ad ? 0 : m.r * .25), o: .22, g: 0 });
    if (!m.bitti) { if (m.dost) { for (const d of [...G.d]) if (!d.oldu && !d.gizli && !m.vur.has(d) && hypot(d.x - m.x, d.z - m.z) < d.r + m.r) { m.vur.add(d); hasarVer(d, m.hasar, { x: m.vx, z: m.vz, itme: m.itme, sersem: m.sersem, tur: m.tur, el: m.el, agir: m.tur !== 'hafif', dur: m.dur, yansi: m.yansi }); titret(10); if (m.pat) patla(m.x, m.z, 2.4, m.pat); if (!m.delici) { m.bitti = 1; break; } } }
      else if (G.o && hypot(G.o.x - m.x, G.o.z - m.z) < G.o.r + m.r) { const s = oyuncuVur(m.hasar, { x: m.vx, z: m.vz, itme: 5, d: m.sahip, karsilanir: true, us: m.us }); if (s === 'karsila') { m.dost = 1; m.yansi = 1; m.tur = 'agir'; m.hasar *= 2.6; m.sersem = 45; m.itme = 8; m.t = 0; m.omur = 1.4; const h = m.sahip && !m.sahip.oldu ? m.sahip : canliD()[0]; m.yn = h ? atan2(h.x - m.x, h.z - m.z) : m.yn + PI; m.hiz *= 1.5; m.vx = sin(m.yn) * m.hiz; m.vz = cos(m.yn) * m.hiz; m.g.rotation.y = m.yn; m.vur = new Set; } else if (s === 'vur') m.bitti = 1; } }
    if (!m.bitti && (m.t > m.omur || S.sdf(m.x, m.z) > .5 || (!m.delici && S.oda.sutun.some(s => s.r > .6 && hypot(s.x - m.x, s.z - m.z) < s.r)))) { m.bitti = 1; S.sac(m.x, m.y, m.z, 5, { r: m.renk, h: 3 }); } if (m.bitti) { m.g.removeFromParent(); G.m.splice(i, 1); }
  }
}
export function alanAdim(dt) {
  for (let i = G.alan.length - 1; i >= 0; i--) {
    const a = G.alan[i]; a.t += a.tur === 'yagmur' && a.t < 0 ? 0 : dt; if (a.tur === 'yagmur') { if (a.h && !a.h.oldu) { a.x = yak(a.x, a.h.x, 1.6, dt); a.z = yak(a.z, a.h.z, 1.6, dt); } if (a.isr) { a.isr.m.position.x = a.x; a.isr.m.position.z = a.z; } for (let j = 0; j < 2; j++) if (random() < .7) { const u = random() * 6.3, w = sqrt(random()) * a.r, x = a.x + sin(u) * w, z = a.z + cos(u) * w; S.zerre(x + .6, 5, z, { vy: -26, vx: -3, r: '#bff5ee', b: .16, o: .2, g: 0 }); S.zerre(x, .1, z, { vy: 2, r: '#8df0e6', b: .1, o: .25 }); } }
    if (a.tur === 'tipi' && random() < .4) S.zerre(a.x + ara(-1, 1), ara(.2, 1.8), a.z + ara(-1, 1), { r: '#e2dcff', vx: 3, vz: 1.5, vy: -.5, g: 0, b: .1, o: .5 }); if (a.lav && random() < .7) { const u = random() * 6.3, w = random() * a.r; S.zerre(a.x + sin(u) * w, .15, a.z + cos(u) * w, { r: random() < .5 ? '#ff5a1a' : '#ffb03a', vy: ara(.6, 2.4), g: 2, b: .24, o: .5 }); } if (a.tur === 'ates' && random() < .35) S.zerre(a.x + ara(-.5, .5), .1, a.z + ara(-.5, .5), { r: '#ff7a2a', vy: ara(1.5, 3.4), g: -1, b: .2, o: .4 });
    if (a.ara && a.t >= a.n * a.ara) { a.n++; if (a.tur === 'yagmur') { cal('ok', { v: .25, hiz: ara(.8, 1.2) }); } for (const d of [...G.d]) if (!d.oldu && !d.gizli && hypot(d.x - a.x, d.z - a.z) < a.r + d.r && !(a.tek && d[a.tek] > G.t)) a.tek && (d[a.tek] = G.t + a.her - .001), hasarVer(d, a.hasar, { sersem: a.sersem || 0, tur: a.tur === 'yagmur' ? 'ozel' : 'yanik', el: a.el, dur: 0, itme: a.tur === 'yagmur' ? .4 : 0 }), a.vurunca?.(d); }
    if (a.adim) a.adim(a, dt); if (a.t >= a.bit) { G.alan.splice(i, 1); if (a.tur === 'koz') patla(a.x, a.z, 2.6, 20 * arm('koz')); if (a.son) a.son(a); }
  }
}
export function odaBosalt() { P.gucTemizle(); for (const m of G.m) m.g.removeFromParent(); G.m = []; G.alan = []; for (const d of G.d) d.f.birakBellek(); G.d = []; G.bitis = null; G.odak = null; S.kam.hyakin = 1; }
