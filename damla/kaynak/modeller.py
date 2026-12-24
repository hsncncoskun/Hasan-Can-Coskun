"""Damla'nın modelleri. Çalıştırma: PY=$(bash .claude/skills/blender/scripts/kur.sh); "$PY" damla/kaynak/modeller.py damla/modeller.glb
Her model köşe renkli tek parça; gölgelenme (AO) renge işlenir, bu yüzden doku dosyası gerekmez."""
import bpy, bmesh, math, random, sys
from mathutils import Vector, Matrix, noise
from mathutils.bvhtree import BVHTree
from math import pi, sin, cos

bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(4)
MAT = bpy.data.materials.new('hamur')

def lin(h):
    f = lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4
    return tuple(f(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4))

# ---- Parçalar: (köşeler, yüzler, renk) ----
def bm_al(bm, renk, m=None):
    if m is not None: bm.transform(m)
    bm.verts.ensure_lookup_table()
    v = [x.co.copy() for x in bm.verts]; idx = {x: i for i, x in enumerate(bm.verts)}
    f = [[idx[a] for a in y.verts] for y in bm.faces]; bm.free()
    return (v, f, renk)

def yer(x, y, z, rx=0, ry=0, rz=0, s=(1, 1, 1)):
    return Matrix.Translation((x, y, z)) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Diagonal((*s, 1))

