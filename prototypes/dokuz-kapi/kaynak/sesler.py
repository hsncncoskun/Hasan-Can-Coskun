# PROTOTYPE - NOT FOR PRODUCTION
"""Ses efektleri: metal, deri, taş ve büyü sesleri sıfırdan hesaplanır. python3 sesler.py efekt.bin"""
import numpy as np, json, struct, sys
SR = 32000; R = np.random.default_rng(7); PI2 = 2 * np.pi
z = lambda s: np.arange(int(SR * s)) / SR
gur = lambda s: R.uniform(-1, 1, int(SR * s))
def suz(x, f0, f1=None, q=.7, tip='bp'):
    """Kayan ayarlı durum değişkenli süzgeç"""
    f1 = f1 or f0; n = len(x); f = np.geomspace(f0, f1, n); g = np.tan(np.pi * np.minimum(f, SR * .45) / SR); k = 1 / q; o = np.zeros(n); a = b = 0.
    for i in range(n):
        G = g[i]; h = 1 / (1 + G * (G + k)); v3 = x[i] - b; v1 = h * a + G * h * v3; v2 = b + G * v1; a = 2 * v1 - a; b = 2 * v2 - b; o[i] = v2 if tip == 'lp' else v1 * k if tip == 'bp' else x[i] - k * v1 - v2
    return o
def zarf(n, a, d, us=1.):
    t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / d) ** us
def ton(f0, f1, s, d, tip='sin', a=.002):
    t = z(s); f = f1 + (f0 - f1) * np.exp(-t / (s * .18)); p = np.cumsum(f) / SR * PI2; w = np.sin(p) if tip == 'sin' else np.tanh(3 * np.sin(p)) if tip == 'kal' else 2 / np.pi * np.arcsin(np.sin(p)); return w * zarf(len(t), a, d)
def cin(f, oran, s, d, sac=0.):
    """Çınlama: metal ve kemik için uyumsuz titreşim kipleri"""
    t = z(s); o = np.zeros(len(t))
    for i, r in enumerate(oran): o += np.sin(PI2 * f * r * (1 + R.uniform(-sac, sac)) * t + R.uniform(0, 6)) * np.exp(-t / (d / (1 + i * .55))) / (1 + i * .35)
    return o * np.minimum(1, t / .0008)
def kat(*l):
    n = max(int(SR * b) + len(x) for x, b, _ in l); o = np.zeros(n)
    for x, b, v in l: i = int(SR * b); o[i:i + len(x)] += x * v
    return o
def oda(x, s=.5, v=.25, f=2600):
    """Kısa mağara yankısı"""
    n = int(SR * s); r = suz(R.normal(0, 1, n), f, f * .35, .6, 'lp') * np.exp(-np.arange(n) / SR / (s * .22)); r[:int(.012 * SR)] = 0; r /= np.sqrt((r ** 2).sum()) + 1e-9; N = len(x) + n; y = np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(r, N), N); y[:len(x)] += x / max(v, .01) * 1.; return y * v
