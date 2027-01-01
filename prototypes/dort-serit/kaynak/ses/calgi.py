# PROTOTYPE - NOT FOR PRODUCTION
"""Ezgili sesler: küçük çan, üflemeli, siren ve motor. Kayıt değil, hesapla üretilir"""
import numpy as np
SR = 44100; RG = np.random.default_rng(4)
def hz(n): return 440 * 2 ** ((n - 69) / 12)
def tel(n, s=1.4, g=1.0, par=.5):
    p = SR / hz(n); N = int(p); x = RG.uniform(-1, 1, N); x = np.convolve(x, np.ones(5) / 5, 'same'); k = int(SR * s); y = np.zeros(k); y[:N] = x; c = .996
    for i in range(N + 1, k): y[i] += c * (par * y[i - N] + (1 - par) * y[i - N - 1])
    return g * y / np.abs(y).max() * np.minimum(1, np.linspace(s * 12, 0, k))
def can(n, s=1.3, g=1.0):
    t = np.arange(int(SR * s)) / SR; f = hz(n); y = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * d) for r, a, d in ((1, 1, 4.2), (2.0, .42, 6), (3.01, .25, 9), (4.2, .16, 14), (6.3, .08, 22)))
    return g * y * np.minimum(1, t * 900) * np.minimum(1, (s - t) * 20)
def tahta(n, g=1.0, s=.5):
    t = np.arange(int(SR * s)) / SR; f = hz(n); return g * np.minimum(1, t * 1500) * np.minimum(1, (s - t) * 20) * (np.sin(2 * np.pi * f * t) * np.exp(-t * 13) + .3 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 40))
def diz(L):
    n = max(int(t * SR) + len(x) for t, x in L); y = np.zeros(n)
    for t, x in L: i = int(t * SR); y[i:i + len(x)] += x
    return y / np.abs(y).max() * .9
def dalga(s, f, tur='testere', g=1.0):
    """f(t): Hz dizisi döndüren işlev; yumuşatılmış testere ya da kare"""
    t = np.arange(int(SR * s)) / SR; p = np.cumsum(f(t)) / SR; y = sum(np.sin(2 * np.pi * p * k) / k for k in range(1, 14, 1 if tur == 'testere' else 2)); return g * y / np.abs(y).max(), t
def zarf(y, t, a=.01, b=.1): return y * np.minimum(1, t / a) * np.minimum(1, (t[-1] - t) / b)
def pirinc(n, s, g=1.0):
    y, t = dalga(s, lambda t: hz(n) * (1 - .02 * np.exp(-t * 40)) * np.ones_like(t)); k = 1 - .55 * np.exp(-t * 18); return zarf(y * k, t, .015, .09) * g * .8
def motor():
    y, t = dalga(1.9, lambda t: 46 + 34 * np.minimum(1, t / .5) - 22 * np.maximum(0, t - .9)); z = np.convolve(RG.uniform(-1, 1, len(t)), np.ones(30) / 30, 'same'); z /= np.abs(z).max(); return zarf(y * (.75 + .25 * np.sin(2 * np.pi * 23 * t)) * .7 + z * .6, t, .12, .8)
def siren(): y, t = dalga(1.9, lambda t: 330 + 250 * (.5 - .5 * np.cos(2 * np.pi * t / .95))); return zarf(y, t, .05, .3) * .6
def uyari(): return diz([(k, zarf(*dalga(.1, lambda t: np.full_like(t, 740), 'kare'), .004, .04)) for k in (0, .16)])
def kayip(): y, t = dalga(.3, lambda t: 300 * np.exp(-t * 4.5) + 70, 'kare'); return zarf(y, t, .004, .15)
def kalkan(): t = np.arange(int(SR * .7)) / SR; return sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, d in ((523, 5), (784, 6), (1046, 7), (1573, 10))) * .3
B_ = lambda L, k=1: diz([(t, can(n, 1.0, g)) for t, n, g in L] + [(t, pirinc(n - 12, .22, g * .5)) for t, n, g in L if k])
URET = {
  '_arti': lambda: B_(((0, 72, .8), (.06, 76, .8), (.12, 79, 1))), '_eksi': lambda: diz([(0, pirinc(58, .16)), (.13, pirinc(52, .3))]), '_dondu': lambda: B_(((0, 76, .8), (.07, 83, 1)), 0), '_dolu': lambda: diz([(0, pirinc(60, .12)), (.13, pirinc(67, .32)), (.13, can(79, .9, .5))]),
  '_guc': lambda: diz([(i * .055, can(n, 1.1, .7)) for i, n in enumerate((67, 72, 76, 79, 84, 88))] + [(.3, pirinc(60, .5, .7)), (.3, pirinc(67, .5, .6)), (.3, pirinc(76, .5, .5))]),
  '_zafer': lambda: diz([(t, pirinc(n, s, g)) for t, n, s, g in ((0, 60, .14, .8), (.15, 60, .14, .8), (.3, 60, .14, .8), (.45, 67, .42, 1), (.45, 64, .42, .7), (.9, 65, .2, .8), (1.1, 69, .2, .9), (1.3, 72, 1.1, 1), (1.3, 67, 1.1, .8), (1.3, 64, 1.1, .7), (1.3, 48, 1.1, .8))] + [(1.3, can(96, 1.4, .5)), (1.42, can(91, 1.4, .4))]),
  '_bitti': lambda: diz([(t, pirinc(n, s, g)) for t, n, s, g in ((0, 60, .3, .9), (.32, 58, .3, .9), (.64, 55, .34, .9), (1.0, 51, 1.1, 1), (1.0, 48, 1.1, .8), (1.0, 39, 1.1, .7))]),
  '_somun': lambda: diz([(0, can(91, .35, 1)), (.04, can(96, .5, .8))]), '_motor': motor, '_siren': siren, '_uyari': uyari, '_kayip': kayip, '_kalkan': kalkan,
}
