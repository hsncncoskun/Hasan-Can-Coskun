"""Araziden harita dosyaları: yerleri oturtur; nehir, yol, sınır, orman, renk ve yolculuk hatlarını çıkarır.
Kullanım: CIKTI=<ara klasör> python doku.py <veri.json>   Çıktı: ../harita/{yuk,cizgi,ortu}.png, renk.webp, harita.json"""
import os, sys, json, heapq, numpy as np
from numba import njit
from PIL import Image
from scipy.ndimage import gaussian_filter, zoom, distance_transform_edt, map_coordinates, label
from scipy.spatial import cKDTree
C = os.environ['CIKTI']; V = json.load(open(sys.argv[1])); O = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'harita'); os.makedirs(O, exist_ok=True)
z = np.load(C + '/arazi.npz'); h = z['h'].astype('f8'); A = z['A'].astype('f8'); al = z['al']; N = 1024; B = 1000 / N; CEK = -14.0; rg = np.random.default_rng(5)
Y, X = np.mgrid[0:N, 0:N]
def gur(f, ok=5, p=.55):
    s = np.zeros((N, N)); a = 1; t = 0
    for i in range(ok):
        k = min(int(f * 2 ** i), 700); g = rg.standard_normal((k + 4, k + 4)); s += a * map_coordinates(g, [Y / N * k + 1, X / N * k + 1], order=1 if k > 300 else 3); t += a * a; a *= p
    return s / t ** .5
# Kıyının altında kalmış iç çukurlar göl değil, kara olsun; küçük sığlıkları doldur
lab, n = label(h <= 0); boy = np.bincount(lab.ravel()); kucuk = (lab > 0) & (boy[lab] < 5200) & (lab != lab[2, 2]); h = np.where(kucuk, 1.0 + np.abs(gaussian_filter(h, 2)) * .25, h); h = np.where(kucuk, gaussian_filter(h, 2), h)
lab, n = label(h > 0); boy = np.bincount(lab.ravel()); h = np.where((lab > 0) & (boy[lab] < 60), -1.5, h)
gy, gx = np.gradient(h, B); egim = np.hypot(gx, gy); kd = distance_transform_edt(h > 0) * B; dd = distance_transform_edt(h <= 0) * B
# Yerler
yer = {}
for k, ad, tur, x, y, hane, on, _ in V['YERLER']:
    i, j = x / B, y / B; R = 26; j0, j1, i0, i1 = [int(np.clip(v, 0, N)) for v in (j - R, j + R, i - R, i + R)]
    H, E, D = h[j0:j1, i0:i1], egim[j0:j1, i0:i1], kd[j0:j1, i0:i1]; u = np.hypot(Y[j0:j1, i0:i1] - j, X[j0:j1, i0:i1] - i)
    if tur == 'batik': c = u * .12 + E * 5 + np.where((H < -2.2) & (H > CEK + 2.5), 0, 1e3)
    else: c = u * .13 + E * (3 if tur in ('kale', 'maden', 'tapinak') else 7) + np.where(H > .9, 0, 1e3) + (np.abs(D - 5) * .25 if tur in ('fener',) else np.maximum(0, 5 - D) * .6)
    for q in yer.values(): c = c + np.where(np.hypot(X[j0:j1, i0:i1] * B - q[0], Y[j0:j1, i0:i1] * B - q[1]) < 9, 50, 0)
    m = np.unravel_index(np.argmin(c), c.shape); yer[k] = [(i0 + m[1]) * B, (j0 + m[0]) * B]
    if c[m] > 40: print('!! yer oturmadı', k, c[m])
# Yerleşim tabanlarını düzelt
for k, ad, tur, *_ in V['YERLER']:
    x, y = yer[k]; u = np.hypot(X * B - x, Y * B - y); r = 5 if tur == 'baskent' else 3.2; w = np.exp(-(u / r) ** 4); j, i = int(y / B), int(x / B); h = h * (1 - w) + max(h[j, i], 1.6 if tur != 'batik' else -99) * w
