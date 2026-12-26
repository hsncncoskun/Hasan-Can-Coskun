// PROTOTYPE - NOT FOR PRODUCTION
// Saldırı hareketi kalıbı: hazırlık → vuruş → duruş, süreler saldırının kendi süreleri
import { min } from './cekirdek.js';
import { hareket as H } from './figur.js';
export const AYAK = (y, a = .5) => ({ bacUL: [y > 0 ? -a : a, 0, .05], bacUR: [y > 0 ? a : -a, 0, -.05], bacAL: [.3, 0, 0], bacAR: [.3, 0, 0] });
export const SH = (s, h, v, d) => H([[0, d || {}], [s.hazir * .6, h, 2], [s.hazir * .96, h], [s.hazir + min(.1, s.sure || .1), v, 1], [s.hazir + (s.sure || .1) + (s.bitis || .4) * .5, v], [s.hazir + (s.sure || .1) + (s.bitis || .4), d || {}]]);
export const S_ = (o, h, v, d) => ({ ...o, har: SH(o, h, v, d) });
