// Gölge Kumpanyası: sahne, canlandırma, ekranlar ve akış
import { TIP, KAHRAMAN, PERDE, ACILIS, KAPANIS, TILSIM, OLAY } from './veri.js';
import { kavga, kahraman, oduller, odulAl, duraklar, yeniKayit, ALKIS_MAX, SAHNE } from './kural.js';
import { tasvir, ciz, dekor, BOY, DURUS } from './tasvir.js';

const $ = i => document.getElementById(i), { PI, sin, cos, min, max, round, random, abs } = Math;
const oku = (k, d) => { try { return { ...d, ...JSON.parse(localStorage.getItem('kumpanya-' + k)) }; } catch { return { ...d }; } }, yaz = (k, v) => { try { localStorage.setItem('kumpanya-' + k, JSON.stringify(v)); } catch {} };
const ayar = oku('ayar', { ses: true, muzik: true, hizli: false, zor: 1 });
let K = null; { const o = oku('kayit', {}); if (o.kadro?.length && o.kadro.every(i => KAHRAMAN[i])) { K = { ...yeniKayit(), ...o }; K.n = K.n >= 0 && K.n < duraklar.length ? K.n : 0; K.sahne = K.sahne.filter(i => K.kadro.includes(i)); if (!K.sahne.length) K.sahne = K.kadro.slice(0, SAHNE); } }
const kaydet = () => yaz('kayit', K), ic = n => `<svg aria-hidden="true"><use href="#i${n}"/></svg>`, az = matchMedia('(prefers-reduced-motion:reduce)').matches;
let test = 1; const hiz = () => (ayar.hizli ? 1.8 : 1) * test, bekle = ms => new Promise(r => setTimeout(r, ms / hiz()));

// ---- Ses ----
let ac, gS, gM, parca, calan; const buf = {}, SES = ['dugme', 'kesik', 'darbe', 'isik', 'soz', 'kirik', 'iyi', 'siper', 'dus', 'yara', 'alkis', 'tezahurat'], MZ = { yol: 51.2, kavga: 22.4 };
function sesAc() {
  if (ac) { if (ac.state !== 'running' && !document.hidden) ac.resume().catch(() => {}); return; }
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); gS = ac.createGain(); gM = ac.createGain(); gS.connect(ac.destination); gM.connect(ac.destination); sesAyar(); ac.resume().catch(() => {});
  const al = (n, f) => fetch('ses/' + f).then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).then(b => { buf[n] = b; });
  for (const n of SES) al(n, n + '.wav').catch(() => {}); for (const n in MZ) al('m' + n, `m-${n}.mp3`).then(() => muzik(parca)).catch(() => {});
}
function sesAyar() { if (!ac) return; gS.gain.setTargetAtTime(ayar.ses ? 0.5 : 0, ac.currentTime, 0.03); gM.gain.setTargetAtTime(ayar.muzik ? 0.2 : 0, ac.currentTime, 0.2); }
function muzik(n) { parca = n; if (!ac || !buf['m' + n] || calan?.n === n) return; if (calan) { calan.g.gain.setTargetAtTime(0, ac.currentTime, 0.3); calan.s.stop(ac.currentTime + 1.5); } const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf['m' + n]; s.loop = true; s.loopStart = 0.12; s.loopEnd = 0.12 + MZ[n]; g.gain.value = 0; g.gain.setTargetAtTime(n === 'yol' ? 1.1 : 0.85, ac.currentTime, 0.4); s.connect(g); g.connect(gM); s.start(0, 0.12); calan = { n, s, g }; }
const cal = (n, v = 0.8, h = 1) => { if (!ac || !buf[n] || !ayar.ses) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[n]; s.playbackRate.value = h * (0.96 + random() * 0.08); g.gain.value = v; s.connect(g); g.connect(gS); s.start(); };

