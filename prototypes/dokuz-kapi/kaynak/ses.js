// PROTOTYPE - NOT FOR PRODUCTION
// Ses: gerçek kayıtlardan efektler (kaynak/ses/karistir.py) ve döngülü müzik. iPhone sessiz anahtarı ve arka plana geçiş dahil
import { kayit, tune, params, yaz } from './cekirdek.js';
import veri from './efekt.bin';
import DONGU from './muzik.json';
let ac, ana, efK, muK, muF, hal = 1, bos, istenen = null, calan = null, sira = 0; const TA = new Map(), sonC = {}, MZ = new Map(); let ses = 0; export let kapali = false;
const hb = new DataView(veri.buffer, veri.byteOffset, veri.byteLength).getUint32(0, true), { isaret: ISARET, ses: BAS } = JSON.parse(new TextDecoder().decode(veri.subarray(4, 4 + hb)));
/** Bütün efektler tek mp3 içinde. Tarayıcı başa boşluk ekleyebildiği için yerler, dosyanın başındaki işaret tıkına göre bulunur */
let cozS = 0; function coz() {
  if (cozS) return; cozS = 1; const son = b => { const d = b.getChannelData(0), z = b.sampleRate, n = Math.min(d.length, z * .5 | 0); let t = 0, k = 0; for (let i = 0; i < n; i++) t = Math.max(t, Math.abs(d[i])); while (k < n && Math.abs(d[k]) < t * .5) k++; const kay = k / z - ISARET; for (const a in BAS) TA.set(a, BAS[a].map(([o, s]) => { const i = Math.max(0, Math.round((o + kay) * z)), m = Math.max(1, Math.round(s * z)), q = ac.createBuffer(1, m, z), c = q.getChannelData(0); c.set(d.subarray(i, i + m)); return q; })); };
  const hata = () => { cozS = 0; }; try { const r = ac.decodeAudioData(veri.slice(4 + hb).buffer, son, hata); r?.catch?.(() => { }); } catch { hata(); }
}
/** Taş salonun yankısı: her diyarın süresi ve parlaklığı ayrı */
const YANKI = { ev: [.7, .3, .1], kok: [1, .32, .2], buz: [1.5, .6, .26], demir: [1.3, .42, .24], kurgan: [1.2, .36, .22], saray: [1.9, .3, .3] }; let yanK, yanG, yanAd = 'ev', yanSu = '', yanI = {};
function yankiKur() { if (!ac || yanSu === yanAd) return; yanSu = yanAd; const [s, p, v] = YANKI[yanAd]; if (!yanI[yanAd]) { const z = ac.sampleRate, n = s * z | 0, b = ac.createBuffer(2, n, z); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let y = 0, e = 0; for (let i = 0; i < n; i++) { const t = i / n, k = p * (1 - t * .75); y += ((Math.random() * 2 - 1) - y) * k; const w = i < z * .011 ? 0 : y * Math.exp(-6.2 * t); d[i] = w; e += w * w; } e = 1 / Math.sqrt(e); for (let i = 0; i < n; i++) d[i] *= e; } yanI[yanAd] = b; } yanK.buffer = yanI[yanAd]; yanG.gain.value = v; }
export function yanki(ad) { if (YANKI[ad]) { yanAd = ad; if (yanK) yankiKur(); } }
/** Kameranın yeri: soldaki vuruş soldan duyulur */
export const kulak = { x: 0 };
export const SESLER = Object.keys(BAS); export const durum = () => ({ durum: ac?.state, muzik: istenen, calan: !!calan, bekleyen: [...HAM.keys()].join(), sayi: ses, kapali });
function sessizModuAs() {
  // İkisi birden: gömülü sayfada audioSession hata vermeden etkisiz kalabiliyor, o zaman sessiz döngü işi görür
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { } if (!/iP(hone|ad|od)|Macintosh/.test(navigator.userAgent) || !navigator.maxTouchPoints) return;
  if (!bos) { const n = 8000, b = new Uint8Array(44 + n).fill(128), v = new DataView(b.buffer), y = (i, s) => [...s].forEach((c, k) => b[i + k] = c.charCodeAt(0)); y(0, 'RIFF'); v.setUint32(4, 36 + n, true); y(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); y(36, 'data'); v.setUint32(40, n, true); bos = new Audio(URL.createObjectURL(new Blob([b], { type: 'audio/wav' }))); bos.loop = true; bos.setAttribute('playsinline', ''); bos.setAttribute('x-webkit-airplay', 'deny'); } if (bos.paused) bos.play().catch(() => { });
}
/** Sıkıştırıcı sesi kendiliğinden yükseltir; çok vuruş üst üste binince cızırdamasın diye tepeler yumuşakça yuvarlanır */
function cikis(d) { const g = ac.createGain(), w = ac.createWaveShaper(), n = 4097, e = new Float32Array(n), A = 3, D = .6; for (let i = 0; i < n; i++) { const x = (i / (n - 1) * 2 - 1) * A, m = Math.abs(x); e[i] = m <= D ? x : Math.sign(x) * (D + (.95 - D) * Math.tanh((m - D) / (.95 - D))); } w.curve = e; g.gain.value = tune.cikis / A; d.connect(g).connect(w).connect(ac.destination); }
export function uyandir() {
  sessizModuAs(); if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A && !window.GAME_AUDIO) return; ac = window.GAME_AUDIO || new A({ latencyHint: 'interactive' }); ana = ac.createGain(); const sk = ac.createDynamicsCompressor(); sk.threshold.value = -10; sk.ratio.value = 5; sk.attack.value = .003; sk.release.value = .16; cikis(ana.connect(sk)); efK = ac.createGain(); muK = ac.createGain(); efK.connect(ana); if (ac.createBiquadFilter) { muF = ac.createBiquadFilter(); muF.type = 'lowpass'; muF.Q.value = .3; muF.frequency.value = halF(); muK.connect(muF).connect(ana); } else muK.connect(ana); yanK = yanG = null; yanSu = ''; yanI = {}; if (ac.createConvolver) { yanK = ac.createConvolver(); yanK.normalize = false; yanG = ac.createGain(); yanK.connect(yanG).connect(efK); yankiKur(); } sesAyar(1); if (!TA.size) coz(); if (istenen) { const m = istenen; istenen = null; muzik(m); } }
  if (ac.state !== 'running') { ac.resume?.().catch?.(() => { }); const b = ac; clearTimeout(takT); takT = setTimeout(() => { if (ac === b && b.state !== 'running' && !document.hidden && ++takil > 1) yenidenKur(); }, 700); } else takil = 0; if (calan?.e?.paused) calan.e.play().catch(() => { });
}
/** Telefon ses motorunu askıda bıraktıysa eskisini kapat; sonraki dokunuş yenisini kurar */
let takT = 0, takil = 0; function yenidenKur() { takil = 0; const e = ac, m = istenen; ac = null; calan = null; sira = 0; istenen = m; for (const k in sonC) delete sonC[k]; try { e.close?.().catch?.(() => { }); } catch { } }
/** Ayarlardaki deneme: sesi çalar, gerçekten sinyal çıkıyor mu ölçer, sonucu yazıyla döner */
export async function sesDene() {
  const bekle = ms => new Promise(t => setTimeout(t, ms)); let ek = ''; if (kapali || !kayit.ses) { kapali = false; if (!kayit.ses) { kayit.ses = 1; yaz(kayit); } ek = 'Oyunun sesi kapalıydı, açtım. '; } uyandir(); sesAyar(); if (!ac) return 'Bu tarayıcı oyunun sesini desteklemiyor.'; await bekle(180);
  if (ac?.state !== 'running') { uyandir(); await bekle(500); } if (ac?.state !== 'running') return ek + 'Ses motoru henüz açılmadı. Düğmeye bir kez daha dokun.'; const n = ac.createAnalyser(), d = new Float32Array(n.fftSize); ana.connect(n); let tepe = 0; for (let i = 0; i < 30 && !TA.size; i++) await bekle(100); for (const a of ['kapi_kap', 'vur_kilic', 'karsila']) { cal(a, { v: 1 }); for (let i = 0; i < 6; i++) { await bekle(60); n.getFloatTimeDomainData(d); for (const v of d) tepe = Math.max(tepe, Math.abs(v)); } } try { ana.disconnect(n); } catch { }
  return ek + (tepe > .01 ? 'Oyun şu an ses veriyor. Duymuyorsan telefonun ses düzeyini, sessiz anahtarını ve bağlı kulaklığı kontrol et.' : 'Ses motoru açık ama ses çıkmadı. Sayfayı yenileyip yeniden dene.');
}
document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) { ac.suspend?.().catch?.(() => { }); bos?.pause(); calan?.e?.pause(); } else { ac.resume?.().catch?.(() => { }); calan?.e?.play().catch(() => { }); } });
for (const a of ['touchend', 'pointerup', 'click', 'keydown']) document.addEventListener(a, () => { if (!ac || ac.state !== 'running' || bos?.paused || calan?.e?.paused) uyandir(); }, { capture: true, passive: true });
export function sesAyar(ani) { if (!ac) return; const t = ac.currentTime, y = (p, v) => ani ? p.setValueAtTime(v, t) : p.setTargetAtTime(v, t, .05); y(ana.gain, kapali ? 0 : 1); y(efK.gain, tune.volume * kayit.ses); y(muK.gain, tune.muzik * kayit.muzik); if (calan?.e) calan.e.volume = kapali ? 0 : Math.min(1, tune.muzik * kayit.muzik); }
export const sustur = v => { kapali = v; sesAyar(); };
const sonV = {};
/** v: ses düzeyi, hiz: kalınlık, gec: gecikme (sn), x: odadaki yeri, kuru: yankısız (menü sesleri) */
export function cal(ad, { v = 1, hiz = 1, gec = 0, x, kuru } = {}) {
  if (!BAS[ad]) throw Error('ses yok: ' + ad); const L = TA.get(ad); if (!L || !ac || ac.state !== 'running' || !(v > 0)) return; const t = ac.currentTime + gec; if (Math.abs(t - (sonC[ad] ?? -1)) < .035 || sira > 30) return; sonC[ad] = t; ses++; let k = Math.random() * L.length | 0; if (L.length > 1 && k === sonV[ad]) k = (k + 1) % L.length; sonV[ad] = k;
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = L[k]; s.playbackRate.value = hiz * (.95 + Math.random() * .1); g.gain.value = v * (.9 + Math.random() * .2); s.connect(g); let u = g; if (x !== undefined && ac.createStereoPanner) { u = ac.createStereoPanner(); u.pan.value = Math.max(-.7, Math.min(.7, (x - kulak.x) / 14)); g.connect(u); } u.connect(efK); if (yanK && !kuru) u.connect(yanK); sira++; s.onended = () => { sira--; g.disconnect(); if (u !== g) u.disconnect(); }; s.start(t);
}
/** Sıradaki bölümün parçası arkada iner ve çözülmeden (0,9 MB) bekler; çözülmüşü 20 MB'ı aşar. Aynı anda en çok bir parça bekler */
const HAM = new Map(), indir = ad => fetch(`ses/${ad}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject(Error('yok')));
export function hazirla(ad) { if (location.protocol === 'file:' || MZ.has(ad) || HAM.has(ad)) return; HAM.clear(); const p = indir(ad); HAM.set(ad, p); p.catch(() => { if (HAM.get(ad) === p) HAM.delete(ad); }); }
const getir = ad => { if (!MZ.has(ad)) { if (MZ.size > 1) for (const k of MZ.keys()) if (k !== istenen && k !== calan?.ad) { MZ.delete(k); break; } const h = HAM.get(ad); HAM.delete(ad); MZ.set(ad, (h ? h.catch(() => indir(ad)) : indir(ad)).then(b => new Promise((t, h) => ac.decodeAudioData(b, t, h))).catch(() => { MZ.delete(ad); return null; })); } return MZ.get(ad); };
const sondur = c => { if (!c) return; if (c.e) { c.e.pause(); c.e.src = ''; return; } c.g.gain.cancelScheduledValues(ac.currentTime); c.g.gain.setTargetAtTime(0, ac.currentTime, .45); try { c.s.stop(ac.currentTime + 2.5); } catch { } };
export async function muzik(ad) {
  if (istenen === ad) return; istenen = ad; if (!ac) return; sondur(calan); calan = null; if (!ad) return; let b = null; if (location.protocol !== 'file:') b = await getir(ad); if (istenen !== ad) return;
  if (!b) { try { const e = new Audio(`ses/${ad}.mp3`); e.loop = !!DONGU[ad]; e.volume = kapali ? 0 : tune.muzik * kayit.muzik; e.play().catch(() => { }); calan = { e, ad }; } catch { } return; } const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; if (DONGU[ad]) { s.loop = true; s.loopStart = .12; s.loopEnd = .12 + DONGU[ad]; } g.gain.value = 0; g.gain.setTargetAtTime(1, ac.currentTime, .5); s.connect(g).connect(muK); s.start(); calan = { s, g, ad };
}
/** Dövüşte müzik açılır, sakin anlarda duvarın ardından gelir gibi boğuklaşır */
const halF = () => hal ? 18000 : tune.muzik_sakin; export function muzikHal(v) { if (v === hal) return; hal = v; if (muF) muF.frequency.setTargetAtTime(halF(), ac.currentTime, v ? .25 : .9); }
/** Bitirici ve ağır çekimde müzik geri çekilir */
export function kis(v) { if (calan?.g) calan.g.gain.setTargetAtTime(v, ac.currentTime, .06); }
