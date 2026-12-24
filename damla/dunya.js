// Damla: ana ekrandaki ada ve beş bölüm
import { T, V, M, sahne, kamera, hava, arazi, suYuzeyi, koy, tek, hamur, duz, sac, Damla, sik, kar, yum, yak, ara, gurul, zaman } from './sahne.js';
import C from './config.js';
const { PI, sin, cos, abs, hypot, max, min, floor, random } = Math;
let tohum = 1; const rs = (a = 1, b) => { tohum = (tohum * 16807) % 2147483647; const r = tohum / 2147483647; return b === undefined ? r * a : a + r * (b - a); };
const HAVA = {
  deniz: { ust: 0x2f9be8, ufuk: 0xbfeeff, alt: 0x7fd8ee, yer: 0x7fd0d8, isik: 0xfff0cf, yon: [-.5, .8, .5] },
  bulut: { ust: 0x4a90ea, ufuk: 0xffd9c4, alt: 0xbfe0f2, yer: 0xffd0c0, isik: 0xffe2b8, yon: [-.6, .65, .5], sis: [50, 150] },
  soguk: { ust: 0x3f6fc0, ufuk: 0xcfe2fb, alt: 0xaecbec, yer: 0xaebfe6, isik: 0xeaf2ff, yon: [-.5, .7, .4], sis: [35, 120], guc: 2.2, dolgu: 2.6 },
  dag: { ust: 0x3d86e0, ufuk: 0xd8ecff, alt: 0xb8d4f4, yer: 0xa9c0ea, isik: 0xfff2dc, yon: [-.3, .85, .45], sis: [50, 150], guc: 2.6, dolgu: 2.25 },
  orman: { ust: 0x49aee0, ufuk: 0xe6f6c9, alt: 0xbfe39a, yer: 0x7fb060, isik: 0xffeab8, yon: [-.6, .75, .35], sis: [38, 105] },
  nehir: { ust: 0x3b8fe0, ufuk: 0xffe3b0, alt: 0xf3d9a0, yer: 0x96b86a, isik: 0xffe0a0, yon: [-.7, .55, .3], sis: [45, 135] },
};

