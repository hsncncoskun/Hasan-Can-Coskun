// PROTOTYPE - NOT FOR PRODUCTION
// Kurallar: yol üretimi, tabelalar, mermiler, düşmanlar, patronlar. Çizim ve ses yok; z = ekipten ileriye metre, adım 1/60 sn
export const SERIT = 2.2, YARI = 4.4, serit = x => Math.max(0, Math.min(3, Math.floor((x + YARI) / SERIT))), orta = i => (i - 1.5) * SERIT;
export const rastgele = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/** can: dalga payı, hiz: kendi yürüyüşü, r: yarı en, carp: çarpınca götürdüğü (Teneke = 1), p: korna ve somun */
export const DUS = {
  teneke: { ad: 'Teneke', can: 1, hiz: 2.3, r: .42, carp: 1, p: 1, boy: 1.2 }, lastik: { ad: 'Lastik', can: .9, hiz: 8.5, r: .4, carp: 1.2, p: 1.5, boy: 1.3 }, varil: { ad: 'Varil', can: 5, hiz: 1.5, r: .62, carp: 2.6, p: 4, boy: 1.6 },
  dolap: { ad: 'Dolap', can: 3.5, kapi: 4.5, hiz: 1.7, r: .7, carp: 2.4, p: 5, boy: 1.7 }, camasirci: { ad: 'Çamaşırcı', can: 5, hiz: 1.2, r: .62, carp: 2.6, p: 6, boy: 2 }, tup: { ad: 'Tüp', can: 1.8, hiz: 3.4, r: .45, carp: 2.6, p: 2, boy: 1.5 }, taksi: { ad: 'Taksi Dev', can: 34, hiz: .9, r: 1.05, carp: 4, p: 22, boy: 3.1 }
};
export const PATRON = { kepce: { ad: 'Kepçe', r: 1.9 }, orumcek: { ad: 'Vinç Örümcek', r: 1.9 }, tir: { ad: 'Tır', r: 1.5 }, silindir: { ad: 'Silindir', r: 2.1 }, kral: { ad: 'Hurda Kral', r: 1.9 } };
/** ara: en kısa atış arası, k: toplam ateş çarpanı, s: aynı anda en çok mermi */
export const SILAH = {
  percin: { ad: 'Perçin tabancası', ara: .1, k: 1, s: 4, hiz: 1, men: 1 }, pompali: { ad: 'Pompalı', ara: .3, k: 1.75, s: 7, yay: .15, hiz: 1, men: .62 }, makineli: { ad: 'Makineli', ara: .055, k: 1.35, s: 2, yay: .018, hiz: 1.15, men: 1 },
  roket: { ad: 'Roket', ara: .5, k: .8, s: 2, hiz: .62, men: 1, alan: 2.3 }, kaynak: { ad: 'Kaynak ışını', ara: .12, k: .85, s: 3, hiz: 1.7, men: .9, del: 99 }
};
export const GUC = { alev: 'Alev', buz: 'Buz', yildirim: 'Yıldırım', delici: 'Delici', hiz: 'Hızlı atış', kalkan: 'Kalkan' };
export const BOLGE = ['sahil', 'bozkir', 'dag', 'sehir', 'hurda'], BPAT = Object.keys(PATRON), BOLUM = 25;
export const guzel = v => { v = Math.round(v); const a = Math.abs(v); if (a < 20) return v; const k = a < 100 ? 5 : a < 1000 ? 10 : 10 ** (Math.floor(Math.log10(a)) - 1); return Math.round(v / k) * k; };
export const yaz = n => { n = Math.round(n); return n < 10000 ? '' + n : n < 1e6 ? (n / 1e3).toFixed(n < 1e5 ? 1 : 0).replace('.', ',') + 'B' : (n / 1e6).toFixed(1).replace('.', ',') + 'M'; };
export const beklenenEkip = b => 6 + 1.15 * (b - 1), beklenenHasar = b => 1 + .075 * (b - 1);

