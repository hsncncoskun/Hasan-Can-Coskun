// PROTOTYPE - NOT FOR PRODUCTION
// Kahramanın vuruş çeşitleri: her silahta altı zincir, üç ağır vuruş, kaçınma çıkışı. Süre ve hasar silahlar.js'teki asıl vuruşundur; hareket, iz ve son vuruşun etkisi değişir
import { hareket as H } from './figur.js';
import { SILAH, V, adim, IKI, GER, BIRAK, yayDur } from './silahlar.js';
import { G } from './dovus.js';
import { diyarNo } from './diyar.js';
/** b: süresi ve hasarı alınan asıl vuruş. g gerilme, v vuruş, k kapanış pozu */
const Y = (b, dur, { g, v, k, ...ek }) => { const { don, donS, ...t } = b, iz = ek.iz ? { ...(b.iz || { r0: .7, r1: (b.sekil.r || b.sekil.uz) + .1 }), ...ek.iz } : ek.iz === 0 ? undefined : b.iz; return { ...t, ...ek, iz, har: H([[0, g], [b.an * .72, g, 2], [b.an + .025, v, 1], [b.an + (b.sure - b.an) * .5, k || v], [b.sure, dur]]) }; };
const cok = (y = .2, a = .6) => ({ yer: [0, y, 0], bacUL: [-a * 1.3, 0, .1], bacAL: [1.4, 0, 0], bacUR: [-a * .6, 0, -.1], bacAR: [1.5, 0, 0] }), alcak = (y = -.3, a = .9) => ({ ...adim(1, a), yer: [0, y, .1] });

// ---- Kılıç ----
const K = {
  sag: { g: V([-1.5, 0, -1.7], [1.2, 0, 1.5], [.05, -.9, 0], [-.6, 0, .4], adim(-1, .3)), v: V([-1.5, 0, .75], [1.35, 0, 1.5], [.22, .7, 0], [.3, 0, .6], adim(1)), iz: { a0: -1.3, a1: 1.25, egZ: .1 } },
  sol: { g: V([-1.4, 0, 1.15], [1.2, 0, -1.5], [.1, .95, 0], [.1, 0, .5], adim(1, .3)), v: V([-1.6, 0, -1.3], [1.35, 0, -1.5], [.12, -.6, 0], [-.9, 0, .5], adim(-1)), iz: { a0: 1.35, a1: -1.3, egZ: -.16 } },
  alt: { g: V([.5, 0, -.95], [1.3, 0, .9], [.5, -.95, .1], [-.5, 0, .6], alcak(-.24, -.5)), v: V([-2.5, 0, .5], [1.1, 0, 1.0], [-.2, .7, -.1], [.3, 0, .8], { ...adim(1, .6), yer: [0, .06, .08] }), iz: { a0: -1.2, a1: 1.1, egX: .1, egZ: .85 } },
  altS: { g: V([-.35, 0, 1.2], [1.25, 0, -1.2], [.5, 1.0, -.1], [.2, 0, .3], alcak(-.24, .6)), v: V([-2.45, 0, -1.2], [1.1, 0, -1.0], [-.2, -.75, .1], [-1.1, 0, .4], { ...adim(-1, .6), yer: [0, .06, .08] }), iz: { a0: 1.2, a1: -1.1, egX: .1, egZ: -.85 } },
  cap: { g: V([-2.9, 0, -.85], [.1, 0, .7], [-.3, -.85, 0], [-1.2, 0, .3], adim(-1, .35)), v: V([-.7, 0, .85], [1.15, 0, 1.1], [.6, .8, .05], [.6, 0, .6], alcak(-.18, .75)), iz: { a0: -1.2, a1: 1.1, egX: -.2, egZ: -.8 } },
  capS: { g: V([-2.7, 0, .8], [.1, 0, -.7], [-.25, .95, 0], [-.3, 0, .7], adim(1, .35)), v: V([-.8, 0, -.95], [1.15, 0, -1.1], [.6, -.7, -.05], [-1.2, 0, .3], alcak(-.18, -.6)), iz: { a0: 1.2, a1: -1.1, egX: -.2, egZ: .8 } },
  durt: { g: { govde: [.12, -1.15, 0], bas: [0, .9, 0], kolUR: [.8, 0, -.35], kolAR: [-2.15, 0, 0], sil: [-.05, .1, 0], kolUL: [-1.35, 0, .1], kolAL: [-.3, 0, 0], ...adim(1, .35), yer: [0, -.12, -.12] }, v: { govde: [.4, .55, 0], bas: [-.2, -.45, 0], kolUR: [-1.5, 0, -.05], kolAR: [-.05, 0, 0], sil: [1.5, 0, 0], kolUL: [.5, 0, .7], kolAL: [-.4, 0, 0], ...alcak(-.28, 1.05) }, iz: 0, sap: 1.1 },
  sic: { g: V([-3.1, 0, -.1], [-.4, 0, 0], [-.45, 0, 0], [-2.9, 0, .1], cok(.7)), v: V([-.6, 0, .1], [1, 0, 0], [.8, 0, 0], [-.9, 0, -.3], alcak(-.36, 1)), iz: { a0: -.5, a1: .6, r0: .6, egX: -.75, egZ: 1.1, s: .26 } },
};
K.don = { g: V([-1.5, 0, -1.4], [1.35, 0, 1.5], [.1, -.4, 0], [-1.4, 0, 1.4], alcak(-.16, .5)), v: V([-1.55, 0, -1.0], [1.35, 0, 1.5], [.15, .2, 0], [-1.4, 0, 1.4], alcak(-.12, .6)), don: 1, donS: .2, iz: { a0: -2.9, a1: 2.9, egZ: .05 } };
K.donY = { ...K.don, g: V([-2.2, 0, -1.2], [1.2, 0, 1.4], [-.1, -.5, 0], [-1.9, 0, 1.2], cok(.35, .4)), v: V([-1.75, 0, -.7], [1.35, 0, 1.5], [.25, .4, 0], [-1.2, 0, 1.4], alcak(-.2, .8)), donS: .26 };

