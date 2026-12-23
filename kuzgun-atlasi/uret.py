"""Kuzgun Atlası arazisini üretir: arazi.webp (renk ve ışık) ile yukseklik.bin (yükseklik, su, ağaçlar).
Kıyılar, yerler ve nehirler veri.js'ten okunur. Çalıştırma: python3 uret.py
Gerekenler: numpy, scipy, numba, pillow ve node."""
import gzip, json, subprocess, pathlib
import numpy as np
from numba import njit
from PIL import Image, ImageDraw
from scipy import ndimage as nd

B = pathlib.Path(__file__).parent
V = json.loads(subprocess.check_output(['node', '-e', '''const s=require("fs").readFileSync(process.argv[1],"utf8");
console.log(JSON.stringify(new Function(s+";return{KARA,ADA,BOLGE,NEHIR,KRALYOLU,YER,ORMAN}")()))''', str(B / 'veri.js')]))
X0, Y0, GX, GY = 100, -60, 1900, 1350
W, H = 4096, 2910
rng = np.random.default_rng(7)

def gurultu(w, h, hucre, okt=5, g=.5, sirt=False):
    """Kübik ara değerli çok katmanlı gürültü, hucre dünya birimidir. Yaklaşık -1..1"""
    t = np.zeros((h, w), np.float32); a = 1; top = 0
    for _ in range(okt):
        n = rng.normal(0, .5, (int(GY / hucre) + 5, int(GX / hucre) + 5)).astype(np.float32)
        yy = np.linspace(1, 1 + GY / hucre, h); xx = np.linspace(1, 1 + GX / hucre, w)
        k = nd.map_coordinates(n, np.meshgrid(yy, xx, indexing='ij'), order=3, mode='nearest') if min(w, h) < 1500 else np.asarray(
            Image.fromarray(n).resize((w, h), Image.BICUBIC, box=(1, 1, 1 + GX / hucre, 1 + GY / hucre)))
        t += a * ((1 - 2 * np.abs(k)) if sirt else k); top += a; a *= g; hucre /= 2
    return t / top

ys = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def cizgi(w, h, L):
    """Her noktanın çoklu çizgiye uzaklığı (dünya birimi)"""
    im = Image.new('L', (w, h)); d = ImageDraw.Draw(im); k = w / GX
    d.line([((x - X0) * k, (y - Y0) * k) for x, y in L], fill=1, width=1)
    return nd.distance_transform_edt(np.asarray(im) == 0) / k
def yumusak(L, n=14):
    P = [np.array(L[0], float)] + [np.array(p, float) for p in L] + [np.array(L[-1], float)]; o = []
    for i in range(1, len(P) - 2):
        a, b, c, e = P[i - 1:i + 3]
        for t in np.linspace(0, 1, n, False): o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - e) * t**2 + (3 * b - a - 3 * c + e) * t**3))
    return [tuple(p) for p in o] + [tuple(L[-1])]
def kivrim(L, g=13):
    """Nehre doğal kıvrım verir"""
    P = np.array(yumusak(L)); n = len(P); f = nd.gaussian_filter1d(rng.normal(0, 1, (n, 2)), 2.2, axis=0) * g * np.minimum(1, np.minimum(np.arange(n), 40) / 6)[:, None]
    return [tuple(p) for p in P + f]

# --- Çalışma ızgarası
w, h = 1425, 1013; k = w / GX
gy, gx = np.mgrid[0:h, 0:w].astype(np.float32); wx, wy = gx / k + X0, gy / k + Y0
bx = gurultu(w, h, 70, 6, .62) * 44; by = gurultu(w, h, 70, 6, .62) * 44
yer = [(v[2], v[3], v[4]) for v in V['YER'].values()]
# Limanlar kıyıda kalsın: önemli yerlerin yakınında kıyı daha az bozulur
sakin = .2 + .8 * ys(12, 60, np.min([np.hypot(wx - v[2], wy - v[3]) for v in V['YER'].values() if v[4] == 'sehir' or v[5] < 3], axis=0)); bx *= sakin; by *= sakin
im = Image.new('L', (w, h)); d = ImageDraw.Draw(im)
for p in V['KARA']: d.polygon([((x - X0) * k, (y - Y0) * k) for x, y in p], fill=1)
for x, y, r in V['ADA']: r *= 1.15; d.ellipse([(x - r - X0) * k, (y - r - Y0) * k, (x + r - X0) * k, (y + r - Y0) * k], fill=1)
kara = nd.map_coordinates(np.asarray(im, np.float32), [gy + by * k, gx + bx * k], order=1, mode='nearest') > .5
for x, y, _ in yer: kara |= np.hypot(wx - x + bx * .25, wy - y + by * .25) < 7
duvar = (np.abs(wy - 200) < 9) & (wx > 322) & (wx < 443); kara |= duvar
sdf = (nd.distance_transform_edt(kara) - nd.distance_transform_edt(~kara)) / k