/** Bölümün planı: konumları ve değerleri beklenen ekibe (E) göre yazılır */
export function planla(b, tune, r, E = beklenenEkip(b), s0 = 30) {
  const L = [], pat = b % 5 === 0 ? BPAT[(Math.ceil(b / 5) - 1) % 5] : null, sat = Math.min(12, 6 + Math.floor((b + 1) / 3)), son = 55 + 32 * (b - 1), g = (Math.max(son, E * 4) / E) ** (1 / sat), zor = tune.zorluk + tune.zor_art * (b - 1); let s = s0, kemer = 2, silahta = 0, gucte = 0;
  const kar = a => { for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; }, sec = a => a[r() * a.length | 0], HB = beklenenHasar(b), D = e => e * tune.atis * tune.hasar * HB;
  const art = k => ({ t: '+', v: Math.max(2, guzel(E * (g - 1) * k)) }), eks = k => ({ t: '+', v: -Math.max(2, guzel(E * k)) }), GL = ['alev', 'hiz', 'kalkan', 'buz', 'yildirim', 'delici'].slice(0, b < 2 ? 0 : Math.min(6, 1 + Math.floor(b / 2) + 1)), SL = ['pompali', 'makineli', 'roket', 'kaynak'].slice(0, Math.min(4, 1 + Math.floor(b / 3)));
  const TUR = [['basit', 1], ['eksi', 2], ['carp', 2], ['guc', 2], ['buyu', 4], ['kilit', 6], ['cark', 8], ['bolu', 3]].filter(x => b >= x[1]).map(x => x[0]); let onceki = '';
  for (let i = 0; i < sat; i++) {
    let t = i === 0 ? 'basit' : gucte > 2 && GL.length ? 'guc' : sec(TUR); if (t === onceki) t = sec(TUR); onceki = t; gucte = t === 'guc' ? 0 : gucte + 1; let S, kazan = g, engel = -1;
    if (b === 1 && i === 0) S = [null, { t: '+', v: 4 }, { t: '+', v: 2 }, null];
    else if (b === 1 && i === 1) S = [art(1), eks(.35), art(1), eks(.35)];
    else if (t === 'basit') S = [art(1.35), eks(.3), art(.8), b > 3 && r() < .5 ? { t: '/', v: 2 } : null];
    else if (t === 'eksi') S = [eks(.25), eks(.5), eks(.4), b > 4 ? { t: '/', v: 2 } : eks(.3)];
    else if (t === 'carp') { S = [{ t: '*', v: 2 }, art(1), eks(.35), art(.7)]; engel = 0; }
    else if (t === 'guc') { const q = kar(GL.slice()); S = [{ t: 'g', v: q[0] }, art(1.1), q[1] && r() < .6 ? { t: 'g', v: q[1] } : art(.6), eks(.4)]; kazan = 1 + (g - 1) * .75; }
    else if (t === 'buyu') S = [{ t: '*', v: 1, buyu: 1 }, art(1), eks(.4), null];
    else if (t === 'kilit') { S = [{ t: '*', v: 3, kilit: 1 }, art(.9), eks(.3), { t: '/', v: 2 }]; }
    else if (t === 'cark') S = [{ t: 'c', yuz: [{ t: '*', v: 2 }, eks(.4), art(1.6), { t: '/', v: 2 }] }, art(.9), eks(.3), art(.5)];
    else S = [{ t: '/', v: 3 }, { t: '/', v: 2 }, eks(.5), art(.6)];
    const ic = [0, 1, 2, 3]; if (!(b === 1 && i === 0)) kar(ic); const SS = [null, null, null, null]; S.forEach((q, j) => { if (q) SS[ic[j]] = q; });
    L.push({ s, k: 'satir', S: SS, E, D: D(E) }); if (engel >= 0 && i) L.push({ s: s - 7, k: 'engel', serit: ic[engel], can: D(E) * (.9 + .03 * b), E });
    if (r() < .55) { const q = r() * 4 | 0; for (let j = 0; j < 4; j++) L.push({ s: s + 7 + j * 1.5, k: 'somun', x: orta(q) }); }
    E *= kazan;
    // tabelanın arkasından gelen dalga
    const ws = s + 20, W = dalga(b, i, sat, r, sec, kar), top = W.reduce((a, d) => a + (DUS[d.t].can + (DUS[d.t].kapi || 0)) * (d.t === 'taksi' ? .8 : 1), 0), u = D(E) * 4.6 * zor * (.8 + .4 * i / sat) / top; for (const d of W) L.push({ s: ws + d.s, k: 'dus', t: d.t, x: d.x, u, E }); E *= .96;
    if (b > 1 && --kemer <= 0) { kemer = 3 + (r() * 2 | 0); L.push({ s: s + 13, k: 'kemer', serit: r() * 4 | 0 }); }
    if (i === 1 + (b > 1 ? 0 : 1) || (b > 6 && i === Math.floor(sat * .65))) L.push({ s: s + 15, k: 'sandik', serit: r() * 4 | 0, v: SL[(silahta++ + b + (r() * SL.length | 0)) % SL.length], can: D(E) * 1.5, E });
    s += 36 + (W.some(d => d.t === 'taksi') ? 10 : 0);
  }
  if (pat) L.push({ s: s + 8, k: 'patron', t: pat, can: D(E) * tune.patron_sure * .62, E, D: D(E), g });
  L.sort((a, c) => a.s - c.s); return { L, son: s + (pat ? 8 : 6), E, E0: L[0].E, pat, sat, b };
}
function dalga(b, i, sat, r, sec, kar) {
  const o = [], ekle = (t, q, s, dx = 0) => o.push({ t, x: orta(q) + dx, s }), A = ['teneke']; if (b > 1) A.push('lastik'); if (b > 2) A.push('varil'); if (b > 3) A.push('tup'); if (b > 5) A.push('dolap'); if (b > 7) A.push('camasirci'); const sid = kar([0, 1, 2, 3]), ne = b === 1 ? (i < 1 ? 1 : 2) : b < 4 ? 2 + (r() * 2 | 0) : 2 + (r() * 3 | 0);
  if (i === sat - 1 && b > 4 && b % 5 && b % 5 > 2 || b > 10 && i === (sat >> 1)) { ekle('taksi', sid[0], 6); for (let j = 0; j < 6; j++) ekle('teneke', sid[1 + j % 2], j * 1.4, (r() - .5) * .9); return o; }
  for (let q = 0; q < ne; q++) {
    const t = q === 0 ? 'teneke' : sec(A), e = sid[q], a = q * 2.4; if (t === 'teneke') { const n = Math.min(12, 4 + (b / 3 | 0) + (r() * 3 | 0)); for (let j = 0; j < n; j++) ekle(t, e, a + (j >> 1) * 1.25, (j % 2 - .5) * 1.0 + (r() - .5) * .2); }
    else if (t === 'lastik') { const n = 3 + (b / 7 | 0); for (let j = 0; j < n; j++) ekle(t, (e + j) % 4, 14 + j * 3.2); } else if (t === 'varil') { ekle(t, e, a + 1); if (b > 7) ekle(t, e, a + 4); } else if (t === 'tup') { ekle(t, e, a + 5); for (let j = 0; j < 4; j++) ekle('teneke', e, a + 3 + j, (j % 2 - .5) * 1.1); } else if (t === 'dolap') { ekle(t, e, a); for (let j = 0; j < 4; j++) ekle('teneke', e, a + 1.8 + (j >> 1) * 1.2, (j % 2 - .5)); } else ekle(t, e, a + 8);
  }
  return o;
}