def kure(renk, p, r, s=(1, 1, 1), n=14, rot=(0, 0, 0)):
    b = bmesh.new(); bmesh.ops.create_uvsphere(b, u_segments=n, v_segments=max(5, n * 2 // 3), radius=r)
    return bm_al(b, renk, yer(*p, *rot, s))

def donel(renk, prof, p=(0, 0, 0), n=16, rot=(0, 0, 0), s=(1, 1, 1)):
    """Profili (yarıçap, yükseklik) z çevresinde döndür"""
    v, f = [], []
    for r, z in prof:
        if r < 1e-5: v.append([len(v)]); continue
        v.append(None)
    pts, halka = [], []
    for r, z in prof:
        if r < 1e-5: halka.append([len(pts)]); pts.append(Vector((0, 0, z)))
        else:
            halka.append(list(range(len(pts), len(pts) + n)))
            pts += [Vector((cos(i / n * 2 * pi) * r, sin(i / n * 2 * pi) * r, z)) for i in range(n)]
    for a, b in zip(halka, halka[1:]):
        for i in range(n):
            j = (i + 1) % n
            if len(a) == 1 and len(b) == 1: continue
            if len(a) == 1: f.append([a[0], b[j], b[i]])
            elif len(b) == 1: f.append([a[i], a[j], b[0]])
            else: f.append([a[i], a[j], b[j], b[i]])
    m = yer(*p, *rot, s)
    return ([m @ q for q in pts], f, renk)

def silindir(renk, p, r1, r2, h, n=14, e=.06, rot=(0, 0, 0)):
    e = min(e, h * .45, max(r1, r2) * .6)
    return donel(renk, [(0, 0), (max(r1 - e, .001), 0), (r1, e), (r2, h - e), (max(r2 - e, .001), h), (0, h)], p, n, rot)

def kutu(renk, p, s, e=.08, rot=(0, 0, 0), k=2):
    b = bmesh.new(); bmesh.ops.create_cube(b, size=1); b.transform(Matrix.Diagonal((*s, 1)))
    bmesh.ops.bevel(b, geom=b.edges[:], offset=min(e, min(s) * .45), segments=k, affect='EDGES', profile=.5)
    return bm_al(b, renk, yer(*p, *rot))

def tup(renk, yol, r, n=8):
    """Yol boyunca boru; r sayı ya da liste"""
    yol = [Vector(q) for q in yol]; rr = r if isinstance(r, list) else [r] * len(yol); pts, f = [], []
    for i, q in enumerate(yol):
        d = (yol[min(i + 1, len(yol) - 1)] - yol[max(i - 1, 0)]).normalized()
        a = d.cross(Vector((0, 1, 0)) if abs(d.y) < .9 else Vector((1, 0, 0))).normalized(); b = d.cross(a)
        pts += [q + (a * cos(j / n * 2 * pi) + b * sin(j / n * 2 * pi)) * rr[i] for j in range(n)]
    for i in range(len(yol) - 1):
        for j in range(n): f.append([i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j])
    f += [list(range(n))[::-1], list(range(len(pts) - n, len(pts)))]
    return (pts, f, renk)

def model(ad, parcalar, zemin=True, yumru=.035, ao=1.0, ust=None):
    """ust: (renk, eşik) yukarı bakan yüzeylere kar/yosun sürer"""
    V, F, C = [], [], []
    for v, f, renk in parcalar:
        o = len(V); V += v; F += [[i + o for i in y] for y in f]; C += [lin(renk)] * len(v)
    if yumru: V = [v + noise.noise_vector(v * 2.3) * yumru + noise.noise_vector(v * 6) * yumru * .3 for v in V]
    me = bpy.data.meshes.new(ad); me.from_pydata(V, [], F); me.update()
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); me.update()
    N = [v.normal.copy() for v in me.vertices]
    AV, AF = list(V), list(F)
    if zemin:
        o = len(AV); AV += [Vector((x, y, -.01)) for x, y in ((-20, -20), (20, -20), (20, 20), (-20, 20))]; AF.append([o, o + 1, o + 2, o + 3])
    agac = BVHTree.FromPolygons(AV, AF); rnd = random.Random(1)
    yon = []
    for i in range(44):
        z = (i + .5) / 44; a = i * 2.39996; r = math.sqrt(1 - z * z); yon.append(Vector((cos(a) * r, sin(a) * r, z)))
    at = me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
    for i, v in enumerate(V):
        q = N[i].to_track_quat('Z', 'Y'); acik = top = 0
        for d in yon:
            w = d.z; top += w; hit = agac.ray_cast(v + N[i] * .02, q @ d, 1.4)
            acik += w * (1 if hit[0] is None else min(1, hit[3] / 1.4) ** .8)
        a = 1 - ao * .72 * (1 - acik / top); c = C[i]
        if ust and N[i].z > ust[1]: c = lin(ust[0])
        # Gölge soğuk, ışık sıcak kalsın
        at.data[i].color = (c[0] * a ** 1.15, c[1] * a ** 1.05, c[2] * a ** .85, 1)
    me.shade_smooth(); me.materials.append(MAT)
    ob = bpy.data.objects.new(ad, me); bpy.context.collection.objects.link(ob)
    return ob

YES, YES2, KOYU, GOV = '6cbf4b', '8fd45a', '3c8f4f', '9a6240'
GRI, GRI2, KAR, SIYAH, KREM = 'a9a3b8', '8d86a3', 'f6fbff', '2b2440', 'fff1d6'
KIR, TUR, SARI, MAVI, PEM, MOR = 'ef5a4c', 'ff9a3d', 'ffcf3f', '4aa8e8', 'ff8fb3', '9a7be0'

def goz(x, y, z, r=.09, ara=.2):
    o = []
    for s in (-1, 1): o += [kure(SIYAH, (x + s * ara, y, z), r, n=10), kure('ffffff', (x + s * ara - .03, y - r * .75, z + r * .4), r * .36, n=6)]
    return o

# ---- Damla'nın üç hâli. Yüzü oyunda eklenir. ----
pr = [(0, 0), (.3, .02), (.52, .12), (.66, .34), (.68, .56), (.61, .8), (.47, 1.03), (.32, 1.25), (.2, 1.47), (.11, 1.66), (.05, 1.79), (0, 1.84)]
def yumusat(p, k=4):
    o = []
    for i in range(len(p) - 1):
        a, b, c, d = p[max(i - 1, 0)], p[i], p[i + 1], p[min(i + 2, len(p) - 1)]
        for j in range(k):
            t = j / k; o.append(tuple(max(0, .5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t ** 3)) for n in (0, 1)))
    return o + [p[-1]]
d = donel('ffffff', yumusat(pr), n=44)
def kivir(v):
    t = max(0, v.z - .9); return Vector((v.x + t * t * .42, v.y, v.z - t * t * .12))
