"""Ses efektleri: hepsi burada hesapla üretilir, dış dosya yok. python efekt.py b1.json cikti.wav"""
import json, sys, numpy as np, wave
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000; rs = np.random.default_rng(7); N = lambda s: int(s * SR); tt = lambda s: np.arange(N(s)) / SR
def bant(x, a, b, d=2): return sosfilt(butter(d, [a, b], 'band', fs=SR, output='sos'), x)
def alt(x, f, d=2): return sosfilt(butter(d, f, 'low', fs=SR, output='sos'), x)
def ust(x, f, d=2): return sosfilt(butter(d, f, 'high', fs=SR, output='sos'), x)
g = lambda s: rs.standard_normal(N(s)); zarf = lambda s, a, d: np.minimum(tt(s) / a, 1) * np.exp(-tt(s) / d); norm = lambda x: x / (np.abs(x).max() + 1e-9)
def yavas(s, hiz=.4, taban=.35):  # rastgele, yumuşak dalgalanma
    n = max(4, int(s * hiz) + 4); return taban + (1 - taban) * np.interp(np.linspace(0, n - 1, N(s)), np.arange(n), rs.random(n))
ORTAM = {
 'ruzgar': lambda s: norm(bant(g(s), 180, 620) * yavas(s, .5) + .35 * bant(g(s), 700, 1500) * yavas(s, .8, .05) ** 2), 'deniz': lambda s: norm(alt(g(s), 900) * (.35 + .65 * (.5 + .5 * np.sin(2 * np.pi * tt(s) / 5.2)) ** 2) + .4 * bant(g(s), 1500, 5000) * (.5 + .5 * np.sin(2 * np.pi * tt(s) / 5.2 - .8)) ** 4),
 'firtina': lambda s: norm(alt(g(s), 260) * 2.4 * yavas(s, .7, .5) + bant(g(s), 500, 1800) * yavas(s, 1, .2) + .25 * ust(g(s), 4000)), 'magara': lambda s: norm(alt(g(s), 170, 3) * yavas(s, .3, .6)), 'ates': lambda s: norm(.5 * alt(g(s), 500) * yavas(s, 3, .5) + 2.2 * bant((rs.random(N(s)) > .99982) * rs.standard_normal(N(s)) * 40, 900, 6000)),
 'ari': lambda s: norm(sum(np.sin(2 * np.pi * np.cumsum(f * (1 + .03 * (yavas(s, 2, 0) - .5))) / SR + k) * yavas(s, .6, .1) + .5 * np.sin(4 * np.pi * np.cumsum(f * (1 + .03 * (yavas(s, 2, 0) - .5))) / SR) for k, f in enumerate([168, 181, 203, 226]))), 'salon': lambda s: norm(alt(g(s), 260) * yavas(s, .3, .7)), 'gece': lambda s: norm(bant(g(s), 160, 420) * yavas(s, .3, .4) + .10 * np.sin(2 * np.pi * 4150 * tt(s)) * (np.sin(2 * np.pi * 17 * tt(s)) > .1) * (np.sin(2 * np.pi * .7 * tt(s)) > .3)),
 'sualti': lambda s: norm(alt(g(s), 210, 3) * yavas(s, .5, .5) + sum(kabarcik_dizi(s) for _ in range(1))), 'kalabalik': lambda s: norm(sum(bant(g(s), f, f * 1.5) * yavas(s, 5, 0) ** 2 for f in (260, 380, 540, 900, 1500))), 'teker': lambda s: norm(alt(g(s), 420) * (.6 + .4 * np.sin(2 * np.pi * 7 * tt(s))) + .3 * bant(g(s), 900, 2200) * (np.sin(2 * np.pi * 7 * tt(s)) > .6)),
}
def kabarcik(): s = .16; f = 380 + rs.random() * 700; return np.sin(2 * np.pi * np.cumsum(f * (1 + tt(s) * 5)) / SR) * zarf(s, .01, .035)
def kabarcik_dizi(s):
    y = np.zeros(N(s) + SR)
    for _ in range(int(s * 7)): k = kabarcik() * (.05 + rs.random() * .12); a = rs.integers(0, N(s)); y[a:a + len(k)] += k
    return y[:N(s)]
