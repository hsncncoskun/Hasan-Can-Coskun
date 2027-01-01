# PROTOTYPE - NOT FOR PRODUCTION
"""Yol, tabela direği, kamyon, sandık, enkaz ve beş bölgenin çevresi. Yol +y yönünde uzar; bir parça 12 m"""
from evler import *
import evler as EVL
from figur import KOYU, CEL, PAS, KRM, TUR, SARI2, yama, goz, civata
ASF, CIZ = '#5b6068', '#f4f2ea'; G = 2.2   # şerit eni
def duz(m, x0, x1, z, renk, boy=12, bol=3.0, oyna=0, dalga=0, r=None):
    """Kenarları komşu parçayla birleşen zemin: dalga yalnız içeride"""
    bm = bmesh.new(); nx, ny = max(1, round(abs(x1 - x0) / bol)), max(1, round(boy / bol)); rr = r or random.Random(3)
    V = [[bm.verts.new((x0 + (x1 - x0) * i / nx, -boy / 2 + boy * j / ny, (z(x0 + (x1 - x0) * i / nx) if callable(z) else z) + (rr.uniform(-dalga, dalga) if 0 < j < ny and 0 < i else 0))) for j in range(ny + 1)] for i in range(nx + 1)]
    for i in range(nx):
        for j in range(ny): bm.faces.new((V[i][j], V[i + 1][j], V[i + 1][j + 1], V[i][j + 1]) if x1 > x0 else (V[i][j + 1], V[i + 1][j + 1], V[i + 1][j], V[i][j]))
    m.ekle(bm, renk, oyna=oyna)
def yol(koyu=0):
    m = Model(30); a = '#4a4f58' if koyu else ASF; W = G * 2
    for i in range(4): duz(m, -W + i * G, -W + (i + 1) * G, 0, ('#5f646c', '#595e66')[i % 2] if not koyu else ('#4a4f59', '#444953')[i % 2], bol=2.2)
    [duz(m, s * W, s * (W + 1.0), 0, '#6a6e74' if not koyu else '#50555e', bol=3) for s in (-1, 1)]; [m.kutu(s * (W + .06), 0, .005, .14, 12, .02, '#ffc933', 0) for s in (-1, 1)]
    for i in (-1, 0, 1): [m.kutu(i * G, -4.5 + j * 3, .006, .12, 1.6, .02, CIZ, 0) for j in range(4)]
    [m.kutu(s * (W + 1.1), 0, .09, .2, 12, .22, '#b9bcc0', .03) for s in (-1, 1)]; return m
def bariyer():
    m = Model(40)
    for y in (-4.5, -1.5, 1.5, 4.5): m.kutu(.06, y, .36, .09, .13, .75, '#8d959c', .02); m.kutu(-.03, y, .62, .05, .07, .07, '#ff8a2a', .01)
    m.prizma([(-.06, .42), (-.01, .46), (-.05, .55), (-.01, .64), (-.06, .68), (-.1, .64), (-.07, .55), (-.1, .46)], -6, 6, '#cfd6da', 0); return m
def gantri():
    """Dört şeridi aşan tabela köprüsü"""
    m = Model(40); W = G * 2 + 1.55
    for s in (-1, 1): m.sil(s * W, 0, 2.55, .15, 5.1, '#8d979f', 12, .12); m.kutu(s * W, 0, .14, .6, .6, .28, '#b9bcc0', .05); [m.kutu(s * W, 0, .5 + i * .22, .33, .33, .11, SARI2 if i % 2 else '#23272d', .02) for i in range(4)]
    for y in (-.2, .2):
        for z in (4.35, 4.95): m.cubuk((-W, y, z), (W, y, z), .055, '#a3adb5', 7)
        for i in range(14): x = -W + i * W / 7; m.cubuk((x, y, 4.35 + .6 * (i % 2)), (x + W / 7, y, 4.95 - .6 * (i % 2)), .03, '#a3adb5', 5)
    for i in range(4): x = -G * 1.5 + i * G; [m.cubuk((x + s * .62, -.2, 4.4), (x + s * .62, -.26, 3.4), .03, '#8d979f', 5) for s in (-1, 1)]
    return m
