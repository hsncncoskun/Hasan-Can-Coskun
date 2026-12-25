"""Ostrevane arazisi: kıta taslağı -> akarsu aşındırması -> yükseklik. Çıktı: $CIKTI/h.npy (1024x1024) ve akış."""
import os, heapq, numpy as np
from numba import njit
from scipy.ndimage import gaussian_filter, zoom, distance_transform_edt, map_coordinates
N = 1024; C = os.environ['CIKTI']; rg = np.random.default_rng(int(os.environ.get('TOHUM', 41)))
Y, X = np.mgrid[0:N, 0:N] / N
def gur(f, ok=6, tepe=False, p=.52):
    s = np.zeros((N, N)); a = 1; t = 0
    for i in range(ok):
        k = min(int(f * 2 ** i), N // 2); g = rg.standard_normal((k + 4, k + 4)); n = map_coordinates(g, [Y * k + 1, X * k + 1], order=3); n = n / 1.1
        if tepe: n = 1 - 2 * np.abs(n)
        s += a * n; t += a; a *= p
    return s / t
wx, wy = gur(5, 7, p=.6) * .13, gur(5, 7, p=.6) * .13; x, y = X + wx, Y + wy
def leke(cx, cy, rx, ry, a=0):
    c, s = np.cos(np.radians(a)), np.sin(np.radians(a)); dx, dy = x - cx, y - cy; return 1 - np.hypot((dx * c + dy * s) / rx, (-dx * s + dy * c) / ry)
def birles(l, k=.12):
    m = l[0]
    for b in l[1:]: h = np.clip(.5 + .5 * (m - b) / k, 0, 1); m = b + (m - b) * h + k * h * (1 - h)
    return m
kara = birles([leke(.40, .17, .27, .10, -6), leke(.66, .20, .16, .10, 20), leke(.82, .42, .115, .24, -8), leke(.70, .76, .20, .115, -18), leke(.50, .85, .11, .06, 8), leke(.17, .36, .085, .19, 14), leke(.20, .55, .075, .09, -20)])
ada = np.maximum.reduce([leke(.485, .475, .062, .046, 20), leke(.20, .78, .05, .034, 30), leke(.285, .845, .034, .024), leke(.125, .855, .026, .036, 10), leke(.265, .735, .022, .016), leke(.345, .79, .018, .014), leke(.60, .56, .02, .014, 40), leke(.385, .40, .018, .013), leke(.93, .80, .03, .04), leke(.08, .13, .03, .022, 30), leke(.955, .13, .022, .03)])
sekil = np.maximum(kara + gur(14, 6, p=.6) * .16, ada * .7 + gur(22, 5, p=.6) * .1); kn = np.minimum.reduce([X, 1 - X, Y, 1 - Y]); sekil -= np.clip(.075 - kn, 0, 1) * 14
# Kıyı: negatif dışarısı. Kabuk: iç deniz sığ, dış okyanus derin
d = distance_transform_edt(sekil > 0) - distance_transform_edt(sekil <= 0); ic = np.clip(leke(.48, .50, .30, .27, 12) * 3, 0, 1)
dis = np.maximum(leke(.21, .78, .17, .15) * 2.5, 0).clip(0, 1); sig = np.maximum(ic, dis * .8)
def sirt(noktalar, g):
    m = np.zeros((N, N)); P = np.array(noktalar)
    for (ax, ay, ah), (bx, by, bh) in zip(P[:-1], P[1:]):
        vx, vy = bx - ax, by - ay; t = np.clip(((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy), 0, 1); u = np.hypot(x - ax - t * vx, y - ay - t * vy); m = np.maximum(m, (ah + (bh - ah) * t) * np.exp(-(u / g) ** 2))
    return m
dag = np.maximum.reduce([sirt([(.17, .20, .5), (.28, .145, .9), (.40, .13, 1.05), (.52, .15, 1), (.62, .19, .8), (.70, .25, .55)], .038), sirt([(.83, .22, .5), (.875, .34, .75), (.88, .46, .7), (.85, .56, .45)], .026), sirt([(.60, .80, .5), (.70, .775, .8), (.80, .72, .7), (.84, .66, .4)], .026), sirt([(.13, .28, .45), (.125, .38, .6), (.14, .48, .4)], .02), leke(.487, .47, .035, .03).clip(0, 1) * .5, leke(.20, .775, .03, .02).clip(0, 1) * .5, leke(.125, .85, .02, .025).clip(0, 1) * .55])
ic_k = np.clip(d / 60, 0, 1)
h = np.where(d > 0, 1.2 + 9 * (d / 60).clip(0, 1.6) ** .8, 0) + dag * 60 * np.clip(d / 14, 0, 1) * (.8 + .9 * gur(11, 6, True)) + ic_k * 11 * (gur(8, 7, p=.6) + .3).clip(-.5, 3)
taban = -(3 + np.minimum(-d, 90) * .13) * sig - (1 - sig) * (5 + np.minimum(-d, 70) * .62); kabart = gur(10, 6) * (4.2 * sig + 6 * (1 - sig)) * np.clip(-d / 12, 0, 1)
h = np.where(d > 0, h, taban + kabart); h = gaussian_filter(h, 1.2)

@njit(cache=True)
def akis(h, yagis):
    # öncelikli doldurma + tek yön akış; sıra yüksekten alçağa
    N = h.shape[0]; al = np.full(N * N, -1, np.int64); gor = np.zeros(N * N, np.bool_); f = h.copy().ravel(); q = [(0.0, 0)]; q.pop(); sira = np.empty(N * N, np.int64); n = 0
    for i in range(N):
        for k in (i, (N - 1) * N + i, i * N, i * N + N - 1):
            if not gor[k]: gor[k] = True; heapq.heappush(q, (f[k], k))
    while len(q):
        v, k = heapq.heappop(q); sira[n] = k; n += 1; j, i = k // N, k % N
        for dj in (-1, 0, 1):
            for di in (-1, 0, 1):
                a, b = j + dj, i + di
                if (dj or di) and 0 <= a < N and 0 <= b < N:
                    m = a * N + b
                    if not gor[m]: gor[m] = True; al[m] = k; f[m] = max(f[m], v + 1e-4); heapq.heappush(q, (f[m], m))
    A = yagis.copy().ravel()
    for t in range(n - 1, -1, -1):
        k = sira[t]
        if al[k] >= 0: A[al[k]] += A[k]
    return al, sira, A, f
@njit(cache=True)
def asindir(h, al, sira, A, K, dt, taban):
    N = h.shape[0]; z = h.ravel()
    for t in range(z.size):
        k = sira[t]; r = al[k]
        if r < 0 or z[k] <= taban: continue
        L = 1.41421356 if (abs(k // N - r // N) + abs(k % N - r % N)) == 2 else 1.0; c = K.ravel()[k] * dt * A[k] ** .45 / L
        if z[k] > z[r]: z[k] = (z[k] + c * z[r]) / (1 + c)
    return z.reshape(N, N)
yagis = np.ones((N, N)); h = h + rg.standard_normal((N, N)) * .5; K = np.where(h > 0, .024, .010) * (1 + .5 * gur(12, 4)).clip(.3, 2); kalk = dag * 3.4 * np.clip(d / 14, 0, 1) * (1 + .7 * gur(16, 5))
for i in range(24):
    al, sira, A, _ = akis(h, yagis); h = asindir(h.copy(), al, sira, A, K, 1.0, -34.); h = h + kalk * (i < 20) + rg.standard_normal((N, N)) * .12; h = np.where(h > 2, gaussian_filter(h, .38), gaussian_filter(h, .7))
# Kıyıyı taslağa yakın tut: çekirdek kara denize dönüşmesin
h = np.where((d > 5) & (h < 1.2), 1.2 + .02 * d.clip(0, 40), h); h = np.where((d < -5) & (h > -1), -1.2, h); print('ham', h.max(), np.percentile(h[h > 0], [50, 90, 99])); t = 84 / np.percentile(h, 99.98); h = np.where(h > 6, 6 + (h - 6) * t, h); h = np.clip(h, -48, 92); h = np.where(np.abs(h) < 1, np.sign(h) * .5 + h * .5, h)
h = np.minimum(h, -48 + (kn * 1100)); h = gaussian_filter(h, .45)
al, sira, A, f = akis(h, yagis); np.savez(C + '/arazi.npz', h=h.astype('f4'), al=al, A=A.reshape(N, N).astype('f4'), f=f.reshape(N, N).astype('f4'), d=d.astype('f4'), sig=sig.astype('f4'))
print('yükseklik', h.min(), h.max(), 'kara', (h > 0).mean(), 'gelgitte açılan', ((h <= 0) & (h > -13)).mean())
