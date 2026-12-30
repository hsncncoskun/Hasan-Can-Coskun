// PROTOTYPE - NOT FOR PRODUCTION
// Armağanların dövüşteki işi: üşüme, donma, kök, yara, dikenler, dönen korlar, takım ve birleşik etkiler, çağrılar
import { T, PI, sin, cos, min, max, hypot, atan2, random, ara, yak, tune, kayit } from './cekirdek.js';
import * as S from './sahne.js';
import { G, arm, damga, canliD, hasarVer, patla, mermiAt, iyiles, yaz3, yavaslat, titret } from './dovus.js';
import { takimVar, ARMAGAN, cagriMi } from './armagan.js';
import { setTimeoutK, acemi } from './dusman.js';
import { HAREKET } from './silahlar.js';
import { ustCagri } from './ustalik.js';
import { cal } from './ses.js';
export const EL = { gok: '#a9e2ff', ates: '#ff9a4a', buz: '#cfc6ff', yer: '#c4e58c', yel: '#d5f6f5', yara: '#ff9d86' };
const var_ = id => !!G.armagan[id]; export const yakin = (x, z, r, disi) => G.d.filter(d => d !== disi && !d.oldu && !d.gizli && hypot(d.x - x, d.z - z) < r + d.r).sort((a, b) => hypot(a.x - x, a.z - z) - hypot(b.x - x, b.z - z));

// ---- Çarpanlar ----
/** Hedeften bağımsız: oyuncunun bütün hasarına */
export function gucEk() { const o = G.o; return (o.can > o.maxC * .8 ? 1 + .16 * arm('tuy') : 1) * (takimVar('kizagan', 2) ? 1.08 : 1) * (takimVar('kizagan', 4) && G.zincir >= 10 && G.zincirT > 0 ? 1.2 : 1) * (o.boruT > 0 ? 1 + .45 * (o.boruK || 1) : 1) * (takimVar('yelana', 4) && G.t - (o.sonKac ?? -9) < 2 ? 1.25 : 1) * (o.antT > 0 ? 1.4 : 1); }
export const hizEk = () => (takimVar('yelana', 2) ? 1.1 : 1) * (G.o.boruT > 0 ? 1.12 : 1), vurHizEk = () => (var_('bozkir') && G.zincirT > 0 ? 1 + min(20, G.zincir || 0) * .015 : 1) * (G.o.boruT > 0 ? 1.18 : 1);
export const alinanEk = () => (1 - min(.4, .09 * arm('kabuk'))) * (takimVar('yerana', 2) ? .92 : 1);
/** Hedefe bağlı çarpan ve güç türünün takım etkisi */
export function hedefEk(d, k, dogrudan) {
  let m = 1; if (dogrudan) { if (d.yavasT > 0 || d.donT > 0) m += .18 * arm('soguk'); if (d.hal === 'sersem') m += .28 * arm('toprak'); if (damga('cl') && d.can < d.maxC / 3) m += .45; }
  if (var_('kirilgan') && (d.donT > 0 || d.kokT > 0)) m *= 1.35; const el = k.el || (k.tur === 'yanik' || k.tur === 'patlama' ? 'ates' : ''); if (el === 'gok' && takimVar('ulgen', 2) || el === 'ates' && takimVar('odana', 2)) m *= 1.25; return m;
}