def levha():
    m = Model(40); m.kutu(0, .06, 0, 2.06, .08, 1.42, '#c3cace', .07, 2); [m.kutu(s * .55, .13, 0, .09, .08, 1.3, '#8d979f', .02) for s in (-1, 1)]; return m
def kemer():
    """Mermi çoğaltan kemer: mor halka"""
    m = Model(40); M_ = '#8a3fd6'
    for s in (-1, 1): m.kutu(s * .98, 0, .9, .2, .34, 1.8, M_, .06, 2); m.kutu(s * .98, 0, .1, .4, .55, .2, KOYU, .05); [m.kutu(s * .98, -.18, .4 + i * .32, .1, .03, .14, '#ffe27a', .01) for i in range(4)]
    m.kutu(0, 0, 1.9, 2.2, .36, .26, M_, .08, 2); m.kutu(0, -.02, 2.3, 1.3, .22, .62, '#5b2f86', .08, 2); return m
def sandik():
    m = Model(40); m.kutu(0, 0, .55, 1.5, 1.05, 1.0, '#c98a45', .05, 2); [m.kutu(s * .7, 0, .55, .14, 1.1, 1.06, '#8f5c2a', .03) for s in (-1, 1)]; [m.kutu(0, 0, z, 1.54, 1.1, .12, '#8f5c2a', .03) for z in (.1, 1.02)]; m.kutu(0, -.54, .56, .8, .04, .5, SARI2, .03); m.kutu(0, 0, 1.1, 1.1, .7, .05, '#a5733f', .02); return m
def enkaz(i):
    m = Model(40); r = ('#3f8fb8', '#b8483a', '#8f9a3f')[i]
    m.kutu(0, 0, .5, 1.75, 3.1, .55, r, .16, 2); m.kutu(.03, .15, .98, 1.45, 1.5, .55, r, .2, 2, D_=D(.05, .05)); m.kutu(.03, -.62, .98, 1.2, .05, .34, '#1b2530', .02, D_=D(-.45)); m.kutu(.0, -1.3, .8, 1.5, .9, .06, PAS, .03, D_=D(.35)); [m.kutu(s * .55, -1.56, .55, .3, .06, .16, '#f4f0dc', .03) for s in (-1, 1)]; m.kutu(0, -1.58, .32, 1.7, .14, .16, CEL, .04, D_=D(0, .08))
    [m.sil(s * .86, y, .32, .32, .22, '#2b2e33', 16, D_=D(0, PI / 2), b=.05) for s, y in ((-1, -1), (1, -1), (-1, 1))]; m.sil(.95, 1.1, .1, .32, .2, '#2b2e33', 16); yama(m, .3, -1.57, .42, .3, .12, KIR_, .1)
    for s in (-1, 1): m.kutu(s * .55, -2.0, .42, .9, .07, .16, TUR, .02); [m.kutu(s * .55 - .3 + q * .3, -2.04, .42, .14, .02, .15, '#ffffff', 0) for q in range(3)]; [m.cubuk((s * .55 + q * .36, -2.1, 0), (s * .55 + q * .36, -1.95, .5), .03, KOYU, 5) for q in (-1, 1)]
    return m
KIR_ = '#7d3f24'
def koni():
    m = Model(40); m.kutu(0, 0, .03, .36, .36, .06, '#23272d', .02); m.sil(0, 0, .33, .14, .58, TUR, 14, .03); m.sil(0, 0, .36, .105, .12, '#ffffff', 14, .08, b=0); return m
