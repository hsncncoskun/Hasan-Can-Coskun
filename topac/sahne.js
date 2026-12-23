// Topaç Arena: 3B sahne, topaç modelleri, efektler
import * as T from './three.min.js';
import { R, GATES, GATE_W } from './sim.js';

export const RENK = { ben: 0xffb52e, rakip: 0x4be3c4 };
const { PI, sin, cos, hypot, random, min, max, sqrt } = Math, V = T.Vector3;
export const yAt = r => -1.2 * (1 - min(1, r / R) ** 2);

const ramp = new T.DataTexture(new Uint8Array([90, 165, 235, 255]), 4, 1, T.RedFormat);
ramp.minFilter = ramp.magFilter = T.NearestFilter; ramp.needsUpdate = true;
const mats = new Map();
export const mat = (c, o) => { const k = c + JSON.stringify(o || 0); if (!mats.has(k)) mats.set(k, new T.MeshToonMaterial({ color: c, gradientMap: ramp, ...o })); return mats.get(k); };
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, typeof m === 'number' ? mat(m) : m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new T.CanvasTexture(c); t.magFilter = T.NearestFilter; t.colorSpace = T.SRGBColorSpace; return t; };

// ---- Topaç parçaları. Her biri 1 birim yarıçapa göre, y=0 uç noktası ----
const cyl = (a, b, h, n = 20) => new T.CylinderGeometry(a, b, h, n);
const extr = (pts, h, bevel = 0.04) => { const s = new T.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1 }); g.rotateX(-PI / 2); return g; };
const polar = (n, f) => Array.from({ length: n }, (_, i) => { const a = i / n * PI * 2, r = f(i, i / n); return [cos(a) * r, sin(a) * r]; });
const around = (g, n, r, make) => { for (let i = 0; i < n; i++) { const a = i / n * PI * 2, o = make(i); o.position.x = cos(a) * r; o.position.z = sin(a) * r; o.rotation.y = -a; g.add(o); } return g; };