/** kal: garajdan gelen kalıcı güç {ekip, hasar, hiz, kamyon, somun}, kayip: art arda kayıp */
export function kur(b, tune, kal = {}, { sonsuz = 0, kayip = 0, tohum = 1 } = {}) {
  const r = rastgele((tune.seed * 7919 + b * 1013 + tohum * 97) | 0), E = (tune.ekip + (kal.ekip || 0)), o = {
    b, sonsuz, r, tune, kal, t: 0, yol: 0, x: 0, hx: 0, n: E, enCok: E, faz: 'yuru', hizK: 1, at: 0, silah: 'percin', sev: 1, guc: { alev: 0, buz: 0, yildirim: 0, delici: 0, hiz: 0 }, kalkan: 0, korna: 0, kamyon: null, dus: [], mer: [], satir: [], eng: [], san: [], kem: [], som: [], top: [], uyari: [], patron: null, olay: [], ek: [], somun: 0, puan: 0, oldurme: 0, parca: 1, yumusat: Math.max(.55, 1 - tune.destek * kayip), id: 1, dur: 0
  }; o.plan = planla(b, tune, r, sonsuz ? beklenenEkip(b) : undefined); o.sira = 0; o.w = .4; return o;
}
const ates = o => o.n * o.tune.atis * o.tune.hasar * (1 + (o.kal.hasar || 0)) * (1 + (o.kal.hiz || 0)) * (1 + o.guc.hiz * o.tune.hiz_gucu);
export const atesGucu = o => ates(o) * SILAH[o.silah].k * (1 + .4 * (o.sev - 1));
const uydur = (o, E) => Math.max(.35, Math.min(8, (ates(o) / (E * o.tune.atis * o.tune.hasar * beklenenHasar(o.plan.b))) ** o.tune.uyum)) * o.yumusat;
function dogur(o, e) {
  const z = e.s - o.yol, k = e.E ? uydur(o, e.E) : 1;
  if (e.k === 'dus') dusman(o, e.t, e.x, z, e.u * k);
  else if (e.k === 'satir') o.satir.push({ id: o.id++, z, E: e.E, D: e.D, S: e.S.map((q, i) => q && tabela(q, e, k)) });
  else if (e.k === 'engel') o.eng.push({ id: o.id++, x: orta(e.serit), z, can: e.can * k, enc: e.can * k, tip: e.serit % 3 });
  else if (e.k === 'sandik') o.san.push({ id: o.id++, x: orta(e.serit), z, can: e.can * k, enc: e.can * k, v: e.v });
  else if (e.k === 'kemer') o.kem.push({ id: o.id++, x: orta(e.serit), z }); else if (e.k === 'somun') o.som.push({ id: o.id++, x: e.x, z });
  else if (e.k === 'patron') { o.patron = { t: e.t, x: 0, z: 46, hz: 24, can: e.can * k, enc: e.can * k, f: 'gel', ft: 0, E: e.E, D: e.D * k, g: e.g, sayac: 0, tab: 5, cag: 4, vur: 0, a: 0 }; o.olay.push({ t: 'patron', ad: e.t }); }
}
const tabela = (q, e, k) => { const s = { t: q.t, v: q.v, ilk: q.v, buyu: q.buyu || 0, vur: 0, bir: 0, D: e.D * k, E: e.E }; if (q.kilit) s.kilit = s.kilitE = e.D * k * 2.6; if (q.yuz) { s.yuz = q.yuz; s.yi = 0; } return s; };
export const yuzu = s => s.yuz ? s.yuz[s.yi] : s;
function dusman(o, t, x, z, u, ek) { const d = DUS[t], k = { id: o.id++, t, x, z, can: d.can * u, enc: d.can * u, u, kapi: (d.kapi || 0) * u, r: d.r, yan: 0, yanH: 0, buz: 0, vur: 0, f: 'yuru', ft: 1.5 + o.r() * 1.5, fz: o.r() * 6.28, ox: x, yas: 0, ...ek }; o.dus.push(k); return k; }
const ol = (o, t, e) => { if (o.olay.length < 400) o.olay.push({ t, ...e }); };