def somun():
    m = Model(40); bm = bmesh.new(); n = 6; a = [(math.cos(i * PI / 3), math.sin(i * PI / 3)) for i in range(6)]; L = []
    for z in (-.1, .1): L.append([[bm.verts.new((x * r, z, y * r)) for x, y in a] for r in (.3, .15)])
    for i in range(6): j = (i + 1) % 6; bm.faces.new((L[0][0][i], L[0][0][j], L[0][1][j], L[0][1][i])); bm.faces.new((L[1][0][j], L[1][0][i], L[1][1][i], L[1][1][j])); bm.faces.new((L[0][0][j], L[0][0][i], L[1][0][i], L[1][0][j])); bm.faces.new((L[0][1][i], L[0][1][j], L[1][1][j], L[1][1][i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bmesh.ops.bevel(bm, geom=bm.edges[:], offset=.025, segments=1, affect='EDGES'); m.ekle(bm, '#ffd24a'); return m
def kamyon():
    """Karayolu kar küreme kamyonu: önü +y"""
    S = '#ffb414'; m = Model(40); m.kutu(0, -.8, .75, 2.0, 4.6, .3, KOYU, .05); m.kutu(0, 1.0, 1.75, 2.05, 1.5, 1.8, S, .2, 3); m.kutu(0, 1.74, 2.05, 1.75, .06, .75, CAM, .05, cam=1); [m.kutu(s * 1.02, 1.05, 2.05, .05, .9, .7, CAM, .05, cam=1) for s in (-1, 1)]
    m.kutu(0, -1.55, 1.75, 2.1, 3.2, 1.3, '#f08a1c', .1, 2); m.kutu(0, -1.55, 2.38, 1.9, 3.0, .1, '#8b8f94', .03); [m.kure(R.uniform(-.7, .7), R.uniform(-2.8, -.3), 2.45, .3, '#a39a8c', (1, 1, .6), 1, .3) for _ in range(12)]; [m.kutu(-.9 + i * .3, -3.16, 1.75, .15, .03, 1.1, '#f8f6ee' if i % 2 else '#d8402f', 0) for i in range(7)]
    [m.sil(s * .95, y, .5, .5, .4, '#2b2e33', 18, D_=D(0, PI / 2), b=.07) for s in (-1, 1) for y in (1.0, -1.2, -2.3)]; [m.sil(s * 1.15, y, .5, .24, .05, CEL, 12, D_=D(0, PI / 2)) for s in (-1, 1) for y in (1.0, -1.2, -2.3)]; m.sil(0, 1.0, 2.78, .17, .24, '#ff9a1a', 14); m.kutu(0, 1.0, 2.68, 1.3, .24, .07, KOYU, .02)
    bm = bmesh.new(); V = []   # kavisli küreme bıçağı
    for z, y in ((0, 2.75), (.1, 2.55), (.4, 2.42), (.8, 2.48), (1.1, 2.72)): V.append([bm.verts.new((x, y - abs(x) * .22, z + .05)) for x in (-1.25, 0, 1.25)])
    for p, q in zip(V, V[1:]):
        for i in range(2): bm.faces.new((p[i], p[i + 1], q[i + 1], q[i]))
    e = bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=.09); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); m.ekle(bm, '#e2483d'); [m.cubuk((s * .6, 1.6, .7), (s * .6, 2.35, .6), .08, KOYU, 7) for s in (-1, 1)]; [m.kutu(s * .6, 1.78, 1.05, .34, .06, .24, '#fff8d8', .05) for s in (-1, 1)]; return m

# ---------------- bölgeler
def palmiye():
    m = Model(50); P = [(0, 0, 0), (.12, 0, .9), (.34, 0, 1.9), (.66, 0, 2.9), (1.05, 0, 3.8)]
    for i, (p, q) in enumerate(zip(P, P[1:])): m.cubuk(p, q, .19 - i * .025, '#b08a5a', 8); m.sil(*q, .2 - i * .025, .09, '#96713f', 8)
    for i in range(9):
        a = i * 2 * PI / 9; bm = bmesh.new(); L = []
        for j in range(6): t = j / 5; r = t * 2.1; z = .5 * math.sin(t * 2.0) - t * t * 1.15; w = .3 * math.sin(PI * min(1, t * .85 + .15)) + .02; c, s = math.cos(a), math.sin(a); L.append([bm.verts.new((1.05 + c * r - s * k * w, s * r + c * k * w, 3.85 + z - abs(k) * .12)) for k in (-1, 0, 1)])
        for p, q in zip(L, L[1:]):
            for k in range(2): bm.faces.new((p[k], q[k], q[k + 1], p[k + 1]))
        b2 = bm.copy(); bmesh.ops.reverse_faces(b2, faces=b2.faces); m.ekle(bm, ('#4fa64a', '#3f9142')[i % 2]); m.ekle(b2, '#2f7238')
    [m.kure(1.05 + math.cos(a) * .2, math.sin(a) * .2, 3.68, .13, '#7a4a2b', sub=1) for a in (0, 2, 4)]; return m
def semsiye():
    m = Model(50); m.cubuk((0, 0, 0), (0, 0, 1.9), .035, '#f4f2ea', 6)
    for i in range(10):
        bm = bmesh.new(); a0, a1 = i * PI / 5, (i + 1) * PI / 5; v = [bm.verts.new((0, 0, 2.05)), bm.verts.new((1.15 * math.cos(a0), 1.15 * math.sin(a0), 1.62)), bm.verts.new((1.15 * math.cos(a1), 1.15 * math.sin(a1), 1.62))]; bm.faces.new(v); m.ekle(bm, ('#e2483d', '#fff6e6')[i % 2])
    for s in (-1, 1): m.kutu(s * .75, 0, .22, .5, 1.3, .06, ('#3f9be0', '#ffc21a')[s > 0], .02); m.kutu(s * .75, .62, .42, .5, .06, .5, ('#3f9be0', '#ffc21a')[s > 0], .02, D_=D(-.5))
    return m
def tekne():
    m = Model(50); m.prizma([(-1.5, .5), (-1.15, 0), (1.0, 0), (1.7, .55)], -.5, .5, '#f8f6ee', .12); m.prizma([(-1.42, .36), (-1.3, .2), (1.3, .2), (1.5, .36)], -.53, .53, '#d8402f', .05); m.cubuk((.2, 0, .5), (.2, 0, 3.4), .04, '#a5733f', 6); m.prizma([(.28, .8), (1.5, .85), (.28, 3.3)], -.02, .02, '#ffffff', 0); m.prizma([(.12, .8), (-1.1, .85), (.12, 3.0)][::-1], -.02, .02, '#ffe6b0', 0); return m
def zemin(ad):
    m = Model(25); q = random.Random(11)
    if ad == 'sahil':     # solda deniz, sağda kasaba çimi
        duz(m, -5.4, -9, lambda x: -.02 + (x + 5.4) * .03, '#8fb35a', bol=1.8, oyna=.06); duz(m, -9, -17, lambda x: -.13 + (x + 9) * .09, '#efd9a4', bol=2, oyna=.05); duz(m, 5.4, 34, lambda x: 0 + max(0, x - 14) * .06, '#8fbe5a', bol=3, oyna=.08)
        for _ in range(16): x = q.uniform(-16, -9.5); m.kure(x, q.uniform(-5.5, 5.5), -.13 + (x + 9) * .09, q.uniform(.05, .12), '#d8c08a', (1, 1, .5), 1)
    elif ad == 'bozkir':
        for s in (-1, 1): duz(m, s * 5.4, s * 36, lambda x: max(0, abs(x) - 13) ** 1.25 * .1, '#d9b45a', bol=3, oyna=.14)
        for _ in range(46): s = q.choice((-1, 1)); x = s * q.uniform(6.2, 15); y = q.uniform(-5.8, 5.8); z = max(0, abs(x) - 13) ** 1.25 * .1; [m.cubuk((x, y, z), (x + q.uniform(-.22, .22), y + q.uniform(-.2, .2), z + q.uniform(.3, .6)), .03, q.choice(('#c99a3a', '#e6c466', '#a88a3a')), 3) for _ in range(3)]
    elif ad == 'dag':
        for s in (-1, 1): duz(m, s * 5.4, s * 36, lambda x: max(0, abs(x) - 8) ** 1.45 * .2, '#eef4fa', bol=2.5, oyna=.05)
        for _ in range(12): s = q.choice((-1, 1)); x = s * q.uniform(7, 18); m.kure(x, q.uniform(-5, 5), max(0, abs(x) - 8) ** 1.45 * .2, q.uniform(.3, 1.0), '#8792a3', (1, 1, .7), 1, .35)
        for _ in range(14): s = q.choice((-1, 1)); x = s * q.uniform(6, 12); m.kure(x, q.uniform(-5.5, 5.5), max(0, abs(x) - 8) ** 1.45 * .2 - .1, q.uniform(.3, .7), '#ffffff', (1.5, 1.3, .5), 2)
    elif ad == 'sehir':
        for s in (-1, 1): duz(m, s * 5.4, s * 9.5, .12, '#787f92', bol=2, oyna=.05); duz(m, s * 9.5, s * 36, .1, '#555c70', bol=4, oyna=.05); [m.kutu(s * 7.4, -5.4 + j * 1.2, .125, 3.6, .04, .02, '#666d80', 0) for j in range(10)]
    else:
        for s in (-1, 1): duz(m, s * 5.4, s * 36, lambda x: max(0, abs(x) - 12) * .1, '#8a6a52', bol=3, oyna=.18)
        for _ in range(40): s = q.choice((-1, 1)); x = s * q.uniform(6, 16); m.kutu(x, q.uniform(-5.5, 5.5), max(0, abs(x) - 12) * .1 + .04, q.uniform(.1, .5), q.uniform(.1, .5), q.uniform(.06, .2), q.choice((PAS, CEL, '#3f7fd0', KOYU, '#c9a04a')), .01, D_=D(q.uniform(-.4, .4), q.uniform(-.4, .4), q.uniform(0, 3)))
    return m
def cam():
    m = Model(50); m.sil(0, 0, .4, .17, .8, '#6b4a2e', 8)
    for i, (r, z, h) in enumerate(((1.25, 1.25, 1.5), (1.0, 2.1, 1.35), (.74, 2.9, 1.2), (.45, 3.6, 1.0))): m.sil(0, 0, z, r, h, ('#2f6a4a', '#357553')[i % 2], 11, .05, b=0); m.sil(0, 0, z + h * .2, r * .68, h * .62, '#f6fafd', 11, .04, b=0)
    return m
def turbin():
    m = Model(50); m.sil(0, 0, 4.5, .28, 9, '#f4f6f4', 12, .15); m.kutu(0, -.1, 9.1, .5, 1.1, .5, '#f4f6f4', .15, 2); k = Model(50); k.kure(0, 0, 0, .25, '#e4e8ea')
    for i in range(3): k.M = D(0, i * 2 * PI / 3, 0); k.prizma([(-.06, .1), (.1, .1), (.34, .8), (.08, 3.9), (-.03, 3.9), (-.12, .8)], -.04, .04, '#fafbf9', .015); k.kutu(.02, 0, 3.55, .13, .09, .3, '#d8402f', .01)
    return m, k
def saman():
    m = Model(50); m.sil(0, 0, .6, .62, 1.1, '#e8c25a', 20, D_=D(0, PI / 2)); [m.sil(s * .556, 0, .6, r, .02, '#c99a3a', 18, D_=D(0, PI / 2), b=0) for s in (-1, 1) for r in (.5, .3)]; [m.sil(x, 0, .6, .63, .05, '#a8813a', 20, D_=D(0, PI / 2), b=0) for x in (-.3, .3)]; return m
def traktor():
    m = Model(45); m.kutu(0, -.5, .95, .8, 1.6, .6, '#d8402f', .1, 2); m.kutu(0, .7, 1.2, 1.1, .9, .5, '#d8402f', .1, 2); [m.cubuk((sx * .48, y, 1.4), (sx * .48, y, 2.3), .04, KOYU, 5) for sx in (-1, 1) for y in (.35, 1.05)]; m.kutu(0, .7, 2.34, 1.25, 1.0, .1, '#f4f2ea', .04); [m.sil(s * .72, .75, .72, .72, .36, '#2b2e33', 20, D_=D(0, PI / 2), b=.06) for s in (-1, 1)]; [m.sil(s * .9, .75, .72, .36, .05, SARI2, 14, D_=D(0, PI / 2)) for s in (-1, 1)]; [m.sil(s * .5, -1.05, .42, .42, .24, '#2b2e33', 16, D_=D(0, PI / 2), b=.05) for s in (-1, 1)]; m.sil(.2, -.7, 1.6, .05, .8, KOYU, 8); return m
def tepe(renk, kar=None, sekil=0):
    """Uzak dağ sırtı"""
    m = Model(25); bm = bmesh.new(); q = random.Random(5 + sekil); bmesh.ops.create_cone(bm, cap_ends=False, segments=9, radius1=9, radius2=.6, depth=11); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=2, use_grid_fill=True)
    for v in bm.verts: k = 1 + q.uniform(-.16, .16); v.co.x *= k; v.co.y *= k; v.co.z += 5.5 + q.uniform(-.5, .5)
    if kar: bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 6.4), plane_no=(.06, .03, 1)); b2 = bm.copy(); bmesh.ops.delete(b2, geom=[f for f in b2.faces if f.calc_center_median().z < 6.4 + .0], context='FACES'); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.calc_center_median().z >= 6.4], context='FACES'); m.ekle(b2, kar, duz=1)
    m.ekle(bm, renk, duz=1); return m
