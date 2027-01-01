// PROTOTYPE - NOT FOR PRODUCTION
// Çizim: her karede "şunu şuraya koy" denir, aynı modeller tek çağrıda çizilir. Renkler köşelerde, gökyüzü katla değişir
import * as T from 'three';
import { unzlibSync } from 'three/examples/jsm/libs/fflate.module.js';
import paket from './varlik.bin.z';
export { T };
const ham = unzlibSync(paket), hb = new DataView(ham.buffer, ham.byteOffset).getUint32(0, true), BAS = JSON.parse(new TextDecoder().decode(ham.subarray(4, 4 + hb)));
export const EV = BAS.ev;
/** kat, gök üstü, gök altı, güneş rengi, güneş gücü, gök ışığı, yer ışığı, çevre gücü, yıldız, lamba, bulut rengi */
const GOK = [
  [0, '#3f9fe0', '#cdeefa', '#fff0d2', 2.5, '#cfe8ff', '#b79a78', 1.35, 0, 0, '#ffffff'], [9, '#2f8fdc', '#b5e4fb', '#fff3dc', 2.55, '#cfe8ff', '#a89a8a', 1.35, 0, 0, '#ffffff'],
  [19, '#3b8fd6', '#ffe3ae', '#ffe0a6', 2.5, '#d9e6f5', '#c79b70', 1.3, 0, .1, '#fff4e0'], [28, '#4f6fb8', '#ffb377', '#ffb978', 2.35, '#c9bfe0', '#c98a68', 1.25, .05, .5, '#ffd9bd'],
  [36, '#3a3f86', '#f27d72', '#ff9a78', 1.95, '#a99ad2', '#a06a78', 1.25, .35, .85, '#e8a6b4'], [45, '#141c4e', '#5c4c96', '#b9c4ff', 1.5, '#7f8ad0', '#54508a', 1.3, .85, 1, '#7f86c8'],
  [58, '#070b24', '#1d2f6c', '#cfe0ff', 1.65, '#6f86cc', '#39407a', 1.25, 1, 1, '#5d6fb4'], [80, '#03040f', '#131a48', '#dfeaff', 1.8, '#6f86cc', '#2d3468', 1.2, 1, 1, '#46569c']
].map(g => g.map((v, i) => typeof v === 'string' ? new T.Color(v) : v));
export const U = { uUst: { value: new T.Color() }, uAlt: { value: new T.Color() }, uRes: { value: new T.Vector2(1, 1) }, uYildiz: { value: 0 }, uLamba: { value: 0 }, uSis: { value: 1 }, uKamY: { value: 0 }, uT: { value: 0 }, uGunes: { value: new T.Color() }, uKay: { value: 0 } };
const GOKRENK = `uniform vec3 uUst,uAlt;uniform vec2 uRes;vec3 gokRenk(){float y=gl_FragCoord.y/uRes.y;return mix(uAlt,uUst,smoothstep(-.05,1.05,y));}`;
const TON = `vec3 ton(vec3 c){vec3 a=max(c-.62,0.);return min(c,.62)+.38*(1.-exp(-a/.38));}`;
let R, S, K, gunes, cevre, isik, halka, golge = 1; const M = {}, cizer = new Map(); export let kamera;
export const say = { cagri: 0, ucgen: 0 };
function malzeme(tip) {
  const m = new T.MeshLambertMaterial({ vertexColors: true }); m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec3 aEk;varying vec3 vW,vNw,vEk;varying float vCam;`).replace('#include <color_vertex>', `vColor=vec4(pow(color.rgb,vec3(2.2)),1.);\n#ifdef USE_INSTANCING_COLOR\nvColor.rgb*=instanceColor.rgb;\n#endif\nvCam=1.-color.a;vEk=aEk;`).replace('#include <fog_vertex>', `vec4 w_=vec4(transformed,1.);vec3 n_=objectNormal;\n#ifdef USE_INSTANCING\nw_=instanceMatrix*w_;n_=mat3(instanceMatrix)*n_;\n#endif\nvW=(modelMatrix*w_).xyz;vNw=n_;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW,vNw,vEk;varying float vCam;uniform float uLamba,uSis,uKamY,uYildiz;uniform vec3 uGunes;${GOKRENK}${TON}`).replace('#include <opaque_fragment>', `
      vec3 n_=normalize(vNw),b_=normalize(cameraPosition-vW);float k_=pow(1.-max(dot(n_,b_),0.),3.);
      ${tip === 'yumusak' ? 'outgoingLight=mix(outgoingLight,vColor.rgb*mix(uAlt,vec3(1.),.6),.45);' : `
      if(vCam>.5){vec3 r_=reflect(-b_,n_);vec3 g_=mix(uAlt,uUst,clamp(r_.y*.8+.45,0.,1.));float c_=step(.93,fract((vW.x+vW.y*.8-vW.z)*.42+vEk.x));
        float y_=uLamba*step(.28,fract(vEk.x*7.3+floor(vW.y*.55)*.37));vec3 i_=vColor.rgb*vec3(1.,.78,.5);
        outgoingLight=mix(outgoingLight*.55+g_*.38+c_*.16*(1.-uLamba),mix(vec3(1.,.5,.13),vColor.rgb,.12)*1.02,y_*.92)+k_*g_*.25;}
      else outgoingLight+=k_*mix(uAlt,uGunes,.3)*.13;`}
      outgoingLight+=vEk.y*vec3(1.,.82,.45);outgoingLight=ton(outgoingLight);
      float f_=smoothstep(13.,27.,length(vW.xz))*(1.-smoothstep(5.,14.,vW.y));float h_=smoothstep(10.,58.,uKamY-vW.y)*.93;f_=max(f_*step(0.,uKamY),h_*uSis);outgoingLight=mix(outgoingLight,gokRenk(),max(f_,vEk.z));
      #include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => tip; return m;
}
class Yigin {   // aynı modelin bütün kopyaları
  constructor(ad, g, mat, golgeli) { this.g = g; this.mat = mat; this.gl = golgeli; this.n = 0; this.ad = ad; this.kur(8); }
  kur(c) { const e = this.m; this.c = c; const g = new T.BufferGeometry(); for (const k in this.g.attributes) g.setAttribute(k, this.g.attributes[k]); g.setIndex(this.g.index); this.ek = new T.InstancedBufferAttribute(new Float32Array(c * 3), 3); g.setAttribute('aEk', this.ek); const m = this.m = new T.InstancedMesh(g, this.mat, c); m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(c * 3), 3); if (e) { m.instanceMatrix.array.set(e.instanceMatrix.array); m.instanceColor.array.set(e.instanceColor.array); this.ek.array.set(e.geometry.attributes.aEk.array); S.remove(e); e.dispose(); } m.frustumCulled = false; m.castShadow = this.gl > 1; m.receiveShadow = this.gl > 0; for (const a of [m.instanceMatrix, m.instanceColor, this.ek]) a.setUsage(T.DynamicDrawUsage); S.add(m); }
}
const IYI = new T.Color(1, 1, 1);
/** ad modelini m yerine koy. renk: çarpan, tohum: pencerelerin ışığı, parla: ek ışık, soluk: gökyüzüne karışma */
export function koy(ad, m, renk = IYI, tohum = 0, parla = 0, soluk = 0) { const y = cizer.get(ad); if (!y) throw Error('model yok: ' + ad); if (y.n >= y.c) y.kur(y.c * 2); const i = y.n++; m.toArray(y.m.instanceMatrix.array, i * 16); const c = y.m.instanceColor.array, e = y.ek.array, j = i * 3; c[j] = renk.r; c[j + 1] = renk.g; c[j + 2] = renk.b; e[j] = tohum; e[j + 1] = parla; e[j + 2] = soluk; }
const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _p = new T.Vector3(), _s = new T.Vector3();
export function yer(x, y, z, dx = 0, dy = 0, dz = 0, s = 1, sy = s, sz = s) { return _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(dx, dy, dz, 'YXZ')), _s.set(s, sy, sz)); }
const _a = new T.Vector3(), _b = new T.Vector3(), Y1 = new T.Vector3(0, 1, 0);
export function ip(x, y, z, x2, y2, z2, r, renk) { _a.set(x, y, z); _b.set(x2, y2, z2).sub(_a); const l = _b.length(); koy('ip', _m.compose(_a, _q.setFromUnitVectors(Y1, _b.divideScalar(l || 1)), _s.set(r, l, r)), renk); }
export function kur(tuval, ucuz) {
  golge = !ucuz; R = new T.WebGLRenderer({ canvas: tuval, antialias: !ucuz, powerPreference: 'default', stencil: false }); R.shadowMap.enabled = golge; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.NoToneMapping; R.info.autoReset = true; S = new T.Scene(); K = kamera = new T.PerspectiveCamera(30, 1, 4, 260);
  gunes = new T.DirectionalLight('#fff', 2); gunes.castShadow = golge; gunes.shadow.mapSize.set(1024, 1024); Object.assign(gunes.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 70 }); gunes.shadow.bias = -.0006; gunes.shadow.normalBias = .035; gunes.shadow.radius = 3; S.add(gunes, gunes.target); cevre = new T.HemisphereLight('#fff', '#888', 1); S.add(cevre);
  const kati = malzeme('kati'), yum = malzeme('yumusak'); let o = (4 + hb);
  for (const [ad, [n, i, of, i2]] of Object.entries(BAS.m)) { const g = new T.BufferGeometry(), v = new Int16Array(ham.slice(o + of, o + of + n * 16).buffer), P = new Float32Array(n * 3), N = new Int8Array(n * 4), C = new Uint8Array(n * 4), B = new Uint8Array(v.buffer); for (let j = 0; j < n; j++) { P[j * 3] = v[j * 8] / 1000; P[j * 3 + 1] = v[j * 8 + 1] / 1000; P[j * 3 + 2] = v[j * 8 + 2] / 1000; for (let q = 0; q < 4; q++) { N[j * 4 + q] = B[j * 16 + 8 + q]; C[j * 4 + q] = B[j * 16 + 12 + q]; } } g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 4, true)); g.setAttribute('color', new T.BufferAttribute(C, 4, true)); g.setIndex(new T.BufferAttribute(new Uint16Array(ham.slice(o + of + n * 16, o + of + n * 16 + i * 2).buffer), 1)); M[ad] = g;
    if (i2) { const h = new T.BufferGeometry(), b = o + of + n * 16 + Math.ceil(i / 2) * 4; for (const k in g.attributes) h.setAttribute(k, g.attributes[k]); h.setIndex(new T.BufferAttribute(new Uint16Array(ham.slice(b, b + i2 * 2).buffer), 1)); M[ad + '~'] = h; } }
  const el = (ad, g, r = [1, 1, 1]) => { const n = g.attributes.position.count; g.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 4).map((_, i) => i % 4 < 3 ? r[i % 4] : 1), 4)); M[ad] = g; };
  const c = new T.CylinderGeometry(1, 1, 1, 6, 1, true); c.translate(0, .5, 0); el('ip', c); el('puf', new T.IcosahedronGeometry(1, 2)); { const b = new T.PlaneGeometry(1, .6), a = b.clone(); a.rotateY(Math.PI); const g = new T.BufferGeometry(); for (const k of ['position', 'normal']) { const z = new Float32Array(24); z.set(b.attributes[k].array); z.set(a.attributes[k].array, 12); g.setAttribute(k, new T.BufferAttribute(z, 3)); } g.setIndex([...b.index.array, ...[...a.index.array].map(i => i + 4)]); el('kagit', g); }
  const YUM = new Set(['bulut0', 'bulut1', 'puf', 'kagit']), GOLGESIZ = new Set(['balon', 'ucak', 'kus', 'kanat', 'mahalle']); for (const ad in M) cizer.set(ad, new Yigin(ad, M[ad], YUM.has(ad) ? yum : kati, YUM.has(ad) ? 0 : GOLGESIZ.has(ad) ? 1 : 2));
  // gökyüzü: yıldız, ay, samanyolu
  const g = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: U, depthTest: false, depthWrite: false, vertexShader: 'void main(){gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: `${GOKRENK}uniform float uYildiz,uT,uKay;uniform vec3 uGunes;
    float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float yl(vec2 p,float e){vec2 i=floor(p),f=fract(p)-.5;float r=h(i);vec2 o=(vec2(h(i+3.1),h(i+7.7))-.5)*.7;float d=length(f-o),b=step(e,r);return b*smoothstep(.09*fract(r*91.)+.03,0.,d)*(.65+.35*sin(uT*(1.+3.*fract(r*37.))+r*60.));}
    float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){vec3 c=gokRenk();vec2 a=gl_FragCoord.xy/min(uRes.x,uRes.y),p=a+vec2(0.,uKay);
      if(uYildiz>.01){float s=yl(p*13.,.62)+yl(p*26.+9.,.72)*.7;float q=dot(p,normalize(vec2(.8,-.6)));float b=exp(-pow((fract(q*.35+.1)-.5)*5.,2.));float z=nz(p*3.)*.6+nz(p*7.)*.4;c+=uYildiz*(s*vec3(.95,.97,1.)+b*z*vec3(.20,.17,.36)*.6);
        vec2 r=uRes/min(uRes.x,uRes.y),m=vec2(r.x*.8,r.y*.72);float d=length(a-m),R=.085;float ay=smoothstep(R,R-.006,d);vec2 g=(a-m)/R;float kr=smoothstep(.34,.28,length(g-vec2(-.3,.25)))*.1+smoothstep(.22,.17,length(g-vec2(.35,-.2)))*.12+smoothstep(.16,.12,length(g-vec2(-.1,-.5)))*.1;c=mix(c,vec3(1.,.95,.82)*(1.-kr),ay*uYildiz);c+=uYildiz*vec3(.5,.52,.7)*.28*exp(-max(0.,d-R)*9.)*(1.-ay);}
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }` })); g.frustumCulled = false; g.renderOrder = -10; S.add(g);
  // ışık sütunu: evin ineceği yer
  isik = new T.Mesh(new T.BoxGeometry(1, 1, 1, 1, 1, 1).translate(0, .5, 0), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { a: { value: new T.Vector3() }, b: { value: new T.Vector3() }, o: { value: new T.Vector2() }, r: { value: new T.Color() }, g: { value: 1 }, t: { value: 0 } }, vertexShader: 'uniform vec3 a,b;uniform vec2 o;varying vec2 v;varying float y,n;void main(){y=position.y;v=uv;n=abs(normal.y);vec3 p=mix(b,a,y);p.xz+=position.xz*o;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}', fragmentShader: 'uniform vec3 r;uniform float g,t;varying vec2 v;varying float y,n;void main(){if(n>.5)discard;float e=smoothstep(.035+.03*t,0.,min(v.x,1.-v.x));float f=pow(1.-y,2.2);gl_FragColor=vec4(r,g*(f*(.34+.3*t)+e*(.25+.55*f)+smoothstep(.05+.04*t,0.,y)*.75));\n#include <colorspace_fragment>\n}' })); isik.frustumCulled = false; isik.visible = false; S.add(isik);
  halka = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 1 }, r: { value: new T.Color('#ffd257') } }, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float t;uniform vec3 r;varying vec2 v;void main(){vec2 q=abs(v);float d=max(q.x,q.y)*.55+length(v)*.45;float w=.16*(1.-t)+.02;float a=smoothstep(w,0.,abs(d-t*.86))*(1.-t);gl_FragColor=vec4(r,a);\n#include <colorspace_fragment>\n}' })); halka.visible = false; S.add(halka);
}
export function isikKoy(v) { isik.visible = !!v; if (!v) return; const u = isik.material.uniforms; u.a.value.set(v.x, v.y, v.z); u.b.value.set(v.bx, v.by, v.bz); u.o.value.set(v.w, v.d); u.t.value = v.tam; u.r.value.set(v.tam ? '#ffc93a' : '#ffffff'); u.g.value = v.g; }
export function halkaKoy(x, y, z, t, b) { halka.visible = t < 1; if (t < 1) { halka.position.set(x, y, z); halka.scale.setScalar(b); halka.material.uniforms.t.value = t; } }
const _g = GOK[0].map(v => v.isColor ? v.clone() : v); export let hava = _g;
/** kat: gökyüzünün kaçıncı kata göre boyanacağı */
export function gokyuzu(kat) { let i = 0; while (i < GOK.length - 2 && kat > GOK[i + 1][0]) i++; const a = GOK[i], b = GOK[i + 1], t = Math.max(0, Math.min(1, (kat - a[0]) / (b[0] - a[0]))); for (let j = 1; j < a.length; j++) if (a[j].isColor) _g[j].copy(a[j]).lerp(b[j], t); else _g[j] = a[j] + (b[j] - a[j]) * t; U.uUst.value.copy(_g[1]); U.uAlt.value.copy(_g[2]); U.uGunes.value.copy(_g[3]); gunes.color.copy(_g[3]); gunes.intensity = _g[4]; cevre.color.copy(_g[5]); cevre.groundColor.copy(_g[6]); cevre.intensity = _g[7]; U.uYildiz.value = _g[8]; U.uLamba.value = _g[9]; }
export function olcu(w, h, dpr) { R.setPixelRatio(dpr); R.setSize(w, h, false); R.getDrawingBufferSize(U.uRes.value); K.aspect = w / h; K.updateProjectionMatrix(); }
/** Golge alanı hedefin çevresinde, piksel piksel kayar: kenarlar titremez */
export function ciz(hx, hy, hz, gen) {
  const a = 22 * gen / 1024; hy = Math.round(hy / a) * a; gunes.target.position.set(hx, hy, hz); gunes.position.set(hx + 9, hy + 27, hz + 19); const sc = gunes.shadow.camera; if (sc.right !== 11 * gen) { sc.left = sc.bottom = -11 * gen; sc.right = sc.top = 11 * gen; sc.far = 70 * gen; sc.updateProjectionMatrix(); }
  U.uKamY.value = hy; for (const y of cizer.values()) { y.m.count = y.n; y.m.visible = y.n > 0; if (y.n) { const g = (b, k) => { b.clearUpdateRanges(); b.addUpdateRange(0, y.n * k); b.needsUpdate = true; }; g(y.m.instanceMatrix, 16); g(y.m.instanceColor, 3); g(y.ek, 3); } y.n = 0; }
  R.render(S, K); say.cagri = R.info.render.calls; say.ucgen = R.info.render.triangles;
}
export const ekranda = (x, y, z) => { _a.set(x, y, z).project(K); return [(_a.x + 1) / 2, (1 - _a.y) / 2]; };