const MODEL = {
  bas: {
    kubbe() { const g = new T.Group(); g.add(mesh(new T.SphereGeometry(0.36, 14, 7, 0, PI * 2, 0, PI / 2), 0x3a7bd5), mesh(cyl(0.4, 0.4, 0.08), 0xf4e3bd), mesh(new T.SphereGeometry(0.1, 8, 6), 0xffcf4d, 0, 0.4)); return g; },
    nar() { const g = new T.Group(); g.add(mesh(new T.SphereGeometry(0.34, 14, 9), 0xd9304a, 0, 0.2)); return around(g, 5, 0.1, () => { const c = mesh(new T.ConeGeometry(0.07, 0.24, 4), 0xff7a4d, 0, 0.6); return c; }); },
    lale() { const g = new T.Group(); g.add(mesh(cyl(0.16, 0.26, 0.14), 0x3f9d57, 0, 0.05)); return around(g, 6, 0.17, i => { const c = mesh(new T.ConeGeometry(0.15, 0.5, 5), i % 2 ? 0xff5d73 : 0xffb0a8, 0, 0.33); return c; }); },
    yildiz() { const g = new T.Group(); g.add(mesh(extr(polar(16, i => i % 2 ? 0.27 : 0.44), 0.16), 0xffd45a), mesh(new T.OctahedronGeometry(0.15), 0xffffff, 0, 0.27)); return g; },
  },
  halka: {
    mahmuz() { const g = new T.Group(); g.add(mesh(extr(polar(40, (i, t) => { const q = (t * 4) % 1; return 0.62 + 0.46 * (1 - q) ** 2; }), 0.24), 0xe0482f), mesh(cyl(0.56, 0.6, 0.36), 0xffa53a, 0, 0.12)); return g; },
    tokmak() { const g = new T.Group(); g.add(mesh(cyl(0.78, 0.7, 0.3), 0x8a5a34, 0, 0.12)); around(g, 3, 0.8, () => mesh(new T.BoxGeometry(0.42, 0.44, 0.62), 0xb9c3d6, 0, 0.12)); g.add(mesh(cyl(0.5, 0.5, 0.36), 0xe9b04a, 0, 0.13)); return g; },
    testere() { const g = new T.Group(); g.add(mesh(extr(polar(48, i => [1.06, 0.86, 0.8][i % 3]), 0.1, 0.02), 0xd3dcea), mesh(cyl(0.62, 0.62, 0.28), 0x5a6fb8, 0, 0.06)); return g; },
    sur() { const g = new T.Group(); g.add(mesh(cyl(0.98, 0.9, 0.26, 24), 0xb9a07a, 0, 0.08)); around(g, 10, 0.88, () => mesh(new T.BoxGeometry(0.2, 0.2, 0.28), 0xe3cfa2, 0, 0.3)); g.add(mesh(cyl(0.6, 0.6, 0.3), 0x7a6146, 0, 0.12)); return g; },
  },
  govde: {
    saat() { const g = new T.Group(); g.add(mesh(cyl(0.6, 0.46, 0.34, 24), 0xf3ead2)); return around(g, 8, 0.57, i => mesh(new T.BoxGeometry(0.1, 0.18, 0.07), i % 2 ? 0x2c3566 : 0xd9304a)); },
    davul() { const g = new T.Group(); g.add(mesh(cyl(0.62, 0.62, 0.3), 0xc23a3a), mesh(cyl(0.66, 0.66, 0.08), 0xf4e3bd, 0, 0.16), mesh(cyl(0.66, 0.6, 0.08), 0xf4e3bd, 0, -0.16)); return g; },
    degirmen() { const g = new T.Group(); g.add(mesh(cyl(0.4, 0.36, 0.34), 0x2c8f8a)); return around(g, 6, 0.52, () => { const b = mesh(new T.BoxGeometry(0.42, 0.3, 0.1), 0xf0d9a0); return b; }); },
    kabuk() { const g = new T.Group(); g.add(mesh(cyl(0.76, 0.5, 0.36, 6), 0x4f9a4c)); return around(g, 6, 0.6, () => mesh(new T.BoxGeometry(0.1, 0.26, 0.4), 0xa8d56b)); },
  },
  uc: {
    tuy() { const g = new T.Group(); g.add(mesh(cyl(0.22, 0.03, 0.62, 10), 0xf6f1e4, 0, 0.31)); return around(g, 3, 0.24, () => { const f = mesh(new T.BoxGeometry(0.22, 0.34, 0.05), 0x7ec8f2, 0, 0.44); return f; }); },
    kazik() { const g = new T.Group(); g.add(mesh(cyl(0.38, 0.06, 0.62, 8), 0x8c97ad, 0, 0.31), mesh(cyl(0.42, 0.42, 0.1, 8), 0x4c5570, 0, 0.6)); return g; },
    zemberek() { const g = new T.Group(); g.add(mesh(cyl(0.12, 0.03, 0.62, 8), 0x4c5570, 0, 0.31)); for (let i = 0; i < 4; i++) { const t = mesh(new T.TorusGeometry(0.15 + i * 0.05, 0.045, 6, 16), 0xffcf4d, 0, 0.18 + i * 0.13); t.rotation.x = PI / 2; g.add(t); } return g; },
    heybe() { const g = new T.Group(); g.add(mesh(cyl(0.3, 0.05, 0.62, 10), 0x7d4a2b, 0, 0.31)); return around(g, 4, 0.34, i => mesh(new T.BoxGeometry(0.22, 0.28, 0.26), i % 2 ? 0xd9304a : 0x2f8f6a, 0, 0.46)); },
  },
};
const BASE = { uc: 0, govde: 0.76, halka: 1.0, bas: 1.32 }, SPREAD = { uc: 0, govde: 0.62, halka: 1.3, bas: 2.0 };