def kule(i):
    m = Model(40); q = random.Random(20 + i); w, d, h, c = ((5, 5, 15, '#3d4a78'), (6, 5, 10.5, '#7a4a78'), (4.4, 4.4, 20, '#2f6a80'))[i]; m.kutu(0, 0, h / 2, w, d, h, c, .1); m.kutu(0, 0, h + .2, w + .3, d + .3, .4, '#8f97b8', .08)
    for a in range(4):
        en = w if a % 2 == 0 else d
        with Yuz_(m, a, w, d):
            n = int(en / 1.05)
            for k in range(int(h / 1.3) - 1):
                for j in range(n): m.kutu(-en / 2 + en * (j + .5) / n, -.02, 1.9 + k * 1.3, .62, .06, .78, '#ffd98a' if q.random() < .62 else '#8fd0ff', 0, cam=1)
            m.kutu(0, -.05, .75, en * .84, .1, 1.0, ('#ff5a8a', '#3fd0e8', '#ffb43a')[(a + i) % 3], .03, cam=1); m.kutu(0, -.3, 1.38, en * .9, .6, .1, '#23272d', .03)
    if i == 2: m.sil(0, 0, h + 1.8, .09, 3.2, '#d8402f', 8, .03)
    if i == 1: m.kutu(0, 0, h + 1.1, 3.6, .3, 1.5, '#23272d', .05); m.kutu(0, -.17, h + 1.1, 3.3, .06, 1.2, '#ff5a8a', .02, cam=1)
    if i == 0: [m.cubuk((x, y, h + .3), (x, y, h + 1.3), .07, KOYU, 5) for x in (-.7, .7) for y in (-.7, .7)]; m.sil(0, 0, h + 2.1, 1.0, 1.7, '#a5733f', 14); m.sil(0, 0, h + 3.2, 1.1, .6, '#6b4a2e', 14, .05)
    return m
