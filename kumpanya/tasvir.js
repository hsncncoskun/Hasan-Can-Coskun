// Gölge Kumpanyası: deri tasvirler. Parçalar bir kez çizilir, sonra eklemlerinden döndürülür.
const { PI, sin, cos } = Math, KON = '#1c0f0b', ISIK = '#fff4cf';
let g;
// ---- Küçük çizim dili ----
const F = (d, c, w = 2.4) => { const p = new Path2D(d); g.fillStyle = c; g.fill(p); if (w) { g.lineWidth = w; g.strokeStyle = KON; g.stroke(p); } };
const L = (d, w = 2, c = KON) => { g.lineWidth = w; g.strokeStyle = c; g.stroke(new Path2D(d)); };
const O = (x, y, r, c, w = 2) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c; g.fill(); if (w) { g.lineWidth = w; g.strokeStyle = KON; g.stroke(); } };
const E = (x, y, a, b, r, c, w = 2) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fillStyle = c; g.fill(); if (w) { g.lineWidth = w; g.strokeStyle = KON; g.stroke(); } };
// Nevregân delikleri: ışık buradan geçer
const H = (pts, r = 1.5) => { g.fillStyle = ISIK; for (const [x, y] of pts) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } };
const sira = (x0, y0, x1, y1, n, r) => H(Array.from({ length: n }, (_, i) => [x0 + (x1 - x0) * i / (n - 1), y0 + (y1 - y0) * i / (n - 1)]), r);
const cember = (x, y, R, n, r) => H(Array.from({ length: n }, (_, i) => [x + cos(i / n * PI * 2) * R, y + sin(i / n * PI * 2) * R]), r);
const cicek = (x, y, r, c, m = '#ffd45a') => { for (let i = 0; i < 6; i++) O(x + cos(i / 6 * PI * 2) * r, y + sin(i / 6 * PI * 2) * r, r * 0.58, c, 1.2); O(x, y, r * 0.5, m, 1.2); };
const goz = (x, y, s = 1) => { F(`M${x - 8 * s} ${y + 1} Q${x} ${y - 7 * s} ${x + 9 * s} ${y} Q${x} ${y + 6 * s} ${x - 8 * s} ${y + 1}Z`, '#fffaf0', 1.6); O(x + 2 * s, y, 2.9 * s, KON, 0); H([[x + 3 * s, y - 1 * s]], 0.9 * s); };

const TEN = '#e9b27c', KIR = '#c8322b', LAC = '#2b4c9b', YES = '#2f8a54', SAR = '#f2ae2e', MOR = '#7a3f92', TUR = '#1f9a98', KAH = '#8a5230', PEM = '#e06a86';
// Yandan yüz: sağa bakar, eksen boyun
const yuz = (ten = TEN, bur = 0) => { F(`M-9 8 L-10 -8 C-24 -14 -24 -46 -2 -50 C14 -52 20 -44 20 -36 L${31 + bur} -22 Q${30 + bur} -16 21 -17 L24 -11 L20 -8 L21 -3 Q14 4 7 3 L8 8Z`, ten); L(`M18 -9 L24 -11`, 1.6); goz(9, -31); };
const kas = (d = 'M0 -42 Q9 -47 19 -41', w = 3.4) => L(d, w);
const pabuc = (c, x = 0) => F(`M${x - 8} 46 L${x + 9} 46 Q${x + 20} 50 ${x + 27} 41 Q${x + 29} 58 ${x + 16} 60 L${x - 9} 60Z`, c);
const bacak = (c, c2, kiv = 0) => { F(`M-10 -4 L10 -4 L${11 + kiv} 47 L${-9 + kiv} 47Z`, c); if (c2) for (let y = 8; y < 44; y += 13) L(`M${-9 + kiv * y / 47} ${y} L${10 + kiv * y / 47} ${y}`, 4, c2); pabuc(KIR, kiv); };
const elde = (a, f) => { g.save(); g.translate(2, 42); g.rotate(a); f(); g.restore(); };
const kol = (c, el = TEN, u = 40) => { F(`M-8 -6 Q0 -12 9 -5 L8 ${u - 6} L-6 ${u - 6}Z`, c); F(`M-7 ${u - 9} L9 ${u - 9} L9 ${u - 2} L-7 ${u - 2}Z`, SAR, 1.8); F(`M-5 ${u - 2} L7 ${u - 2} Q11 ${u + 8} 3 ${u + 11} Q-6 ${u + 9} -5 ${u - 2}Z`, el); };
const cuppe = (c, on, k = 0, h = 66) => { F(`M${-21 - k} 6 L${-18 - k * 0.6} ${-h + 8} Q0 ${-h - 8} ${17 + k * 0.6} ${-h + 8} L${22 + k} 6 Q0 13 ${-21 - k} 6Z`, c); F(`M4 ${-h - 1} L${14 + k * 0.4} ${-h + 5} L${17 + k} 8 L2 9Z`, on, 1.8); };
const kusak = (c, k = 0, y = -8) => { F(`M${-21 - k} ${y} L${21 + k} ${y} L${22 + k} ${y + 12} L${-21 - k} ${y + 12}Z`, c, 2); sira(-15 - k, y + 6, 15 + k, y + 6, 6, 1.4); };
const etek = (c, c2, w = 26, u = 62) => { F(`M-20 -4 L20 -4 L${w} ${u} Q0 ${u + 9} ${-w} ${u}Z`, c); F(`M${-w + 3} ${u - 13} Q0 ${u - 5} ${w - 3} ${u - 13} L${w} ${u} Q0 ${u + 9} ${-w} ${u}Z`, c2, 1.8); sira(-w + 8, u - 4, w - 8, u - 4, 7, 1.7); };

