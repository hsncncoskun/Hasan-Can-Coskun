// Stüdyo: ışık, kamera, kare çizimi. Her çekim kendi sahnesini kurar, sonra her kare için can(t) çağrılır.
import * as T from 'three'; import { gok, parca, zemin } from './dekor.js';
const { PI, sin, cos, min, max, exp } = Math;
export const yum = (t, a = 0, b = 1) => { t = min(1, max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); }, cik = (t, a = 0, b = 1) => { t = min(1, max(0, (t - a) / (b - a))); return 1 - (1 - t) ** 3; }, ara = (a, b, t) => a + (b - a) * t;
export const S = { G: 720, Y: 1280, ren: null };
export function kurStudyo(cv, w, h) { S.G = w; S.Y = h; const r = S.ren = new T.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true }); r.setSize(w, h, false); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.12; }
// Hazır ışık düzenleri: [gök üst, gök alt, sis rengi, sis yoğunluğu, güneş rengi, güneş gücü, güneş yönü, yan ışık üst, yan ışık alt, güç, ek]
const DUZ = {
  kisgece: ['#0b1f3d', '#3f6b8c', '#2b4d68', .022, '#bcd6ff', 2.3, [-5, 8, 4], '#6f95c4', '#2b3d55', 1.5, { yildiz: 1, gun: [-.35, .42, -.85], gunR: '#dfeaff', gunB: .0016 }], gece: ['#081522', '#24465a', '#17303f', .024, '#a9c8ee', 1.9, [5, 8, 4], '#5a82a6', '#22323c', 1.35, { yildiz: 1, gun: [.3, .5, -.8], gunR: '#e6eeff', gunB: .0014 }],
  safak: ['#4a6f96', '#ffb98a', '#e8b190', .018, '#ffc48a', 2.9, [-7, 4.5, 3], '#a9c2dc', '#7a5a58', 1.35, { gun: [-.45, .1, -.9], gunR: '#ffe2b0', gunB: .003 }], gun: ['#4f9bbd', '#cfe6e2', '#c3d9d6', .013, '#fff0d2', 2.9, [-5, 9, 6], '#cfe6f2', '#9a8a70', 1.5, {}], aksam: ['#3a4f7c', '#ff9d6b', '#d98f74', .018, '#ffab6b', 3, [7, 4, 3], '#93a6cc', '#6f4a52', 1.25, { gun: [.4, .07, -.9], gunR: '#ffd9a0', gunB: .004 }],
  bozkir: ['#5f9fbe', '#f6dca4', '#ecd2a0', .015, '#ffe2ab', 3.1, [-6, 7, 5], '#d6e4ea', '#a8793f', 1.4, {}], sis: ['#8fa5a6', '#c9d2cd', '#b7c4c1', .085, '#eef2ea', 1.5, [-3, 9, 5], '#dbe5e2', '#87938c', 1.9, {}], firtina: ['#1f3440', '#7d9698', '#6d8588', .03, '#d6e6ea', 1.9, [-5, 8, 5], '#a7bfc6', '#3d4a4a', 1.5, {}], ic: ['#17120f', '#2c211b', '#211813', .02, '#ffd9a6', 2.4, [-4, 7, 5], '#c9a37c', '#33241c', 1.0, {}], icsoguk: ['#0d151b', '#1f2f38', '#17242c', .025, '#cfe4f4', 2.1, [4, 8, 4], '#8fb0c4', '#2a3338', 1.05, {}], dip: ['#0a0f16', '#1a2028', '#12181f', .05, '#ffc98c', .8, [3, 6, 4], '#6d6f86', '#2a2026', .85, {}],
};
export class Sahne {
  constructor(duz, o = {}) { const D = DUZ[duz], s = this.s = new T.Scene(); this.duz = duz; s.fog = new T.FogExp2(D[2], o.sis === undefined ? D[3] : o.sis); s.background = new T.Color(D[2]); if (!o.goksuz) { this.gok = gok(D[0], D[1], { ...D[10], ...o.gok }); s.add(this.gok); }
    const g = this.gunes = new T.DirectionalLight(D[4], D[5] * (o.gunes === undefined ? 1 : o.gunes)); const y = o.yon || D[6]; const k = o.alan || 9; g.position.set(y[0] * 3, y[1] * 3, y[2] * 3); g.castShadow = true; g.shadow.mapSize.set(1536, 1536); Object.assign(g.shadow.camera, { left: -k, right: k, top: k, bottom: -k, near: 1, far: 80 }); g.shadow.bias = -.0008; g.shadow.normalBias = .03; s.add(g, g.target); this.hemi = new T.HemisphereLight(D[7], D[8], D[9] * (o.yan || 1)); s.add(this.hemi); this.k = new T.PerspectiveCamera(o.aci || 38, S.G / S.Y, .05, 400); this.an = []; this.canli = []; }
  ekle(...a) { a.flat(9).forEach(m => { if (!m) return; this.s.add(m); if (m.can) this.canli.push(m); }); return a[0]; }
  lamba(renk, guc, x, y, z, m = 14, golge) { const l = new T.PointLight(renk, guc, m, 1.7); l.position.set(x, y, z); if (golge) { l.castShadow = true; l.shadow.mapSize.set(512, 512); l.shadow.bias = -.004; } this.s.add(l); return l; }
  kisi(k, x, z, a = 0, y = 0) { k.position.set(x, y, z); k.rotation.y = a; this.s.add(k); this.canli.push(k); return k; }
  hava(tur, n = 200, kut) { const p = parca(n, tur, kut); this.s.add(p); this.canli.push(p); return p; }
  // Kamera: [göz], [bakış] başlangıç ve bitiş; açı
  kam(a, b, c, d, f0, f1, e = yum) { this.kk = (u, t) => { const v = e === yum ? .5 * u + .5 * yum(u) : e(u); const G = a.map((q, i) => ara(q, (c || a)[i], v)), B = b.map((q, i) => ara(q, (d || b)[i], v)); this.k.position.set(G[0] + sin(t * .7) * .008, G[1] + sin(t * .9 + 1) * .008, G[2]); this.k.fov = ara(f0 || 38, f1 || f0 || 38, v); this.k.lookAt(...B); this.k.updateProjectionMatrix(); }; return this; }
  kare(t, sure) { const u = min(1, t / sure); this.canli.forEach(m => m.can && m.can(t, m.yur || 0, m.bak || 0)); this.an.forEach(f => f(t, u)); this.kk(u, t); if (this.gok) this.gok.position.copy(this.k.position); S.ren.render(this.s, this.k); }
  at() { this.s.traverse(m => { m.geometry && m.geometry.dispose(); }); this.gunes.shadow.map && this.gunes.shadow.map.dispose(); }
}