Yuz_ = EVL.Yuz
def lamba():
    m = Model(50); m.sil(0, 0, 2.7, .09, 5.4, '#6f7a86', 10, .06); m.cubuk((0, 0, 5.35), (-1.3, 0, 5.7), .05, '#6f7a86', 7); m.kutu(-1.6, 0, 5.7, .8, .26, .12, '#4a525c', .04); m.kutu(-1.6, 0, 5.63, .66, .18, .05, '#ffe9b0', 0, cam=1); m.kutu(0, 0, .25, .3, .3, .5, '#8d959c', .04); return m
def yigin(i):
    m = Model(40); q = random.Random(40 + i); renk = (PAS, CEL, '#3f7fd0', '#d8402f', '#c9a04a', KOYU, '#2f9a5c', '#8f5c2a')
    if i < 2:
        for _ in range(64): t = q.random(); r = 2.5 * (1 - t) ** .7; a = q.uniform(0, 6.3); m.kutu(r * math.cos(a), r * math.sin(a), t * 2.9 + .1, q.uniform(.4, 1.1), q.uniform(.3, .9), q.uniform(.12, .5), q.choice(renk), .03, D_=D(q.uniform(-.7, .7), q.uniform(-.7, .7), q.uniform(0, 3)))
        for _ in range(6): a = q.uniform(0, 6.3); m.sil(2.3 * math.cos(a), 2.3 * math.sin(a), q.uniform(.2, .9), .42, .24, '#2b2e33', 14, D_=D(q.uniform(-.6, .6), q.uniform(-.6, .6)), b=.05)
    else:   # üst üste ezilmiş arabalar
        for k in range(4): c = q.choice(('#3f8fb8', '#d8402f', '#ffc21a', '#2f9a5c', '#f4f2ea')); dx = q.uniform(-.25, .25); m.kutu(dx, 0, .42 + k * .82, 1.9, 3.5, .5, c, .14, 2, D_=D(0, q.uniform(-.05, .05), q.uniform(-.15, .15))); m.kutu(dx, .1, .78 + k * .82, 1.5, 1.7, .26, '#1b2530', .06); [m.sil(dx + s * .93, y, .3 + k * .82, .28, .16, '#2b2e33', 12, D_=D(0, PI / 2)) for s in (-1, 1) for y in (-1.1, 1.1)]
    return m