// Parça: [ad, üst parça, bağ x, bağ y, kutu(x0,y0,x1,y1), çizim, önde mi]
// Ayak y=0, yukarı eksi
const P = (ad, ust, x, y, kutu, ciz) => ({ ad, ust, x, y, kutu, ciz });
const insan = (o) => { const k = o.k || 0, by = o.bel ?? -64, om = o.h || 66; return [
  P('arka', 'govde', -9, -om + 12, [-60, -70, 60, 90], o.arka || (() => kol(o.kolr || o.r, o.ten))),
  ...(o.etek ? [P('etek', null, 0, by, [-50, -12, 50, 80], o.etek)] : [P('b1', null, -8, by, [-30, -10, 46, 70], o.b1 || (() => bacak(o.sal, o.sal2, -3))), P('b2', null, 8, by, [-30, -10, 46, 70], o.b2 || (() => bacak(o.sal, o.sal2, 3)))]),
  P('govde', null, 0, by, [-75, -100, 75, 40], () => { cuppe(o.r, o.on, k, om); o.sus?.(); kusak(o.kus, k); o.ust?.(); }),
  P('bas', 'govde', 1, -om - 2, [-62, -125, 70, 40], () => { o.arkasac?.(); yuz(o.ten, o.bur); o.bas(); }),
  P('kol', 'govde', 6, -om + 13, [-90, -130, 130, 130], () => { o.alet?.(); kol(o.kolr || o.r, o.ten); o.alet2?.(); }),
]; };
const biyik = (c = KON) => F('M13 -15 Q22 -20 31 -13 Q24 -9 16 -11Z', c, 1.4);
const sakal = (c, u = 26) => F(`M-6 -14 Q6 -8 22 -8 Q24 ${u - 16} 8 ${u} Q-8 ${u - 14} -6 -14Z`, c);