export function buildTop(b, color) {
  const g = new T.Group(), spin = new T.Group(), parts = {};
  for (const s in MODEL) { const p = MODEL[s][b[s]](); p.position.y = BASE[s]; parts[s] = p; spin.add(p); }
  if (color != null) { const band = mesh(new T.TorusGeometry(0.5, 0.075, 6, 20), new T.MeshBasicMaterial({ color })); band.rotation.x = PI / 2; band.position.y = 0.33; parts.halka.add(band); }
  g.add(spin);
  return { g, spin, parts, explode(k, pick) { for (const s in parts) { parts[s].position.y = BASE[s] + SPREAD[s] * k; const z = pick === s ? 1.14 : 1; parts[s].scale.setScalar(parts[s].scale.x + (z - parts[s].scale.x) * 0.2); } } };
}

// ---- Çini desenli zemin ----
const zeminDoku = () => canvas(512, 512, c => {
  const M = 256; c.fillStyle = '#28336f'; c.fillRect(0, 0, 512, 512); c.translate(M, M);
  const ring = (r, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); };
  const disc = (r, col) => { c.fillStyle = col; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); };
  disc(256, '#212a5e'); disc(214, '#2b3878'); disc(120, '#263170');
  ring(214, 4, '#6f86d6'); ring(120, 3, '#5268b8'); ring(238, 3, '#46589f');
  for (let i = 0; i < 24; i++) { c.save(); c.rotate(i / 24 * PI * 2); c.translate(0, -226); c.fillStyle = i % 2 ? '#5f78cc' : '#8f3f5d'; c.beginPath(); c.moveTo(0, -9); c.quadraticCurveTo(9, 0, 0, 9); c.quadraticCurveTo(-9, 0, 0, -9); c.fill(); c.restore(); }
  for (let i = 0; i < 12; i++) { c.save(); c.rotate(i / 12 * PI * 2); c.strokeStyle = '#36458c'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -122); c.bezierCurveTo(26, -150, -26, -182, 0, -210); c.stroke(); c.restore(); }
  const star = (r, col) => { c.fillStyle = col; for (const a of [0, PI / 4]) { c.save(); c.rotate(a); c.fillRect(-r, -r, r * 2, r * 2); c.restore(); } };
  star(52, '#6f86d6'); star(45, '#222c63'); star(28, '#c9804a'); star(21, '#222c63'); disc(11, '#e9b04a');
  for (const [s, col] of [[-1, '#ffb52e'], [1, '#4be3c4']]) { c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); c.arc(s * 154, 0, 27, 0, 7); c.stroke(); c.lineWidth = 6; for (const k of [104, 90]) { c.beginPath(); c.moveTo(s * k, -11); c.lineTo(s * (k - 11), 0); c.lineTo(s * k, 11); c.stroke(); } }
});
const kilimDoku = () => canvas(144, 144, c => {
  c.fillStyle = '#7d2632'; c.fillRect(0, 0, 144, 144);
  const dia = (x, y, r, col) => { c.fillStyle = col; for (let i = -r; i <= r; i += 3) { const w = r - Math.abs(i); c.fillRect(x - w, y + i, w * 2, 3); } };
  for (let x = 0; x <= 144; x += 48) for (let y = 0; y <= 144; y += 48) { dia(x, y, 24, '#262a55'); dia(x, y, 18, '#c98a3a'); dia(x, y, 12, '#7d2632'); dia(x, y, 6, '#ecd9ad'); dia(x + 24, y + 24, 15, '#98333b'); dia(x + 24, y + 24, 6, '#c98a3a'); }
});
const tahtaDoku = () => canvas(64, 64, c => { ['#3d2836', '#442d3b', '#3a2533', '#412a38'].forEach((k, i) => { c.fillStyle = k; c.fillRect(0, i * 16, 64, 16); c.fillStyle = '#2c1b29'; c.fillRect(0, i * 16, 64, 1); c.fillRect((i * 23) % 64, i * 16, 1, 16); }); });

