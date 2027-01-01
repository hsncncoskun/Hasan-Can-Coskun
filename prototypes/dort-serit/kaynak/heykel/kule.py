# PROTOTYPE - NOT FOR PRODUCTION
# Gece şehrinin kulesi: düz yüzeyli olduğu için heykel yerine elle kuruldu. Pencere, dükkân ve tabelalar burada çizilir.
import random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
N = 1024; KAT, SUT = 17, 6   # atlas: üstte iki cephe yan yana (0-1, 0-.86), altta beton ve çatı
def doku():
    R = random.Random(7); im = Image.new('RGB', (N, N), (58, 60, 78)); em = Image.new('L', (N, N), 0); d, e = ImageDraw.Draw(im), ImageDraw.Draw(em)
    sic = [(255, 206, 128), (255, 184, 96), (255, 226, 176), (150, 226, 255), (118, 200, 255), (255, 150, 190)]; H = int(N * .86); k = H / KAT
    for c in (0, 1):
        x0 = c * 512; w = 512 / SUT
        for j in range(KAT):
            y = H - (j + 1) * k
            if j == 0:   # dükkân katı: geniş vitrin, üstünde ışıklı tabela
                for s in range(3):
                    a = x0 + 14 + s * 168; r = [(255, 196, 110), (120, 236, 255), (255, 120, 190)][(s + c) % 3]; d.rectangle((a, y + 16, a + 146, y + k - 3), fill=tuple(int(v * .86) for v in r)); e.rectangle((a, y + 16, a + 146, y + k - 3), fill=150)
                    for q in range(1, 4): d.line((a + q * 37, y + 16, a + q * 37, y + k), fill=(30, 30, 44), width=4); e.line((a + q * 37, y + 16, a + q * 37, y + k), fill=0, width=4)
                    d.rectangle((a, y + 3, a + 146, y + 13), fill=r); e.rectangle((a, y + 3, a + 146, y + 13), fill=255)
                continue
            d.rectangle((x0, y + k - 7, x0 + 512, y + k - 1), fill=(92, 94, 116)); d.rectangle((x0, y + k - 1, x0 + 512, y + k), fill=(24, 24, 36))
            for s in range(SUT):
                a = x0 + s * w + 11; b = a + w - 22; u = R.random(); yan = u < .46; r = R.choice(sic if R.random() < .5 else sic[:3]); p = (a, y + 7, b, y + k - 11); d.rectangle((a - 3, y + 4, b + 3, y + k - 8), fill=(34, 35, 50))
                if yan:
                    g = R.uniform(.62, 1); d.rectangle(p, fill=tuple(int(v * g) for v in r)); e.rectangle(p, fill=int(210 * g))
                    if R.random() < .5: q = R.uniform(.2, .6); d.rectangle((a, y + 7, b, y + 7 + (k - 18) * q), fill=tuple(int(v * g * .62) for v in r)); e.rectangle((a, y + 7, b, y + 7 + (k - 18) * q), fill=90)   # perde
                    if R.random() < .35: q = a + R.uniform(.2, .7) * (b - a); d.rectangle((q, y + 18, q + 9, y + k - 11), fill=(50, 40, 50)); e.rectangle((q, y + 18, q + 9, y + k - 11), fill=0)
                else:
                    for t in range(int(k - 18)): d.line((a, y + 7 + t, b, y + 7 + t), fill=(38 + t, 52 + t, 92 + t))
                d.line(((a + b) / 2, y + 7, (a + b) / 2, y + k - 11), fill=(30, 31, 46), width=3); e.line(((a + b) / 2, y + 7, (a + b) / 2, y + k - 11), fill=0, width=3)
                if s % 3 == 1 and j % 2: d.rectangle((a + 6, y + k - 15, a + 30, y + k - 4), fill=(150, 152, 166)); e.rectangle((a + 6, y + k - 15, a + 30, y + k - 4), fill=0)   # klima
    for x in range(0, N, 128): d.rectangle((x, H + 4, x + 126, N), fill=(80, 82, 102)) 
    d.rectangle((0, H + 4, 200, N), fill=(255, 70, 190)); e.rectangle((0, H + 4, 200, N), fill=255); d.rectangle((204, H + 4, 400, N), fill=(70, 226, 255)); e.rectangle((204, H + 4, 400, N), fill=255)   # neon renkleri
    a = np.asarray(im, np.float32) / 255; m = np.asarray(em.filter(ImageFilter.GaussianBlur(.8)), np.float32) / 255; g = np.random.default_rng(3); kir = np.asarray(Image.fromarray((g.random((64, 64)) * 255).astype(np.uint8)).resize((N, N), Image.BICUBIC), np.float32) / 255; a = np.where(m[..., None] > .2, a, a * (.72 + .5 * kir[..., None]) + (g.random((N, N, 1)) - .5) * .03)
    return np.clip(a, 0, 1), m