// ---- Durumlar ----
export function usut(d, n = 1) {
  if (d.oldu || d.dokunulmaz) return; const k = takimVar('ayaz', 2) ? 2 : 1; d.yavasT = max(d.yavasT || 0, 2.4 * k); S.sac(d.x, d.boy * .5, d.z, 4, { r: '#cfc6ff', h: 2.5, yk: 2, b: .1 }); if (d.yanS > 0) buhar(d);
  if (arm('buz')) { d.us = (d.us || 0) + n; d.usT = 4 * k; if (d.us >= 5) { d.us = 0; don(d, 1.3 * arm('buz')); } }
}
export function yak_(d, n = 1) { if (d.oldu || d.dokunulmaz) return; d.yan = min(3, (d.yan || 0) + n); d.yanS = 3; if (d.yavasT > 0 || d.donT > 0) buhar(d); }
function buhar(d) { if (!var_('buhar') || d.buhT > G.t) return; d.buhT = G.t + 3; const x = d.x, z = d.z; setTimeoutK(.05, () => { patla(x, z, 2.6, 42, '#dfe6ff', 'buhar'); for (let i = 0; i < 6; i++) S.duman(x + ara(-1, 1), ara(.5, 1.6), z + ara(-1, 1), { b: 1.4, r: '#e4e8f4', vy: 1.4 }); }); }
const buzG = new T.OctahedronGeometry(1, 0), buzM = new T.MeshStandardMaterial({ color: '#b9b0ff', emissive: '#5a4ec0', emissiveIntensity: .8, roughness: .15, metalness: 0, transparent: true, opacity: .62, flatShading: true });
/** Donma: boss donmaz, yavaşlar ve biraz sersemler */
export function don(d, s) {
  if (d.oldu || d.dokunulmaz || d.son) return; if (d.boss) { d.yavasT = max(d.yavasT || 0, 3); d.sersemKat(16); S.halka(d.x, d.z, d.r + 1.4, '#b7a8ff', .4, .4); return; } if (d.hal === 'sersem' || d.hal === 'dog' || d.donB > G.t || d.gizli) return;
  d.irkilt(s + .2); d.donT = s; d.donB = G.t + s + 2.5; d.yavasT = max(d.yavasT || 0, s + 1.5); cal('buz', { v: .5, hiz: .85, x: d.x }); S.halka(d.x, d.z, d.r + 1.2, '#b7a8ff', .4, .4); if (d.donG) return;
  const g = d.donG = new T.Group(); for (let i = 0; i < 5; i++) { const m = new T.Mesh(buzG, buzM), a = i / 5 * 6.28 + random(), r = d.r * .8; m.position.set(sin(a) * r, d.boy * ara(.18, .5), cos(a) * r); m.scale.set(.2 + d.r * .28, d.boy * ara(.3, .52), .2 + d.r * .28); m.rotation.set(cos(a) * .35, random() * 3, -sin(a) * .35); m.renderOrder = 4; g.add(m); } g.position.set(d.x, 0, d.z); S.sahne.add(g);
}
/** Buzu çöz. sessiz: oda boşalırken, etkisiz */
export function coz(d, sessiz) {
  d.donT = 0; const g = d.donG; if (!g) return; d.donG = null; g.removeFromParent(); if (sessiz) return; S.sac(d.x, d.boy * .5, d.z, 14, { r: '#d6ceff', h: 5, yk: 4, b: .14 }); cal('buz', { v: .55, hiz: 1.1, x: d.x });
  if (takimVar('ayaz', 4)) { const x = d.x, z = d.z; setTimeoutK(.02, () => patla(x, z, 2.4, 30, '#b7a8ff', 'buz')); }
}
export function donAdim(d) { if (d.donG) d.donG.position.set(d.x, 0, d.z); }
export function kokle(d, s) { if (d.oldu || d.dokunulmaz) return; d.kokT = max(d.kokT || 0, d.boss ? s * .4 : s); S.sac(d.x, .2, d.z, 8, { r: '#a6d46e', h: 2, yk: 4 }); S.catlak(d.x, d.z, d.r + .7, '#a6d46e', s + .4); }
export function yarala(d, ha) { if (d.oldu || d.dokunulmaz) return; if (!(d.kanT > 0)) d.kanZ = .5; d.kanT = 3; d.kanH = ha; }

