// Damla: 3B sahne, malzemeler, zemin, su, parçacıklar ve Damla'nın kendisi
import * as T from './three.min.js';
export { T };
const { PI, sin, cos, min, max, abs, random, hypot, exp } = Math;
export const V = T.Vector3, sik = (v, a, b) => v < a ? a : v > b ? b : v, kar = (a, b, t) => a + (b - a) * t, yum = (a, b, v) => { const t = sik((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, yak = (a, b, hiz, dt) => a + (b - a) * (1 - exp(-hiz * dt)), ara = (a, b) => a + random() * (b - a);
const HAFIF = new URLSearchParams(location.search).has('hafif');

export const cv = document.getElementById('cv');
export const cizer = new T.WebGLRenderer({ canvas: cv, antialias: !HAFIF && devicePixelRatio < 2.5, powerPreference: 'high-performance' });
cizer.shadowMap.enabled = !HAFIF; cizer.shadowMap.type = T.PCFShadowMap;
cizer.toneMapping = T.NeutralToneMapping; cizer.toneMappingExposure = 1.12;
export const sahne = new T.Scene(), kamera = new T.PerspectiveCamera(48, 1, .5, 420);
export let oran = 1, pr = HAFIF ? .6 : min(devicePixelRatio || 1, 2);
export const ekran = { w: 1, h: 1 }; // tuvalin gerçek ölçüsü
export function boyut() { const w = ekran.w = cv.clientWidth || innerWidth, h = ekran.h = cv.clientHeight || innerHeight; oran = w / h; cizer.setPixelRatio(pr); cizer.setSize(w, h, false); kamera.aspect = oran; kamera.fov = oran < 1 ? 58 : 46; kamera.updateProjectionMatrix(); }
// iPhone döndürülünce doğru ölçüyü geç bildirir: tuvalin kendisini izle, bir de gecikmeli bak
new ResizeObserver(() => { if (cv.clientWidth !== ekran.w || cv.clientHeight !== ekran.h) boyut(); }).observe(cv);
for (const a of ['resize', 'orientationchange', 'pageshow']) addEventListener(a, () => { scrollTo(0, 0); boyut(); for (const g of [250, 800]) setTimeout(() => { scrollTo(0, 0); if (cv.clientWidth !== ekran.w || cv.clientHeight !== ekran.h) boyut(); }, g); }); boyut();
// İki parmakla yakınlaşıp ekran kaymasın
for (const a of ['gesturestart', 'gesturechange']) document.addEventListener(a, e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); }, { passive: false }); addEventListener('scroll', () => { if (scrollX || scrollY) scrollTo(0, 0); });
export const kaliteDusur = () => { if (pr > 1) { pr = max(1, pr - .35); boyut(); } else if (gunes.castShadow) gunes.castShadow = false; else if (pr > .75) { pr = .75; boyut(); } };

// ---- Işık ve gökyüzü ----
const yari = new T.HemisphereLight(0xffffff, 0xffffff, 1.6), gunes = new T.DirectionalLight(0xffffff, 2.4);
gunes.castShadow = true; gunes.shadow.mapSize.set(1536, 1536); gunes.shadow.camera.near = 1; gunes.shadow.camera.far = 90; gunes.shadow.bias = -.0006; gunes.shadow.normalBias = .05; gunes.shadow.radius = 4;
sahne.add(yari, gunes, gunes.target); sahne.fog = new T.Fog(0xffffff, 40, 120);
const gokM = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { ust: { value: new T.Color() }, ufuk: { value: new T.Color() }, alt: { value: new T.Color() }, isik: { value: new T.Color() }, yon: { value: new V(0, 1, 0) } },
  vertexShader: 'varying vec3 y;void main(){y=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform vec3 ust,ufuk,alt,isik,yon;varying vec3 y;void main(){vec3 n=normalize(y);float h=n.y;vec3 c=h>0.?mix(ufuk,ust,pow(smoothstep(0.,.65,h),.7)):mix(ufuk,alt,smoothstep(0.,-.35,h));float g=max(0.,dot(n,yon));c+=isik*(pow(g,6.)*.22+pow(g,60.)*.35);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}' });