def kule():
    V, NN, U, F = [], [], [], []; B = (.6, .9, .98, .99)
    def yuz(p, n, uv): i = len(V); V.extend(p); NN.extend([n] * 4); U.extend([(uv[0], uv[3]), (uv[2], uv[3]), (uv[2], uv[1]), (uv[0], uv[1])]); F.extend([(i, i + 1, i + 2), (i, i + 2, i + 3)])
    def kutu(x0, y0, z0, x1, y1, z1, uvs=None, ust=True, t=B):
        for a, (p, n) in enumerate((([(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], (0, 0, 1)), ([(x1, y0, z1), (x1, y0, z0), (x1, y1, z0), (x1, y1, z1)], (1, 0, 0)), ([(x1, y0, z0), (x0, y0, z0), (x0, y1, z0), (x1, y1, z0)], (0, 0, -1)), ([(x0, y0, z0), (x0, y0, z1), (x0, y1, z1), (x0, y1, z0)], (-1, 0, 0)))): yuz(p, n, uvs[a % 2] if uvs else t)
        if ust: yuz([(x0, y1, z1), (x1, y1, z1), (x1, y1, z0), (x0, y1, z0)], (0, 1, 0), t); yuz([(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)], (0, -1, 0), t)
    c = ((0, 0, .5, .86), (.5, 0, 1, .86)); P, C = (.01, .9, .18, .98), (.21, .9, .38, .98); kutu(-2.6, 0, -2.6, 2.6, 17, 2.6, c)
    for x in (-1, 1):
        for z in (-1, 1): kutu(x * 2.6 - .28, 0, z * 2.6 - .28, x * 2.6 + .28, 17.5, z * 2.6 + .28)   # köşe kolonları
    for y in (1.02, 7, 13): kutu(-2.95, y, -2.95, 2.95, y + .24, 2.95)   # saçaklar
    kutu(-2.98, 1.1, 2.9, 2.98, 1.16, 3.02, t=P); kutu(-3.02, 7.08, -2.98, -2.94, 7.15, 2.98, t=C); kutu(2.94, 7.08, -2.98, 3.02, 7.15, 2.98, t=C); kutu(-2.98, 13.08, 2.92, 2.98, 13.15, 3.0, t=P)
    kutu(-2.75, 17, -2.75, 2.75, 17.45, 2.75); kutu(-1.9, 17.4, -1.6, .1, 18.6, .4); kutu(.8, 17.4, -.2, 2, 18.2, 1.6); kutu(1.3, 17.4, -1.7, 1.42, 21, -1.58); kutu(1.3, 20.9, -1.7, 1.42, 21.1, -1.58, t=P); kutu(-1.9, 18.1, .41, .1, 18.35, .5, t=C)
    for s in (-1, 1): kutu(s * 3.15 - .12, 2.6, 1.0, s * 3.15 + .12, 6.4, 1.9, t=(C if s > 0 else P)); kutu(s * 3.15 - .14, 2.5, 1.0 - .06, s * 3.15 + .14, 2.6, 1.96)   # dikey ışıklı tabela
    return np.array(V, np.float32), np.array(NN, np.float32), np.array(U, np.float32), np.array(F, np.int32)