const KUKLA = {
  fitil: () => insan({ r: KIR, on: SAR, sal: LAC, kus: YES, sus: () => { sira(-12, -50, -14, -14, 5, 1.7); cicek(-6, -32, 4.6, SAR, KIR); },
    bas: () => { kas(); F('M-24 -40 Q-2 -52 22 -41 L20 -48 L8 -96 Q2 -104 -4 -96 L-23 -48Z', SAR); F('M-25 -40 Q-2 -53 23 -40 L23 -47 Q-2 -60 -25 -47Z', KIR, 2); sira(-13, -56, 11, -56, 5, 1.7); O(0, -78, 3.4, ISIK, 1.2); L('M2 -100 Q12 -108 5 -116', 3); },
    alet: () => elde(0.95, () => { L('M-4 46 L10 -92', 6); L('M-4 46 L10 -92', 3, KAH); L('M10 -92 Q30 -104 34 -84', 3); g.translate(-16, -12); F('M40 -70 L60 -70 L64 -44 L36 -44Z', '#ffd977'); F('M38 -72 L62 -72 L54 -82 L46 -82Z', KIR); F('M35 -45 L65 -45 L60 -37 L40 -37Z', KIR); F('M50 -47 Q41 -54 50 -66 Q59 -54 50 -47Z', '#ff8a2b', 1.4); L('M43 -70 L41 -45 M57 -70 L59 -45', 1.6); }) }),
  suzul: () => insan({ bel: -70, h: 60, r: TUR, on: PEM, sal: '#f6e3b4', sal2: PEM, kus: SAR, ten: '#d99a68', sus: () => { for (const y of [-46, -32, -18]) H([[-11, y], [-6, y + 7]], 1.8); },
    b1: () => bacak('#f6e3b4', PEM, -10), b2: () => bacak('#f6e3b4', TUR, 8),
    arkasac: () => { F('M-14 -44 Q-40 -44 -48 -20 Q-54 -4 -44 8 Q-42 -14 -28 -20 Q-18 -24 -14 -14Z', KON, 1); },
    bas: () => { F('M-23 -30 C-26 -56 6 -62 20 -42 Q8 -48 -6 -42 Q-14 -36 -14 -20Z', KON, 1); kas(); F('M-24 -36 Q0 -54 22 -42 L22 -36 Q0 -46 -23 -29Z', PEM, 1.8); F('M-8 -48 Q-22 -78 -2 -98 Q10 -76 -2 -48Z', TUR); F('M-6 -50 Q-12 -72 -2 -86 Q4 -70 -3 -50Z', SAR, 1.4); L('M-2 -96 L-5 -50', 1.4); O(-14, -12, 3.4, SAR, 1.4); },
    arka: () => { kol(TUR, '#d99a68'); F('M2 50 Q26 34 44 56 Q24 62 2 50Z', PEM); },
    alet: () => { for (let i = 0; i < 6; i++) { g.save(); g.translate(2, 44); g.rotate(-0.2 + i * 0.3); F('M0 0 L56 -9 Q62 0 56 9Z', i % 2 ? SAR : KIR, 1.8); sira(30, 0, 50, 0, 3, 1.7); g.restore(); } } }),
  gumbur: () => insan({ k: 15, bel: -56, h: 74, r: LAC, on: '#f3dfae', sal: KIR, kus: KIR, bur: 3, sus: () => { cicek(-20, -46, 5, SAR, KIR); cicek(-22, -26, 5, SAR, KIR); },
    ust: () => { L('M-22 -62 L34 -8', 5); L('M-22 -62 L34 -8', 2, KAH); E(34, -14, 27, 34, 0.12, KAH, 2.6); E(39, -14, 21, 30, 0.12, '#fbeecb', 2.4); cember(39, -14, 17, 12, 1.5); cicek(39, -14, 6, KIR, SAR); L('M10 -36 L20 6 M12 8 L24 -40', 2); },
    bas: () => { kas('M-1 -42 Q9 -50 20 -41', 5); biyik(); F('M10 -13 Q0 -8 -4 -16 Q4 -20 16 -16Z', KON, 1); F('M-28 -40 Q-34 -66 -2 -70 Q32 -68 26 -40 Q0 -52 -28 -40Z', '#f7ecd0'); L('M-26 -46 Q0 -62 25 -50 M-28 -54 Q-6 -72 20 -62', 2); F('M-10 -68 Q0 -84 10 -68Z', KIR); H([[-14, -50], [0, -55], [14, -51]], 1.8); },
    alet: () => elde(1, () => { L('M-6 8 L34 -40', 8); L('M-6 8 L34 -40', 4.4, KAH); O(38, -45, 12, KIR, 2.4); cember(38, -45, 7, 7, 1.4); }) }),
  nakis: () => insan({ bel: -62, h: 68, r: MOR, on: '#f0d7a0', kus: TUR, bur: 4, kolr: MOR, etek: () => { etek(MOR, SAR, 28); L('M4 0 L8 50', 2); for (const y of [12, 28]) { cicek(-11, y, 4, SAR, KIR); } },
    sus: () => { cicek(-9, -44, 4.6, SAR, KIR); cicek(-10, -24, 4.6, SAR, KIR); sira(8, -54, 11, -14, 6, 1.5); },
    bas: () => { sakal('#f7f1e2', 32); L('M4 0 Q6 10 7 20 M12 -2 Q14 8 11 16', 1.6); biyik('#f7f1e2'); kas('M0 -42 Q10 -50 22 -40', 4.4); F('M-23 -41 L-19 -92 Q2 -102 20 -92 L23 -41 Q0 -52 -23 -41Z', '#f3e2b6'); F('M-26 -40 Q0 -54 25 -40 L24 -52 Q0 -66 -25 -52Z', '#fffaf0'); for (const x of [-10, 0, 10]) L(`M${x} -60 L${x * 0.9} -93`, 1.8); cicek(1, -76, 4, KIR); },
    arka: () => { F('M-2 44 Q18 34 32 48 Q28 62 36 74 Q18 68 4 76 Q8 60 -2 44Z', PEM); sira(10, 54, 26, 54, 4, 1.6); kol(MOR); },
    alet: () => elde(0.7, () => { L('M0 -26 L0 78', 7); L('M0 -26 L0 78', 3.4, KAH); F('M-10 -26 Q0 -44 13 -30 L9 -22 Q1 -30 -4 -20Z', KAH); }) }),
  sumak: () => insan({ bel: -62, h: 62, r: YES, on: PEM, kus: SAR, ten: '#dfa06a', kolr: YES, etek: () => { etek(KIR, YES, 30); for (const [x, y] of [[-10, 14], [8, 12], [-14, 34], [2, 32], [15, 34]]) cicek(x, y, 3.6, '#ffd0c0', SAR); },
    arka: () => { F('M-46 -8 Q-24 -16 -4 -6 L-10 40 L-38 40Z', KAH); for (let y = 2; y < 38; y += 9) L(`M-43 ${y} Q-24 ${y + 4} -7 ${y}`, 1.8); F('M-44 -8 Q-52 -30 -36 -34 Q-32 -18 -30 -12Z', YES); F('M-30 -12 Q-34 -40 -16 -38 Q-14 -22 -18 -10Z', '#6fb04a'); cicek(-24, -32, 5, PEM); cicek(-40, -26, 4.4, SAR, KIR); },
    sus: () => { sira(-12, -50, -14, -16, 5, 1.7); },
    bas: () => { kas(); F('M22 -44 C14 -64 -30 -62 -28 -24 Q-30 2 -16 14 Q-12 -2 -13 -18 Q-12 -38 22 -44Z', PEM); sira(-20, -40, -20, -6, 5, 1.7); cicek(-6, -52, 5.4, '#fffaf0', KIR); cicek(8, -52, 4.6, SAR, KIR); O(14, -15, 3.6, '#e07a5a', 0); O(-10, -10, 3, SAR, 1.4); },
    alet: () => { L('M2 46 L22 62 M2 46 L38 60', 2.2); F('M16 62 L44 62 Q46 84 30 86 Q14 84 16 62Z', SAR); F('M18 62 Q30 44 42 62Z', KIR); sira(21, 72, 39, 72, 4, 2); L('M30 48 Q22 34 32 24 Q42 12 32 0', 3, '#9a7a8a'); } }),
  pul: () => [
    P('kuyruk', null, -4, -40, [-90, -40, 60, 50], () => { F('M-18 -22 C-26 14 34 12 30 26 C24 40 -40 38 -62 22 C-78 8 -70 -10 -58 -12 C-64 2 -48 14 -24 16 C-4 18 -46 -4 -20 -30Z', TUR); for (const [x, y] of [[-10, 0], [2, 14], [16, 24], [-2, 30], [-20, 28], [-38, 24], [-54, 14]]) E(x, y, 5, 3.6, 0.4, SAR, 1.4); L('M-58 -12 L-66 -26 M-58 -12 L-52 -26', 3); }),
    ...insan({ bel: -58, h: 62, r: TUR, on: SAR, kus: MOR, ten: '#d9b07c', kolr: MOR, etek: () => { F('M-20 -4 L20 -4 Q24 16 10 26 Q-14 24 -20 -4Z', TUR); for (const [x, y] of [[-8, 4], [4, 4], [-2, 13], [10, 12]]) E(x, y, 4.6, 3.4, 0, SAR, 1.3); },
      sus: () => { for (let y = -48; y < -12; y += 12) for (const x of [-12, -4]) E(x, y, 4, 3, 0, SAR, 1.3); },
      arkasac: () => { F('M-10 -46 Q-44 -44 -36 -2 Q-34 22 -46 34 Q-18 34 -14 0Z', KON, 1); sira(-28, -22, -30, 20, 5, 1.5); },
      bas: () => { F('M-23 -30 C-24 -58 8 -60 20 -42 Q4 -46 -10 -34 L-14 -16Z', KON, 1); kas(); F('M-24 -44 L-26 -72 L-12 -58 L-4 -84 L6 -59 L20 -72 L22 -43 Q0 -56 -24 -44Z', SAR); O(-4, -84, 4, KIR, 1.6); O(-26, -72, 3.4, TUR, 1.6); O(20, -72, 3.4, TUR, 1.6); cember(-2, -57, 4, 6, 1.1); O(-9, -10, 4, KIR, 1.6); },
      alet: () => { L('M2 46 L18 30', 5); O(30, 16, 19, SAR, 2.4); O(30, 16, 13, '#dff4ff', 2); cember(30, 16, 16, 12, 1.2); L('M23 18 L33 8 M28 22 L37 13', 2, '#9ccbe0'); } })],
  tekgoz: () => insan({ k: 21, bel: -50, h: 86, r: KAH, on: '#d8b070', sal: YES, kus: SAR, ten: '#c99a5e', kolr: '#c99a5e', sus: () => { F('M-38 -76 Q-20 -96 8 -88 L0 -58 L-14 -66 L-22 -50 L-30 -62 L-40 -48Z', '#e8d3a0'); H([[-20, -76], [-10, -78], [-28, -68]], 1.8); L('M-26 -30 L-14 -30 M-20 -36 L-20 -24', 2.4); },
    ust: () => {}, bas: () => { E(6, -30, 17, 13, 0, '#fffaf0', 2.6); O(11, -30, 7, TUR, 2); O(12, -30, 3.4, KON, 0); H([[14, -32]], 1.4); L('M-12 -44 Q8 -56 26 -42', 6); F('M-22 -44 Q-24 -70 -8 -58 Q-4 -76 6 -60 Q18 -70 20 -46 Q0 -54 -22 -44Z', KON, 1); F('M18 -10 L22 -4 L25 -11Z', '#fffaf0', 1.2); F('M-22 -40 Q-38 -52 -34 -72 Q-22 -62 -14 -52Z', '#efe0b8'); F('M-8 -8 Q6 6 20 -4 Q14 16 0 12 Q-10 6 -8 -8Z', KON, 1); },
    alet: () => { g.translate(16, 12); F('M-4 50 L4 38 L64 -34 Q84 -46 88 -24 Q86 -8 70 -6 L10 56Z', KAH); for (const [x, y] of [[62, -22], [74, -30], [74, -14]]) F(`M${x - 4} ${y + 3} L${x + 9} ${y - 9} L${x + 4} ${y + 5}Z`, '#efe0b8', 1.4); } }),
  nefes: () => insan({ bel: -46, h: 52, r: '#7fa8e0', on: '#fffaf0', sal: LAC, kus: PEM, b1: () => { g.scale(0.82, 0.76); bacak(LAC, null, -3); }, b2: () => { g.scale(0.82, 0.76); bacak(LAC, null, 3); }, sus: () => sira(-12, -38, -14, -14, 4, 1.8),
    bas: () => { O(17, -15, 6, '#f08a7a', 0); kas(); F('M22 -44 C10 -60 -6 -58 -12 -54 C-26 -70 -52 -62 -60 -70 C-56 -54 -40 -48 -34 -44 C-48 -42 -56 -34 -62 -36 C-52 -22 -34 -24 -22 -24 L-16 -34 Q0 -46 22 -44Z', '#e8f0ff'); L('M-50 -64 Q-30 -56 -14 -46 M-52 -34 Q-36 -34 -22 -38', 1.8, '#5a78b8'); O(26, -10, 3.4, KON, 0); },
    alet: () => elde(1, () => { L('M-2 10 L12 -50', 4); g.translate(-8, -30); for (let i = 0; i < 4; i++) { g.save(); g.translate(20, -22); g.rotate(i * PI / 2); F('M0 0 L20 -4 L15 -18Z', [KIR, SAR, TUR, PEM][i], 1.8); g.restore(); } O(20, -22, 3.4, SAR, 1.4); }) }),
};