// ---- Ortak parçalar ----
const solgunM = hamur.clone(); solgunM.color.set(0x9a8a72); solgunM.onBeforeCompile = () => {};
/** Susamış çiçek: su değince açar */
class Cicek {
  constructor(g, x, y, z, tip, boy = 1.5) {
    this.x = x; this.z = z; this.y = y; this.boy = boy; this.k = 0; this.acik = false; this.g = new T.Group(); this.g.position.set(x, y, z); this.g.rotation.y = rs(-.3, .3);
    this.sap = tek(this.g, 'cicek_sap'); this.bas = tek(null, tip); this.bas.material = solgunM; this.kafa = new T.Group(); this.kafa.position.y = .78; this.kafa.add(this.bas); this.sap.add(this.kafa); this.f = rs(6); this.adim(0, 0); g.add(this.g);
  }
  ac(o) { if (this.acik) return; this.acik = true; this.v = 0; this.bas.material = hamur; o.efekt('cicek'); sac(16, this.x, this.y + this.boy, this.z, { r: .4, v: [0, 2.5, 0], sv: 2, omur: 1.2, b: [.3, .05], renk: [0xff8fb3, 0xffcf3f, 0xffffff], yc: 3 }); }
  adim(dt, t) {
    if (this.acik) { this.v = (this.v || 0) + ((1 - this.k) * 90 - (this.v || 0) * 8) * dt; this.k += this.v * dt; }
    const k = this.k, s = max(.05, kar(.62, 1, k)) * this.boy; this.sap.scale.setScalar(s); this.sap.rotation.z = kar(.55, 0, k) + sin(t * 1.7 + this.f) * .05; this.kafa.rotation.set(kar(.9, -.15, k), 0, kar(.8, 0, k)); this.bas.scale.setScalar(max(.05, kar(.55, 1.15, k)));
  }
}
/** Kemer; içi taş duvar ya da çit */
function kapi(o, x, z, y, tip, karli) {
  const g = o.g; tek(g, karli ? 'kemer_kar' : 'kemer', x, y, z, 0, 1.12);
  if (tip === 'cit') { const c = tek(g, 'izgara', x, y, z); return { z, x, c, tip }; }
  const t = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 4 - (j === 3 ? 2 : 0); i++) { const n = j === 3 ? 2 : 4, m = tek(g, 'tas', x + (i - (n - 1) / 2) * 1.36, y + .55 + j * 1.06, z + rs(-.12, .12), rs(-.12, .12), 1.24); t.push({ m, v: new V(), d: new V(rs(-4, 4), rs(-4, 4), rs(-4, 4)) }); }
  const k = { z, x, tip, kirik: false, t0: 0, kir(hiz = 1) {
    if (k.kirik) return; k.kirik = true; o.efekt('kir'); o.sars(.5);
    for (const q of t) q.v.set((q.m.position.x - x) * 2.2 + ara(-1.5, 1.5), ara(4, 9), -ara(5, 11) * hiz);
    sac(36, x, y + 1.6, z, { r: 1.6, v: [0, 2, -3], sv: 3.5, omur: 1.1, b: [1.1, .2], renk: [0xd7d2e2, 0xb8b0cc, 0xffffff], a: .7, yc: 2 });
  } };
  o.her.push(dt => { if (!k.kirik || k.t0 > 2.4) return; k.t0 += dt; for (const q of t) { q.v.y -= 22 * dt; q.m.position.addScaledVector(q.v, dt); const yy = o.h(q.m.position.x, q.m.position.z) + .4; if (q.m.position.y < yy) { q.m.position.y = yy; q.v.y *= -.4; q.v.x *= .7; q.v.z *= .7; } q.m.rotation.x += q.d.x * dt; q.m.rotation.y += q.d.y * dt; q.m.scale.setScalar(max(.001, 1.24 * (1 - yum(1.4, 2.3, k.t0)))); if (k.t0 > 2.35) q.m.visible = false; } });
  return k;
}
/** Yaklaşınca zıplayıp sevinen hayvan */
function hayvan(o, ad, x, z, s = 1, y, ses) { const m = tek(o.g, ad, x, y ?? o.h(x, z), z, -x * .06, s); m.y0 = m.position.y; m.f = rs(6); let son = -9; o.her.push((dt, t) => { const d = hypot(o.p.x - x, o.p.z - z), yakin = d < 7.5; if (yakin && t - son > 5) { son = t; o.efekt(ses || 'boing'); } const a = t - son < 1.6 ? abs(sin((t - son) * PI / .4)) * .55 : 0; m.position.y = m.y0 + a * s; m.scale.set(s, s * (1 + sin(t * 2.5 + m.f) * .025 + a * .12), s); if (yakin) m.rotation.y = yak(m.rotation.y, Math.atan2(o.p.x - x, o.p.z - z), 5, dt); }); return m; }
function bulutlar(o, n, y0, y1, x0, x1, z0, z1, s0 = 1, s1 = 2.4) { const b = []; for (let i = 0; i < n; i++) b.push([rs(x0, x1) * (rs() < .5 ? -1 : 1), rs(y0, y1), rs(z1, z0), rs(-.4, .4), rs(s0, s1)]); const m = koy(o.g, 'bulut', b, false); if (m) m.receiveShadow = false; return b; }
function baliklar(o, yer) { yer.forEach(([x, z, y], i) => { const m = tek(o.g, 'balik', x, y - 2, z, 0, 1.6); let t0 = i * 1.7; o.her.push((dt, t) => { const u = ((t + t0) % 5.5) / 1.15; if (u > 1) { m.visible = false; m.dal = 0; return; } if (!m.visible) sac(8, x - 1.6, y, z, { v: [0, 3, 0], sv: 1.4, omur: .6, b: [.25, .05], renk: [0xffffff, 0xbfefff], yc: 9 }); m.visible = true; m.position.set(x + (u - .5) * 3.2, y - .5 + sin(u * PI) * 2, z); m.rotation.set(0, PI / 2, 0); m.rotation.order = 'ZYX'; m.rotation.z = (.5 - u) * 2; if (u > .93 && !m.dal) { m.dal = 1; sac(8, x + 1.6, y, z, { v: [0, 3, 0], sv: 1.4, omur: .6, b: [.25, .05], renk: [0xffffff, 0xbfefff], yc: 9 }); } }); }); }
export function balina(o, x, y, z, s = 1, r = 0) { const m = tek(o.g, 'balina', x, y - .5, z, r, s); let son = -3; m.fiskir = () => son = -99; o.her.push((dt, t) => { m.position.y = y - .45 * s + sin(t * 1.1) * .22; m.rotation.x = sin(t * 1.1 + 1) * .05; if (t - son > 7) { son = t; if (hypot(o.p.x - x, o.p.z - z) < 26) o.efekt('balina'); } const u = t - son; if (u < 1.8) sac(4, x, m.position.y + 1.6 * s, z, { r: .12, v: [0, 9 * s ** .5, 0], sv: 1.5, omur: 1.1, b: [.45, .12], renk: [0xffffff, 0x9fe6ff], yc: 14, sur: .4 }); }); return m; }
/** Ayrıntılı su yüzeyinin çevresini ufka kadar doldurur */
function okyanus(g, y, x, z, c, yanZ = 40) { const m = new T.MeshBasicMaterial({ color: c }); for (const [w, d, X, Z] of [[700, 400, 0, z - 197], [300, yanZ - z, -x - 147, (yanZ + z) / 2], [300, yanZ - z, x + 147, (yanZ + z) / 2]]) { const q = new T.Mesh(new T.PlaneGeometry(w, d), m); q.rotation.x = -PI / 2; q.position.set(X, y - .2, Z); q.userData.at = true; g.add(q); } }
function gokkusagi(g, x, y, z, R = 14) { const renk = [0xff5d5d, 0xff9f3f, 0xffd83f, 0x6fd45a, 0x4aa8f0, 0x9a7be0], q = new T.Group(); renk.forEach((c, i) => { const m = new T.Mesh(new T.TorusGeometry(R - i * .62, .33, 8, 60, PI), duz(c, { transparent: true, opacity: .85, roughness: 1 })); m.userData.at2 = 1; q.add(m); }); q.position.set(x, y, z); g.add(q); return q; }
const en = a => a[floor(rs(a.length))];
function ormanDik(o, z0, z1, adim, disi, tur, bos = () => false) { const l = {}; for (let z = z0; z > z1; z -= adim) for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { const x = disi(z, s) + s * (k * 4.2 + rs(0, 2.4)), zz = z + rs(-1, 1); if (bos(x, zz)) continue; (l[en(tur)] ??= []).push([x, o.h(x, zz) - .08, zz, rs(6), rs(.85, 1.35)]); } for (const a in l) koy(o.g, a, l[a]); }
function serp(o, ad, n, x, z0, z1, s0 = .8, s1 = 1.4, olur = () => true) { const l = []; for (let i = 0; i < n; i++) { const X = rs(-x, x), z = rs(z1, z0); if (olur(X, z)) l.push([X, o.h(X, z) - .03, z, rs(6), rs(s0, s1)]); } koy(o.g, ad, l, ad !== 'ot'); }