// ---- Balta: iki elle ----
const B = {
  alt: { g: V([.25, 0, -.95], [1.0, 0, .9], [.55, -1.1, 0], [-.3, 0, -.6], alcak(-.28, -.5)), v: V([-2.8, 0, .25], [.9, 0, .5], [-.35, .5, 0], [-2.6, 0, .1], { ...adim(1, .5), yer: [0, .12, .05] }), iz: { a0: -1.2, a1: 1.1, egX: .1, egZ: .95 } },
  tepe: { g: V([-3.1, 0, -.1], [-.6, 0, 0], [-.5, -.1, 0], [-2.95, 0, -.1], cok(.25, .4)), v: V([-.6, 0, .05], [1, 0, 0], [.8, 0, 0], [-.65, 0, -.2], alcak(-.3, .9)), iz: { a0: -.5, a1: .6, r0: .8, egX: -.75, egZ: 1.15 } },
  don: { g: V([-1.3, 0, -1.5], [1.1, 0, 1.5], [.1, -1.1, 0], IKI, adim(-1, .4)), v: V([-1.5, 0, .3], [1.3, 0, 1.5], [.2, .6, 0], [-1.4, 0, 0], alcak(-.14, .6)), don: 1, donS: .26, iz: { a0: -2.6, a1: 2.6 } },
  cap: { g: V([-2.9, 0, -.7], [-.2, 0, .6], [-.4, -.9, 0], [-2.4, 0, -.3], adim(-1, .4)), v: V([-.7, 0, .8], [1.1, 0, 1.0], [.7, .85, 0], [-.6, 0, .2], alcak(-.24, .8)), iz: { a0: -1.3, a1: 1.1, egX: -.2, egZ: -.8 } },
  capS: { g: V([-2.7, 0, .8], [-.2, 0, -.6], [-.35, 1.1, 0], [-2.3, 0, .6], adim(1, .4)), v: V([-.9, 0, -1.0], [1.1, 0, -1.0], [.65, -.8, 0], [-.8, 0, -.5], alcak(-.24, -.7)), iz: { a0: 1.3, a1: -1.1, egX: -.2, egZ: .8 } },
};