def can(f=196., s=6.5, kirik=0):  # döküm çanın bilinen üst sesleri
    y = np.zeros(N(s))
    for r, a, d in [(.5, .8, 4.4), (1, .75, 3.4), (1.19, .65, 2.5), (1.5, .35, 1.9), (2, .55, 1.6), (2.51, .28, .95), (2.66, .22, .9), (3.01, .22, .7), (4.17, .13, .42), (5.4, .08, .25)]:
        for q in (-1, 1): y += a * .5 * np.sin(2 * np.pi * f * r * (1 + q * (.0009 + kirik * .006)) * tt(s) + rs.random() * 6) * np.exp(-tt(s) / d)
    return norm(y + .6 * bant(g(s), 1500, 6000) * np.exp(-tt(s) / .025)) * np.minimum(1, (s - tt(s)) / .8)
def vuru(f0=95, f1=42, s=.6, sert=.4): return norm(np.sin(2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-tt(s) / .05)) / SR) * np.exp(-tt(s) / (s * .28)) + sert * bant(g(s), 300, 3000) * np.exp(-tt(s) / .02))
def bas_(s=.12, f=700): return norm(bant(g(s), f * .4, f * 1.8) * zarf(s, .006, .024))

def catirti(s=1.4, n=26, f=(1200, 7000)):
    y = np.zeros(N(s) + SR)
    for a in np.sort(rs.random(n) ** 1.8) * s: k = bant(g(.06), *f) * zarf(.06, .001, .009) * (.4 + rs.random()); i = int(a * SR); y[i:i + len(k)] += k
    return norm(y[:N(s)])