// ================= ANA EKRAN: su döngüsünün oyuncak adası =================
export function ada(o) {
  tohum = 77; hava({ ...HAVA.deniz, ust: 0x3aa0ea, ufuk: 0xffe9d0, alt: 0xf7c9b8, sis: [90, 260] }); const R = 11, g = o.g;
  const nehirX = z => -1.2 + sin(z * .55) * 1.5;
  o.h = (x, z) => { const kiyi = 3.2 + sin(x * .7) * .7, kara = yum(kiyi + 1.6, kiyi - .6, z), d = abs(x - nehirX(z)); let y = kar(-1.6, .75 + yum(-1, -8, z) * 1.5 + gurul(x * .7, z * .7) * .18, kara); if (z > -7 && z < 5) y -= kara * (1 - yum(.55, 1.25, d)) * .75; return y; };
  const es = (a, b) => { const q = -a * 2 * PI, r = b * R; return [cos(q) * r, sin(q) * r]; }, izgara = { x0: 0, x1: 130, z0: 0, z1: 36, es };
  g.add(arazi({ h: o.h, ...izgara, renk: (x, z, y) => y > 1.75 ? 0xf4f9ff : y < .22 ? 0xf6dfa6 : x < -1.5 ? 0x86cf5a : 0x9ad763 }));
  g.add(suYuzeyi({ y: (x, z) => z < 3 ? .42 + yum(-1, -8, z) * 1.5 : .02 + yum(4.4, 3, z) * .4, h: o.h, ...izgara, dalga: .035 }));
  const alt = new T.Mesh(new T.LatheGeometry([[R, -1.6], [R + .02, .02], [R + .3, -.1], [R + .3, -1.0], [R - .5, -2.4], [R - 3.5, -4.4], [R - 7, -5.6], [0, -6]].slice(2).map(q => new T.Vector2(...q)), 64), duz(0xd98f5c, { roughness: .85, side: T.DoubleSide })); alt.receiveShadow = true; g.add(alt);
  const halka = new T.Mesh(new T.TorusGeometry(R + .12, .24, 10, 80), duz(0xfff3df)); halka.rotation.x = PI / 2; halka.position.y = -.05; g.add(halka);
  tek(g, 'daglik', 1.2, 1.6, -7.2, 0, .85); koy(g, 'cam_kar', [[-3.6, 2.2, -7.6, 0, .8], [-5, 1.9, -6.6, 1, .65], [6.4, 1.9, -6.2, 2, .8]]);
  koy(g, 'agac', [[-6.6, .8, -2.2, 0, .8], [-8.4, .8, .2, 2, .7], [-4.6, .8, -3.2, 1, .65]]); koy(g, 'agac2', [[-6.2, .75, .9, 0, .7], [7.8, .8, -2.6, 0, .75]]); koy(g, 'cam', [[-8.2, 1, -3.4, 0, .8]]); koy(g, 'mantar', [[-4.4, .75, .8, 0, 1]]);
  tek(g, 'degirmen', 4.6, .75, -.9, -.3, .8); tek(g, 'ev', 7.6, .75, .6, -.5, .7); tek(g, 'fener', 8.3, -.2, 5.2, 0, .55); koy(g, 'kaya_deniz', [[8.3, -.9, 5.2, 0, 1.2], [-8.8, -.6, 4.6, 1, .7]]); tek(g, 'palmiye', -8.4, .3, 3.1, 2.4, .8);
  const yel = tek(g, 'yelkenli', 0, 0, 7, 0, .8), bal = tek(g, 'balina', -5, -.2, 7, .5, .62);
  const bu = [[-3.4, 6.6, 1.2, 1], [2.2, 7.4, -1.6, 1.25], [5.8, 6.2, 2, .75]].map(([x, y, z, s]) => { const m = tek(g, 'bulut', x, y, z, 0, s); m.receiveShadow = false; return m; });
  const gu = tek(g, 'gunes', 9.5, 10.2, -5, -.35, 1.25); gu.castShadow = false;
  const uz = bulutlar(o, 16, -10, -4, 13, 34, 6, -34, 1.6, 4);
  // Döngü halkası: damlacıklar deniz → bulut → dağ → nehir → deniz yolunu gezer
  const yol = new T.CatmullRomCurve3([[1.5, .4, 7], [2.8, 3.4, 5.6], [1.2, 6.2, 2.4], [1.6, 7, -1.6], [1.5, 6.2, -5], [-.6, 2.6, -6.4], [-2, 2, -3.4], [-2.2, 1, 0], [-.6, .7, 3.6]].map(a => new V(...a)), true);
  const top = new T.InstancedMesh(new T.SphereGeometry(.13, 10, 8), duz(0x5cc4ff, { roughness: .1, emissive: 0x1c6fb0, emissiveIntensity: .5 }), 46); top.frustumCulled = false; g.add(top); const u = new T.Object3D();
  o.duraklar = [[1.6, .9, 8.2], [6.6, 6.5, 1.6], [.2, 6.2, -6.6], [-6.8, 3.6, -1], [-2, 1.8, 2]].map(a => new V(...a));
  o.her.push((dt, t) => { g.rotation.y = sin(t * .16) * .34; for (let i = 0; i < 46; i++) { u.position.copy(yol.getPointAt((i / 46 + t * .018) % 1)); u.scale.setScalar(.75 + .35 * sin(i * 1.7 + t * 2)); u.updateMatrix(); top.setMatrixAt(i, u.matrix); } top.instanceMatrix.needsUpdate = true; yel.position.set(4.2 + sin(t * .25) * 1.6, .02, 7 + cos(t * .25)); yel.rotation.set(0, PI / 2 + cos(t * .25) * .5, sin(t * 1.5) * .05); bal.position.y = -.2 + sin(t) * .1; bu.forEach((b, i) => b.position.y += sin(t * .8 + i) * .002); gu.rotation.z = sin(t * .5) * .12; });
}