// ---- Kargı: ilk iki vuruş düz hat, üçüncüsü çember ----
const iter = (y, gy, vy) => ({ g: { govde: [y * .25, -1.05, 0], bas: [0, .9, 0], kolUR: [.75 - y * 1.1, 0, -.35], kolAR: [-2.1 + y * .9, 0, 0], sil: [-.05 + y * .2, .2, 0], kolUL: [-1.2, 0, .1], kolAL: [-.4, 0, 0], ...adim(1, .4), yer: [0, gy, -.08] }, v: { govde: [.3 + y * .15, .5, 0], bas: [-.1, -.4, 0], kolUR: [-1.5 - y * .25, 0, .05], kolAR: [-.05, 0, 0], sil: [1.5 + y * .3, 0, 0], kolUL: [-.2, 0, .8], kolAL: [-.6, 0, 0], ...adim(1, .9), yer: [0, vy, .12] }, iz: 0, sap: 1 });
const R = {
  ust: { g: V([-2.6, 0, -.7], [1.5, 0, 0], [-.3, -.95, 0], [-1.7, 0, .1], { ...adim(1, .4), yer: [0, .02, -.1] }), v: V([-1.35, 0, .15], [1.42, 0, 0], [.45, .65, 0], [.5, 0, .6], alcak(-.18, .8)), iz: 0, sap: 1 },
  tepe: { g: V([-3.0, 0, -.15], [-.3, 0, 0], [-.4, -.3, 0], [-2.7, 0, 0], cok(.2, .4)), v: V([-1.25, 0, .05], [1.25, 0, 0], [.55, .15, 0], [-1.1, 0, .1], alcak(-.24, .85)), sap: 0, iz: { a0: -.45, a1: .5, r0: 1.2, r1: 4, egX: -.75, egZ: 1.15, s: .24 } },
  kal: { g: V([.3, 0, -.35], [1.2, 0, 0], [.6, -.5, 0], [-.4, 0, -.3], alcak(-.32, .7)), v: V([-2.15, 0, .1], [1.3, 0, 0], [-.25, .35, 0], [-1.8, 0, .3], { ...adim(1, .5), yer: [0, .08, .06] }), sap: 0, iz: { a0: .5, a1: -.45, r0: 1.2, r1: 4, egX: -.55, egZ: 1.15, s: .24 } },
  dip: iter(.8, -.3, -.42), duz: iter(0, -.08, -.16),
  donA: { g: V([-.75, 0, -1.2], [1.0, 0, 1.5], [.55, -.5, 0], [-.8, 0, .9], alcak(-.42, 1)), v: V([-.85, 0, -.3], [1.0, 0, 1.5], [.6, .4, 0], [-.7, 0, 1.1], alcak(-.44, 1.05)), don: 1, donS: .3 },
  donG: { g: V([-1.4, 0, .9], [1.35, 0, -1.5], [.1, .7, 0], [-.3, 0, .9], adim(1, .5)), v: V([-1.45, 0, -.6], [1.4, 0, -1.5], [.2, -.5, 0], [-1.4, 0, .9], alcak(-.15, .7)), don: -1, donS: .3, iz: { a0: 2.9, a1: -2.9 } },
  donU: { g: V([-2.9, 0, -.4], [1.3, 0, 1.5], [-.15, -.3, 0], [-2.7, 0, .4], cok(.3, .4)), v: V([-2.75, 0, 0], [1.4, 0, 1.5], [0, .3, 0], [-2.5, 0, .3], { ...adim(1, .4), yer: [0, .05, 0] }), don: 2, donS: .32 },
};

