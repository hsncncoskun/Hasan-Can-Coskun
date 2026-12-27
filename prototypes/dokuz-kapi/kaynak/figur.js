// PROTOTYPE - NOT FOR PRODUCTION
// Modeller ve eklemli figürler
import { T, sin, cos, min, max, sik, yum, kar, PI, exp } from './cekirdek.js';
// Paket: varlik1.js … varlikN.js içindeki parçalar birleşir. Her model: köşe, üçgen, eklem, renk ve kabartma dokusu
const GEO = new Map(), DOK = new Map(); let dv, ham, BAS = [], taban = 0;
export async function varlikYukle(ilerle) {
  const p = globalThis.VARLIK || []; let n = 0; const l = p.map(b => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); n += u.length; return u; }); globalThis.VARLIK = null; ham = new Uint8Array(n); n = 0; for (const u of l) { ham.set(u, n); n += u.length; }
  dv = new DataView(ham.buffer); const hb = dv.getUint32(0, true); BAS = JSON.parse(new TextDecoder().decode(ham.subarray(4, 4 + hb))); taban = 4 + hb; ilerle?.(1);
}
export const bilgi = ad => BAS.find(m => m.ad === ad);
// Dokular diyar diyar açılır: listede olmayanın belleği bırakılır, dosyası pakette durur. Doku nesnesi hep aynı kalır, malzemeler bozulmaz
const BOS = (() => { const k = document.createElement('canvas'); k.width = k.height = 1; const c = k.getContext('2d'); c.fillStyle = '#80807f'; c.fillRect(0, 0, 1, 1); return k; })(); export const gecDoku = [];
function dokuAc(ad) { if (DOK.has(ad)) return DOK.get(ad); const m = BAS.find(x => x.ad === ad); if (!m?.t) return; const l = m.t.map((_, i) => { const t = new T.Texture(BOS); t.flipY = false; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.colorSpace = i ? T.NoColorSpace : T.SRGBColorSpace; t.anisotropy = i ? 1 : 4; if (m.tk) t.wrapS = t.wrapT = T.RepeatWrapping; t.needsUpdate = true; return t; }); l.is = null; l.var = false; DOK.set(ad, l); return l; }
function coz(ad) { const l = dokuAc(ad); if (!l) return; l.iste = true; return l.is ||= Promise.all(BAS.find(x => x.ad === ad).t.map(([o, u]) => createImageBitmap(new Blob([ham.subarray(taban + o, taban + o + u)], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }))).then(r => { l.is = null; if (!l.iste) { for (const b of r) b.close(); return; } r.forEach((b, i) => { l[i].dispose(); l[i].image = b; l[i].needsUpdate = true; }); l.var = true; }, e => { l.is = null; throw e; }); }
/** Verilen modellerin dokularını açar ve ekran kartına yollar, ötekileri bırakır */
export async function dokuHazirla(adlar, cizer, ilerle) {
  const ist = new Set(adlar); for (const [ad, l] of DOK) if (!ist.has(ad)) { l.iste = false; if (l.var) { l.var = false; l.forEach(t => { const b = t.image; t.dispose(); t.image = BOS; t.needsUpdate = true; b.close?.(); }); } }
  let n = 0; const y = [...ist].filter(ad => BAS.find(m => m.ad === ad)?.t && !DOK.get(ad)?.var); await Promise.all([0, 1, 2, 3].map(async (_, k) => { for (let i = k; i < y.length; i += 4) { await coz(y[i]); const l = DOK.get(y[i]); if (l.var) for (const t of l) { cizer.initTexture(t); t.image.close?.(); } ilerle?.(++n / y.length); } }));
}
/** Bağlantı kopunca karttaki dokular gider: açık olanlar paketten yeniden açılır */
export async function dokuYenile(cizer) { const l = [...DOK].filter(([, l]) => l.var).map(([ad, l]) => { l.var = false; l.forEach(t => { t.dispose(); t.image = BOS; t.needsUpdate = true; }); return ad; }); if (l.length) await dokuHazirla(l, cizer); }
let isinma = false; export const isinmaKur = v => isinma = v;
export const dokular = ad => { const l = dokuAc(ad); if (l && !l.var && !l.is && !isinma) { gecDoku.push(ad); coz(ad); } return l; };
export function geo(ad) {
  if (GEO.has(ad)) return GEO.get(ad); const m = bilgi(ad); if (!m) throw Error('model yok: ' + ad); let o = taban + m.o; const V = m.v, al = (T_, n, c, nor) => { const a = new T_(ham.buffer.slice(o, o + V * n * T_.BYTES_PER_ELEMENT)); o += a.byteLength; return new T.BufferAttribute(a, n, nor); }, g = new T.BufferGeometry();
  const q = new Int16Array(ham.buffer.slice(o, o + V * 8)); o += V * 8; const p = new Float32Array(V * 3); for (let i = 0; i < V; i++) for (let k = 0; k < 3; k++) p[i * 3 + k] = q[i * 4 + k] / 32767 * m.m; g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', al(Int8Array, 4, 0, true)); if (m.t) g.setAttribute('uv', al(Uint16Array, 2, 0, true)); else g.setAttribute('renk', al(Uint8Array, 4, 0, true));
  if (m.e) { g.setAttribute('skinIndex', al(Uint8Array, 4, 0, false)); g.setAttribute('skinWeight', al(Uint8Array, 4, 0, true)); } g.setIndex(new T.BufferAttribute(new Uint16Array(ham.buffer.slice(o, o + m.i * 2)), 1)); g.computeBoundingSphere(); GEO.set(ad, g); return g;
}
// Tek malzeme ailesi: boyalı doku, kabartma, ışıyan parça, kenar ışığı, vuruş parlaması, eriyerek yok olma
export const ORTAK = { uZam: { value: 0 }, uKenar: { value: new T.Color('#5a7fb0') } };
export function malzeme(ad, o = {}) {
  const d = dokular(ad), m = new T.MeshStandardMaterial({ roughness: o.puruz ?? .62, metalness: 0, ...(d ? { map: d[0], normalMap: d[1] } : {}), ...o.m }); const u = m.userData.u = o.u || { uFlas: { value: new T.Color(0, 0, 0) }, uIsi: { value: o.isi ?? 1.6 }, uEri: { value: 0 }, uKG: { value: o.kenar ?? .5 }, uTon: { value: new T.Color(1, 1, 1) } };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u, ORTAK);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n#ifndef USE_MAP\nattribute vec4 renk; varying vec4 vRenk;\n#endif\nvarying vec3 vYer;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvYer = position;\n#ifndef USE_MAP\nvRenk = renk;\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      #ifndef USE_MAP
      varying vec4 vRenk;
      #endif
      varying vec3 vYer; uniform vec3 uFlas, uKenar, uTon; uniform float uIsi, uEri, uKG, uZam; vec3 kr; float isik_ = 0.; float er = 1.;
      float hs(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float gr(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(hs(i), hs(i + vec3(1, 0, 0)), f.x), mix(hs(i + vec3(0, 1, 0)), hs(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(hs(i + vec3(0, 0, 1)), hs(i + vec3(1, 0, 1)), f.x), mix(hs(i + vec3(0, 1, 1)), hs(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`)
      .replace('#include <map_fragment>', `
      #ifdef USE_MAP
      kr = texture2D(map, vMapUv).rgb;
      #else
      kr = pow(vRenk.rgb, vec3(2.2)); isik_ = vRenk.a;
      #endif
      diffuseColor.rgb *= kr * uTon;
#ifdef USE_ALPHATEST
diffuseColor.a *= texture2D(map, vMapUv).a;
#endif
 if (uEri > 0.) { er = gr(vYer * 7.) - uEri * 1.08; if (er < 0.) discard; }`)
      .replace('#include <normal_fragment_maps>', `
      #ifdef USE_NORMALMAP_TANGENTSPACE
      vec3 kb = texture2D(normalMap, vNormalMapUv).xyz; isik_ = kb.z; vec3 mapN = vec3(kb.xy * 2. - 1., 0.); mapN.xy *= normalScale; mapN.z = sqrt(max(.05, 1. - dot(mapN.xy, mapN.xy))); vec3 yn = tbn * mapN; float yu = dot(yn, yn); normal = yu > 1e-6 ? yn * inversesqrt(yu) : normalize(vViewPosition);
      #endif`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughness * (1.25 - .5 * smoothstep(.08, .7, dot(kr, vec3(.33))));')
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance += kr * isik_ * uIsi + uFlas; if (uEri > 0. && er < .09) totalEmissiveRadiance += vec3(1.9, 1.1, .28) * (1. - er / .09);
      float kn = 1. - abs(dot(normal, normalize(vViewPosition))); totalEmissiveRadiance += uKenar * (kn * kn * kn) * uKG * (.3 + kr * 1.4) * (.55 + .45 * normal.y);`); };
  m.customProgramCacheKey = () => 'dk2'; return m;
}
const DMAL = new Map(); export const duz = ad => { dokular(ad); if (!DMAL.has(ad)) DMAL.set(ad, malzeme(ad, { kenar: .22, isi: 1.7, puruz: .72 })); return DMAL.get(ad); };
export function esya(ad, o = {}) { const m = new T.Mesh(geo(ad), o.mal || duz(ad)); m.castShadow = o.golge !== false; m.receiveShadow = true; if (o.s) m.scale.setScalar(o.s); return m; }

// ---- Eklemli figür ----
const EK = ['kalca', 'govde', 'bas', 'kolUL', 'kolAL', 'kolUR', 'kolAR', 'bacUL', 'bacAL', 'bacUR', 'bacAR', 'pel', 'pel2', 'sil', 'silL', 'yer'], NE = EK.length, E3 = NE * 3, IX = Object.fromEntries(EK.map((a, i) => [a, i * 3]));
export function poz(o) { const p = { v: new Float32Array(E3), var: new Uint8Array(NE) }; for (const k in o) { const i = IX[k]; if (i === undefined) throw Error('eklem yok: ' + k); p.v.set(o[k], i); p.var[i / 3] = 1; } return p; }
/** Hareket: [[zaman, {eklem: [x,y,z]}, eğri?]...]; eğri: 0 yumuşak, 1 hızlanan (vuruş), 2 yavaşlayan */
export function hareket(kareler) { let son = {}; const k = kareler.map(([t, p, e = 0]) => { son = { ...son, ...p }; return { t, e, p: poz(son) }; }); k.sure = k[k.length - 1].t; for (const a of k) for (let j = 0; j < NE; j++) if (k.some(b => b.p.var[j])) a.p.var[j] = 1; return k; }
/** Sağı sola çevrilmiş hareket */
const AYNA = EK.map(a => EK.indexOf(/[UA]L$/.test(a) ? a.slice(0, -1) + 'R' : /[UA]R$/.test(a) ? a.slice(0, -1) + 'L' : a));
export function ayna(h) { const k = h.map(q => { const v = new Float32Array(E3), w = new Uint8Array(NE); for (let i = 0; i < NE; i++) { const j = AYNA[i], y = EK[i] === 'yer' ? -1 : 1; v[i * 3] = q.p.v[j * 3] * y; v[i * 3 + 1] = -q.p.v[j * 3 + 1] * y; v[i * 3 + 2] = -q.p.v[j * 3 + 2] * y; w[i] = q.p.var[j]; } return { ...q, p: { v, var: w } }; }); k.sure = h.sure; return k; }
// Ayak altı yumuşak gölge: figür yere basar
const golgeG = new T.PlaneGeometry(2, 2).rotateX(-PI / 2), golgeM = new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, vertexShader: 'varying vec2 v; void main() { v = uv - .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 v; void main() { float a = 1. - smoothstep(0., .5, length(v)); gl_FragColor = vec4(0., 0., .01, a * a * .72); }' }), GBOY = { aybars: .78, cor: .85, yek: .62, al: .8, arcura: 1.35, kormos: .8, tepegoz: 2.2, erlik: 1.35, umay: .85, kam: 1.05, barak: 1.1, konc: 1.3, kiynak: .8, bekci: .85, golge: .85, yelbegen: 2., temir: 1.7, altin: 1.3, ayca: .5, cerci: .85 };
const EGRI = [yum, t => t * t * t * .65 + t * .35, t => 1 - (1 - t) ** 3], gec = new Float32Array(E3);
export class Figur {
  constructor(ad, o = {}) {
    this.ad = ad; const m = bilgi(ad), g = geo(ad); this.kok = new T.Group(); this.mal = malzeme(ad, { kenar: o.kenar ?? .75, isi: o.isi }); this.sm = {}; this.u = this.mal.userData.u; this.b = {}; const bs = m.e.map(([a, p, x, y, z]) => { const b = new T.Bone(); b.name = a; this.b[a] = b; b.d = [x, y, z]; return b; });
    m.e.forEach(([a, p, x, y, z], i) => { const q = p < 0 ? [0, 0, 0] : bs[p].d; bs[i].position.set(x - q[0], y - q[1], z - q[2]); bs[i].ilk = bs[i].position.clone(); if (p >= 0) bs[p].add(bs[i]); });
    this.ag = new T.SkinnedMesh(g, this.mal); this.ag.add(bs[0]); this.ag.castShadow = true; this.ag.receiveShadow = true; this.ag.frustumCulled = false; this.ag.updateMatrixWorld(true); this.ag.bind(new T.Skeleton(bs)); this.kok.add(this.ag); this.kok.scale.setScalar(this.s = o.s || 1); if (!m.golgesiz) { const b = GBOY[ad] || .7, q = new T.Mesh(golgeG, golgeM); q.scale.set(b, 1, b); q.position.y = .028; q.renderOrder = 1; this.kok.add(q); }
    this.p = new Float32Array(E3); this.taban = new Float32Array(E3); this.zam = Math.random() * 9; this.faz = 0; this.hiz = 0; this.har = null; this.ht = 0; this.agirlik = 0; this.yuru = o.yuru || {}; this.dur = o.dur ? poz(o.dur) : null; this.kosu = o.kosu ? poz(o.kosu) : null; this.sal = 0; this.tut = {}; this.titre = 0;
  }
  /** Eline silah ver. el: 'R' ya da 'L'; elin eklem uzayındaki yeri otomatik (kol ucunun altı) */
  silahTak(ad, el = 'R', uz = .32, s = 1) { uz = bilgi(this.ad).el?.[el] || uz; const b = this.b['kolA' + el], y = el === 'R' ? 'sil' : 'silL'; if (this.tut[y]) this.tut[y].g.removeFromParent(); if (!ad) { delete this.tut[y]; return; } const g = new T.Group(), a = new T.Mesh(geo(ad), this.sm[ad] ||= malzeme(ad, { u: this.u, puruz: .42 })); a.castShadow = true; a.scale.setScalar(s); a.rotation.x = PI / 2; g.position.set(0, -uz, .02); g.add(a); b.add(g); this.tut[y] = { g, a, ad, boy: s }; return this.tut[y]; }
  oyna(h, hizi = 1, bas = 0) { this.har = h; this.ht = bas; this.hh = hizi; this.eski = this.p.slice(); this.gecis = 0; }
  birak() { if (this.har) { this.har = null; this.eski = this.p.slice(); this.gecis = 0; } }
  adimla(dt, hiz = 0) {
    this.zam += dt; this.hiz += (hiz - this.hiz) * (1 - exp(-12 * dt)); const t = this.taban, y = this.yuru, k = min(1, this.hiz / (y.tam || 4)), adim = y.adim || 1.5; this.faz += dt * this.hiz / adim * PI; const f = this.faz, n = sin(this.zam * (y.nefes || 2.1)) * .035; t.fill(0);
    if (this.dur) for (let i = 0; i < E3; i++) t[i] = kar(this.dur.v[i], (this.kosu || this.dur).v[i], k);
    const s = sin(f), c = cos(f), b = (y.bacak ?? .85) * k, kl = (y.kol ?? .5) * k; t[IX.bacUL] += -s * b; t[IX.bacUR] += s * b; t[IX.bacAL] += max(0, c) * b * 1.3 + .08 * k; t[IX.bacAR] += max(0, -c) * b * 1.3 + .08 * k; t[IX.kolUL] += s * kl; t[IX.kolUR] += -s * kl * (y.sag ?? .45); t[IX.govde] += n + (y.egil ?? .14) * k; t[IX.govde + 1] += s * .12 * k; t[IX.bas] -= n * .6 + (y.egil ?? .14) * k * .7; t[IX.kolUL + 2] += .02 + n; t[IX.kolUR + 2] -= .02 + n;
    t[IX.yer + 1] += Math.abs(c) * (y.zipla ?? .07) * k + (y.yuz ? sin(this.zam * 1.7) * y.yuz : 0); t[IX.pel] += .12 + k * .55 + sin(this.zam * 3.1) * (.04 + k * .06); t[IX.pel2] += .06 + k * .3 + sin(this.zam * 3.1 - 1.1) * (.06 + k * .1);
    let h = null; if (this.har) { this.ht += dt * this.hh; const K = this.har; if (this.ht >= K.sure && !K.kal) this.birak(); else { let i = 0; while (i < K.length - 2 && K[i + 1].t <= this.ht) i++; const A = K[i], B = K[i + 1] || A, q = B.t > A.t ? EGRI[B.e](sik((this.ht - A.t) / (B.t - A.t))) : 1; for (let j = 0; j < E3; j++) gec[j] = K[0].p.var[j / 3 | 0] ? kar(A.p.v[j], B.p.v[j], q) : t[j]; h = gec; } }
    const H = h || t; if (this.gecis !== undefined && this.gecis < 1) { this.gecis = min(1, this.gecis + dt / (h ? .06 : .16)); const q = yum(this.gecis); for (let j = 0; j < E3; j++) this.p[j] = kar(this.eski[j], H[j], q); } else this.p.set(H);
    this.uygula(); if (this.pel) this.pel.adim(dt);
  }
  uygula() { const p = this.p, tt = this.titre; for (const a in this.b) { const i = IX[a]; this.b[a].rotation.set(p[i], p[i + 1], p[i + 2]); } const y = IX.yer; const k = this.b.kalca; k.position.set(k.ilk.x + p[y] + (tt ? (Math.random() - .5) * tt : 0), k.ilk.y + p[y + 1], k.ilk.z + p[y + 2] + (tt ? (Math.random() - .5) * tt : 0)); for (const a of ['sil', 'silL']) if (this.tut[a]) { const i = IX[a]; this.tut[a].g.rotation.set(p[i], p[i + 1], p[i + 2]); } }
  uc(v, z = 1, el = 'sil') { const a = this.tut[el]; if (a) { a.a.updateWorldMatrix(true, false); return v.set(0, z, 0).applyMatrix4(a.a.matrixWorld); } const b = this.b.kolAR || this.b.kalca; b.updateWorldMatrix(true, false); return v.set(0, -.6, 0).applyMatrix4(b.matrixWorld); }
  flas(r, g, b) { this.u.uFlas.value.setRGB(r, g, b); }
  birakBellek() { this.pel?.sil(); this.kok.removeFromParent(); this.mal.dispose(); for (const k in this.sm) this.sm[k].dispose(); this.ag.skeleton.dispose(); }
}