model('damla_su', [([kivir(v) for v in d[0]], d[1], d[2])], False, 0, 0)
model('damla_buz', [kutu('ffffff', (0, 0, .62), (1.16, 1.06, 1.16), .22, (0, 0, 0), 3)], False, .03, 0)
model('damla_buhar', [kure('ffffff', q, r, n=16) for q, r in [((0, 0, .7), .62), ((-.55, .05, .55), .4), ((.55, .05, .55), .42), ((-.28, .1, 1.1), .38), ((.3, .08, 1.12), .36), ((.02, .1, .25), .36), ((.25, .1, -.05), .2), ((.12, .1, -.28), .11)]], False, 0, .5)

# ---- Ağaç, taş, çiçek ----
model('agac', [silindir(GOV, (0, 0, 0), .26, .17, 1.3), kure(YES, (0, 0, 2.1), .95, n=16), kure(YES2, (.55, -.2, 1.75), .55), kure(YES, (-.6, .1, 1.8), .58), kure(YES2, (.05, -.1, 2.85), .55)] + [kure(KIR, q, .11, n=8) for q in ((.4, -.85, 2.2), (-.45, -.8, 1.95), (.85, -.5, 1.85), (-.1, -.85, 2.65))], yumru=.07)
model('agac2', [silindir(GOV, (0, 0, 0), .22, .15, 1.6), kure('f7a8c0', (0, 0, 2.3), .85, (1, 1, .85)), kure('ffc3d3', (.6, 0, 2.0), .5), kure('ffb3c7', (-.55, -.15, 2.1), .55), kure('ffd3de', (.1, -.1, 2.9), .5)], yumru=.07)
kat = [(1.15, .7, 1.2), (.92, 1.45, 1.1), (.66, 2.15, 1.05)]
cam = lambda: [silindir(GOV, (0, 0, 0), .2, .16, .9)] + [donel(KOYU, [(0, z + .12), (r * .85, z), (r, z + .12), (r * .55, z + h * .55), (.02, z + h), (0, z + h)], n=14) for r, z, h in kat]
model('cam', cam(), yumru=.05)
model('cam_kar', cam(), yumru=.05, ust=(KAR, .38))
model('cali', [kure(YES, (0, 0, .35), .5), kure(YES2, (.42, -.05, .28), .36), kure(KOYU, (-.42, .05, .28), .38)], yumru=.06)
model('palmiye', [tup('c98d56', [(0, 0, 0), (.12, 0, .8), (.38, 0, 1.6), (.8, 0, 2.3)], [.24, .19, .16, .14])] + [([Matrix.Translation((.8, 0, 2.3)) @ Matrix.Rotation(a, 4, 'Z') @ v for v in k[0]], k[1], k[2]) for a in [i * pi / 3 + .3 for i in range(6)] for k in [tup(YES if int(a * 3) % 2 else KOYU, [(0, 0, 0), (.5, 0, .22), (1.0, 0, .08), (1.4, 0, -.4)], [.08, .24, .19, .03], 6)]] + [kure('8a5a3a', (.72, -.15, 2.15), .15, n=8), kure('8a5a3a', (.95, .08, 2.12), .15, n=8)], yumru=.03)
def kaya(ad, renk, r, tohum, ust=None):
    p = []
    rn = random.Random(tohum)
    for i in range(4): p.append(kure(renk, (rn.uniform(-.5, .5) * r, rn.uniform(-.4, .4) * r, .3 * r), r * rn.uniform(.45, .8), (1, rn.uniform(.8, 1.1), rn.uniform(.7, 1.1)), 9))
    model(ad, p, yumru=.16 * r, ust=ust)