# Sıradağlar: noktalar, genişlik, yükseklik
DAG = [([(285, -40), (288, 40), (296, 100), (318, 160)], 24, 40), ([(462, 10), (455, 70)], 13, 14), ([(272, 305), (300, 322), (335, 338)], 17, 26), ([(445, 245), (490, 285)], 14, 12),
 ([(435, 608), (478, 628), (520, 632), (535, 660)], 21, 42), ([(470, 690), (520, 700)], 13, 18), ([(222, 740), (262, 742), (296, 752), (275, 800), (240, 840)], 19, 26),
 ([(250, 1040), (300, 1032), (360, 1006), (400, 1010), (440, 1035)], 20, 36), ([(330, 1075), (420, 1085)], 15, 14), ([(455, 890), (500, 925)], 13, 11), ([(895, 700), (930, 665), (970, 630)], 21, 30), ([(805, 690), (840, 745), (850, 800)], 15, 11),
 ([(1590, 545), (1625, 640), (1655, 730), (1630, 830), (1600, 900)], 28, 48), ([(1105, 1115), (1112, 1160), (1128, 1200)], 13, 30), ([(1345, 975), (1362, 1040), (1345, 1110)], 17, 22), ([(1200, 905), (1300, 890), (1370, 850)], 14, 11),
 ([(1740, 590), (1800, 680), (1860, 780), (1840, 880)], 26, 34), ([(1840, 1070), (1900, 1100), (1970, 1150)], 24, 38), ([(566, 742), (572, 750)], 7, 20), ([(1125, 560), (1180, 610)], 15, 9)]
sirt = gurultu(w, h, 34, 6, .5, True); fb = gurultu(w, h, 42, 6, .5); uf = gurultu(w, h, 9, 4)
R = np.zeros((h, w), np.float32); dagE = R.copy()
for L, g, a in DAG:
    D = cizgi(w, h, yumusak(L)) + bx * .35 + uf * 3; e = np.exp(-np.maximum(D, 0)**2 / (2 * (g * .62)**2))
    dagE = np.maximum(dagE, e); R = np.maximum(R, a * (e**1.25 * (.52 + .62 * sirt) + e**4 * .25))
ic = ys(0, 26, sdf)
Z = 1.2 * ys(0, 5, sdf) + ic * (2.0 + 2.6 * fb + 1.6 * np.maximum(fb, 0) + .5 * uf) + np.maximum(R, 0) * ys(-1, 13, sdf)
def denize(L):
    """Nehri son yönünde denize ulaşana kadar uzatır"""
    (a, b), (c, e) = L[-2:]; m = np.hypot(c - a, e - b); L = [list(p) for p in L]
    for i in range(0, 90, 3):
        q = [c + (c - a) / m * i, e + (e - b) / m * i]; s = sdf[int((q[1] - Y0) * k), int((q[0] - X0) * k)]
        if s < -2: L.append(q); break
    return L
neh = [kivrim(denize(n)) for n in V['NEHIR']]
nd_ = np.min([cizgi(w, h, n) for n in neh], axis=0); Z = Z * (.22 + .78 * ys(1, 17, nd_))
for x, y, t in yer:
    if t != 'doga': r = np.hypot(wx - x, wy - y); Z = Z + (np.minimum(Z, 5) - Z) * (1 - ys(4, 15, r)) * .85
Z[kara] = np.maximum(Z[kara], .35); Z[~kara] = 0