// ---- Yaratıklar ----
const guve = (b) => { const a = b ? '#7a3f52' : '#b98a5a', c = b ? '#d98a3a' : '#e8cf9a', y = b ? -118 : -92; return [
  P('kanat2', null, -2, y, [-110, -110, 40, 90], () => { F('M0 0 C-24 -62 -86 -78 -98 -46 C-104 -18 -60 4 0 6Z', a); F('M0 4 C-40 8 -84 30 -66 58 C-44 76 -8 40 0 8Z', c); O(-60, -36, 13, SAR, 2); O(-60, -36, 6, KIR, 1.6); O(-44, 38, 8, KIR, 1.8); sira(-88, -56, -40, -62, 6, 2); sira(-66, 56, -30, 50, 4, 1.8); }),
  P('govde', null, 0, y, [-60, -70, 60, 80], () => { F('M-12 -14 Q14 -22 16 2 Q14 44 -4 62 Q-20 40 -14 0Z', b ? KIR : KAH); for (let i = 0; i < 4; i++) L(`M${-14 + i} ${8 + i * 11} Q0 ${14 + i * 11} ${14 - i * 2} ${7 + i * 11}`, 2); O(14, -24, 16, c, 2.4); goz(18, -26, 1); L('M12 -39 Q14 -58 32 -60 M18 -38 Q26 -50 42 -46', 2.6); O(33, -60, 3, SAR, 1.4); O(43, -46, 3, SAR, 1.4); F('M26 -16 L34 -10 L25 -9Z', KIR, 1.4); if (b) { F('M0 -36 L-4 -56 L8 -46 L16 -62 L20 -44 L28 -52 L26 -36Z', SAR); H([[8, -42], [18, -42]], 1.6); } }),
  P('kanat1', null, 4, y, [-110, -110, 40, 90], () => { F('M0 0 C-14 -70 -72 -96 -90 -62 C-98 -30 -50 0 0 6Z', c); F('M0 4 C-30 14 -66 44 -46 66 C-24 78 0 40 0 8Z', a); O(-52, -46, 14, KIR, 2); O(-52, -46, 7, ISIK, 1.6); sira(-80, -68, -34, -72, 6, 2.2); O(-28, 44, 7, SAR, 1.8); })]; };