const gok = new T.Mesh(new T.SphereGeometry(300, 32, 20), gokM); gok.renderOrder = -9; gok.frustumCulled = false; sahne.add(gok);
const pm = new T.PMREMGenerator(cizer); let cevre;
const yonum = new V();
export function hava({ ust, ufuk, alt = ufuk, isik = 0xfff0d0, yer = 0x9bb98a, yon = [-.5, .8, .45], sis = [45, 130], guc = 2.5, dolgu = 2.1 }) {
  const u = gokM.uniforms; u.ust.value.set(ust); u.ufuk.value.set(ufuk); u.alt.value.set(alt); u.isik.value.set(isik); yonum.set(...yon).normalize(); u.yon.value.copy(yonum);
  sahne.fog.color.set(ufuk); sahne.fog.near = sis[0]; sahne.fog.far = sis[1];
  yari.color.set(ust).lerp(new T.Color(0xffffff), .62); yari.groundColor.set(yer); yari.intensity = dolgu; gunes.color.set(isik); gunes.intensity = guc;
  // Damla'nın camsı parıltısı için küçük bir çevre resmi
  const s = new T.Scene(), g = new T.Mesh(gok.geometry, gokM); s.add(g);
  const p = new T.Mesh(new T.PlaneGeometry(90, 90), new T.MeshBasicMaterial({ color: new T.Color(6, 6, 6), side: T.DoubleSide })); p.position.set(-110, 150, 90); p.lookAt(0, 0, 0); s.add(p);
  cevre?.dispose(); cevre = pm.fromScene(s, .02, 1, 400); suM.envMap = buzM.envMap = cevre.texture; p.geometry.dispose(); p.material.dispose();
}
export function isikTakip(p, r = 22) { const c = gunes.shadow.camera; if (c.right !== r) { c.left = c.bottom = -r; c.right = c.top = r; c.updateProjectionMatrix(); } gunes.target.position.set(p.x, p.y, p.z - r * .25); gunes.position.copy(gunes.target.position).addScaledVector(yonum, 45); gok.position.copy(kamera.position); const uz = kamera.position.z - sahne.fog.far; for (const m of PARCA) m.visible = m.zm > uz; }

// ---- Malzemeler ----
const kenar = (m, renk, guc, us = 2.5) => { m.onBeforeCompile = s => { s.uniforms.kenarR = { value: new T.Color(renk) }; s.fragmentShader = 'uniform vec3 kenarR;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', `totalEmissiveRadiance+=kenarR*${guc.toFixed(3)}*pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),${us.toFixed(1)});`); }; return m; };
export const hamur = kenar(new T.MeshStandardMaterial({ vertexColors: true, roughness: .72 }), 0xffe9d8, .16);
const suM = kenar(new T.MeshPhysicalMaterial({ color: 0x3fb4f2, roughness: .06, metalness: 0, clearcoat: 1, clearcoatRoughness: .04, transparent: true, opacity: .93, envMapIntensity: 1.1 }), 0xbdf3ff, 1.0, 2.2);
const buzM = kenar(new T.MeshPhysicalMaterial({ color: 0x6cc4fa, roughness: .14, clearcoat: 1, clearcoatRoughness: .1, transparent: true, opacity: .94, envMapIntensity: 1.2, flatShading: false }), 0xffffff, .9, 1.8);
const buharM = kenar(new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: .96 }), 0xffffff, .35, 1.5);
const tek_ = {}; export const duz = (c, o = {}) => tek_[c + JSON.stringify(o)] ??= new T.MeshStandardMaterial({ color: c, roughness: .7, ...o });