@njit(cache=False)
def erozyon(Z, n, tohum):
    np.random.seed(tohum); h, w = Z.shape
    for _ in range(n):
        x = np.random.random() * (w - 4) + 1; y = np.random.random() * (h - 4) + 1; dx = dy = 0.; hz = 1.; su = 1.; yuk = 0.
        for _ in range(45):
            i, j = int(y), int(x); u, v = x - j, y - i
            a, b, c, e = Z[i, j], Z[i, j + 1], Z[i + 1, j], Z[i + 1, j + 1]
            if a <= 0: break
            ex = (b - a) * (1 - v) + (e - c) * v; ey = (c - a) * (1 - u) + (e - b) * u
            y0 = a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + e * u * v
            dx = dx * .1 - ex * .9; dy = dy * .1 - ey * .9; m = (dx * dx + dy * dy)**.5
            if m < 1e-7: break
            dx /= m; dy /= m; x += dx; y += dy
            if x < 1 or y < 1 or x > w - 3 or y > h - 3: break
            p, q = int(y), int(x); s, t = x - q, y - p
            f = Z[p, q] * (1 - s) * (1 - t) + Z[p, q + 1] * s * (1 - t) + Z[p + 1, q] * (1 - s) * t + Z[p + 1, q + 1] * s * t - y0
            kap = max(-f, .01) * hz * su * 3.5
            if yuk > kap or f > 0:
                bir = min(f, yuk) if f > 0 else (yuk - kap) * .25; yuk -= bir
                Z[i, j] += bir * (1 - u) * (1 - v); Z[i, j + 1] += bir * u * (1 - v); Z[i + 1, j] += bir * (1 - u) * v; Z[i + 1, j + 1] += bir * u * v
            else:
                al = min((kap - yuk) * .3, -f)
                for oi in range(-1, 3):
                    for oj in range(-1, 3):
                        r = 2.2 - ((oi - v)**2 + (oj - u)**2)**.5
                        if r > 0 and 0 <= i + oi < h and 0 <= j + oj < w: Z[i + oi, j + oj] -= al * r / 14.
                yuk += al
            hz = max(0., hz * hz - f * 4.)**.5; su *= .985
    return Z
Z = erozyon(Z.astype(np.float64), 1100000, 3); Z = nd.gaussian_filter(Z, .55).astype(np.float32)
Z[kara] = np.maximum(Z[kara], .3); Z[~kara] = 0

# --- Tam çözünürlük
bu = lambda a, m=Image.BICUBIC: np.asarray(Image.fromarray(np.asarray(a, np.float32)).resize((W, H), m))
K = W / GX; sd = bu(sdf) + gurultu(W, H, 7, 4) * 1.5; kr = sd > 0
D = bu(dagE); e1 = gurultu(W, H, 11, 6, .6, True); e2 = gurultu(W, H, 5, 4, .6)
Zf = np.maximum(bu(Z), 0); Zf = np.where(kr, np.maximum(Zf, .3) + e1 * (.25 + 2.6 * D * np.clip(Zf / 14, 0, 1)) + e2 * .22, 0)
yG, xG = np.mgrid[0:H, 0:W].astype(np.float32); xG = xG / K + X0; yG = yG / K + Y0
genis = gurultu(W, H, 90, 5); orta = gurultu(W, H, 22, 5); ince = gurultu(W, H, 3, 3)

RENK = dict(otesi='#dfe5e8', kuzey='#8f9a80', vadi='#83985f', nehir='#7d9a52', demir='#7f857a', bati='#a89a5b', tac='#9aa35a', menzil='#8cab45', firtina='#6b8a4c', dorne='#d0a066',
 ozgur='#a0a765', dothrak='#b3b05c', valirya='#5a4a47', korfez='#c29d68', lhazar='#a7a868', col='#b96a48', qarth='#d8b981', dogu='#8a8478')