kaya('kaya', GRI, 1, 1); kaya('kaya_yosun', GRI2, 1.1, 5, ('7fb85a', .7)); kaya('kaya_kar', 'a7b4d6', 1.1, 8, (KAR, .5)); kaya('kaya_deniz', 'c9a68f', 1.1, 9)
model('tas', [kutu(GRI, (0, 0, 0), (1, .9, 1), .2, (0, 0, 0), 2)], False, .09, .3)
model('mantar', [silindir(KREM, (0, 0, 0), .16, .12, .4), donel(KIR, [(0, .36), (.3, .34), (.42, .42), (.34, .62), (.16, .76), (0, .8)])] + [kure('ffffff', q, .07, n=6) for q in ((.2, -.22, .62), (-.2, -.2, .66), (0, -.33, .5), (0, 0, .8))], yumru=.02)
model('cicek_sap', [tup(KOYU, [(0, 0, 0), (.04, 0, .35), (0, 0, .75)], [.06, .05, .05], 6), kure(YES, (.17, 0, .3), .16, (1, .5, .4), 8, (0, -.5, 0)), kure(YES, (-.15, 0, .42), .14, (1, .5, .4), 8, (0, .5, 0))], yumru=0)
def tac(ad, renk, n, ic, r=.21, uz=.24):
    model(ad, [kure(renk, (cos(i / n * 2 * pi) * uz, -.02, sin(i / n * 2 * pi) * uz), r, (1, .45, 1), 9) for i in range(n)] + [kure(ic, (0, -.09, 0), .17, (1, .6, 1), 10), kure(SIYAH, (-.06, -.19, .03), .025, n=6), kure(SIYAH, (.06, -.19, .03), .025, n=6)], False, 0, .7)
tac('cicek_a', PEM, 6, SARI); tac('cicek_b', SARI, 8, TUR, .15, .27); tac('cicek_c', MOR, 5, SARI, .24, .24)
model('ot', [tup(YES if i % 2 else YES2, [(x, y, 0), (x * 1.5, y * 1.5, .22), (x * 2.6, y * 2.6, .4)], [.05, .04, .01], 4) for i, (x, y) in enumerate([(.06, 0), (-.05, .04), (0, -.07), (-.08, -.05), (.05, .08)])], yumru=0)

# ---- Kapılar ----
taslar = []
for i in range(9):
    a = pi * (i / 8); taslar.append(kutu(GRI if i % 2 else GRI2, (cos(a) * 3.1, 0, 2.3 + sin(a) * 2.1), (1.15, 1.3, 1.0), .2, (0, -a, 0)))
for s in (-1, 1):
    for k in range(3): taslar.append(kutu(GRI2 if k % 2 else GRI, (s * 3.15, 0, .4 + k * .85), (1.3, 1.4, .86), .2, (0, 0, s * .05 * k)))
model('kemer', taslar, yumru=.07, ust=('7fb85a', .85))
model('kemer_kar', taslar, yumru=.07, ust=(KAR, .6))
model('izgara', [silindir('d99a5b', (x, 0, 0), .15, .13, 3.9 - abs(x) * .42, 9) for x in (-2.2, -1.32, -.44, .44, 1.32, 2.2)] + [silindir('b87843', (-2.6, .02, z), .12, .12, 5.2, 8, rot=(0, pi / 2, 0)) for z in (.75, 2.35)], yumru=.04)