// Hamur zemindeki parmak izleri: küçük çukurlardan üretilen normal haritası
const izDoku = (() => {
  const n = 256, h = new Float32Array(n * n), d = new Uint8Array(n * n * 4); let t = 7; const r = () => (t = (t * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 46; k++) { const cx = r() * n, cy = r() * n, R = 14 + r() * 22, a = r() * PI, g = (r() < .65 ? -1 : 1) * (.5 + r() * .5); for (let y = -R | 0; y <= R; y++) for (let x = -R | 0; x <= R; x++) { const u = x * cos(a) + y * sin(a), v = (y * cos(a) - x * sin(a)) * 1.5, q = hypot(u, v) / R; if (q < 1) h[((cy + y + n) % n | 0) * n + ((cx + x + n) % n | 0)] += g * (1 - q * q) ** 2; } }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = h[y * n + (x + 1) % n] - h[y * n + (x + n - 1) % n], Y = h[((y + 1) % n) * n + x] - h[((y + n - 1) % n) * n + x], i = (y * n + x) * 4; d[i] = 128 - sik(X * 420, -90, 90); d[i + 1] = 128 - sik(Y * 420, -90, 90); d[i + 2] = 235; d[i + 3] = 255; }
  const x = new T.DataTexture(d, n, n); x.wrapS = x.wrapT = T.RepeatWrapping; x.minFilter = T.LinearMipmapLinearFilter; x.magFilter = T.LinearFilter; x.generateMipmaps = true; x.anisotropy = 4; x.needsUpdate = true; return x;
})();
export const zeminM = new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, normalMap: izDoku, normalScale: new T.Vector2(.3, .3) });

// ---- Modeller ----
export const M = {};
export async function yukle() {
  const g = await new T.GLTFLoader().loadAsync('modeller.glb');
  g.scene.traverse(o => { if (o.isMesh) { M[o.name] = o.geometry; } });
}
const gec = new T.Object3D();
/** Aynı modelden birçok tane: liste [x, y, z, dönüş, ölçek] */
const PARCA = []; // uzun bölümler dilimlere ayrılır, görünmeyen dilim çizilmez
export function koy(g, ad, liste, golge = true) {
  const dilim = {}; for (const q of liste) (dilim[Math.floor(q[2] / 45)] ??= []).push(q); const k = Object.values(dilim); if (k.length > 1) { let son; for (const q of k) son = koy(g, ad, q, golge); return son; }
  if (!liste.length) return; const m = new T.InstancedMesh(M[ad], hamur, liste.length);
  liste.forEach(([x, y, z, r = 0, s = 1], i) => { gec.position.set(x, y, z); gec.rotation.set(0, r, 0); gec.scale.setScalar(s); gec.updateMatrix(); m.setMatrixAt(i, gec.matrix); });
  m.castShadow = golge; m.receiveShadow = true; m.computeBoundingSphere(); m.zm = liste.reduce((a, q) => max(a, q[2]), -1e9); PARCA.push(m); g.add(m); return m;
}
export function tek(g, ad, x = 0, y = 0, z = 0, r = 0, s = 1) { const m = new T.Mesh(M[ad], hamur); m.position.set(x, y, z); m.rotation.y = r; m.scale.setScalar(s); m.castShadow = m.receiveShadow = true; g?.add(m); return m; }