// ================= 1. DENİZ =================
const deniz = { muzik: 'deniz', kur(o) {
  tohum = 11; hava(HAVA.deniz); o.kip = 'yuz'; o.zs = [-66, 7]; o.sinir = () => [-12.5, 12.5];
  const adalar = [[-11, -9, 6.4, 1.7], [12.5, -22, 6, 1.3], [-12, -34, 6.5, 1.8], [9.5, -47, 4.4, 1], [-17, -58, 7, 2]];
  o.h = (x, z) => { let y = -3.2 + gurul(x * .5, z * .5) * .4; for (const [a, b, r, h] of adalar) { const d = hypot(x - a, z - b) + gurul(x, z) * .35; y = max(y, kar(-3.2, h, yum(r, r * .3, d))); } return y; };
  o.daire = adalar.map(([x, z, r]) => ({ x, z, r: r * .74 + .4 }));
  const B = { x0: -40, x1: 40, z0: -110, z1: 16 }; o.g.add(arazi({ h: o.h, ...B, d: 1.05, renk: (x, z, y) => y > .75 ? 0x92d45e : y > -.8 ? 0xf8e2ac : y > -2 ? 0xe9d9a8 : 0x6fc9c4 })); o.g.add(suYuzeyi({ y: () => 0, h: o.h, ...B, d: 1.05 }));
  okyanus(o.g, 0, 40, -110, 0x1f8fd0);
  tek(o.g, 'fener', -11.4, o.h(-11.4, -10) - .1, -10, .5, 1.25); koy(o.g, 'palmiye', [[-9.4, o.h(-9.4, -7.4), -7.4, 1, 1], [12.6, o.h(12.6, -22), -22, 3, 1.15], [11, o.h(11, -23.5), -23.5, 2, .9], [-12.6, o.h(-12.6, -34), -34, 0, 1.2], [9.5, o.h(9.5, -47), -47, 2.6, 1], [-15, o.h(-15, -57), -57, .4, 1.2]]);
  koy(o.g, 'kaya_deniz', [[7.5, -2, -3, 1, 1], [-6.4, -1.5, -26, 2, .9], [6.2, -1.6, -37, 0, .9], [-15, -1, -47, 0, 1.6], [17, -1, -10, 0, 1.7], [18, -1, -35, 0, 1.6]]); koy(o.g, 'cali', [[-13, o.h(-13, -11), -11, 0, 1.2], [13.6, o.h(13.6, -20.6), -20.6, 0, 1], [-10.9, o.h(-10.9, -35.6), -35.6, 0, 1]]);
  hayvan(o, 'yengec', -7.5, -8.8, 1.2); hayvan(o, 'yengec', 9.4, -21, 1.2); tek(o.g, 'ev', -13.4, o.h(-13.4, -33), -33, .7, .9);
  const yel = [[10, -34, 1.3], [-9, -20, 1.1]].map(([x, z, s]) => tek(o.g, 'yelkenli', x, 0, z, 0, s)); o.her.push((dt, t) => yel.forEach((m, i) => { m.position.x = (i ? -9.5 : 10) + sin(t * .16 + i * 2) * 2.2; m.rotation.set(sin(t * 1.3 + i) * .05, PI / 2 * Math.sign(cos(t * .16 + i * 2)) * .99, sin(t * 1.6 + i) * .06); }));
  [[4.6, -14.5, 1], [5.6, -15.6, .6], [6.4, -14.4, .6]].forEach(([x, z, s], i) => { const m = hayvan(o, 'ordek', x, z, s * 1.1, -.08); });
  baliklar(o, [[-3, -30, 0], [4, -42, 0], [0, -56, 0]]); balina(o, -7, 0, -64, 1.7, .5); balina(o, 14, 0, -72, 1.1, -.4); bulutlar(o, 14, 13, 22, 8, 60, -20, -105, 2, 5);
  [[3.5, -8], [-3.5, -17], [7, -29], [-5, -41], [3, -52]].forEach(([x, z]) => o.arkadas(x, z));
  this.gu = tek(o.g, 'gunes', 0, -12, -96, 0, 6); this.gu.castShadow = false; this.gu.receiveShadow = false;
}, async akis(o) {
  const p = o.p; o.soyle('d1'); o.hedef(() => ({ x: 3.5, z: -8 }), null, 'd1'); await o.olana(() => hypot(p.x, p.z) > 3); if (o.sayi < 1) o.soyle('d2'); o.hedef(o.yakinArkadas, null, 'd2');
  await o.olana(() => o.sayi >= C.arkadas); o.hedef(null); await o.sure(1.6); const gu = this.gu, zz = p.z; gu.position.set(p.x + 5, -8, zz - 46); o.her.push((dt, t) => { gu.position.y = yak(gu.position.y, 13, 1.4, dt); gu.rotation.z = sin(t) * .1; }); o.bak = { x: 0, y: 3.2, z: -4 };
  o.soyle('d3'); await o.sure(1.2); o.dugme(true, false); o.hedef(null, 'sicak', 'sicak'); await o.olana(() => p.hal === 2); o.hedef(null); o.dugme(false, false); o.bak = null; o.kip = 'yuksel'; await o.sure(.7); o.soyle('d4'); await o.sure(4.6); o.bitir();
} };