def metal(f=2400, s=.5): return norm(sum(a * np.sin(2 * np.pi * f * r * tt(s) + r) * np.exp(-tt(s) / d) for r, a, d in [(1, 1, .12), (1.51, .7, .09), (2.24, .5, .07), (3.1, .3, .05)]))
def vinlama(s=.7, a=300, b=3200, tepe=.6): e = np.clip(np.where(tt(s) / s < tepe, tt(s) / s / tepe, (1 - tt(s) / s) / (1 - tepe)), 0, 1) ** 1.6; return norm(sum(bant(g(s), a * r, a * r * 2) * w for r, w in [(1, 1), (2.4, .7), (5, .4)]) * e)
def gelgit(s=1.0): e = np.sin(np.pi * np.clip(tt(s) / s, 0, 1)) ** 1.3; return norm((alt(g(s), 1300) + .6 * bant(g(s), 1800, 7000) * np.sin(np.pi * np.clip(tt(s) / s * 1.25 - .2, 0, 1))) * e)
def parilti(s=1.8, f=(1320, 1760, 1980, 2640)): return norm(sum(np.sin(2 * np.pi * q * tt(s) + i) * np.maximum(0, np.minimum(1, (tt(s) - i * .07) / .02)) * np.exp(-np.maximum(0, tt(s) - i * .07) / .5) for i, q in enumerate(f)))
def kagit(s=.5): return norm(bant(g(s), 1800, 8000) * yavas(s, 30, 0) ** 2 * np.sin(np.pi * tt(s) / s))
def gicirti(s=1.4, f=170): h = f * (1 + .35 * np.sin(np.pi * tt(s) / s) + .05 * yavas(s, 14, 0)); y = np.sign(np.sin(2 * np.pi * np.cumsum(h * .5) / SR)) * .5; return norm(bant(y, 300, 2200) * yavas(s, 9, .1) * np.sin(np.pi * tt(s) / s))
def gurleme(s=3.2): return norm(alt(g(s), 110, 3) * np.minimum(tt(s) / .5, 1) * np.exp(-tt(s) / 1.5) * yavas(s, 3, .4))
def cizik(s=.35): return norm(bant(g(s), 2500, 7500) * np.sin(np.pi * tt(s) / s) * yavas(s, 40, .3))
def ip_(): return norm(bant(g(.45), 500, 2600) * zarf(.45, .05, .12))
# Çekim → [ortam, düzey dB] ve olaylar: (ses, an, dB, yer). An: sayı = çekim başından sn, yazı = o kelimenin anı
def adimlar(a, b, h=.42, f=600, d=-25): return [(lambda f=f: bas_(.12, f * (.85 + rs.random() * .3)), t, d + rs.random() * 3, (-1) ** i * .15) for i, t in enumerate(np.arange(a, b, h))]
def paralar(k, n=12, a=.1, o=0, d=-24): return [(lambda: metal(2100 + rs.random() * 1500, .4), (k, o + i * a), d, .1) for i in range(n)]
CEK = {
 'gelgit': [['deniz', -24]], 'dip': [['ruzgar', -28]], 'donus': [['firtina', -21], (gurleme, .2, -13, 0)], 'can': [['ruzgar', -28]], 'buz': [['ruzgar', -23], *adimlar(.4, 5.5, .52, 1500, -24)], 'buzalti': [['ruzgar', -27], (lambda: vuru(150, 55, .7, 1.2), ('vurdu', -.13), -8, 0), (catirti, ('vurdu', -.05), -15, .1)], 'erken': [['ruzgar', -26]], 'kesikip': [['gece', -30], *adimlar(.3, 1.5, .3, 500, -22), (gicirti, ('İp', 0), -27, 0)], 'caldus': [['gece', -30], *[(lambda: metal(900 + rs.random() * 900, .16), ('Ceplerinden', .5 + i * .1), -25, rs.random() - .5) for i in range(14)]], 'ipyakin': [['gece', -31], (ip_, .5, -27, 0)], 'isik': [['magara', -25], (parilti, ('ışık', 0), -20, 0)],
 'yarishar': [['ruzgar', -29], *[(lambda: vuru(120, 60, .3, .3), 3.2 + i * .2, -21, 0) for i in range(7)]], 'morrigane': [['ruzgar', -28], (gicirti, ('tekerlek', -1), -23, .3), (lambda: vuru(110, 60, .4, .6), ('tekerlek', .7), -16, .2)], 'dzhera': [['teker', -22], ['ruzgar', -28]], 'batak': [['ruzgar', -28], (lambda: norm(alt(g(1.4), 300) * zarf(1.4, .5, .5)), .6, -19, -.3), (vinlama, ('Üçüncü', 0), -25, 0)], 'rihtim': [['gece', -30], *adimlar(.4, 3.4, .5, 350, -23), (gicirti, 1.5, -29, .4)], 'dugum': [['gece', -31], (gicirti, .5, -27, .2)], 'denizci': [['gece', -31]], 'meridanegiris': [['teker', -26], ['kalabalik', -33]], 'kubbeler': [['teker', -26], ['ruzgar', -29], (parilti, 1.2, -26, 0)], 'kapi': [['ruzgar', -30], *adimlar(.2, 2.6, .5, 700, -26), (lambda: gicirti(1.9, 95), ('açıldı', -.1), -17, 0), (lambda: vuru(80, 40, 1, .3), ('açıldı', -.1), -14, 0)], 'bayrak': [['ruzgar', -31], (lambda: vuru(170, 90, .3, .9), ('düştü', .25), -13, -.2)],
 'ruvian': [['gece', -28]], 'fener': [['gece', -29], *[(lambda: metal(1500, .12), ('Ruvian', .3 + i * .42), -23, .2) for i in range(3)]], 'zahirel': [['salon', -34]], 'ruvianyol': [['ruzgar', -29], *adimlar(.2, 4.4, .52, 900, -26)], 'ithra': [['ruzgar', -27]], 'geciktiniz': [['ruzgar', -33]], 'kurulus': [['kalabalik', -34], *[(lambda: vuru(230, 120, .16, 1), .4 + i * .43, -24, (-1) ** i * .4) for i in range(10)]], 'soz': [['salon', -33], (vinlama, ('söz', -.2), -25, 0), (lambda: vuru(100, 50, .6, .3), ('söz', .5), -19, 0)], 'sugeldi': [['firtina', -17], (gurleme, 0, -10, 0)], 'karanlik': [['magara', -22], *[(lambda: metal(700, .1), ('Karanlıkta', i * .5), -27, 0) for i in range(1, 3)]], 'uunsael': [['magara', -24], (catirti, .4, -29, .3), (parilti, ('Önderleri', 1.4), -21, 0)], 'soru': [['magara', -28], (parilti, .3, -26, 0)],
 'saray': [['ari', -26]], 'nessa': [['ari', -36], ['ates', -35], (kagit, ('Okudu', -.3), -20, 0)], 'mektup': [['ari', -36], (kagit, .15, -23, 0)], 'arsiv': [['ates', -34], (kagit, ('ikinci', -.6), -21, .2)], 'altin': [['salon', -34], *paralar('Yedi', 26, .1, .2, -26), (vinlama, ('Altını', .2), -26, .5)], 'maelis': [['ari', -29]], 'kacis': [['ruzgar', -28]], 'temuva': [['ruzgar', -26], (kagit, ('Mektubu', 0), -24, 0)], 'koku': [['ruzgar', -29]], 'tekerlek': [['ruzgar', -27], (lambda: gicirti(2.2, 70), ('Bin', 0), -17, -.3), (lambda: gicirti(2.2, 88), ('Bin', .3), -19, .4), (gurleme, ('Bin', 0), -13, 0)], 'thibault': [['salon', -35], *[(cizik, ('Nessa', -.1 + i * .33), -24, .1) for i in range(6)]], 'yolda': [['gece', -26], *adimlar(.3, 3.5, .45, 1000, -27)],
 'corwen': [['ruzgar', -31], *adimlar(.2, 7, .52, 500, -27)], 'ilvane': [['ruzgar', -32]], 'sis': [['ruzgar', -27], *adimlar(.2, 5, .62, 300, -23)], 'ses': [['ruzgar', -27], (vinlama, ('Caldus', -.3), -25, .5)], 'ithriel': [['magara', -25], (parilti, ('söz', 0), -27, 0)], 'itiraf': [['magara', -24]], 'kirkgun': [['gece', -31], (lambda: metal(520, .5), .9, -20, 0)], 'uyari': [['deniz', -21], (gurleme, ('Su', 0), -14, 0)], 'guven': [['gece', -30]], 'onalti': [['magara', -28], *[(lambda: vuru(75, 45, .5, .05), ('Geriye', i * .8), -13, 0) for i in range(4)]],
 'bentyol': [['ruzgar', -29]], 'joruk': [['ruzgar', -26], *adimlar(.1, 1.7, .5, 500, -25)], 'defter': [['ates', -32], (cizik, ('sayıyı', -.9), -18, 0), (cizik, ('sayıyı', 0), -20, .1), (cizik, ('sayıyı', .4), -22, .1)], 'catlak': [['firtina', -24], (catirti, 1.2, -20, 0), (gurleme, ('ölür', -.2), -14, 0)], 'haldis': [['ates', -27]], 'duvar': [['ates', -30], (lambda: vuru(80, 45, .8, .3), ('gösterdi', -.4), -16, 0)], 'kulak': [['ates', -31]], 'tokmak': [['ruzgar', -29], (lambda: metal(430, .7), ('buldu', .1), -18, 0)], 'dumen': [['ruzgar', -27], (lambda: gicirti(1.8, 120), ('Dümeni', 0), -20, 0)], 'herkes': [['ruzgar', -29], *[(lambda: vuru(85, 45, .7, .3), (k, 0), -14, p) for k, p in (('Kuzeyden', -.3), ('güneyden', -.2), ('doğudan', .4))], (gurleme, ('Arkalarından', .1), -11, 0)],
 'meclis': [['kalabalik', -24], ['ates', -33]], 'okuma': [['ates', -34], (kagit, .3, -25, -.2)], 'tutanak': [['ates', -34], (kagit, .3, -22, 0)], 'yakalandi': [['salon', -34], (lambda: vuru(90, 45, .8, .2), ('yazmışsın', .3), -15, 0)], 'bastien': [['ates', -34]], 'taniklik': [['salon', -34], *[(lambda: vuru(70, 45, .4, .05), .4 + i * .7, -17, 0) for i in range(4)]], 'ihanet': [['gece', -31], *paralar('altınına', 12, .1, -1, -20)], 'altigun': [['kalabalik', -34], (lambda: vuru(110, 45, 1, .7), .1, -9, 0), *adimlar(.3, 1.9, .36, 600, -22)], 'ishket': [['ruzgar', -30]], 'ocak': [['ates', -20], (parilti, ('ışık', 0), -24, 0)], 'vestine': [['ruzgar', -30], (ip_, ('çekti', -.4), -20, 0), (lambda: gicirti(1, 140), ('çekti', -.2), -24, 0), (lambda: can(196), ('çekti', .55), -9, 0)], 'caldi': [['ruzgar', -31], *[(lambda: can(196), .35 + i * 1.37, -13 if i < 3 else -19, (-1) ** i * .12) for i in range(5)]],
 'ucgun': [['ruzgar', -29], *[(lambda: can(196), .3 + i * 1.6, -17 - i * 2, 0) for i in range(3)]], 'arabalar': [['teker', -21], ['ruzgar', -28]], 'kalan': [['magara', -23], (lambda: gicirti(1.6, 75), .4, -24, 0)], 'beyazcizgi': [['firtina', -23], (gurleme, 1.2, -14, 0)], 'pell': [['firtina', -20], *adimlar(4.8, 7.8, .17, 700, -26)], 'nefes': [['sualti', -17], *[(lambda: vuru(60, 40, .5, .02), .4 + i * .95, -15, 0) for i in range(7)]], 'bentac': [['firtina', -25], (lambda: gicirti(2, 65), .2, -21, 0), (gurleme, ('Suya', -.4), -9, 0), (lambda: gelgit(3.2), ('Suya', -.3), -14, 0)], 'kurtulus': [['deniz', -23], *adimlar(.4, 3.4, .75, 260, -22), (lambda: norm(bant(g(.7), 400, 1400) * zarf(.7, .12, .2)), ('Yaşıyordu', -.7), -23, -.2)], 'dusundum': [['ruzgar', -32], ['kalabalik', -36]], 'fidan': [['ruzgar', -31], (lambda: vuru(120, 70, .3, .6), 1.6, -18, 0)], 'gemi': [['deniz', -27], (gicirti, 1.4, -29, .3)], 'cozdum': [['deniz', -26], (ip_, ('çözdüm', 0), -17, .1), (lambda: gicirti(2, 90), ('çözdüm', .7), -24, .3)], 'benithra': [['deniz', -29], (parilti, ('Bu', 0), -23, 0)], 'yazi': [['ruzgar', -31], (parilti, ('Bir', -.3), -25, 0)], 'son': [['deniz', -23], (lambda: can(196, 7.5), ('Dinleyin.', 1.1), -10, 0), (lambda: can(196, 7.5), ('Dinleyin.', 3.6), -14, 0)],
}
if __name__ == '__main__':
    B = json.load(open(sys.argv[1])); Y = np.zeros((N(B['toplam']) + N(8), 2)); db = lambda d: 10 ** (d / 20)
    def koy(x, t, d, p):
        i = max(0, N(t)); x = x[:len(Y) - i]; a = (p + 1) * np.pi / 4; Y[i:i + len(x), 0] += x * db(d) * np.cos(a) * 1.414; Y[i:i + len(x), 1] += x * db(d) * np.sin(a) * 1.414
    for c in B['cekim']:
        s = c['sure']; K = [(k[0].lower().strip('.,?:!'), k[1]) for k in c['kelime']]
        def an(w):
            if not isinstance(w, tuple): return w
            q = w[0].lower().strip('.,?:!'); r = [t for k, t in K if k.startswith(q)]
            if not r: print('KELIME YOK', c['ad'], w)
            return (r[0] if r else 0) + w[1]
        if c['ad'] not in CEK: print('EFEKT YOK', c['ad'])
        for e in CEK.get(c['ad'], []):
            if isinstance(e, list):  # ortam: kenarları kesişsin
                f = .22; L = s + 2 * f; z = np.minimum(1, np.minimum(tt(L), (L - tt(L))) / (2 * f)); d = e[1] - 3
                for k, p in ((0, -.8), (1, .8)): x = ORTAM[e[0]](L)[:len(z)] * z; o = N(max(0, f - c['bas'])); koy(x[o:], max(0, c['bas'] - f), d, p)
            else: koy(e[0](), c['bas'] + an(e[1]), e[2], e[3])
        if c['gec']: koy(gelgit(1.0), c['bas'] - .28, -19, 0)
    # Kısa bir yankı ortak mekân duygusu verir
    r = rs.standard_normal((N(1.1), 2)) * np.exp(-tt(1.1) / .26)[:, None]; Y += .012 * np.stack([fftconvolve(Y[:, k], alt(r[:, k], 4500))[:len(Y)] for k in (0, 1)], 1); Y = Y[:N(B['toplam'])]; b = N(.8); Y[-b:] *= np.linspace(1, 0, b)[:, None]
    y = np.clip(Y, -1, 1); w = wave.open(sys.argv[2], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype('<i2').tobytes()); w.close(); print('tepe', round(float(np.abs(Y).max()), 2))