kes = lambda x: np.tanh(x)
MET = [1, 2.76, 5.4, 8.93, 11.3]; KIL = [1, 1.52, 2.44, 3.61, 5.13, 6.8, 8.2]; TAS = [1, 1.37, 1.91, 2.6]
S = {}
S['savur'] = suz(gur(.24), 700, 3400, 1.3) * np.sin(np.linspace(0, np.pi, int(SR * .24))) ** 1.6 * 1.2
S['savur2'] = kat((suz(gur(.36), 260, 1900, 1.2) * np.sin(np.linspace(0, np.pi, int(SR * .36))) ** 1.8, 0, 1.4), (ton(120, 60, .3, .1), .06, .35))
S['vur'] = oda(kes(kat((ton(210, 62, .22, .06), 0, 1.3), (suz(gur(.09), 2400, 700, .8) * zarf(int(SR * .09), .001, .02), 0, 1.6), (suz(gur(.16), 900, 260, .8, 'lp') * zarf(int(SR * .16), .001, .04), .004, 1.3), (cin(1900, KIL, .25, .05, .03), 0, .16))), .22, .8)
S['vur2'] = oda(kes(kat((ton(150, 38, .5, .14, 'kal'), 0, 1.5), (suz(gur(.14), 3200, 500, .7) * zarf(int(SR * .14), .001, .03), 0, 1.9), (suz(gur(.35), 700, 120, .8, 'lp') * zarf(int(SR * .35), .001, .09), .006, 2.), (cin(1200, KIL, .5, .11, .03), 0, .22))) * 1.1, .45, .8)
S['vur_tas'] = oda(kes(kat((ton(170, 55, .3, .07), 0, 1.2), (cin(420, TAS, .25, .035, .05), 0, .7), (suz(gur(.2), 1500, 400, .8) * zarf(int(SR * .2), .001, .05), 0, 1.7), (suz(gur(.3), 3000, 900, 1.) * zarf(int(SR * .3), .03, .06), .05, .5))), .35, .8)
S['blok'] = oda(kat((cin(620, KIL, .4, .07, .03), 0, .5), (suz(gur(.06), 2600, 1200) * zarf(int(SR * .06), .001, .015), 0, 1.4), (ton(180, 90, .15, .04), 0, .8)), .25, .8)
S['karsila'] = oda(kat((cin(1480, KIL, 1.2, .34, .015), 0, .55), (cin(2210, MET, 1., .28, .01), .01, .3), (suz(gur(.05), 6000, 3000) * zarf(int(SR * .05), .0005, .012), 0, 1.6), (ton(260, 50, .4, .1), 0, 1.1)), .7, .78)
S['kalkan'] = kat((suz(gur(.16), 500, 1500, 1.) * np.sin(np.linspace(0, np.pi, int(SR * .16))), 0, 1.), (cin(900, KIL, .2, .03, .03), .05, .2))
S['kacin'] = kat((suz(gur(.3), 1500, 380, .9) * zarf(int(SR * .3), .025, .07), 0, 1.6), (ton(90, 55, .12, .03), 0, .6))
S['adim'] = kat((suz(gur(.09), 500, 220, .9, 'lp') * zarf(int(SR * .09), .002, .02), 0, 2.4), (ton(95, 55, .07, .02), 0, .7))
S['yara'] = oda(kes(kat((ton(170, 48, .4, .1, 'kal'), 0, 1.3), (suz(gur(.2), 1100, 260, .8) * zarf(int(SR * .2), .001, .05), 0, 1.8), (cin(300, TAS, .2, .04, .05), 0, .5))), .3, .8)
S['ol'] = oda(kat((ton(110, 28, 1.6, .5, 'kal'), 0, 1.2), (suz(gur(1.4), 500, 60, .7, 'lp') * zarf(int(SR * 1.4), .02, .4), 0, 1.6), (cin(146, [1, 1.5, 2.02, 2.99], 2., .8), .1, .35)), 1., .8)
S['d_ol'] = oda(kat((suz(gur(.6), 380, 2600, 1.6) * zarf(int(SR * .6), .1, .16), 0, 1.3), (ton(420, 90, .5, .14, 'tri'), 0, .5), (cin(700, TAS, .3, .06, .06), .03, .4)), .5, .8)
S['yer'] = oda(kes(kat((ton(120, 30, .8, .22, 'kal'), 0, 1.6), (suz(gur(.7), 900, 90, .7, 'lp') * zarf(int(SR * .7), .001, .16), 0, 2.4), (suz(gur(.6), 2400, 700, 1.) * zarf(int(SR * .6), .04, .12), .04, .6))) * 1.1, .7, .8)
S['patla'] = oda(kes(kat((ton(150, 36, .6, .15), 0, 1.2), (suz(gur(.6), 2600, 180, .7, 'lp') * zarf(int(SR * .6), .002, .13), 0, 2.4))), .5, .8)
S['simsek'] = oda(kes(kat((suz(gur(.3), 6500, 1500, .8) * zarf(int(SR * .3), .0005, .045) * (R.uniform(0, 1, int(SR * .3)) > .35), 0, 2.2), (ton(1800, 120, .16, .03, 'kal'), 0, .5), (suz(gur(.5), 400, 90, .7, 'lp') * zarf(int(SR * .5), .02, .13), .03, 2.))), .6, .8)
S['yay'] = kat((cin(190, [1, 2, 3.01, 4.03, 5.1], .18, .03), 0, .4), (suz(gur(.1), 700, 1500, 2.) * np.linspace(0, 1, int(SR * .1)), 0, .7))
S['ger'] = suz(gur(.42), 320, 900, 5.) * np.linspace(.1, 1, int(SR * .42)) ** 1.5 * (.6 + .4 * np.sign(np.sin(PI2 * np.cumsum(np.linspace(26, 60, int(SR * .42))) / SR))) * 1.6
S['ok'] = kat((cin(240, [1, 2, 3.02, 4.05], .2, .035), 0, .6), (suz(gur(.26), 3400, 900, 1.2) * zarf(int(SR * .26), .004, .06), 0, 1.4))
S['kes'] = kat((cin(2600, KIL, .2, .03, .03), 0, .4), (suz(gur(.1), 5000, 2000) * zarf(int(SR * .1), .001, .02), 0, 1.2))
S['ozel'] = oda(kat((suz(gur(.7), 300, 3000, 1.4) * np.sin(np.linspace(0, np.pi, int(SR * .7))) ** 2, 0, 1.4), (cin(587, [1, 1.5, 2, 3], .9, .3), 0, .25), (ton(90, 45, .4, .12), 0, .9)), .6, .8)
S['hazir'] = oda(kat((cin(880, [1, 2, 3.01], .5, .14), 0, .5), (cin(1318, [1, 2], .5, .14), .07, .4)), .4, .8)
S['yok'] = kat((ton(140, 100, .14, .04, 'kal'), 0, .6), (ton(120, 80, .16, .05, 'kal'), .09, .6))
S['sersem'] = oda(kat((cin(740, MET, .9, .25, .01), 0, .5), (ton(300, 60, .4, .1), 0, 1.), (cin(1110, [1, 1.01, 2.02], 1., .3), .08, .35)), .7, .8)
S['bitir_bas'] = oda(kat((suz(gur(.5), 200, 2400, 1.4) * np.linspace(0, 1, int(SR * .5)) ** 2, 0, 1.4), (ton(60, 120, .5, .5, 'tri', .3), 0, .8)), .3, .8)
S['bitir_vur'] = oda(kes(kat((ton(170, 26, 1., .26, 'kal'), 0, 1.8), (suz(gur(.3), 5000, 400, .7) * zarf(int(SR * .3), .0005, .06), 0, 2.4), (suz(gur(.8), 600, 70, .7, 'lp') * zarf(int(SR * .8), .001, .2), 0, 2.4), (cin(1050, KIL, 1., .3, .02), 0, .3))) * 1.15, .9, .8)
def koro(fl, s, a=.08, d=.5, ar=.07): return kat(*[(cin(f, [1, 2, 3, 4.01], s, d) * zarf(int(SR * s), a, d * 1.4), i * ar, .32) for i, f in enumerate(fl)])
S['al'] = oda(kat((koro([293.7, 440, 587.3], 1., .01, .3, .06), 0, 1.), (cin(1760, KIL, .8, .2, .01), .16, .22), (ton(75, 45, .5, .15, 'kal'), 0, .7)), .8, .8)
S['sal'] = oda(kat((koro([587.3, 698.5, 880, 1174.7, 1396.9], 1.4, .02, .42, .09), 0, 1.), (suz(gur(1.2), 1200, 5200, 2.) * np.sin(np.linspace(0, np.pi, int(SR * 1.2))) ** 2, 0, .5)), 1.1, .75)
S['kut'] = oda(koro([880, 1174.7, 1760], .8, .003, .2, .06), .5, .8); S['armagan'] = oda(kat((koro([293.7, 440, 587.3, 880], 1.6, .06, .55, .11), 0, 1.), (suz(gur(1.4), 600, 4200, 2.) * np.sin(np.linspace(0, np.pi, int(SR * 1.4))) ** 2, 0, .4)), 1.1, .78)
S['kapi'] = oda(kes(kat((suz(gur(1.2), 130, 240, 2.2, 'lp') * np.sin(np.linspace(0, np.pi, int(SR * 1.2))) ** .7 * (.7 + .3 * np.sin(PI2 * 17 * z(1.2)[:int(SR * 1.2)])), 0, 3.), (cin(180, TAS, .5, .1, .05), 1.02, .8), (ton(90, 34, .6, .16), 1.02, 1.4))), .8, .8)
S['dog'] = oda(kat((suz(gur(.7), 180, 1300, 2.) * np.linspace(0, 1, int(SR * .7)) ** 1.6, 0, 1.4), (ton(70, 160, .7, .5, 'tri', .4), 0, .6)), .5, .8)
S['uyar'] = kat((ton(300, 520, .16, .07, 'tri', .02), 0, .8), (suz(gur(.12), 1500, 2600, 3.) * zarf(int(SR * .12), .02, .03), 0, .7))
def bogaz(f0, f1, s, v=1.):
    t = z(s); f = np.interp(t / s, [0, .15, .6, 1], [f0, f1, f1 * .92, f0 * .7]) * (1 + .03 * np.sin(PI2 * 21 * t) + .02 * R.normal(0, 1, len(t)).cumsum() / 90); p = np.cumsum(f) / SR; w = 2 * (p % 1) - 1 + .5 * (2 * ((p * .5) % 1) - 1); w = w * (.75 + .25 * np.sin(PI2 * 31 * t)) + .35 * R.uniform(-1, 1, len(t)); return (suz(w, 420, 640, 2.2) * 1.2 + suz(w, 1050, 1350, 3.) * .7 + suz(w, 2400, 2300, 3.) * .25) * np.sin(np.linspace(0, np.pi, len(t))) ** .45 * v