// ================= 2. BULUT =================
const bulut = { muzik: 'bulut', kur(o) {
  tohum = 23; hava(HAVA.bulut); o.kip = 'uc'; o.p.hal = 2; o.zs = [-98, 5]; o.sinir = () => [-10, 10]; o.kam = [0, 9.5, 10.5, -3.4, -2.6];
  o.h = (x, z) => { const d = yum(-70, -88, z), t = gurul(x * .3, z * .3) * .6; return kar(-11 + t + yum(13, 40, abs(x)) * 5, -9.5 + abs(gurul(x * .33, z * .33)) * 6.5 + yum(5, 22, abs(x)) * 7, d); };
  const tarla = [0x9bd862, 0x86cb55, 0xc6de6a, 0x7cc25e, 0xaedf70]; const B = { x0: -60, x1: 60, z0: -150, z1: 22 };
  o.g.add(arazi({ h: o.h, ...B, d: 1.7, renk: (x, z, y, e) => { if (z < -76 + gurul(x, z) * 3) return e > 1.1 ? 0x9fb0da : 0xf3f8ff; if (z < -47 && z > -67 && abs(x) < 9) return 0xcf9d6b; const a = floor((x + 90) / 11), b = floor((z + 200) / 9); return tarla[(a * 7 + b * 3 + a * b) % 5]; } }));
  this.cc = []; const tip = ['cicek_a', 'cicek_b', 'cicek_c']; [-51, -57, -63].forEach((z, j) => [-5.4, -1.8, 1.8, 5.4].forEach((x, i) => { const X = x + rs(-.4, .4), c = new Cicek(o.g, X, o.h(X, z), z, tip[(i + j) % 3], 3.1); this.cc.push(c); })); o.her.push((dt, t) => this.cc.forEach(c => c.adim(dt, t)));
  const ag = [], ca = []; for (let z = 0; z > -74; z -= 6.5) for (const s of [-1, 1]) { const x = s * rs(12, 24); (rs() < .6 ? ag : ca).push([x, o.h(x, z), z, rs(6), rs(1, 1.6)]); } koy(o.g, 'agac', ag, false); koy(o.g, 'agac2', ca, false); koy(o.g, 'cam_kar', [[-12, 0, -92], [13, 0, -90], [-18, 0, -98], [18, 0, -100], [-9, 0, -104], [9, 0, -106]].map(([x, , z]) => [x, o.h(x, z) - .2, z, 0, 1.8]), false);
  [['ev', -8, -8, .4], ['ev2', 7, -14, -.4], ['degirmen', 9, -30, -.5], ['ev', -10, -36, .5], ['ev2', -12, -60, .7]].forEach(([a, x, z, r]) => tek(o.g, a, x, o.h(x, z), z, r, 1.5));
  bulutlar(o, 20, -3.5, 3, 11, 24, 8, -96, 1.2, 2.6); bulutlar(o, 9, -7.5, -6, 2, 9, -4, -42, .7, 1.2); bulutlar(o, 12, 8, 20, 14, 60, -30, -130, 3, 6);
  koy(o.g, 'daglik', [[-6, -10, -134, 0, 4.4], [32, -10, -128, 1, 3.4], [-42, -10, -126, 2, 3.4]], false);
  [[3.5, -8], [-4, -16], [4.5, -24], [-3, -32], [2, -40]].forEach(([x, z]) => o.arkadas(x, z)); tek(o.g, 'gunes', -26, 20, -70, .5, 4).castShadow = false;
}, async akis(o) {
  const p = o.p; o.soyle('b1'); o.hedef(o.yakinArkadas, null, 'b1'); await o.olana(() => o.sayi >= C.arkadas); await o.sure(1.2); o.birles(true); o.dam.zipla(8); o.efekt('buhar');
  o.zs[0] = -60; o.hedef(null); o.efekt('ruzgar'); o.tasi = { x: 0, z: -57 }; await o.olana(() => p.z < -55); o.tasi = null; o.soyle('b2', { kes: true }); await o.sure(2.4); o.dugme(false, true); o.soyle('b3'); o.hedef(null, 'soguk', 'soguk'); await o.olana(() => o.basildi === 'soguk'); o.hedef(null); o.dugme(false, false);
  o.efekt('yagmur'); o.yagmur = 4.5; o.kip = 'dur'; for (const c of this.cc) { o.sure(.8 + abs(c.x - p.x) * .12 + random() * 1.8).then(() => c.ac(o)); } await o.sure(3.2); o.soyle('b4'); await o.sure(2.2);
  o.kip = 'uc'; o.dam.zipla(4); o.zs[0] = -98; o.efekt('ruzgar'); o.tasi = { x: 0, z: -89 }; await o.olana(() => p.z < -76); hava(HAVA.soguk); o.karYag = true; sac(60, p.x, p.y, p.z - 4, { r: 7, v: [0, 0, 5], sv: 2, omur: 1.6, b: [2.4, 3], renk: [0xffffff], a: .5 }); await o.olana(() => p.z < -86); o.tasi = null;
  o.soyle('b5', { kes: true }); o.dugme(false, true); o.hedef(null, 'soguk', 'soguk'); await o.olana(() => o.basildi === 'soguk'); o.hedef(null); o.dugme(false, false); o.birles(false); o.halOl(0); o.kip = 'in'; o.soyle('b6', { kes: true }); await o.sure(3.6); o.bitir();
}, soguk(o) { return true; } };

// ================= 3. KARLI DAĞ =================
const L = -262; const dag = { muzik: 'dag', kur(o) {
  tohum = 31; hava(HAVA.dag); o.kip = 'kay'; o.p.hal = 0; o.zs = [-300, 4]; const c = o.c = z => sin(z * .042) * 5.5 * yum(0, -25, z) * yum(-262, -225, z), R = [-64, -128, -204], W = -238;
  const eg = z => z > L ? .3 * z : .3 * (L - 22 * (1 - Math.exp((z - L) / 22))), ramp = z => { let y = 0; for (const r of R) { const d = r - z; if (d < 0 && d > -9) y += 1.7 * yum(-9, 0, d); else if (d >= 0 && d < 1.2) y += 1.7 * (1 - d / 1.2); } return y; };
  o.h = (x, z) => { const d = abs(x - c(z)), oy = 1 - yum(L + 6, L - 12, z); return eg(z) + ramp(z) * (1 - yum(3.2, 4.4, d)) + yum(5.4, 9.5, d) * 2.8 * oy + yum(9, 26, d) * 8 * oy + gurul(x * .5, z * .5) * (.12 + .5 * yum(6, 12, d)); };
  o.sinir = z => [c(z) - 5.1, c(z) + 5.1]; const Bz = z => z < L - 4 + gurul(z * .4, z) * 3; o.g.add(arazi({ h: o.h, x0: -44, x1: 44, z0: -330, z1: 14, d: 1.3, renk: (x, z, y, e) => { const d = abs(x - c(z)); if (z < L - 8 + gurul(x, z) * 3) return d < 3 ? 0xbfe27a : 0x8fd45c; return d < 5 ? (abs(sin(z * .5)) > .93 ? 0xc3ddfb : 0xd6eaff) : e > 1.15 ? 0xa4b6e2 : 0xf5f9ff; } }));
  ormanDik(o, 2, L + 4, 5.5, (z, s) => c(z) + s * 9.5, ['cam_kar', 'cam_kar', 'cam_kar', 'kaya_kar']); ormanDik(o, L - 14, -325, 5, (z, s) => s * 10, ['agac', 'agac2', 'cam']);
  koy(o.g, 'daglik', [[-50, -78, -330, 0, 9], [40, -84, -350, 1, 9], [0, -80, -380, 2, 10]], false); koy(o.g, 'daglik', [[-48, -30, -90, 0, 5], [50, -40, -130, 0, 5], [-52, -56, -190, 0, 5]], false); bulutlar(o, 18, -30, 12, 20, 70, -40, -300, 2.4, 5);
  [[-26, -1], [-84, 1], [-112, -1], [-176, 1], [-222, -1]].forEach(([z, s]) => hayvan(o, 'penguen', c(z) + s * 6.4, z, 1.3)); [[-44, 1], [-104, 1], [-160, -1], [-214, 1]].forEach(([z, s]) => hayvan(o, 'kardanadam', c(z) + s * 7.2, z, 1.1));
  // Kartopu kuleleri: çarpınca dağılır
  const top = new T.SphereGeometry(.62, 14, 10), km = duz(0xf4f9ff, { roughness: .9 }); this.kule = [[-46, .5], [-92, -1.6], [-100, 1.8], [-150, 0], [-186, -1.8], [-192, 1.6]].map(([z, dx]) => { const x = c(z) + dx, t = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 3 - j; i++) { const m = new T.Mesh(top, km); m.position.set(x + (i - (2 - j) / 2) * 1.22, o.h(x, z) + .55 + j * 1.0, z); m.castShadow = m.receiveShadow = true; o.g.add(m); t.push({ m, v: new V() }); } return { x, z, t, vur: 0, s: 0 }; });
  o.her.push(dt => { for (const k of this.kule) { if (!k.vur && abs(o.p.z - k.z) < 1.3 && abs(o.p.x - k.x) < 2.3 && o.p.y < o.h(k.x, k.z) + 3.4) { k.vur = 1; o.efekt('vur'); o.efekt('kir'); o.sars(.25); o.dam.zipla(3); for (const q of k.t) q.v.set((q.m.position.x - o.p.x) * 4 + ara(-2, 2), ara(4, 9), -ara(12, 21)); sac(26, k.x, o.p.y + 1, k.z, { r: 1.2, v: [0, 3, -8], sv: 4, omur: .9, b: [.8, .1], renk: [0xffffff, 0xdcecff], yc: 7 }); } if (k.vur && k.s < 3) { k.s += dt; for (const q of k.t) { q.v.y -= 22 * dt; q.m.position.addScaledVector(q.v, dt); const y = o.h(q.m.position.x, q.m.position.z) + .55; if (q.m.position.y < y) { q.m.position.y = y; q.v.y = abs(q.v.y) * .45; q.v.x *= .8; } q.m.scale.setScalar(max(.001, 1 - yum(1.8, 2.9, k.s))); } } } });
  o.zW = W; this.k = kapi(o, c(W), W, o.h(c(W), W), 'tas', true); const uk = new T.Group(); o.g.add(uk);
  [[-34, 1.6], [-78, -1.8], [-118, 1.5], [-168, -1.4], [-216, 1.2]].forEach(([z, dx]) => o.arkadas(c(z) + dx, z)); const pc = [[-280, -5], [-288, 5], [-277, 6]].map(([z, x], i) => new Cicek(o.g, x, o.h(x, z), z, ['cicek_a', 'cicek_b', 'cicek_c'][i], 1.6)); this.cc = pc; o.her.push((dt, t) => pc.forEach(q => q.adim(dt, t)));
  this.gu = tek(o.g, 'gunes', 11, -58, -330, -.2, 5); this.gu.castShadow = false;
}, async akis(o) {
  const p = o.p; o.soyle('g1'); await o.olana(() => p.z < o.zW + 42); o.soyle('g2', { kes: true }); await o.olana(() => p.z < o.zW + 1.4); this.k.kir(1.6); o.dam.zipla(5); await o.sure(.5); o.soyle('g3', { kes: true }); await o.olana(() => p.z < L - 9); o.kip = 'yuru'; o.zs = [-292, L - 6]; await o.sure(1.6);
  o.soyle('g4', { kes: true }); o.dugme(true, false); o.hedef(null, 'sicak', 'sicak'); await o.olana(() => p.hal === 1); o.hedef(null); o.dugme(false, false); o.soyle('g5', { kes: true }); o.soyle('su'); this.cc.forEach((c, i) => o.sure(.8 + i * .5).then(() => c.ac(o))); await o.sure(3.8); o.bitir();
} };