// ---- Taş dikenler: tek çizimde 72 diken ----
const DN = 72; let dik = null, dikB = 0; const dM = new T.Matrix4, dQ = new T.Quaternion, dE = new T.Euler, dP = new T.Vector3, dS = new T.Vector3;
function dikKur() { const g = new T.ConeGeometry(.34, 1.9, 5); g.translate(0, .75, 0); const m = new T.InstancedMesh(g, new T.MeshStandardMaterial({ color: '#7f8a5c', emissive: '#3e5c1c', emissiveIntensity: .5, roughness: .85, flatShading: true }), DN); m.frustumCulled = false; m.count = DN; m.visible = false; dik = { m, l: Array.from({ length: DN }, () => ({ t: 9 })) }; S.sahne.add(m); }
function dikKoy(x, z, s, gec) { if (!dik) dikKur(); const q = dik.l[dikB = (dikB + 1) % DN]; Object.assign(q, { x, z, s, t: -gec, e: ara(-.28, .28), f: ara(-.28, .28), y: random() * 6 }); }
function dikAdim(dt) {
  if (!dik) return; let c = 0; dik.l.forEach((q, i) => { q.t += dt; const k = q.t < 0 || q.t > 1.05 ? 0 : q.t < .09 ? q.t / .09 : q.t < .6 ? 1 : 1 - (q.t - .6) / .45; if (k > 0) c = 1; dM.compose(dP.set(q.x || 0, k > 0 ? (k - 1) * 1.2 * q.s : -9, q.z || 0), dQ.setFromEuler(dE.set(q.e || 0, q.y || 0, q.f || 0)), dS.setScalar(k > 0 ? q.s : 1e-4)); dik.m.setMatrixAt(i, dM); }); dik.m.visible = !!c; dik.m.instanceMatrix.needsUpdate = true;
}
/** Bir hat boyunca diken çıkar, değdiğine bir kez hasar verir */
export function dikenHat(x, z, yn, uz, ha, sonra) {
  const n = max(3, Math.round(uz / .85)), vur = new Set; for (let i = 1; i <= n; i++) { const u = .7 + i / n * uz, a = x + sin(yn) * u, b = z + cos(yn) * u; dikKoy(a + ara(-.25, .25), b + ara(-.25, .25), ara(.75, 1.2), i * .035); if (i % 2) dikKoy(a + cos(yn) * ara(-.6, .6), b - sin(yn) * ara(-.6, .6), ara(.45, .75), i * .035 + .03); }
  S.saplama(x, .1, z, yn, uz + .7, .7, '#a6d46e', .4); cal('yer', { v: .45, hiz: 1.15 }); setTimeoutK(.07, () => { for (const d of [...G.d]) if (!d.oldu && !d.gizli) { const dx = d.x - x, dz = d.z - z, ile = dx * sin(yn) + dz * cos(yn), yan = dx * cos(yn) - dz * sin(yn); if (ile > 0 && ile < uz + .9 + d.r && Math.abs(yan) < .75 + d.r && !vur.has(d)) { vur.add(d); hasarVer(d, ha, { tur: 'tanri', el: 'yer', sersem: 9, x: dx, z: dz }); sonra?.(d); } } });
}
export function dikenHalka(x, z, r, ha, disi) { const n = 9; for (let i = 0; i < n; i++) { const a = i / n * 6.28; dikKoy(x + sin(a) * r * .72, z + cos(a) * r * .72, ara(.8, 1.15), random() * .06); } S.halka(x, z, r, '#a6d46e', .35, .5); S.tozKalk(x, z, 9); cal('yer', { v: .55, hiz: 1.15 }); setTimeoutK(.06, () => { for (const d of yakin(x, z, r, disi)) hasarVer(d, ha, { tur: 'tanri', el: 'yer', sersem: 10, x: d.x - x, z: d.z - z }); }); }
export function yildirim(d, ha, k = {}) { S.simsek(d.x + ara(-.5, .5), 10, d.z, d.x, .2, d.z, '#bfe8ff', .22); S.halka(d.x, d.z, 1.5, '#8fd8ff', .28, .4); hasarVer(d, ha, { sersem: 7, tur: 'tanri', el: 'gok', ...k }); }

