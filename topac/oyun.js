// Topaç Arena: ekranlar, kontroller, ses ve maç akışı
import { PARTS, SLOTS, LIMIT, WIN, R, part, weight, randomBuild, makeRound, makeBot, step } from './sim.js';
import { makeStage, buildTop, yAt, RENK } from './sahne.js';

const $ = i => document.getElementById(i), { PI, sin, cos, hypot, min, max, random } = Math;
const oku = (k, d) => { try { const v = JSON.parse(localStorage.getItem('topac-' + k)); return v && typeof v === 'object' ? { ...d, ...v } : v ?? d; } catch { return d; } };
const yaz = (k, v) => { try { localStorage.setItem('topac-' + k, JSON.stringify(v)); } catch {} };
const ayar = oku('ayar', { ses: true, muzik: true, sars: !matchMedia('(prefers-reduced-motion:reduce)').matches, yavas: false });
let kur = oku('kur', { bas: 'nar', halka: 'mahmuz', govde: 'saat', uc: 'kazik' });
for (const s of SLOTS) kur[s] = part(s, kur[s]).id;
if (weight(kur) > LIMIT) kur = { bas: 'nar', halka: 'mahmuz', govde: 'saat', uc: 'kazik' };
let tur = oku('tur', { i: 0, kupa: 0 }), macSay = oku('mac', { n: 0 });

const RAKIP = [
  { ad: 'Çırak', lv: 'kolay', b: { bas: 'kubbe', halka: 'testere', govde: 'davul', uc: 'zemberek' } },
  { ad: 'Seyyar', lv: 'kolay', b: { bas: 'lale', halka: 'mahmuz', govde: 'degirmen', uc: 'heybe' } },
  { ad: 'Demirci', lv: 'orta', b: { bas: 'kubbe', halka: 'tokmak', govde: 'saat', uc: 'kazik' } },
  { ad: 'Cambaz', lv: 'orta', b: { bas: 'yildiz', halka: 'mahmuz', govde: 'davul', uc: 'tuy' } },
  { ad: 'Usta', lv: 'zor', b: { bas: 'nar', halka: 'sur', govde: 'degirmen', uc: 'tuy' } },
];
const LV = { kolay: ['Kolay', 'Yavaş düşünür, kaba nişan alır'], orta: ['Orta', 'Sık saldırır, ara sıra savuşturur'], zor: ['Zor', 'Savuşturur, boşluğunu kollar'] };

// ---- Ses ----
let ac, gS, gM, mus; const buf = {};
const SES = ['dugme', 'atil', 'vur', 'tik', 'duvar', 'blok', 'savustur', 'kalkan', 'hak', 'odul', 'patla', 'say', 'basla'];
function sesAc() {
  if (ac) { if (ac.state !== 'running' && !document.hidden) ac.resume().catch(() => {}); return; }
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
  ac = new A(); gS = ac.createGain(); gM = ac.createGain(); gS.connect(ac.destination); gM.connect(ac.destination); sesAyar(); ac.resume().catch(() => {});
  const al = (n, f) => fetch('ses/' + f).then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).then(b => { buf[n] = b; });
  for (const n of SES) al(n, n + '.wav').catch(() => {});
  al('muzik', 'muzik.mp3').then(() => { mus = ac.createBufferSource(); mus.buffer = buf.muzik; mus.loop = true; mus.loopStart = 0.12; mus.loopEnd = 0.12 + 25.92; mus.connect(gM); mus.start(0, 0.12); }).catch(() => {});
}
function sesAyar() { if (!ac) return; const t = ac.currentTime; gS.gain.setTargetAtTime(ayar.ses ? 0.5 : 0, t, 0.03); gM.gain.setTargetAtTime(ayar.muzik ? (mod === 'oyna' ? 0.16 : 0.24) : 0, t, 0.3); }
const cal = (n, v = 1, hiz = 1) => { if (!ac || !buf[n] || !ayar.ses) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[n]; s.playbackRate.value = hiz * (0.95 + random() * 0.1); g.gain.value = v; s.connect(g); g.connect(gS); s.start(); };