// ================= 4. ORMAN =================
const orman = { muzik: 'orman', kur(o) {
  tohum = 47; hava(HAVA.orman); o.kip = 'yuru'; o.p.hal = 1; o.zs = [-128, 4]; const Y0 = -85, Y1 = -101, DU = -34, CI = -55, NE = -122; o.sinir = () => [-6.2, 6.2];
  const yol = z => sin(z * .11) * 1.6; o.h = (x, z) => { const u = yum(Y0, Y0 - 1.6, z) * (1 - yum(Y1 + 1.6, Y1, z)), n = yum(NE + 4.5, NE + 1.5, z); let y = gurul(x * .45, z * .45) * .22 + yum(6.4, 11, abs(x)) * (1.8 + gurul(x * .3, z * .3)) + yum(11, 30, abs(x)) * 5; y = kar(y, -6 + gurul(x, z) * .4, u); return kar(y, -2.2, n); };
  const B = { x0: -34, x1: 34, z0: -160, z1: 14 }; o.g.add(arazi({ h: o.h, ...B, renk: (x, z, y, e) => { if (e > 1.7) return abs(y % 2) > 1 ? 0xb9835a : 0xa87450; if (y < -3.2) return 0xd9c08a; const d = abs(x - yol(z)) + gurul(x, z) * .4; return d < 2.3 ? 0xeed29a : d < 3 ? 0xb9d977 : gurul(x * .4, z * .4) > .2 ? 0x74c24f : 0x84cf58; } }));
  o.g.add(suYuzeyi({ y: () => -3.5, h: o.h, x0: -34, x1: 34, z0: Y1 - 1, z1: Y0 + 1, akis: 0 })); o.g.add(suYuzeyi({ y: () => -.55, h: o.h, x0: -34, x1: 34, z0: -160, z1: NE + 7 }));
  ormanDik(o, 4, Y0 + 3, 4.6, (z, s) => s * 8.6, ['agac', 'agac', 'cam', 'agac2', 'kaya_yosun']); ormanDik(o, Y1 - 3, NE + 6, 4.6, (z, s) => s * 8.6, ['agac', 'agac2', 'cam']);
  const boş = (x, z) => (z > Y0 + 2 || z < Y1 - 2) && z > NE + 7 && abs(x - yol(z)) > 2.6; serp(o, 'ot', 210, 11, 5, NE + 6, 1, 1.9, boş); serp(o, 'mantar', 16, 7.5, 5, NE + 6, .8, 1.4, (x, z) => boş(x, z) && abs(x) > 5); serp(o, 'cali', 18, 9, 5, NE + 6, .8, 1.3, (x, z) => boş(x, z) && abs(x) > 6.6); koy(o.g, 'kaya', [[-6, -9, Y0 - 5, 0, 1.6], [7, -9, Y0 - 10, 1, 1.9], [-14, -9, Y0 - 9, 1, 2.2], [15, -9, Y0 - 5, 1, 2]].map(q => [q[0], -4.9, ...q.slice(2)]));
  this.cc = [[-3.6, -9, 'cicek_a'], [3.8, -15, 'cicek_b'], [-3.2, -21, 'cicek_c'], [3.9, -45, 'cicek_a'], [-3.8, -48, 'cicek_b'], [3.6, -66, 'cicek_c'], [-3.7, -71, 'cicek_a'], [3.6, -110, 'cicek_b'], [-3.4, -112, 'cicek_c']].map(([x, z, t]) => new Cicek(o.g, x, o.h(x, z), z, t, 1.9));
  o.her.push((dt, t) => { for (const c of this.cc) { c.adim(dt, t); if (!c.acik && o.p.hal === 1 && hypot(o.p.x - c.x, o.p.z - c.z) < C.sula) { c.ac(o); o.dam.zipla(3); sac(14, c.x, c.y + 1.4, c.z, { r: .5, v: [0, 1, 0], sv: 1.5, omur: .7, b: [.22, .08], renk: [0x5cc4ff, 0xbfefff], yc: 9 }); this.sulandi = (this.sulandi || 0) + 1; } } });
  this.sulandi = 0; hayvan(o, 'kirpi', 5.4, -26, 1.2); hayvan(o, 'kirpi', -5.4, -62, 1.1); hayvan(o, 'ordek', 5, -117, 1.1); hayvan(o, 'ordek', 6.4, -116, .7);
  const d = this.d = kapi(o, 0, DU, o.h(0, DU) - .1, 'tas'), c = this.c = kapi(o, 0, CI, o.h(0, CI) - .1, 'cit');
  o.engel = [{ z: DU, gec: p => { if (d.kirik) return true; if (p.hal === 0) { d.kir(); o.dam.zipla(5); return true; } return p.hal === 2; }, olmaz: 'o3' }, { z: CI, gec: p => p.hal !== 0, ince: true, olmaz: 'o4' }, { z: Y0 + 1.2, gec: p => p.hal === 2, serbest: true, olmaz: 'o5' }];
  o.bosluk = [Y1 - 1.5, Y0 + 1.5]; [[2.5, -12], [-2.4, -28], [0, -45], [-2, -66], [1.5, -93]].forEach(([x, z], i) => o.arkadas(x, z, i === 4 ? 1.6 : undefined)); bulutlar(o, 8, 16, 24, 6, 50, -40, -150, 2, 4); this.s = { DU, CI, Y0, Y1, NE };
}, async akis(o) {
  const p = o.p, s = this.s, gerek = h => () => p.hal < h ? 'sicak' : p.hal > h ? 'soguk' : null; o.soyle('o1'); const kuru = () => this.cc.slice(0, 3).filter(c => !c.acik).sort((a, b) => b.z - a.z)[0]; o.hedef(() => kuru() || { x: 0, z: s.DU + 4 }, null, 'o1');
  await o.olana(() => this.sulandi > 0 || p.z < s.DU + 9); if (this.sulandi) o.soyle('o2'); await o.olana(() => p.z < s.DU + 9); o.soyle('o3', { kes: true }); o.dugme(false, true); const kirik = () => this.d.kirik || p.z < s.DU - 2; o.hedef(() => ({ x: 0, z: s.DU - 3 }), gerek(0), 'o3'); await o.olana(kirik); if (this.d.kirik) o.soyle('g3', { kes: true });
  o.dugme(true, true); o.hedef(() => ({ x: 0, z: s.CI + 5 }), null, 'ev'); await o.olana(() => p.z < s.CI + 9); if (p.hal !== 1) o.soyle('o4', { kes: true }); o.hedef(() => ({ x: 0, z: s.CI - 4 }), () => p.hal === 0 ? 'sicak' : null, 'o4'); await o.olana(() => p.z < s.CI - 2); o.soyle('a1', { bos: true });
  o.hedef(() => ({ x: 0, z: s.Y0 + 3 }), null, 'ev'); await o.olana(() => p.z < s.Y0 + 9); if (p.hal !== 2) o.soyle('o5', { kes: true }); o.hedef(() => ({ x: 1, z: s.Y1 - 5 }), gerek(2), 'o5'); await o.olana(() => p.z < s.Y1 - 3.5); if (p.hal === 2) { o.halOl(1); o.soyle('o6', { kes: true }); }
  o.dugme(false, p.hal > 1); o.hedef(() => ({ x: 0, z: s.NE + 1 }), () => p.hal === 0 ? 'sicak' : null, 'ev'); await o.olana(() => p.z < s.NE + 6.5); o.halOl(1); o.hedef(null); o.dugme(false, false); o.kip = 'yuz'; o.ySu = -.55; o.p.hx = 0; o.p.hz = s.NE - 3; o.efekt('sicra'); sac(30, p.x, 0, p.z - 1, { r: .8, v: [0, 5, -1], sv: 2.5, omur: .9, b: [.35, .1], renk: [0xffffff, 0x9fe6ff], yc: 12 }); o.soyle('o7', { kes: true }); await o.sure(3.8); o.bitir();
} };