// ---- Kancalar ----
/** Doğrudan bir vuruş değdi (bitirici değil) */
export function vurusDegdi(d, k) {
  const o = G.o; if (k.tur === 'hafif') { if (arm('ocak')) yak_(d); if (arm('buz')) usut(d); }
  if (k.tur === 'agir' || k.tur === 'ozel') { if (!(d.buyT > G.t)) { d.buyT = G.t + .55; buyukDegdi(d, k); } if (k.tur === 'ozel' && o.silah === 'kargi' && damga('kn') && !d.boss && d.agirlik < 50) { d.kx = d.kz = 0; const x = o.x - d.x, z = o.z - d.z, u = hypot(x, z) || 1, g = max(0, u - 2) * 7; d.cekX = x / u * g; d.cekZ = z / u * g; } }
  if (arm('yuk')) { G.yukN = (G.yukN || 0) + 1; if (G.yukN % 6 === 0) { let e = d; const l = [d, ...yakin(d.x, d.z, 6, d)].slice(0, 3); l.forEach((q, i) => { S.simsek(i ? e.x : d.x, i ? 1.3 : 8, i ? e.z : d.z, q.x, 1.2, q.z, '#8fd8ff', .16); e = q; if (!q.oldu) hasarVer(q, 18 * arm('yuk'), { sersem: 6, tur: 'tanri', el: 'gok' }); }); cal('simsek', { v: .4 }); } }
}
function buyukDegdi(d, k) {
  if (arm('yanki')) { S.simsek(d.x, 11, d.z, d.x, .1, d.z, '#bfe8ff', .3); S.parla(d.x, 2, d.z, '#9fdcff', 110); S.halka(d.x, d.z, 2, '#8fd8ff', .3, .4); cal('simsek', { v: .6 }); for (const q of yakin(d.x, d.z, 1.9)) hasarVer(q, 22 * arm('yanki'), { sersem: 8, tur: 'tanri', el: 'gok' }); }
  if (arm('kor')) patla(d.x, d.z, 2.2, 18 * arm('kor')); if (arm('kirik') && !d.oldu && (d.yavasT > 0 || d.donT > 0)) { const s = 30 * arm('kirik'); coz(d); S.patlak(d.x, 1.2, d.z, '#cfc6ff', 1.4, .22); hasarVer(d, s, { tur: 'tanri', el: 'buz', sersem: 12 }); }
  if (!d.oldu && arm('yara')) yarala(d, 27 * arm('yara')); if (!d.oldu && arm('tutan')) kokle(d, 1.4 * arm('tutan'));
}
/** Bir vuruşun anı: tur hafif|agir|ozel, son üçlemenin sonu, ilk çok vuruşlunun ilki */
export function vurusOldu(v, tur, son, ha, ilk) {
  const o = G.o, x = o.x, z = o.z, yn = o.yn; if (son && arm('bicak')) mermiAt({ x: x + sin(yn) * .8, z: z + cos(yn) * .8, yn, hiz: 19, r: .85, omur: .5, y: 1.05, delici: 1, dost: 1, renk: '#c8f2f0', yassi: 1, hasar: 16 * arm('bicak'), sersem: 5, itme: 4, tur: 'tanri', el: 'yel' });
  if (son && o.silah === 'kilic' && damga('ca')) for (const a of [-.2, .2]) mermiAt({ x: x + sin(yn) * .7, z: z + cos(yn) * .7, yn: yn + a, hiz: 22, r: .6, omur: .42, y: 1.1, delici: 1, dost: 1, renk: '#9ff5ee', yassi: 1, hasar: 14, sersem: 6, itme: 3, tur: 'tanri' });
  if (tur === 'hafif' && o.silah === 'balta' && damga('dl')) { const a = x + sin(yn) * 1.5, b = z + cos(yn) * 1.5; S.halka(a, b, 2.3, '#ffcf8a', .3, .5); S.tozKalk(a, b, 5); for (const d of yakin(a, b, 2.2)) hasarVer(d, 9, { tur: 'tanri', el: 'yer', sersem: 7 }); }
  if (tur !== 'agir' || !ilk) return; const uz = o.s.menzil && o.hedef ? { x: o.hedef.x, z: o.hedef.z } : { x: x + sin(yn) * 2.2, z: z + cos(yn) * 2.2 };
  if (arm('diken')) { if (o.s.menzil) dikenHat(uz.x - sin(yn) * 2, uz.z - cos(yn) * 2, yn, 3.6, 20 * arm('diken')); else dikenHat(x, z, yn, 5, 20 * arm('diken')); }
  if (var_('volkan')) { G.alan.push({ tur: 'ates', x: uz.x, z: uz.z, r: 1.7, t: 0, bit: 3, ara: .5, n: 0, hasar: 12, lav: 1 }); S.catlak(uz.x, uz.z, 2.1, '#ff6a2a', 3); }
  if (arm('dag2') && (G.agirN = (G.agirN || 0) + 1) % 3 === 0) { S.sars(.5); dikenHalka(x, z, 3.6, 36 * arm('dag2')); yaz3(x, 2.8, z, 'Dağ uyandı', '#a6d46e', 19); }
  if (o.silah === 'kilic' && damga('kd')) setTimeoutK(.16, () => { if (G.o !== o || o.hal === 'ol') return; S.kesik(o.x, 1, o.z, o.yn, { a0: 2.1, a1: -2.1, r0: .8, r1: 3.3, s: .26, egZ: .25, r: '#ffd9a0' }); cal('savur2', { v: .5 }); for (const d of yakin(o.x + sin(o.yn) * .9, o.z + cos(o.yn) * .9, 2.5)) hasarVer(d, ha * .5, { x: d.x - o.x, z: d.z - o.z, tur: 'pence', agir: 1, itme: 5, sersem: 14, dur: .05 }); });
}
export function ozelBasladi() { const o = G.o; if (!arm('tac')) return; S.halka(o.x, o.z, 4.6, '#8fd8ff', .35, .4); for (const d of yakin(o.x, o.z, 4.5)) { S.simsek(o.x, 2.4, o.z, d.x, 1.2, d.z); hasarVer(d, 18 * arm('tac'), { tur: 'tanri', el: 'gok', sersem: 24 }); } cal('simsek', { v: .5 }); }
/** Kaçınma armağanı aynı düşmana üst üste değmez: süresi dolanlar */
export const kacinAra = () => acemi() ? tune.kacin_ara_acemi : tune.kacin_ara; const araGec = (l, ad) => l.filter(d => !(d[ad] > G.t) && (d[ad] = G.t + kacinAra()));
export function kacinBasladi() { const o = G.o; o.kacinT = 0; if (arm('kar')) { const l = araGec(yakin(o.x, o.z, 2.9), 'karB'); if (l.length) { S.halka(o.x, o.z, 3, '#b7a8ff', .35, .4); cal('buz', { v: .4 }); } for (const d of l) { hasarVer(d, 12 * arm('kar'), { tur: 'tanri', el: 'buz', sersem: 6 }); usut(d, 2); } } o.tipT = 0; }
export function kacinAdim(dt) { const o = G.o; if (var_('tipi') && (o.tipT -= dt) <= 0) { o.tipT = .11; G.alan.push({ tur: 'tipi', x: o.x, z: o.z, r: 1.1, t: 0, bit: 2.6, ara: .05, tek: 'tipiB', her: .5, n: 0, hasar: 7, el: 'buz', vurunca: d => { if (!(d.tipB > G.t)) { d.tipB = G.t + .6; usut(d); } } }); } }
export function kacinBitti() { const o = G.o; o.sonKac = G.t; if (arm('sarsak')) { const l = araGec(yakin(o.x, o.z, 2.6), 'sarB'); if (l.length) { S.halka(o.x, o.z, 2.8, '#a6d46e', .3, .5); S.tozKalk(o.x, o.z, 9); cal('yer', { v: .4, hiz: 1.2 }); } for (const d of l) hasarVer(d, 15 * arm('sarsak'), { tur: 'tanri', el: 'yer', sersem: 16, x: d.x - o.x, z: d.z - o.z }); } if (var_('firtina') && !(o.firT > G.t)) { const l = yakin(o.x, o.z, 7).slice(0, 2); for (const d of l) yildirim(d, 20, { sersem: 0 }); if (l.length) { o.firT = G.t + tune.adim_ara; cal('simsek', { v: .5 }); } } }
/** Vuruş değerken kaçındı */
export function tamKacti() { const o = G.o; yaz3(o.x, 2.6, o.z, 'Kıl payı', '#d5f6f5', 18); if (arm('golge')) { yavaslat(.5); o.golge = 1; o.f.flas(.05, .1, .12); cal('hazir', { v: .5 }); } }
export function karsiladi(d) { if (arm('isik')) iyiles(4 * arm('isik')); if (d && !d.oldu && arm('ayna')) { don(d, 1.8 * arm('ayna')); usut(d); } }
export function vuruldu() { const o = G.o; if (arm('tandir') && !(o.tanT > G.t)) { o.tanT = G.t + 2; patla(o.x, o.z, 3.1, 28 * arm('tandir')); } }
export function zirhKirildi() { const o = G.o; if (o.buzK) { o.buzK = 0; S.halka(o.x, o.z, 3.4, '#b7a8ff', .4, .4); cal('buz', { v: .55 }); for (const d of yakin(o.x, o.z, 3.4)) usut(d, 2); } }
export function kapiBasi() { const o = G.o; o.buzK = 0; if (arm('buzZ')) { o.kalkan = max(o.kalkan || 0, 12 * arm('buzZ')); o.kalkT = 1e9; o.buzK = 1; } o.tanT = 0; o.adimT = o.firT = 0; o.sonKac = -9; }
export function dusmanOldu(d, k) { if (!d.cagri && arm('kan')) iyiles(1.6 * arm('kan')); if (var_('kutlu') && k?.el === 'gok') iyiles(5); }
export function bitirdi() { if (var_('kardes')) { G.o.antT = 6; yaz3(G.o.x, 3.2, G.o.z, 'Ant kardeşliği', '#f3a6ff', 18); } }
export function sersemledi(d) { if (takimVar('yerana', 4) && !d.son) dikenHalka(d.x, d.z, 3, 28, d); }
/** Gök ya da ateş hasarı değdi: takımların dördüncü basamağı */
export function elDegdi(d, k, ha) { const el = k.el || (k.tur === 'patlama' ? 'ates' : ''); if (el === 'gok' && !k.sicra && takimVar('ulgen', 4)) { const e = yakin(d.x, d.z, 5, d)[0]; if (e) { S.simsek(d.x, 1.3, d.z, e.x, 1.2, e.z, '#8fd8ff', .1); hasarVer(e, ha * .5, { tur: 'tanri', el: 'gok', sicra: 1, sersem: 3 }); } } if (el === 'ates' && k.tur !== 'yanik' && takimVar('odana', 4)) yak_(d); }