gy, gx = np.gradient(h, B); egim = np.hypot(gx, gy)
# Nehirler: akış ağacını kaynaktan denize izle, yumuşat
ESIK = 420; al2 = al.reshape(N, N); nehir = []; gor = np.zeros(N * N, bool); hr, Ar = h.ravel(), A.ravel(); ust = np.zeros(N * N, bool); r = np.where((Ar > ESIK) & (hr > .3))[0]; ust[al[r]] = True
for k in sorted([k for k in r if not ust[k]], key=lambda k: -Ar[k]) :
    yol = []
    while k >= 0 and hr[k] > -1.2:
        yol.append(k)
        if gor[k]: break
        gor[k] = True; k = al[k]
    if len(yol) < 22: continue
    p = np.array([[k % N, k // N] for k in yol], 'f8'); g = np.sqrt(Ar[yol]); m = np.stack([gaussian_filter(p[:, 0], 3, mode='nearest'), gaussian_filter(p[:, 1], 3, mode='nearest')], 1); m[0], m[-1] = p[0], p[-1]
    nehir.append((m, np.clip(gaussian_filter(g, 4) * .013, .28, 1.9)))
print('nehir', len(nehir))
def sik(p, w, ad=.25):
    u = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; t = np.arange(0, u[-1], ad); return np.stack([np.interp(t, u, p[:, 0]), np.interp(t, u, p[:, 1])], 1), np.interp(t, u, w)
def sdf(cizgiler, es=8.0):
    P = np.concatenate([sik(p, w)[0] for p, w in cizgiler]); W = np.concatenate([sik(p, w)[1] for p, w in cizgiler]); u, k = cKDTree(P).query(np.stack([X.ravel(), Y.ravel()], 1), k=6, distance_upper_bound=es + 3, workers=2); k = np.where(k == len(P), 0, k); return np.clip((u - W[k]).min(1), -2, es - 2).reshape(N, N)
nS = sdf(nehir)
# Yatak: nehir yatağını hafifçe oy
h = h - np.clip(.9 - np.maximum(nS, 0) * .5, 0, 1) * np.clip(h / 3, 0, 1) * .8
# En ucuz yol
@njit(cache=True)
def dijkstra(mal, bas, bit):
    N = mal.shape[0]; u = np.full(N * N, np.inf); on = np.full(N * N, -1, np.int64); q = [(0.0, bas)]; u[bas] = 0
    while len(q):
        v, k = heapq.heappop(q)
        if v > u[k]: continue
        if k == bit: break
        j, i = k // N, k % N
        for dj in (-1, 0, 1):
            for di in (-1, 0, 1):
                a, b = j + dj, i + di
                if (dj or di) and 0 <= a < N and 0 <= b < N:
                    w = v + (mal[j, i] + mal[a, b]) * .5 * (1.4142 if dj and di else 1.0)
                    if w < u[a * N + b]: u[a * N + b] = w; on[a * N + b] = k; heapq.heappush(q, (w, a * N + b))
    return u, on
ix = lambda k: int(yer[k][1] / B) * N + int(yer[k][0] / B)
su = np.where((nS < 0) & (h > .4), 5, 0); mk = np.where(h > .4, 1 + egim * 3.2 + h * .02 + su, 60); mq = np.where(h > CEK + 1, 1 + egim * 4 + np.where(h > .4, .5, 0), 80); derin = distance_transform_edt(h < -2.0); mg = np.where(h < -1.5, 1 + 5 * np.exp(-derin / 5), 90)
def hat(a, b, m):
    u, on = dijkstra(m, ix(a), ix(b)); k = ix(b); p = [k]
    while on[k] >= 0: k = on[k]; p.append(k)
    p = np.array([[k % N, k // N] for k in p[::-1]], 'f8'); s = np.stack([gaussian_filter(p[:, 0], 3.2, mode='nearest'), gaussian_filter(p[:, 1], 3.2, mode='nearest')], 1); s[0], s[-1] = p[0], p[-1]; return s
YOL = 'skarnvik-eldhollow eldhollow-hraldmark hraldmark-jorunsgap hraldmark-varnpass varnpass-ostrand jorunsgap-fennick fennick-ravelin fennick-ysmere ysmere-bellamere ysmere-aldermoss aldermoss-maristow ysmere-maristow fennick-withyend varnpass-dzhal dzhal-zephyrun varnpass-tamarisk tamarisk-aruunkapi tamarisk-sarokhan sarokhan-kheled zephyrun-tamarisk kheled-lorne lorne-vessany vessany-thornwick thornwick-ambry vessany-petrel vessany-velmaar velmaar-kelbarra ambry-azmaret azmaret-kelbarra azmaret-ishkara ishkara-sulmara kelbarra-tarsine sulmara-ombra tarsine-ombra meridane-caldmoor meridane-orrelin quillon-harrow'.split()
yollar = []; mk2 = mk.copy()
for q in YOL:
    p = hat(*q.split('-'), mk2); yollar.append((p, np.full(len(p), .22)))
    i = p.round().astype(int); mk2[i[:, 1], i[:, 0]] *= .45
batik = [(hat(a, b, mq), None) for a, b in [q.split('-') for q in 'jorunsgap-ithriel ithriel-vaelnhal vaelnhal-meridane meridane-oldmaronne oldmaronne-aruunkapi vaelnhal-garden garden-sunkenroad sunkenroad-azmaret bellamere-vaelnhal garden-hulks'.split()]]; batik = [(p, np.full(len(p), .3)) for p, _ in batik]
yS, bS = sdf(yollar), sdf(batik)
# Yolculuklar
hatlar = {}
for j in V['YOLCULUKLAR']:
    m = {'kara': mk2, 'kuru': np.where(h > .4, mk2 + .6, mq), 'gemi': np.where((h <= 0) | True, mg, 0)}[j['yol']]; tum, dur = [], []
    for (a, _), (b, _) in zip(j['duraklar'][:-1], j['duraklar'][1:]):
        p = hat(a, b, m); dur.append(len(tum)); tum += [[round(float(x * B), 1), round(float(y * B), 1)] for x, y in p[::3]] + [[round(v, 1) for v in yer[b]]]
    dur.append(len(tum) - 1); hatlar[j['id']] = {'p': tum, 'd': dur}
# Hanelerin toprağı: dağ ve nehir pahalı, sınırlar doğal
@njit(cache=True)
def topraklar(mal, tohum, kim):
    N = mal.shape[0]; u = np.full(N * N, np.inf); s = np.full(N * N, -1, np.int64); q = [(0.0, tohum[0])]; q.pop()
    for a in range(len(tohum)): u[tohum[a]] = 0; s[tohum[a]] = kim[a]; heapq.heappush(q, (0.0, tohum[a]))
    while len(q):
        v, k = heapq.heappop(q)
        if v > u[k]: continue
        j, i = k // N, k % N
        for dj, di in ((0, 1), (1, 0), (0, -1), (-1, 0)):
            a, b = j + dj, i + di
            if 0 <= a < N and 0 <= b < N:
                w = v + mal[a, b]
                if w < u[a * N + b]: u[a * N + b] = w; s[a * N + b] = s[k]; heapq.heappush(q, (w, a * N + b))
    return s
H = list(V['HANELER']); ts = [(ix(r[0]), H.index(r[5])) for r in V['YERLER'] if r[2] != 'batik']; ty = topraklar(np.where(h > 0, 1 + egim * 3 + np.where(nS < .5, 9, 0), 14), np.array([a for a, _ in ts]), np.array([b for _, b in ts])).reshape(N, N)
yum = np.stack([gaussian_filter((ty == i).astype('f8'), 3) for i in range(len(H))]); ty = yum.argmax(0); sn = np.zeros((N, N), bool); sn[:, 1:] |= ty[:, 1:] != ty[:, :-1]; sn[1:] |= ty[1:] != ty[:-1]; sS = np.clip(distance_transform_edt(~sn) - .6, -2, 6); sS = gaussian_filter(sS, .7)
# İklim ve orman
nem = gaussian_filter(np.where(h <= 0, 1.0, 0), 45) * .6 + np.exp(-np.maximum(nS, 0) / 5) * .25 + gur(7) * .16; en = Y / N; sicak = np.clip((en - .08) * 1.25, 0, 1) - np.clip(h, 0, 90) * .0075 + gur(9) * .03
leke = lambda cx, cy, rx, ry: np.exp(-(((X * B - cx) / rx) ** 2 + ((Y * B - cy) / ry) ** 2) ** 2)
istek = 1.25 * leke(825, 520, 95, 75) + .95 * leke(255, 400, 60, 60) + .8 * leke(190, 555, 60, 45) + .8 * leke(330, 270, 90, 40) + .75 * leke(560, 265, 60, 30) + .8 * leke(700, 215, 55, 28) + .5 * leke(170, 750, 60, 25) + .45 * leke(720, 640, 50, 40) + .5 * leke(700, 780, 50, 30)
cam = np.clip((istek + gur(26, 5) * .38 + nem * .2 - .52) * 3, 0, 1) * np.clip((h - .8) / 1.5, 0, 1) * np.clip((.85 - egim) * 4, 0, 1) * np.clip((48 - h) / 10, 0, 1) * np.clip((np.minimum(np.minimum(nS, yS) - .4, 1.5)), 0, 1)
for k in yer: cam *= 1 - np.exp(-(np.hypot(X * B - yer[k][0], Y * B - yer[k][1]) / 5.5) ** 4)
# Renk (2048): pul pul boyanmış, soluk mineral tonları
Z = 2; b2 = lambda a, o=1: zoom(a, Z, order=o, mode='nearest', grid_mode=True)
def rk(s): return np.array([int(s[i:i + 2], 16) for i in (1, 3, 5)], 'f8')
def kar(a, b, t): return a + (b - a) * np.clip(t, 0, 1)[..., None]
Hz, Ez, Tz, Mz, Oz = b2(h), b2(gaussian_filter(egim, .6)), b2(sicak), b2(nem), b2(cam); g1, g2 = b2(gur(40)), b2(gur(160, 3)) ; ince = rg.standard_normal((N * Z, N * Z)); ince = gaussian_filter(ince, .8) * 1.6
c = kar(rk('#7f9a63'), rk('#5d8a5b'), (Mz - .2) * 2.4 + g1 * .15); c = kar(c, rk('#b7a062'), (.55 - Mz) * 2 * np.clip((b2(leke(800, 330, 130, 110)) + b2(leke(820, 380, 90, 90))), 0, 1) + g1 * .1); c = kar(c, rk('#c07a4e'), (Tz - .62) * 4.5 + g1 * .25 - .1); c = kar(c, rk('#d9a878'), (Tz - .72) * 3 + g2 * .3 - .25)
c = kar(c, rk('#a9b0a2'), (.17 - Tz) * 9 + g1 * .3); kaya = kar(rk('#8d8b8a'), rk('#aa9d92'), .5 + g1 * .4); kaya = kar(kaya, rk('#a2624a'), (Tz - .4) * 4)
c = kar(c, kaya, (Ez - .72 + g2 * .08) * 2.6 + (Hz - 46) * .03); c = kar(c, rk('#eef3f4'), (np.clip(.10 - Tz, -1, 1) * 7 + g2 * .22 + (Hz - 40) * .025 - np.maximum(Ez - 1.7, 0) * .8)); c = kar(c, rk('#d8c79a'), 1 - (Hz - .2) / 1.3 + g2 * .2)
c = kar(c, rk('#3d6246') * (1 + .10 * g1[..., None]), Oz * .92 * (1 - np.clip((.3 - Tz) * 2, 0, .5)))
der = np.clip(-Hz / 14, 0, 1); dip = kar(rk('#cdbd94'), rk('#8f8a72'), der * 1.3 + g1 * .15); dip = kar(dip, rk('#b98f86'), (g1 * .5 + g2 * .3 - .5) * 1.2); dip = kar(dip, rk('#4f6a64'), (Hz + 15) / -14); c = np.where((Hz <= 0)[..., None], dip, c)
c = c * (1 + ince * .035 + g2 * .02)[..., None]; os.makedirs(O, exist_ok=True); Image.fromarray(c.clip(0, 255).astype('u1')).save(O + '/renk.webp', quality=80, method=5)
# Kapanma (AO)
ao = np.ones((N, N))
for s in (3, 8, 20): ao -= np.clip((gaussian_filter(np.maximum(h, -14), s) - h) / (s * 1.6), 0, 1) * .3
hq = np.round((np.clip(h, -48, 95) + 48) / 143 * 8191).astype('u2') * 8; P = lambda a, ad: Image.fromarray(np.stack(a, -1).astype('u1')).save(O + '/' + ad, optimize=True); s8 = lambda d: np.clip((d + 2) / 8 * 255, 0, 255)
P([hq >> 8, hq & 255, ao.clip(0, 1) * 255], 'yuk.png'); P([s8(nS), s8(yS), s8(sS)], 'cizgi.png'); P([cam * 255, s8(bS), ty * 30], 'ortu.png')
# Büyük nehirlerin adı
buyuk = sorted(nehir, key=lambda a: -a[1].max() * len(a[0])); adlar = 'Orlin Merrow Skarn Fennwater Azra Thale Ysmer Lorne Kheld Vessa'.split(); nl, kon = [], []
for p, w in buyuk:
    m = p[int(len(p) * .55)] * B
    if len(kon) < len(adlar) and len(p) > 70 and all(np.hypot(*(m - q)) > 85 for q in kon):
        kon.append(m); a, b = p[int(len(p) * .45)], p[int(len(p) * .65)]; e = np.degrees(np.arctan2(b[1] - a[1], b[0] - a[0])); e = e - 180 if e > 90 else e + 180 if e < -90 else e; nl.append([adlar[len(kon) - 1] + ' Nehri', 'nehir', round(m[0]), round(m[1]), round(e), 3])
json.dump({'yer': {k: [round(a, 1) for a in v] for k, v in yer.items()}, 'nehir': nl, 'hat': hatlar}, open(O + '/harita.json', 'w'), ensure_ascii=False, separators=(',', ':')); print('ormanlık', (cam > .5).mean(), nl); print({f: os.path.getsize(O + '/' + f) // 1024 for f in os.listdir(O)})
