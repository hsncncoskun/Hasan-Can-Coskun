// PROTOTYPE - NOT FOR PRODUCTION
// Armağanlar: beş tanrı, dörder güç. k: nadirlik çarpanı, sev: aynı armağan yeniden alınınca artar
import { rng, karistir, agirlikli, kayit } from './cekirdek.js';
import { G, damga, maxCan, atHakki } from './dovus.js';
import { SILAH } from './silahlar.js';
export const TANRI = {
  ulgen: { ad: 'Ülgen', san: 'Göğün efendisi', renk: '#7fd0ff', soz: ['Gök seni görüyor. Al bunu.', 'Yıldırımım yerin altına da iner.', 'Erlik benim kardeşimdir. Yine de sen haklısın.'] },
  odana: { ad: 'Od Ana', san: 'Ocağın koruyucusu', renk: '#ff8a3a', soz: ['Üşüme oğul. Ateşim seninle.', 'Ocak sönmezse umut da sönmez.', 'Yaktığın her kor bana selamdır.'] },
  yelana: { ad: 'Yel Ana', san: 'Rüzgârın sahibi', renk: '#a8d8e0', soz: ['Hafif ol, seni tutamasınlar.', 'Yerin altında da eserim, dinle.', 'Koş Aybars, arkandayım.'] },
  umay: { ad: 'Umay Ana', san: 'Canların koruyucusu', renk: '#fff0c4', soz: ['Kanadım üstünde.', 'Yaran kapanır, yolun açılır.', 'Ayça da seni bekliyor. Dayan.'] },
  kizagan: { ad: 'Kızagan', san: 'Savaşın tanrısı', renk: '#ff5a4a', soz: ['Vur! Bir daha vur!', 'Korku benim ordumda yer bulmaz.', 'Bileğini sevdim, yiğit.'] },
};
const y = x => '%' + Math.round(x), n = x => String(Math.round(x));
export const ARMAGAN = {
  kivilcim: ['ulgen', 'Gök Kıvılcımı', k => `Hafif vuruşların yandaki düşmana yıldırım sıçratır: ${n(6 * k)} hasar.`], yanki: ['ulgen', 'Göğün Yankısı', k => `Ağır ve özel vuruşların gökten yıldırım indirir: ${n(22 * k)} hasar.`], adim: ['ulgen', 'Yıldırım Adımı', k => `Kaçınırken yanındaki düşmanları çarparsın: ${n(14 * k)} hasar.`], kalkan: ['ulgen', 'Gök Kalkanı', k => `Tam zamanında karşılarsan çevrene yıldırım saçılır: ${n(30 * k)} hasar.`],
  ocak: ['odana', 'Od Ocağı', k => `Hafif vuruşların düşmanı yakar. Üç kata kadar birikir, saniyede ${n(4.4 * k)} hasar.`], kor: ['odana', 'Kor Darbe', k => `Ağır ve özel vuruşların patlar: çevreye ${n(18 * k)} hasar.`], iz: ['odana', 'Ateş İzi', k => `Kaçındığın yolda ateş kalır: saniyede ${n(15 * k)} hasar.`], koz: ['odana', 'Son Köz', k => `Ölen düşman patlar: çevreye ${n(20 * k)} hasar.`],
  ayak: ['yelana', 'Yel Ayağı', k => `${y(8 * k)} hızlı koşarsın, kaçınma ${y(Math.min(50, 15 * k))} çabuk dolar.`], cifte: ['yelana', 'Çifte Yel', k => `Art arda iki kez kaçınırsın, ${y(12 * k)} daha uzağa.`], keskin: ['yelana', 'Keskin Yel', k => `Silahın ${y(10 * k)} hızlı vurur.`], savuran: ['yelana', 'Savuran Yel', k => `Düşmanı ${y(60 * k)} uzağa savurursun. Duvara çarpan ${n(25 * k)} fazla hasar alır.`],
  sut: ['umay', "Umay'ın Sütü", k => `Temizlediğin her kapıda ${n(8 * k)} can kazanırsın.`], kanat: ['umay', 'Ak Kanat', k => `En yüksek canın ${n(20 * k)} artar.`], bereket: ['umay', 'Kut Bereketi', k => `Bitiriciler ${y(50 * k)} fazla can ve kut verir.`], besik: ['umay', "Umay'ın Beşiği", k => `Her kapıda bir kez, canın azalınca ${n(25 * k)} hasarı emen bir kalkan doğar.`],
  ofke: ['kizagan', 'Kızıl Öfke', k => `Bütün hasarın ${y(12 * k)} artar.`], bilek: ['kizagan', 'Demir Bilek', k => `Düşmanı ${y(25 * k)} çabuk sersemletirsin.`], sicak: ['kizagan', 'Savaş Sıcağı', k => `Özel vuruş ${y(40 * k)} çabuk dolar.`], direnc: ['kizagan', 'Son Direnç', k => `Canın azken ${y(30 * k)} fazla vurursun.`],
};
export const KAT = [['Sade', 1, '#cfc4b4'], ['Ender', 1.5, '#6fd6cf'], ['Kadim', 2, '#ffc34d']];
export const acikla = (id, a) => ARMAGAN[id][2](a.k * (1 + .5 * (a.sev - 1)));
/** Bir tanrıdan üç kart */
export function kartlar(tanri, kadim) { return karistir(Object.keys(ARMAGAN).filter(i => ARMAGAN[i][0] === tanri)).slice(0, 3).map(id => { const v = G.armagan[id], r = rng(), kat = kadim ? 2 : Math.max(v ? KAT.findIndex(x => x[1] === v.k) : 0, r < .1 + G.kapi * .015 ? 2 : r < .42 + G.kapi * .02 ? 1 : 0); return { tur: 'armagan', id, ad: ARMAGAN[id][1], kat, yeni: { k: KAT[kat][1], sev: v ? v.sev + 1 : 1 }, tanri }; }); }
export function armaganAl(c) { G.armagan[c.id] = { ...c.yeni, kat: c.kat }; const o = G.o; if (c.id === 'kanat') { const e = o.maxC; o.maxC = maxCan(); o.can = Math.min(o.maxC, o.can + Math.max(0, o.maxC - e)); } if (c.id === 'cifte') o.atHak = atHakki(); }
export const damgalar = () => SILAH[G.o.silah].damga.filter(d => !damga(d[0])).map(d => ({ tur: 'damga', id: d[0], ad: d[1], soz: d[2] }));
/** Kapının üstündeki ödül: tanrı, can, damga, kut */
export function odulSec(disi = [], kapi = G.kapi) { const o = G.o, az = o.can / o.maxC, l = [...Object.keys(TANRI).map(g => ({ t: 'tanri', g, w: 1.15 })), { t: 'can', w: az < .5 ? 3 : az < .8 ? 1.3 : .2 }, { t: 'damga', w: damgalar().length && kapi > 1 ? 1.7 : 0 }, { t: 'kut', w: .8 }].filter(x => x.w && !disi.some(d => d && d.t === x.t && d.g === x.g)); return agirlikli(l, x => x.w); }
export const odulBilgi = o => o.t === 'tanri' ? { ad: TANRI[o.g].ad, alt: 'armağanı', renk: TANRI[o.g].renk, ikon: { ulgen: 'yanki', odana: 'ocak', yelana: 'savuran', umay: 'kanat', kizagan: 'ofke' }[o.g] } : { can: { ad: 'Can', alt: 'yenilenir', renk: '#9ff0a8', ikon: 'can' }, damga: { ad: 'Silah damgası', alt: 'silahını değiştirir', renk: '#e0a860', ikon: 'damga' }, kut: { ad: 'Kut', alt: 'Ulukayın için', renk: '#ffc34d', ikon: 'kut' }, tepegoz: { ad: 'Tepegöz', alt: 'bekçi', renk: '#ff5a3a', ikon: 'tepegoz' }, erlik: { ad: 'Erlik Han', alt: 'son kapı', renk: '#7dffb0', ikon: 'erlik' } }[o.t];

// ---- Ulukayın'ın dalları: kalıcı güç ----
export const DAL = {
  kok: ['Derin Kök', 'En yüksek canın 12 artar.', [15, 30, 50, 80, 120]], govde: ['Sert Gövde', 'Hasarın %6 artar.', [15, 30, 50, 80, 120]], dal: ['Ağır Dal', 'Düşmanı %10 çabuk sersemletirsin.', [20, 45, 90]], yaprak: ['Hafif Yaprak', 'Kaçınma %12 çabuk dolar.', [20, 45, 90]],
  halka: ['Yaş Halkası', 'Karşılama için biraz daha uzun zamanın olur.', [20, 40, 70]], recine: ['Altın Reçine', 'Salınan can %15 fazla kut verir.', [25, 50, 90]], tomurcuk: ['Yeniden Tomurcuk', 'Her inişte bir kez, ölünce ayağa kalkarsın.', [80, 180]], tohum: ['Göğün Tohumu', 'İnişe bir armağanla başlarsın.', [70]],
};
