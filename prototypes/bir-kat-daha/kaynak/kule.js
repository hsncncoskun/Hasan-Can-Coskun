// PROTOTYPE - NOT FOR PRODUCTION
// Kulenin hesabı: vinç, düşüş, oturma, ağırlık merkezi, yatma ve yıkılma. Çizim bilmez, yalnız durum tutar ve olay yazar
export const TABAN = .25, MEYDAN_H = .63, MEYDAN_W = 5.3;
const kis = (v, a, b) => Math.max(a, Math.min(b, v)), ara = (a, b, t) => a + (b - a) * kis(t, 0, 1);
export function yeniOyun(tune, rng, EV) {
  const s = { t: 0, faz: 'gel', ft: 0, can: tune.can, kat: 0, enKat: 0, puan: 0, zincir: 0, enZincir: 0, tam: 0, dusen: 0, k: [], yuk: null, S: [0, 0], V: [0, 0], merkez: [0, 0], ruzgar: [0, 0], denge: { r: 0, k: 0, x: 0, z: 0 }, enkaz: [], olay: [], tampon: 0, son: '', meydan: 0, puanlar: [] };
  const AD = Object.keys(EV), olay = (ad, o = {}) => s.olay.push({ ad, t: s.t, ...o });
  const ust = () => s.k[s.k.length - 1] || { tip: 'temel', x: 0, z: 0, y: TABAN, h: 0, w: 3.8, d: 3.8 };
  const ustY = () => { const u = ust(); return u.y + u.h; };
  const capa = () => { for (let i = s.k.length - 1; i >= 0; i--) if (s.k[i].tip === 'meydan') return i; return -1; };   // meydanın altı sağlamdır
  /** Katın o anki yana kayması: dengesizlik kuleyi son meydandan yukarı büker, yükseklik bütün kuleyi hafifçe sallar */
  s.kay = y => {
    const yt = ustY(), c = capa(), yb = c < 0 ? TABAN : s.k[c].y + s.k[c].h, f = kis((y - yb) / Math.max(7, yt - yb), 0, 1.3) ** 1.6, g = tune.salinti * ara(0, 1, (s.kat - tune.salinti_kat) / 28) * kis((y - yt + 42) / 42, 0, 1.1) ** 1.5;
    return [s.S[0] * f + g * Math.sin(s.t * .92), s.S[1] * f + g * .7 * Math.sin(s.t * .71 + 1)];
  };
  s.ust = ust; s.ustY = ustY;
  s.genis = () => ara(tune.genis, tune.genis_son, s.kat / tune.genis_kat); s.sure = () => ara(tune.sure, tune.sure_son, s.kat / tune.sure_kat);
  function dengele() {
    const c = capa(); let M = 0, X = 0, Z = 0, e = { r: 0, k: 0, x: 0, z: 0 };
    for (let i = s.k.length - 1; i > c; i--) {
      const p = s.k[i], q = i ? s.k[i - 1] : { x: 0, z: 0, w: 3.8, d: 3.8 }; M += p.m; X += p.m * p.x; Z += p.m * p.z;
      const o = (a, w, b, v, m) => { const l = Math.max(a - w / 2, b - v / 2), h = Math.min(a + w / 2, b + v / 2); return (m - (l + h) / 2) / Math.max(.02, (h - l) / 2); }, rx = o(p.x, p.w, q.x, q.w, X / M), rz = o(p.z, p.d, q.z, q.d, Z / M), r = Math.max(Math.abs(rx), Math.abs(rz));
      if (r > e.r) e = { r, k: i, x: rx, z: rz };
    }
    return e;
  }
  function yeniYuk() {
    const son = s.k.slice(-2).map(p => p.ad); let L = AD.filter(a => !son.includes(a)); if (s.kat < 3) L = L.filter(a => a !== 'ince' && a !== 'sera'); const ad = L[Math.floor(rng() * L.length)], e = EV[ad], don = s.kat < 1 ? 0 : [0, 1, 3, 0][Math.floor(rng() * 4)], t = don % 2;
    s.yuk = { ad, don, w: t ? e.d : e.w, d: t ? e.w : e.d, h: e.h, m: e.agir, tohum: rng(), ph: Math.PI / 2, eksen: s.kat >= tune.iki_yon ? s.kat % 2 : 0, x: 0, z: 0, y: 0, vy: 0, ax: 0, az: 0, ip: 0 };
    const r = s.kat < tune.ruzgar_kat ? 0 : ara(tune.ruzgar, tune.ruzgar_son, (s.kat - tune.ruzgar_kat) / 40) * (rng() * 2 - 1), a = rng() * Math.PI * 2; s.ruzgar = [r * Math.cos(a), r * Math.sin(a)]; s.faz = 'gel'; s.ft = 0; salla(0); olay('yuk', { ev: ad });
  }
  function salla(dt) {
    const y = s.yuk, A = s.genis(), T = s.sure(); y.ph += dt * Math.PI * 2 / T; const u = ust(), b = s.S, f = Math.min(1, dt * 3.2);
    const hx = u.x + b[0], hz = u.z + b[1]; if (!dt) { if (s.kat < 1) s.merkez = [hx, hz]; } else { s.merkez[0] += (hx - s.merkez[0]) * f; s.merkez[1] += (hz - s.merkez[1]) * f; }
    y.ip = s.faz === 'gel' ? (1 - kis(s.ft / tune.indir, 0, 1)) ** 3 : 0;   // vinç evi direğin karşısından, ekranın dışından getirir
    const o = A * Math.sin(y.ph) + y.ip * 5.4, q = A * .62 * Math.sin(y.ph + tune.ip_gecikme) + y.ip * 5.9, e = y.eksen; y.x = s.merkez[0] + (e ? 0 : o); y.z = s.merkez[1] + (e ? o : 0); y.ax = s.merkez[0] + (e ? 0 : q); y.az = s.merkez[1] + (e ? q : 0);
    y.y = ustY() + tune.bosluk + y.ip * .8 + .22 * Math.sin(y.ph) ** 2;
  }
  /** Ev şimdi bırakılırsa nereye iner: {x, z, t, rx, rz} */
  s.nereye = () => { const y = s.yuk, h = Math.max(0, y.y - ustY()), v = y.vy || tune.ilk_hiz, t = (-v + Math.sqrt(v * v + 2 * tune.yercekimi * h)) / tune.yercekimi, c = s.kay(ustY()), u = ust(), x = y.x + .5 * s.ruzgar[0] * t * t, z = y.z + .5 * s.ruzgar[1] * t * t; return { x, z, t, rx: x - u.x - c[0], rz: z - u.z - c[1] }; };
  s.birak = () => { s.tampon = tune.tampon; };
  const kalinti = (p, x, y, z, v, w) => s.enkaz.push({ ad: p.ad, don: p.don, h: p.h, w: p.w, d: p.d, tohum: p.tohum, cati: p.cati || 0, x, y, z, q: [0, 0, 0, 1], v, a: w, t: 0 });
  function kayip() { s.can--; s.zincir = 0; s.ft = 0; s.faz = s.can > 0 ? 'ara' : 'bitiyor'; }
  function otur() {
    const y = s.yuk, u = ust(), c = s.kay(ustY()); let rx = y.x - u.x - c[0], rz = y.z - u.z - c[1]; const ox = (u.w + y.w) / 2 - Math.abs(rx), oz = (u.d + y.d) / 2 - Math.abs(rz);
    if (ox < .12 || oz < .12) { s.faz = 'kacti'; olay('kacti', { x: y.x, y: y.y, z: y.z }); return; }
    const duz = u.tip !== 'ev', tam = Math.abs(rx) < tune.tam && Math.abs(rz) < tune.tam; if (u.tip === 'meydan') { rx = kis(rx, -.95, .95); rz = kis(rz, -.95, .95); } if (tam) rx = rz = 0;
    const p = { tip: 'ev', ad: y.ad, don: y.don, w: y.w, d: y.d, h: y.h, m: y.m, tohum: y.tohum, x: u.x + rx, z: u.z + rz, y: ustY(), t: s.t, ez: 0, ev: 0, cati: 0 }, Y = p.y; s.k.push(p); s.yuk = null; u.ust = 1;
    const hiz = 2.4; s.k.slice(-7).reverse().forEach((q, i) => { q.ev -= hiz * .62 ** i * (i ? .8 : 1); });
    s.V[0] += rx * p.m * tune.vurus; s.V[1] += rz * p.m * tune.vurus; const e = dengele();
    if (e.r > 1) {   // ağırlık merkezi dışarı taştı
      const L = s.k.splice(e.k), ya = Math.abs(e.x) > Math.abs(e.z) ? [Math.sign(e.x), 0] : [0, Math.sign(e.z)], tek = L.length === 1, y0 = L[0].y; s.dusen += L.length; s.kat -= L.length - 1; const b = s.k[s.k.length - 1]; if (b) b.ust = 0;
      L.forEach((q, i) => { const k = (q.y - y0) / 6, d = s.kay(q.y); kalinti(q, q.x + d[0], q.y, q.z + d[1], [ya[0] * (1.6 + k * 2.6), .5 + k * .6, ya[1] * (1.6 + k * 2.6)], [ya[1] * (1.1 + i * .12), (rng() - .5) * .5, -ya[0] * (1.1 + i * .12)]); });
      olay(tek ? 'kaydi' : 'yikildi', { x: p.x, y: Y, z: p.z, n: L.length, ya }); s.V[0] -= ya[0] * 1.6; s.V[1] -= ya[1] * 1.6; s.denge = dengele(); kayip(); return;
    }
    s.denge = e; s.kat++; s.enKat = Math.max(s.enKat, s.kat); let pu = tune.puan + tune.puan_kat * s.kat;
    if (tam) { s.zincir++; s.tam++; s.enZincir = Math.max(s.enZincir, s.zincir); pu = Math.round(pu * tune.puan_tam + tune.puan_zincir * (s.zincir - 1)); } else s.zincir = 0;
    s.puan += pu; olay('otur', { x: p.x + c[0], y: Y, z: p.z + c[1], w: p.w, d: p.d, tam, zincir: s.zincir, puan: pu, ev: p.ad, m: p.m, kayma: Math.hypot(rx, rz), duz });
    if (tam && s.zincir % tune.zincir_can === 0 && s.can < tune.can) { s.can++; olay('can'); }
    s.ft = 0; s.faz = s.kat % tune.meydan === 0 && s.kat / tune.meydan > s.meydan ? 'meydan' : 'ara';
  }
  function meydanKon() { const u = ust(); s.meydan++; s.k.push({ tip: 'meydan', ad: 'meydan', don: 0, w: MEYDAN_W, d: MEYDAN_W, h: MEYDAN_H, m: 1, tohum: rng(), x: u.x, z: u.z, y: ustY(), t: s.t, ez: 0, ev: -1.6, cati: 0 }); u.ust = 1; s.S = [0, 0]; s.V = [0, 0]; s.puan += tune.puan_meydan * s.meydan; s.denge = dengele(); olay('meydan', { x: u.x, y: ustY(), z: u.z, no: s.meydan, puan: tune.puan_meydan * s.meydan }); s.faz = 'ara'; s.ft = -.9; }
  s.adim = dt => {
    s.t += dt; s.ft += dt; s.tampon = Math.max(0, s.tampon - dt);
    // kulenin yayı
    const e = s.denge, c = capa(), yb = c < 0 ? TABAN : s.k[c].y, boy = kis((ustY() - yb) / 16, 0, 1), w = tune.yay; for (const i of [0, 1]) { const h = (i ? e.z : e.x) * tune.yatis * boy, a = (h - s.S[i]) * w * w - s.V[i] * 2 * tune.sonum * w; s.V[i] += a * dt; s.S[i] += s.V[i] * dt; }
    for (const p of s.k.slice(-9)) { p.ev += (-p.ez * 620 - p.ev * 17) * dt; p.ez += p.ev * dt; p.cati += ((p.ust ? 1 : 0) - p.cati) * Math.min(1, dt * 15); }
    for (const q of s.enkaz) { q.t += dt; q.v[1] -= tune.yercekimi * .62 * dt; q.x += q.v[0] * dt; q.y += q.v[1] * dt; q.z += q.v[2] * dt; const [x, y, z, n] = q.q, [a, b, g] = q.a, h = dt / 2; q.q = [x + h * (a * n + b * z - g * y), y + h * (b * n + g * x - a * z), z + h * (g * n + a * y - b * x), n - h * (a * x + b * y + g * z)]; const l = Math.hypot(...q.q); q.q = q.q.map(v => v / l); if (q.y < .5) { q.bit = 1; olay('yere', { x: q.x, y: .3, z: q.z }); } else if (q.y < ustY() - 34) q.bit = 1; }
    if (s.enkaz.some(q => q.bit)) s.enkaz = s.enkaz.filter(q => !q.bit);
    if (s.faz === 'gel' || s.faz === 'sallan') { salla(dt); if (s.faz === 'gel' && s.ft > tune.indir) s.faz = 'sallan'; if (s.tampon && s.ft > tune.indir * .8) { s.tampon = 0; const y = s.yuk; y.ip = 0; y.vy = tune.ilk_hiz; y.t0 = s.t; y.ph0 = y.ph; s.faz = 'dus'; olay('birak', { x: y.x, y: y.y, z: y.z }); } }
    else if (s.faz === 'dus') { const y = s.yuk, t = s.t - y.t0; y.vy += tune.yercekimi * dt; y.y -= y.vy * dt; y.x += s.ruzgar[0] * t * dt; y.z += s.ruzgar[1] * t * dt; if (y.y <= ustY()) { y.y = ustY(); otur(); } }
    else if (s.faz === 'kacti') { const y = s.yuk, u = ust(), c0 = s.kay(u.y), ya = [Math.sign(y.x - u.x - c0[0]), Math.sign(y.z - u.z - c0[1])], e0 = y.eksen; kalinti(y, y.x, y.y, y.z, [e0 ? 0 : ya[0] * 1.2, -y.vy * .8, e0 ? ya[1] * 1.2 : 0], [e0 ? ya[1] * .8 : 0, .3, e0 ? 0 : -ya[0] * .8]); s.yuk = null; s.dusen++; kayip(); }
    else if (s.faz === 'ara' && s.ft > tune.bekle + (s.enkaz.length ? .55 : 0)) yeniYuk();
    else if (s.faz === 'meydan' && s.ft > 1.7) meydanKon();
    else if (s.faz === 'bitiyor' && s.ft > 1.5) { s.faz = 'bitti'; olay('bitti'); }
  };
  /** Deneme ve şekil ekranı için hazır kule */
  s.kur = (n, kayma = .25) => { for (let i = 0; i < n; i++) { yeniYuk(); const y = s.yuk, u = ust(), b = s.denge; y.x = u.x + s.kay(ustY())[0] - b.x * .5 + (rng() - .5) * 2 * kayma; y.z = u.z + s.kay(ustY())[1] - b.z * .5 + (rng() - .5) * 2 * kayma; y.y = ustY(); otur(); if (s.faz === 'meydan') meydanKon(); s.k.forEach(p => { p.cati = p.ust ? 1 : 0; p.ev = 0; }); } s.olay.length = 0; s.S = [0, 0]; s.V = [0, 0]; yeniYuk(); s.olay.length = 0; };
  yeniYuk(); return s;
}
