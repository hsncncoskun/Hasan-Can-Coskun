// Gölge Kumpanyası: kavga kuralları. Ekrana dokunmaz; her hamle bir olay listesi döndürür.
import { KAHRAMAN, DUSMAN, isliDusman, TILSIM, PERDE } from './veri.js';
export const ALKIS_MAX = 6, SAHNE = 3;
const { max, min, round } = Math, GH = 1.45, GP = 1.12, EG = 0.31;

export const kahSev = L => 1 + 0.075 * (L - 1);
export function kahraman(id, sev, bil = {}, til = []) {
  const h = KAHRAMAN[id], s = kahSev(sev), has = t => til.includes(t);
  return { id, taraf: 0, ad: h.ad, mx: round(h.hp * s * (has('dugme') ? 1.12 : 1)), pow: h.pow * s, hiz: h.hiz * (has('gulu') ? 1.1 : 1),
    vur: h.vur.map((v, i) => ({ ...v, k: v.k * (1 + 0.25 * (bil[id + i] || 0)) })), zayif: [], direnc: [], den: 0, dmx: 0 };
}
export const ZOR = [0.72, 1, 1.35];
export function dusman(ad, n, tur = 0, zor = 1) { n += tur * 21;
  const isli = ad[0] === '*' ? ad.slice(1) : null, d = isli ? isliDusman(isli) : DUSMAN[ad], z = 1 + max(0, tur - 1) * 0.12;
  return { id: isli || ad, taraf: 1, ad: d.ad, isli, bas: d.bas, mx: round(d.hp * GH * (1 + 0.095 * n) * z), pow: d.pow * GP * (1 + EG * n) * (d.bas ? 1.15 : 1) * z * ZOR[zor], hiz: d.hiz, ham: d.ham, zayif: d.zayif, direnc: d.direnc, den: d.den, dmx: d.den };
}

