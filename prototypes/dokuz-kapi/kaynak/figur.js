// PROTOTYPE - NOT FOR PRODUCTION
// Modeller ve eklemli figürler
import { T, sin, cos, min, max, sik, yum, kar, PI, exp } from './cekirdek.js';
import veri from './modeller.bin';
const dv = new DataView(veri.buffer, veri.byteOffset, veri.byteLength), hb = dv.getUint32(0, true), BAS = JSON.parse(new TextDecoder().decode(veri.subarray(4, 4 + hb))), GEO = new Map();
{ let o = 4 + hb; for (const m of BAS) { m.o = o; o += m.v * 12 + m.i * 2 + (m.i * 2 % 4 ? 4 - m.i * 2 % 4 : 0); } }
export const bilgi = ad => BAS.find(m => m.ad === ad);
export function geo(ad) {
  if (GEO.has(ad)) return GEO.get(ad); const m = bilgi(ad); if (!m) throw Error('model yok: ' + ad);
  const g = new T.BufferGeometry(), p = new Float32Array(m.v * 3), r = new Uint8Array(m.v * 4), si = new Uint8Array(m.v * 4), sw = new Uint8Array(m.v * 4), ix = new Uint16Array(m.i), c = m.o + m.v * 8, i0 = c + m.v * 4;
  for (let i = 0; i < m.v; i++) { for (let k = 0; k < 3; k++) p[i * 3 + k] = dv.getInt16(m.o + i * 8 + k * 2, true) / 32767 * m.m; si[i * 4] = dv.getInt16(m.o + i * 8 + 6, true); sw[i * 4] = 255; for (let k = 0; k < 4; k++) r[i * 4 + k] = dv.getUint8(c + i * 4 + k); }
  for (let i = 0; i < m.i; i++) ix[i] = dv.getUint16(i0 + i * 2, true);
  g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('renk', new T.BufferAttribute(r, 4, true)); g.setIndex(new T.BufferAttribute(ix, 1));
  if (m.e.length > 1) { g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4, true)); }
  g.computeBoundingSphere(); GEO.set(ad, g); return g;
}
// Tek malzeme ailesi: köşe rengi, kenar ışığı, ışıyan parça, vuruş parlaması, eriyerek yok olma
export const ORTAK = { uZam: { value: 0 }, uKenar: { value: new T.Color('#5a7fb0') } };
export function malzeme(o = {}) {
  const m = new T.MeshLambertMaterial({ flatShading: true, ...o.m }); const u = m.userData.u = { uFlas: { value: new T.Color(0, 0, 0) }, uIsi: { value: o.isi ?? 1.6 }, uEri: { value: 0 }, uKG: { value: o.kenar ?? .5 }, uTon: { value: new T.Color(1, 1, 1) } };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u, ORTAK);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 renk; varying vec4 vRenk; varying vec3 vYer;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRenk = renk; vYer = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec4 vRenk; varying vec3 vYer; uniform vec3 uFlas, uKenar, uTon; uniform float uIsi, uEri, uKG, uZam;
      float hs(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float gr(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(hs(i), hs(i + vec3(1, 0, 0)), f.x), mix(hs(i + vec3(0, 1, 0)), hs(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(hs(i + vec3(0, 0, 1)), hs(i + vec3(1, 0, 1)), f.x), mix(hs(i + vec3(0, 1, 1)), hs(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`)
      .replace('#include <color_fragment>', `vec3 kr = pow(vRenk.rgb, vec3(2.2)); diffuseColor.rgb *= kr * uTon;
      float er = 1.; if (uEri > 0.) { er = gr(vYer * 7.) - uEri * 1.08; if (er < 0.) discard; }`)
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance += kr * vRenk.a * uIsi + uFlas; if (uEri > 0. && er < .09) totalEmissiveRadiance += vec3(1.9, 1.1, .28) * (1. - er / .09);
      float kn = 1. - abs(dot(normalize(normal), normalize(vViewPosition))); totalEmissiveRadiance += uKenar * (kn * kn * kn) * uKG * (.35 + kr * 1.6);`); };
  m.customProgramCacheKey = () => 'dk1'; return m;
}
export const DUZ = malzeme({ kenar: .18, isi: 1.5 });
export function esya(ad, o = {}) { const m = new T.Mesh(geo(ad), o.mal || DUZ); m.castShadow = o.golge !== false; m.receiveShadow = true; if (o.s) m.scale.setScalar(o.s); return m; }

// ---- Eklemli figür ----
const EK = ['kalca', 'govde', 'bas', 'kolUL', 'kolAL', 'kolUR', 'kolAR', 'bacUL', 'bacAL', 'bacUR', 'bacAR', 'pel', 'pel2', 'sil', 'silL', 'yer'], NE = EK.length, E3 = NE * 3, IX = Object.fromEntries(EK.map((a, i) => [a, i * 3]));
export function poz(o) { const p = { v: new Float32Array(E3), var: new Uint8Array(NE) }; for (const k in o) { const i = IX[k]; if (i === undefined) throw Error('eklem yok: ' + k); p.v.set(o[k], i); p.var[i / 3] = 1; } return p; }
/** Hareket: [[zaman, {eklem: [x,y,z]}, eğri?]...]; eğri: 0 yumuşak, 1 hızlanan (vuruş), 2 yavaşlayan */
export function hareket(kareler) { let son = {}; const k = kareler.map(([t, p, e = 0]) => { son = { ...son, ...p }; return { t, e, p: poz(son) }; }); k.sure = k[k.length - 1].t; for (const a of k) for (let j = 0; j < NE; j++) if (k.some(b => b.p.var[j])) a.p.var[j] = 1; return k; }
const EGRI = [yum, t => t * t * t * .65 + t * .35, t => 1 - (1 - t) ** 3], gec = new Float32Array(E3);
export class Figur {
  constructor(ad, o = {}) {
    this.ad = ad; const m = bilgi(ad), g = geo(ad); this.kok = new T.Group(); this.mal = malzeme({ kenar: o.kenar ?? .75, isi: o.isi }); this.u = this.mal.userData.u; this.b = {}; const bs = m.e.map(([a, p, x, y, z]) => { const b = new T.Bone(); b.name = a; this.b[a] = b; b.d = [x, y, z]; return b; });
    m.e.forEach(([a, p, x, y, z], i) => { const q = p < 0 ? [0, 0, 0] : bs[p].d; bs[i].position.set(x - q[0], y - q[1], z - q[2]); bs[i].ilk = bs[i].position.clone(); if (p >= 0) bs[p].add(bs[i]); });
    this.ag = new T.SkinnedMesh(g, this.mal); this.ag.add(bs[0]); this.ag.castShadow = true; this.ag.receiveShadow = true; this.ag.frustumCulled = false; this.ag.updateMatrixWorld(true); this.ag.bind(new T.Skeleton(bs)); this.kok.add(this.ag); this.kok.scale.setScalar(this.s = o.s || 1);
    this.p = new Float32Array(E3); this.taban = new Float32Array(E3); this.zam = Math.random() * 9; this.faz = 0; this.hiz = 0; this.har = null; this.ht = 0; this.agirlik = 0; this.yuru = o.yuru || {}; this.dur = o.dur ? poz(o.dur) : null; this.kosu = o.kosu ? poz(o.kosu) : null; this.sal = 0; this.tut = {}; this.titre = 0;
  }
  /** Eline silah ver. el: 'R' ya da 'L'; elin eklem uzayındaki yeri otomatik (kol ucunun altı) */
  silahTak(ad, el = 'R', uz = .32, s = 1) { const b = this.b['kolA' + el], y = el === 'R' ? 'sil' : 'silL'; if (this.tut[y]) this.tut[y].g.removeFromParent(); if (!ad) { delete this.tut[y]; return; } const g = new T.Group(), a = new T.Mesh(geo(ad), this.mal); a.castShadow = true; a.scale.setScalar(s); a.rotation.x = PI / 2; g.position.set(0, -uz, .02); g.add(a); b.add(g); this.tut[y] = { g, a, ad, boy: s }; return this.tut[y]; }
  oyna(h, hizi = 1, bas = 0) { this.har = h; this.ht = bas; this.hh = hizi; this.eski = this.p.slice(); this.gecis = 0; }
  birak() { if (this.har) { this.har = null; this.eski = this.p.slice(); this.gecis = 0; } }
  adimla(dt, hiz = 0) {
    this.zam += dt; this.hiz += (hiz - this.hiz) * (1 - exp(-12 * dt)); const t = this.taban, y = this.yuru, k = min(1, this.hiz / (y.tam || 4)), adim = y.adim || 1.5; this.faz += dt * this.hiz / adim * PI; const f = this.faz, n = sin(this.zam * (y.nefes || 2.1)) * .035; t.fill(0);
    if (this.dur) for (let i = 0; i < E3; i++) t[i] = kar(this.dur.v[i], (this.kosu || this.dur).v[i], k);
    const s = sin(f), c = cos(f), b = (y.bacak ?? .85) * k, kl = (y.kol ?? .5) * k; t[IX.bacUL] += -s * b; t[IX.bacUR] += s * b; t[IX.bacAL] += max(0, c) * b * 1.3 + .08 * k; t[IX.bacAR] += max(0, -c) * b * 1.3 + .08 * k; t[IX.kolUL] += s * kl; t[IX.kolUR] += -s * kl * (y.sag ?? .45); t[IX.govde] += n + (y.egil ?? .14) * k; t[IX.govde + 1] += s * .12 * k; t[IX.bas] -= n * .6 + (y.egil ?? .14) * k * .7; t[IX.kolUL + 2] += .02 + n; t[IX.kolUR + 2] -= .02 + n;
    t[IX.yer + 1] += Math.abs(c) * (y.zipla ?? .07) * k + (y.yuz ? sin(this.zam * 1.7) * y.yuz : 0); t[IX.pel] += .12 + k * .55 + sin(this.zam * 3.1) * (.04 + k * .06); t[IX.pel2] += .06 + k * .3 + sin(this.zam * 3.1 - 1.1) * (.06 + k * .1);
    let h = null; if (this.har) { this.ht += dt * this.hh; const K = this.har; if (this.ht >= K.sure && !K.kal) this.birak(); else { let i = 0; while (i < K.length - 2 && K[i + 1].t <= this.ht) i++; const A = K[i], B = K[i + 1] || A, q = B.t > A.t ? EGRI[B.e](sik((this.ht - A.t) / (B.t - A.t))) : 1; for (let j = 0; j < E3; j++) gec[j] = K[0].p.var[j / 3 | 0] ? kar(A.p.v[j], B.p.v[j], q) : t[j]; h = gec; } }
    const H = h || t; if (this.gecis !== undefined && this.gecis < 1) { this.gecis = min(1, this.gecis + dt / (h ? .06 : .16)); const q = yum(this.gecis); for (let j = 0; j < E3; j++) this.p[j] = kar(this.eski[j], H[j], q); } else this.p.set(H);
    this.uygula();
  }
  uygula() { const p = this.p, tt = this.titre; for (const a in this.b) { const i = IX[a]; this.b[a].rotation.set(p[i], p[i + 1], p[i + 2]); } const y = IX.yer; const k = this.b.kalca; k.position.set(k.ilk.x + p[y] + (tt ? (Math.random() - .5) * tt : 0), k.ilk.y + p[y + 1], k.ilk.z + p[y + 2] + (tt ? (Math.random() - .5) * tt : 0)); for (const a of ['sil', 'silL']) if (this.tut[a]) { const i = IX[a]; this.tut[a].g.rotation.set(p[i], p[i + 1], p[i + 2]); } }
  uc(v, z = 1, el = 'sil') { const a = this.tut[el]; if (a) { a.a.updateWorldMatrix(true, false); return v.set(0, z, 0).applyMatrix4(a.a.matrixWorld); } const b = this.b.kolAR || this.b.kalca; b.updateWorldMatrix(true, false); return v.set(0, -.6, 0).applyMatrix4(b.matrixWorld); }
  flas(r, g, b) { this.u.uFlas.value.setRGB(r, g, b); }
  birakBellek() { this.kok.removeFromParent(); this.mal.dispose(); this.ag.skeleton.dispose(); }
}
