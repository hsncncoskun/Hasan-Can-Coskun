// PROTOTYPE - NOT FOR PRODUCTION
// Çekirdek: ayarlar, rastgelelik, girdi, kayıt
import * as T from 'three';
export { T };
export const { PI, sin, cos, min, max, abs, hypot, atan2, floor, sqrt, exp, sign, random } = Math;
export const sik = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, kar = (a, b, t) => a + (b - a) * t, yum = t => (t = sik(t), t * t * (3 - 2 * t)), yak = (a, b, hiz, dt) => a + (b - a) * (1 - exp(-hiz * dt));
export const aciF = (a, b) => { let d = (b - a) % (2 * PI); return d > PI ? d - 2 * PI : d < -PI ? d + 2 * PI : d; }, aciYak = (a, b, hiz, dt) => a + aciF(a, b) * (1 - exp(-hiz * dt)), ara = (a, b) => a + random() * (b - a);
export const params = new URLSearchParams(location.search), CHEAP = params.get('render') === 'cheap', STEP = 1 / 60;
export const tune = new Proxy({}, { get: (_, k) => { if (!(k in CONFIG)) throw Error('ayar yok: ' + String(k)); return CONFIG[k].value; } });
export const clock = window.GAME_CLOCK || { now: () => performance.now() / 1000 };
// Oyunu etkileyen her rastgelelik rng() okur; aynı tohum aynı inişi verir
let tohum = 1; export const tohumla = s => tohum = s | 0, tohumOku = () => tohum;
export function rng() { tohum = (tohum + 0x6D2B79F5) | 0; let t = Math.imul(tohum ^ (tohum >>> 15), tohum | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
export const sec = l => l[floor(rng() * l.length)], karistir = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = floor(rng() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
export const agirlikli = (l, w) => { const t = l.reduce((a, x) => a + w(x), 0); let r = rng() * t; for (const x of l) if ((r -= w(x)) <= 0) return x; return l[l.length - 1]; };

// ---- Girdi: tuşlar yerleriyle okunur; dokunmatik ve oyun kolu aynı eylemlere bağlanır ----
export const basili = new Set(), vurulan = new Set();
export const TUS = { yukari: ['KeyW', 'ArrowUp'], asagi: ['KeyS', 'ArrowDown'], sol: ['KeyA', 'ArrowLeft'], sag: ['KeyD', 'ArrowRight'], hafif: ['KeyJ', 'Fare0'], agir: ['KeyK', 'Fare2'], ozel: ['KeyL', 'KeyQ'], kacin: ['Space'], karsila: ['ShiftLeft', 'ShiftRight', 'KeyI'], cagri: ['KeyF'], al: ['KeyE'], sal: ['KeyR'], onay: ['Enter', 'Space', 'KeyE'], dur: ['Escape', 'KeyP'] };
export const bas = e => TUS[e].some(k => vurulan.has(k)), tut = e => TUS[e].some(k => basili.has(k));
export const cubuk = { x: 0, y: 0 }; export let sonGirdi = matchMedia('(pointer: coarse)').matches ? 'dokunma' : 'klavye'; export const girdiTuru = g => { if (g !== sonGirdi) { sonGirdi = g; document.body.dataset.girdi = g; } };
addEventListener('keydown', e => { girdiTuru('klavye'); if (!e.repeat) { basili.add(e.code); vurulan.add(e.code); } if (e.code === 'Space' || e.code.startsWith('Arrow') || e.code === 'Tab') e.preventDefault(); });
addEventListener('keyup', e => basili.delete(e.code)); addEventListener('blur', () => basili.clear()); addEventListener('contextmenu', e => e.preventDefault());
// Fare: tıklanan yere bakarak vurur; son vuruş fareyle yapıldıysa nişan imleçtedir
export const fare = { x: 0, y: 0, nisan: false }; const oyunda = e => e.pointerType === 'mouse' && !e.target.closest?.('button, .pencere, .tus, #t-dur, input, a');
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { fare.x = e.clientX; fare.y = e.clientY; } }, { passive: true });
addEventListener('pointerdown', e => { if (!oyunda(e)) return; fare.x = e.clientX; fare.y = e.clientY; if (e.button === 0 || e.button === 2) { girdiTuru('klavye'); fare.nisan = true; const k = 'Fare' + e.button; basili.add(k); vurulan.add(k); } }, true);
addEventListener('mousedown', e => { if (fare.nisan && !e.target.closest?.('button, .pencere, .tus, #t-dur, input, a')) { const k = 'Fare' + e.button; if (!basili.has(k) && (e.button === 0 || e.button === 2)) { basili.add(k); vurulan.add(k); } } });
addEventListener('mouseup', e => basili.delete('Fare' + e.button)); addEventListener('keydown', e => { if (['KeyJ', 'KeyK'].includes(e.code)) fare.nisan = false; });
const onceki = new Set(); // oyun kolu
export function kolOku() { const p = [...(navigator.getGamepads?.() || [])].find(Boolean); if (!p) return; const x = p.axes[0], y = p.axes[1], h = hypot(x, y); if (h > .25) { cubuk.x = x; cubuk.y = y; cubuk.kol = true; girdiTuru('kol'); } else if (cubuk.kol) { cubuk.x = cubuk.y = 0; cubuk.kol = false; } [[2, 'KeyJ'], [3, 'KeyK'], [1, 'KeyL'], [0, 'Space'], [4, 'ShiftLeft'], [5, 'ShiftLeft'], [6, 'KeyE'], [7, 'KeyR'], [8, 'KeyF'], [11, 'KeyF'], [9, 'Escape']].forEach(([i, k]) => { const b = p.buttons[i]?.pressed; if (b && !onceki.has(i)) { vurulan.add(k); basili.add(k); onceki.add(i); girdiTuru('kol'); } else if (!b && onceki.has(i)) { onceki.delete(i); basili.delete(k); } }); }
export function yon() { let x = (tut('sag') ? 1 : 0) - (tut('sol') ? 1 : 0), y = (tut('asagi') ? 1 : 0) - (tut('yukari') ? 1 : 0); if (!x && !y) { x = cubuk.x; y = cubuk.y; } const h = hypot(x, y); return h > 1 ? { x: x / h, y: y / h, h: 1 } : { x, y, h }; }

// ---- Kayıt: depolama kapalıysa da oyun çalışır ----
const AD = 'dokuz-kapi-1'; let bellek = null;
export const YENI = () => ({ s: 2, kut: 0, topSal: 0, dal: {}, inis: 0, olum: 0, zafer: 0, enDerin: 0, silah: 'kilic', gorulen: [], sonOlum: '', ses: 1, muzik: 1, titresim: 1, sarsinti: 1, kolay: 0, dugme: 1, saydam: .4, yazi: 1, pil: 1, cz: null, ogrendi: 0, ozelN: {}, bey: {}, ani: [], sonlar: {}, sonSecim: '', yol: null, tmk: 1, iade: 0 });
/** Yeniden Tomurcuk artık tek kademe ve 1000 kut: eski kademelere verilen kut geri döner */
const tomurcukIade = v => { if (v.tmk) return v; const n = v.dal?.tomurcuk || 0, g = [0, 80, 260, 580][Math.min(3, n)], dal = { ...v.dal }; delete dal.tomurcuk; return { ...v, dal, kut: (v.kut || 0) + g, iade: g, tmk: 1 }; };
/** Eski, dokuz kapılı kayıt: kut, ağaç ve ayarlar kalır, hikâye baştan başlar */
const tasi = v => ({ ...YENI(), ...v, s: 2, zafer: 0, enDerin: 0, sonOlum: '', gorulen: (v.gorulen || []).filter(x => x.startsWith('t_') || x === 'bitirici'), bey: {}, ani: [], sonlar: {}, sonSecim: '', yol: null });
export function oku() { try { const v = JSON.parse(localStorage.getItem(AD)); if (v && v.s === 1) return tasi(tomurcukIade(v)); if (v && v.s === 2) return { ...YENI(), ...tomurcukIade(v) }; } catch { } return bellek || YENI(); }
export function yaz(k) { bellek = k; if (params.has('scene') || params.has('manual')) return; try { localStorage.setItem(AD, JSON.stringify(k)); } catch { } }
export const kayit = oku();