const fare = () => [
  P('kuyruk', null, -40, -26, [-80, -60, 20, 30], () => { L('M4 4 C-24 10 -30 -24 -52 -14 C-66 -8 -62 -34 -54 -40', 8); L('M4 4 C-24 10 -30 -24 -52 -14 C-66 -8 -62 -34 -54 -40', 4, PEM); }),
  P('b1', null, -22, -18, [-20, -10, 30, 30], () => F('M-8 -8 L8 -8 L8 8 Q18 10 16 18 L-8 18Z', '#7d6a72')), P('b2', null, 20, -18, [-20, -10, 30, 30], () => F('M-8 -8 L8 -8 L8 8 Q18 10 16 18 L-8 18Z', '#7d6a72')),
  P('govde', null, 0, -20, [-70, -80, 60, 20], () => { F('M-46 6 Q-56 -50 -10 -56 Q34 -54 38 -14 L34 6Z', '#9d8892'); F('M-34 -34 Q-12 -58 16 -44 L12 -16 Q-12 -26 -34 -14Z', KIR); sira(-26, -34, 10, -40, 5, 1.8); sira(-28, -20, 8, -24, 5, 1.8); }),
  P('bas', null, 32, -44, [-40, -60, 60, 40], () => { O(-10, -26, 16, '#9d8892', 2.4); O(-10, -26, 9, PEM, 1.8); F('M-18 -14 Q4 -34 24 -10 L46 6 Q42 14 20 16 L-12 18 Q-26 6 -18 -14Z', '#b7a2ab'); O(8, -20, 12, '#9d8892', 2.2); goz(16, -5, 0.9); O(46, 7, 4.4, KIR, 1.6); F('M28 15 L30 24 L35 14Z', '#fffaf0', 1.4); L('M34 6 L56 -4 M36 10 L58 12', 1.6); })];
const igne = () => [
  P('ip', null, -6, -150, [-70, -40, 40, 160], () => { L('M8 0 C-40 -24 -56 30 -26 50 C2 70 -50 90 -34 128', 5); L('M8 0 C-40 -24 -56 30 -26 50 C2 70 -50 90 -34 128', 2.6, KIR); }),
  P('govde', null, 0, 0, [-40, -190, 50, 10], () => { F('M0 0 L-9 -120 Q-14 -172 4 -178 Q20 -172 13 -120Z', '#c9d3e4'); E(3, -156, 4.4, 11, 0, ISIK, 2); goz(5, -112, 0.9); L('M-6 -122 L12 -118', 3.4); L('M2 -98 Q8 -94 11 -99', 2.2); L('M-3 -84 L-2 -20', 2, '#8a97b4'); }),
  P('kol', 'govde', 6, -88, [-20, -20, 60, 40], () => { L('M0 0 L20 12 L40 -2', 6); L('M0 0 L20 12 L40 -2', 3, '#c9d3e4'); O(42, -3, 5, SAR, 1.6); })];
const makas = b => { const m = b ? '#a7776a' : '#b7c3d8', s = b ? KIR : LAC, bic = (yn) => () => { F(yn > 0 ? 'M-9 2 L14 -10 L112 -10 Q104 6 12 14Z' : 'M-9 -2 L14 10 L112 10 Q104 -8 12 -14Z', m); L(yn > 0 ? 'M16 6 L96 -5' : 'M16 -6 L96 5', 1.8); if (b) for (const [x, y] of [[40, 0], [62, -1], [80, 1]]) O(x, y, 2.6, KAH, 0); F(yn > 0 ? 'M8 -8 L-34 18 L-28 28 L12 12Z' : 'M8 8 L-34 -18 L-28 -28 L12 -12Z', s); O(-48, yn * 28, 22, s, 2.6); O(-48, yn * 28, 12, ISIK, 2); cember(-48, yn * 28, 17, 10, 1.4); }; const y = b ? -92 : -78; return [
  P('bacak', null, -24, y + 34, [-50, -10, 60, 70], () => { L(`M-10 0 L-18 ${-y - 40} M18 -6 L22 ${-y - 40}`, 7); for (const x of [-18, 22]) F(`M${x - 6} ${-y - 44} L${x + 6} ${-y - 44} Q${x + 18} ${-y - 44} ${x + 18} ${-y - 34} L${x - 6} ${-y - 34}Z`, KIR); }),
  P('alt', null, 0, y, [-80, -40, 122, 60], bic(1)), P('ust', null, 0, y, [-80, -60, 122, 40], bic(-1)),
  P('goz', null, 0, y, [-30, -40, 50, 30], () => { O(0, 0, 9, SAR, 2.2); if (b) { F('M8 -34 L34 -34 L32 -14 L12 -14Z', KON, 1); L('M-8 -40 L42 -28', 3); } else { goz(18, -20, 1.1); L('M8 -34 L30 -28', 4); } })]; };