export function kavga({ kadro, sahne, dus, n, tur = 0, zor = 1, til = [], rnd = Math.random }) {
  let uid = 0;
  const has = t => til.includes(t);
  const kur = u => Object.assign(u, { u: uid++, hp: u.mx, t: 100 / u.hiz * (0.8 + rnd() * 0.4), cd: [0, 0, 0, 0], siper: 0, d: {}, savun: false, ilk: true, gor: [] });
  const hep = kadro.map(kur), b = { hep, sahne: sahne.map(id => hep.find(h => h.id === id)), dus: dus.map(a => kur(dusman(a, n, tur, zor))), alkis: has('zil') ? 2 : 0, son: null, bitti: null, sira: null, yama: has('yama'), tur: 0, degisti: false, coskuBedel: has('kulah') ? 2 : 3 };
  const canli = u => u.hp > 0, D = () => b.dus.filter(canli), S = () => b.sahne.filter(canli), kulis = () => hep.filter(h => canli(h) && !b.sahne.includes(h));
  b.canliD = D; b.canliS = S; b.kulis = kulis;
  const alk = (o, d) => { const y = max(0, min(ALKIS_MAX, b.alkis + d)); if (y !== b.alkis) { b.alkis = y; o.push({ k: 'alkis', v: y, d }); } };

  function niyet(e) {
    // Aynı hamleyi üst üste seçme; çağırma yalnızca yer varsa, güçlenme zaten güçlüyse seçilmez
    const uy = e.ham.filter(h => !(h.t === 'cagir' && D().length >= 3) && !(h.t === 'sevk' && e.d.sevk) && !(h.t === 'siper' && e.siper > 0) && (h !== e.sonH || h.w > 2)), l = uy.length ? uy : [e.ham[0]];
    let r = rnd() * l.reduce((a, h) => a + h.w, 0), h = l[0]; for (h of l) if ((r -= h.w) <= 0) break;
    e.niyet = h; hedefSec(e);
  }
  function hedefSec(e) { const s = S(); if (e.niyet.t !== 'vur' || !s.length) { e.hedef = null; return; } const k = s.find(x => x.d.kiskirt); e.hedef = (k || s[Math.floor(rnd() * s.length)]).u; }
  b.dus.forEach(niyet);
  b.kisi = u => hep.find(h => h.u === u) || b.dus.find(h => h.u === u);

  function dur(o, t, ad, n) { if (!canli(t)) return; t.d[ad] = max(t.d[ad] || 0, n); o.push({ k: 'durum', t: t.u, ad }); if (ad === 'kiskirt') for (const e of D()) if (e.niyet.t === 'vur') e.hedef = t.u; }
  function iyi(o, t, m) { if (!canli(t)) return; const y = min(t.mx, t.hp + round(m)); if (y > t.hp) { o.push({ k: 'iyi', t: t.u, m: y - t.hp }); t.hp = y; } }
  function sip(o, t, m) { if (!canli(t)) return; t.siper = max(t.siper, round(m)); o.push({ k: 'siper', t: t.u, m: t.siper }); }
  function dus1(o, t) {
    if (t.taraf === 0 && b.yama) { b.yama = false; t.hp = round(t.mx * 0.35); o.push({ k: 'yama', t: t.u }); return; }
    t.d = {}; t.siper = 0; o.push({ k: 'dus', t: t.u });
    if (t.taraf === 0) {
      const y = kulis()[0]; if (y) { b.sahne[b.sahne.indexOf(t)] = y; y.t = b.now + 60 / y.hiz; o.push({ k: 'gir', t: y.u, yer: t.u }); }
      for (const e of D()) if (e.hedef === t.u) hedefSec(e);
      if (!S().length) { b.bitti = 'kayip'; o.push({ k: 'bitti', s: 'kayip' }); }
    } else if (!D().length) { b.bitti = 'zafer'; o.push({ k: 'bitti', s: 'zafer' }); }
  }
  // Hasarın tek kapısı
  function hasar(o, a, t, m, ek = {}) {
    if (!canli(t) || b.bitti) return;
    m *= 0.93 + rnd() * 0.14;
    if (a) { if (a.d.sevk) m *= 1.3; if (a.d.urkek) m *= 0.7; }
    if (t.d.isaret) m *= 1.25; if (t.kirik) m *= 1.5;
    if (t.savun) m *= 0.45;
    if (t.taraf === 0 && t.ilk && has('boncuk') && a) { m *= 0.5; t.ilk = false; }
    m = max(1, round(m)); const y = min(t.siper, m); t.siper -= y; t.hp = max(0, t.hp - (m - y));
    o.push({ k: 'vur', a: a?.u, t: t.u, m, y, ...ek }); if (!t.hp) dus1(o, t);
  }
  b.tahmin = (a, t, i, coş) => { const v = a.vur[i], z = t.zayif.includes(i), r = t.direnc.includes(i); return round(a.pow * v.k * (v.n || 1) * (has('tas' + i) ? 1.2 : 1) * (z ? 1.6 : r ? 0.5 : 1) * (coş ? 1.75 : 1) * (a.d.sevk ? 1.3 : 1) * (a.d.urkek ? 0.7 : 1) * (t.d.isaret ? 1.25 : 1) * (t.kirik ? 1.5 : 1)); };

  // Sıradaki oyuncuyu bul; tur başı etkilerini uygula
  b.now = 0;
  b.ilerle = () => {
    const o = []; if (b.bitti) return o;
    const u = [...S(), ...D()].sort((x, y) => x.t - y.t)[0]; b.now = u.t; b.sira = u; b.degisti = false; u.savun = false; b.tur++;
    if (u.d.kiskirt) u.d.kiskirt = 0;
    for (const ad of ['yanik', 'zehir']) if (u.d[ad]) { u.d[ad]--; hasar(o, null, u, u.mx * (u.bas ? 0.022 : 0.06), { dot: ad }); if (!canli(u) || b.bitti) break; }
    if (canli(u) && u.taraf === 0 && has('karanfil')) iyi(o, u, u.mx * 0.05);
    if (!canli(u) || b.bitti) { b.sira = null; return o; }
    if (u.taraf === 1 && u.kirik) { u.kirik = false; u.den = u.dmx; o.push({ k: 'topla', t: u.u }); bitir(u, 1); b.sira = null; return o; }
    o.push({ k: 'sira', t: u.u }); return o;
  };
  function bitir(u, c) { u.t += 100 / u.hiz * c; u.cd = u.cd.map(x => max(0, x - 1)); for (const k of ['sevk', 'urkek', 'isaret']) if (u.d[k]) u.d[k]--; }

  b.oyna = (i, hedef, coş) => {
    const o = [], a = b.sira, v = a.vur[i]; if (!v || a.cd[i] > 0 || b.bitti) return null;
    coş = coş && b.alkis >= b.coskuBedel; if (coş) alk(o, -b.coskuBedel);
    let hd = v.hepsi ? D() : [b.kisi(hedef)].filter(x => x && x.taraf === 1 && canli(x)); if (!hd.length) hd = [D()[0]];
    o.push({ k: 'hamle', a: a.u, tip: i, ad: v.ad, t: hd.map(x => x.u), coş });
    let zay = false;
    for (let r = 0; r < (v.n || 1); r++) for (const t of hd) {
      if (!canli(t) || b.bitti) continue;
      const z = t.zayif.includes(i), rr = t.direnc.includes(i); if (z) zay = true; if ((z || rr) && !t.gor.includes(i)) t.gor.push(i);
      hasar(o, a, t, a.pow * v.k * (has('tas' + i) ? 1.2 : 1) * (z ? 1.6 : rr ? 0.5 : 1) * (coş ? 1.75 : 1), { tip: i, z, r: rr, coş });
      if (canli(t) && !t.kirik && r === 0) { const dd = (z ? 1 : 0) + (rr ? 0 : v.den || 0) + (coş && !rr ? 1 : 0); if (dd) { t.den = max(0, t.den - dd); o.push({ k: 'denge', t: t.u, v: t.den }); if (!t.den) { t.kirik = true; t.siper = 0; o.push({ k: 'kirik', t: t.u }); } } }
      if (r === 0) { if (v.dot) dur(o, t, v.dot, 3); if (v.dur) dur(o, t, v.dur, 2); if (v.gec && canli(t)) t.t += v.gec / t.hiz; }
    }
    if (!b.bitti) {
      for (const k of v.kendi || []) k === 'siper' ? sip(o, a, a.mx * 0.25) : dur(o, a, k, k === 'sevk' ? 3 : 1);
      const enY = () => S().sort((x, y) => x.hp / x.mx - y.hp / y.mx)[0];
      if (v.dost) sip(o, enY(), a.pow * 1.5); if (v.sifa) { const t = enY(); iyi(o, t, t.mx * v.sifa); } if (v.sifaHep) for (const t of S()) iyi(o, t, t.mx * v.sifaHep);
      if (v.hizlan) for (const t of S()) if (t !== a) t.t = max(b.now, t.t - v.hizlan / t.hiz);
      // Alkış: farklı tip +1, zayıf nokta +1, aynı tip art arda -1
      alk(o, (b.son === i ? -1 : 1) + (zay ? 1 : 0) + (v.alkis || 0));
    }
    b.son = i; a.cd[i] = coş ? 0 : v.cd ? v.cd + 1 : 0; bitir(a, 1); b.sira = null; return o;
  };
  b.savun = () => { const o = [], a = b.sira; a.savun = true; o.push({ k: 'savun', a: a.u }); if (has('kadife')) iyi(o, a, a.mx * 0.1); bitir(a, 0.65); b.sira = null; return o; };
  b.degis = u => { const a = b.sira, y = b.kisi(u); if (!a || a.taraf || b.degisti || !kulis().includes(y)) return null; b.sahne[b.sahne.indexOf(a)] = y; y.t = b.now; b.sira = y; b.degisti = true; for (const e of D()) if (e.hedef === a.u) e.hedef = y.u; return [{ k: 'gir', t: y.u, yer: a.u, degis: 1 }, { k: 'sira', t: y.u }]; };
  b.dusmanOyna = () => {
    const o = [], e = b.sira, h = e.niyet; let hd = [];
    if (h.t === 'vur') { let t = b.kisi(e.hedef); if (!t || !canli(t) || !b.sahne.includes(t)) { hedefSec(e); t = b.kisi(e.hedef); } hd = [t]; } else if (h.t === 'hepsi') hd = S();
    o.push({ k: 'hamle', a: e.u, ad: h.ad, t: hd.map(x => x.u), tur: h.t });
    for (let r = 0; r < (h.n || 1); r++) for (const t of hd) { if (!canli(t)) continue; hasar(o, e, t, e.pow * h.k); if (r === 0 && canli(t)) { if (h.dot) dur(o, t, h.dot, 2); if (h.dur) dur(o, t, h.dur, 2); if (h.gec) t.t += h.gec / t.hiz; } }
    if (h.t === 'sevk') dur(o, e, 'sevk', 3); if (h.t === 'siper') sip(o, e, e.mx * (e.bas ? 0.09 : 0.2));
    if (h.t === 'cagir') { const y = kur(dusman(h.kim, max(0, n - 3), tur, zor)); y.t = b.now + 70 / y.hiz; b.dus.push(y); niyet(y); o.push({ k: 'cagir', t: y.u }); }
    e.sonH = h; bitir(e, 1); b.sira = null; if (!b.bitti) niyet(e); return o;
  };
  // Önümüzdeki n sıra
  b.sonraki = n => { const l = [...S(), ...D()].map(u => ({ u, t: u === b.sira ? b.now : u.t })), r = []; while (r.length < n && l.length) { l.sort((x, y) => (x.u === b.sira && x.t === b.now ? -1 : 0) - (y.u === b.sira && y.t === b.now ? -1 : 0) || x.t - y.t); r.push(l[0].u); l[0].t += 100 / l[0].u.hiz; } return r; };
  return b;
}