// ---- Çağrılar ----
export const cagri = () => { for (const id in G.armagan) if (cagriMi(id)) return id; return null; }, cagriHazir = () => !!cagri() && G.o.cg >= tune.cagri;
export function cagriDol(n) { const o = G.o; if (!cagri() || o.cg >= tune.cagri) return; o.cg = min(tune.cagri, (o.cg || 0) + n * ustCagri() * tune.cagri / tune.cagri_dolum); if (o.cg >= tune.cagri) { cal('hazir', { v: .7, hiz: .8 }); const on = kayit.ozelN ||= {}; if ((on.cagri = (on.cagri || 0) + 1) <= 3) yaz3(o.x, 3, o.z, 'Çağrı hazır', '#ffe3a0', 18); } }
export function cagir() {
  const id = cagri(), o = G.o; if (!id || o.cg < tune.cagri) return false; o.cg = 0; const k = arm(id), r = { cUlgen: '#7fd0ff', cOdana: '#ff8a3a', cYelana: '#c8f2f0', cUmay: '#ffe9a8', cKizagan: '#ff5a4a', cAyaz: '#b7a8ff', cYerana: '#a6d46e' }[id]; G.istat.cagri = (G.istat.cagri || 0) + 1; G.olay('cagri', id);
  o.dok = max(o.dok, .7); yavaslat(.22); S.sars(.45); titret(45); cal('armagan', { v: .9 }); cal('ozel', { v: .8 }); S.halka(o.x, o.z, 5, r, .55, .5); S.parla(o.x, 2, o.z, r, 150); S.sac(o.x, 1, o.z, 34, { r, h: 6, yk: 8, o: .8, b: .16 }); yaz3(o.x, 3.1, o.z, ARMAGAN[id][1], r, 25); if (o.hal === 'serbest') o.f.oyna(HAREKET.karsiladi);
  if (id === 'cUlgen') for (let i = 0; i < 3; i++) setTimeoutK(.12 + i * .42, () => { const l = canliD().filter(d => !d.gizli); for (const d of l) yildirim(d, 26 * k, { sersem: 14 }); cal('simsek', { v: .8, hiz: ara(.9, 1.1) }); S.sars(.3); });
  if (id === 'cOdana') G.alan.push({ tur: 'halka', x: o.x, z: o.z, r: 3.2, t: 0, bit: 5, ara: .25, n: 0, hasar: 9 * k, el: 'ates', adim: a => { a.x = o.x; a.z = o.z; for (let i = 0; i < 3; i++) { const w = a.t * 5 + i * 2.09; S.zerre(a.x + sin(w) * 2.7, ara(.2, 1.4), a.z + cos(w) * 2.7, { r: random() < .5 ? '#ff7a2a' : '#ffc34d', vy: 2.4, g: -2, b: .3, o: .5 }); } } });
  if (id === 'cYelana') G.alan.push({ tur: 'kasirga', x: o.x + sin(o.yn) * 2, z: o.z + cos(o.yn) * 2, r: 2.3, t: 0, bit: 5.5, ara: .3, n: 0, hasar: 7.2 * k, el: 'yel', adim: (a, dt) => { const e = yakin(a.x, a.z, 30)[0]; if (e) { a.x = yak(a.x, e.x, 1.7, dt); a.z = yak(a.z, e.z, 1.7, dt); } for (const d of yakin(a.x, a.z, 4.5)) if (d.agirlik < 50) { const x = a.x - d.x, z = a.z - d.z, u = hypot(x, z) || 1; d.kx += x / u * 16 * dt / d.agirlik; d.kz += z / u * 16 * dt / d.agirlik; } for (let i = 0; i < 6; i++) { const h = random(), w = a.t * 11 + h * 9 + i * 1.05, q = .4 + h * 1.9; S.zerre(a.x + sin(w) * q, h * 4.6, a.z + cos(w) * q, { r: h < .4 ? '#9fd6d8' : '#e4fbf9', vx: cos(w) * 6, vz: -sin(w) * 6, vy: 1.4, g: 0, b: .24, o: .32 }); } if ((a.kT = (a.kT || 0) - dt) <= 0) { a.kT = .1; const h = random(), q = .8 + h * 1.7; S.kesik(a.x, .25 + h * 3.4, a.z, a.t * 9, { a0: 2.7, a1: -2.7, r0: q * .72, r1: q, r: '#bfeeec', s: .34 }); } if (random() < .5) S.duman(a.x + ara(-.8, .8), .2, a.z + ara(-.8, .8), { b: 1.1, vy: 1.5 }); } });
  if (id === 'cUmay') { iyiles(26 * k); o.dok = 3; o.kanatT = 3; cal('sal', { v: 1 }); }
  if (id === 'cKizagan') { o.boruT = 7; o.boruK = k; cal('kukre', { v: .6, hiz: 1.3 }); }
  if (id === 'cAyaz') { for (const d of canliD()) if (!d.gizli) { hasarVer(d, 34 * k, { tur: 'tanri', el: 'buz', sersem: 10 }); don(d, 2.2 * k); usut(d); } for (let i = 0; i < 40; i++) S.zerre(o.x + ara(-9, 9), ara(2, 7), o.z + ara(-7, 7), { r: '#e6e0ff', vy: -4, g: 0, b: .14, o: 1.2 }); cal('buz', { v: .9, hiz: .75 }); }
  if (id === 'cYerana') { const vur = new Set; for (let i = 0; i < 8; i++) dikenHat(o.x, o.z, o.yn + i * PI / 4, 6, 46 * k, d => { if (!vur.has(d)) { vur.add(d); kokle(d, 2.2); } }); S.sars(.6); S.catlak(o.x, o.z, 3.2, '#a6d46e', 3); }
  return true;
}

