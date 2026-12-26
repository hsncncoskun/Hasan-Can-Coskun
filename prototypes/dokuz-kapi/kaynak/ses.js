// PROTOTYPE - NOT FOR PRODUCTION
// Ses: hazır efektler ve döngülü müzik. iPhone sessiz anahtarı ve arka plana geçiş dahil
import { kayit, tune, params, yaz } from './cekirdek.js';
import veri from './efekt.bin';
import DONGU from './muzik.json';
let ac, ana, efK, muK, bos, istenen = null, calan = null, sira = 0; const TA = new Map(), sonC = {}, MZ = new Map(); let ses = 0; export let kapali = false;
const dv = new DataView(veri.buffer, veri.byteOffset, veri.byteLength), hb = dv.getUint32(0, true), HZ = dv.getUint32(4, true), BAS = JSON.parse(new TextDecoder().decode(veri.subarray(8, 8 + hb)));
export const SESLER = Object.keys(BAS); export const durum = () => ({ durum: ac?.state, muzik: istenen, calan: !!calan, sayi: ses, kapali });
function sessizModuAs() {
  // İkisi birden: gömülü sayfada audioSession hata vermeden etkisiz kalabiliyor, o zaman sessiz döngü işi görür
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { } if (!/iP(hone|ad|od)|Macintosh/.test(navigator.userAgent) || !navigator.maxTouchPoints) return;
  if (!bos) { const n = 8000, b = new Uint8Array(44 + n).fill(128), v = new DataView(b.buffer), y = (i, s) => [...s].forEach((c, k) => b[i + k] = c.charCodeAt(0)); y(0, 'RIFF'); v.setUint32(4, 36 + n, true); y(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); y(36, 'data'); v.setUint32(40, n, true); bos = new Audio(URL.createObjectURL(new Blob([b], { type: 'audio/wav' }))); bos.loop = true; bos.setAttribute('playsinline', ''); bos.setAttribute('x-webkit-airplay', 'deny'); } if (bos.paused) bos.play().catch(() => { });
}
export function uyandir() {
  sessizModuAs(); if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A && !window.GAME_AUDIO) return; ac = window.GAME_AUDIO || new A({ latencyHint: 'interactive' }); ana = ac.createGain(); const sk = ac.createDynamicsCompressor(); sk.threshold.value = -10; sk.ratio.value = 5; sk.attack.value = .003; sk.release.value = .16; ana.connect(sk).connect(ac.destination); efK = ac.createGain(); muK = ac.createGain(); efK.connect(ana); muK.connect(ana); sesAyar(1); if (!TA.size) for (const a in BAS) { const [o, n] = BAS[a], b = ac.createBuffer(1, n, HZ), d = b.getChannelData(0), k = 8 + hb + o * 2; for (let i = 0; i < n; i++) d[i] = dv.getInt16(k + i * 2, true) / 32768; TA.set(a, b); } if (istenen) { const m = istenen; istenen = null; muzik(m); } }
  if (ac.state !== 'running') { ac.resume?.().catch?.(() => { }); const b = ac; clearTimeout(takT); takT = setTimeout(() => { if (ac === b && b.state !== 'running' && !document.hidden && ++takil > 1) yenidenKur(); }, 700); } else takil = 0; if (calan?.e?.paused) calan.e.play().catch(() => { });
}
/** Telefon ses motorunu askıda bıraktıysa eskisini kapat; sonraki dokunuş yenisini kurar */
let takT = 0, takil = 0; function yenidenKur() { takil = 0; const e = ac, m = istenen; ac = null; calan = null; sira = 0; istenen = m; for (const k in sonC) delete sonC[k]; try { e.close?.().catch?.(() => { }); } catch { } }
/** Ayarlardaki deneme: sesi çalar, gerçekten sinyal çıkıyor mu ölçer, sonucu yazıyla döner */
export async function sesDene() {
  const bekle = ms => new Promise(t => setTimeout(t, ms)); let ek = ''; if (kapali || !kayit.ses) { kapali = false; if (!kayit.ses) { kayit.ses = 1; yaz(kayit); } ek = 'Oyunun sesi kapalıydı, açtım. '; } uyandir(); sesAyar(); if (!ac) return 'Bu tarayıcı oyunun sesini desteklemiyor.'; await bekle(180);
  if (ac?.state !== 'running') { uyandir(); await bekle(500); } if (ac?.state !== 'running') return ek + 'Ses motoru henüz açılmadı. Düğmeye bir kez daha dokun.'; const n = ac.createAnalyser(), d = new Float32Array(n.fftSize); ana.connect(n); let tepe = 0; for (const a of ['armagan', 'sal', 'vur2']) { cal(a, { v: 1 }); for (let i = 0; i < 6; i++) { await bekle(60); n.getFloatTimeDomainData(d); for (const v of d) tepe = Math.max(tepe, Math.abs(v)); } } try { ana.disconnect(n); } catch { }
  return ek + (tepe > .01 ? 'Oyun şu an ses veriyor. Duymuyorsan telefonun ses düzeyini, sessiz anahtarını ve bağlı kulaklığı kontrol et.' : 'Ses motoru açık ama ses çıkmadı. Sayfayı yenileyip yeniden dene.');
}
document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) { ac.suspend?.().catch?.(() => { }); bos?.pause(); calan?.e?.pause(); } else { ac.resume?.().catch?.(() => { }); calan?.e?.play().catch(() => { }); } });
for (const a of ['touchend', 'pointerup', 'click', 'keydown']) document.addEventListener(a, () => { if (!ac || ac.state !== 'running' || bos?.paused || calan?.e?.paused) uyandir(); }, { capture: true, passive: true });
export function sesAyar(ani) { if (!ac) return; const t = ac.currentTime, y = (p, v) => ani ? p.setValueAtTime(v, t) : p.setTargetAtTime(v, t, .05); y(ana.gain, kapali ? 0 : 1); y(efK.gain, tune.volume * kayit.ses); y(muK.gain, tune.muzik * kayit.muzik); if (calan?.e) calan.e.volume = kapali ? 0 : Math.min(1, tune.muzik * kayit.muzik); }
export const sustur = v => { kapali = v; sesAyar(); };
export function cal(ad, { v = 1, hiz = 1 } = {}) {
  const b = BAS[ad]; if (!b) throw Error('ses yok: ' + ad); if (!ac || ac.state !== 'running' || !(v > 0)) return; const t = ac.currentTime; if (t - (sonC[ad] ?? -1) < .035 || sira > 26) return; sonC[ad] = t; ses++; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = TA.get(ad); s.playbackRate.value = hiz * (.96 + Math.random() * .08); g.gain.value = v; s.connect(g).connect(efK); sira++; s.onended = () => { sira--; g.disconnect(); }; s.start();
}
const getir = ad => { if (!MZ.has(ad)) { if (MZ.size > 2) for (const k of MZ.keys()) if (k !== istenen && k !== calan?.ad) { MZ.delete(k); break; } MZ.set(ad, fetch(`ses/${ad}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject(Error('yok'))).then(b => new Promise((t, h) => ac.decodeAudioData(b, t, h))).catch(() => { MZ.delete(ad); return null; })); } return MZ.get(ad); };
const sondur = c => { if (!c) return; if (c.e) { c.e.pause(); c.e.src = ''; return; } c.g.gain.cancelScheduledValues(ac.currentTime); c.g.gain.setTargetAtTime(0, ac.currentTime, .45); try { c.s.stop(ac.currentTime + 2.5); } catch { } };
export async function muzik(ad) {
  if (istenen === ad) return; istenen = ad; if (!ac) return; sondur(calan); calan = null; if (!ad) return; let b = null; if (location.protocol !== 'file:') b = await getir(ad); if (istenen !== ad) return;
  if (!b) { try { const e = new Audio(`ses/${ad}.mp3`); e.loop = !!DONGU[ad]; e.volume = kapali ? 0 : tune.muzik * kayit.muzik; e.play().catch(() => { }); calan = { e, ad }; } catch { } return; } const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; if (DONGU[ad]) { s.loop = true; s.loopStart = .12; s.loopEnd = .12 + DONGU[ad]; } g.gain.value = 0; g.gain.setTargetAtTime(1, ac.currentTime, .5); s.connect(g).connect(muK); s.start(); calan = { s, g, ad };
}
/** Bitirici ve ağır çekimde müzik geri çekilir */
export function kis(v) { if (calan?.g) calan.g.gain.setTargetAtTime(v, ac.currentTime, .06); }