function sini() {
  const g = new T.Group();
  const bowl = new T.RingGeometry(0.001, R + 0.05, 72, 10), p = bowl.attributes.position; bowl.rotateX(-PI / 2);
  for (let i = 0; i < p.count; i++) p.setY(i, yAt(hypot(p.getX(i), p.getZ(i)))); bowl.computeVertexNormals();
  const fl = mesh(bowl, new T.MeshToonMaterial({ map: zeminDoku(), gradientMap: ramp })); fl.castShadow = false; g.add(fl);
  g.add(mesh(new T.LatheGeometry([[R - 0.02, -0.05], [R + 1.1, -0.05], [R + 0.9, -0.5], [R - 1.6, -2.2], [R - 2.4, -2.3], [0, -2.3]].map(q => new T.Vector2(q[0], q[1])), 64), mat(0xa9572c, { side: T.DoubleSide })));
  // Kapılar dışında kenar duvarı
  const gs = GATES.map(a => a).sort((a, b) => a - b);
  gs.forEach((a, i) => {
    const s = a + GATE_W, e = (gs[i + 1] ?? gs[0] + PI * 2) - GATE_W;
    const wall = (r0, r1, h, col, y) => { const sh = new T.Shape(); sh.absarc(0, 0, r1, -e, -s, false); sh.absarc(0, 0, r0, -s, -e, true); const q = new T.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 30 }); q.rotateX(-PI / 2); g.add(mesh(q, col, 0, y)); };
    wall(R, R + 0.75, 0.85, 0xc96f38, -0.05); wall(R + 0.1, R + 0.6, 0.16, 0xf0a55c, 0.8);
    const n = Math.round((e - s) / 0.2), civ = new T.InstancedMesh(new T.SphereGeometry(0.17, 8, 6), mat(0xffcf7a), n - 1), m4 = new T.Matrix4(); for (let k = 1; k < n; k++) { const q = s + (e - s) * k / n; civ.setMatrixAt(k - 1, m4.makeTranslation(cos(q) * (R + 0.78), 0.45, sin(q) * (R + 0.78))); } civ.computeBoundingSphere(); g.add(civ);
    for (const q of [s, e]) g.add(mesh(cyl(0.42, 0.5, 1.5, 8), 0x8f3f5d, cos(q) * (R + 0.4), 0.65, sin(q) * (R + 0.4)), mesh(new T.SphereGeometry(0.4, 10, 7), 0xffcf4d, cos(q) * (R + 0.4), 1.65, sin(q) * (R + 0.4)));
    const lip = mesh(new T.BoxGeometry(1.5, 0.12, 2 * R * sin(GATE_W) - 0.3), 0xe85d4a, cos(a) * (R + 0.55), 0.02, sin(a) * (R + 0.55)); lip.rotation.y = -a; g.add(lip);
  });
  return g;
}

function esyalar() {
  const g = new T.Group(), Y = -2.35;
  const yer = tahtaDoku(); yer.wrapS = yer.wrapT = T.RepeatWrapping; yer.repeat.set(9, 9);
  const f = mesh(new T.PlaneGeometry(160, 160), new T.MeshToonMaterial({ map: yer, gradientMap: ramp }), 0, Y - 0.12); f.rotation.x = -PI / 2; f.castShadow = false; g.add(f);
  const kt = kilimDoku(); kt.wrapS = kt.wrapT = T.RepeatWrapping; kt.repeat.set(3, 4);
  const k = mesh(new T.PlaneGeometry(42, 56), new T.MeshToonMaterial({ map: kt, gradientMap: ramp, color: 0xa596ab }), 0, Y); k.rotation.x = -PI / 2; k.castShadow = false; g.add(k);
  const cay = (x, z, s = 1) => { const c = new T.Group(); const L = (pts, m) => mesh(new T.LatheGeometry(pts.map(q => new T.Vector2(q[0], q[1])), 20), m);
    c.add(L([[0, 0], [1.5, 0.05], [2, 0.35], [1.9, 0.4], [0, 0.2]], 0xf4efe4), L([[0, 0.25], [0.75, 0.25], [0.95, 0.9], [0.66, 1.7], [0.9, 2.5], [0, 2.5]], 0xb5341c), L([[0.86, 2.5], [1, 3], [0.94, 3], [0.8, 2.5]], mat(0xdfeaf2, { side: T.DoubleSide })));
    for (const [a, r] of [[0.5, 0.3], [1, 1.1]]) { const q = mesh(new T.BoxGeometry(0.5, 0.42, 0.5), 0xffffff, 1.45 * cos(a), 0.6, 1.45 * sin(a)); q.rotation.y = r; c.add(q); }
    c.position.set(x, Y, z); c.scale.setScalar(s); g.add(c); };
  cay(14.5, -9, 1.15); cay(-10.5, 15.5, 1.1);
  const minder = (x, z, r, c1, c2) => { const m = mesh(new T.SphereGeometry(4, 18, 10), c1, x, Y + 1.1, z); m.scale.set(1.35, 0.42, 1); m.rotation.y = r; const d = mesh(new T.SphereGeometry(0.4, 8, 6), c2, x, Y + 2.8, z); g.add(m, d); };
  minder(-13, -15, 0.4, 0x2f7f7a, 0xffcf4d); minder(2, -19.5, -0.1, 0xc98a3a, 0x7d2632); minder(15.5, -17, -0.5, 0x7a4a8f, 0xf4e3bd);
  // Tavla pulları ve zarlar
  [[12, 13.5], [13.4, 14.6], [12.2, 13.9, 0.5], [10.8, 15.4], [-15, 4], [-15.6, 5.8]].forEach(([x, z, y = 0], i) => g.add(mesh(cyl(0.85, 0.85, 0.45, 18), i % 2 ? 0xf0e2c0 : 0x3b2430, x, Y + 0.24 + y, z)));
  for (const [x, z, r] of [[8.6, 15.8, 0.4], [7.4, 17, 1]]) { const d = mesh(new T.BoxGeometry(0.9, 0.9, 0.9), 0xfff6e2, x, Y + 0.46, z); d.rotation.y = r; g.add(d); }
  return g;
}