// ---- Sahne ----
let S;
try { S = makeStage($('cv')); } catch (e) { $('ana').innerHTML = '<div class="kutu" style="padding:20px;margin:auto">Bu cihazda 3B çizim açılamadı. Tarayıcını güncelleyip tekrar dene.</div>'; throw e; }
S.resize(); addEventListener('resize', () => { S.resize(); kameraYeri(); });
S.st.calm = !ayar.sars;
const canli = [null, null]; let sergi = null;
function topKoy(i, b) { if (canli[i]) S.sc.remove(canli[i].g); canli[i] = null; if (!b) { S.marks[i].arrow.visible = S.marks[i].base.visible = S.marks[i].shield.visible = false; return; } const t = buildTop(b, i ? RENK.rakip : RENK.ben); t.g.scale.setScalar(1.18); t.a = 0; t.lean = 0; t.kick = 0; t.w = null; canli[i] = t; S.sc.add(t.g); }

// ---- Durum ----
let mod = 'ana', w, botlar, bekle = 0, sayac = 0, skor = [0, 0], mac = null, dur = false, hizK = 1, donma = 0, ipucu = 0, slot = null, patla = 0;
const el = { aim: false, dx: 0, dz: 0, guard: false, cancel: false };
function yeniTur() {
  const a = mac ? kur : randomBuild(), b = mac ? mac.b : randomBuild();
  w = makeRound(a, b); topKoy(0, a); topKoy(1, b); botlar = [mac ? null : makeBot('orta'), makeBot(mac ? mac.lv : 'orta')]; hizK = 1; patla = 0;
  if (mac) { for (const i of [0, 1]) $('h' + i).innerHTML = '<u></u>'.repeat(w.tops[i].max); hud(true); }
}
function kameraYeri() {
  const yatay = S.size.w > S.size.h, W = S.want; W.dist = 0; W.sx = 0; W.up = 0; W.y = -0.6; W.x = W.z = 0; W.k = 1; W.el = 0.92;
  if (mod === 'ana') { W.up = yatay ? 0 : 0.06; W.sx = yatay ? 0.2 : 0; W.k = yatay ? 1.02 : 1; W.el = 0.75; }
  if (mod === 'atolye') { W.el = 0.42; W.az = 0; W.y = 1; W.dist = yatay ? 15 : 25; W.sx = yatay ? -0.24 : 0; W.up = yatay ? 0.02 : 0.24; }
}
const ekran = m => { mod = m; for (const [i, k] of [['ana', 'ana'], ['atl', 'atolye']]) $(i).hidden = m !== k; $('hud').hidden = !['say', 'oyna', 'sonuc', 'bitti'].includes(m); $('buyuk').hidden = true; $('joy').hidden = true; S.want.az = 0; kameraYeri(); sesAyar(); };
function anaEkran() {
  mac = null; dur = false; pen(); if (sergi) { S.sc.remove(sergi.g); sergi = null; } ekran('ana'); yeniTur();
  $('turY').textContent = `Sıradaki: ${RAKIP[tur.i].ad} (${tur.i + 1}/${RAKIP.length})${tur.kupa ? ` · ${tur.kupa} kupa` : ''}`;
}
function macBasla(m) { cikAtl(); mac = m; skor = [0, 0]; dur = false; pen(); $('rAd').textContent = m.ad; ipucu = macSay.n < 2 ? 14 : 0; turBasla(); }
function turBasla() { yeniTur(); $('s0').textContent = skor[0]; $('s1').textContent = skor[1]; birak(); ekran('say'); sayac = 3.2; bekle = 0; }
function buyuk(t, alt, r) { const e = $('buyuk'); e.hidden = !t; e.className = r ? 'r' : ''; e.textContent = t || ''; if (alt) { const s = document.createElement('small'); s.textContent = alt; e.append(s); } void e.offsetWidth; e.classList.add('pop'); }

