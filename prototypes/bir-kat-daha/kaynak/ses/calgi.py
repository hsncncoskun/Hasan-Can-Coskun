# PROTOTYPE - NOT FOR PRODUCTION
"""Ezgili sesler: çekilen tel (Karplus-Strong), küçük çan ve tahta çubuk. Kayıt değil, hesapla üretilir"""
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
def kaydir():
    s = .62; t = np.arange(int(SR * s)) / SR; f = 760 * (210 / 760) ** (t / s) * (1 + .018 * np.sin(2 * np.pi * 7 * t)); p = 2 * np.pi * np.cumsum(f) / SR; z = RG.uniform(-1, 1, len(t)) * .05
    return (np.sin(p) + .22 * np.sin(2 * p) + .1 * np.sin(3 * p) + z) * np.minimum(1, t * 40) * np.minimum(1, (s - t) * 9) * .6
URET = {
  '_can': lambda: diz([(0, can(72)), (0, tahta(72, .8)), (.055, can(79, 1.1, .6))]),
  '_yuksel': lambda: diz([(i * .085, tahta(n, .9) ) for i, n in enumerate((67, 71, 74, 79))] + [(i * .085, can(n, 1.1, .5)) for i, n in enumerate((67, 71, 74, 79))] + [(.36, can(83, 1.4, .8))]),
  '_meydan': lambda: diz([(t, tel(n, 1.5, g)) for t, n, g in ((0, 48, 1), (0, 60, .8), (.16, 64, .8), (.32, 67, .8), (.48, 72, 1), (.48, 76, .8), (.64, 79, .9))] + [(.48, can(84, 1.6, .5)), (.64, can(91, 1.4, .4))]),
  '_rekor': lambda: diz([(t, tel(n, 1.6, g)) for t, n, g in ((0, 60, .9), (.11, 64, .9), (.22, 67, .9), (.33, 72, 1), (.55, 67, .7), (.66, 72, .9), (.66, 76, 1), (.66, 48, 1), (.88, 79, 1), (1.1, 84, 1))] + [(.33, can(84, 1.2, .5)), (.66, can(88, 1.2, .5)), (1.1, can(96, 1.6, .5))]),
  '_bitti': lambda: diz([(t, tel(n, 1.8, g)) for t, n, g in ((0, 67, .9), (.22, 64, .9), (.44, 60, .9), (.72, 55, 1), (.72, 48, .9))] + [(.72, can(72, 1.8, .35))]),
  '_kaydir': kaydir,
}