const fs = `varying vec2 u;uniform sampler2D c,d,n;uniform vec2 px;uniform float near,far,flash;uniform vec3 fcol;
float D(vec2 p){float z=texture2D(d,p).x*2.-1.;return 2.*near*far/(far+near-z*(far-near));}
vec3 N(vec2 p){return texture2D(n,p).xyz*2.-1.;}
void main(){vec3 k=texture2D(c,u).rgb;float z=D(u),e=0.,h=0.;vec3 m=N(u);
for(int i=0;i<4;i++){vec2 o=i==0?vec2(1,0):i==1?vec2(-1,0):i==2?vec2(0,1):vec2(0,-1);vec2 q=u+o*px;float dz=D(q)-z;e=max(e,smoothstep(.45,.8,dz));
if(abs(dz)<.4)h=max(h,smoothstep(.35,.9,distance(N(q),m))*(i==0||i==2?1.:0.));}
k=mix(k,k*vec3(.16,.12,.24),e*.92);k*=1.-h*.34;
vec2 v=u-.5;k*=1.-dot(v,v)*.55;k=mix(k,fcol,flash);
k=mix(k*12.92,1.055*pow(max(k,vec3(0)),vec3(1./2.4))-.055,step(.0031308,k));gl_FragColor=vec4(k,1.);}`;