// ---- Yay ----
const diz = { bacUL: [-1.45, 0, .1], bacAL: [1.5, 0, 0], bacUR: [.15, 0, -.1], bacAR: [1.5, 0, 0], yer: [0, -.46, 0] }, atis = (p, ek = {}) => ({ g: { ...GER, ...p }, v: { ...BIRAK, ...p, ...(p.kolUR ? { kolUR: [p.kolUR[0] + .1, 0, p.kolUR[2] - .6] } : {}) }, ...ek });
const O = {
  duz: atis({}), diz: atis(diz), yatay: atis({ silL: [1.57, 0, 0], govde: [.12, -.95, .15], ...adim(1, .7), yer: [0, -.12, 0] }), geri: atis({ govde: [-.32, -1.05, 0], bas: [.25, .95, 0], ...adim(-1, .75), yer: [0, -.16, -.12] }),
  sic: atis({ ...cok(.55, .7), govde: [.18, -1.05, 0] }), don: atis({ ...adim(1, .55), yer: [0, -.1, 0] }, { don: 1, donB: 0, donS: .13 }), egik: atis({ govde: [.1, -1.05, -.16], bas: [-.02, .95, .14], ...adim(1, .95), yer: [0, -.3, 0] }),
};
const zincir = (silah, dur, l) => l.map(([ad, etki, ...h]) => ({ ad, etki, hafif: h.map((x, i) => Y(SILAH[silah].hafif[i], dur, x)) }));
/** İlk zincir silahlar.js'teki asıldır. Her yeni diyar bir zincir daha açar */
export const ZINCIR = {
  kilic: zincir('kilic', SILAH.kilic.dur, [['Kurt Kapanı', 'cek', K.alt, K.capS, K.donY], ['Buz Yaran', 'us', K.durt, K.altS, K.sic], ['Örs Vuruşu', 'at', K.cap, K.sol, { ...K.durt, sap: 1.6 }], ['Altın Pençe', 'yer', K.don, K.alt, K.sic], ['Kara Yel', 'cev', K.capS, K.don, { ...K.don, ...K.alt, don: 1, donS: .24 }]]),
  balta: zincir('balta', SILAH.balta.dur, [['Ayı Pençesi', 'cek', B.alt, B.tepe], ['Çığ', 'us', B.don, B.capS], ['Örs Kıran', 'at', B.cap, B.alt], ['Yer Döven', 'yer', B.tepe, B.don], ['Kara Fırtına', 'cev', B.don, { ...B.tepe, don: 1, donS: .3 }]]),
  kargi: zincir('kargi', SILAH.kargi.dur, [['Turna Gagası', 'cek', R.ust, R.kal, R.donA], ['Buz Sarkıtı', 'us', R.tepe, R.duz, R.donG], ['Mızrak Ormanı', 'kok', R.dip, R.tepe, R.donU], ['Gök Direği', 'yer', R.kal, R.ust, { ...R.donA, don: 2 }], ['Son Yıldız', 'at', R.tepe, R.kal, { ...R.donU, don: -2 }]]),
  yay: zincir('yay', yayDur, [['Pusu', 'kok', O.diz, O.duz, O.yatay], ['Kar Şahini', 'us', O.don, O.geri, O.sic], ['Kıvılcım', 'yer', O.yatay, O.egik, O.diz], ['Altın Göz', 'geri', O.sic, O.don, O.geri], ['Gece Avı', 'sac', O.egik, O.sic, { ...O.yatay, don: 1, donB: 0, donS: .13 }]]),
};
const agirY = (s, x) => Y(SILAH[s].agir, SILAH[s].dur, x);
export const AGIR = {
  kilic: [agirY('kilic', { ...K.sic, iz: { a0: -1.9, a1: 1.9, r0: .8, s: .3 }, g: V([-3.1, 0, -.1], [-.4, 0, 0], [-.45, 0, 0], [-2.9, 0, .1], cok(.85)) }), agirY('kilic', { ...K.alt, don: 1, donS: .3, iz: { a0: -2.3, a1: 2.3, egZ: .3, s: .3 } })],
  balta: [agirY('balta', { ...B.tepe, don: 1, donB: .1, donS: .3 }), agirY('balta', { ...B.tepe, g: V([-3.15, 0, -.1], [-.7, 0, 0], [-.5, -.1, 0], [-3.0, 0, -.1], cok(.8)) })],
  kargi: [agirY('kargi', { ...R.dip, sap: 1.6 }), agirY('kargi', { ...R.ust, sap: 1.6, g: V([-2.6, 0, -.7], [1.5, 0, 0], [-.3, -.95, 0], [-1.7, 0, .1], cok(.4)) })],
  yay: [agirY('yay', O.diz), agirY('yay', O.egik)],
};
/** Kaçınmadan çıkan ilk vuruş */
export const CIKIS = { kilic: Y(SILAH.kilic.hafif[0], SILAH.kilic.dur, K.durt), balta: Y(SILAH.balta.hafif[0], SILAH.balta.dur, B.don), kargi: Y(SILAH.kargi.hafif[0], SILAH.kargi.dur, R.dip), yay: Y(SILAH.yay.hafif[0], yayDur, O.diz) };
/** Bu bölümde açık zincir sayısı, asıl zincir dahil */
export const acik = () => diyarNo(G.kapi) + 2;
/** Zincirin son vuruşunun etkisi: asıl zincir iter, ötekiler kendi işini yapar */
export const sonEtki = o => o.cz ? ZINCIR[o.silah][o.cz - 1].etki : 'it';
/** Sıradaki hafif vuruş. Zincir baştan başlayınca sıradaki çeşide geçer, en yeniden başlar */
export function hafifSec(o, i, cikis) { if (i === 0) { const n = acik(); G.zn = ((G.zn ?? -1) + 1) % n; o.cz = n - 1 - G.zn; if (cikis) return CIKIS[o.silah]; } return o.cz ? ZINCIR[o.silah][o.cz - 1].hafif[i] : o.s.hafif[i]; }
export function agirSec(o) { const n = Math.min(3, acik()); G.an = ((G.an ?? -1) + 1) % n; return G.an ? AGIR[o.silah][G.an - 1] : o.s.agir; }
