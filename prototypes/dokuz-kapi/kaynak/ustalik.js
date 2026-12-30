// PROTOTYPE - NOT FOR PRODUCTION
// Ustalık: vuruşların çeşidi arttıkça yükselen basamak ve zincirlerin son vuruşlarının etkisi
import { sin, cos, min, max, hypot, tune, kayit } from './cekirdek.js';
import * as S from './sahne.js';
import { G, hasarVer, yaz3 } from './dovus.js';
import { usut, kokle, yakin } from './guc.js';
import { cal } from './ses.js';
export const BASAMAK = [['', '#ece2cd'], ['Kıvrak', '#8df0e6'], ['Usta', '#9fd0ff'], ['Yaman', '#ffc34d'], ['Destan', '#ff8a4a']];
const esik = n => n < 1 ? 0 : tune['ust_' + n], bos = () => ({ p: 0, b: 0, t: 0, son: '', son2: '', tek: 0, no: 0, odul: 0 });
/** Balta seyrek vurur: her vuruşu daha çok sayılır, süresi uzundur */
const agirS = () => G.o.silah === 'balta' ? tune.ust_balta : 1;
export const ustSifir = () => { G.ust = bos(); };
/** Bir vuruş, karşılama, bitirici ya da çağrı. Aynı savuruş kaç düşmana değerse değsin bir sayılır; öncekinin aynısı basamağı yükseltmez */
export function ustVur(cesit, no) {
  const u = G.ust; if (!u || no && no === u.no) return; if (no) u.no = no;
  if (cesit === u.son) { if (++u.tek <= tune.ust_ayni) u.t = max(u.t, tune.ust_sure * .7 * agirS()); return; }
  u.p = min(esik(4) + 3, u.p + (cesit === u.son2 ? 1 : 2) * agirS()); u.son2 = u.son; u.son = cesit; u.tek = 1; u.t = tune.ust_sure * agirS(); if (u.b < 4 && u.p >= esik(u.b + 1)) yuksel(u);
}
function yuksel(u) {
  u.b++; const q = BASAMAK[u.b], o = G.o; u.pop = .3; cal('hazir', { v: .4, hiz: .9 + u.b * .14 }); G.istat.ust = max(G.istat.ust || 0, u.b);
  if (u.b > u.odul) { u.odul = u.b; const n = Math.round(u.b * tune.ust_akce); if (n) { G.akce += n; G.istat.ustAkce = (G.istat.ustAkce || 0) + n; yaz3(o.x, 2.9, o.z, `${q[0]}  +${n} akçe`, q[1], 19); cal('para', { v: .3, hiz: .95 + u.b * .08 }); } }
}
/** Süre yalnızca dövüşürken akar; dolunca bir basamak iner */
export function ustAdim(dt, dovus) { const u = G.ust; if (!u) return; if (u.pop > 0) u.pop -= dt; if (!u.p || !dovus || (u.t -= dt) > 0) return; dus(u); }
function dus(u) { u.b = max(0, u.b - 1); u.p = esik(u.b); u.t = u.b ? tune.ust_sure * .7 : 0; u.son = u.son2 = ''; u.tek = 0; }
export function ustYara() { G.zincir = 0; if (G.ust?.p) dus(G.ust); }
export const ustB = () => G.ust?.b || 0, ustCagri = () => 1 + tune.ust_cagri * ustB();

// ---- Zincirin son vuruşu ----
/** ad: ilk kullanışlarda çıkan söz. soz: yeni zincir tanıtılırken */
export const ETKI = {
  it: ['İttin', 'Son vuruşu düşmanı uzağa iter.', '#d5f6f5'], cek: ['Çektin', 'Son vuruşu düşmanı önüne çeker.', '#e3b8ff'], us: ['Üşüttün', 'Son vuruşu üşütür, düşman ağır yürür.', '#b9ccff'], at: ['Atıldın', 'Son vuruşta uzaktaki düşmana atılırsın.', '#8df0e6'],
  yer: ['Yere çaktın', 'Son vuruşu yeri sarsar, yakındakilere de değer.', '#ffcf8a'], cev: ['Biçtin', 'Son vuruşu çevrendeki herkese değer.', '#ffb0a0'], kok: ['Mıhladın', 'Son vuruşu düşmanı olduğu yere mıhlar.', '#c4e58c'], geri: ['Geri sıçradın', 'Son atışta geri sıçrar, arayı açarsın.', '#ffe08c'], sac: ['Saçtın', 'Son atışta beş ok saçılır.', '#d9c8ff'],
};
export const etkiRenk = e => ETKI[e][2];
export function etkiSoyle(e) { const on = kayit.ozelN ||= {}, a = 'e_' + e; if ((on[a] = (on[a] || 0) + 1) <= 2) yaz3(G.o.x, 2.7, G.o.z, ETKI[e][0], ETKI[e][2], 18); }
/** Değdiği düşmana: üşütme ve mıhlama. İtme ve çekme dovus.js'te itiş gücüdür */
export function etkiDegdi(d, e) { if (e === 'us') { usut(d); cal('buz', { v: .3, hiz: 1.15, x: d.x }); S.halka(d.x, d.z, d.r + .9, '#b9ccff', .3, .4); } else if (e === 'kok') { kokle(d, tune.etki_kok); cal('yer', { v: .3, hiz: 1.25, x: d.x }); } }
/** Yere çakma: vurulmayan yakındakilere payı değer. Sersemletmez */
export function yereCak(x, z, ha, vuruldu) { S.halka(x, z, tune.etki_yer_r, '#ffcf8a', .3, .5); S.tozKalk(x, z, 7); S.catlak(x, z, 1.6, '#ffb14a', 1.6); cal('yer', { v: .5, hiz: 1.05, x }); for (const d of yakin(x, z, tune.etki_yer_r)) if (!vuruldu.has(d)) hasarVer(d, ha * tune.etki_yer, { tur: 'tanri', x: d.x - x, z: d.z - z, itme: 3 }); }
/** Çekilen düşman önünde durur, üstüne binmez */
export const cekis = (d, o) => -min(16, max(0, hypot(d.x - o.x, d.z - o.z) - d.r - 1.2) * 6);