// ---- Pencereler ----
function pen(html, bag) { const p = $('pen'); p.hidden = !html; if (!html) return; $('pk').innerHTML = html; $('pk').scrollTop = 0; for (const k in bag) $(k).onclick = () => { cal('dugme'); bag[k](); }; $('pk').querySelector('button')?.focus({ preventScroll: true }); }
const ic = n => `<svg><use href="#i-${n}"/></svg>`;
function nasil(geri) {
  pen(`<h2>Nasıl oynanır</h2><div class="nas">${ic('topac')}<p><b>Sürükle, bırak.</b> Topacın o yöne atılır. Ne kadar beklersen o kadar güçlü gider. Vazgeçmek için parmağını başladığı yere getir.</p>
  ${ic('kalkan')}<p><b>Kalkanı basılı tut.</b> Hasar azalır. Tam çarpma anında basarsan rakip sersemler.</p>
  ${ic('simsek')}<p><b>Enerjine bak.</b> Atılmak ve kalkan enerji harcar. Enerjin biterse topacın durur. Sinideki şimşek enerji, artı zırh verir.</p>
  ${ic('kupa')}<p><b>${WIN} puana ulaşan kazanır.</b> Zırhını kırarsan 2 puan. Kırmızı eşikten dışarı atarsan ya da enerjisini bitirirsen 1 puan.</p></div>
  <p class="eg">Klavyede: yön tuşlarını basılı tut, bırakınca atılır. Boşluk kalkan, Esc duraklatır.</p><button class="b ana" id="pT">Tamam</button>`, { pT: geri || (() => pen()) });
}
function ayarlar(geri) {
  const s = (k, ad, a, b) => `<div class="ay"><span>${ad}</span><button class="b" id="y_${k}" aria-pressed="${ayar[k]}">${ayar[k] ? a : b}</button></div>`;
  const cevir = k => () => { ayar[k] = !ayar[k]; yaz('ayar', ayar); S.st.calm = !ayar.sars; sesAc(); sesAyar(); ayarlar(geri); };
  pen(`<h2>Ayarlar</h2>${s('ses', 'Ses efektleri', 'Açık', 'Kapalı')}${s('muzik', 'Müzik', 'Açık', 'Kapalı')}${s('sars', 'Ekran sarsıntısı ve parlama', 'Açık', 'Kapalı')}${s('yavas', 'Oyun hızı', 'Yavaş', 'Normal')}
  <button class="b ana" id="pT">Tamam</button><h2 style="font-size:21px;margin-top:8px">Emeği geçenler</h2>
  <p class="eg">İkonlar: Lorc, Delapouite, Skoll ve Guard13007, <a href="https://game-icons.net" target="_blank" rel="noopener">game-icons.net</a> (CC BY 3.0). Yazı tipleri: Pixelify Sans ve Press Start 2P (OFL). Ses efektleri jsfxr, müzik BeepBox ile üretildi. 3B: three.js (MIT). Fikir, Faruk'un (@farukbfx) GYRODASH oyunundan esinlendi.</p>`,
  { y_ses: cevir('ses'), y_muzik: cevir('muzik'), y_sars: cevir('sars'), y_yavas: cevir('yavas'), pT: geri || (() => pen()) });
}
function tekMac() {
  pen(`<h2>Tek maç</h2><p>Rakibin rastgele bir topaçla gelir.</p>${Object.entries(LV).map(([k, v]) => `<button class="b sol" id="lv_${k}"><div>${v[0]}<span>${v[1]}</span></div></button>`).join('')}<button class="b" id="pT">Geri</button>`,
    { ...Object.fromEntries(Object.keys(LV).map(k => ['lv_' + k, () => macBasla({ ad: LV[k][0] + ' rakip', lv: k, b: randomBuild() })])), pT: () => pen() });
}
const turMac = () => macBasla({ ...RAKIP[tur.i], tur: true });
function duraklat() {
  if (!mac || dur || mod === 'bitti' || !$('pen').hidden) return; dur = true; birak();
  const ac2 = () => pen(`<h2>Durakladı</h2><button class="b ana" id="pD">Devam et</button><button class="b" id="pN">Nasıl oynanır</button><button class="b" id="pA">Ayarlar</button><button class="b" id="pC">Maçtan çık</button>`,
    { pD: () => { dur = false; pen(); }, pN: () => nasil(ac2), pA: () => ayarlar(ac2), pC: anaEkran }); ac2();
}
function macBitti() {
  ekran('bitti'); const kaz = skor[0] >= WIN; macSay.n++; yaz('mac', macSay);
  const m = mac, sk = `${skor[0]} - ${skor[1]}`; let sampiyon = false;
  if (kaz && m.tur) { tur.i++; if (tur.i >= RAKIP.length) { tur.i = 0; tur.kupa++; sampiyon = true; } yaz('tur', tur); }
  cal(kaz ? 'odul' : 'patla', 0.8, kaz ? 0.8 : 0.7);
  const ileri = kaz && m.tur && !sampiyon;
  pen(`<h2 style="color:var(--${kaz ? 'ben' : 'rakip'})">${sampiyon ? 'Kupa senin!' : kaz ? 'Kazandın' : m.ad + ' kazandı'}</h2><p>${sampiyon ? `Beş rakibi de yendin. Toplam kupan: ${tur.kupa}.` : `Maç ${sk} bitti.${ileri ? ` Sıradaki rakip: ${RAKIP[tur.i].ad}.` : kaz ? '' : ' Atölyede başka bir halka ya da uç denemek işe yarayabilir.'}`}</p>
  <button class="b ana" id="pB">${ileri ? 'Sıradaki maç' : sampiyon ? 'Ana ekran' : 'Tekrar oyna'}</button>${sampiyon ? '' : '<div class="iki"><button class="b" id="pK">Atölye</button><button class="b" id="pC">Ana ekran</button></div>'}`,
  { pB: () => ileri ? turMac() : sampiyon ? anaEkran() : macBasla(m), ...(sampiyon ? {} : { pK: () => atolye(), pC: anaEkran }) });
}

