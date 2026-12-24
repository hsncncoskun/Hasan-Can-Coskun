// Harita motoru: arazi, deniz, ağaçlar, yapılar, gezinme. Arayüz arayuz.js içinde.
import * as T from './three.min.js';
import { yerlesimler, cam, mese, gemi, araba, kus, balina } from './yapilar.js';
import { YERLER } from './veri.js';
const { PI, sin, cos, tan, atan2, hypot, min, max, abs, floor, round, exp, sqrt } = Math, N = 1024, D = 1000;
export const sik = (v, a, b) => max(a, min(b, v)), yum = t => t * t * (3 - 2 * t);
export const CEKIK = -14, sade = matchMedia('(prefers-reduced-motion:reduce)').matches, telefon = min(screen.width, screen.height) < 600;
const cv = document.getElementById('cv'), hafif = location.search.includes('hafif');
let ren; try { ren = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch (e) { document.body.classList.add('webglyok'); throw e; }
ren.outputColorSpace = 'srgb-linear'; // renkleri gölgelendiriciler hazır verir
let dpr = min(devicePixelRatio || 1, hafif ? 1 : 2); const sah = new T.Scene(), kam = new T.PerspectiveCamera(40, 1, 1, 4000); export const kamera = kam;
export const G = { x: 520, z: 480, u: 900, y: 0, e: 1.02 }, H = { ...G }; // şu an ve hedef: x,z odak, u uzaklık, y yön, e eğim (0 tepeden)
export const D_ = { deniz: 0, denizH: 0, ciz: 0, cizH: 0, gece: 0, geceH: 0, bolge: 0, bolgeH: 0, yol: 1, agac: true, canli: true, alt: 0, sol: 0 };
const resim = async (u, ham) => { const r = await fetch(u); if (!r.ok) throw Error(u); const b = await r.blob(); try { return await createImageBitmap(b, ham ? { colorSpaceConversion: 'none', premultiplyAlpha: 'none' } : {}); } catch { return new Promise((ok, no) => { const i = new Image; i.onload = () => ok(i); i.onerror = no; i.src = URL.createObjectURL(b); }); } };
const doku = (g, mip) => { const t = new T.Texture(g); t.flipY = false; t.generateMipmaps = !!mip; t.minFilter = mip ? T.LinearMipmapLinearFilter : T.LinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = mip ? 4 : 1; t.needsUpdate = true; return t; };
export let YUK, konum, veri; let ORT;
export function yuk(x, z) { const a = sik(x / D * N - .5, 0, N - 1.001), b = sik(z / D * N - .5, 0, N - 1.001), i = floor(a), j = floor(b), u = a - i, v = b - j, k = j * N + i; return (YUK[k] * (1 - u) + YUK[k + 1] * u) * (1 - v) + (YUK[k + N] * (1 - u) + YUK[k + N + 1] * u) * v; }
const ort = (x, z, c) => ORT[(sik(floor(z / D * N), 0, N - 1) * N + sik(floor(x / D * N), 0, N - 1)) * 4 + c];
export const yuzey = (x, z) => max(yuk(x, z), D_.deniz * CEKIK);
export const toprak = (x, z) => round(ort(x, z, 2) / 30);
const U = { uZ: { value: 0 }, uDeniz: { value: 0 }, uCiz: { value: 0 }, uGece: { value: 0 }, uBolge: { value: 0 }, uYol: { value: 1 }, uGun: { value: new T.Vector3(-.70, .60, .30).normalize() }, uUz: { value: 900 }, uPus: { value: new T.Color() }, uKam: { value: kam.position }, uSec: { value: -1 } };
const ORTAK = `precision highp float; uniform float uZ,uDeniz,uCiz,uGece,uUz; uniform vec3 uGun,uPus,uKam;
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float gr(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
vec3 isik(float g,float a){vec3 gun=vec3(1.14,1.06,.92)*g*.80+vec3(.47,.52,.57)*a,gc=vec3(.42,.54,.78)*g*.62+vec3(.22,.29,.42)*a;return mix(gun,gc,uGece);}
vec3 pus(vec3 c,vec3 p){float u=distance(p,uKam),k=max(length(max(abs(p.xz-500.)-vec2(395.),0.))/105.,0.);float f=1.-exp(-pow(u/(uUz*2.1+240.),3.));return mix(c,uPus,clamp(max(f*.85,smoothstep(.25,1.,k)),0.,1.));}`;
const araziV = `varying vec3 vP; void main(){vP=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
const araziF = `${ORTAK}
uniform sampler2D tR,tH,tC,tO,tY,tG; uniform float uBolge,uYol,uSec; uniform vec3 uRenk[8]; varying vec3 vP;
float H(vec2 u){vec2 a=texture2D(tH,u).rg;return a.x+a.y;}
void main(){vec2 u=vP.xz/1000.;float e=1./1024.;float h=H(u);vec2 g=vec2(H(u+vec2(e,0.))-H(u-vec2(e,0.)),H(u+vec2(0.,e))-H(u-vec2(0.,e)))/(2000.*e);
 vec3 cz=texture2D(tC,u).rgb*8.-2.,o=texture2D(tO,u).rgb;float ao=texture2D(tY,u).b,uzk=distance(vP,uKam),px=uzk*.0011;
 float yak=1.-smoothstep(60.,330.,uzk),n1=gr(vP.xz*1.3),n2=gr(vP.xz*4.7+3.),n3=gr(vP.xz*.35);
 vec2 dg=vec2(gr(vP.xz*2.1)-gr(vP.xz*2.1+vec2(.35,0.)),gr(vP.xz*2.1)-gr(vP.xz*2.1+vec2(0.,.35)))*yak*(.45+length(g)*1.4);
 vec3 n=normalize(vec3(-g.x-dg.x,1.,-g.y-dg.y));float gol=texture2D(tG,u).r,gn=max(dot(n,uGun)*.86+.14,0.)*mix(1.,gol,.72);
 vec3 c=texture2D(tR,u).rgb;c*=1.+(n1-.5)*.16*yak+(n2-.5)*.13*yak+(n3-.5)*.07;
 float kaya=smoothstep(.55,1.1,length(g))*yak;c*=1.-kaya*.13*smoothstep(.40,.62,gr(vec2(vP.y*2.6+n1*2.,(vP.x+vP.z)*.22)))*smoothstep(12.,30.,vP.y);c*=1.+(gr(vP.xz*11.)-.5)*.14*(1.-smoothstep(40.,130.,uzk));
 float dz=uDeniz;bool kara=h>0.;
 // Yol ve nehir
 float yk=uYol*(1.-smoothstep(px*-.6,px*.6+.12,cz.g-px*.55))*step(.1,h);c=mix(c,vec3(.80,.70,.52),yk*.72);
 float by=uYol*(1.-smoothstep(-.2,.3+px*.6,o.g*8.-2.-px*.5))*step(h,0.);c=mix(c,vec3(.93,.86,.74),by*.5*step(.3,gr(vP.xz*.7)));
 float nk=(1.-smoothstep(px*-.7,px*.7+.1,cz.r-px*.35))*step(dz-.3,h);vec3 su=mix(vec3(.27,.50,.56),vec3(.46,.66,.70),gr(vP.xz*vec2(1.2,1.2)+uZ*.6)*.5);c=mix(c,su,nk*(kara?.95:.55));
 float bank=(1.-smoothstep(0.,1.1,cz.r))*(1.-nk);c*=1.-bank*.16*step(0.,h);
 vec3 L=isik(gn,ao);
 if(h<=0.){float yas=smoothstep(dz+3.5,dz,h),ac=step(dz,h);c*=1.-.2*yas;float gl=smoothstep(.60,.66,gr(vP.xz*.16)+gr(vP.xz*.9)*.18-length(g)*1.5)*ac;c=mix(c,mix(vec3(.55,.70,.72),vec3(.16,.24,.36),uGece)/max(L,.2),gl*.75);vec3 b=normalize(uKam-vP);c+=ac*yas*.25*pow(max(dot(reflect(-uGun,n),b),0.),24.);
  float f=max(dz-h,0.);c=mix(c,vec3(.10,.32,.36),1.-exp(-f*.22));}
 vec3 r=c*L;
 int id=int(texelFetch(tO,ivec2(u*1024.),0).b*255./30.+.5);vec3 rk=uRenk[id];float ka=step(.05,h);
 float sn=1.-smoothstep(.0,.5+px,abs(cz.b+.55)-px*.5);r=mix(r,rk*(.45+.62*L),uBolge*ka*(.36+(uSec==float(id)?.2:0.)));r=mix(r,vec3(.98,.95,.86)*(.4+.6*L),uBolge*ka*sn*.85);
 // Mürekkep çizim
 if(uCiz>.001){vec3 kag=vec3(.925,.925,.865)*(1.-.05*gr(vP.xz*.05)-.035*gr(vP.xz*1.4)),mur=vec3(.09,.21,.24);float w=max(fwidth(h),.002);vec3 q=kag;
  if(h>dz){q=mix(kag,rk,.20);float eg=length(g);float iz=abs(fract(h/9.+.5)-.5)*9.;q=mix(q,mur,.20*(1.-smoothstep(0.,1.3,iz/w))*step(3.,h));
   float yn=dot(normalize(g+1e-5),normalize(vec2(-.7,-.7))),t=gr(vec2(dot(vP.xz,vec2(.7,-.7))*1.5/max(1.,uUz/260.),dot(vP.xz,vec2(.7,.7))*.22/max(1.,uUz/260.)));q=mix(q,mur,smoothstep(.28,1.,eg)*smoothstep(-.1,.7,-yn)*smoothstep(.42,.62,t)*.46);
   vec2 a=vP.xz/2.4;vec2 b=fract(a)-.5+(vec2(hs(floor(a)),hs(floor(a)+7.))-.5)*.5;q=mix(q,mix(mur,vec3(.22,.42,.3),.6),step(.35,o.r)*(1.-smoothstep(.2,.32,length(b*vec2(1.,1.2))))*.55*(1.-smoothstep(420.,900.,uzk)));q=mix(q,vec3(.30,.47,.36),o.r*.35);
   if(h<=0.){q=mix(q,vec3(.86,.78,.62),.6);q=mix(q,mur,.22*step(.8,gr(vP.xz*1.7)));}
   q=mix(q,vec3(.18,.42,.50),nk*.9);q=mix(q,vec3(.62,.27,.17),yk*.85);}
  else{q=mix(kag,vec3(.62,.76,.76),.55);float s=dz-h;float d=abs(fract(sqrt(max(s,0.))*1.35)-.5);q=mix(q,mur,.33*(1.-smoothstep(0.,.10+.6*fwidth(sqrt(max(s,0.))*1.35),d))*exp(-s*.13)*smoothstep(.0004,.004,fwidth(s)/px*.02));}
  float ky=1.-smoothstep(0.,1.6,abs(h-dz)/w);q=mix(q,mur,ky*.95);q=mix(q,vec3(.75,.32,.22),ka*sn*.55*step(.4,fract((vP.x+vP.z)*.25)));q*=.93+.12*dot(n,uGun);q=mix(q,q*vec3(.30,.40,.56),uGece*.86);r=mix(r,q,uCiz);}
 gl_FragColor=vec4(pus(r,vP),1.);}`;
const suF = `${ORTAK} uniform sampler2D tH; varying vec3 vP;
void main(){if(uCiz>.95)discard;vec2 u=vP.xz/1000.;vec2 a=texture2D(tH,u).rg;float s=vP.y-a.x-a.y;if(s<0.)discard;float uz=distance(vP,uKam),yk=1.-smoothstep(80.,700.,uz);
 vec2 p=vP.xz;float t=uZ;vec2 d=vec2(gr(p*.55+vec2(t*.35,t*.2))-gr(p*.55+vec2(.5+t*.35,t*.2)),gr(p*.55+vec2(t*.35,t*.2))-gr(p*.55+vec2(t*.35,.5+t*.2)))*.55*yk+vec2(gr(p*.09-t*.05)-gr(p*.09+.4-t*.05),gr(p*.09+9.-t*.04)-gr(p*.09+9.4-t*.04))*.35;
 vec3 n=normalize(vec3(d.x,1.,d.y)),b=normalize(uKam-vP);float fr=pow(1.-max(dot(n,b),0.),3.);
 vec3 sg=vec3(.38,.66,.64),dr=vec3(.075,.27,.34);vec3 c=mix(sg,dr,1.-exp(-s*.16));c*=.93+.14*gr(p*.02+3.);c=mix(c,vec3(.68,.80,.80),fr*.55);c*=isik(.72+n.x*.9,1.);
 c+=mix(vec3(1.,.95,.82),vec3(.45,.55,.75),uGece)*pow(max(dot(reflect(-uGun,n),b),0.),90.)*.7;
 float kp=sin(s*3.2-t*1.3+gr(p*.5)*5.)*.5+.5,f=(1.-smoothstep(0.,1.5,s))*smoothstep(.45,.95,kp+.25*gr(p*2.))+(1.-smoothstep(0.,.32,s));c=mix(c,vec3(.93,.96,.93)*isik(.8,1.),clamp(f,0.,1.)*.72);
 float al=mix(.42,.965,1.-exp(-s*.30));gl_FragColor=vec4(pus(c,vP),al*(1.-uCiz));}`;
const yapiV = `attribute vec3 color; varying vec3 vP,vC; varying float vA; uniform float uCiz;
#ifdef COK
uniform float uBoy;
#endif
void main(){vec3 p=position;vC=color;vA=1.;
#ifdef USE_INSTANCING
 vC*=.86+.28*fract(instanceMatrix[3].x*7.31);
 #ifdef COK
 p*=uBoy;
 #endif
 vec4 w=instanceMatrix*vec4(p,1.);
#else
 vec4 w=modelMatrix*vec4(p,1.);
#endif
 vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const yapiF = `${ORTAK} varying vec3 vP,vC; varying float vA;
void main(){vec3 n=normalize(cross(dFdx(vP),dFdy(vP)));if(dot(n,uKam-vP)<0.)n=-n;float g=max(dot(n,uGun)*.8+.2,0.);vec3 c=vC*isik(g*1.1,.82+.3*n.y);float s=uDeniz-vP.y;if(s>0.)c=mix(c,vec3(.12,.38,.42),.35);
 if(uCiz>.01){vec3 q=mix(vec3(.95,.95,.9),vec3(.09,.21,.24),clamp(.75-g,0.,.8));c=mix(c,mix(q,q*vec3(.35,.45,.6),uGece),uCiz);}gl_FragColor=vec4(pus(c,vP),1.);}`;
const yapiM = (d = {}, u = {}) => new T.ShaderMaterial({ uniforms: { ...U, ...u }, vertexShader: yapiV, fragmentShader: yapiF, side: T.DoubleSide, defines: d });
export const canlilar = []; let agaclar = [], deniz, kabuk = [];
const uBoy = { value: 1 };
export async function kur(ilerle) {
  let n = 0; const say = p => p.then(v => (ilerle(++n / 6), v)); const [yb, cb, ob, rb, j] = await Promise.all([say(resim('harita/yuk.png', 1)), say(resim('harita/cizgi.png', 1)), say(resim('harita/ortu.png', 1)), say(resim('harita/renk.webp', 1)), say(fetch('harita/harita.json').then(r => r.json()))]); veri = j; konum = j.yer;
  const oku = b => { const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0); return x.getImageData(0, 0, N, N).data; }; const yd = oku(yb); ORT = oku(ob); YUK = new Float32Array(N * N); const yari = new Uint16Array(N * N * 2), hf = T.DataUtils.toHalfFloat, kaba = new Map();
  for (let i = 0; i < N * N; i++) { const h = ((yd[i * 4] << 8 | yd[i * 4 + 1]) >> 3) / 8191 * 143 - 48; YUK[i] = h; const a = round(h / 4) * 4; let k = kaba.get(a); if (k === undefined) kaba.set(a, k = hf(a)); yari[i * 2] = k; yari[i * 2 + 1] = hf(h - a); }
  const tH = new T.DataTexture(yari, N, N, T.RGFormat, T.HalfFloatType); tH.minFilter = tH.magFilter = T.LinearFilter; tH.needsUpdate = true; const tY = doku(yb), tC = doku(cb), tO = doku(ob), tR = doku(rb, true);
  // Gölgeyi bir kez pişir
  const hg = new T.WebGLRenderTarget(N, N, { depthBuffer: false }), g = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: { tH: { value: tH }, uGun: U.uGun }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'precision highp float;uniform sampler2D tH;uniform vec3 uGun;varying vec2 u;float H(vec2 p){vec2 a=texture2D(tH,p).rg;return a.x+a.y;}void main(){float h=max(H(u),0.)+.25,k=1.;vec3 d=uGun/length(uGun.xz);for(int i=1;i<56;i++){float s=float(i)*1.15;float f=h+d.y*s-H(u+d.xz*s/1000.);k=min(k,.5+f*2.2/(.6+s*.06));}gl_FragColor=vec4(vec3(clamp(k,0.,1.)),1.);}' })); g.frustumCulled = false; const s2 = new T.Scene(); s2.add(g); ren.setRenderTarget(hg); ren.render(s2, new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)); ren.setRenderTarget(null);
  const S = hafif ? 256 : telefon ? 448 : 640, geo = new T.PlaneGeometry(D, D, S, S); geo.rotateX(-PI / 2); geo.translate(500, 0, 500); geo.deleteAttribute('normal'); geo.deleteAttribute('uv'); const P = geo.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, yuk(P.getX(i), P.getZ(i)));
  const RK = (await import('./veri.js')).HANELER; const ar = new T.Mesh(geo, new T.ShaderMaterial({ uniforms: { ...U, tH: { value: tH }, tY: { value: tY }, tC: { value: tC }, tO: { value: tO }, tR: { value: tR }, tG: { value: hg.texture }, uRenk: { value: Object.values(RK).map(h => { const c = [1, 3, 5].map(i => parseInt(h.renk.slice(i, i + 2), 16) / 255); return new T.Vector3(...c); }) } }, vertexShader: araziV, fragmentShader: araziF })); ar.frustumCulled = false; sah.add(ar);
  const sg = new T.PlaneGeometry(D, D, 1, 1); sg.rotateX(-PI / 2); sg.translate(500, 0, 500); deniz = new T.Mesh(sg, new T.ShaderMaterial({ uniforms: { ...U, tH: { value: tH } }, vertexShader: 'varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: suF, transparent: true, depthWrite: false })); deniz.frustumCulled = false; deniz.renderOrder = 2; sah.add(deniz);
  const ya = new T.Mesh(yerlesimler(YERLER, konum, yuk), yapiM()); ya.frustumCulled = false; sah.add(ya);
  // Ağaçlar
  const M = hafif ? 5000 : telefon ? 8000 : 24000, m4 = new T.Matrix4(), ls = [[], []]; let q = 77; const R = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 900000 && ls[0].length + ls[1].length < M; i++) { const x = 60 + R() * 880, z = 30 + R() * 870, f = ort(x, z, 0) / 255; if (R() > f * f + (f > .02 ? .02 : 0) || f < .05) continue; const h = yuk(x, z); if (h < .8) continue; ls[z < 330 || h > 24 ? 0 : R() < .22 ? 0 : 1].push([x, h, z, .8 + R() * .75, R() * 6.3]); }
  [cam(), mese()].forEach((g, i) => { const l = ls[i]; if (!l.length) return; const im = new T.InstancedMesh(g, yapiM({ COK: 1 }, { uBoy }), l.length); l.forEach(([x, h, z, s, a], j) => { m4.makeRotationY(a); m4.scale(new T.Vector3(s, s * 1.12, s)); m4.setPosition(x, h, z); im.setMatrixAt(j, m4); }); im.frustumCulled = false; im.tam = l.length; agaclar.push(im); sah.add(im); });
  // Canlılar ve araçlar
  const ekle = (tur, ad, yazi, geo, boy, yol, hiz, o = {}) => { const m = new T.Mesh(geo, yapiM()); m.scale.setScalar(boy); m.frustumCulled = false; sah.add(m); canlilar.push({ tur, ad, yazi, m, yol, hiz, t: o.t || 0, boy, ...o }); };
  const HA = veri.hat, cizgi = p => { const u = [0]; for (let i = 1; i < p.length; i++) u.push(u[i - 1] + hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { p, u, l: u[u.length - 1] }; }; for (const k in HA) Object.assign(HA[k], cizgi(HA[k].p));
  const daire = (x, z, a, b) => cizgi([...Array(49)].map((_, i) => [x + cos(i / 24 * PI) * a, z + sin(i / 24 * PI) * b])); const ge = HA.morrigane;
  ekle('gemi', 'Quill hurda gemisi', 'Ambarında bir evin merdiveni var. Ev hâlâ denizin dibinde.', gemi('#8a6bb0'), 6.5, ge, 3.2, { t: 60 }); ekle('gemi', 'Azmar cam gemisi', 'Yükü kırılacak diye yavaş gider. Yavaş gittiği için hep soyulur.', gemi('#d9583f'), 6, ge, 2.6, { t: ge.l * .6, geri: 1 });
  ekle('gemi', 'Orlath haberci gemisi', 'Yedi haneye aynı mektubu taşır. Yedisi de kendininkinin farklı olduğunu sanır.', gemi('#eef0e6'), 5.5, daire(590, 415, 62, 34), 3); ekle('gemi', 'Ysmerel buğday gemisi', 'Yük tahıl, altında kaçak balmumu.', gemi('#8cc08a'), 5.5, daire(415, 400, 24, 40), 2.4, { t: 90 });
  ekle('araba', 'Sarokh yelkenli arabası', 'İçinde bir aile, bir fırın ve bir mahkeme taşıyor.', araba(), 5, daire(842, 372, 24, 30), 3.4); ekle('araba', 'Sarokh öncü arabası', 'Kuru denizde iz arıyor. Bazı izler ona doğru geliyor.', araba(), 5, HA.dzhera, 4.2, { kuru: 1 });
  ekle('balina', 'Yaşlı Gri', 'Her çekilmeden bir hafta önce Sığ Deniz\'i terk eden balina. Bu kez üç hafta önce gitti.', balina(), 7, daire(655, 325, 26, 20), 1.8, { dal: 1 }); ekle('balina', 'Okyanus balinası', 'Uzun Burun açıklarında şarkı söyler. Skarnvik halkı sözlerini bildiğini iddia eder.', balina(), 8, daire(130, 190, 45, 40), 2, { dal: 1, t: 50 });
  for (const [ad, y, x, z, a, r] of [['Skarn kartalları', 'Hraldmark\'ın sancak kuşu olacaktı. Vorneler koçu seçti, çünkü koç kiraya para öderdi.', 450, 220, 40, 26], ['Çan martıları', 'Çan çaldığında havalanmayı öğrenmişlerdi. Bu yıl kendiliğinden havalandılar.', 545, 535, 26, 20], ['Bozkır turnaları', 'Temuva Sarokh şehrin yönünü bazen onlara sorar.', 815, 330, 40, 30], ['Kızıl çaylaklar', 'Kelbar Sırtı\'nda parlak şey toplarlar. Yuvalarının yarısı camdır.', 700, 735, 34, 24]]) for (let i = 0; i < 5; i++) ekle('kus', ad, y, kus(), 3.2, daire(x, z, a, r), 5, { t: i * 5 + i * i, uc: 13 + i * 1.4, faz: i });
  ilerle(1); boyut();
}
export const hatNokta = (h, s) => { s = sik(s, 0, h.l); let a = 0, b = h.u.length - 1; while (b - a > 1) { const m = a + b >> 1; if (h.u[m] <= s) a = m; else b = m; } const t = (s - h.u[a]) / (h.u[b] - h.u[a] || 1), P = h.p[a], Q = h.p[b]; return [P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t, atan2(-(Q[1] - P[1]), Q[0] - P[0])]; };
export let W = 1, HH = 1;
export function boyut() { const w = cv.clientWidth || innerWidth, h = cv.clientHeight || innerHeight; W = w; HH = h; ren.setPixelRatio(dpr); ren.setSize(w, h, false); kam.aspect = w / h; bak(); }
new ResizeObserver(() => { if (cv.clientWidth !== W || cv.clientHeight !== HH) boyut(); }).observe(cv);
let odY = 0;
function bak() {
  // Panel açıkken odak, boşta kalan alanın ortasında dursun
  const dx = -D_.sol / 2, dy = D_.alt / 2; kam.fov = W < HH ? 46 : 38; kam.near = max(.5, G.u * .06); kam.far = G.u * 3 + 1600; kam.setViewOffset(W, HH, dx, dy, W, HH);
  const e = G.e; kam.position.set(G.x + sin(G.y) * sin(e) * G.u, odY + cos(e) * G.u, G.z + cos(G.y) * sin(e) * G.u); if (YUK) { const a = yuzey(kam.position.x, kam.position.z) + 4; if (kam.position.y < a) kam.position.y = a; } kam.lookAt(G.x, odY, G.z); if (e < .001) kam.up.set(-sin(G.y), 0, -cos(G.y)); kam.updateMatrixWorld(); kam.updateProjectionMatrix();
}
const v3 = new T.Vector3(), v4 = new T.Vector3();
export function ekran(x, y, z) { v3.set(x, y, z).project(kam); return v3.z > 1 ? null : [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * HH, v3.z]; }
export function gorunur(x, y, z, n = 14) { const k = kam.position; for (let i = 1; i < n; i++) { const t = i / n * .985; if (yuk(x + (k.x - x) * (1 - t), z + (k.z - z) * (1 - t)) > y + (k.y - y) * (1 - t) + .4) return false; } return true; }
export function zemin(sx, sy, Y = odY) { v3.set(sx / W * 2 - 1, 1 - sy / HH * 2, .5).unproject(kam); const k = kam.position; v4.copy(v3).sub(k).normalize(); if (v4.y > -.02) v4.y = -.02; const t = (Y - k.y) / v4.y; return [k.x + v4.x * t, k.z + v4.z * t]; }
export const SINIR = { u0: 34, u1: 1500 };
export function kisitla(o = H) { o.u = sik(o.u, SINIR.u0, uMax()); const g = 60 + 0 * o.u; o.x = sik(o.x, g, D - g); o.z = sik(o.z, g, D - g - 30); const em = D_.cizH ? .5 : sik(1.36 - (o.u - 120) * .00028, .95, 1.33); o.e = sik(o.e, 0.02, em); }
export const uMax = () => W < HH ? 1500 : 1080;
export const butun = () => ({ x: 505, z: W < HH ? 485 : 515, u: W < HH ? 1400 : 1090, y: 0, e: D_.cizH ? .02 : .62 });
let ucus = null;
export function git(o, sn = 1.8) { const y = o.y === undefined ? H.y : o.y, s = { ...H, ...o, y }; while (s.y - G.y > PI) s.y -= 2 * PI; while (s.y - G.y < -PI) s.y += 2 * PI; kisitla(s); if (sade || sn === 0) { Object.assign(G, s); Object.assign(H, s); ucus = null; return; } const m = hypot(s.x - G.x, s.z - G.z); ucus = { a: { ...G }, b: s, t: 0, sn: sn * (1 + min(m / 900, .6)), kalk: max(0, min(uMax(), m * 1.05 + 60) - max(G.u, s.u)) }; Object.assign(H, s); }
export const ucuyor = () => !!ucus, ucusuKes = () => { if (ucus) { ucus = null; Object.assign(H, G); } };
let zaman = 0, ort_ = 16, kare = 0; const PG = [new T.Color('#c3d5d3'), new T.Color('#0e2029')], PC = [new T.Color('#e6e8dc'), new T.Color('#152a33')]; PG.concat(PC).forEach((c, i) => c.setRGB(...[['#c3d5d3'], ['#0e2029'], ['#e6e8dc'], ['#152a33']][i][0].match(/\w\w/g).map(a => parseInt(a, 16) / 255))); const pc = new T.Color(), pb = new T.Color();
export function adim(dt) {
  zaman += dt; const k = 1 - exp(-dt * 9), yk = 1 - exp(-dt * 3); if (ucus) { ucus.t += dt / ucus.sn; const t = min(ucus.t, 1), s = yum(t), a = ucus.a, b = ucus.b; for (const q of ['x', 'z', 'y', 'e']) G[q] = a[q] + (b[q] - a[q]) * s; G.u = exp(Math.log(a.u) + (Math.log(b.u) - Math.log(a.u)) * s) + ucus.kalk * sin(PI * s) * .55; if (t >= 1) { ucus = null; Object.assign(G, H); } } else for (const q of ['x', 'z', 'u', 'y', 'e']) G[q] += (H[q] - G[q]) * k;
  const hy = max(0, yuzey(G.x, G.z)); odY += (hy - odY) * (sade ? 1 : 1 - exp(-dt * 4)); D_.deniz += sik(D_.denizH - D_.deniz, -dt * (sade ? 9 : .34), dt * (sade ? 9 : .34)); for (const q of ['ciz', 'gece', 'bolge']) { D_[q] += (D_[q + 'H'] - D_[q]) * (sade ? 1 : yk); if (abs(D_[q] - D_[q + 'H']) < .004) D_[q] = D_[q + 'H']; }
  const su = D_.deniz * CEKIK + sin(zaman * .7) * .05; U.uZ.value = zaman % 1000; U.uDeniz.value = su; U.uCiz.value = D_.ciz; U.uGece.value = D_.gece; U.uBolge.value = D_.bolge; U.uYol.value += ((D_.yol ? 1 : 0) - U.uYol.value) * yk; U.uUz.value = G.u; pc.copy(PG[0]).lerp(PG[1], D_.gece); pb.copy(PC[0]).lerp(PC[1], D_.gece); pc.lerp(pb, D_.ciz); U.uPus.value.copy(pc); ren.setClearColor(pc, 1);
  if (deniz) deniz.position.y = su; const ag = D_.agac && D_.ciz < .5 && G.u < 760; uBoy.value = sik((760 - G.u) / 160, .02, 1) * sik(G.u / 190, .75, 1.7); for (const a of agaclar) { a.visible = ag; a.count = floor(a.tam * sik(1.35 - G.u / 900, .5, 1)); }
  for (const c of canlilar) { const h = c.yol; c.t = (c.t + c.hiz * dt * (sade ? .25 : 1)) % (h.l * (c.tur == 'kus' || c.dal || h.p.length == 49 ? 1 : 2)); let s = c.t, ters = false; if (s > h.l) { s = 2 * h.l - s; ters = true; } const [x, z, a] = hatNokta(h, s), z0 = yuk(x, z), m = c.m; let y = max(z0, su), g = D_.canli && D_.ciz < .5 && G.u < 620; m.rotation.set(0, a + (ters ? PI : 0), 0, 'YXZ'); if (c.tur == 'gemi') { const otur = z0 > su - .9; if (otur) { c.t -= c.hiz * dt; m.rotation.x = .42; y = z0 + .1; } else { m.rotation.z = sin(zaman * 1.1 + c.t) * .05; y = su; } c.oturdu = otur; } else if (c.tur == 'araba') { if (z0 < su + .1) g = false; } else if (c.dal) { const f = sin(zaman * .5 + c.boy); y = su - .9 + f * 1.1; m.rotation.z = cos(zaman * .5 + c.boy) * .16; if (z0 > su - 4) g = false; } else if (c.uc) { y = max(z0, su) + c.uc + sin(zaman + c.faz) * .8; m.scale.set(c.boy, c.boy * (1 + 0 * zaman), c.boy); m.rotation.x = .25; } const q = c.boy * sik(G.u / 230, .6, 1.8); if (c.uc) m.scale.set(q, q, q * (.62 + .38 * cos(zaman * 7 + c.faz * 1.7))); else m.scale.setScalar(q); m.position.set(x, y, z); m.visible = g; c.x = x; c.y = y; c.z = z; c.gor = g; }
  bak(); if (!D_.cizme) ren.render(sah, kam);
  // Yavaş cihazda çözünürlüğü düşür
  if (++kare > 40 && !hafif) { ort_ = ort_ * .97 + min(dt * 1000, 80) * .03; if (kare % 60 == 0 && ort_ > 27 && dpr > 1) { dpr = max(1, dpr - .25); ort_ = 18; boyut(); } }
}
export const bilgi = () => ({ dpr, ms: ort_, ucgen: ren.info.render.triangles, cagri: ren.info.render.calls }); export const secHane = i => { U.uSec.value = i; };