# ---- Hayvanlar ve arkadaşlar (yüzleri -Y'ye bakar) ----
model('ordek', [kure(SARI, (0, .1, .42), .45, (1, 1.2, .85)), kure(SARI, (0, -.25, .98), .32), kure(TUR, (0, -.56, .92), .15, (1.1, 1, .5), 10), kure('ffbf2e', (.4, .15, .45), .22, (.4, 1.1, .7), 10), kure('ffbf2e', (-.4, .15, .45), .22, (.4, 1.1, .7), 10), kure(SARI, (0, .62, .62), .16, (.8, 1.2, .8), 8)] + goz(0, -.5, 1.07, .055, .14), yumru=.015)
model('kirpi', [kure('8b5e48', (0, .12, .42), .5, (1, 1.15, .9), 18), kure('f3cfa5', (0, -.38, .32), .32, (1, .9, .85)), kure(SIYAH, (0, -.7, .32), .075, n=8)] + [donel('6d4636', [(.07, 0), (0, .3)], (cos(a) * r, .12 + sin(b) * .2 + .1, .42 + .42 * k), 5, (sin(a) * .2 - .5 * k * 0, cos(a) * 1.0 * (1 - k * .5), 0)) for k, r, m in ((.2, .47, 8), (.65, .36, 7), (.95, .15, 4)) for i in range(m) for a in [i / m * 2 * pi] for b in [a]] + goz(0, -.6, .46, .05, .13) + [kure('f3cfa5', (s * .22, -.72 + .3, .62), .09, n=8) for s in (-1, 1)], yumru=.015)
model('penguen', [kure('39406b', (0, 0, .62), .5, (1, .9, 1.22), 16), kure('ffffff', (0, -.17, .55), .4, (.9, .8, 1.15), 14), kure(TUR, (0, -.5, .88), .1, (1.1, 1.2, .6), 8)] + [kure('39406b', (s * .5, 0, .62), .3, (.28, .6, 1), 9, (0, s * .35, 0)) for s in (-1, 1)] + [kure(TUR, (s * .2, -.2, .06), .17, (1, 1.4, .4), 8) for s in (-1, 1)] + goz(0, -.43, 1.02, .055, .15) + [tup(KIR, [(cos(a) * .47, sin(a) * .43, .7) for a in [i / 12 * 2 * pi for i in range(13)]], .085, 6), kutu(KIR, (.24, -.46, .5), (.16, .08, .36), .03)], yumru=.012)
model('kardanadam', [kure(KAR, (0, 0, .6), .68, n=16), kure(KAR, (0, 0, 1.45), .48), kure(KAR, (0, 0, 2.08), .36), donel(TUR, [(.08, 0), (0, .42)], (0, -.32, 2.08), 7, (pi / 2, 0, 0)), silindir('4b3f72', (0, 0, 2.33), .4, .4, .07), silindir('4b3f72', (0, 0, 2.36), .27, .25, .4), tup(KIR, [(cos(a) * .36, sin(a) * .36, 1.82) for a in [i / 12 * 2 * pi for i in range(13)]], .1, 6)] + [kure(SIYAH, (0, -.47, z), .06, n=6) for z in (1.3, 1.52)] + goz(0, -.31, 2.2, .05, .13) + [tup(GOV, [(s * .4, 0, 1.5), (s * .8, -.05, 1.75), (s * 1.0, -.1, 2.0)], [.05, .04, .03], 5) for s in (-1, 1)], yumru=.02)
model('balina', [kure('4a86c8', (0, .3, .75), 1.3, (.95, 1.35, .72), 20), kure('e6f3ff', (0, .1, .45), 1.22, (.88, 1.3, .55), 18), tup('4a86c8', [(0, 1.7, .8), (0, 2.4, 1.2), (0, 2.8, 1.75)], [.55, .3, .16], 9), kure('4a86c8', (.42, 2.95, 1.95), .42, (1.2, .5, .28), 10, (0, -.4, .3)), kure('4a86c8', (-.42, 2.95, 1.95), .42, (1.2, .5, .28), 10, (0, .4, -.3))] + [kure('3c74b5', (s * 1.2, -.1, .45), .5, (1, .55, .25), 10, (0, s * .5, 0)) for s in (-1, 1)] + goz(0, -1.22, .92, .1, .55) + [kure(PEM, (s * .8, -1.05, .68), .13, (1, .5, .7), 8) for s in (-1, 1)], False, .02, .45)
model('balik', [kure(TUR, (0, 0, 0), .3, (.55, 1.1, .8), 12), kure(KREM, (0, -.02, 0), .31, (.5, .3, .75), 10), kure(TUR, (0, .42, 0), .2, (.25, .8, 1.1), 8)] + [kure(SIYAH, (s * .13, -.2, .07), .045, n=7) for s in (-1, 1)], False, 0)
model('yengec', [kure(KIR, (0, 0, .28), .36, (1.25, .9, .7), 14)] + [kure(KIR, (s * .55, -.22, .42), .17, (1, .8, 1.1), 9) for s in (-1, 1)] + [tup(KIR, [(s * .36, y, .22), (s * .6, y * 1.4, .24), (s * .68, y * 1.6, 0)], .05, 5) for s in (-1, 1) for y in (-.12, .08, .26)] + [tup(KIR, [(s * .13, -.2, .45), (s * .14, -.24, .68)], .035, 5) for s in (-1, 1)] + goz(0, -.26, .72, .085, .14), yumru=.01)
model('yelkenli', [donel('d9764a', [(0, 0), (.45, .02), (.72, .35), (.78, .5), (.66, .5), (.6, .4), (0, .38)], s=(1, 1.7, 1), n=18), silindir(GOV, (0, 0, .3), .06, .05, 2.3, 8), kutu('fff7e8', (0, -.42, 1.55), (.06, .85, 1.5), .03, (.18, 0, 0)), kutu(KIR, (0, .42, 1.35), (.06, .62, 1.05), .03, (-.2, 0, 0)), kutu(SARI, (0, .15, 2.62), (.04, .36, .2), .02)], False, .02)
model('fener', [donel(GRI, [(0, 0), (1.3, 0), (1.35, .25), (1.0, .55), (0, .6)], n=14), silindir('fff7ee', (0, 0, .5), .72, .62, .9), silindir(KIR, (0, 0, 1.35), .63, .56, .8), silindir('fff7ee', (0, 0, 2.1), .57, .5, .8), silindir(KIR, (0, 0, 2.85), .7, .7, .16), silindir(SARI, (0, 0, 2.95), .34, .34, .55, 10), donel(KIR, [(.58, 0), (.5, .1), (0, .62)], (0, 0, 3.45)), kutu('7a4b34', (0, -.7, .9), (.36, .12, .62), .08)], yumru=.03)
def evcik(ad, d, c): model(ad, [kutu(d, (0, 0, .7), (1.7, 1.5, 1.4), .14), kutu(c, (.5, 0, 1.72), (1.42, 1.9, .2), .08, (0, .72, 0)), kutu(c, (-.5, 0, 1.72), (1.42, 1.9, .2), .08, (0, -.72, 0)), kutu(d, (0, 0, 1.55), (1.0, 1.42, .6), .1), kutu('8a5a3a', (-.35, -.76, .5), (.5, .1, .95), .08), kure(SARI, (-.2, -.84, .5), .045, n=6), kutu(SARI, (.42, -.76, .8), (.48, .08, .48), .06), kutu('ffffff', (.42, -.81, .8), (.05, .05, .48), .01), kutu('ffffff', (.42, -.81, .8), (.48, .05, .05), .01), kutu('b56a50', (.55, .3, 2.05), (.3, .3, .7), .06)], yumru=.03)
evcik('ev', KREM, KIR); evcik('ev2', 'cfe8ff', '5a78c9')
model('degirmen', [kutu('f4dfbd', (0, 0, 1.1), (2, 1.9, 2.2), .16), kutu('a8573f', (.58, 0, 2.6), (1.75, 2.3, .22), .08, (0, .72, 0)), kutu('a8573f', (-.58, 0, 2.6), (1.75, 2.3, .22), .08, (0, -.72, 0)), kutu('f4dfbd', (0, 0, 2.35), (1.2, 1.85, .8), .1), kutu('8a5a3a', (0, -.96, .6), (.62, .1, 1.15), .08), kutu(SARI, (0, -.97, 1.85), (.5, .08, .45), .06), silindir(GOV, (0, 0, 1.2), .12, .12, 1.7, 8, rot=(0, pi / 2, 0))], yumru=.035)
c = [silindir('9a6240', (-.3, 0, 0), .24, .24, .62, 10, rot=(0, pi / 2, 0))]
for i in range(8):
    a = i / 8 * 2 * pi; c += [kutu('b87843', (0, cos(a) * .72, sin(a) * .72), (.12, 1.4, .14), .04, (a, 0, 0)), kutu('d99a5b', (0, cos(a) * 1.42, sin(a) * 1.42), (.62, .1, .5), .03, (a + pi / 2, 0, 0))]