// ================= 5. NEHİR =================
const nehir = { muzik: 'orman', kur(o) {
  tohum = 59; hava(HAVA.nehir); o.kip = 'ak'; o.p.hal = 1; o.zs = [-262, 4]; const S = -132, D = -205, c = o.c = z => sin(z * .043) * 6.5 * yum(0, -22, z) * yum(D, D + 30, z), w = o.w = z => { const a = -.035 * max(0, min(-z, -D)); return a - 8 * yum(S, S - 3.4, z); }, dn = z => yum(D + 6, D - 14, z);
  o.h = (x, z) => { const d = abs(x - c(z)) + gurul(x, z) * .22, b = yum(4.6, 6.4, d), y = w(z) + kar(-1.9, .95 + gurul(x * .4, z * .4) * .25, b) + yum(9, 26, d) * 5, t = dn(z); return kar(y, w(z) - 3 + gurul(x * .4, z * .4) * .4 + yum(24, 40, abs(x)) * 5, t); }; o.sinir = z => { const a = kar(4, 11, dn(z)); return [c(z) - a, c(z) + a]; };
  o.g.add(arazi({ h: o.h, x0: -42, x1: 42, z0: -300, z1: 14, d: 1.2, renk: (x, z, y, e) => { const r = y - w(z); return e > 1.8 ? 0xb08a78 : r < .35 ? 0xf3dba0 : gurul(x * .4, z * .4) > .15 ? 0x7fc950 : 0x92d65f; } }));
  o.g.add(suYuzeyi({ y: (x, z) => w(z), h: o.h, x0: -42, x1: 42, z0: D, z1: 14, d: 1, akis: -4.5, sig: 0x86ebe4, derin: 0x2a9ad6, dalga: .05 })); o.g.add(suYuzeyi({ y: (x, z) => w(z), h: o.h, x0: -42, x1: 42, z0: -300, z1: D, d: 1, sig: 0x86ebe4, derin: 0x2a9ad6, dalga: .05 }));
  okyanus(o.g, w(-300), 42, -300, 0x2a9ad6, D - 40);
  const DZ = -74, dx = c(DZ) + 9.6, dolu = (x, z) => (abs(z - DZ) < 7 && x > c(z)) || (z < -52 && z > -112 && abs(x - c(z)) < 17 && (floor(z / 9) & 1)); ormanDik(o, 4, S + 6, 5.2, (z, s) => c(z) + s * 9, ['agac', 'agac2', 'cam', 'cali'], dolu); ormanDik(o, S - 8, D + 8, 5.2, (z, s) => c(z) + s * 9, ['agac', 'agac2', 'cali', 'agac']); serp(o, 'ot', 160, 20, 4, D + 8, 1, 1.8, (x, z) => abs(x - c(z)) > 6.8);
  tek(o.g, 'degirmen', dx + .9, o.h(dx + .9, DZ) - .2, DZ, -PI / 2 + PI / 2 - .25, 1.7); const ck = this.ck = tek(o.g, 'cark', c(DZ) + 5.4, w(DZ) + 1.5, DZ, 0, 1.55); this.hiz = .25; o.her.push(dt => ck.rotation.x += this.hiz * dt);
  [['ev', -8.8, -60], ['ev2', -9.4, -68], ['ev', -8.8, -77], ['ev2', 10, -88], ['ev', -9.6, -96], ['ev2', 9.6, -100]].forEach(([a, x, z], i) => tek(o.g, a, c(z) + x, o.h(c(z) + x, z) - .1, z, x < 0 ? .8 : -.8, 1.35)); tek(o.g, 'kopru', c(-42), w(-42) + .9, -42, 0, 1.75); koy(o.g, 'kaya_yosun', [[c(S) - 6.5, w(S) - 1.5, S - 1, 0, 1.9], [c(S) + 6.5, w(S) - 1.5, S - 1, 2, 1.9], [c(S) - 7.5, w(S) - 7, S - 5, 1, 2], [c(S) + 7.5, w(S) - 7, S - 5, 3, 2]]);
  this.cc = []; const tip = ['cicek_a', 'cicek_b', 'cicek_c']; [-12, -18, -27, -34, -52, -58, -84, -92, -106, -114, -122, -148, -156, -164, -174, -182].forEach((z, i) => { const s = i & 1 ? 1 : -1, x = c(z) + s * 6.7; this.cc.push(new Cicek(o.g, x, o.h(x, z), z, tip[i % 3], 1.7)); }); o.her.push((dt, t) => this.cc.forEach(q => { q.adim(dt, t); if (!q.acik && o.p.z < q.z + 3) q.ac(o); }));
  hayvan(o, 'ordek', c(-24) - 2.8, -24, 1.2, w(-24) - .05); hayvan(o, 'ordek', c(-26) - 3.2, -26.4, .7, w(-26) - .05); hayvan(o, 'kirpi', c(-50) + 7.4, -50, 1.3); hayvan(o, 'ordek', c(-160) + 2.8, -160, 1.1, w(-160) - .05); baliklar(o, [[c(-88), -88, w(-88)], [c(-168), -168, w(-168)], [-6, -228, w(-228)], [7, -236, w(-236)]]);
  koy(o.g, 'palmiye', [[-15, 0, D + 1, 2, 1.2], [15, 0, D + 1, 0, 1.2], [-17, 0, D + 6, 1, 1]].map(([x, , z, r, s]) => [x, o.h(x, z), z, r, s])); this.bal = balina(o, 0, w(-300), -247, 2.1, 0); balina(o, -16, w(-300), -256, 1.2, .5); bulutlar(o, 18, 8, 18, 18, 70, -40, -290, 2.4, 5); tek(o.g, 'fener', 19, w(-300) + .3, -236, -.4, 1.7); koy(o.g, 'kaya_deniz', [[19, w(-300) - 1.4, -236, 0, 3]]); this.S = S; this.D = D;
  [[-18, 1.8], [-40, -1.5], [-66, 1.4], [-108, -1.6], [-150, 1]].forEach(([z, dx]) => o.arkadas(c(z) + dx, z)); this.gk = gokkusagi(o.g, 0, w(-300) - 20, -270, 17);
}, async akis(o) {
  const p = o.p; o.soyle('n1'); await o.olana(() => p.z < -69); this.hiz = 0; o.her.push(dt => this.hiz = yak(this.hiz, 2.4, 1.2, dt)); o.efekt('sicra'); o.soyle('n2', { kes: true }); await o.olana(() => p.z < this.S + 17); o.soyle('n3', { kes: true }); await o.olana(() => p.z < this.S - 4); o.efekt('sicra'); o.sars(.3); o.dam.zipla(6);
  sac(50, p.x, o.w(p.z), p.z - 1, { r: 2, v: [0, 7, -5], sv: 4, omur: 1.1, b: [.5, .1], renk: [0xffffff, 0xaef0ff], yc: 14 }); await o.olana(() => p.z < this.D - 17); o.kip = 'yuz'; o.ySu = o.w(-300); o.zs = [-239, this.D - 12]; o.tasi = { x: 0, z: -234 }; o.soyle('n4', { kes: true }); o.muzik('sarki', false); await o.olana(() => p.z < -230); o.kip = 'dur'; o.bak = { x: 0, y: 1.5, z: -4 };
  o.dans(true); const gk = this.gk, y1 = o.w(-300) - 2; o.her.push(dt => gk.position.y = yak(gk.position.y, y1, 1.3, dt)); o.efekt('zafer'); o.konfeti = 9; await o.sure(1.6); o.soyle('son'); await o.sure(9.5); o.soyle('a3'); await o.sure(2.5); o.bitir();
} };
export default [deniz, bulut, dag, orman, nehir];