def fabrika():
    m = Model(40); m.kutu(0, 0, 2.2, 8, 5, 4.4, '#7a4f45', .08); [m.prizma([(-4 + i * 2, 4.4), (-2 + i * 2, 4.4), (-4 + i * 2, 5.7)], -2.5, 2.5, '#4a5058', .03) for i in range(4)]; [m.kutu(-3.2 + i * 1.6, -2.52, 2.5, 1.0, .06, 1.5, '#ffb45a', .0, cam=1) for i in range(5)]; m.kutu(0, -2.53, .8, 1.6, .08, 1.6, KOYU, .03)
    for x, h in ((-2.6, 9), (2.8, 11)): m.sil(x, 1, h / 2, .6, h, '#a8624a', 14, .42); m.sil(x, 1, h - .7, .47, .6, '#f4f2ea', 14); m.sil(x, 1, h + .05, .52, .2, KOYU, 14)
    return m
def reklam(renk, r2):
    m = Model(40); [m.cubuk((x, 0, 0), (x, 0, 3.2), .1, '#6f7a86', 8) for x in (-1.5, 1.5)]; m.kutu(0, 0, 4.3, 5, .2, 2.5, '#4a525c', .05); m.kutu(0, -.12, 4.3, 4.7, .04, 2.2, renk, 0); m.kutu(-1.3, -.15, 4.3, 1.5, .03, 1.5, r2, .05, D_=D(0, PI / 4)); [m.kutu(1.0, -.15, 4.9 - i * .55, 2.0 - i * .4, .03, .26, '#fff8e6', .03) for i in range(3)]; [m.kutu(x, -.5, 5.7, .3, .4, .1, KOYU, .03) for x in (-1.6, 0, 1.6)]; return m