for x in (-.27, .27): c.append(tup('b87843', [(x, cos(i / 16 * 2 * pi) * 1.3, sin(i / 16 * 2 * pi) * 1.3) for i in range(17)], .09, 6))
model('cark', c, False, .01)
model('kopru', [kutu('c98d56' if i % 2 else 'b87843', (x, 0, 1.1 + .7 * cos(x / 4.2 * pi / 2 * .9)), (.62, 1.7, .16), .05, (0, x * .11, 0)) for i, x in enumerate([-3.9 + k * .65 for k in range(13)])] + [silindir(GOV, (x, y, .6 + .7 * cos(x / 4.2 * pi / 2 * .9)), .09, .08, 1.5, 7) for x in (-3.6, 0, 3.6) for y in (-.8, .8)] + [tup(GOV, [(x, y, 2.0 + .7 * cos(x / 4.2 * pi / 2 * .9)) for x in (-3.6, -1.8, 0, 1.8, 3.6)], .06, 6) for y in (-.8, .8)], yumru=.02)

# ---- Gökyüzü ----
model('gunes', [kure(SARI, (0, 0, 0), 1, (1, .8, 1), 20)] + [kure(TUR, (cos(a) * 1.38, .1, sin(a) * 1.38), .26, (1.25, .6, .75), 9, (0, -a, 0)) for a in [i / 12 * 2 * pi for i in range(12)]] + [kure('ff9f6b', (s * .5, -.68, -.12), .16, (1, .4, .7), 9) for s in (-1, 1)] + goz(0, -.77, .16, .12, .3) + [tup('b5541f', [(-.22, -.78, -.2), (-.1, -.83, -.3), (.1, -.83, -.3), (.22, -.78, -.2)], .04, 6)], False, .015, .5)
model('bulut', [kure('ffffff', q, r, (1, .8, .85), 14) for q, r in [((0, 0, .5), .9), ((-1.0, .1, .3), .62), ((1.05, .1, .32), .68), ((-.45, .1, .95), .6), ((.5, 0, 1.0), .62), ((1.7, .1, .15), .38), ((-1.6, .1, .12), .35)]], False, .05, .6)
model('daglik', [donel('8fa3d6', [(0, 0), (4.2, 0), (3.1, 1.6), (2.2, 3.1), (1.3, 4.6), (.5, 5.7), (0, 6)], n=18), donel('8296cc', [(0, 0), (3, 0), (2.1, 1.3), (1.2, 2.7), (.4, 3.7), (0, 3.9)], (3, .6, 0), 14), donel('9bade0', [(0, 0), (2.8, 0), (1.9, 1.1), (1.1, 2.3), (.4, 3.2), (0, 3.4)], (-3, .2, 0), 14)], yumru=.35, ust=(KAR, .62))