S['kukre'] = oda(kes(kat((bogaz(62, 98, 1.5, 1.6), 0, 1.), (ton(60, 34, 1.4, .6, 'kal'), 0, .7))), 1., .8); S['bossuyar'] = oda(kes(bogaz(80, 118, .42, 1.5)), .4, .8)
S['kure'] = oda(kat((ton(900, 300, .4, .12, 'tri'), 0, .7), (suz(gur(.35), 2600, 700, 2.) * zarf(int(SR * .35), .01, .08), 0, .9)), .4, .8); S['muhur'] = oda(kat((cin(233, [1, 1.41, 2.1, 2.9], .7, .22), 0, .6), (suz(gur(.5), 300, 1600, 2.) * np.linspace(0, 1, int(SR * .5)), 0, .7)), .4, .8); S['isin'] = oda(kat((suz(gur(.45), 3600, 300, 1.8) * zarf(int(SR * .45), .03, .12), 0, 1.4), (ton(620, 110, .4, .12, 'tri'), 0, .5)), .5, .8)
S['tik'] = kat((cin(900, TAS, .08, .012, .02), 0, .8), (suz(gur(.03), 2500, 1400) * zarf(int(SR * .03), .001, .006), 0, .8)); S['sec'] = oda(kat((cin(520, TAS, .15, .03), 0, .7), (ton(180, 70, .2, .05), 0, 1.), (cin(784, [1, 2, 3], .5, .15), .02, .3)), .3, .8); S['ac'] = kat((suz(gur(.26), 420, 1500, .9) * np.sin(np.linspace(0, np.pi, int(SR * .26))), 0, 1.1)); S['soz'] = kat((bogaz(120, 150, .16, .8), 0, .7))
bas, ver, o = {}, [], 0
for a, x in S.items():
    x = x / np.abs(x).max(); e = np.abs(x) > .0025; x = x[:len(x) - np.argmax(e[::-1])]; n = min(len(x), 200); x[-n:] *= np.linspace(1, 0, n); rms = np.sqrt((x[:int(SR * .25)] ** 2).mean()); x = x * min(1., .22 / max(rms, 1e-4)); assert np.isfinite(x).all(), a; ver.append((x * 32000).astype('<i2')); bas[a] = [o, len(x)]; o += len(x)
h = json.dumps(bas).encode(); h += b' ' * (-len(h) % 4); open(sys.argv[1], 'wb').write(struct.pack('<II', len(h), SR) + h + np.concatenate(ver).tobytes()); print(len(S), 'ses', o / SR, 'sn', o * 2 // 1024, 'KB', {a: round(b[1] / SR, 2) for a, b in bas.items()})
