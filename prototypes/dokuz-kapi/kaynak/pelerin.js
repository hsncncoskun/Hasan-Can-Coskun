// PROTOTYPE - NOT FOR PRODUCTION
// Pelerin: omuzdan sarkan, koşunca savrulan küçük kumaş benzetimi
import { T, PI, sin, cos, min, max, sqrt, hypot } from './cekirdek.js';
import { malzeme, bilgi } from './figur.js';
const V = new T.Vector3, M = new T.Matrix4, DOKU = new Map(), N = 7, S = 9;
function doku(k) {
  if (DOKU.has(k.ad)) return DOKU.get(k.ad); const c = document.createElement('canvas'), W = c.width = 256, H = c.height = 384, g = c.getContext('2d'); let t = 7; const r = () => (t = (t * 16807) % 2147483647) / 2147483647; const z = g.createLinearGradient(0, 0, 0, H); z.addColorStop(0, k.a); z.addColorStop(.7, k.b); z.addColorStop(1, k.c); g.fillStyle = z; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 2600; i++) { g.strokeStyle = r() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.06)'; const x = r() * W, y = r() * H; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 8, y + 6 + r() * 16); g.stroke(); } for (let i = 0; i < 9; i++) { const x = (i + .5) / 9 * W, q = g.createLinearGradient(x - 14, 0, x + 14, 0); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(.5, 'rgba(0,0,0,.13)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - 14, 0, 28, H); }
  // koçboynuzu bordür
  g.fillStyle = k.bant; g.fillRect(0, H - 104, W, 78); g.fillRect(0, 0, 13, H); g.fillRect(W - 13, 0, 13, H); g.strokeStyle = k.cizgi; g.lineCap = 'round'; g.lineWidth = 3; for (const y of [H - 107, H - 23]) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } for (const x of [15, W - 15]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  const boynuz = (x, y, b, w) => { for (const s of [-1, 1]) { g.beginPath(); g.lineWidth = w; for (let i = 0; i <= 26; i++) { const a = i / 26 * 4.4, q = b * (1 - i / 34); const px = x + s * (b * .98 - cos(a) * q * .8), py = y - sin(a) * q * .8 - b * .1; i ? g.lineTo(px, py) : g.moveTo(x, y + b * .9); } g.stroke(); } }; g.strokeStyle = k.motif; for (let i = 0; i < 3; i++) boynuz(W * (i + .5) / 3, H - 62, 21, 5); boynuz(W / 2, H * .38, 44, 8); g.lineWidth = 7; g.beginPath(); g.moveTo(W / 2, H * .38 + 40); g.lineTo(W / 2, H * .38 + 84); g.stroke();
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.beginPath(); g.moveTo(-2, H + 2); for (let i = 0; i <= 22; i++) g.lineTo(i / 22 * W, H - (i % 2 ? 2 : 6) - r() * 15); g.lineTo(W + 2, H + 2); g.fill();
  const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; x.anisotropy = 4; DOKU.set(k.ad, x); return x;
}
/** k: {ad, en, alt, boy, y, z: omuz çizgisi (gövde kemiğine göre), kx, kz: beden yarıçapı, renkler} — figürün kendi ölçüsünde */
export class Pelerin {
  constructor(f, k) {
    this.f = f; this.k = k; const g = this.g = new T.BufferGeometry(), n = N * S, uv = new Float32Array(n * 2), ix = []; g.setAttribute('position', new T.BufferAttribute(this.l = new Float32Array(n * 3), 3).setUsage(T.DynamicDrawUsage)); for (let j = 0; j < S; j++) for (let i = 0; i < N; i++) { uv[(j * N + i) * 2] = i / (N - 1); uv[(j * N + i) * 2 + 1] = 1 - j / (S - 1); if (j < S - 1 && i < N - 1) { const a = j * N + i; ix.push(a, a + 1, a + N, a + 1, a + N + 1, a + N); } } g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setIndex(ix);
    this.mal = malzeme('', { u: f.u, puruz: .85, m: { map: doku(k), side: T.DoubleSide, alphaTest: .5 } }); this.m = new T.Mesh(g, this.mal); this.m.castShadow = this.m.receiveShadow = true; this.m.frustumCulled = false; f.kok.add(this.m); this.p = new Float32Array(n * 3); this.o = new Float32Array(n * 3); this.kur = 0; this.t = 0; this.art = 0;
  }
  ucu(i, v) { const k = this.k, u = i / (N - 1) * 2 - 1; return v.set(u * k.en / 2, k.y - u * u * k.sark, k.z - (1 - u * u) * k.kav).applyMatrix4(this.f.b.govde.matrixWorld); }
  adim(dt) {
    const { p, o, k, f } = this, s = f.s; f.kok.updateWorldMatrix(true, false); f.b.kalca.updateWorldMatrix(true, false); f.b.govde.updateWorldMatrix(false, false); const kw = f.kok.matrixWorld; M.copy(kw).invert(); const as = k.boy / (S - 1) * s; const gz = V.set(0, 0, -1).transformDirection(kw), gx = gz.x, gzz = gz.z;
    this.ucu(3, V); if (!this.kur || hypot(V.x - p[9], V.y - p[10], V.z - p[11]) > 1.6 * s) { this.kur = 1; for (let i = 0; i < N; i++) { this.ucu(i, V); for (let j = 0; j < S; j++) { const q = (j * N + i) * 3; p[q] = o[q] = V.x + gx * .03 * j; p[q + 1] = o[q + 1] = V.y - as * j; p[q + 2] = o[q + 2] = V.z + gzz * .03 * j; } } }
    this.art = min(.05, this.art + dt); const h = 1 / 60; while (this.art >= h * .99) { this.art -= h; this.t += h; const t = this.t;
      for (let i = 0; i < N; i++) { this.ucu(i, V); p[i * 3] = V.x; p[i * 3 + 1] = V.y; p[i * 3 + 2] = V.z; }
      for (let q = N * 3; q < p.length; q += 3) { const r = sin(t * 2.3 + q * .21) * .6 + sin(t * 5.1 + q * .6) * .35, hz = .955; for (let a = 0; a < 3; a++) { const v = (p[q + a] - o[q + a]) * hz; o[q + a] = p[q + a]; p[q + a] += max(-.16 * s, min(.16 * s, v)); } p[q] += gx * (.7 + r) * h * h * 3.2 * s; p[q + 2] += gzz * (.7 + r) * h * h * 3.2 * s; p[q + 1] -= 15 * h * h * s; }
      for (let it = 0; it < 5; it++) {
        for (let j = 0; j < S; j++) for (let i = 0; i < N; i++) { const a = (j * N + i) * 3; if (j < S - 1) this.bag(a, a + N * 3, as * (j === S - 2 && i % 2 ? .82 : 1), j === 0); if (i < N - 1 && j) this.bag(a, a + 3, (k.en + (k.alt - k.en) * j / (S - 1)) / (N - 1) * s, 0); }
        if (it & 1) { const e = kw.elements, m = M.elements; for (let q = N * 3; q < p.length; q += 3) { const x = m[0] * p[q] + m[4] * p[q + 1] + m[8] * p[q + 2] + m[12], y = m[1] * p[q] + m[5] * p[q + 1] + m[9] * p[q + 2] + m[13], z = m[2] * p[q] + m[6] * p[q + 1] + m[10] * p[q + 2] + m[14]; let nz = z, nx = x, ny = max(y, .05); const sin_ = -k.kz * sqrt(max(0, 1 - (x / k.kx) ** 2)); if (nz > sin_ - .02) nz = sin_ - .02; if (nx !== x || nz !== z || ny !== y) { p[q] = e[0] * nx + e[4] * ny + e[8] * nz + e[12]; p[q + 1] = e[1] * nx + e[5] * ny + e[9] * nz + e[13]; p[q + 2] = e[2] * nx + e[6] * ny + e[10] * nz + e[14]; } } } } }
    for (let i = 0; i < N; i++) { this.ucu(i, V); p[i * 3] = V.x; p[i * 3 + 1] = V.y; p[i * 3 + 2] = V.z; } const l = this.l, m = M.elements; for (let q = 0; q < p.length; q += 3) { l[q] = m[0] * p[q] + m[4] * p[q + 1] + m[8] * p[q + 2] + m[12]; l[q + 1] = m[1] * p[q] + m[5] * p[q + 1] + m[9] * p[q + 2] + m[13]; l[q + 2] = m[2] * p[q] + m[6] * p[q + 1] + m[10] * p[q + 2] + m[14]; } this.g.attributes.position.needsUpdate = true; this.g.computeVertexNormals();
  }
  bag(a, b, uz, sabit) { const p = this.p, x = p[b] - p[a], y = p[b + 1] - p[a + 1], z = p[b + 2] - p[a + 2], d = sqrt(x * x + y * y + z * z) || 1e-5, f = (d - uz) / d * (sabit ? 1 : .5); p[b] -= x * f; p[b + 1] -= y * f; p[b + 2] -= z * f; if (!sabit) { p[a] += x * f; p[a + 1] += y * f; p[a + 2] += z * f; } }
  sil() { this.g.dispose(); this.mal.dispose(); }
}
export const PEL = {
  aybars: { ad: 'aybars', en: .56, alt: 1.12, boy: 1.16, y: .42, z: -.17, sark: .05, kav: .05, kx: .34, kz: .2, a: '#cfc9bf', b: '#c4bcae', c: '#7f766a', bant: '#157f86', cizgi: '#c89a4c', motif: '#f1dca6' },
  erlik: { ad: 'erlik', en: 1.1, alt: 2.1, boy: 2.7, y: .95, z: -.42, sark: .12, kav: .12, kx: .8, kz: .5, a: '#1d2029', b: '#15181f', c: '#0a0c10', bant: '#0f3a2c', cizgi: '#9aa6ad', motif: '#56e09a' },
};
export const pelTak = f => { if (PEL[f.ad] && bilgi(f.ad).t) f.pel = new Pelerin(f, PEL[f.ad]); return f; };
