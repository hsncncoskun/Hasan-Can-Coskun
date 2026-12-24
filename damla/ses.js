// Damla: müzik, anlatıcı ve anında üretilen ses efektleri
import SOZ from './sozler.js';
let ac, ana, muzikK, sozK, efektK, olcer, veri, gurultu;
const tampon = new Map();
export let acik = localStorage.getItem('damla-ses') !== '0';

// iPhone: sessiz mod açıkken de ses gelsin. Yeni sürümlerde audioSession, eskilerde boş bir ses çalmak yeterli.
let bosSes;
function sessizModuAs() {
  if (navigator.audioSession) { try { navigator.audioSession.type = 'playback'; } catch {} return; }
  if (!/iP(hone|ad|od)|Macintosh/.test(navigator.userAgent) || !navigator.maxTouchPoints) return;
  if (!bosSes) { const n = 8000, b = new Uint8Array(44 + n).fill(128), v = new DataView(b.buffer), y = (i, s) => [...s].forEach((c, k) => b[i + k] = c.charCodeAt(0)); y(0, 'RIFF'); v.setUint32(4, 36 + n, true); y(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); y(36, 'data'); v.setUint32(40, n, true); bosSes = new Audio(URL.createObjectURL(new Blob([b], { type: 'audio/wav' }))); bosSes.loop = true; bosSes.setAttribute('playsinline', ''); }
  if (bosSes.paused) bosSes.play().catch(() => {});
}
export function uyandir() {
  sessizModuAs();
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    const k = (v, h) => { const g = ac.createGain(); g.gain.value = v; g.connect(h); return g; };
    ana = k(acik ? 1 : 0, ac.destination); muzikK = k(.34, ana); efektK = k(.5, ana); sozK = k(1.15, ana);
    olcer = ac.createAnalyser(); olcer.fftSize = 256; veri = new Uint8Array(256); sozK.connect(olcer);
    gurultu = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = gurultu.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ac.state !== 'running') ac.resume().catch(() => {});
}
document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) { ac.suspend(); bosSes?.pause(); } else ac.resume().catch(() => {}); });
// iPhone'da ses yalnızca dokunuş bitince (touchend/click) açılabilir; her dokunuşta yeniden dene
for (const a of ['touchend', 'click', 'keydown']) document.addEventListener(a, () => { if (ac && (ac.state !== 'running' || bosSes?.paused)) uyandir(); }, { capture: true, passive: true });
export function sesAc(v) { acik = v; localStorage.setItem('damla-ses', v ? '1' : '0'); if (ac) ana.gain.setTargetAtTime(v ? 1 : 0, ac.currentTime, .05); }

const getir = ad => { if (!tampon.has(ad)) tampon.set(ad, fetch('ses/' + ad + '.mp3').then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => new Promise((t, h) => ac.decodeAudioData(b, t, h))).catch(() => { tampon.delete(ad); return null; })); return tampon.get(ad); };
export const onYukle = async () => { for (const a in SOZ) if (ac) await getir('soz/' + a); };

// ---- Müzik ----
let calan, istenen; export const calanMuzik = () => istenen;
export async function muzik(ad, dongu = true) {
  if (!ac || istenen === ad) return; istenen = ad;
  if (calan) { const c = calan; c.g.gain.setTargetAtTime(0, ac.currentTime, .4); setTimeout(() => c.s.stop(), 2000); calan = null; }
  if (!ad) return;
  const b = await getir(ad); if (!b || istenen !== ad) return;
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.loop = dongu; g.gain.value = 0; g.gain.setTargetAtTime(1, ac.currentTime, .5); s.connect(g).connect(muzikK); s.start();
  calan = { s, g }; if (!dongu) s.onended = () => { if (istenen === ad) { istenen = null; muzik('deniz'); } };
}

// ---- Anlatıcı: cümleler sırayla konuşur, üst üste binmez ----
let kuyruk = [], suan = null, altyazi = () => {};
export const altyaziBagla = f => altyazi = f;
export const konusuyor = () => !!suan;
export function agiz() { if (!suan || !olcer) return 0; olcer.getByteTimeDomainData(veri); let m = 0; for (const v of veri) m = Math.max(m, Math.abs(v - 128)); return Math.min(1, m / 60); }
export function sus() { kuyruk = []; if (suan) { const s = suan; suan = null; try { s.kaynak && s.kaynak.stop(); } catch {} clearTimeout(s.z); altyazi(''); } }
/** kes: konuşanı durdur · bos: yalnızca kimse konuşmuyorsa söyle */
export function soyle(ad, { kes, bos } = {}) {
  if (bos && (suan || kuyruk.length)) return false;
  if (kes) sus();
  if (kuyruk.length > 2) kuyruk.shift();
  kuyruk.push(ad); if (!suan) sirada(); return true;
}
async function sirada() {
  const ad = kuyruk.shift(); if (!ad) return; const b0 = suan = { ad }; altyazi(SOZ[ad]);
  const bitti = () => { if (suan !== b0) return; clearTimeout(b0.z); suan = null; altyazi(''); if (muzikK) muzikK.gain.setTargetAtTime(.34, ac.currentTime, .3); sirada(); };
  const tahmin = 900 + SOZ[ad].length * 75;
  b0.z = setTimeout(bitti, tahmin + 2500);
  const b = ac && await getir('soz/' + ad); if (suan !== b0) return;
  if (!b) { clearTimeout(b0.z); b0.z = setTimeout(bitti, tahmin); return; }
  muzikK.gain.setTargetAtTime(.13, ac.currentTime, .1);
  const s = b0.kaynak = ac.createBufferSource(); s.buffer = b; s.connect(sozK); s.onended = bitti; s.start();
}