// ---- Zemin ve su ----
const gurul = (x, z) => sin(x * .9 + z * .37) * .5 + sin(z * 1.13 - x * .52 + 2) * .3 + sin(x * 2.3 + z * 1.9) * .2;
export { gurul };
const R1 = new T.Color();
export function arazi({ h, renk, x0, x1, z0, z1, d = 1, es }) {
  const nx = Math.round((x1 - x0) / d), nz = Math.round((z1 - z0) / d), p = [], c = [], uv = [], f = [];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const [x, z] = es ? es(i / nx, j / nz) : [x0 + i * d, z0 + j * d], y = h(x, z), e = hypot(h(x + .5, z) - h(x - .5, z), h(x, z + .5) - h(x, z - .5));
    R1.set(renk(x, z, y, e)); const k = 1 + gurul(x * .8, z * .8) * .05 - min(.22, max(0, e - .5) * .12); p.push(x, y, z); c.push(R1.r * k, R1.g * k, R1.b * k); uv.push(x * .16, -z * .16);
    if (i < nx && j < nz) { const a = j * (nx + 1) + i, b = a + nx + 1; (i + j) & 1 ? f.push(a, b, a + 1, a + 1, b, b + 1) : f.push(a, b, b + 1, a, b + 1, a + 1); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(f); g.computeVertexNormals();
  const m = new T.Mesh(g, zeminM); m.receiveShadow = true; m.frustumCulled = false; m.userData.at = true; return m;
}
export const zaman = { value: 0 };
export function suYuzeyi({ y, h, x0, x1, z0, z1, d = 1, sig = 0x7fe6e0, derin = 0x1f8fd0, akis = 0, dalga = .1, es }) {
  const nx = Math.round((x1 - x0) / d), nz = Math.round((z1 - z0) / d), p = [], q = [], f = [];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const [x, z] = es ? es(i / nx, j / nz) : [x0 + i * d, z0 + j * d], Y = y(x, z), dik = abs(y(x, z + .6) - y(x, z - .6)); p.push(x, Y, z); q.push(Y - h(x, z), dik);
    if (i < nx && j < nz) { const a = j * (nx + 1) + i, b = a + nx + 1; f.push(a, b, a + 1, a + 1, b, b + 1); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('dr', new T.Float32BufferAttribute(q, 2)); g.setIndex(f);
  const m = new T.ShaderMaterial({ transparent: true, fog: true, uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.fog), t: zaman, sig: { value: new T.Color(sig) }, derin: { value: new T.Color(derin) }, akis: { value: akis }, dalga: { value: dalga } },
    vertexShader: `#include <common>\n#include <fog_pars_vertex>\nattribute vec2 dr;uniform float t,dalga;varying vec2 vD;varying vec3 vP;void main(){vD=dr;vec3 p=position;p.y+=(sin(p.x*.55+t*1.3)+sin(p.z*.7-t*1.1+p.x*.2))*dalga*clamp(dr.x,0.,1.);vP=p;vec4 mvPosition=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}`,
    fragmentShader: `#include <common>\n#include <fog_pars_fragment>\nuniform float t,akis;uniform vec3 sig,derin;varying vec2 vD;varying vec3 vP;
vec2 r2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5);}
float hucre(vec2 p){vec2 i=floor(p),f=fract(p);float a=8.,b=8.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=.5+.42*sin(t*.9+6.28*r2(i+g));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
void main(){if(vD.x<-.02)discard;vec2 p=vP.xz*vec2(1.,akis>0.?.62:1.);p.y-=t*akis;vec3 c=mix(sig,derin,smoothstep(.1,2.6,vD.x));
vec2 w=p+vec2(sin(p.y*.6+t*.5),cos(p.x*.5-t*.4))*.7;float uz=1.-smoothstep(14.,58.,length(vP.xz-cameraPosition.xz));float k=hucre(w*.62);
c+=vec3(.4,.62,.62)*pow(1.-smoothstep(0.,.42,k),2.6)*(.12+.3*uz)*(.55+.45*sin(p.x*.23+p.y*.31+t*.3));
c+=vec3(.08,.13,.11)*sin(p.x*.35+p.y*.13+t*.6)*sin(p.y*.42-p.x*.17-t*.5)*uz;
vec2 q=w*1.9;vec2 gi=floor(q);float pr=r2(gi).x;c+=vec3(1.)*smoothstep(.985,1.,sin(t*1.3+pr*40.))*(1.-smoothstep(.04,.16,length(fract(q)-.5)))*step(.8,pr)*uz;
float s=vD.x+sin(vP.x*2.1+vP.z*1.7+t*1.6)*.07;float kop=1.-smoothstep(.1,.2,s);kop=max(kop,(1.-smoothstep(.0,.06,abs(s-.42-.06*sin(t*1.2))))*.55);
kop=max(kop,smoothstep(.35,1.4,vD.y)*(.5+.5*step(.32,hucre(vec2(vP.x*1.3,vP.y*.8+t*3.)))));
c=mix(c,vec3(1.),kop*.92);gl_FragColor=vec4(c,mix(.72,.95,smoothstep(0.,1.6,vD.x))+kop*.2);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n#include <fog_fragment>\n}` });
  const o = new T.Mesh(g, m); o.frustumCulled = false; o.userData.at = true; o.renderOrder = 1; return o;
}

