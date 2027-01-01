// PROTOTYPE - NOT FOR PRODUCTION
// Çizim: her karede "şunu şuraya koy" denir, aynı modeller tek çağrıda çizilir. Yol ileride aşağı ve yana kıvrılır, hava bölgeye göre değişir
import * as T from 'three';
import { unzlibSync } from 'three/examples/jsm/libs/fflate.module.js';
import paket from './varlik.bin.z';
export { T };
const ham = unzlibSync(paket), hb = new DataView(ham.buffer, ham.byteOffset).getUint32(0, true), BAS = JSON.parse(new TextDecoder().decode(ham.subarray(4, 4 + hb)));
/** gök üstü, ufuk, güneş, güneş gücü, gök ışığı, yer ışığı, çevre gücü, yıldız, lamba, bulut rengi, sis başı, sis sonu */
const HAVA = {
  sahil: ['#2f97e6', '#c9eefb', '#fff0cf', 2.7, '#cfe8ff', '#b39a72', 1.35, 0, 0, '#ffffff', 42, 92], bozkir: ['#5aa6dd', '#ffe6b4', '#ffdf9e', 2.7, '#dfe7ee', '#c89b58', 1.25, 0, 0, '#fff6e2', 40, 90],
  dag: ['#5d93cf', '#dfeaf6', '#fff4e4', 2.35, '#cfe0fb', '#9fb0cc', 1.45, 0, 0, '#ffffff', 34, 82], sehir: ['#0d1240', '#553a86', '#a9b4ff', 1.35, '#7d86dc', '#5a4a86', 1.45, 1, 1, '#4d4a94', 36, 88], hurda: ['#5a3357', '#ff9a5e', '#ffb07a', 2.3, '#d8a6b4', '#9a5a4c', 1.25, .15, .8, '#d98a80', 34, 84]
}; for (const k in HAVA) HAVA[k] = HAVA[k].map(v => typeof v === 'string' ? new T.Color(v) : v);
export const U = { uUst: { value: new T.Color() }, uAlt: { value: new T.Color() }, uRes: { value: new T.Vector2(1, 1) }, uYildiz: { value: 0 }, uLamba: { value: 0 }, uT: { value: 0 }, uGunes: { value: new T.Color() }, uBuk: { value: new T.Vector2(0, .0011) }, uSis: { value: new T.Vector2(40, 90) }, uUfuk: { value: .7 } };
const BUK = 'uniform vec2 uBuk;vec3 buk(vec3 w){float d=max(0.,-w.z-6.);w.y-=d*d*uBuk.y;w.x+=d*d*uBuk.x;return w;}';
const GOKR = 'uniform vec3 uUst,uAlt;uniform vec2 uRes;uniform float uUfuk;vec3 gokRenk(){float y=gl_FragCoord.y/uRes.y;return mix(uAlt,uUst,smoothstep(uUfuk-.06,uUfuk+.5,y));}', SISF = 'uniform vec2 uSis;';
const TON = 'vec3 ton(vec3 c){vec3 a=max(c-.68,0.);return min(c,.68)+.34*(1.-exp(-a/.34));}';
let R, S, K, gunes, cevre, golge = 1, su; const M = {}, cizer = new Map(); export let kamera; export const say = { cagri: 0, ucgen: 0 };
function malzeme(tip) {
  const m = new T.MeshLambertMaterial({ vertexColors: true }); m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec3 aEk;varying vec3 vW,vNw,vEk;varying float vCam;${BUK}`).replace('#include <color_vertex>', 'vColor=vec4(pow(color.rgb,vec3(2.2)),1.);\n#ifdef USE_INSTANCING_COLOR\nvColor.rgb*=instanceColor.rgb;\n#endif\nvCam=1.-color.a;vEk=aEk;')
      .replace('#include <project_vertex>', 'vec4 w_=vec4(transformed,1.);vec3 n_=objectNormal;\n#ifdef USE_INSTANCING\nw_=instanceMatrix*w_;n_=mat3(instanceMatrix)*n_;\n#endif\nw_=modelMatrix*w_;vW=w_.xyz;vNw=n_;vec4 mvPosition=viewMatrix*vec4(buk(w_.xyz),1.);gl_Position=projectionMatrix*mvPosition;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW,vNw,vEk;varying float vCam;uniform float uLamba;uniform vec3 uGunes;${SISF}${GOKR}${TON}`).replace('#include <opaque_fragment>', `
      vec3 n_=normalize(vNw),b_=normalize(cameraPosition-vW);float k_=pow(1.-max(dot(n_,b_),0.),3.);
      ${tip === 'yumusak' ? 'outgoingLight=mix(outgoingLight,vColor.rgb*mix(uAlt,vec3(1.),.6),.5);' : `
      if(vCam>.8){vec3 r_=reflect(-b_,n_);vec3 g_=mix(uAlt,uUst,clamp(r_.y*.8+.45,0.,1.));float c_=step(.93,fract((vW.x+vW.y*.8)*.42+vEk.x));float y_=uLamba*step(.3,fract(vEk.x*7.3+floor(vW.y*.77)*.37+floor(vW.x*.95)*.61));
        outgoingLight=mix(outgoingLight*.55+g_*.38+c_*.16*(1.-uLamba),vColor.rgb*vec3(1.35,1.1,.9),y_*.95)+k_*g_*.25;}
      else if(vCam>.3)outgoingLight=vColor.rgb*1.5+k_*vColor.rgb; else outgoingLight+=k_*mix(uAlt,uGunes,.35)*.2;`}
      outgoingLight=mix(outgoingLight,vec3(1.,.97,.9),min(1.,vEk.y));if(vEk.z>0.)outgoingLight=mix(outgoingLight,vec3(.55,.85,1.)*(.55+.6*max(n_.y,0.))+k_*.5,vEk.z);if(vEk.z<0.)outgoingLight+=vec3(1.,.36,.05)*-vEk.z;outgoingLight=ton(outgoingLight);
      outgoingLight=mix(outgoingLight,gokRenk(),smoothstep(uSis.x,uSis.y,-vW.z));
      #include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => tip; return m;
}
class Yigin {   // aynı modelin bütün kopyaları
  constructor(ad, g, mat, gl) { this.g = g; this.mat = mat; this.gl = gl; this.n = 0; this.ad = ad; this.kur(8); }
  kur(c) { const e = this.m; this.c = c; const g = new T.BufferGeometry(); for (const k in this.g.attributes) g.setAttribute(k, this.g.attributes[k]); g.setIndex(this.g.index); this.ek = new T.InstancedBufferAttribute(new Float32Array(c * 3), 3); g.setAttribute('aEk', this.ek); const m = this.m = new T.InstancedMesh(g, this.mat, c); m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(c * 3), 3); if (e) { m.instanceMatrix.array.set(e.instanceMatrix.array); m.instanceColor.array.set(e.instanceColor.array); this.ek.array.set(e.geometry.attributes.aEk.array); S.remove(e); e.dispose(); } m.frustumCulled = false; m.castShadow = this.gl > 1; m.receiveShadow = this.gl > 0; for (const a of [m.instanceMatrix, m.instanceColor, this.ek]) a.setUsage(T.DynamicDrawUsage); S.add(m); }
}
const IYI = new T.Color(1, 1, 1);
/** ad modelini m yerine koy. renk: çarpan, tohum: pencere ışığı, parla: beyaza kayma (vuruldu), hal: + buz, - yanık */
export function koy(ad, m, renk = IYI, tohum = 0, parla = 0, hal = 0) { const y = cizer.get(ad); if (!y) throw Error('model yok: ' + ad); if (y.n >= y.c) y.kur(y.c * 2); const i = y.n++; m.toArray(y.m.instanceMatrix.array, i * 16); const c = y.m.instanceColor.array, e = y.ek.array, j = i * 3; c[j] = renk.r; c[j + 1] = renk.g; c[j + 2] = renk.b; e[j] = tohum; e[j + 1] = parla || 0; e[j + 2] = hal || 0; }
export const varMi = ad => cizer.has(ad);
const _q = new T.Quaternion(), _e = new T.Euler(), _p = new T.Vector3(), _s = new T.Vector3(), _a = new T.Vector3(), _b = new T.Vector3();
export const yeni = () => new T.Matrix4();
export function yer(m, x, y, z, dx = 0, dy = 0, dz = 0, s = 1, sy = s, sz = s) { return m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(dx, dy, dz, 'YXZ')), _s.set(s, sy, sz)); }

// ---- ışımalar: tek çağrıda yüzlerce parıltı, halka, şimşek, yer işareti. a=0 ekler, a=1 örter
let isiM, isiN = 0; const ISI = 420, iP = new Float32Array(ISI * 4), iQ = new Float32Array(ISI * 4), iC = new Float32Array(ISI * 4);
export const P_ = { parilti: 0, halka: 1, yildiz: 2, cizgi: 3, uyari: 4, golge: 5, cember: 6, duman: 7 };
/** tip, yer, en, boy, renk, güç, ort: 0 ışık 1 boya, don: dönüş, yat: yere yatık */
export function isi(tip, x, y, z, en, boy, r, g, b, guc = 1, ort = 0, don = 0, yat = 0) { if (isiN >= ISI) return; const i = isiN++ * 4; iP[i] = x; iP[i + 1] = y; iP[i + 2] = z; iP[i + 3] = don; iQ[i] = en; iQ[i + 1] = boy; iQ[i + 2] = tip; iQ[i + 3] = yat ? 1 + ort : -1 - ort; iC[i] = r * guc; iC[i + 1] = g * guc; iC[i + 2] = b * guc; iC[i + 3] = guc; }
function isiKur() {
  const g = new T.InstancedBufferGeometry(), b = new T.PlaneGeometry(1, 1, 1, 10); g.setAttribute('position', b.attributes.position); g.setAttribute('uv', b.attributes.uv); g.setIndex(b.index); for (const [k, a] of [['aP', iP], ['aQ', iQ], ['aC', iC]]) g.setAttribute(k, new T.InstancedBufferAttribute(a, 4).setUsage(T.DynamicDrawUsage));
  isiM = new T.Mesh(g, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
    vertexShader: `attribute vec4 aP,aQ,aC;varying vec2 v;varying vec4 c;varying float tp,ot,ds;varying vec2 ol;${BUK}void main(){v=uv*2.-1.;c=aC;tp=aQ.z;ot=abs(aQ.w)-1.;ol=aQ.xy;float s=sin(aP.w),k=cos(aP.w);vec2 q=position.xy*aQ.xy;q=vec2(q.x*k-q.y*s,q.x*s+q.y*k);ds=-aP.z;if(aQ.w>0.){vec3 w=aP.xyz+vec3(q.x,0.,-q.y);ds=-w.z;gl_Position=projectionMatrix*viewMatrix*vec4(buk(w),1.);}else{vec4 m=viewMatrix*vec4(buk(aP.xyz),1.);m.xy+=q;gl_Position=projectionMatrix*m;}}`,
    fragmentShader: `varying vec2 v;varying vec4 c;varying float tp,ot,ds;varying vec2 ol;uniform float uT;uniform vec2 uSis;float h(float n){return fract(sin(n*91.7)*43758.5);}
    void main(){float d=length(v),a=0.;vec3 r=c.rgb;
      if(tp<.5){a=pow(max(0.,1.-d),2.2);r+=c.a*vec3(1.)*pow(max(0.,1.-d*1.9),3.)*.8;}
      else if(tp<1.5){a=smoothstep(.24,0.,abs(d-.76))*smoothstep(1.,.9,d);}
      else if(tp<2.5){float n=atan(v.y,v.x);float q=max(0.,1.-d*(1.15+.75*sin(n*4.)*sin(n*3.+1.)));a=pow(q,1.5);r+=c.a*vec3(1.,.95,.8)*pow(max(0.,1.-d*2.),2.);}
      else if(tp<3.5){float w=0.;w+=(h(floor(v.y*4.+uT*24.))-.5)*.9*(1.-abs(v.y));float q=abs(v.x-w);a=smoothstep(.34,0.,q);r+=c.a*vec3(1.)*smoothstep(.12,0.,q);}
      else if(tp<4.5){vec2 p=(v*.5+.5)*ol;float e=smoothstep(.16,.04,min(min(p.x,ol.x-p.x),min(p.y,ol.y-p.y)));float s=step(.5,fract((p.x+p.y)*.55-uT*.9));a=max(e,.28+.42*s);}
      else if(tp<5.5){a=pow(max(0.,1.-d),1.3);}
      else if(tp<6.5){a=max(smoothstep(.12,0.,abs(d-.88)),step(d,.88)*.3);}
      else{a=smoothstep(1.,.2,d)*.8;}
      float f=1.-smoothstep(uSis.x,uSis.y,ds);a*=f;gl_FragColor=vec4(r*a,a*ot*c.a);
      #include <colorspace_fragment>
    }` })); isiM.frustumCulled = false; isiM.renderOrder = 5; S.add(isiM);
}
// ---- tabela yüzleri: yazı ve simge tuvalden gelir, yalnız değişince yeniden çizilir
const LV = [], LN = 26; let lvN = 0;
function levhaKur() {
  for (let i = 0; i < LN; i++) { const c = document.createElement('canvas'); c.width = 256; c.height = 176; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.generateMipmaps = true; const m = new T.Mesh(new T.PlaneGeometry(1, .6875), new T.ShaderMaterial({ transparent: true, uniforms: { ...U, h: { value: t }, g: { value: 1 }, p: { value: 0 } }, vertexShader: `varying vec2 v;varying float d;${BUK}void main(){v=uv;vec4 w=modelMatrix*vec4(position,1.);d=-w.z;gl_Position=projectionMatrix*viewMatrix*vec4(buk(w.xyz),1.);}`, fragmentShader: `uniform sampler2D h;uniform float g,p;varying vec2 v;varying float d;${SISF}${GOKR}void main(){vec4 c=texture2D(h,v);if(c.a<.02)discard;c.rgb=mix(c.rgb*g,vec3(1.),p);c.rgb=mix(c.rgb,gokRenk(),smoothstep(uSis.x+10.,uSis.y+6.,d)*.85);gl_FragColor=c;\n#include <colorspace_fragment>\n}` })); m.visible = false; m.frustumCulled = false; m.renderOrder = 3; S.add(m); LV.push({ m, c, x: c.getContext('2d'), t, k: '', kul: '' }); }
}
/** kim: kalıcı kimlik (aynı tabela aynı yüzde kalsın), anahtar: içerik değişince ciz(ctx) yeniden çağrılır */
export function levha(kim, anahtar, ciz, x, y, z, en, egim = -.5, parla = 0, guc = 1) {
  let l = LV.find(q => q.kul === kim) || LV.find(q => !q.kul); if (!l) return; l.kul = kim; l.can = 2; if (l.k !== anahtar) { l.k = anahtar; l.x.clearRect(0, 0, 256, 176); ciz(l.x); l.t.needsUpdate = true; } l.m.visible = true; l.m.position.set(x, y, z); l.m.rotation.x = egim; l.m.scale.setScalar(en); l.m.material.uniforms.p.value = parla; l.m.material.uniforms.g.value = guc;
}
export function kur(tuval, ucuz) {
  golge = !ucuz; R = new T.WebGLRenderer({ canvas: tuval, antialias: !ucuz, powerPreference: 'high-performance', stencil: false }); R.shadowMap.enabled = golge; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.NoToneMapping; S = new T.Scene(); K = kamera = new T.PerspectiveCamera(40, 1, 1, 190);
  gunes = new T.DirectionalLight('#fff', 2); gunes.castShadow = golge; gunes.shadow.mapSize.set(1024, 1536); Object.assign(gunes.shadow.camera, { left: -12, right: 12, top: 25, bottom: -17, near: 1, far: 80 }); gunes.shadow.bias = -.0008; gunes.shadow.normalBias = .04; gunes.shadow.radius = 2.5; gunes.position.set(-13, 30, 2); gunes.target.position.set(0, 0, -14); S.add(gunes, gunes.target); cevre = new T.HemisphereLight('#fff', '#888', 1); S.add(cevre);
  const kati = malzeme('kati'), yum = malzeme('yumusak'), o = 4 + hb;
  for (const [ad, [n, i, of, i2, olc]] of Object.entries(BAS.m)) { const g = new T.BufferGeometry(), v = new Int16Array(ham.slice(o + of, o + of + n * 16).buffer), P = new Float32Array(n * 3), N = new Int8Array(n * 4), C = new Uint8Array(n * 4), B = new Uint8Array(v.buffer); for (let j = 0; j < n; j++) { for (let q = 0; q < 3; q++) P[j * 3 + q] = v[j * 8 + q] / olc; for (let q = 0; q < 4; q++) { N[j * 4 + q] = B[j * 16 + 8 + q]; C[j * 4 + q] = B[j * 16 + 12 + q]; } } g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 4, true)); g.setAttribute('color', new T.BufferAttribute(C, 4, true)); g.setIndex(new T.BufferAttribute(new Uint16Array(ham.slice(o + of + n * 16, o + of + n * 16 + i * 2).buffer), 1)); M[ad] = g;
    if (i2) { const h = new T.BufferGeometry(), b = o + of + n * 16 + Math.ceil(i / 2) * 4; for (const k in g.attributes) h.setAttribute(k, g.attributes[k]); h.setIndex(new T.BufferAttribute(new Uint16Array(ham.slice(b, b + i2 * 2).buffer), 1)); M[ad + '~'] = h; } }
  const el = (ad, g, r = [1, 1, 1], a = 1) => { const n = g.attributes.position.count; g.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 4).map((_, i) => i % 4 < 3 ? r[i % 4] : a), 4)); M[ad] = g; };
  el('puf', new T.IcosahedronGeometry(1, 1)); el('mermi', new T.CapsuleGeometry(.055, .6, 2, 6).rotateX(Math.PI / 2), [1, 1, 1], .4); el('parca', new T.BoxGeometry(1, 1, 1)); el('kar', new T.OctahedronGeometry(1, 0), [1, 1, 1], .4);
  const YUM = new Set(['bulut0', 'bulut1', 'puf']), YER = /^(z_|yol|tepe|mermi|kar$)/; for (const ad in M) cizer.set(ad, new Yigin(ad, M[ad], YUM.has(ad) ? yum : kati, YUM.has(ad) || /^tepe|mermi|kar$/.test(ad) ? 0 : YER.test(ad) ? 1 : 2));
  const g = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: U, depthTest: false, depthWrite: false, vertexShader: 'void main(){gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: `${GOKR}uniform float uYildiz,uT;uniform vec3 uGunes;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    void main(){vec3 c=gokRenk();vec2 a=gl_FragCoord.xy/min(uRes.x,uRes.y),r=uRes/min(uRes.x,uRes.y);float y=gl_FragCoord.y/uRes.y;vec2 m=vec2(r.x*.76,r.y*(uUfuk+(1.-uUfuk)*.62));float d=length(a-m);
      if(uYildiz>.01){vec2 p=a*17.,i=floor(p),f=fract(p)-.5;float q=h(i);vec2 o=(vec2(h(i+3.1),h(i+7.7))-.5)*.7;c+=uYildiz*step(.62,q)*smoothstep(.1*fract(q*91.)+.03,0.,length(f-o))*(.6+.4*sin(uT*(1.+3.*fract(q*37.))))*smoothstep(uUfuk,uUfuk+.1,y);}
      float R=.07;c+=uGunes*(.32*exp(-max(0.,d-R)*5.5)+.12*exp(-d*1.6));c=mix(c,mix(uGunes,vec3(1.),.55),smoothstep(R,R-.008,d));gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }` })); g.frustumCulled = false; g.renderOrder = -10; S.add(g);
  su = new T.Mesh(new T.PlaneGeometry(90, 130, 30, 44).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: { ...U, k: { value: 0 } }, vertexShader: `varying vec3 w;uniform float k;${BUK}void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(buk(w),1.);}`, fragmentShader: `varying vec3 w;uniform float k,uT;uniform vec3 uGunes;${SISF}${GOKR}void main(){vec2 p=vec2(w.x,w.z-k);float s=-16.2-w.x+sin(p.y*.35+uT*.5)*.5+sin(p.y*.9)*.2;float a=sin(p.x*.7+p.y*.5+uT*1.1)+sin(p.x*-.4+p.y*.9-uT*.9)+sin(p.x*1.7+uT*1.6+p.y*.2)*.6;vec3 c=mix(vec3(.08,.62,.68),vec3(.02,.28,.55),smoothstep(0.,14.,s));c+=smoothstep(1.5,2.5,a)*.28;c=mix(c,vec3(1.),smoothstep(.55+.35*sin(uT*.8+p.y*.2),.1,abs(s-.5))*.85);c=mix(c,gokRenk(),smoothstep(uSis.x,uSis.y,-w.z));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}` })); su.position.set(-61.2, -.62, -48); su.visible = false; su.frustumCulled = false; S.add(su); isiKur(); levhaKur();
}
const _g = HAVA.sahil.map(v => v.isColor ? v.clone() : v); export const hava = _g;
/** a havasından b havasına t kadar */
export function gokyuzu(a, b = a, t = 0) { a = HAVA[a]; b = HAVA[b]; for (let j = 0; j < a.length; j++) if (a[j].isColor) _g[j].copy(a[j]).lerp(b[j], t); else _g[j] = a[j] + (b[j] - a[j]) * t; U.uUst.value.copy(_g[0]); U.uAlt.value.copy(_g[1]); U.uGunes.value.copy(_g[2]); gunes.color.copy(_g[2]); gunes.intensity = _g[3]; cevre.color.copy(_g[4]); cevre.groundColor.copy(_g[5]); cevre.intensity = _g[6]; U.uYildiz.value = _g[7]; U.uLamba.value = _g[8]; U.uSis.value.set(_g[10], _g[11]); }
export function suKoy(v, kay) { su.visible = v; su.material.uniforms.k.value = kay; }
export function olcu(w, h, dpr) { R.setPixelRatio(dpr); R.setSize(w, h, false); R.getDrawingBufferSize(U.uRes.value); K.aspect = w / h; K.updateProjectionMatrix(); }
export function ciz() {
  K.updateMatrixWorld(); _a.set(0, 0, -95); buk(_a); _a.project(K); U.uUfuk.value = Math.max(.3, Math.min(1.1, (_a.y + 1) / 2));
  for (const y of cizer.values()) { y.m.count = y.n; y.m.visible = y.n > 0; if (y.n) { const g = (b, k) => { b.clearUpdateRanges(); b.addUpdateRange(0, y.n * k); b.needsUpdate = true; }; g(y.m.instanceMatrix, 16); g(y.m.instanceColor, 3); g(y.ek, 3); } y.n = 0; }
  isiM.geometry.instanceCount = isiN; isiM.visible = isiN > 0; for (const k of ['aP', 'aQ', 'aC']) { const a = isiM.geometry.attributes[k]; a.clearUpdateRanges(); a.addUpdateRange(0, isiN * 4); a.needsUpdate = true; } isiN = 0; for (const l of LV) if (l.kul && --l.can <= 0) { l.kul = ''; l.m.visible = false; }
  R.render(S, K); say.cagri = R.info.render.calls; say.ucgen = R.info.render.triangles;
}
export const buk = v => { const d = Math.max(0, -v.z - 6); v.y -= d * d * U.uBuk.value.y; v.x += d * d * U.uBuk.value.x; return v; };
export const ekranda = (x, y, z) => { buk(_a.set(x, y, z)).project(K); return [(_a.x + 1) / 2, (1 - _a.y) / 2]; };