// ---- Efektler ----
const zarf = (t, a, s, v) => { const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + s); g.connect(efektK); return g; };
const nota = (f0, f1, sure, { t = 0, v = .3, tip = 'sine', a = .008 } = {}) => { const n = ac.currentTime + t, o = ac.createOscillator(); o.type = tip; o.frequency.setValueAtTime(f0, n); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), n + sure); o.connect(zarf(n, a, sure, v)); o.start(n); o.stop(n + sure + a + .05); };
const hisir = (sure, f0, f1, { t = 0, v = .3, q = 1, tip = 'bandpass', a = .01 } = {}) => { const n = ac.currentTime + t, s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = gurultu; s.loop = true; f.type = tip; f.Q.value = q; f.frequency.setValueAtTime(f0, n); f.frequency.exponentialRampToValueAtTime(f1, n + sure); s.connect(f).connect(zarf(n, a, sure, v)); s.start(n, Math.random()); s.stop(n + sure + a + .05); };
const can = (f, t = 0, v = .22) => { nota(f, f, .9, { t, v }); nota(f * 2.76, f * 2.76, .35, { t, v: v * .35 }); nota(f * 5.4, f * 5.4, .12, { t, v: v * .2 }); };
const GAM = [523, 587, 659, 784, 880, 1047, 1175, 1319];
const EF = {
  dugme: () => nota(420, 760, .09, { v: .3 }),
  plop: () => nota(260 + Math.random() * 120, 900, .09, { v: .16 }),
  arkadas: n => { [0, 2, 4].forEach((k, i) => can(GAM[Math.min(7, n + k - 1)], i * .08)); nota(300, 1100, .12, { v: .2 }); },
  buhar: () => { hisir(1.1, 900, 5200, { v: .3, a: .12 }); nota(300, 900, .7, { v: .1, tip: 'triangle', a: .1 }); },
  su: () => { [0, .07, .15, .24].forEach((t, i) => nota(330 - i * 30, 950 - i * 90, .1, { t, v: .26 })); hisir(.35, 1600, 500, { v: .16 }); },
  buz: () => { [2093, 2637, 3136, 2349, 3520].forEach((f, i) => can(f * .75, i * .055, .13)); hisir(.25, 6000, 3000, { v: .12, q: 3 }); },
  olmaz: () => { nota(190, 120, .16, { v: .32, tip: 'triangle' }); nota(150, 95, .18, { t: .12, v: .26, tip: 'triangle' }); },
  kir: () => { hisir(.55, 1400, 120, { v: .8, tip: 'lowpass' }); nota(130, 42, .4, { v: .6 }); [.06, .13, .22, .34].forEach(t => hisir(.1, 1800, 500, { t, v: .3, q: 2 })); },
  boing: () => { nota(180, 420, .13, { v: .3, tip: 'triangle' }); nota(420, 230, .2, { t: .12, v: .22, tip: 'triangle' }); },
  yagmur: () => { hisir(2.6, 4200, 3200, { v: .2, q: .5, a: .3 }); for (let i = 0; i < 14; i++) nota(700 + Math.random() * 900, 1500, .05, { t: .3 + Math.random() * 2, v: .07 }); },
  cicek: () => [0, 2, 4, 5, 7].forEach((k, i) => can(GAM[k], i * .07, .16)),
  vur: () => { nota(300 + Math.random() * 200, 160, .09, { v: .3, tip: 'triangle' }); hisir(.07, 2500, 900, { v: .2 }); },
  sicra: () => { hisir(.7, 2400, 350, { v: .5, a: .02 }); [0, .1, .2, .28].forEach(t => nota(280, 850, .09, { t, v: .16 })); },
  ruzgar: () => hisir(2.6, 350, 900, { v: .26, q: 2, a: .8 }),
  balina: () => { nota(170, 330, .8, { v: .22, a: .15 }); nota(330, 210, .7, { t: .75, v: .2, a: .1 }); },
  zafer: () => { [0, 2, 4, 7].forEach((k, i) => can(GAM[k], i * .13, .24)); [0, 4, 7].forEach(k => can(GAM[k], .62, .18)); },
};
export const efekt = (ad, x) => { if (ac && ac.state === 'running' && acik) EF[ad](x); };