// ---- Parçacıklar ----
const PN = 700, pp = new Float32Array(PN * 3), pc = new Float32Array(PN * 4), ps = new Float32Array(PN), par = Array.from({ length: PN }, () => ({ o: 0 })); let psira = 0;
const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pp, 3)); pg.setAttribute('renk', new T.BufferAttribute(pc, 4)); pg.setAttribute('b', new T.BufferAttribute(ps, 1));
const pM = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { olc: { value: 1 } }, vertexShader: 'attribute vec4 renk;attribute float b;uniform float olc;varying vec4 c;void main(){c=renk;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=b*olc/-p.z;gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec4 c;void main(){vec2 q=gl_PointCoord-.5;float d=length(q);if(d>.5||c.a<.01)discard;float i=1.-smoothstep(.36,.5,d);gl_FragColor=vec4(c.rgb*(1.+.25*smoothstep(.3,.0,length(q+vec2(.13,.13)))),c.a*i);\n#include <colorspace_fragment>\n}' });
const pO = new T.Points(pg, pM); pO.frustumCulled = false; pO.renderOrder = 5; sahne.add(pO);
const RP = {}, rengi = c => RP[c] ??= new T.Color(c);
export function sac(n, x, y, z, { r = .3, v = [0, 1, 0], sv = 1, omur = 1, b = [.3, 0], renk = [0xffffff], a = .9, yc = 0, sur = 1 } = {}) {
  for (let i = 0; i < n; i++) { const q = par[psira = (psira + 1) % PN], c = rengi(renk[random() * renk.length | 0]); q.x = x + ara(-r, r); q.y = y + ara(-r, r); q.z = z + ara(-r, r); q.vx = v[0] + ara(-sv, sv); q.vy = v[1] + ara(-sv, sv); q.vz = v[2] + ara(-sv, sv); q.o = q.O = omur * ara(.7, 1.2); q.b0 = b[0] * ara(.7, 1.3); q.b1 = b[1]; q.c = c; q.a = a; q.yc = yc; q.sur = sur; }
}
export function parcacikAdim(dt) {
  for (let i = 0; i < PN; i++) { const q = par[i], j = i * 4; if (q.o <= 0) { pc[j + 3] = 0; ps[i] = 0; continue; } q.o -= dt; const k = 1 - q.o / q.O, s = exp(-q.sur * dt); q.vx *= s; q.vz *= s; q.vy = q.vy * s - q.yc * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; pp[i * 3] = q.x; pp[i * 3 + 1] = q.y; pp[i * 3 + 2] = q.z; pc[j] = q.c.r; pc[j + 1] = q.c.g; pc[j + 2] = q.c.b; pc[j + 3] = q.a * min(1, (1 - k) * 2.5) * min(1, k * 12 + .3); ps[i] = kar(q.b0, q.b1, k); }
  pg.attributes.position.needsUpdate = pg.attributes.renk.needsUpdate = pg.attributes.b.needsUpdate = true; pM.uniforms.olc.value = ekran.h * pr / (2 * Math.tan(kamera.fov * PI / 360));
}
export const parcacikSil = () => par.forEach(q => q.o = 0);