const damla = b => { const c = b ? '#4d7f78' : '#6aa79a', c2 = b ? '#9cc06a' : '#a8cf9a', k = b ? 1.0 : 1; return [
  P('kol2', null, -34, -50, [-50, -20, 30, 70], () => F('M10 -8 C-20 -14 -40 10 -36 44 C-34 56 -22 54 -20 42 C-18 24 -6 16 12 14Z', c)),
  P('govde', null, 0, 0, [-90, -170, 90, 12], () => { g.scale(k, k); F('M-54 0 C-66 -46 -40 -78 -22 -104 C-12 -122 2 -132 8 -150 C14 -126 34 -108 44 -82 C60 -50 64 -30 56 0 C40 8 28 -4 14 2 C0 10 -14 -4 -26 2 C-36 8 -46 6 -54 0Z', c); F('M-36 -10 C-44 -44 -24 -66 -12 -82 C-20 -54 -18 -30 -8 -8 Q-22 0 -36 -10Z', c2, 1.6); for (const [x, y, r] of [[34, -30, 7], [40, -52, 4.6], [22, -16, 5]]) O(x, y, r, ISIK, 1.8); goz(8, -78, 1.25); goz(34, -76, 1); L('M-4 -92 L16 -96 M28 -94 L42 -88', 4); F('M4 -52 Q22 -66 40 -50 Q34 -36 22 -40 Q10 -36 4 -52Z', KON, 1.4); H([[14, -50], [28, -50]], 2.6); if (b) { for (let i = 0; i < 5; i++) { g.save(); g.translate(2, -122); g.rotate(-1.3 + i * 0.65); F('M0 0 Q-12 -22 0 -42 Q12 -22 0 0Z', PEM); g.restore(); } O(2, -124, 7, SAR, 1.8); } }),
  P('kol', null, 36, -52, [-20, -30, 80, 70], () => { F('M-10 -10 C20 -18 46 0 44 32 C44 48 30 48 28 34 C26 18 12 14 -8 14Z', c); L('M36 42 L36 52', 4, c); })]; };
const esinti = b => { const c = b ? '#8c86cf' : '#a9c4ee', d = b ? '#5b539e' : '#6d8fc9'; return [
  P('kuyruk', null, -30, -70, [-110, -80, 60, 80], () => { F('M20 -34 C-30 -60 -84 -44 -96 -18 C-70 -30 -46 -24 -34 -12 C-62 -14 -90 6 -92 30 C-70 12 -40 14 -24 20 C-44 30 -52 46 -46 62 C-28 40 10 40 26 30Z', d); L('M-70 -34 C-44 -40 -16 -30 4 -18 M-70 12 C-44 0 -16 8 6 10', 2.4, ISIK); }),
  P('govde', null, 0, -72, [-60, -80, 80, 70], () => { F('M-38 6 C-46 -42 -4 -60 26 -46 C54 -32 56 8 34 28 C12 48 -30 42 -38 6Z', c); L('M-20 20 C-34 -4 -16 -34 10 -30 C28 -26 26 -4 10 -4', 3, d); goz(28, -20, 1.2); L('M14 -38 L40 -32', 4.6); O(30, 6, 10, '#f3b2b8', 1.8); O(50, 6, 6, KON, 0); sira(-24, 26, 14, 36, 5, 1.8); if (b) { F('M-34 -26 Q-30 -76 14 -74 Q46 -70 42 -38 Q6 -62 -34 -26Z', '#fffaf0'); L('M-26 -38 Q8 -70 40 -48', 2.2); O(12, -66, 7, KIR, 2); } }),
  P('kol', null, 52, -66, [-10, -40, 80, 40], () => { L('M0 0 C20 -14 34 4 52 -8 M2 10 C22 4 34 20 56 10', 5, d); L('M0 0 C20 -14 34 4 52 -8 M2 10 C22 4 34 20 56 10', 2, '#fffaf0'); })]; };
const kurum = () => [
  P('b1', null, -14, -22, [-14, -8, 24, 30], () => { L('M0 -4 L-3 18 L8 20', 5); }), P('b2', null, 16, -22, [-14, -8, 24, 30], () => { L('M0 -4 L3 18 L14 20', 5); }),
  P('govde', null, 0, -60, [-70, -70, 70, 60], () => { let d = ''; for (let i = 0; i < 32; i++) { const a = i / 32 * PI * 2, r = i % 2 ? 36 : 52 + (i * 7 % 9); d += (i ? 'L' : 'M') + (cos(a) * r).toFixed(1) + ' ' + (sin(a) * r).toFixed(1); } F(d + 'Z', '#4a3436'); cember(0, 0, 28, 9, 1.6); O(-2, -10, 11, '#ffca5a', 2); O(22, -10, 9, '#ffca5a', 2); O(1, -9, 4, KON, 0); O(25, -9, 3.6, KON, 0); F('M-8 12 L0 18 L8 12 L16 18 L26 11 Q18 30 6 28 Q-6 26 -8 12Z', KIR, 1.8); })];