// ---- Atölye ----
const AD = { bas: 'Başlık', halka: 'Halka', govde: 'Gövde', uc: 'Uç' };
let ayr = 0;
function atolye() { mac = null; dur = false; pen(); topKoy(0); topKoy(1); w = null; slot = null; ekran('atolye'); sergile(); atlCiz(); }
function sergile() { const a = sergi?.a || 0; if (sergi) S.sc.remove(sergi.g); sergi = buildTop(kur, RENK.ben); sergi.a = a; sergi.g.scale.setScalar(2.1); S.sc.add(sergi.g); }
function sec(s, id) { const y = { ...kur, [s]: id }; if (weight(y) > LIMIT) return; kur = y; yaz('kur', kur); sergile(); cal('vur', 0.5, 1.3); S.spray(0, 0, 14, 5, [0xffcf4d, 0xffffff]); atlCiz(); }
function atlCiz() {
  const g = weight(kur), satir = (s, p, o) => `<button class="b sat${o.sec ? ' sec' : ''}" data-s="${s}" data-p="${p.id}" ${o.yok ? 'disabled' : ''}>${o.ad}<span>${o.yok ? 'Ağırlık sınırını aşar' : p.not}</span><em>${p.g} g</em></button>`;
  $('pan').innerHTML = (slot ? PARTS[slot].map(p => satir(slot, p, { ad: p.ad, sec: kur[slot] === p.id, yok: weight({ ...kur, [slot]: p.id }) > LIMIT })).join('') : SLOTS.map(s => satir(s, part(s, kur[s]), { ad: `${AD[s]}: ${part(s, kur[s]).ad}` })).join(''))
    + `<div id="agr"><div><span>Ağırlık (ağır topaç zor savrulur)</span><span>${g} / ${LIMIT} g</span></div><div class="cu" style="display:block"><i style="transform:scaleX(${g / LIMIT})"></i></div></div>`
    + (slot ? '<button class="b ana" id="aTm">Tamam</button>' : '<div class="iki"><button class="b" id="aTk">Tek maç</button><button class="b ana" id="aTr" style="font-size:21px;min-height:52px">Turnuva</button></div>');
  for (const b of $('pan').querySelectorAll('.sat')) b.onclick = () => { cal('dugme'); if (slot) sec(slot, b.dataset.p); else { slot = b.dataset.s; atlCiz(); } };
  if (slot) $('aTm').onclick = () => { slot = null; cal('blok', 0.7); atlCiz(); }; else { $('aTk').onclick = () => { cal('dugme'); tekMac(); }; $('aTr').onclick = () => { cal('basla', 0.4); turMac(); }; }
}
const cikAtl = () => { if (sergi) { S.sc.remove(sergi.g); sergi = null; } };