// ---- Damla ----
const siyah = new T.MeshStandardMaterial({ color: 0x231a3d, roughness: .15 }), beyaz = new T.MeshBasicMaterial({ color: 0xffffff }), yanak = new T.MeshStandardMaterial({ color: 0xff7fa8, roughness: .8, transparent: true, opacity: .8 }), agizM = new T.MeshStandardMaterial({ color: 0x8c2446, roughness: .6 });
const kureG = new T.SphereGeometry(1, 18, 14), gulG = new T.TorusGeometry(.12, .026, 6, 14, PI);
const YUZ = [[.62, .61, 1], [.6, .66, 1], [.78, .6, .92]]; // buz, su, buhar: yükseklik, öne uzaklık, boy
export class Damla {
  constructor(boy = 1, ana = true) {
    this.g = new T.Group(); this.ic = new T.Group(); this.g.add(this.ic); this.boy = boy; this.hal = 1; this.k = [0, 1, 0]; this.yay = 0; this.yayV = 0; this.kirp = ara(1, 4); this.t = random() * 9; this.ince = 1; this.yon = 0;
    this.gov = [['damla_buz', buzM], ['damla_su', suM], ['damla_buhar', buharM]].map(([a, m]) => { const o = new T.Mesh(M[a], m); o.castShadow = true; o.renderOrder = 2; this.ic.add(o); return o; });
    const y = this.yuz = new T.Group(), e = (g, m, x, yy, z, s) => { const o = new T.Mesh(g, m); o.position.set(x, yy, z); Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s); o.renderOrder = 3; y.add(o); return o; };
    this.gozler = [-1, 1].map(s => { const o = e(kureG, siyah, s * .235, .06, -.01, [.105, .135, .07]); const p = new T.Mesh(kureG, beyaz); p.position.set(-.32, .38, .82); p.scale.set(.32, .27, .3); p.renderOrder = 4; o.add(p); const q = new T.Mesh(kureG, beyaz); q.position.set(.35, -.35, .86); q.scale.set(.15, .13, .2); q.renderOrder = 4; o.add(q); return o; });
    [-1, 1].forEach(s => e(kureG, yanak, s * .4, -.11, -.1, [.1, .065, .05]));
    this.gulus = e(gulG, siyah, 0, -.08, .015, 1); this.gulus.rotation.z = PI; this.agz = e(kureG, agizM, 0, -.13, .0, [.09, .01, .05]); this.ic.add(y); this.ana = ana; this.agizA = 0; this.adim(0, 1); this.k = [0, 1, 0];
  }
  halOl(h, hemen) { if (this.hal !== h) { this.hal = h; this.yayV = 7; } if (hemen) this.k = [0, 1, 2].map(i => +(i === h)); }
  zipla(v = 5) { this.yayV += v; }
  adim(dt, konus = 0) {
    this.t += dt; const h = this.hal; let ty = 0, tz = 0, ts = 0, top = 0;
    for (let i = 0; i < 3; i++) { this.k[i] = yak(this.k[i], +(i === h), 11, dt); const k = this.k[i], o = this.gov[i]; o.visible = k > .02; o.scale.setScalar(max(.001, i === h ? k : k * .9)); ty += YUZ[i][0] * k; tz += YUZ[i][1] * k; ts += YUZ[i][2] * k; top += k; }
    this.yuz.position.set(0, ty / top, tz / top); this.yuz.scale.setScalar(ts / top);
    this.yayV += (-this.yay * 160 - this.yayV * 9) * dt; this.yay = sik(this.yay + this.yayV * dt, -.45, .5);
    const n = h === 2 ? sin(this.t * 2.6) * .045 : h === 1 ? sin(this.t * 3.4) * .028 : 0, s = 1 + this.yay + n; this.ic.scale.set(this.ince / Math.sqrt(s), s, this.ince < .9 ? 1.25 : 1 / Math.sqrt(s)); this.g.scale.setScalar(this.boy);
    if ((this.kirp -= dt) < 0) this.kirp = ara(1.8, 4.5); const g = this.kirp < .13 ? .12 : 1; for (const o of this.gozler) o.scale.y = .135 * g;
    this.agizA = yak(this.agizA, konus, 22, dt); this.agz.visible = this.agizA > .08; this.agz.scale.y = .02 + this.agizA * .085; this.gulus.visible = !this.agz.visible;
    this.g.rotation.y = this.yon;
  }
}

/** Bölüm bitince belleği boşalt (paylaşılan modeller hariç) */
export function temizle(g) { g.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.userData.at) { o.geometry.dispose(); if (o.material !== zeminM) o.material.dispose(); } }); PARCA.length = 0; sahne.remove(g); }
