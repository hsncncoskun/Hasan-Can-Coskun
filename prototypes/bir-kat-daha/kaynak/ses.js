// PROTOTYPE - NOT FOR PRODUCTION
// Ses: tek dosyada efektler (kaynak/ses/karistir.py) ve katla değişen müzik. iPhone sessiz anahtarı ve arka plana geçiş dahil
import veri from './efekt.bin';
import DONGU from './muzik.json';
const hb = new DataView(veri.buffer, veri.byteOffset, veri.byteLength).getUint32(0, true), { isaret: ISARET, ses: BAS } = JSON.parse(new TextDecoder().decode(veri.subarray(4, 4 + hb)));
let ac, ana, efK, muK, ruzG, bos, tune, ayar, cozS = 0, istenen = null, calan = null, sira = 0, sayi = 0, takT = 0, takil = 0; const TA = new Map(), MZ = new Map(), sonC = {}, sonV = {};
export const kur = (t, a) => { tune = t; ayar = a; }, durum = () => ({ durum: ac?.state, muzik: istenen, calan: calan?.ad, sayi });
function coz() {   // tarayıcı başa boşluk ekleyebilir; yerler baştaki işaret tıkına göre bulunur
  if (cozS) return; cozS = 1; const son = b => { const d = b.getChannelData(0), z = b.sampleRate, n = Math.min(d.length, z * .5 | 0); let t = 0, k = 0; for (let i = 0; i < n; i++) t = Math.max(t, Math.abs(d[i])); while (k < n && Math.abs(d[k]) < t * .5) k++; const kay = k / z - ISARET; for (const a in BAS) TA.set(a, BAS[a].map(([o, s]) => { const i = Math.max(0, Math.round((o + kay) * z)), m = Math.max(1, Math.round(s * z)), q = ac.createBuffer(1, m, z); q.getChannelData(0).set(d.subarray(i, i + m)); return q; })); };
  const hata = () => { cozS = 0; }; try { const r = ac.decodeAudioData(veri.slice(4 + hb).buffer, son, hata); r?.catch?.(() => { }); } catch { hata(); }
}
function sessizAnahtar() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { } if (!/iP(hone|ad|od)|Macintosh/.test(navigator.userAgent) || !navigator.maxTouchPoints) return;
  if (!bos) { const n = 8000, b = new Uint8Array(44 + n).fill(128), v = new DataView(b.buffer), y = (i, s) => [...s].forEach((c, k) => b[i + k] = c.charCodeAt(0)); y(0, 'RIFF'); v.setUint32(4, 36 + n, true); y(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); y(36, 'data'); v.setUint32(40, n, true); bos = new Audio(URL.createObjectURL(new Blob([b], { type: 'audio/wav' }))); bos.loop = true; bos.setAttribute('playsinline', ''); bos.setAttribute('x-webkit-airplay', 'deny'); } if (bos.paused) bos.play().catch(() => { });
}
export function uyandir() {
  sessizAnahtar(); if (!ac) {
    const A = window.AudioContext || window.webkitAudioContext; if (!A && !window.GAME_AUDIO) return; ac = window.GAME_AUDIO || new A({ latencyHint: 'interactive' }); ana = ac.createGain(); let son = ana; if (ac.createDynamicsCompressor) { const k = ac.createDynamicsCompressor(); k.threshold.value = -9; k.ratio.value = 5; k.attack.value = .003; k.release.value = .18; ana.connect(k); son = k; } son.connect(ac.destination); efK = ac.createGain(); muK = ac.createGain(); efK.connect(ana); muK.connect(ana); duzey(true); cozS = 0; coz();
    if (ac.createBiquadFilter) { const n = ac.sampleRate * 3 | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let y = 0; for (let i = 0; i < n; i++) { y += ((Math.random() * 2 - 1) - y) * .12; d[i] = y * 2.4; } for (let i = 0; i < 4000; i++) { const k = i / 4000; d[i] = d[i] * k + d[n - 4000 + i] * (1 - k); } const s = ac.createBufferSource(), f = ac.createBiquadFilter(); ruzG = ac.createGain(); ruzG.gain.value = 0; f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = .7; s.buffer = b; s.loop = true; s.loopEnd = (n - 4000) / ac.sampleRate; s.connect(f).connect(ruzG).connect(efK); s.start(); }
    const m = istenen; istenen = null; if (m) muzik(m);
  }
  if (ac.state !== 'running') { ac.resume?.()?.catch?.(() => { }); const b = ac; clearTimeout(takT); takT = setTimeout(() => { if (ac === b && b.state !== 'running' && !document.hidden && ++takil > 1) { takil = 0; const m = istenen; ac = null; ruzG = null; calan = null; sira = 0; istenen = m; for (const k in sonC) delete sonC[k]; try { b.close?.()?.catch?.(() => { }); } catch { } } }, 700); } else takil = 0;
  if (calan?.e?.paused) calan.e.play().catch(() => { });
}
document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) { ac.suspend?.()?.catch?.(() => { }); bos?.pause(); calan?.e?.pause(); } else { ac.resume?.()?.catch?.(() => { }); calan?.e?.play().catch(() => { }); } });
for (const a of ['touchend', 'pointerup', 'click', 'keydown']) document.addEventListener(a, () => { if (!ac || ac.state !== 'running' || bos?.paused || calan?.e?.paused) uyandir(); }, { capture: true, passive: true });
export function duzey(ani) { if (!ac) return; const t = ac.currentTime, y = (p, v) => ani ? p.setValueAtTime(v, t) : p.setTargetAtTime(v, t, .06); y(efK.gain, ayar.ses ? tune.volume : 0); y(muK.gain, ayar.muzik ? tune.muzik : 0); if (calan?.e) calan.e.volume = ayar.muzik ? tune.muzik : 0; }
/** v: düzey, hiz: incelik, gec: gecikme (sn), x: -1 sol, 1 sağ, sabit: her çalışta aynı incelik */
export function cal(ad, { v = 1, hiz = 1, gec = 0, x = 0, sabit = 0 } = {}) {
  if (!BAS[ad]) throw Error('ses yok: ' + ad); const L = TA.get(ad); if (!L || !ac || ac.state !== 'running') return; const t = ac.currentTime + gec; if (Math.abs(t - (sonC[ad] ?? -1)) < .03 || sira > 26) return; sonC[ad] = t; sayi++; let k = Math.random() * L.length | 0; if (L.length > 1 && k === sonV[ad]) k = (k + 1) % L.length; sonV[ad] = k;
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = L[k]; s.playbackRate.value = hiz * (sabit ? 1 : .95 + Math.random() * .1); g.gain.value = v; s.connect(g); let u = g; if (x && ac.createStereoPanner) { u = ac.createStereoPanner(); u.pan.value = Math.max(-.6, Math.min(.6, x)); g.connect(u); } u.connect(efK); sira++; s.onended = () => { sira--; g.disconnect(); if (u !== g) u.disconnect(); }; s.start(t);
}
/** Yükseldikçe artan rüzgâr uğultusu */
export const ruzgar = v => { if (ruzG) ruzG.gain.setTargetAtTime(v, ac.currentTime, .5); };
const getir = ad => { if (!MZ.has(ad)) { if (MZ.size > 1) for (const k of MZ.keys()) if (k !== istenen && k !== calan?.ad) { MZ.delete(k); break; } MZ.set(ad, fetch(`ses/${ad}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject(Error('yok'))).then(b => new Promise((t, h) => ac.decodeAudioData(b, t, h))).catch(() => { MZ.delete(ad); return null; })); } return MZ.get(ad); };
const sondur = c => { if (!c) return; if (c.e) { c.e.pause(); c.e.src = ''; return; } c.g.gain.cancelScheduledValues(ac.currentTime); c.g.gain.setTargetAtTime(0, ac.currentTime, .9); try { c.s.stop(ac.currentTime + 5); } catch { } };
export async function muzik(ad) {
  if (istenen === ad) return; istenen = ad; if (!ac) return; let b = null; if (ad && location.protocol !== 'file:') b = await getir(ad); if (istenen !== ad) return; sondur(calan); calan = null; if (!ad) return;
  if (!b) { try { const e = new Audio(`ses/${ad}.mp3`); e.loop = true; e.volume = ayar.muzik ? tune.muzik : 0; e.play().catch(() => { }); calan = { e, ad }; } catch { } return; }
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.loop = true; s.loopStart = .12; s.loopEnd = .12 + DONGU[ad]; g.gain.value = 0; g.gain.setTargetAtTime(1, ac.currentTime, .7); s.connect(g).connect(muK); s.start(0, .12); calan = { s, g, ad };
}