// ---- Tiyatro ----
const cv = $('cv'), x = cv.getContext('2d'); let W = 1, H = 1, dpr = 1, arka = null, perdeN = 0, yatay = false;
const per = { a: 0, h: 0 }; // 0 kapalı, 1 açık
let oyuncular = [], parcacik = [], yazilar = [], sars = 0, zaman = 0;
const tw = new Set();
const tween = (o, h, ms, e = t => 1 - (1 - t) ** 3) => new Promise(r => { ms /= hiz(); const b = {}; for (const k in h) b[k] = o[k] ?? 0; tw.add({ o, h, b, ms, e, t: 0, r }); });
let saf = 0;
function boyut() {
  const r = $('tiyatro').getBoundingClientRect(); if (!r.width) return; saf = parseFloat(document.documentElement.style.getPropertyValue('--sst')) || 0;
  const d = min(devicePixelRatio || 1, 2.5); if (r.width === W && r.height === H && d === dpr && arka) return; W = r.width; H = r.height; dpr = d; yatay = innerWidth >= innerHeight; cv.width = round(W * dpr); cv.height = round(H * dpr); arkaCiz(); yerles();
}
function arkaCiz() {
  const [i, d] = PERDE[perdeN].isik, c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const g = c.getContext('2d'); g.scale(dpr, dpr);
  const r = g.createRadialGradient(W / 2, H * 0.55, 10, W / 2, H * 0.55, max(W, H) * 0.72); r.addColorStop(0, '#fffbea'); r.addColorStop(0.35, i); r.addColorStop(1, d); g.fillStyle = r; g.fillRect(0, 0, W, H);
  const q = document.createElement('canvas'); q.width = c.width; q.height = c.height; const z = q.getContext('2d'); z.scale(dpr, dpr); dekor(z, perdeN, W, H - 14); g.globalAlpha = 0.34; g.globalCompositeOperation = 'multiply'; g.drawImage(q, 0, 0, W, H); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  // Bez dokusu
  g.globalAlpha = 0.05; g.fillStyle = '#6b3a1a'; for (let y = 0; y < H; y += 3) g.fillRect(0, y, W, 1); for (let a = 0; a < W; a += 3) g.fillRect(a, 0, 1, H); g.globalAlpha = 1;
  arka = c;
}
function kumas() {
  const k = (sol, a) => { const g = W * (0.5 - 0.455 * a) + 6, n = 7; for (let i = 0; i < n; i++) { const w = g / n, X = sol ? i * w : W - (i + 1) * w; const l = x.createLinearGradient(X, 0, X + w, 0); l.addColorStop(0, '#6e1417'); l.addColorStop(0.45, '#b52a26'); l.addColorStop(1, '#570e13'); x.fillStyle = l; x.fillRect(X, 0, w + 0.6, H); } x.fillStyle = '#e0a13a'; x.fillRect(sol ? g - 2 : W - g - 1, 0, 3, H); };
  k(true, per.a); k(false, per.a);
  const s = max(6, round(W / 62)), w = W / s, u = 20 + saf; for (let i = 0; i < s; i++) { const X = i * w; const l = x.createLinearGradient(X, 0, X + w, 0); l.addColorStop(0, '#7a171a'); l.addColorStop(0.5, '#c23029'); l.addColorStop(1, '#66121a'); x.fillStyle = l; x.beginPath(); x.moveTo(X, 0); x.lineTo(X + w, 0); x.lineTo(X + w, u); x.quadraticCurveTo(X + w / 2, u + 24, X, u); x.fill(); x.strokeStyle = '#e8b04a'; x.lineWidth = 3; x.beginPath(); x.moveTo(X, u); x.quadraticCurveTo(X + w / 2, u + 24, X + w, u); x.stroke(); }
  const t = x.createLinearGradient(0, H - 14, 0, H); t.addColorStop(0, '#8a5230'); t.addColorStop(1, '#4a2417'); x.fillStyle = t; x.fillRect(0, H - 14, W, 14); x.fillStyle = '#e0a13a'; for (let a = 10; a < W; a += 22) { x.beginPath(); x.arc(a, H - 7, 2.2, 0, 7); x.fill(); }
}
const kuklaOl = (id, o = {}) => ({ id, x: 0, y: 0, s: 1, yon: 1, isli: 0, dx: 0, dy: 0, rot: 0, alfa: 1, vur: 0, faz: random() * 9, yan: 0, sall: 0, ...o });
const OLC = () => min(dpr * 1.05, 2.6);
function kuklaCiz(p) {
  if (p.alfa <= 0.01) return; const o = p._o ??= max(0.6, round(p.s * OLC() * 10) / 10), t = zaman * 2.1 + p.faz, n = az ? 0 : 1, D = DURUS[p.id] || {};
  const poz = { kol: (D.kol || 0) + sin(t) * 0.05 * n - p.vur * 1.25, arka: (D.arka || 0) + sin(t + 1) * 0.06 * n + p.vur * 0.3, bas: sin(t * 0.8) * 0.025 * n + p.vur * 0.08, b1: sin(t * 0.5) * 0.02 * n + p.sall * 0.4, b2: -sin(t * 0.5) * 0.02 * n - p.sall * 0.4, kuyruk: sin(t * 1.2) * 0.09 * n };
  if (p.id.startsWith('guve')) { poz.kanat1 = sin(t * 4) * 0.22 * n - p.vur * 0.4; poz.kanat2 = -sin(t * 4) * 0.16 * n; poz.kanat1S = 0.86 + cos(t * 4) * 0.14 * n; }
  if (p.id === 'makas' || p.id === 'kormakas') { const a = 0.13 + sin(t) * 0.05 * n + p.vur * 0.3; poz.ust = -a; poz.alt = a; }
  if (p.id === 'kurum' || p.id === 'damla' || p.id === 'rutubet') { poz.govde = sin(t) * 0.035 * n; poz.kol2 = sin(t) * 0.1 * n; } if (p.id === 'ufleyen') poz.kol2 = sin(t) * 0.07 * n;
  const uc = /guve|esinti|kasirga|nefes/.test(p.id) ? sin(t * 0.9) * 5 * n : 0, X = p.x + p.dx + (p.titre ? (random() - 0.5) * p.titre * 9 : 0), Y = p.y + p.dy + uc, e = p.rot + sin(t * 0.7) * 0.012 * n;
  // Çubuk: tasviri perdeye bastıran değnek
  x.save(); x.globalAlpha = 0.16 * p.alfa; x.strokeStyle = '#3a1a10'; x.lineWidth = 4; x.beginPath(); x.moveTo(X, Y - 78 * p.s); x.lineTo(X - p.yon * 26, H); x.stroke(); x.restore();
  // Perdeden uzak gölge
  x.save(); x.globalAlpha = 0.13 * p.alfa; x.fillStyle = '#3a1a10'; x.beginPath(); x.ellipse(X, p.y + 3, 38 * p.s + 6, 6, 0, 0, 7); x.fill(); x.restore();
  const s = p.s; if (p.isli < 1) ciz(x, tasvir(p.id, o, false), o, X, Y, s, p.yon, poz, e, p.alfa); if (p.isli > 0) ciz(x, tasvir(p.id, o, true), o, X, Y, s, p.yon, poz, e, p.alfa * p.isli);
  if (p.parla > 0) { x.save(); x.globalAlpha = p.parla * 0.7; x.globalCompositeOperation = 'lighter'; const r = 70 * s, g = x.createRadialGradient(X, Y - 85 * s, 0, X, Y - 85 * s, r * 1.5); g.addColorStop(0, p.parR || '#fff'); g.addColorStop(1, 'rgba(255,200,90,0)'); x.fillStyle = g; x.fillRect(X - r * 1.5, Y - 85 * s - r * 1.5, r * 3, r * 3); x.restore(); }
}
const RENK = [['#fffdf2', '#c8322b'], ['#f2ae2e', '#2f55a8'], ['#ffdf6b', '#ff8a2b'], ['#2f8a54', '#fffdf2']];
const sac = (X, Y, n, r, v = 150, b = 4, gr = 260) => { for (let i = 0; i < (az ? n / 3 : n); i++) { const a = random() * PI * 2, h = v * (0.3 + random()); parcacik.push({ x: X, y: Y, vx: cos(a) * h, vy: sin(a) * h - 40, r: r[i % r.length], b: b * (0.6 + random()), t: 0, L: 0.45 + random() * 0.4, gr }); } };
const sekil = (tip, X, Y, s, ek) => parcacik.push({ tip, x: X, y: Y, s, t: 0, L: tip === 3 ? 0.75 : 0.38, ...ek });
const yazi = (X, Y, m, r = '#fff', b = 25) => yazilar.push({ x: X + (random() - 0.5) * 16, y: Y, m, r, b, t: 0 });
function parcaCiz(dt) {
  parcacik = parcacik.filter(p => (p.t += dt) < p.L);
  for (const p of parcacik) {
    const k = p.t / p.L; x.save();
    if (p.tip == null) { p.vy += p.gr * dt; p.x += p.vx * dt; p.y += p.vy * dt; x.globalAlpha = 1 - k; x.fillStyle = p.r; x.beginPath(); x.arc(p.x, p.y, p.b * (1 - k * 0.5), 0, 7); x.fill(); }
    else { x.translate(p.x, p.y); x.globalAlpha = 1 - k * k; const s = p.s;
      if (p.tip === 0) { x.rotate(p.a ?? -0.7); x.scale(s, s); x.fillStyle = '#fffdf2'; x.strokeStyle = '#c8322b'; x.lineWidth = 2.5; const u = 70 * min(1, k * 3); x.beginPath(); x.moveTo(-u, 0); x.quadraticCurveTo(0, -20 * (1 - k), u, 0); x.quadraticCurveTo(0, -4, -u, 0); x.fill(); x.stroke(); }
      if (p.tip === 1) { x.scale(s * (0.5 + k), s * (0.5 + k)); x.beginPath(); for (let i = 0; i < 18; i++) { const r = i % 2 ? 24 : 52, a = i / 18 * PI * 2; x.lineTo(cos(a) * r, sin(a) * r); } x.closePath(); x.fillStyle = '#ffd45a'; x.fill(); x.strokeStyle = '#2f55a8'; x.lineWidth = 4; x.stroke(); }
      if (p.tip === 2) { const r = 95 * s * (0.4 + k), g = x.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, '#fffbe0'); g.addColorStop(0.4, '#ffc64a'); g.addColorStop(1, 'rgba(255,140,40,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); }
      if (p.tip === 3) { const q = min(1, k * 6), v = 1 + 0.05 * sin(k * 30); x.scale(q * v, q * v); x.fillStyle = '#fffdf2'; x.strokeStyle = '#1c0f0b'; x.lineWidth = 3; x.font = '20px Bas,Georgia,serif'; const w = x.measureText(p.m).width / 2 + 13; x.beginPath(); x.roundRect(-w, -40, w * 2, 34, 9); x.fill(); x.stroke(); x.beginPath(); x.moveTo(-7 * p.yon - 6, -7); x.lineTo(-14 * p.yon, 8); x.lineTo(-7 * p.yon + 7, -7); x.fill(); x.stroke(); x.fillRect(-7 * p.yon - 5, -10, 11, 3); x.fillStyle = '#23794a'; x.textAlign = 'center'; x.fillText(p.m, 0, -16); }
    } x.restore();
  }
  yazilar = yazilar.filter(p => (p.t += dt) < 1.05);
  x.textAlign = 'center'; x.lineJoin = 'round'; for (const p of yazilar) { const k = p.t / 1.05, q = p.t < 0.1 ? 0.6 + p.t * 6 : 1.2 - min(0.2, (p.t - 0.1) * 2); x.save(); x.font = p.b + 'px Bas,Georgia,serif'; const g = W * 0.05 + x.measureText(p.m).width / 2 + 8; x.translate(min(W - g, max(g, p.x)), max(70, p.y - 34 * (1 - (1 - k) ** 3))); x.scale(q, q); x.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1; x.font = p.b + 'px Bas,Georgia,serif'; x.lineWidth = 6; x.strokeStyle = '#1c0f0b'; x.strokeText(p.m, 0, 0); x.fillStyle = p.r; x.fillText(p.m, 0, 0); x.restore(); }
}
let son = 0;
function kare(t) { requestAnimationFrame(kare); if (document.hidden) { son = t; return; } const dt = min(0.05, (t - son) / 1000 || 0.016); son = t; ilerle(dt); }
function ilerle(dt) {
  zaman += dt; per.a += (per.h - per.a) * min(1, dt * (ayar.hizli ? 9 : 5.5));
  for (const q of [...tw]) { q.t = min(1, q.t + dt * 1000 / q.ms); const e = q.e(q.t); for (const k in q.h) q.o[k] = q.b[k] + (q.h[k] - q.b[k]) * e; if (q.t >= 1) { tw.delete(q); q.r(); } }
  if (!arka) return; x.setTransform(dpr, 0, 0, dpr, 0, 0); sars = max(0, sars - dt * 3); const a = az ? 0 : sars * sars * 7; x.save(); x.translate((random() - 0.5) * a, (random() - 0.5) * a); x.drawImage(arka, 0, 0, W, H);
  // Kandil titremesi
  if (!az) { x.globalAlpha = 0.07 + 0.03 * sin(zaman * 7) + 0.03 * sin(zaman * 11.3); x.fillStyle = '#7a2f10'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
  for (const p of [...oyuncular].sort((q, r) => q.y - r.y)) kuklaCiz(p);
  parcaCiz(dt); x.restore();
  const v = x.createRadialGradient(W / 2, H * 0.55, min(W, H) * 0.4, W / 2, H * 0.55, max(W, H) * 0.75); v.addColorStop(0, 'rgba(60,15,8,0)'); v.addColorStop(1, 'rgba(60,15,8,.42)'); x.fillStyle = v; x.fillRect(0, 0, W, H); kumas();
}
async function perdeDegis(f) { $('pan').inert = true; per.h = 0; await bekle(480); f(); per.h = 1; await bekle(300); }

const nok = m => /[!?.]$/.test(m) ? m : m + '.';
// Yüz resmi
const yuzler = new Map();
function portre(id, isli) {
  const k = id + (isli ? '*' : ''); if (yuzler.has(k)) return yuzler.get(k); const c = document.createElement('canvas'); c.width = c.height = 124; const q = c.getContext('2d'), h = KAHRAMAN[id];
  const O = { fitil: [4, -166, 0.98], suzul: [0, -170, 0.98], gumbur: [4, -156, 1.1], nakis: [4, -176, 0.94], sumak: [-4, -152, 1.1], pul: [0, -162, 0.95], tekgoz: [0, -172, 1.05], nefes: [-6, -128, 1.1], guve: [-20, -92, 0.72], guveana: [-20, -122, 0.62], fare: [4, -44, 0.86], igne: [0, -110, 0.98], makas: [10, -76, 0.6], kormakas: [14, -92, 0.56], damla: [10, -84, 0.9], rutubet: [10, -98, 0.72], esinti: [4, -76, 0.86], kasirga: [4, -86, 0.72], kurum: [0, -58, 0.95], ufleyen: [10, -140, 0.72] }[id];
  ciz(q, tasvir(id, 1.2, isli), 1.2, 62 - O[0] * O[2], 62 - O[1] * O[2], O[2], 1, h ? { ...DURUS[id], kol: 0.2 } : {}); const u = c.toDataURL(); yuzler.set(k, u); return u;
}

// ---- Yerleşim ----
let B = null, hedef = null, mesgul = false, cosAcik = false, kuk = new Map();
function yerles() {
  const G = H - 26, n = B ? 1 : 0;
  if (!B) { for (const p of oyuncular) if (p.yer) p.yer(p); return; }
  const tab = yatay ? min(1.15, (G - 72) / 235) : min(0.62, (G - 118) / 520, W / 640), dis = yatay ? [[0.385, 0], [0.245, 0], [0.105, 0]] : [[0.335, 0], [0.135, 0.5], [0.33, 1]], aralik = yatay ? 0 : (G - 60 - 235 * tab) - 40;
  const boss = B.dus.some(d => d.bas);
  const koy = (u, i, sag) => { const p = kuk.get(u.u); if (!p) return; const b = BOY[u.id] || 1; let [fx, fy] = dis[i]; if (sag && boss) { [fx, fy] = u.bas ? (yatay ? [0.28, 0] : [0.24, 0.32]) : (yatay ? [i % 2 ? 0.1 : 0.43, 0] : [i % 2 ? 0.4 : 0.14, i % 2 ? 0 : 1]); }
    p.x = W * (sag ? 1 - fx : fx); p.y = G - 32 - fy * aralik; p.s = tab * b * (u.bas ? (yatay ? 0.98 : 1.22) : 1); p._o = 0; p._o = max(0.6, round(p.s * OLC() * 10) / 10); };
  B.sahne.forEach((u, i) => koy(u, i, false)); B.dus.forEach(d => koy(d, d.yer ?? 0, true)); plakalar();
}
const tepe = p => ({ guve: 135, fare: 100, igne: 180, makas: 135, damla: 152, esinti: 128, kurum: 122, guveana: 185, kormakas: 145, rutubet: 170, kasirga: 155, ufleyen: 232, nefes: 172, tekgoz: 215 }[p.id] || 226) * p.s;
const NIY = { vur: 'i1', hepsi: 'ihep', sevk: 'iguc', siper: 'ikal', cagir: 'icag' }, DUR = { yanik: 'Yanık', zehir: 'Zehir', urkek: 'Ürkek', isaret: 'İşaretli', kiskirt: 'Hedefte', sevk: 'Güçlü' };
const lar = new Map();
function plakalar() {
  const kat = $('kat'); if (!B) { kat.innerHTML = ''; lar.clear(); return; }
  const canli = [...B.canliS(), ...B.canliD()], ids = new Set(canli.map(u => u.u));
  for (const [k, e] of lar) if (!ids.has(k)) { e.pl.remove(); e.vd?.remove(); e.ny?.remove(); lar.delete(k); }
  for (const u of canli) {
    const p = kuk.get(u.u); if (!p) continue; let e = lar.get(u.u);
    if (!e) { e = { pl: document.createElement('div') }; e.pl.className = 'pl ' + (u.taraf ? 'd' : 'k'); kat.append(e.pl); if (u.taraf) { e.vd = document.createElement('button'); e.vd.className = 'vd'; e.vd.setAttribute('aria-label', 'Hedef: ' + u.ad); e.vd.onclick = () => { hedef = u.u; cal('dugme', 0.4); plakalar(); if (!mesgul) panel(); }; e.ny = document.createElement('div'); e.ny.className = 'ny'; kat.append(e.vd, e.ny); } lar.set(u.u, e); }
    const hdf = B.dus.filter(d => d.hp > 0 && !d.kirik && d.hedef === u.u && d.niyet?.t === 'vur').length;
    e.pl.style.left = min(W - 48, max(48, p.x)) + 'px'; e.pl.style.top = p.y + 5 + 'px'; e.pl.classList.toggle('az', u.hp < u.mx * 0.3);
    const du = Object.keys(u.d).filter(k => u.d[k] > 0).map(k => `<span>${DUR[k]}</span>`); if (u.savun) du.push('<span>Savunma</span>');
    const ht = `<span class="cb"><i style="transform:scaleX(${u.hp / u.mx})"></i>${u.siper ? `<span class="sp" style="width:${min(84, u.siper / u.mx * 84)}px"></span>` : ''}</span><span class="st"><b>${u.hp}</b>${u.taraf ? (u.zayif.map(i => u.gor.includes(i) ? `<span class="zy" style="background:${['#c8322b', '#2f55a8', '#c77a08', '#23794a'][i]}">${ic(i)}</span>` : '<span class="zy bos">?</span>').join('')) : hdf ? `<span class="zy" style="background:#7a150f">${ic(1)}</span>${hdf > 1 ? `<b>${hdf}</b>` : ''}` : ''}</span>${u.taraf ? `<span class="dn">${Array.from({ length: u.dmx }, (_, i) => `<u class="${i < u.den ? '' : 'y'}"></u>`).join('')}</span>` : ''}${du.length ? `<span class="du">${du.slice(0, 2).join('')}</span>` : ''}`;
    if (e.h !== ht) { e.pl.innerHTML = e.h = ht; }
    if (u.taraf) { const t = tepe(p); e.vd.style.cssText = `left:${p.x}px;top:${p.y + 2}px;height:${max(60, t)}px;width:${max(74, min(170, 150 * p.s))}px`; e.vd.classList.toggle('sec', hedef === u.u); e.ny.style.left = min(W - 50, max(50, p.x)) + 'px'; e.ny.style.top = max(56, p.y - t - 3) + 'px'; e.ny.className = 'ny' + (u.kirik ? ' kir' : ''); const n = u.niyet; e.ny.innerHTML = u.kirik ? 'Sersem' : `${ic(NIY[n.t].slice(1))}${n.k ? round(u.pow * n.k * (u.d.sevk ? 1.3 : 1) * (u.d.urkek ? 0.7 : 1)) + (n.n ? '×' + n.n : '') : ''}`; }
  }
}
const birim = u => B.kisi(u);
function kuklaKur(u, i) { const p = kuklaOl(u.id, { yon: u.taraf ? -1 : 1, isli: u.isli ? 1 : 0 }); kuk.set(u.u, p); if (u.taraf) u.yer = i; oyuncular.push(p); return p; }

// ---- Kavga ----
const pan = h => { $('pan').inert = false; $('pan')._h = ''; $('pan').innerHTML = h; $('pan').scrollTop = 0; requestAnimationFrame(boyut); };
const ip = m => { $('ip').hidden = !m; $('ip').textContent = m || ''; };
const IP0 = ['Bir düşmana dokunup hedef seç, sonra dört vuruştan birine bas.', 'Her vuruşta farklı tip kullan. Seyirci tekrarı sevmez, çeşitliliği alkışlar.', 'Soru işaretleri zayıf noktalar. Doğru tiple vurursan açılır ve dengesi bozulur.', 'Dengesi biten düşman sersemler: sırasını kaçırır, daha çok hasar alır.'];
let ipN = 0;
function kavgaBasla(d, ek) {
  muzik('kavga'); ip(); perdeDegis(() => {
    $('logo').hidden = true; oyuncular = []; kuk.clear(); lar.clear(); $('kat').innerHTML = ''; perdeN = d.p; arka = null; tw.clear();
    B = kavga({ kadro: K.kadro.map(id => kahraman(id, K.sev, K.bil, K.til)), sahne: K.sahne, dus: d.d, n: K.n, tur: K.tur, zor: ayar.zor, til: K.til }); B.d = d; B.ek = ek;
    B.sahne.forEach(kuklaKur); B.dus.forEach((u, i) => kuklaKur(u, i)); hedef = B.canliD()[0].u; cosAcik = false; ipN = K.n === 0 && !K.tur ? 0 : 9; mesgul = true; panel(); boyut(); yerles();
    for (const p of oyuncular) { p.dx = -p.yon * W * 0.5; tween(p, { dx: 0 }, 700); }
  }).then(async () => { const b = B; await bekle(500); if (B === b) dongu(b); });
}
async function dongu(b) {
  while (B === b && !b.bitti) {
    mesgul = true; const o = b.ilerle(); await oynat(o, b); if (B !== b || b.bitti) break; if (!b.sira) continue;
    panel(); if (b.sira.taraf === 0) { const p = kuk.get(b.sira.u); tween(p, { dx: yatay ? 18 : 12 }, 160); mesgul = false; if (ipN < IP0.length) ip(IP0[ipN++]); panel(); return; }
    await bekle(260); if (B !== b) return; await oynat(b.dusmanOyna(), b);
  }
  if (B === b && b.bitti) bittiMi(b);
}
async function hamle(f) { if (mesgul || !B?.sira) return; const b = B, a = b.sira, o = f(b); if (!o) return; mesgul = true; ip(); cosAcik = false; panel(); await oynat(o, b); const p = kuk.get(a.u); if (p) tween(p, { dx: 0 }, 160); if (B !== b) return; if (b.sira) { mesgul = false; const q = kuk.get(b.sira.u); tween(q, { dx: 12 }, 160); panel(); return; } dongu(b); }
const SOZ = { fitil: 'Haydi perde!', suzul: 'Reverans!', gumbur: 'Buraya bak!', nakis: 'Bir varmış...', sumak: 'Uyu uyu...', pul: 'Tısss!', tekgoz: 'HÖÖÖT!', nefes: 'Hııııh...' };
async function oynat(o, b) {
  let aktif = null;
  for (let i = 0; i < o.length; i++) {
    if (B !== b) return; const e = o[i], p = kuk.get(e.t), u = e.t != null && !Array.isArray(e.t) ? birim(e.t) : null;
    if (e.k === 'hamle') {
      const a = kuk.get(e.a), bu = birim(e.a); aktif = { a, tip: e.tip, bu }; $('ad').hidden = false; $('ad').textContent = (e.coş ? 'Coşkuyla: ' : '') + e.ad;
      if (e.coş) { cal('alkis', 0.9); a.parla = 1; a.parR = '#ffd45a'; tween(a, { parla: 0 }, 700); }
      const h = e.t.map(q => kuk.get(q)).filter(Boolean), hx = h.length ? h.reduce((s, q) => s + q.x, 0) / h.length : a.x, hy = h.length ? h.reduce((s, q) => s + q.y, 0) / h.length : a.y;
      const yak = e.tip === 2 || e.tip === 3 || e.tur === 'hepsi' || !h.length ? 0.1 : 0.62; tween(a, { vur: -0.35 }, 130);
      if (h.length) await tween(a, { dx: (hx - a.x) * yak - (yak > 0.5 ? a.yon * 26 * a.s : 0), dy: yak > 0.5 ? (hy - a.y) * 0.8 : 0, sall: yak > 0.5 ? 0.5 : 0 }, 230); else await bekle(140);
      if (e.tip === 3 && SOZ[bu.id]) sekil(3, a.x + a.dx + a.yon * 34, a.y + a.dy - tepe(a) * 0.86, 1, { m: SOZ[bu.id], yon: a.yon });
      tween(a, { vur: 1, sall: 0 }, 90); if (e.tip != null) cal(TIP[e.tip].id, 0.8, e.coş ? 0.85 : 1); else if (h.length) cal('yara', 0.6); await bekle(80);
    } else if (e.k === 'vur') {
      if (!p) continue; const X = p.x + p.dx, Y = p.y + p.dy - tepe(p) * 0.5, s = max(0.6, p.s * 1.1), tip = e.tip ?? (e.dot ? null : 1);
      if (e.tip != null) { sekil(e.tip === 3 ? 1 : e.tip, X, Y, s * (e.z ? 1.25 : 0.95), { a: random() < 0.5 ? -0.7 : 0.6 }); sac(X, Y, e.z ? 20 : 9, RENK[e.tip]); } else if (!e.dot) { sekil(0, X, Y, s * 0.9, { a: 0.6 }); sac(X, Y, 8, ['#4a3436', '#c8322b']); } else sac(X, Y, 8, e.dot === 'yanik' ? ['#ff8a2b', '#ffd45a'] : ['#6fb04a', '#3f7a3a'], 70, 4, -60);
      if (u.taraf && tip != null) sac(X, Y, 6, ['#2b1a1c', '#4a3436'], 110, 5);
      const m = e.m - e.y; yazi(X, Y - 18, e.y && !m ? 'Siper' : String(m), e.dot ? '#b6e07a' : u.taraf === 0 ? '#ff8f7a' : e.z ? '#ffd45a' : e.r ? '#c9b8a8' : '#fffdf2', e.z || e.coş ? 34 : 26); if (e.z) yazi(X, Y - 50, 'Zayıf nokta!', '#ffd45a', 18); else if (e.r) yazi(X, Y - 46, 'Dirençli', '#d8c8b8', 16);
      p.titre = e.z ? 1 : 0.6; tween(p, { titre: 0 }, 320); p.rot = -p.yon * 0.16; tween(p, { rot: 0 }, 320); sars = max(sars, e.z || e.coş ? 0.75 : 0.4); if (u.taraf === 0) try { navigator.vibrate?.(25); } catch {}
      plakalar(); const n = o[i + 1]; await bekle(n?.k === 'vur' && n.t !== e.t ? 70 : n?.k === 'vur' ? 230 : 190);
    } else if (e.k === 'denge') plakalar();
    else if (e.k === 'kirik') { cal('kirik', 0.9); sars = 1; yazi(p.x + p.dx, p.y - tepe(p) - 6, 'Sersemledi!', '#fffdf2', 25); sac(p.x, p.y - tepe(p) * 0.6, 26, ['#ffd45a', '#fffdf2'], 230); tween(p, { rot: p.yon * 0.2 }, 200); plakalar(); await bekle(460); }
    else if (e.k === 'topla') { yazi(p.x, p.y - tepe(p) * 0.7, 'Toparlandı', '#fffdf2', 19); tween(p, { rot: 0 }, 250); plakalar(); await bekle(380); }
    else if (e.k === 'durum') { yazi(p.x + p.dx, p.y - tepe(p) * 0.75, DUR[e.ad], e.ad === 'sevk' || e.ad === 'kiskirt' ? '#ffd45a' : '#d9b8ff', 19); if (e.ad === 'sevk') { p.parla = 1; p.parR = '#ff9a5a'; tween(p, { parla: 0 }, 500); } plakalar(); await bekle(170); }
    else if (e.k === 'iyi') { cal('iyi', 0.45); p.parla = 0.8; p.parR = '#aef0a0'; tween(p, { parla: 0 }, 500); yazi(p.x + p.dx, p.y - tepe(p) * 0.6, '+' + e.m, '#b8f0a0', 24); plakalar(); await bekle(130); }
    else if (e.k === 'siper') { cal('siper', 0.5); p.parla = 0.8; p.parR = '#9ac8ff'; tween(p, { parla: 0 }, 500); yazi(p.x + p.dx, p.y - tepe(p) * 0.6, 'Siper', '#b8dcff', 21); plakalar(); await bekle(170); }
    else if (e.k === 'savun') { cal('siper', 0.5); yazi(p?.x ?? kuk.get(e.a).x, kuk.get(e.a).y - tepe(kuk.get(e.a)) * 0.7, 'Savunma', '#b8dcff', 21); plakalar(); await bekle(240); }
    else if (e.k === 'yama') { cal('iyi', 0.8); yazi(p.x, p.y - tepe(p) * 0.7, 'Yama tuttu!', '#ffd45a', 24); plakalar(); await bekle(400); }
    else if (e.k === 'alkis') { if (e.d > 0) cal('alkis', 0.3 + 0.12 * e.d); panel(); }
    else if (e.k === 'dus') { cal('dus', 0.7); if (u.isli) { sac(p.x, p.y - tepe(p) * 0.5, 40, ['#2b1a1c', '#4a3436', '#6b4a48'], 190, 6, 120); tween(p, { isli: 0 }, 700); await bekle(650); yazi(p.x, p.y - tepe(p) - 4, 'İsinden arındı', '#fffdf2', 20); if (b.d.al !== u.id) tween(p, { dx: W * 0.6 }, 700); } else { if (u.taraf) sac(p.x, p.y - tepe(p) * 0.4, 26, ['#2b1a1c', '#4a3436'], 150, 6, 60); tween(p, { rot: -p.yon * 1.45, dy: 8, alfa: 0 }, 560, t => t * t); await bekle(380); } if (hedef === e.t) hedef = b.canliD()[0]?.u ?? null; plakalar(); }
    else if (e.k === 'gir') { const es = kuk.get(e.yer); if (e.degis) tween(es, { dx: -W * 0.5 }, 260).then(() => { oyuncular = oyuncular.filter(q => q !== es); }); const y = kuk.get(e.t) || kuklaKur(u); if (!oyuncular.includes(y)) oyuncular.push(y); Object.assign(y, { alfa: 1, rot: 0, dy: 0, dx: -W * 0.5 }); yerles(); cal('soz', 0.4); await tween(y, { dx: 0 }, 330); yazi(y.x, y.y - tepe(y) - 2, u.ad + ' sahnede', '#fffdf2', 20); plakalar(); }
    else if (e.k === 'cagir') { const dolu = b.canliD().filter(d => d !== u).map(d => d.yer); u.yer = [0, 1, 2, 3].find(q => !dolu.includes(q) && q !== 0) ?? 1; const y = kuklaKur(u, u.yer); y.dx = W * 0.5; yerles(); await tween(y, { dx: 0 }, 380); }
    if (aktif && (i === o.length - 1 || !['vur', 'denge', 'kirik', 'durum'].includes(o[i + 1].k)) && !aktif.d) { aktif.d = 1; const a = aktif.a; tween(a, { vur: 0, dx: 0, dy: 0 }, 260); }
  }
  if (aktif) await bekle(240); $('ad').hidden = true; if (B === b) plakalar();
}
function panel() {
  if (!B) return; $('pan').inert = false; $('kat').classList.toggle('mes', mesgul); const b = B, a = b.sira && b.sira.taraf === 0 ? b.sira : null, h = hedef != null ? birim(hedef) : null, g = a || b.sonA || b.canliS()[0] || b.sahne[0]; if (a) b.sonA = a; const kap = mesgul || !a;
  const sr = b.sonraki(yatay ? 9 : 8).map(u => `<img class="${u.taraf ? 'd' : ''}" alt="${u.ad}" src="${portre(u.id, u.isli)}">`).join('');
  const v = g.vur.map((v, i) => { const kn = h && h.gor.includes(i), z = kn && h.zayif.includes(i), r = kn && h.direnc.includes(i), n = h && a ? b.tahmin(g, h, i, cosAcik) : 0, bil = !kn && h && a ? round(n / (h.zayif.includes(i) ? 1.6 : h.direnc.includes(i) ? 0.5 : 1)) : n; return `<button class="v c${i} k" data-i="${i}" ${kap || g.cd[i] ? 'disabled' : ''}>${ic(i)}<span class="r">${v.ad}</span><small>${v.not}</small><em class="${z ? 'z' : ''}">${g.cd[i] ? g.cd[i] + ' tur' : z ? 'Zayıf ' + n : r ? 'Dirençli ' + n : bil || TIP[i].ad}</em></button>`; }).join('');
  const yed = b.kulis().length;
  const ht = `<div class="kv"><div id="sira"><div class="yz">${sr}</div></div><div id="alk"><div class="cc" role="img" aria-label="Alkış ${b.alkis}">${Array.from({ length: ALKIS_MAX }, (_, i) => ic('el').replace('<svg', `<svg class="${i < b.alkis ? 'd' : ''}"`)).join('')}<span>${b.son != null ? 'Son vuruş: ' + TIP[b.son].ad : 'Alkış'}</span></div><button class="b" id="cos" aria-pressed="${cosAcik}" ${kap || b.alkis < b.coskuBedel ? 'disabled' : ''}>Coşku (${b.coskuBedel})</button></div><div class="vur">${v}</div><div class="alt"><button class="b" id="sav" ${kap ? 'disabled' : ''}>${ic('kal')}Savun</button><button class="b" id="kul" ${kap || !yed || b.degisti ? 'disabled' : ''}>Kulis (${yed})</button></div></div>`;
  if ($('pan')._h === ht && $('pan').firstChild) return; const ilk = !$('pan').querySelector('.kv'); $('pan').innerHTML = $('pan')._h = ht; if (ilk) requestAnimationFrame(boyut);
  for (const q of $('pan').querySelectorAll('.v')) q.onclick = () => hamle(b => b.oyna(+q.dataset.i, hedef, cosAcik));
  $('cos').onclick = () => { cosAcik = !cosAcik; cal('dugme'); panel(); }; $('sav').onclick = () => hamle(b => b.savun());
  $('kul').onclick = () => { cal('dugme'); pen(`<h2>Kulisten kim çıksın?</h2><p class="so">${a.ad} yerine geçer ve hemen oynar.</p>${b.kulis().map(u => `<button class="od" data-u="${u.u}"><img alt="" src="${portre(u.id)}"><b class="r">${u.ad}</b><span>Can ${u.hp} / ${u.mx}</span></button>`).join('')}<button class="b" id="pT">Vazgeç</button>`, { pT: () => pen() }); for (const q of $('pk').querySelectorAll('.od')) q.onclick = () => { pen(); hamle(b => b.degis(+q.dataset.u)); }; };
}
async function bittiMi(b) {
  mesgul = true; await bekle(500); if (B !== b) return;
  if (b.bitti === 'kayip') { cal('dus', 0.8, 0.7); per.h = 0; await bekle(500); B = null; plakalar(); oyuncular = [];
    pan(`<div class="iz"><h2 style="font-size:30px">Perde kapandı</h2><p>${['Zayıf noktaları açtıkça kavga kolaylaşır. Soru işaretlerini farklı tiplerle dene.', 'Can çubuğunun yanında kırmızı işaret olan dosta saldırı geliyor demektir. Savun ya da kulise al.', 'Coşkuyu sersemlemiş düşmana sakla, hasarı katlanır.'][random() * 3 | 0]}</p><button class="b ana" id="a1">Yeniden dene</button><div class="iki"><button class="b" id="a2">Kumpanya</button><button class="b" id="a3">Yola dön</button></div></div>`);
    $('a1').onclick = () => kavgaBasla(b.d, b.ek); $('a2').onclick = () => kumpanya(); $('a3').onclick = yolEkrani; return; }
  cal('tezahurat', 0.8); for (const u of b.canliS()) { const p = kuk.get(u.u); p.dx = 0; tween(p, { dy: -20 }, 180).then(() => tween(p, { dy: 0 }, 220)); } await bekle(900);
  const d = b.d; let yeni = null; if (d.al && !K.kadro.includes(d.al) && d.al !== 'nefes') { K.kadro.push(d.al); if (K.sahne.length < SAHNE) K.sahne.push(d.al); yeni = d.al; }
  B = null; plakalar(); K.sev++; K.odul = b.ek ? 2 : 1; const ilkNefes = durakGec(d); if (yeni) await katildi(yeni); odulEkrani(() => durakBitti(d, ilkNefes));
}
const yanyana = (l, s = 1) => { yazilar = []; parcacik = []; oyuncular = l.map(([id, fx, yon = 1, ek = {}]) => kuklaOl(id, { yon, ...ek, yer: p => { p.s = min(1.5, (H - 78) / 235) * s * (BOY[id] || 1); if (!yatay) p.s = min(p.s, W / 330 * (BOY[id] || 1) * s); p._o = max(0.6, round(p.s * OLC() * 10) / 10); p.x = W * fx; p.y = H - 24; } })); yerles(); };
async function katildi(id) {
  await perdeDegis(() => { yanyana([['fitil', 0.27], [id, 0.68, -1]]); }); const h = KAHRAMAN[id]; cal('alkis');
  return new Promise(r => { pan(`<div class="iz ik"><div class="iz"><p class="so">${h.is} kumpanyana katıldı</p><h2 style="font-size:36px">${h.ad}</h2><p>“${h.soz}”</p></div><div class="vl">${h.vur.map((v, i) => `<div class="c${i}">${ic(i)}<span><b>${nok(v.ad)}</b> ${v.not}</span></div>`).join('')}</div><button class="b ana tam" id="a1">Hoş geldin ${h.ad}</button></div>`); $('a1').onclick = () => { cal('dugme'); r(); }; });
}
const odulKart = o => o.t === 'tilsim' ? [`<i>${ic('boy')}</i>`, TILSIM[o.id].ad, TILSIM[o.id].not] : o.t === 'bileme' ? [`<img alt="" src="${portre(o.id)}">`, KAHRAMAN[o.id].vur[o.i].ad, `${KAHRAMAN[o.id].ad}: bu ${TIP[o.i].ad.toLocaleLowerCase('tr')} vuruşu %25 güçlenir`] : [`<i>${ic('guc')}</i>`, 'Prova', 'Kumpanya bir seviye atlar'];
const durakGec = d => { let y = false; if (++K.n >= duraklar.length) { K.n = 0; K.tur++; if (!K.kadro.includes('nefes')) { K.kadro.push('nefes'); y = true; } } kaydet(); return y; };
function odulEkrani(bit) {
  const n = K.odul; per.h = 1; const l = oduller(K); pan(`<div class="iz"><h2 style="font-size:26px">Bahşişini seç${n > 1 ? ' (2 hakkın var)' : ''}</h2><div class="iz uc">${l.map((o, i) => { const [r, a, m] = odulKart(o); return `<button class="od" data-i="${i}">${r}<b class="r">${a}</b><span>${m}</span></button>`; }).join('')}</div><p class="so">Kumpanya seviyesi ${K.sev} oldu. Herkes iyileşti.</p></div>`);
  for (const q of $('pan').querySelectorAll('.od')) q.onclick = () => { cal('iyi', 0.6); odulAl(K, l[+q.dataset.i]); K.odul--; kaydet(); K.odul > 0 ? odulEkrani(bit) : bit(); };
}
async function durakBitti(d, ilkNefes) {
  if (d.t !== 'bas') return yolEkrani(); if (d.p < 4) { await hikaye([PERDE[d.p].son], [['fitil', 0.3], [K.sahne.find(i => i !== 'fitil') || 'suzul', 0.68, -1]], 'Yola devam'); return yolEkrani(true); }
  await hikaye(KAPANIS, [['fitil', 0.27], ['nefes', 0.7, -1]], 'Perde'); if (ilkNefes) await katildi('nefes'); cal('tezahurat');
  await hikaye([`Oyun bitti, kandil yanıyor. ${K.tur}. sezonu kapattın. Kumpanyan, tılsımların ve seviyen seninle kalır; yeni sezonda düşmanlar daha güçlü döner.`], K.kadro.slice(0, 3).map((id, i) => [id, 0.18 + i * 0.28]), 'Yeni sezon', 'Son'); yolEkrani(true);
}

// ---- Ekranlar ----
async function hikaye(l, kim, dugme, bas) {
  muzik('yol'); await perdeDegis(() => { ip(); $('logo').hidden = true; yanyana(kim, kim.length > 2 ? 0.72 : 1); });
  for (let i = 0; i < l.length; i++) await new Promise(r => { const s = i === l.length - 1; pan(`<div class="iz ik hk"><div>${bas ? `<h2 style="font-size:34px">${bas}</h2>` : ''}<p style="font-size:20px">${l[i]}</p></div><button class="b ana" id="a1">${s ? dugme : 'Devam'}</button></div>`); $('a1').onclick = () => { cal('dugme'); r(); }; });
}
function anaEkran() {
  muzik('yol'); B = null; plakalar(); $('ad').hidden = true; ip(); const v = K && (K.n > 0 || K.tur > 0); perdeN = 0; arka = null; $('logo').hidden = false; per.h = 1; yanyana(innerWidth >= innerHeight ? [['fitil', 0.14], ['gumbur', 0.86, -1]] : [['fitil', 0.2], ['pul', 0.5], ['gumbur', 0.8, -1]], 0.8);
  pan(`<div class="iz"><button class="b ana" id="a1">${v ? 'Devam et' : 'Perdeyi aç'}</button><div class="iki"><button class="b" id="a2">Kurallar</button><button class="b" id="a3">${v ? 'Yeni oyun' : 'Ayarlar'}</button></div></div>`);
  $('a1').onclick = () => { cal('dugme'); v ? yolEkrani(true) : basla(); }; $('a2').onclick = () => { cal('dugme'); kurallar(); }; $('a3').onclick = () => { cal('dugme'); v ? pen(`<h2>Baştan mı başlayalım?</h2><p>Kumpanyan, seviyen ve tılsımların silinir. Bu geri alınamaz.</p><div class="iki"><button class="b" id="pT">Vazgeç</button><button class="b" id="pS" style="background:var(--kesik)">Sil ve başla</button></div>`, { pT: () => pen(), pS: () => { pen(); basla(); } }) : ayarlar(); };
}
async function basla() { K = yeniKayit(); kaydet(); await hikaye(ACILIS, [['fitil', 0.3], ['suzul', 0.68, -1]], 'Yola çık'); yolEkrani(true); }
async function yolEkrani(yeni) {
  muzik('yol'); B = null; plakalar(); ip(); $('ad').hidden = true; if (K.odul > 0) { $('logo').hidden = true; return odulEkrani(() => yolEkrani(true)); } const d = duraklar[K.n], p = PERDE[d.p];
  const cz = () => { $('logo').hidden = true; if (perdeN !== d.p || !arka) { perdeN = d.p; arka = null; } yanyana(K.sahne.map((id, i) => [id, [0.18, 0.46, 0.74][i] + (K.sahne.length === 2 ? 0.14 : 0)]), K.sahne.length > 2 ? 0.72 : 0.92); boyut(); if (!arka) arkaCiz(); };
  if (yeni) await perdeDegis(cz); else { per.h = 1; cz(); }
  const tablo = l => l.map(a => { const s = a[0] === '*'; return `<img alt="" src="${portre(s ? a.slice(1) : a, s)}">`; }).join('');
  const yol = d.t === 'yol';
  pan(`<div class="iz ik kis"><div class="iz"><div><p class="so">${d.p + 1}. perde${K.tur ? `, ${K.tur + 1}. sezon` : ''}</p><h2 style="font-size:32px">${p.ad}</h2></div><div class="dz" role="img" aria-label="Durak ${d.i + 1} / ${p.dur.length}">${p.dur.map((_, i) => `<i class="${i < d.i ? 'd' : i === d.i ? 's' : ''}"></i>`).join('')}</div>
  ${d.i === 0 ? `<p>${p.giris}</p>` : yol ? '<p>Yol ikiye ayrılıyor. Kavga daha çok bahşiş getirir, konak daha sakindir.</p>' : ''}${yol ? '' : `<div class="kr">${tablo(d.d)}<span class="so">${d.t === 'bas' ? 'Perdenin sahibi' : d.al ? 'İsli bir tasvir var, kurtar onu' : 'Karşındakiler'}</span></div>`}
  </div><div class="iz">${yol ? '<div class="iki"><button class="b ana" id="a1">Çetin kavga</button><button class="b ana" id="a4">Konağa uğra</button></div>' : `<button class="b ana" id="a1">${d.t === 'bas' ? 'Son sahne' : 'Sahneye çık'}</button>`}<div class="iki"><button class="b" id="a2">Kumpanya (${K.kadro.length})</button><button class="b" id="a3">Ana ekran</button></div></div></div>`);
  $('a1').onclick = () => { cal('dugme'); kavgaBasla(d, yol); }; $('a2').onclick = () => { cal('dugme'); kumpanya(); }; $('a3').onclick = () => { cal('dugme'); anaEkran(); }; if (yol) $('a4').onclick = () => { cal('dugme'); konak(d); };
}
function konak(d) {
  let l = OLAY.map((_, i) => i).filter(i => !K.olay.includes(i)); if (!l.length) { K.olay = []; l = OLAY.map((_, i) => i); } const n = l[random() * l.length | 0], o = OLAY[n];
  pan(`<div class="iz"><h2 style="font-size:30px">${o.ad}</h2><p style="font-size:19px">${o.m}</p>${o.s.map((s, i) => `<button class="b" data-i="${i}">${s[0]}</button>`).join('')}</div>`);
  for (const q of $('pan').querySelectorAll('.b')) q.onclick = () => { const s = o.s[+q.dataset.i], r = oduller(K, random, s[1]), [i, a, m] = odulKart(r); odulAl(K, r); K.sev++; K.olay.push(n); durakGec(d); cal('iyi', 0.7); pan(`<div class="iz"><p style="font-size:19px">${s[2]}</p><div class="od">${i}<b class="r">${a}</b><span>${m}</span></div><button class="b ana" id="a1">Yola devam</button></div>`); $('a1').onclick = () => { cal('dugme'); durakBitti(d); }; };
}
function pen(h, bag) { const p = $('pen'); p.hidden = !h; if (!h) return; $('pk').innerHTML = h; $('pk').scrollTop = 0; for (const k in bag) $(k).onclick = () => { cal('dugme'); bag[k](); }; }
function kumpanya() {
  pen(`<h2>Kumpanya</h2><p class="so">Seviye ${K.sev}. Sahneye en çok ${SAHNE} tasvir çıkar, kalanlar kuliste bekler ve düşenin yerine girer.</p><div class="ky">${K.kadro.map(id => { const h = KAHRAMAN[id], s = K.sahne.includes(id), g = kahraman(id, K.sev, K.bil, K.til); return `<div class="kt"><img alt="" src="${portre(id)}"><b class="r">${h.ad}</b><button class="b" data-s="${id}" aria-pressed="${s}">${s ? 'Sahnede' : 'Kuliste'}</button><span class="so">${h.is}. Can ${g.mx}, güç ${round(g.pow)}, hız ${round(g.hiz)}</span><details><summary>Dört vuruşu</summary><div class="vl">${h.vur.map((v, i) => `<div class="c${i}">${ic(i)}<span><b>${nok(v.ad + (K.bil[id + i] ? ' +' + K.bil[id + i] : ''))}</b> ${v.not}${v.cd ? `. ${v.cd} tur dinlenir` : ''}</span></div>`).join('')}</div></details></div>`; }).join('')}</div>${K.til.length ? `<h2 style="font-size:23px">Tılsımlar</h2><div class="vl">${K.til.map(t => `<div style="--c:#7a150f">${ic('boy')}<span><b>${TILSIM[t].ad}.</b> ${TILSIM[t].not}</span></div>`).join('')}</div>` : ''}<button class="b ana" id="pT">Tamam</button>`, { pT: () => { pen(); if (!B && $('logo').hidden) yolEkrani(); } });
  for (const q of $('pk').querySelectorAll('[data-s]')) q.onclick = () => { const id = q.dataset.s, i = K.sahne.indexOf(id), y = $('pk').scrollTop; if (i >= 0) { if (K.sahne.length > 1) K.sahne.splice(i, 1); } else { if (K.sahne.length >= SAHNE) K.sahne.shift(); K.sahne.push(id); } kaydet(); cal('dugme'); kumpanya(); $('pk').scrollTop = y; };
}
function kurallar(geri) {
  pen(`<h2>Kurallar</h2><div class="ku">${ic(0)}<p><b>Dört vuruş tipi:</b> Kesik, Darbe, Işık, Söz. Her düşman bazılarına zayıf, birine dirençlidir.</p>${ic(1)}<p><b>Denge:</b> Zayıf noktaya vurdukça düşmanın denge kutuları boşalır. Biterse sersemler, sırasını kaçırır ve %50 fazla hasar alır.</p>${ic('el')}<p><b>Alkış:</b> Bir öncekinden farklı tip kullanırsan 1, zayıf noktaya vurursan 1 alkış daha gelir. Aynı tipi tekrarlarsan 1 gider.</p>${ic('hep')}<p><b>Coşku:</b> Alkış harcayıp vuruşunu %75 güçlendirirsin. Dengeyi de fazladan sarsar.</p>${ic('kal')}<p><b>Savun ya da kulise geç:</b> Düşmanın üstündeki işaret ne yapacağını gösterir. Kırmızı işaretli dosta saldırı geliyor.</p>${ic('boy')}<p><b>Kumpanya büyür:</b> İsinden arındırdığın tasvirler sana katılır. Kavga bitince herkes iyileşir, yenilirsen aynı kavgayı yeniden denersin.</p></div><button class="b ana" id="pT">Tamam</button>`, { pT: geri || (() => pen()) });
}
function ayarlar() {
  const s = (k, ad, a, b) => `<div class="ay"><span>${ad}</span><button class="b" id="y_${k}" aria-pressed="${!!ayar[k]}">${ayar[k] ? a : b}</button></div>`, c = f => () => { f(); yaz('ayar', ayar); sesAc(); sesAyar(); ayarlar(); };
  pen(`<h2>Ayarlar</h2>${s('ses', 'Ses efektleri', 'Açık', 'Kapalı')}${s('muzik', 'Müzik', 'Açık', 'Kapalı')}${s('hizli', 'Oyun hızı', 'Hızlı', 'Normal')}<div class="ay"><span>Zorluk${B ? ' (sonraki kavgada geçerli)' : ''}</span><button class="b" id="y_z">${['Kolay', 'Orta', 'Zor'][ayar.zor]}</button></div><div class="iki"><button class="b" id="pR">Kurallar</button>${B || !$('logo').hidden ? '' : '<span></span>'}${B ? '<button class="b" id="pC">Kavgadan çık</button>' : ''}</div><button class="b ana" id="pT">Tamam</button>`,
    { y_ses: c(() => { ayar.ses = !ayar.ses; }), y_muzik: c(() => { ayar.muzik = !ayar.muzik; }), y_hizli: c(() => { ayar.hizli = !ayar.hizli; }), y_z: c(() => { ayar.zor = (ayar.zor + 1) % 3; }), pR: () => kurallar(ayarlar), pT: () => pen(), ...(B ? { pC: () => { pen(); B = null; yolEkrani(true); } } : {}) });
}
$('ay').onclick = () => { cal('dugme'); ayarlar(); };
for (const e of ['pointerdown', 'pointerup', 'keydown']) addEventListener(e, sesAc, true);
addEventListener('keydown', e => { if (!$('pen').hidden) { if (e.key === 'Escape') $('pT')?.click(); return; } if (!B || mesgul) return; if ('1234'.includes(e.key) && e.key) $('pan').querySelectorAll('.v')[+e.key - 1]?.click(); if (e.key === 'Tab') { e.preventDefault(); const l = B.canliD(), i = l.findIndex(u => u.u === hedef); hedef = l[(i + 1) % l.length].u; plakalar(); panel(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) ac?.suspend().catch(() => {}); else ac?.resume().catch(() => {}); });
document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('contextmenu', e => e.preventDefault());
new ResizeObserver(() => boyut()).observe($('tiyatro'));
{ const s = document.createElement('div'); s.style.cssText = 'position:fixed;top:0;height:env(safe-area-inset-top,0px);visibility:hidden'; document.body.append(s); const f = () => document.documentElement.style.setProperty('--sst', s.offsetHeight); f(); addEventListener('resize', f); }
(document.fonts?.ready || Promise.resolve()).then(() => {}); anaEkran(); boyut(); requestAnimationFrame(kare);
navigator.storage?.persist?.().catch(() => {}); try { navigator.serviceWorker?.register('sw.js').catch(() => {}); } catch {}
if (location.hash === '#test') window.__k = { set hiz(v) { test = v; }, get d() { return { B, K, mesgul, hedef, ayar }; }, set K(v) { K = v; }, yolEkrani, kavgaBasla, duraklar, katildi, ilerle };