rgb = lambda s: np.array([int(s[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255
sw_, sh_ = 1024, 728; sy, sx = np.mgrid[0:sh_, 0:sw_].astype(np.float32); sx = sx / sw_ * GX + X0 + np.asarray(Image.fromarray(orta).resize((sw_, sh_))) * 34; sy = sy / sh_ * GY + Y0 + np.asarray(Image.fromarray(genis).resize((sw_, sh_))) * 34
ad = list(V['BOLGE']); U = np.stack([np.min([np.hypot(sx - s[0], sy - s[1]) for s in V['BOLGE'][b][2]], axis=0) for b in ad])
P = np.exp(-(U - U.min(0)) / 13); P /= P.sum(0)
A = np.tensordot(P, np.stack([rgb(RENK[b]) for b in ad]), (0, 0)); pay = lambda b: bu(P[ad.index(b)], Image.BILINEAR)
C = np.stack([bu(A[..., i], Image.BILINEAR) for i in range(3)], -1)
C *= (1 + .16 * genis + .16 * orta + .09 * ince)[..., None]; C += (np.array([.05, .02, -.03]) * orta[..., None])
def kar(C, renk, m): return C + (np.asarray(renk, np.float32) - C) * np.clip(m, 0, 1)[..., None]
gyz, gxz = np.gradient(Zf, 1 / K); egim = np.hypot(gxz, gyz)
kaya = ys(.55, 1.15, egim + .25 * orta) * .9
sicak = np.clip(pay('dorne') + pay('col') + pay('korfez') + pay('qarth'), 0, 1)[..., None]
C = C + ((rgb('#857a70') * (1 - sicak) + rgb('#a5694a') * sicak) * (1 + .22 * e1[..., None]) - C) * kaya[..., None]
kuz = ys(330, 150, yG + 40 * orta); karS = np.where(yG < 700, 12 + 14 * ys(200, 700, yG), 27 + 40 * sicak[..., 0])
C = kar(C, rgb('#eef3f6'), ys(-2, 5, Zf - karS + 5 * e1) * (1 - .55 * ys(1.2, 2.6, egim))); C = kar(C, rgb('#e4eaee'), kuz * .9 * (1 - .7 * kaya)); C = kar(C, rgb('#dfe6ea'), ys(.12, .5, genis + orta * .8) * ys(520, 300, yG) * .5)
lav = pay('valirya') * ys(.62, .8, gurultu(W, H, 16, 4, .5, True)) * ys(1.5, 0, egim); C = kar(C, rgb('#e2592b'), lav * .8)

# Ormanlar
OR = [([(330, 88), (380, 95), (430, 100), (440, 140), (405, 172), (350, 180)], 21), ([(250, 365), (285, 368), (318, 352), (300, 395)], 22), ([(445, 845), (490, 858), (520, 855)], 15), ([(505, 955), (540, 975), (550, 955)], 17), ([(1000, 735), (1045, 715), (1100, 690), (1080, 740)], 27),
 ([(300, 680), (345, 668)], 12), ([(425, 262), (465, 305)], 15), ([(545, 655), (560, 675)], 8), ([(230, 870), (260, 885)], 11), ([(355, 880), (385, 905)], 11), ([(860, 590), (900, 610)], 16), ([(810, 860), (840, 885)], 12), ([(1740, 950), (1790, 1000)], 20), ([(1420, 610), (1460, 590)], 12), ([(385, 565), (360, 590)], 9), ([(330, 455), (360, 480)], 9)]
orm = np.zeros((h, w), np.float32)
for L, g in OR: orm = np.maximum(orm, 1 - ys(g * .55, g, cizgi(w, h, L) + bx * .3 + uf * 6))
orm *= ys(2, 6, sdf) * ys(1.5, 4, nd_) * (1 - ys(9, 15, Z)); kyol = yumusak(V['KRALYOLU']); yolD = cizgi(w, h, kyol); orm *= ys(1.5, 4, yolD)
for x, y, _ in yer: orm *= ys(6, 10, np.hypot(wx - x, wy - y))
orF = bu(orm, Image.BILINEAR); C = kar(C, rgb('#3f5535') * .5 + np.array([.1, .1, .1]) * 0 + rgb('#3f5535') * .5, orF * (.72 + .2 * ince)); C = kar(C, rgb('#c9d3d6'), orF * kuz * .35)

# Kral yolu ve nehirler
def serit(L, en, bas=1.):
    S = 1; m = Image.new('L', (W, H)); dr = ImageDraw.Draw(m); n = len(L)
    for i in range(n - 1):
        g = en * K * (bas + (1 - bas) * min(1, i / n * 1.6)); a, b = L[i], L[i + 1]
        p = [((q[0] - X0) * K, (q[1] - Y0) * K) for q in (a, b)]; dr.line(p, fill=255, width=max(2, round(g))); r = g / 2; dr.ellipse([p[1][0] - r, p[1][1] - r, p[1][0] + r, p[1][1] + r], fill=255)
    return nd.gaussian_filter(np.asarray(m, np.float32) / 255, .8)
C = C.mean(-1, keepdims=True) * .3 + C * .7  # doygunluğu kıs
C = kar(C, rgb('#c9b48a'), serit(kyol, 1.3) * .75 * kr)
kiyi = 1 - ys(.4, 2.6, sd); C = kar(C, rgb('#cdbb90'), kiyi * .7 * (1 - kaya) * (1 - kuz * .6))

# Işık: kuzeybatıdan, yumuşak gölge ve çukur kararması
n = np.stack([-gxz * .85, -gyz * .85, np.ones_like(Zf)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True); L_ = np.array([-.58, -.5, .64]); L_ /= np.linalg.norm(L_)
isik = np.clip(n @ L_, 0, 1); gol = np.zeros_like(Zf)
for i in range(1, 26):
    s = i * 1.1 * (1 + i * .05); ox, oy = int(round(.76 * s * K)), int(round(.65 * s * K)); q = np.zeros_like(Zf); q[oy:, ox:] = Zf[:-oy or None, :-ox or None]; gol = np.maximum(gol, ys(0, 2.4, q - Zf - s * .62))
gol = nd.gaussian_filter(gol, 1.6); cuk = np.clip((nd.gaussian_filter(Zf, 5 * K) - Zf) / 12, -.25, .5)
G = (.42 + .92 * isik) * (1 - .42 * gol) * (1 - .6 * cuk)
C = C * G[..., None] * (np.array([1.03, 1., .95]) * (1 - gol[..., None] * .5) + np.array([.92, .98, 1.12]) * gol[..., None] * .5)
nehM = np.max([serit(n_, 2.3, .4) for n_ in neh], axis=0); C = kar(C, rgb('#3f7f92') * .85, nehM * .92 * kr)
# Deniz: kıyıda açık, uzakta koyu
der = np.clip(-sd, 0, None); den = np.zeros_like(C); den[:] = rgb('#1c3a4b'); den = kar(den, rgb('#2c5f6e'), np.exp(-der / 24) * (1 + .3 * orta)); den = kar(den, rgb('#6a9c96'), np.exp(-der / 4) * .55); den *= (1 + .07 * genis + .05 * orta)[..., None]
C = np.where(kr[..., None], C, den); C = kar(C, rgb('#24332f'), np.exp(-(sd / .55)**2) * .5)
Image.fromarray((np.clip(C, 0, 1)**.96 * 255).astype(np.uint8)).save(B / 'arazi.webp', quality=80, method=6)

# Yükseklik ızgarası: 2 birim aralık, 0..80 → uint16, satır içi fark. Ardından ağaçlar: x, y, boy
gw, gh = GX // 2 + 1, GY // 2 + 1
Q = nd.map_coordinates(nd.gaussian_filter(Zf, 1.6), np.meshgrid(np.linspace(0, H - 1, gh), np.linspace(0, W - 1, gw), indexing='ij'), order=1)
q = np.round(np.clip(Q, 0, 80) * 50).astype(np.int32); f = np.diff(q, axis=1, prepend=0).astype('<i2')
T = []; ag = rng.random((1500000, 2)) * [GX, GY]
o = nd.map_coordinates(orm, [ag[:, 1] * k, ag[:, 0] * k], order=1); seyrek = np.clip(nd.map_coordinates(fb, [ag[:, 1] * k, ag[:, 0] * k], order=1), 0, 1) * .006
yy = ag[:, 1] + Y0; xx = ag[:, 0] + X0; m = nd.map_coordinates(Z, [ag[:, 1] * k, ag[:, 0] * k], order=1); s2 = nd.map_coordinates(sdf, [ag[:, 1] * k, ag[:, 0] * k], order=1)
kurak = nd.map_coordinates(sicak[::4, ::4, 0], [ag[:, 1] * K / 4, ag[:, 0] * K / 4], order=1) + nd.map_coordinates(pay('valirya')[::4, ::4] + pay('dothrak')[::4, ::4], [ag[:, 1] * K / 4, ag[:, 0] * K / 4], order=1)
sec = (rng.random(len(ag)) < np.where(o > .25, o, seyrek * (kurak < .4))) & (s2 > 3) & (m < 13); ag = ag[sec]; print('ağaç', len(ag), 'azami yükseklik', Zf.max())
t = np.stack([ag[:, 0] * 30, ag[:, 1] * 30, rng.uniform(.7, 1.3, len(ag)) * 1000], 1).astype('<u2')
t = t[np.lexsort((t[:, 0] // 3000, t[:, 1] // 3000))]
(B / 'yukseklik.bin').write_bytes(gzip.compress(f.tobytes() + t.tobytes(), 9, mtime=0))
