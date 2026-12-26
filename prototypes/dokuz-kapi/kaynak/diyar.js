// PROTOTYPE - NOT FOR PRODUCTION
// Beş diyar, onar bölüm: hangi bölümde ne var, hangi düşman çıkar, dalgalar nasıl kurulur
import { rng, sec, tune, floor, min } from './cekirdek.js';
export const BOLUM = 10, DN = 5, SON_KAPI = BOLUM * DN;
export const diyarNo = k => min(DN - 1, floor((max1(k) - 1) / BOLUM)), bolumNo = k => (max1(k) - 1) % BOLUM + 1; const max1 = k => k < 1 ? 1 : k;
/** havuz: [düşman, diyarın kaçıncı bölümünden başlar]. azman: beşinci bölümde büyümüş hâliyle çıkabilenler */
export const DIYAR = [
  { ad: 'Kök Derinliği', soz: 'Ulukayın\'ın kökleri buraya kadar iner.', tema: 'kok', bey: 'tepegoz', muzik: 'kok', havuz: [['cor', 1], ['yek', 2], ['arcura', 4], ['al', 6]], azman: ['arcura', 'yek'] },
  { ad: 'Donmuş Göl', soz: 'Gökyüzünde ay yok. Buzun altında bir ışık var.', tema: 'buz', bey: 'yelbegen', muzik: 'buz', havuz: [['cor', 1], ['barak', 1], ['yek', 2], ['konc', 3], ['kormos', 6]], azman: ['konc', 'barak'] },
  { ad: 'Demir Ova', soz: 'Burada her şeyin bir bedeli var ve hepsi yazılı.', tema: 'demir', bey: 'temir', muzik: 'demir', havuz: [['al', 1], ['barak', 1], ['arcura', 2], ['kiynak', 3], ['kormos', 4], ['yek', 1]], azman: ['kiynak', 'al'] },
  { ad: 'Altın Kurgan', soz: 'Ölüler burada takılarıyla nöbet tutar.', tema: 'kurgan', bey: 'altin', muzik: 'kurgan', havuz: [['bekci', 1], ['yek', 1], ['kormos', 2], ['al', 3], ['kiynak', 6]], azman: ['bekci', 'kormos'] },
  { ad: 'Kara Saray', soz: 'Buradan sonrası yukarıdan görünmez.', tema: 'saray', bey: 'erlik', muzik: 'saray', havuz: [['golge', 2], ['kormos', 1], ['bekci', 1], ['al', 1], ['kiynak', 3], ['konc', 4]], azman: ['golge'] },
];
export const diyar = k => DIYAR[diyarNo(k)], beyKapisi = k => bolumNo(k) === BOLUM;
/** Bölümün türü: savas, azman, yanki (savaş + anı), sinav, konak, bey */
export const tur = k => ({ 5: 'azman', 7: 'yanki', 8: 'sinav', 9: 'konak', 10: 'bey' })[bolumNo(k)] || 'savas';
export const TURAD = { azman: 'Azman', sinav: 'Sınav', konak: 'Konak', bey: 'Bey kapısı', olay: 'Karşılaşma' };
/** Bir dalgayı bütçeye göre doldurur. T: düşman tablosu */
export function doldur(k, b, T, ilk) {
  const l = ilk ? [ilk] : []; let w = b - (ilk ? T[ilk].w : 0); const n = bolumNo(k), h = diyar(k).havuz.filter(x => x[1] <= n).map(x => x[0]), say = t => l.filter(x => x === t).length;
  while (w >= 1 && l.length < 7) { const o = h.filter(t => T[t].w <= w + .2 && say(t) < (T[t].cok || 6)); if (!o.length) { if (w >= 1 && diyarNo(k) < 3) l.push('cor'); break; } const t = sec(o); l.push(t); w -= T[t].w; } return l;
}
export function dalgalar(k, T) {
  const n = bolumNo(k), d = diyarNo(k), r = tur(k), butce = tune.dalga + d * tune.dalga_diyar + (n - 1) * tune.dalga_bolum, yeni = diyar(k).havuz.find(x => x[1] === n && n > 1), ilk = yeni ? yeni[0] : d && n === 1 ? diyar(k).havuz[d === 1 ? 1 : 0][0] : null;
  if (r === 'bey') return [[diyar(k).bey]]; if (r === 'konak') return []; if (r === 'azman') return [['*' + sec(diyar(k).azman)]]; if (k === 1) return [['cor', 'cor'], ['cor', 'cor', 'cor']]; if (k === 2) return [['yek', 'cor'], ['cor', 'cor', 'yek']];
  const s = n === 1 ? 2 : d >= 3 ? 4 : 3; return Array.from({ length: s }, (_, i) => doldur(k, butce, T, i === 0 && ilk));
}
export { rng };