def bulut(i):
    m = Model(60); q = random.Random(60 + i); [m.kure((k - 2) * 1.3, q.uniform(-.4, .4), q.uniform(0, .5) + (.7 if k == 2 else .2), q.uniform(.9, 1.5), '#ffffff', (1.15, 1, .8), 2) for k in range(5)]; return m
def hepsi():
    o = dict(yol=yol(), yol_gece=yol(1), bariyer=bariyer(), gantri=gantri(), levha=levha(), kemer=kemer(), sandik=sandik(), koni=koni(), somun=somun(), kamyon=kamyon(), palmiye=palmiye(), semsiye=semsiye(), tekne=tekne(), cam=cam(), saman=saman(), traktor=traktor(), lamba=lamba(), fabrika=fabrika(), reklam0=reklam('#1f8fd0', '#ffc21a'), reklam1=reklam('#d8402f', '#fff3dc'), bulut0=bulut(0), bulut1=bulut(1))
    o.update({f'enkaz{i}': enkaz(i) for i in range(3)}); o.update({f'z_{a}': zemin(a) for a in ('sahil', 'bozkir', 'dag', 'sehir', 'hurda')}); o.update({f'kule{i}': kule(i) for i in range(3)}); o.update({f'yigin{i}': yigin(i) for i in range(3)}); o['turbin'], o['turbin_k'] = turbin()
    o['tepe_kar'] = tepe('#7f8ea8', '#ffffff'); o['tepe_kar2'] = tepe('#75849f', '#ffffff', 1); o['tepe_toprak'] = tepe('#c79a5a', None, 2); o['tepe_yesil'] = tepe('#6fa860', None, 3); o['tepe_pas'] = tepe('#7a5046', None, 4); return o