export function makeStage(cv) {
  const re = new T.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' });
  re.shadowMap.enabled = true; re.shadowMap.type = T.BasicShadowMap;
  const sc = new T.Scene(); sc.background = new T.Color(0x241626);
  const cam = new T.PerspectiveCamera(32, 1, 4, 140); cam.layers.enable(1);
  const sun = new T.DirectionalLight(0xffe2b8, 2.7); sun.position.set(-13, 24, 9); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 4, far: 60 }); sun.shadow.normalBias = 0.12;
  sc.add(sun, new T.HemisphereLight(0x9fb0ff, 0x6a3540, 1.5));
  const arena = new T.Group(); arena.add(sini(), esyalar()); sc.add(arena);

  const rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, minFilter: T.NearestFilter, magFilter: T.NearestFilter }); rt.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType);
  const rn = new T.WebGLRenderTarget(4, 4, { minFilter: T.NearestFilter, magFilter: T.NearestFilter });
  const nm = new T.MeshNormalMaterial();
  const q = new T.ShaderMaterial({ uniforms: { c: { value: rt.texture }, d: { value: rt.depthTexture }, n: { value: rn.texture }, px: { value: new T.Vector2() }, near: { value: 4 }, far: { value: 140 }, flash: { value: 0 }, fcol: { value: new T.Color(1, 1, 1) } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: fs, depthTest: false, depthWrite: false });
  const qs = new T.Scene(), qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); const qm = new T.Mesh(new T.PlaneGeometry(2, 2), q); qm.frustumCulled = false; qs.add(qm);
  const size = { w: 1, h: 1 };
  function resize() {
    const w = cv.clientWidth || innerWidth, h = cv.clientHeight || innerHeight, dpr = min(devicePixelRatio || 1, 3), k = max(1, Math.round(min(w, h) * dpr / 330));
    const W = max(2, Math.ceil(w * dpr / k)), H = max(2, Math.ceil(h * dpr / k));
    size.w = w; size.h = h; re.setPixelRatio(1); re.setSize(W, H, false); rt.setSize(W, H); rn.setSize(W, H); q.uniforms.px.value.set(1 / W, 1 / H); cam.aspect = w / h; cam.updateProjectionMatrix();
  }

  // ---- Efektler (1. katman: kontur çizilmez) ----
  const fx = new T.Group(); sc.add(fx);
  const NP = 280, box = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: 0xffffff }), NP); box.frustumCulled = false; box.layers.set(1); fx.add(box);
  const ps = Array.from({ length: NP }, () => ({ l: 0 })), M4 = new T.Matrix4(), Q = new T.Quaternion(), S3 = new V(), P3 = new V(), C = new T.Color(); let pi = 0;
  for (let i = 0; i < NP; i++) { box.setMatrixAt(i, M4.makeScale(0, 0, 0)); box.setColorAt(i, C.set(0xffffff)); }
  const puff = (x, y, z, vx, vy, vz, col, l = 0.5, s = 0.16, gr = 16) => { const i = pi++ % NP; ps[i] = { x, y, z, vx, vy, vz, l, L: l, s, gr }; box.setColorAt(i, C.set(col)); box.instanceColor.needsUpdate = true; };
  const spray = (x, z, n, sp, cols, l = 0.5, s = 0.16) => { for (let i = 0; i < n; i++) { const a = random() * PI * 2, v = sp * (0.35 + random() * 0.65); puff(x, 0.4, z, cos(a) * v, 2 + random() * sp * 0.6, sin(a) * v, cols[i % cols.length], l * (0.6 + random() * 0.6), s * (0.7 + random() * 0.7)); } };
  const flat = (g, c, o = 1) => { const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide })); m.layers.set(1); fx.add(m); return m; };
  const rings = Array.from({ length: 8 }, () => { const m = flat(new T.RingGeometry(0.82, 1, 36).rotateX(-PI / 2), 0xffffff); m.visible = false; return m; }); let ri = 0;
  const ring = (x, z, col, to = 3, t = 0.35) => { const m = rings[ri++ % 8]; m.visible = true; m.position.set(x, yAt(hypot(x, z)) + 0.35, z); m.material.color.set(col); m.userData = { t, T: t, to }; };
  const arrowG = (() => { const s = new T.Shape(); [[0, -0.2], [0.62, -0.2], [0.62, -0.5], [1, 0], [0.62, 0.5], [0.62, 0.2], [0, 0.2]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); const g = new T.ExtrudeGeometry(s, { depth: 0.01, bevelEnabled: false }); return g.rotateX(-PI / 2); })();
  const marks = [RENK.ben, RENK.rakip].map(c => ({ arrow: flat(arrowG, c, 0.8), base: flat(new T.RingGeometry(1.12, 1.32, 32).rotateX(-PI / 2), c, 0.9), shield: flat(new T.SphereGeometry(1.75, 14, 8), c, 0.3) }));
  marks.forEach(m => { m.arrow.visible = m.base.visible = m.shield.visible = false; });
  const item = new T.Group(); item.visible = false; sc.add(item);
  const bolt = mesh(extr([[0.1, 1], [-0.5, -0.1], [-0.08, -0.1], [-0.2, -1], [0.5, 0.25], [0.06, 0.25], [0.4, 1]].reverse(), 0.25), new T.MeshBasicMaterial({ color: 0xffd84d })); bolt.rotation.x = PI / 2; const hp = new T.Group(); hp.add(mesh(new T.BoxGeometry(1.4, 0.45, 0.45), new T.MeshBasicMaterial({ color: 0xff6b7d })), mesh(new T.BoxGeometry(0.45, 1.4, 0.45), new T.MeshBasicMaterial({ color: 0xff6b7d }))); item.add(bolt, hp);
  const itemRing = flat(new T.RingGeometry(0.95, 1.15, 28).rotateX(-PI / 2), 0xffffff, 0.8); itemRing.visible = false;

  const st = { shake: 0, flash: 0, calm: false };
  function effects(dt) {
    for (let i = 0; i < NP; i++) { const p = ps[i]; if (p.l <= 0) continue; p.l -= dt; p.vy -= p.gr * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const r = hypot(p.x, p.z), fl = r < R ? yAt(r) + 0.1 : -2.2; if (p.y < fl) { p.y = fl; p.vy *= -0.4; p.vx *= 0.7; p.vz *= 0.7; } const s = p.l > 0 ? p.s * min(1, p.l / p.L * 1.6) : 0; M4.compose(P3.set(p.x, p.y, p.z), Q, S3.set(s, s, s)); box.setMatrixAt(i, M4); }
    box.instanceMatrix.needsUpdate = true;
    for (const m of rings) if (m.visible) { const u = m.userData; u.t -= dt; const k = 1 - u.t / u.T; m.scale.setScalar(0.6 + u.to * k); m.material.opacity = 1 - k; if (k >= 1) m.visible = false; }
    st.shake = max(0, st.shake - dt * 2.6); st.flash = max(0, st.flash - dt * 4);
  }
  // Kamera: arenayı her ekran oranına sığdır
  const look = new V(0, -0.6, 0), pos = new V(0, 30, 24), want = { x: 0, z: 0, k: 1, el: 0.92, az: 0, up: 0, y: -0.6 };
  function fit() { const t = Math.tan(cam.fov * PI / 360), a = size.w / size.h; return max(11.9 / (t * a), 11 / t); }
  function camera(dt, snap) {
    const e = snap ? 1 : 1 - Math.exp(-dt * 4), d = (want.dist || fit()) * want.k;
    const tx = want.x, tz = want.z; look.x += (tx - look.x) * e; look.y += (want.y - look.y) * e; look.z += (tz - look.z) * e;
    P3.set(look.x + sin(want.az) * cos(want.el) * d, look.y + sin(want.el) * d, look.z + cos(want.az) * cos(want.el) * d); pos.lerp(P3, snap ? 1 : 1 - Math.exp(-dt * 5));
    cam.position.copy(pos); const s = st.calm ? 0 : st.shake * st.shake * 0.9; cam.position.x += (random() - 0.5) * s; cam.position.y += (random() - 0.5) * s;
    // Kaydırma: paneller sahnenin önünü kapatmasın (ekran oranı olarak)
    cam.setViewOffset(size.w, size.h, -size.w * (want.sx || 0), size.h * want.up, size.w, size.h); cam.lookAt(look);
  }
  function render() {
    q.uniforms.flash.value = st.calm ? 0 : st.flash * 0.35;
    re.setRenderTarget(rt); re.render(sc, cam);
    cam.layers.disable(1); sc.overrideMaterial = nm; const bg = sc.background; sc.background = null; const sh = re.shadowMap.enabled; re.shadowMap.enabled = false; re.setRenderTarget(rn); re.setClearColor(0x8080ff, 1); re.clear(); re.render(sc, cam); re.shadowMap.enabled = sh; sc.background = bg; sc.overrideMaterial = null; cam.layers.enable(1);
    re.setRenderTarget(null); re.render(qs, qc);
  }
  const project = (x, y, z) => { P3.set(x, y, z).project(cam); return [(P3.x + 1) / 2 * size.w, (1 - P3.y) / 2 * size.h]; };
  return { T, re, sc, cam, arena, marks, item, bolt, hp, itemRing, st, want, size, resize, spray, puff, ring, effects, camera, render, project, look };
}