export function kaybet(o, k, x = o.x, neden = '') {
  k = Math.min(o.n, Math.max(1, Math.round(k))); if (o.kalkan > 0) { o.kalkan--; ol(o, 'kalkan', { x }); return; }
  o.n -= k; ol(o, 'kayip', { k, x, neden }); if (o.n <= 0) { o.n = 0; o.faz = 'bitti'; ol(o, 'bitti', {}); }
}
function kazan(o, k) { o.n = Math.min(9e8, o.n + k); o.enCok = Math.max(o.enCok, o.n); }
function uygula(o, s, i, zz) {
  const q = yuzu(s), once = o.n; if (s.kilit > 0) { ol(o, 'tabela', { iyi: 0, yazi: 'Kilitli', i }); return; }
  if (q.t === '+') { const v = Math.round(q.v); if (v >= 0) kazan(o, v); else o.n = Math.max(1, o.n + v); } else if (q.t === '*') kazan(o, Math.round(o.n * (q.v - 1))); else if (q.t === '/') o.n = Math.max(1, Math.round(o.n / q.v));
  else if (q.t === 'g') { if (q.v === 'kalkan') o.kalkan += 3; else o.guc[q.v] = Math.min(4, o.guc[q.v] + 1); ol(o, 'guc', { g: q.v, i }); return; }
  ol(o, 'tabela', { iyi: o.n >= once ? 1 : -1, k: o.n - once, yazi: tabelaYazi(s), i });
}
export function tabelaYazi(s) { const q = yuzu(s); if (q.t === '+') { const v = Math.round(q.v); return (v < 0 ? '−' : '+') + yaz(Math.abs(v)); } if (q.t === '*') return '×' + (Number.isInteger(+q.v.toFixed(1)) ? q.v.toFixed(0) : q.v.toFixed(1).replace('.', ',')); if (q.t === '/') return '÷' + q.v; return GUC[q.v]; }
function tabelaVur(o, s, h) {
  if (s.yuz || s.t === 'g') return false; s.vur = .12; const bir = o.tune.atis * o.tune.hasar * beklenenHasar(o.plan.b);
  if (s.kilit > 0) { s.kilit -= h; if (s.kilit <= 0) { s.kilit = 0; ol(o, 'kilit', {}); } return true; }
  if (s.t === '+') { const e = s.v; s.v = Math.min(s.ilk + s.E * 1.5, s.v + h * o.tune.eksi_hiz * .24 / bir); if (e < 0 && s.v >= 0) { s.v = Math.max(1, s.v); ol(o, 'dondu', {}); } return true; }
  if (s.t === '*' && s.buyu) { s.v = Math.min(3, s.v + h * o.tune.eksi_hiz / (s.D * 3.6)); return true; }
  if (s.t === '/') { s.bir += h * o.tune.eksi_hiz; if (s.bir > s.D * 1.1) { s.bir = 0; if (s.v > 2) s.v--; else { s.t = '*'; s.v = 1; s.buyu = 1; ol(o, 'dondu', {}); } } return true; }
  return false;
}
/** Düşmana hasar. Kapısı olan önden korunur */
export function vur(o, d, h, ek = 1, tur = '') {
  if (d.can <= 0) return; d.vur = .1; if (d.kapi > 0 && tur !== 'yan') { d.kapi -= h; if (d.kapi <= 0) { h = -d.kapi; d.kapi = 0; ol(o, 'kapi', { x: d.x, z: d.z }); } else return; }
  if (ek) { if (o.guc.alev) { d.yan = 2.5; d.yanH = Math.max(d.yanH, h * o.tune.alev * o.guc.alev); } if (o.guc.buz) d.buz = Math.min(.75, .2 + o.tune.buz * (.6 + .2 * o.guc.buz)), d.buzT = 1.2; if (o.guc.yildirim && o.t - (o.yilT || 0) > .09) { let e = null, m = 5; for (const q of o.dus) if (q !== d && q.can > 0) { const u = Math.hypot(q.x - d.x, q.z - d.z); if (u < m) { m = u; e = q; } } if (e) { o.yilT = o.t; ol(o, 'yildirim', { x: d.x, z: d.z, x2: e.x, z2: e.z }); vur(o, e, h * o.tune.yildirim * (1 + o.guc.yildirim), 0, 'yan'); } } }
  d.can -= h; if (d.can <= 0) olu(o, d, tur);
}
function olu(o, d, tur) {
  const k = DUS[d.t]; o.oldurme++; o.korna = Math.min(o.tune.kamyon, o.korna + k.p * (1 + (o.kal.kamyon || 0)) * (tur === 'kamyon' ? .25 : 1)); o.puan += k.p * 10; o.somunK = (o.somunK || 0) + k.p * .16 * o.tune.somun; while (o.somunK >= 1) { o.somunK--; o.somun++; } ol(o, 'olu', { d: d.t, x: d.x, z: d.z, tur });
  if (d.t === 'tup') { ol(o, 'patla', { x: d.x, z: d.z, r: 3 }); for (const e of o.dus) if (e !== d && e.can > 0 && Math.hypot(e.x - d.x, e.z - d.z) < 3) vur(o, e, d.u * 4.5, 0, 'yan'); if (d.z < 2.4 && Math.abs(d.x - o.x) < 2.6) kaybet(o, o.n * .12, d.x, 'tup'); }
}
function patronVur(o, h, x) { const p = o.patron; if (!p || p.can <= 0 || p.f === 'gel' && p.z > 42) return; if (p.t === 'tir' && p.f === 'hucum') h *= 1.5; p.vur = .1; p.can -= h; if (p.t === 'silindir') p.z = Math.min(30, p.z + h / p.enc * 34); if (p.can <= 0) { p.can = 0; p.f = 'olu'; p.ft = 0; o.uyari.length = 0; for (const d of o.dus) d.can > 0 && vur(o, d, 1e12, 0, 'yan'); o.somun += Math.round(25 * o.tune.somun); ol(o, 'patronOlu', { x: p.x, z: p.z }); } }
const uyar = (o, L, sure, tip, h = 1) => { o.uyari.push({ L, t: 0, sure, tip, h }); ol(o, 'uyari', { L }); };
function patronAdim(o, dt) {
  const p = o.patron, T = o.tune, hizli = p.can < p.enc * .5 ? .75 : 1, sr = serit(o.x); p.ft += dt; p.vur -= dt; p.a += dt; if (p.f === 'olu') { if (p.ft > 2.4) { o.patron = null; bitir(o); } return; }
  if (p.f === 'gel') { p.z += (p.hz - p.z) * dt * 1.4; if (p.ft > 2.2) { p.f = 'dolas'; p.ft = 0; } return; }
  p.tab -= dt; if (p.tab <= 0) { p.tab = 8.5; const E = p.E, r = o.r, S = [null, null, null, null], a = r() * 4 | 0, c = (a + 1 + (r() * 3 | 0)) % 4, q = ['alev', 'hiz', 'kalkan', 'buz', 'yildirim', 'delici'][r() * 6 | 0]; S[a] = { t: '+', v: guzel(E * .22) }; S[c] = r() < .5 ? { t: 'g', v: q } : { t: '*', v: 1, buyu: 1 }; for (let i = 0; i < 4; i++) S[i] ||= r() < .6 ? { t: '+', v: -guzel(E * .2) } : null; o.satir.push({ id: o.id++, z: 20, E, D: p.D, yeni: 1, S: S.map(s => s && tabela(s, p, 1)) }); }
  p.cag -= dt; if (p.cag <= 0 && p.t !== 'tir') { p.cag = 6.5 * hizli; const q = o.r() * 4 | 0, t = p.t === 'silindir' ? 'tup' : o.r() < .7 ? 'teneke' : 'lastik', n = t === 'teneke' ? 6 : 2; for (let j = 0; j < n; j++) dusman(o, t, orta((q + (t === 'teneke' ? 0 : j * 2)) % 4) + (t === 'teneke' ? (j % 2 - .5) : 0), p.z - 1 + (j >> 1) * 1.2, p.D * .09 * (t === 'teneke' ? 1 : 1.3)); }
  if (p.f === 'dolas') {
    const h = p.t === 'silindir' ? o.x * .5 : Math.sin(p.a * .55) * 2.9; p.x += (h - p.x) * dt * 1.3; if (p.t !== 'silindir') p.z += (p.hz - p.z) * dt * 2; else { p.z -= dt * 1.9 / hizli; if (p.z < 3) { kaybet(o, o.n * T.patron_vurus * 1.3, p.x, 'patron'); ol(o, 'ez', { x: p.x }); p.z = 17; } }
    if (p.ft > (p.t === 'silindir' ? 3.6 : 2.5) * hizli) {
      p.ft = 0; p.sayac++; const sure = T.uyari * (hizli < 1 ? .85 : 1); if (p.t === 'kepce') { uyar(o, [sr], sure, 'kepce'); if (hizli < 1) uyar(o, [(sr + 1 + (o.r() * 2 | 0)) % 4], sure + .5, 'kepce'); p.f = 'vur'; p.hed = orta(sr); }
      else if (p.t === 'orumcek') { const a = [sr, (sr + 1 + (o.r() * 3 | 0)) % 4]; uyar(o, a, sure, 'araba'); if (hizli < 1) uyar(o, [0, 1, 2, 3].filter(i => !a.includes(i)).slice(0, 1), sure + .8, 'araba'); p.f = 'vur'; }
      else if (p.t === 'tir') { p.f = 'hazir'; p.hed = orta(sr); uyar(o, [sr], sure + .25, 'tir'); }
      else if (p.t === 'silindir') { const a = p.sayac % 2 ? [0, 1] : [2, 3]; uyar(o, a, sure + .15, 'kepce'); p.f = 'vur'; }
      else { const g = o.r() * 4 | 0; if (p.sayac % 3 === 0) uyar(o, [0, 1, 2, 3].filter(i => i !== g), sure + .45, 'kepce', 1.3); else if (p.sayac % 3 === 1) { uyar(o, [sr], sure, 'kepce'); uyar(o, [(sr + 1) % 4], sure + .55, 'kepce'); } else uyar(o, [sr, (sr + 2) % 4], sure, 'araba'); p.f = 'vur'; p.hed = orta(sr); }
    }
  } else if (p.f === 'vur') { if (!o.uyari.length && p.ft > .6) { p.f = 'dolas'; p.ft = 0; } }
  else if (p.f === 'hazir') { p.x += (p.hed - p.x) * dt * 6; p.z += (38 - p.z) * dt * 3; if (p.ft > T.uyari + .25) { p.f = 'hucum'; p.ft = 0; ol(o, 'hucum', {}); } }
  else if (p.f === 'hucum') { p.z -= dt * 34; if (p.z < -16) { p.z = 52; p.f = 'dolas'; p.ft = -1; p.x = 0; } }
}
function bitir(o) { if (o.sonsuz) { const b = o.plan.b + 2; o.tur = (o.tur || 0) + 1; o.plan = planla(b, o.tune, o.r, Math.max(o.plan.E * .5, o.n * .8), o.yol + 44); o.sira = 0; ol(o, 'tur', { k: o.tur }); } else { o.faz = 'kazandi'; o.yildiz = o.n >= o.plan.E * .6 ? 3 : o.n >= o.plan.E * .25 ? 2 : 1; o.somun += Math.round((10 + o.b * 2 + o.yildiz * 5) * o.tune.somun); ol(o, 'kazandi', {}); } }
export function korna(o) { if (o.korna < o.tune.kamyon || o.kamyon || o.faz !== 'yuru') return false; o.korna = 0; o.kamyon = { x: orta(serit(o.x)), z: -14, vurdu: new Set() }; ol(o, 'korna', {}); return true; }