// ---- Her adım: korlar, süreler, dikenler ----
const korG = new T.IcosahedronGeometry(.2, 1), korM = new T.MeshBasicMaterial({ color: new T.Color('#ff9a3a').multiplyScalar(2.2) }); let korlar = null;
export function gucAdim(dt) {
  const o = G.o; for (const k of ['boruT', 'antT', 'kanatT']) if (o[k] > 0) o[k] -= dt; dikAdim(dt); for (const d of G.d) { donAdim(d); if (d.cekX || d.cekZ) { d.x += d.cekX * dt; d.z += d.cekZ * dt; const s = Math.exp(-7 * dt); d.cekX *= s; d.cekZ *= s; if (hypot(d.cekX, d.cekZ) < .3) d.cekX = d.cekZ = 0; } }
  if (o.boruT > 0 && random() < .5) S.zerre(o.x + ara(-.4, .4), ara(.2, 1.8), o.z + ara(-.4, .4), { r: '#ff5a4a', vy: 2, g: -1, b: .12, o: .4 }); if (o.antT > 0 && random() < .3) S.zerre(o.x + ara(-.4, .4), ara(.2, 1.8), o.z + ara(-.4, .4), { r: '#f3a6ff', vy: 2, g: -1, b: .11, o: .4 }); if (o.kanatT > 0) { const w = G.t * 6; for (const e of [0, PI]) S.zerre(o.x + sin(w + e), 1.1 + sin(w * .7) * .5, o.z + cos(w + e), { r: '#ffe9a8', vy: .6, g: 0, b: .16, o: .5 }); } if (o.buzK && o.kalkan > 0 && random() < .12) S.zerre(o.x + ara(-.5, .5), ara(.3, 1.8), o.z + ara(-.5, .5), { r: '#cfc6ff', vy: .4, g: 0, b: .1, o: .6 });
  const ac = arm('korlar') > 0 && o.hal !== 'ol'; if (!ac && !korlar) return; if (!korlar) { korlar = [0, 1].map(() => { const m = new T.Mesh(korG, korM); m.frustumCulled = false; S.sahne.add(m); return m; }); }
  korlar.forEach((m, i) => { m.visible = ac; if (!ac) return; const a = G.t * 3.6 + i * PI, x = o.x + sin(a) * 1.95, z = o.z + cos(a) * 1.95; m.position.set(x, 1, z); S.zerre(x, 1, z, { r: '#ff7a2a', b: .16, o: .28, g: -1 }); for (const d of yakin(x, z, .5)) if (!(d.korT > G.t)) { d.korT = G.t + .7; hasarVer(d, 7 * arm('korlar'), { tur: 'tanri', el: 'ates', sersem: 3 }); yak_(d); } });
}
/** Isınma: güçlerin malzemeleri bir kez çizilsin diye */
export function gucIsit() { const g = new T.Group(), b = new T.Mesh(buzG, buzM); g.add(b, new T.Mesh(korG, korM)); if (!dik) dikKur(); dik.m.visible = true; return g; }
/** Oda boşalırken: dikenler ve korlar saklanır */
export function gucTemizle() { for (const d of G.d) coz(d, 1); if (dik) { for (const q of dik.l) q.t = 9; dik.m.visible = false; } if (korlar) for (const m of korlar) m.visible = false; const o = G.o; if (o) { o.boruT = o.antT = o.kanatT = 0; } }