// ---- Kontroller ----
let jp = null, kp = null; const tus = new Set();
function birak() { jp = kp = null; tus.clear(); Object.assign(el, { aim: false, guard: false, cancel: true, dx: 0, dz: 0 }); $('joy').hidden = true; $('klk').classList.remove('on'); }
const E1 = 1 / sin(0.92);
$('cv').addEventListener('pointerdown', e => { if (!mac || dur || jp || !['say', 'oyna'].includes(mod)) return; jp = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { $('cv').setPointerCapture(e.pointerId); } catch {} const j = $('joy'); j.style.left = e.clientX + 'px'; j.style.top = e.clientY + 'px'; j.firstChild.style.transform = ''; j.hidden = false; });
$('cv').addEventListener('pointermove', e => { if (!jp || e.pointerId !== jp.id) return; const x = e.clientX - jp.x, y = e.clientY - jp.y, l = hypot(x, y), k = min(1, 46 / (l || 1)); $('joy').firstChild.style.transform = `translate(${x * k}px,${y * k}px)`; if (l > 16) { el.aim = true; el.cancel = false; el.dx = x; el.dz = y * E1; } else if (el.aim) { el.aim = false; el.cancel = true; } });
const jbit = iptal => e => { if (!jp || e.pointerId !== jp.id) return; jp = null; $('joy').hidden = true; if (iptal) el.cancel = true; el.aim = false; };
$('cv').addEventListener('pointerup', jbit(false)); $('cv').addEventListener('pointercancel', jbit(true));
const kalk = v => { el.guard = v; $('klk').classList.toggle('on', v); };
$('klk').addEventListener('pointerdown', e => { e.preventDefault(); if (dur) return; kp = e.pointerId; try { $('klk').setPointerCapture(kp); } catch {} kalk(true); });
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) $('klk').addEventListener(t, e => { if (e.pointerId === kp) { kp = null; kalk(false); } });
const YON = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1] };
let yonT = 0;
function yonTus() { let x = 0, z = 0; for (const k of tus) { x += YON[k][0]; z += YON[k][1]; } if (!tus.size) { el.aim = false; return; } if (x || z) { el.cancel = false; el.aim = true; if (performance.now() - yonT > 90 || !(el.dx && el.dz) || (x && z)) { el.dx = x; el.dz = z; } } }
addEventListener('keydown', e => { if (e.code === 'Escape') { if (dur) $('pD')?.click(); else duraklat(); return; } if (!mac || dur || !$('pen').hidden) return; if (YON[e.code]) { e.preventDefault(); tus.add(e.code); yonTus(); } if (e.code === 'Space' || e.key === 'Shift') { e.preventDefault(); kalk(true); } });
addEventListener('keyup', e => { if (tus.delete(e.code)) { yonT = performance.now(); if (tus.size) setTimeout(yonTus, 90); else yonTus(); } if (e.code === 'Space' || e.key === 'Shift') kalk(false); });
addEventListener('pointerdown', sesAc, true); addEventListener('pointerup', sesAc, true); addEventListener('keydown', sesAc, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) { duraklat(); ac?.suspend().catch(() => {}); } else ac?.resume().catch(() => {}); });
for (const x of ['gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(x, e => e.preventDefault());
const tik = (id, f) => { $(id).onclick = () => { cal('dugme'); f(); }; };
tik('bTur', turMac); tik('bAnt', tekMac); tik('bAtl', atolye); tik('bNas', () => nasil()); tik('bAyr', () => ayarlar()); tik('bDur', duraklat);
tik('aGeri', () => { if (slot) { slot = null; atlCiz(); } else { cikAtl(); anaEkran(); } }); tik('aZar', () => { let b; do b = randomBuild(); while (SLOTS.every(s => b[s] === kur[s])); kur = b; yaz('kur', kur); sergile(); S.spray(0, 0, 20, 6, [0xffcf4d, 0xe8573f, 0x4be3c4]); atlCiz(); });

// ---- Olaylar: ses, parçacık, sarsıntı ----
const titre = n => { if (mac && ayar.sars) try { navigator.vibrate?.(n); } catch {} };
function olay(e) {
  const m = !!mac, sar = v => { if (m) S.st.shake = max(S.st.shake, v); }, col = i => i ? RENK.rakip : RENK.ben;
  if (e.k === 'dash') { const p = w.tops[e.i]; if (m) cal('atil', 0.35 + e.pow * 0.3, 0.8 + e.pow * 0.4); S.ring(p.x, p.z, col(e.i), 1.6, 0.25); }
  else if (e.k === 'hit') { if (m) cal('vur', 0.4 + e.f * 0.5, 1.15 - e.f * 0.3); S.spray(e.x, e.z, 10 + e.f * 18 | 0, 11, [0xffffff, 0xffcf4d, 0xff7a4d]); S.ring(e.x, e.z, 0xffffff, 1.5 + e.f * 2); sar(0.35 + e.f * 0.45); donma = max(donma, m ? 0.03 + e.f * 0.05 : 0); if (e.i === 0) titre(30); if (canli[e.i]) canli[e.i].kick = 0.5 * e.f; }
  else if (e.k === 'parry') { if (m) cal('savustur', 0.9); S.ring(e.x, e.z, 0xffffff, 5, 0.4); S.ring(e.x, e.z, col(e.i), 3, 0.3); S.spray(e.x, e.z, 26, 14, [0xffffff, col(e.i)]); if (m) S.st.flash = 0.8; sar(0.6); donma = max(donma, m ? 0.11 : 0); titre([20, 30, 40]); }
  else if (e.k === 'block') { if (m) cal('blok', 0.6); S.ring(e.x, e.z, col(e.i), 1.8); S.spray(e.x, e.z, 7, 7, [0xdfe6ff]); sar(0.25); }
  else if (e.k === 'tik') { if (m) cal('tik', 0.15 + e.f * 0.4); S.spray(e.x, e.z, 4 + e.f * 5 | 0, 6, [0xffcf4d, 0xffffff], 0.3, 0.12); }
  else if (e.k === 'wall') { if (m) cal('duvar', 0.2 + e.f * 0.5); S.spray(e.x, e.z, 4 + e.f * 8 | 0, 7, [0xf0a55c, 0xffcf7a], 0.4, 0.13); sar(e.f * 0.35); }
  else if (e.k === 'guard') { if (m) cal('kalkan', 0.4); }
  else if (e.k === 'charge') { if (m && e.i === 0) cal('hak', 0.22); }
  else if (e.k === 'spawn') S.ring(e.x, e.z, 0xffffff, 2);
  else if (e.k === 'item') { if (m) cal('odul', 0.6, e.kind === 'enerji' ? 1 : 0.85); S.spray(e.x, e.z, 18, 8, [e.kind === 'enerji' ? 0xffd84d : 0xff6b7d, 0xffffff]); S.ring(e.x, e.z, col(e.i), 2.5); }
  else if (e.k === 'over') {
    const l = 1 - e.win, t = canli[l], p = w.tops[l]; bekle = m ? 2.6 : 1.8; patla = 0;
    if (e.how === 'kirildi') { if (m) cal('patla', 1); S.spray(e.x, e.z, 70, 16, [0xffffff, 0xffcf4d, 0xe8573f, col(l)], 1, 0.22); S.ring(e.x, e.z, 0xffffff, 7, 0.5); sar(1); if (m) S.st.flash = 1; if (t) t.fly = Object.values(t.parts).map(q => { const a = random() * PI * 2; return { q, vx: cos(a) * (3 + random() * 5) + p.vx * 0.2, vy: 9 + random() * 7, vz: sin(a) * (3 + random() * 5) + p.vz * 0.2, r: random() * 9 }; }); }
    else if (e.how === 'cikti') { if (m) cal('patla', 0.6, 1.5); sar(0.7); S.spray(e.x, e.z, 24, 9, [0xe85d4a, 0xffcf4d]); if (t) t.out = { vx: p.vx * 0.8, vy: 6, vz: p.vz * 0.8, y: 0, x: p.x, z: p.z }; }
    else { if (m) cal('duvar', 0.6, 0.6); if (t) t.topple = 0; }
    if (m) { hizK = 0.28; skor[e.win] = min(WIN, skor[e.win] + e.pts); mod = 'sonuc'; $('s' + e.win).textContent = skor[e.win]; titre(120); birak();
      const b = e.how === 'kirildi' ? 'KIRILDI!' : e.how === 'cikti' ? 'DIŞARI!' : 'DURDU!'; setTimeout(() => { if (mod === 'sonuc') buyuk(b, `${e.win ? mac.ad + ':' : 'Sana'} ${e.pts} puan`, e.win); }, 250); }
  }
}
function hud(zorla) {
  for (const i of [0, 1]) { const p = w.tops[i], z = $('z' + i), n = $('e' + i); z.firstChild.style.transform = `scaleX(${max(0, p.hp) / 100})`; n.firstChild.style.transform = `scaleX(${max(0, p.en) / 100})`; z.classList.toggle('az', p.hp < 28); n.classList.toggle('az', p.en < 22);
    if (zorla || p._c !== p.ch) { p._c = p.ch; [...$('h' + i).children].forEach((u, k) => u.className = k < p.ch ? 'd' : ''); } }
  $('klk').classList.toggle('yok', w.tops[0].en < 4 || w.tops[0].gCool > 0);
}

// ---- Çizim ----
function topCiz(i, dt, t) {
  const o = canli[i], p = w?.tops[i], mk = S.marks[i]; if (!o || !p) return;
  if (o.fly) { mk.arrow.visible = mk.base.visible = mk.shield.visible = false; for (const f of o.fly) { f.vy -= 24 * dt; f.q.position.x += f.vx * dt; f.q.position.y += f.vy * dt; f.q.position.z += f.vz * dt; f.q.rotation.x += f.r * dt; f.q.rotation.z += f.r * dt; if (f.q.position.y < 0.15) { f.q.position.y = 0.15; f.vy *= -0.4; f.vx *= 0.6; f.vz *= 0.6; f.r *= 0.5; } } return; }
  if (o.out) { mk.arrow.visible = mk.base.visible = mk.shield.visible = false; const q = o.out; q.vy -= 26 * dt; q.x += q.vx * dt; q.z += q.vz * dt; q.y += q.vy * dt; if (q.y < -2.2) { q.y = -2.2; q.vy *= -0.35; q.vx *= 0.6; q.vz *= 0.6; } o.g.position.set(q.x, q.y, q.z); o.spin.rotation.y += 12 * dt; o.spin.rotation.x = min(1.4, o.spin.rotation.x + dt * 3); return; }
  const r = hypot(p.x, p.z), y = yAt(r); o.g.position.set(p.x, y, p.z);
  if (o.topple != null) { o.topple = min(1, o.topple + dt * 1.6); o.spin.rotation.y += (1 - o.topple) * 8 * dt; o.spin.rotation.z = o.topple * 1.25; mk.arrow.visible = mk.shield.visible = false; mk.base.visible = false; return; }
  const hiz = 9 + p.en * 0.14 + (p.dash > 0 ? 14 : 0); o.a += hiz * dt; o.spin.rotation.y = -o.a;
  // Yalpalama: enerji azaldıkça ve darbe alınca artar
  o.kick *= Math.exp(-dt * 4); const wob = 0.05 + (1 - p.en / 100) * 0.2 + o.kick + (p.stun > 0 ? 0.3 : 0), f = t * (p.stun > 0 ? 14 : 7);
  o.g.rotation.x += ((p.vz * 0.018 + sin(f) * wob) - o.g.rotation.x) * min(1, dt * 14); o.g.rotation.z += ((-p.vx * 0.018 + cos(f) * wob) - o.g.rotation.z) * min(1, dt * 14);
  o.spin.visible = !(p.hitT > 0.1 && (t * 30 | 0) % 2);
  mk.base.visible = true; mk.base.position.set(p.x, y + 0.14 + r * 0.035, p.z); mk.base.material.opacity = p.stun > 0 ? 0.3 : 0.9;
  const aim = p.aim && p.charge > 0.02; mk.arrow.visible = p.aim; if (p.aim) { const L = 1.2 + p.charge * 4.2; mk.arrow.position.set(p.x + p.ax * 1.4, y + 0.4, p.z + p.az * 1.4); mk.arrow.rotation.y = -Math.atan2(p.az, p.ax); mk.arrow.scale.set(L, 1, 1.5 + p.charge); mk.arrow.material.opacity = aim ? 0.55 + p.charge * 0.4 : 0.22; }
  mk.shield.visible = p.guard; if (p.guard) { mk.shield.position.set(p.x, y + 0.9, p.z); mk.shield.material.opacity = p.gT < p.st.win ? 0.62 : 0.26; mk.shield.scale.setScalar(p.gT < 0.1 ? 0.7 + p.gT * 3 : 1); }
  if (p.dash > 0 && random() < dt * 90) S.puff(p.x + (random() - 0.5), y + 0.3 + random(), p.z + (random() - 0.5), -p.vx * 0.1, 0.6, -p.vz * 0.1, i ? RENK.rakip : RENK.ben, 0.35, 0.2, 2);
  if (p.stun > 0 && random() < dt * 14) S.puff(p.x + cos(t * 9) * 1.1, y + 2.4, p.z + sin(t * 9) * 1.1, 0, 1, 0, 0xffe27a, 0.4, 0.2, 0);
}
let son = 0, art = 0, zt = 0;
const DT = 1 / 120, BOS = { aim: false, dx: 0, dz: 0, guard: false };
function ilerle(dt) {
  if (w && mod !== 'atolye' && !dur) {
    if (mod === 'say') { const o = Math.ceil(sayac); sayac -= dt; const n = Math.ceil(sayac); if (n !== o || bekle === 0) { bekle = 1; if (n > 0 && n < 4) { buyuk(n); cal('say', 0.5); } if (sayac <= 0) { buyuk('BAŞLA!'); cal('basla', 0.5); mod = 'oyna'; bekle = 0; el.cancel = false; sesAyar(); setTimeout(() => { if (mod === 'oyna') $('buyuk').hidden = true; }, 600); } } }
    else {
      if (hizK < 1 && w.over && bekle < 2) hizK = min(1, hizK + dt * 1.2);
      if (donma > 0) donma -= dt; else {
        art += min(dt, 0.05) * hizK * (mac && ayar.yavas ? 0.75 : 1);
        while (art >= DT) { art -= DT; const g = [botlar[0] ? botlar[0](w, 0, DT) : w.over ? BOS : el, w.over ? BOS : botlar[1](w, 1, DT)]; step(w, DT, g); if (el.cancel && !el.aim) el.cancel = false; for (const e of w.ev) olay(e); w.ev.length = 0; }
      }
      if (w.over && (bekle -= dt) <= 0) { if (!mac) yeniTur(); else if (skor[0] >= WIN || skor[1] >= WIN) { if (mod !== 'bitti') macBitti(); } else turBasla(); }
      if (mac) hud();
    }
    zt += dt; for (const i of [0, 1]) topCiz(i, donma > 0 ? 0 : dt * hizK, zt);
    const it = w.item; S.item.visible = S.itemRing.visible = !!it; if (it) { const y = yAt(hypot(it.x, it.z)); S.item.position.set(it.x, y + 1.2 + sin(zt * 4) * 0.2, it.z); S.item.rotation.y = zt * 2.5; S.bolt.visible = it.kind === 'enerji'; S.hp.visible = !S.bolt.visible; S.itemRing.position.set(it.x, y + 0.15, it.z); S.itemRing.visible = it.t > 2 || (it.t * 6 | 0) % 2 === 0; }
    // Kamera iki topacı izler, yakınsa yaklaşır
    if (mac) { const [a, b] = w.tops, sv = w.over ? w.tops[w.over.win === 0 ? 1 : 0] : null, d = hypot(a.x - b.x, a.z - b.z), W = S.want, oyn = mod === 'oyna' || mod === 'sonuc'; W.k = !oyn ? 1 : 0.86 + min(1, d / 13) * 0.14; const m = oyn ? 0.22 : 0; W.x = ((a.x + b.x) / 2) * m; W.z = ((a.z + b.z) / 2) * m; if (sv && !sv.leaving) { W.k = 0.8; W.x = sv.x * 0.35; W.z = sv.z * 0.35; } }
    else if (mod === 'ana') S.want.az = sin(zt * 0.12) * 0.4;
    if (mac && mod === 'oyna' && ipucu > 0) { ipucu -= dt; $('ip').textContent = 'Sürükle ve bırak: atıl. Kalkana bas: korun.'; } $('ip').style.opacity = mac && ipucu > 0 ? 1 : 0;
  } else if (mod === 'atolye' && sergi) {
    ayr += ((slot ? 1 : 0) - ayr) * min(1, dt * 9); sergi.a += dt * (slot ? 0.8 : 1.6); sergi.spin.rotation.y = sergi.a; sergi.g.position.set(0, -1.15, 0); sergi.explode(ayr, slot); S.item.visible = S.itemRing.visible = false;
    const yt = S.size.w > S.size.h; S.want.y = 0.4 + ayr * 1.6; S.want.dist = (yt ? 14 : 25) + ayr * (yt ? 7 : 12);
  }
  if (!dur) S.effects(donma > 0 ? 0 : dt * hizK); S.camera(dt);
}
function kare(t) { requestAnimationFrame(kare); if (document.hidden) { son = t; return; } const dt = min(0.05, (t - son) / 1000 || 0.016); son = t; ilerle(dt); S.render(); }
anaEkran(); S.camera(0, true); requestAnimationFrame(kare);
navigator.storage?.persist?.().catch(() => {});
try { navigator.serviceWorker?.register('sw.js').catch(() => {}); } catch {}
window.__t = { get d() { return { mod, w, skor, mac, tur, kur, el, dur }; }, S, git(o) { if (o.skor) skor = o.skor; }, ilerle };