cikis = sys.argv[1]
bpy.ops.export_scene.gltf(filepath=cikis, export_format='GLB', export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_texcoords=False, export_animations=False, export_yup=True)
print(len(bpy.data.objects), 'model,', sum(len(o.data.loop_triangles) or (o.data.calc_loop_triangles() or len(o.data.loop_triangles)) for o in bpy.data.objects), 'üçgen')

if len(sys.argv) > 2:  # Hepsini yan yana göster
    obs = list(bpy.data.objects); m = MAT; m.use_nodes = True
    n = m.node_tree.nodes.new('ShaderNodeVertexColor'); n.layer_name = 'Color'
    b = m.node_tree.nodes['Principled BSDF']; m.node_tree.links.new(n.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .8
    S = 8
    for i, o in enumerate(obs):
        k = 2.6 / max(max(o.dimensions), .01); o.scale = (k, k, k); o.location = (i % S * 3.4, i // S * 4.4, 0 if o.name not in ('gunes', 'balik', 'cicek_a', 'cicek_b', 'cicek_c', 'cark', 'tas', 'damla_buhar') else 1.3)
    bpy.ops.mesh.primitive_plane_add(size=200); z = bpy.context.object; zm = bpy.data.materials.new('z'); zm.use_nodes = True; zm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.35, .6, .62, 1); z.data.materials.append(zm)
    bpy.ops.object.light_add(type='SUN', rotation=(.7, .25, .5)); bpy.context.object.data.energy = 3.2; bpy.context.object.data.angle = .3
    w = bpy.data.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.6, .75, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .7; s = bpy.context.scene; s.world = w
    sat = (len(obs) - 1) // S
    bpy.ops.object.camera_add(location=(11.9, -26, 27), rotation=(math.radians(48), 0, 0)); s.camera = bpy.context.object; s.camera.data.type = 'ORTHO'; s.camera.data.ortho_scale = 29
    s.camera.location = (11.9, sat * 2.2 - 24, 24)
    s.render.engine = 'CYCLES'; s.cycles.samples = 24; s.render.resolution_x = 1500; s.render.resolution_y = 1200; s.view_settings.view_transform = 'Standard'; s.render.filepath = sys.argv[2]
    bpy.ops.render.render(write_still=True)