export function adim(o, dt) {
  const T = o.tune; if (o.faz !== 'yuru') { for (const m of o.mer) m.z += m.v * dt; o.mer = o.mer.filter(m => m.z < 50); return; }
  o.t += dt; const dx = o.hx - o.x; o.x += Math.sign(dx) * Math.min(Math.abs(dx), dt * 15); o.w = Math.min(1.0, .3 + .105 * Math.sqrt(o.n)); const s = YARI - Math.min(.7, o.w * .75); o.x = Math.max(-s, Math.min(s, o.x));
  const blok = o.dus.some(d => d.t === 'taksi' && d.can > 0 && d.z < 2.2); o.hizK += ((blok ? .0 : 1) - o.hizK) * Math.min(1, dt * 7); const v = T.yuru * o.hizK; o.yol += v * dt;
  while (o.sira < o.plan.L.length && o.plan.L[o.sira].s - o.yol < 58) dogur(o, o.plan.L[o.sira++]);
  // ateş
  const W = SILAH[o.silah]; o.at -= dt; if (o.at <= 0) { const ara = Math.max(W.ara, Math.min(.42, 1 / (o.n * T.atis * (1 + o.guc.hiz * T.hiz_gucu)))); o.at += ara; if (o.at < 0) o.at = 0; const k = W.yay > .1 ? W.s : Math.max(1, Math.min(W.s, Math.ceil(Math.sqrt(o.n) * .55))), h = atesGucu(o) * ara / k; for (let i = 0; i < k; i++) { const a = k > 1 ? i / (k - 1) * 2 - 1 : 0, yy = W.yay || 0; o.mer.push({ id: o.id++, x: o.x + a * o.w * .78 + (k === 1 ? (o.r() - .5) * o.w : 0), z: .7 + o.r() * .5, v: T.mermi * W.hiz, vx: (yy > .1 ? a * yy : (o.r() - .5) * yy * 2) * T.mermi, h, del: (W.del || 0) + o.guc.delici, alan: W.alan || 0, men: T.menzil * W.men, mor: 0, son: 0 }); } ol(o, 'ates', { s: o.silah }); }
  // mermiler
  for (const m of o.mer) {
    const a = m.z; m.z += m.v * dt; m.x += m.vx * dt; if (m.z > m.men || Math.abs(m.x) > YARI + 1) { m.bit = 1; continue; }
    for (const k of o.kem) if (m.mor !== k.id && a <= k.z && m.z > k.z && Math.abs(m.x - k.x) < 1.05) { m.mor = k.id; o.ek.push({ ...m, id: o.id++, vx: m.vx + 2.6, mor: k.id }); m.vx -= 2.6; k.vur = .15; }
    let bt = null, bz = 1e9, tur = 0; for (const d of o.dus) if (d.can > 0 && d.id !== m.son && Math.abs(d.x - m.x) < d.r + .12 && d.z + d.r > a && d.z - d.r < m.z && d.z < bz) { bt = d; bz = d.z; tur = 1; }
    for (const e of o.eng) if (e.can > 0 && Math.abs(e.x - m.x) < 1.02 && e.z - 1.5 < m.z && e.z > a && e.z - 1.5 < bz) { bt = e; bz = e.z - 1.5; tur = 2; } for (const e of o.san) if (e.can > 0 && Math.abs(e.x - m.x) < .8 && e.z - .5 < m.z && e.z > a && e.z < bz) { bt = e; bz = e.z; tur = 3; }
    for (const q of o.satir) if (a <= q.z && m.z > q.z && q.z < bz) { const s = q.S[serit(m.x)]; if (s && (s.kilit > 0 || s.t === '+' || s.t === '/' || s.buyu)) { bt = s; bz = q.z; tur = 4; } }
    const p = o.patron; if (p && p.can > 0 && Math.abs(p.x - m.x) < PATRON[p.t].r && p.z - 1.2 < m.z && p.z + 2 > a && p.z < bz) { bt = p; bz = p.z - 1.2; tur = 5; }
    if (!tur) continue; ol(o, 'isabet', { x: m.x, z: Math.max(a, Math.min(bz, m.z)), tur, s: o.silah });
    if (tur === 4) { tabelaVur(o, bt, m.h); m.bit = 1; continue; } if (tur === 5) { patronVur(o, m.h, m.x); m.bit = 1; } else if (tur === 1) vur(o, bt, m.h); else { bt.can -= m.h; bt.vur = .1; if (bt.can <= 0) kir(o, bt, tur); }
    if (m.alan) { ol(o, 'patla', { x: m.x, z: bz, r: m.alan, kucuk: 1 }); for (const d of o.dus) if (d !== bt && d.can > 0 && Math.hypot(d.x - m.x, d.z - bz) < m.alan + d.r) vur(o, d, m.h * .75, 1, 'yan'); m.bit = 1; } else if (m.del > 0 && tur === 1) { m.del--; m.son = bt.id; m.h *= .82; } else m.bit = 1;
  }
  if (o.ek.length) { o.mer.push(...o.ek); o.ek.length = 0; } if (o.mer.length) o.mer = o.mer.filter(m => !m.bit); if (o.mer.length > 260) o.mer.splice(0, o.mer.length - 260);
  // düşmanlar
  for (const d of o.dus) {
    if (d.can <= 0) continue; const k = DUS[d.t]; d.vur -= dt; d.yas += dt; if (d.buzT > 0) { d.buzT -= dt; if (d.buzT <= 0) d.buz = 0; } if (d.yan > 0) { d.yan -= dt; d.can -= d.yanH * dt * 4; if (d.can <= 0) { olu(o, d, 'alev'); continue; } if (d.yan <= 0) d.yanH = 0; } const y = k.hiz * (1 - d.buz);
    if (d.t === 'camasirci' && d.z < 25 && d.yas < 15) { d.z += (25 - d.z) * dt * 2; d.ft -= dt * (1 - d.buz); if (d.ft < 0) { d.ft = 3.2; d.at = .35; const hx = orta(serit(o.x)); o.top.push({ id: o.id++, x0: d.x, z0: d.z, x: hx, t: 0, sure: 1.35 }); ol(o, 'firlat', { x: d.x, z: d.z }); } if (d.at > 0) d.at -= dt; continue; }
    if (d.t === 'taksi' && d.z < 2) { d.z = Math.max(1.7, d.z - y * dt); d.x += (o.x - d.x) * dt * 2; d.ft -= dt * (1 - d.buz); if (d.ft < 0) { d.ft = 1.25; d.at = .4; kaybet(o, o.n * .11, d.x, 'taksi'); } if (d.at > 0) d.at -= dt; continue; }
    d.z -= (v + y) * dt; if (d.z < 15 && d.z > 0) { const h = o.x + Math.max(-o.w, Math.min(o.w, (d.ox - o.x) * .25)); d.x += Math.sign(h - d.x) * Math.min(Math.abs(h - d.x), dt * (d.t === 'lastik' ? 2.2 : 1.7) * (1 - d.buz)); } else if (d.t === 'lastik' && d.z > 15) d.x = d.ox + Math.sin(d.yas * 2.4 + d.fz) * .5;
    if (d.z < .9 + d.r * .5 && d.z > -1.2 && Math.abs(d.x - o.x) < o.w + d.r) { const kk = d.t === 'tup' ? 0 : o.n * T.carpma * k.carp; d.can = 0; if (d.t === 'tup') olu(o, d, ''); else { ol(o, 'olu', { d: d.t, x: d.x, z: d.z, tur: 'carpma' }); kaybet(o, kk, d.x, d.t); } if (o.faz !== 'yuru') return; } else if (d.z < -7) d.can = -1;
  }
  // ayrışma: aynı yerde üst üste binmesinler
  for (let i = 0; i < o.dus.length; i++) for (let j = i + 1; j < o.dus.length; j++) { const a = o.dus[i], b = o.dus[j], m = (a.r + b.r) * .85, x = b.x - a.x, z = b.z - a.z; if (Math.abs(x) < m && Math.abs(z) < m) { const u = Math.hypot(x, z) || .01; if (u < m) { const k = (m - u) / u * .5 * Math.min(1, dt * 8); a.x -= x * k; b.x += x * k; a.z -= z * k * .6; b.z += z * k * .6; } } }
  o.dus = o.dus.filter(d => d.can > 0);
  for (const c of o.top) { c.t += dt; if (c.t >= c.sure) { c.bit = 1; ol(o, 'patla', { x: c.x, z: .5, r: 1.3, kucuk: 1 }); if (serit(o.x) === serit(c.x)) kaybet(o, o.n * .09, c.x, 'top'); if (o.faz !== 'yuru') return; } } o.top = o.top.filter(c => !c.bit);
  // tabelalar ve yoldakiler
  for (const q of o.satir) { q.z -= (o.patron && q.yeni ? 4.6 : v) * dt; for (const s of q.S) if (s) { s.vur -= dt; if (s.yuz && q.z > 7) s.yi = Math.floor(o.t / 1.1) % s.yuz.length; } if (q.z <= .3 && !q.gec) { q.gec = 1; const i = serit(o.x); q.sec = i; if (q.S[i]) uygula(o, q.S[i], i); } } o.satir = o.satir.filter(q => q.z > -9);
  for (const e of o.eng) { e.z -= v * dt; e.vur -= dt; if (e.can > 0 && e.z < 2 && e.z > -1 && Math.abs(e.x - o.x) < .8 + o.w * .5) { e.can = 0; kir(o, e, 2); kaybet(o, o.n * .18, e.x, 'enkaz'); if (o.faz !== 'yuru') return; } } o.eng = o.eng.filter(e => e.can > 0 && e.z > -9);
  for (const e of o.san) { e.z -= v * dt; e.vur -= dt; if (e.can > 0 && e.z < 1 && e.z > -1 && Math.abs(e.x - o.x) < .7 + o.w * .5) { e.can = 0; ol(o, 'sandikKacti', { x: e.x }); } } o.san = o.san.filter(e => e.can > 0 && e.z > -9);
  for (const k of o.kem) { k.z -= v * dt; k.vur -= dt; } o.kem = o.kem.filter(k => k.z > -9); for (const k of o.som) { k.z -= v * dt; if (k.z < .6 && k.z > -1 && Math.abs(k.x - o.x) < .7 + o.w * .6) { k.bit = 1; o.somunK = (o.somunK || 0) + T.somun; while (o.somunK >= 1) { o.somunK--; o.somun++; } ol(o, 'somun', { x: k.x }); } } o.som = o.som.filter(k => !k.bit && k.z > -9);
  // kamyon
  const ky = o.kamyon; if (ky) { ky.z += dt * 30; const h = atesGucu(o) * T.kamyon_hasar * (1 + (o.kal.kamyon || 0) * .5); for (const d of o.dus) if (d.can > 0 && !ky.vurdu.has(d.id) && Math.abs(d.x - ky.x) < 1.35 + d.r && d.z < ky.z + 2.6 && d.z > ky.z - 3) { ky.vurdu.add(d.id); vur(o, d, h, 0, 'kamyon'); } for (const e of o.eng) if (Math.abs(e.x - ky.x) < 1 && e.z < ky.z + 3) { e.can = 0; kir(o, e, 2); } for (const e of o.san) if (Math.abs(e.x - ky.x) < 1 && e.z < ky.z + 3 && e.can > 0) { e.can = 0; kir(o, e, 3); } const p = o.patron; if (p && p.can > 0 && Math.abs(p.x - ky.x) < PATRON[p.t].r + 1 && ky.z + 2.6 > p.z) { patronVur(o, h * .5); ol(o, 'patla', { x: ky.x, z: p.z - 1.5, r: 3 }); o.kamyon = null; } else if (ky.z > 62) o.kamyon = null; }
  if (o.patron) patronAdim(o, dt);
  for (const u of o.uyari) { u.t += dt; if (u.t >= u.sure && !u.bit) { u.bit = 1; ol(o, 'darbe', { L: u.L, tip: u.tip }); if (u.tip !== 'tir' && u.L.includes(serit(o.x))) kaybet(o, o.n * T.patron_vurus * u.h, o.x, 'patron'); if (o.faz !== 'yuru') return; } } o.uyari = o.uyari.filter(u => !u.bit);
  const p = o.patron; if (p?.f === 'hucum' && !p.carpti && p.z < 2.5 && p.z > -2) { if (Math.abs(p.x - o.x) < 1.2 + o.w * .4) { p.carpti = 1; kaybet(o, o.n * T.patron_vurus * 1.35, o.x, 'patron'); } } else if (p && p.f !== 'hucum') p.carpti = 0;
  if (!o.patron && o.sira >= o.plan.L.length && !o.dus.length && o.yol > o.plan.son - 8 && !o.satir.some(q => q.z > 0)) bitir(o);
}
function kir(o, e, tur) { if (tur === 3) { if (o.silah === e.v) o.sev = Math.min(5, o.sev + 1); else { o.sev = Math.max(1, o.sev - 1) || 1; o.silah = e.v; } ol(o, 'silah', { s: o.silah, sev: o.sev, x: e.x, z: e.z }); } else ol(o, 'enkaz', { x: e.x, z: e.z }); }