const ufleyen = () => [
  P('kol2', null, -44, -96, [-90, -40, 40, 100], () => { F('M14 -18 C-26 -22 -58 6 -60 44 L-72 70 L-56 62 L-54 82 L-42 64 L-32 78 L-32 50 C-28 26 -8 18 16 18Z', '#3f2f4a'); }),
  P('govde', null, 0, 0, [-110, -120, 110, 12], () => { F('M-84 0 C-92 -56 -60 -104 -20 -112 L30 -112 C66 -100 82 -52 78 0 L60 -12 L44 2 L26 -12 L8 3 L-10 -12 L-28 3 L-46 -12 L-62 3Z', '#4a3656'); for (const [x, y] of [[-46, -44], [-16, -56], [18, -52], [48, -38]]) cicek(x, y, 6, '#8d5a6a', SAR); sira(-66, -20, 62, -20, 11, 2); }),
  P('bas', null, 4, -128, [-100, -120, 110, 80], () => { F('M-30 -40 C-60 -110 -10 -108 2 -84 C10 -116 52 -108 40 -70 C70 -86 84 -50 58 -34Z', '#2d2036'); F('M-52 6 C-66 -52 -14 -78 26 -64 C52 -56 62 -34 60 -20 L82 0 L64 8 C64 40 30 58 -8 52 C-34 48 -48 30 -52 6Z', '#8f86a8'); O(28, 14, 25, '#b98a9c', 2.2); cember(28, 14, 17, 10, 1.8); goz(28, -30, 1.9); L('M2 -50 Q26 -62 52 -40', 7); O(68, 20, 9, KON, 0); L('M-30 -8 Q-36 14 -22 28', 3); O(-30, 4, 9, '#8f86a8', 2.2); H([[-30, 18]], 3); }),
  P('kol', null, 52, -88, [-30, -50, 120, 80], () => { F('M-14 -16 C24 -26 58 -6 70 18 L92 14 L80 28 L96 40 L78 42 L80 58 L64 46 C44 38 16 24 -10 20Z', '#574064'); sira(4, 0, 52, 18, 5, 2); })];
Object.assign(KUKLA, { guve: () => guve(), guveana: () => guve(1), fare, igne, makas: () => makas(), kormakas: () => makas(1), damla: () => damla(), rutubet: () => damla(1), esinti: () => esinti(), kasirga: () => esinti(1), kurum, ufleyen });
export const BOY = { guve: 0.8, fare: 0.95, igne: 0.8, makas: 0.85, damla: 0.86, esinti: 0.95, kurum: 0.98, guveana: 1.2, kormakas: 1.12, rutubet: 1.28, kasirga: 1.5, ufleyen: 1.12, tekgoz: 1.02, suzul: 0.96 };