// Ödül seçenekleri
export function oduller(k, rnd = Math.random, tek) {
  const al = l => l[Math.floor(rnd() * l.length)], bil = () => { const l = k.kadro.flatMap(id => [0, 1, 2, 3].filter(i => (k.bil[id + i] || 0) < 2).map(i => ({ t: 'bileme', id, i }))); return l.length ? al(l) : { t: 'seviye' }; };
  const til = () => { const l = Object.keys(TILSIM).filter(t => !k.til.includes(t)); return l.length ? { t: 'tilsim', id: al(l) } : bil(); };
  if (tek) return tek === 'tilsim' ? til() : tek === 'bileme' ? bil() : { t: 'seviye' };
  const r = []; for (const f of [til, bil, bil]) { let x, g = 0; do x = f(); while (g++ < 20 && r.some(y => y.t === x.t && y.id === x.id && y.i === x.i)); r.push(x); } return r;
}
export function odulAl(k, o) { if (o.t === 'tilsim') k.til.push(o.id); else if (o.t === 'bileme') k.bil[o.id + o.i] = (k.bil[o.id + o.i] || 0) + 1; else k.sev++; }
export const duraklar = PERDE.flatMap((p, pi) => p.dur.map((d, i) => ({ ...d, p: pi, i })));
export const yeniKayit = () => ({ n: 0, sev: 1, kadro: ['fitil', 'suzul'], sahne: ['fitil', 'suzul'], bil: {}, til: [], tur: 0, olay: [] });