// ---- Hazırlama ve çizim ----
const hazir = new Map();
export function tasvir(id, olcek, isli) {
  const k = id + '|' + olcek.toFixed(2) + (isli ? '*' : ''); if (hazir.has(k)) return hazir.get(k);
  if (hazir.size > 90) hazir.clear();
  const ps = KUKLA[id]().map(p => {
    const [x0, y0, x1, y1] = p.kutu, c = document.createElement('canvas'); c.width = Math.ceil((x1 - x0) * olcek); c.height = Math.ceil((y1 - y0) * olcek);
    g = c.getContext('2d'); g.scale(olcek, olcek); g.translate(-x0, -y0); g.lineJoin = g.lineCap = 'round'; g.save(); p.ciz(); g.restore();
    // Kandil ışığı deriyi ısıtır
    { const y = document.createElement('canvas'); y.width = c.width; y.height = c.height; const q = y.getContext('2d'); q.drawImage(c, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#ffedc6'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(y, 0, 0); g.globalCompositeOperation = 'source-over'; }
    if (isli) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(46,28,30,.74)'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over'; }
    return { ...p, c };
  });
  hazir.set(k, ps); return ps;
}
// poz: parça adı -> açı
export function ciz(ctx, ps, olcek, x, y, s, yon, poz, egim = 0, alfa = 1) {
  const yer = {}; ctx.save(); ctx.translate(x, y); ctx.scale(s * yon, s); ctx.rotate(egim); ctx.globalAlpha = alfa;
  const taban = ctx.getTransform();
  for (const p of ps) yer[p.ad] = p;
  const git = p => { if (p.ust) git(yer[p.ust]); ctx.translate(p.x, p.y); const a = poz[p.ad]; if (a) ctx.rotate(a); if (poz[p.ad + 'S']) ctx.scale(poz[p.ad + 'S'], 1); };
  for (const p of ps) { ctx.setTransform(taban); git(p); ctx.drawImage(p.c, p.kutu[0], p.kutu[1], p.c.width / olcek, p.c.height / olcek); }
  ctx.restore();
}
export const VAR = Object.keys(KUKLA);

export const DURUS = { fitil: { kol: -0.95, arka: 0.15 }, suzul: { kol: -0.5, arka: 0.7 }, gumbur: { kol: -1, arka: -0.5 }, nakis: { kol: -0.7, arka: 0.5 }, sumak: { kol: -0.5, arka: 0 }, pul: { kol: -0.45, arka: 0.3 }, tekgoz: { kol: -0.5, arka: 0.25 }, nefes: { kol: -1, arka: 0.3 } };

// ---- Dekor: her perdenin göstermeliği. W x H birimlik alana, taban çizgisi H ----
export function dekor(ctx, n, W, H) {
  g = ctx; g.save(); g.lineJoin = g.lineCap = 'round'; const k = Math.min(W / 420, H / 330, 1.5), S = (x, y, s, f) => { g.save(); g.translate(x, y); g.scale(s * k, s * k); f(); g.restore(); };
  const kemer = (c, d) => { F('M-46 0 L-46 -96 Q-46 -150 0 -168 Q46 -150 46 -96 L46 0Z', c); F('M-30 0 L-30 -92 Q-30 -130 0 -146 Q30 -130 30 -92 L30 0Z', d); cember(0, -104, 38, 0, 2); sira(-38, -10, -38, -96, 8, 2); sira(38, -10, 38, -96, 8, 2); };
  const servi = c => { F('M0 0 L0 -20', KAH); F('M-4 0 L4 0 L4 -20 L-4 -20Z', KAH); F('M0 -190 C30 -120 34 -50 0 -18 C-34 -50 -30 -120 0 -190Z', c); for (let i = 0; i < 6; i++) L(`M0 ${-40 - i * 22} L${-14 + i} ${-54 - i * 22} M0 ${-40 - i * 22} L${14 - i} ${-54 - i * 22}`, 2); };
  if (n === 0) { for (const x of [0.12, 0.37, 0.63, 0.88]) S(W * x, H, 1.08, () => kemer('#c98a5a', '#f2cf96')); S(W * 0.5, H, 0.9, () => { F('M-34 0 L-34 -34 L34 -34 L34 0Z', '#9fb0c0'); L('M-34 -17 L34 -17 M-10 -34 L-10 -17 M12 -17 L12 0', 2); L('M-28 -34 L-28 -92 L28 -92 L28 -34', 6, KAH); L('M0 -92 L0 -56', 2); F('M-9 -58 L9 -58 L7 -42 L-7 -42Z', KIR); }); }
  if (n === 1) { for (const [x, a, b] of [[0.14, KIR, '#fff0d0'], [0.5, LAC, '#fff0d0'], [0.86, YES, '#fff0d0']]) S(W * x, H, 1.12, () => { F('M-54 0 L-54 -100 L54 -100 L54 0Z', '#d9a878'); F('M-46 -4 L-46 -40 L46 -40 L46 -4Z', KAH); for (let i = 0; i < 6; i++) F(`M${-60 + i * 20} -128 L${-40 + i * 20} -128 L${-38 + i * 20} -92 Q${-49 + i * 20} -80 ${-60 + i * 20} -92Z`, i % 2 ? a : b, 1.8); for (let i = 0; i < 4; i++) O(-33 + i * 22, -48, 9, [SAR, PEM, YES, MOR][i], 1.8); }); for (const x of [0.32, 0.68]) S(W * x, H * 0.18, 1, () => { L('M0 -60 L0 0', 2); F('M-14 6 Q0 -10 14 6 Q18 26 0 36 Q-18 26 -14 6Z', SAR); sira(-8, 14, 8, 14, 3, 2); }); }
  if (n === 2) { S(W * 0.5, H * 0.34, 1, () => { O(0, 0, 44, '#fffbe6', 2.4); O(-12, -8, 8, '#eadfb0', 0); O(14, 12, 6, '#eadfb0', 0); }); for (let i = 0; i < 15; i++) S(W * (0.02 + i / 14 * 0.96), H, 0.8 + (i * 7 % 5) * 0.1, () => { const u = 100 + (i * 37 % 60); if (Math.abs(i - 7) > 2) { L(`M0 0 Q${i % 2 ? 8 : -8} ${-u / 2} 2 ${-u}`, 4, '#5f7a3c'); F(`M-3 ${-u - 22} L7 ${-u - 22} L6 ${-u + 4} L-2 ${-u + 4}Z`, KAH, 1.6); F(`M0 ${-u * 0.3} Q${i % 2 ? 26 : -26} ${-u * 0.6} ${i % 2 ? 22 : -22} ${-u * 0.8} Q${i % 2 ? 8 : -8} ${-u * 0.5} 0 ${-u * 0.3}Z`, '#7f9c4a', 1.4); } }); for (let i = 0; i < 4; i++) L(`M${W * 0.06} ${H - 6 - i * 9} q14 -7 28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0`, 2, '#4f8a94'); }
  if (n === 3) { S(W * 0.24, H, 1.25, () => { F('M-110 0 L-44 -136 L-20 -104 L20 -182 L110 0Z', '#8d8ec4'); F('M20 -182 L-2 -138 L14 -146 L24 -132 L42 -140Z', '#fffaf0', 1.6); }); S(W * 0.8, H, 1.2, () => { F('M-100 0 L-20 -164 L14 -110 L40 -138 L110 0Z', '#a89ad0'); F('M-20 -164 L-38 -126 L-22 -132 L-8 -120 L-2 -136Z', '#fffaf0', 1.6); }); S(W * 0.52, H, 1, () => { L('M0 0 C-6 -40 20 -60 14 -96 M10 -62 C34 -74 44 -70 62 -80 M14 -92 C30 -112 50 -108 70 -120', 8, KAH); for (const [x, y] of [[62, -80], [74, -120], [46, -112], [40, -72]]) E(x, y, 14, 7, -0.3, '#7fa05a', 1.6); }); for (const [x, y] of [[0.2, 0.2], [0.66, 0.14]]) S(W * x, H * y, 1, () => L('M-40 0 C-20 -16 10 -10 20 0 C28 10 14 18 8 8 M-52 14 L30 14', 3, '#6f7ab8')); }
  if (n === 4) { S(W * 0.5, H, 1.15, () => { F('M-70 0 L-54 -190 L54 -190 L70 0Z', '#a5674f'); for (let y = 0; y < 4; y++) for (const x of [-26, 26]) F(`M${x - 11} ${-24 - y * 44} L${x - 11} ${-44 - y * 44} Q${x} ${-60 - y * 44} ${x + 11} ${-44 - y * 44} L${x + 11} ${-24 - y * 44}Z`, y % 2 ? '#3a2430' : '#f3c06a', 1.8); L('M-66 -46 L66 -46 M-62 -92 L62 -92 M-58 -138 L58 -138', 3); F('M-64 -190 L64 -190 L52 -208 L-52 -208Z', KIR); F('M-22 -208 Q-34 -234 0 -262 Q34 -234 22 -208Z', '#5a4648'); L('M0 -214 L0 -230', 3); }); for (const x of [0.13, 0.87]) S(W * x, H, 1, () => servi('#5c4a52')); }
  g.restore();
}
