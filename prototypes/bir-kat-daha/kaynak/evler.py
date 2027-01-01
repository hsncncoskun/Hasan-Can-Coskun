# PROTOTYPE - NOT FOR PRODUCTION
# Question: Evi doğru anda bırakıp kuleyi yükseltmek, bir kat daha dedirtiyor mu?
# Date: 2027-01-01
"""Bütün modeller Blender'da koddan çizilir: python evler.py varlik.bin [yalnız şu modeller]
Her köşeye konum (mm, int16), yön (int8), renk ve ışık (uint8; alfa 0 = cam) yazılır; gölge köşe rengine işlenir."""
import bpy, bmesh, sys, json, struct, math, random
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
PI = math.pi; R = random.Random(7)
def lin(h):
    h = h.lstrip('#'); return tuple((lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4)(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4))
T = lambda x=0, y=0, z=0: Matrix.Translation((x, y, z))
def D(ax, ay=0, az=0): return Matrix.Rotation(az, 4, 'Z') @ Matrix.Rotation(ay, 4, 'Y') @ Matrix.Rotation(ax, 4, 'X')
class Model:
    def __init__(s, aci=38): s.p = []; s.M = Matrix(); s.aci = math.radians(aci)
    def ekle(s, bm, renk, cam=0, M=None, oyna=0, duz=0):
        m = s.M @ (M or Matrix()); bm.transform(m)
        if m.determinant() < 0: bmesh.ops.reverse_faces(bm, faces=bm.faces)
        me = bpy.data.meshes.new('p'); bm.to_mesh(me); bm.free()
        for f in me.polygons: f.use_smooth = not duz
        if not duz: me.set_sharp_from_angle(angle=s.aci)
        ob = bpy.data.objects.new('p', me); bpy.context.collection.objects.link(ob)
        if not duz:
            w = ob.modifiers.new('w', 'WEIGHTED_NORMAL'); w.keep_sharp = True; w.weight = 80
            me = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
        c = lin(renk); k = 1 + (R.random() - .5) * oyna; me.calc_loop_triangles(); V = np.array([v.co for v in me.vertices], 'f4'); N = np.array([n.vector for n in me.corner_normals], 'f4'); L = np.array([l.vertex_index for l in me.loops]); tri = np.array([t.loops for t in me.loop_triangles]).reshape(-1, 3)
        s.p.append((V[L], N, tri, np.tile(np.array([min(1, q * k) for q in c] + [0 if cam else 1], 'f4'), (len(L), 1)))); bpy.data.objects.remove(ob)
    # --- parçalar: merkez ve ölçü
    def kutu(s, x, y, z, a, b, c, renk, r=.03, seg=1, D_=None, cam=0, oyna=0, bol=0, duz=0):
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(a, b, c), verts=bm.verts)
        if r: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(r, a * .45, b * .45, c * .45), segments=seg, profile=.6, affect='EDGES')
        if bol:
            for ax, u in ((0, a), (1, b), (2, c)):
                n = max(1, round(u / bol))
                for i in range(1, n):
                    no = [0, 0, 0]; no[ax] = 1; co = [0, 0, 0]; co[ax] = -u / 2 + u * i / n; bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no)
        s.ekle(bm, renk, cam, T(x, y, z) @ (D_ or Matrix()), oyna, duz)
    def sil(s, x, y, z, r, h, renk, n=12, r2=None, D_=None, b=.02, oyna=0, cam=0):
        bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r, radius2=r if r2 is None else r2, depth=h)
        if b: bmesh.ops.bevel(bm, geom=[e for e in bm.edges if len(e.link_faces) == 2 and abs(e.link_faces[0].normal.angle(e.link_faces[1].normal, 0)) > .9], offset=b, segments=1, affect='EDGES')
        s.ekle(bm, renk, cam, T(x, y, z) @ (D_ or Matrix()), oyna)
    def kure(s, x, y, z, r, renk, o=(1, 1, 1), sub=2, pur=0, oyna=0, D_=None, cam=0):
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
        if pur:
            for v in bm.verts: v.co *= 1 + (R.random() - .5) * pur
        s.ekle(bm, renk, cam, T(x, y, z) @ (D_ or Matrix()) @ Matrix.Diagonal((*o, 1)), oyna)
    def cubuk(s, p, q, r, renk, n=6):
        p, q = Vector(p), Vector(q); d = q - p; s.sil(*((p + q) / 2), r, d.length, renk, n, D_=d.to_track_quat('Z', 'Y').to_matrix().to_4x4(), b=0)
    def prizma(s, nok, y0, y1, renk, r=.02, cam=0, oyna=0, M=None):
        """x-z düzlemindeki çokgen, y boyunca"""
        bm = bmesh.new(); v = [bm.verts.new((x, y0, z)) for x, z in nok]; f = bm.faces.new(v); e = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, vec=(0, y1 - y0, 0), verts=[q for q in e['geom'] if isinstance(q, bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        if r: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=r, segments=1, affect='EDGES')
        s.ekle(bm, renk, cam, M, oyna)
    def cikis(s, taban=0, guc=.72, uz=1.1):
        V = np.concatenate([p[0] for p in s.p]); N = np.concatenate([p[1] for p in s.p]); C = np.concatenate([p[3] for p in s.p]); o = 0; I = []
        for p in s.p: I.append(p[2] + o); o += len(p[0])
        I = np.concatenate(I)
        # aynı köşeler birleşir
        k = np.concatenate([np.round(V * 1000), np.round(N * 60), np.round(C * 255)], 1).astype('i4'); _, ix, inv = np.unique(k, axis=0, return_index=True, return_inverse=True); V, N, C, I = V[ix], N[ix], C[ix], inv.reshape(-1)[I]; I = I[(I[:, 0] != I[:, 1]) & (I[:, 1] != I[:, 2]) & (I[:, 0] != I[:, 2])]
        # köşe gölgesi: 40 ışın
        bvh = BVHTree.FromPolygons([tuple(v) for v in V.tolist()], I.tolist()); G = []; n = 40
        for i in range(n): z = 1 - (i + .5) / n; a = i * 2.399963; q = math.sqrt(1 - z * z); G.append((q * math.cos(a), q * math.sin(a), z))
        ao = np.ones(len(V))
        for i, (v, no) in enumerate(zip(V, N)):
            no = Vector(no.tolist()); q = no.to_track_quat('Z', 'Y'); b = Vector(v.tolist()) + no * .012; t = w = 0
            for g in G:
                d = q @ Vector(g); w += g[2]; h = bvh.ray_cast(b, d, uz)
                if h[0] is not None: t += g[2] * (1 - h[3] / uz * .8)
                elif taban is not None and d.z < 0 and (b.z - taban) / -d.z < uz: t += g[2] * .5
            ao[i] = 1 - guc * t / w
        ton = np.stack([ao ** .9, ao, ao ** .93], 1); cam = C[:, 3:] < .5; C[:, :3] = np.where(cam, C[:, :3], C[:, :3] * ton)
        srgb = np.where(C[:, :3] <= .0031308, C[:, :3] * 12.92, 1.055 * np.maximum(C[:, :3], 1e-9) ** (1 / 2.4) - .055)
        # Blender Z yukarı > oyun Y yukarı
        P = np.stack([V[:, 0], V[:, 2], -V[:, 1]], 1); Q = np.stack([N[:, 0], N[:, 2], -N[:, 1]], 1)
        return P, Q, np.concatenate([srgb, C[:, 3:]], 1), I

# ---- ortak ev parçaları. yuz(i): duvarın yerel takımı; x duvar boyunca, -y dışarı, z yukarı
CERCEVE, CAM = '#f7efe0', '#8fc3d6'
def yuz(m, i, w, d):
    a, u = (i % 4) * PI / 2, (d if i % 2 == 0 else w) / 2
    return D(0, 0, a) @ T(0, -u, 0)
class Yuz:
    def __init__(s, m, i, w, d): s.m, s.M = m, yuz(m, i, w, d); s.en = w if i % 2 == 0 else d
    def __enter__(s): s.e = s.m.M; s.m.M = s.e @ s.M; return s
    def __exit__(s, *a): s.m.M = s.e
def pencere(m, x, z, w=.62, h=.86, cer=CERCEVE, kepenk=None, saksi=None, bol=(2, 2), pervaz=1, kemer=0):
    m.kutu(x, .03, z, w + .02, .1, h + .02, '#3a4650', 0); m.kutu(x, -.022, z, w - .06, .02, h - .06, CAM, 0, cam=1)
    k = .07
    for q in (-1, 1): m.kutu(x + q * w / 2, -.04, z, k, .1, h + k, cer, .012)
    for q in (-1, 1): m.kutu(x, -.045, z + q * h / 2, w + k, .11, k, cer, .012)
    for i in range(1, bol[0]): m.kutu(x - w / 2 + w * i / bol[0], -.042, z, .035, .05, h, cer, 0)
    for i in range(1, bol[1]): m.kutu(x, -.042, z - h / 2 + h * i / bol[1], w, .05, .035, cer, 0)
    if pervaz: m.kutu(x, -.09, z - h / 2 - .06, w + .22, .2, .06, cer, .015)
    if kemer: m.prizma([(x + (w / 2 + .1) * math.cos(a), z + h / 2 + .03 + .24 * math.sin(a)) for a in np.linspace(0, PI, 9)], -.09, .0, cer, .01)
    if kepenk:
        for q in (-1, 1):
            X = x + q * (w / 2 + .2); m.kutu(X, -.05, z, .3, .05, h + .04, kepenk, .012)
            for j in range(5): m.kutu(X, -.08, z - h / 2 + h * (j + .7) / 5.4, .22, .03, .07, kepenk, .008, oyna=.25)
    if saksi: saksilik(m, x, z - h / 2 - .06, w, saksi)
def saksilik(m, x, z, w, renk):
    m.kutu(x, -.2, z - .02, w + .06, .2, .16, '#a5603a', .02)
    for i in range(7):
        X = x - w / 2 + w * (i + .5) / 7; m.kure(X, -.2 + (R.random() - .5) * .08, z + .1, .085, '#4f8a3c', sub=1, pur=.25, oyna=.3)
        m.kure(X + (R.random() - .5) * .07, -.25 + (R.random() - .5) * .06, z + .16 + R.random() * .05, .052, renk, sub=1, oyna=.25)
def kapi(m, x, renk='#7a4a2b', w=.78, h=1.45, z0=.14, cam=1):
    m.kutu(x, .0, z0 + h / 2, w + .18, .14, h + .1, CERCEVE, .02); m.kutu(x, -.06, z0 + h / 2 - .02, w, .07, h - .02, renk, .02)
    for a in (-1, 1):
        m.kutu(x + a * w * .23, -.1, z0 + h * .28, w * .34, .03, h * .36, renk, .015, oyna=.4)
        if cam: m.kutu(x + a * w * .23, -.1, z0 + h * .7, w * .34, .015, h * .34, CAM, 0, cam=1)
        else: m.kutu(x + a * w * .23, -.1, z0 + h * .7, w * .34, .03, h * .34, renk, .015, oyna=.4)
    m.kure(x + w * .06, -.13, z0 + h * .48, .035, '#e0b04a', sub=1); m.kutu(x, -.2, z0 - .05, w + .3, .36, .1, '#b9ad9a', .02)
def govde(m, w, d, h, renk, taban='#a89c8b', ust='#8d6a48'):
    m.kutu(0, 0, .07, w + .1, d + .1, .14, taban, .03); m.kutu(0, 0, (h + .1) / 2, w, d, h - .1, renk, .035, bol=.36); m.kutu(0, 0, h - .04, w + .06, d + .06, .08, ust, .02)
def kose(m, w, d, h, renk, k=.14):
    for a in (-1, 1):
        for b in (-1, 1): m.kutu(a * (w / 2 - .02), b * (d / 2 - .02), h / 2 + .02, k, k, h - .12, renk, .02)
def yarim_cati(w, boy, tip, renk, alt='#8d6a48'):
    """Çatının bir yarısı: mahyadan saçağa +y yönünde uzanır, düz yatar; eğimi oyun verir"""
    m = Model(50); E = w + .44
    m.kutu(0, boy / 2, -.035, E, boy, .07, alt, .015)
    if tip == 'kiremit':
        n = round(E / .25); s = E / n; k = round(boy / .33); q = boy / k
        for j in range(k):
            for i in range(n):
                bm = bmesh.new(); pr = []
                for y, r, z in ((0, .088, .0), (q + .07, .108, .035)): pr.append([bm.verts.new((r * 1.12 * math.cos(a), y, z + r * math.sin(a))) for a in np.linspace(0, PI, 6)])
                for a in range(5): bm.faces.new((pr[0][a], pr[0][a + 1], pr[1][a + 1], pr[1][a]))
                bm.faces.new(pr[1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
                if sum(f.normal.z for f in bm.faces) < 0: bmesh.ops.reverse_faces(bm, faces=bm.faces)
                m.ekle(bm, renk, 0, T(-E / 2 + s * (i + .5), j * q - .02, 0), oyna=.34)
    elif tip == 'padavra':
        k = round(boy / .27); q = boy / k
        for j in range(k):
            x = -E / 2
            while x < E / 2 - .05:
                g = min(.2 + R.random() * .16, E / 2 - x); m.kutu(x + g / 2, j * q + q * .55, .035, g - .02, q + .1, .045, renk, .01, D_=D(-.13), oyna=.5); x += g
    elif tip == 'cam':
        for i in range(5): m.kutu(-E / 2 + .04 + (E - .08) * i / 4, boy / 2, .03, .07, boy, .09, renk, .012)
        for j in range(3): m.kutu(0, .04 + (boy - .08) * j / 2, .03, E, .07, .08, renk, .012)
        for i in range(4):
            for j in range(2): m.kutu(-E / 2 + .04 + (E - .08) * (i + .5) / 4, .04 + (boy - .08) * (j + .5) / 2, .035, (E - .08) / 4 - .05, (boy - .08) / 2 - .05, .02, '#a8dcd6', 0, cam=1)
    m.kutu(0, boy - .01, -.02, E + .03, .07, .13, alt, .015)
    return m
def kalkan(w, d, yuk, renk, tip='duz', baca=None, pen=1):
    """Çatı altı: üstüne ev inince evin içine gömülen üçgen"""
    m = Model(); q = d / 2 - .04
    for a in (-1, 1): m.prizma([(-q, 0), (q, 0), (0, yuk - .05)], a * (w / 2 - .09) - .06, a * (w / 2 - .09) + .06, renk, .01, M=D(0, 0, PI / 2))
    for a in (-1, 1):
        m.M = D(0, 0, a * PI / 2) @ T(0, -w / 2 + .03, 0)
        if pen: m.sil(0, -.03, yuk * .4, yuk * .2, .07, CERCEVE, 14, D_=D(PI / 2)); m.sil(0, -.06, yuk * .4, yuk * .14, .05, CAM, 14, D_=D(PI / 2), b=0, cam=1)
        if tip == 'kalas':
            for j in range(4): m.kutu(0, -.05, yuk * (.1 + j * .2), d * (1 - .1 - j * .2) - .3, .05, .05, '#7b4f2e', .01)
    m.M = Matrix()
    if baca:
        x, y, c = baca; m.kutu(x, y, yuk * .7, .4, .4, yuk * 1.1, c, .03, bol=.3); m.kutu(x, y, yuk * 1.25, .5, .5, .1, '#8b7f70', .02)
        for a in (-1, 1): m.sil(x + a * .1, y, yuk * 1.25 + .14, .07, .2, '#b4593c', 8)
    return m
EV = {}
def ev(ad, w, d, h, yuk, cati, agir, catiRenk):
    def sar(f): EV[ad] = dict(w=w, d=d, h=h, yuk=yuk, cati=cati, agir=agir, f=f, renk=catiRenk); return f
    return sar

@ev('cumbali', 3.0, 2.8, 2.55, .95, 'kiremit', 1, '#c9583a')
def cumbali(m, w, d, h):
    A = '#6b3f26'; govde(m, w, d, h, '#f6ead2', ust=A); kose(m, w, d, h, A)
    for i in range(4):
        with Yuz(m, i, w, d) as y:
            m.kutu(0, -.03, 1.22, y.en, .08, .1, A, .012); m.kutu(0, -.03, h - .14, y.en, .08, .12, A, .012)
            if i == 1:   # cumba: destekler üstünde çıkıntı
                m.kutu(0, -.3, 1.82, 1.66, .62, 1.14, '#f3e2c2', .03, bol=.36); m.kutu(0, -.3, 1.24, 1.78, .72, .08, A, .02); m.kutu(0, -.32, 2.42, 1.84, .76, .09, A, .02)
                for a in (-1, 1): m.kutu(a * .84, -.58, 1.82, .1, .1, 1.1, A, .015); m.prizma([(0, 0), (.5, .5), (.5, .6), (0, .6)], a * .7 - .05, a * .7 + .05, A, .01, M=T(0, 0, .62) @ D(0, 0, -PI / 2))
                e = m.M; m.M = e @ T(0, -.61, 0)
                for a in (-1, 0, 1): pencere(m, a * .5, 1.86, .36, .72, A, bol=(2, 3), pervaz=0)
                m.M = e; kapi(m, -.0, '#39705f', .72, 1.0, cam=0)
            elif i == 0:
                kapi(m, -.72, '#39705f'); pencere(m, .62, 1.85, .56, .72, A, '#39705f'); pencere(m, -.72, 1.95, .5, .5, A, bol=(2, 1)); pencere(m, .62, .72, .6, .56, A, saksi='#e2483d')
            else:
                for a in (-1, 1): pencere(m, a * .68, 1.84, .5, .74, A, '#39705f'); pencere(m, a * .68, .72, .5, .56, A, bol=(2, 1), saksi='#f0a63a' if a > 0 else None)
@ev('yayla', 3.1, 2.7, 2.25, 1.15, 'padavra', .9, '#7d6a52')
def yayla(m, w, d, h):
    m.kutu(0, 0, .12, w + .12, d + .12, .24, '#8b8478', .05); m.kutu(0, 0, h / 2, w - .1, d - .1, h - .1, '#6d4526', .02, bol=.5); n = 9
    for j in range(n):
        z = .3 + (h - .36) * (j + .5) / n; r = (h - .36) / n / 2 * 1.04; e = (j % 2) * .01
        for a in (-1, 1): m.sil(0, a * (d / 2 - .04), z, r, w + .2, '#a86d3d', 8, D_=D(0, PI / 2), oyna=.3, b=.015); m.sil(a * (w / 2 - .04), 0, z + e, r, d + .2, '#a0663a', 8, D_=D(PI / 2), oyna=.3, b=.015)
    m.kutu(0, 0, h - .04, w + .04, d + .04, .08, '#6d4526', .02)
    for i in range(4):
        with Yuz(m, i, w, d) as y:
            e = m.M; m.M = e @ T(0, -.08, 0)
            if i == 0:
                kapi(m, 0, '#8f2f2a', .8, 1.5, .24)
                for a in (-1, 1): pencere(m, a * 1.0, 1.3, .46, .6, '#efe2c8', saksi='#e2483d')
            elif i == 1:
                pencere(m, -.5, 1.3, .6, .7, '#efe2c8', '#8f2f2a', saksi='#f3c948')
                for j in range(4):
                    for k in range(5 - j): m.sil(.55 + (k + j * .5) * .17, -.2, .36 + j * .15, .08, .36, '#c48b55', 8, D_=D(PI / 2), oyna=.35, b=0)
            else: pencere(m, 0, 1.3, .9, .7, '#efe2c8', '#8f2f2a', bol=(3, 2))
            m.M = e
@ev('sahil', 2.8, 2.8, 2.4, 1.05, 'kubbe', .95, '#2f74c0')
def sahil(m, w, d, h):
    M_ = '#2a6fbe'; govde(m, w, d, h, '#fdfaf3', taban='#e7ddcb', ust='#fdfaf3')
    for i in range(4):
        with Yuz(m, i, w, d) as y:
            if i == 0:
                kapi(m, -.55, M_); m.prizma([(-.55 + .56 * math.cos(a), 1.58 + .32 * math.sin(a)) for a in np.linspace(0, PI, 11)], -.1, 0, '#fdfaf3', .01); pencere(m, .68, 1.45, .56, .8, M_, M_)
                for j in range(34):   # begonvil
                    t = j / 33; m.kure(-1.18 + math.sin(t * 9) * .1 + t * t * 1.9 * (1 if t > .5 else .3), -.12 - R.random() * .1, .3 + min(1.0, t * 1.5) * 1.75 + R.random() * .12, .12 + R.random() * .05, ('#d6336f', '#c02a86', '#4f8a3c')[j % 3 if j % 5 else 2], sub=1, pur=.3, oyna=.25)
            elif i == 1:
                pencere(m, 0, 1.4, .8, .95, M_, M_, bol=(2, 3), kemer=1)
                for a in (-1, 1): m.sil(a * 1.02, -.24, .3, .15, .32, '#c2703f', 10, .19); m.kure(a * 1.02, -.24, .62, .24, '#5c9a46', sub=1, pur=.3)
            else:
                for a in (-1, 1): pencere(m, a * .66, 1.5, .5, .78, M_, M_ if i == 2 else None, saksi='#d6336f' if i == 3 else None)
@ev('bakkal', 3.3, 2.8, 2.55, .85, 'kiremit', 1.05, '#b8482f')
def bakkal(m, w, d, h):
    govde(m, w, d, h, '#f2b85a', ust='#7a4a2b')
    for i in range(4):
        with Yuz(m, i, w, d) as y:
            m.kutu(0, -.02, h - .16, y.en, .08, .1, '#fff3dc', .012)
            if i < 2:
                E = y.en - .3; m.kutu(0, -.02, .98, E, .08, 1.5, '#2f6b53', .02)
                for j, q in enumerate((-1, 0, 1)):
                    if q == 0: m.kutu(0, -.07, .88, .74, .05, 1.36, '#c9a06a', .02); m.kutu(0, -.1, 1.05, .56, .02, .8, CAM, 0, cam=1)
                    else: m.kutu(q * E * .33, -.07, 1.12, E * .29, .03, .92, CAM, 0, cam=1); m.kutu(q * E * .33, -.07, .46, E * .29, .04, .3, '#3b8467', .015)
                n = 10
                for j in range(n):   # çizgili tente
                    X = -E / 2 + E * (j + .5) / n; m.kutu(X, -.42, 1.82, E / n + .002, .9, .04, ('#d8402f', '#fff6e6')[j % 2], 0, D_=D(.38)); m.kutu(X, -.84, 1.58, E / n + .002, .03, .18, ('#d8402f', '#fff6e6')[j % 2], 0)
                m.kutu(0, -.07, 2.17, 1.7 if i == 0 else 1.4, .1, .34, '#2f6b53', .03); harf(m, 'BAKKAL', 0, -.13, 2.17, .22)
                for a in (-1, 1):
                    X = a * E * .33; m.kutu(X, -.4, .32, .74, .42, .1, '#b98450', .015, D_=D(.25))
                    for z_ in (-.2, .2): m.kutu(X + z_ * 1.6, -.38, .2, .05, .34, .3, '#8d5f36', .01)
                    r = ('#e8622c', '#d93636') if a < 0 else ('#7db23f', '#f0c53a')
                    for k in range(18): m.kure(X - .29 + (k % 6) * .116, -.52 + (k // 6) * .125, .395 + (k // 6) * .034, .062, r[(k + k // 6) % 2 if i else k % 6 // 3], sub=1, oyna=.2)
            else:
                for a in (-1, 1): pencere(m, a * .78, 1.45, .6, .8, '#fff3dc', '#2f6b53', saksi='#e2483d' if a < 0 else None)
@ev('apartman', 3.0, 3.0, 2.75, .8, 'kiremit', 1.1, '#a9523c')
def apartman(m, w, d, h):
    govde(m, w, d, h, '#e88f74', ust='#f3e4cf'); K = '#fdf1dd'; kose(m, w, d, h, K, .1)
    for i in range(4):
        with Yuz(m, i, w, d) as y:
            m.kutu(0, -.02, h - .2, y.en, .07, .1, K, .01)
            if i < 2:   # balkon, çamaşır
                m.kutu(0, -.03, 1.3, 1.5, .06, 1.66, '#3a4650', 0); m.kutu(-.38, -.07, 1.28, .7, .03, 1.6, CAM, 0, cam=1); m.kutu(.38, -.07, 1.28, .7, .03, 1.6, CAM, 0, cam=1)
                for a in (-1, 0, 1): m.kutu(a * .75, -.08, 1.3, .08, .08, 1.7, K, .01)
                m.kutu(0, -.45, .4, 2.3, .95, .12, K, .03)
                for j in range(12): m.cubuk((-1.1 + j * .2, -.88, .46), (-1.1 + j * .2, -.88, 1.02), .018, '#4b5b66', 5)
                for a in (-1, 1):
                    for j in range(4): m.cubuk((a * 1.1, -.1 - j * .2, .46), (a * 1.1, -.1 - j * .2, 1.02), .018, '#4b5b66', 5)
                    m.kutu(a * 1.1, -.47, 1.04, .05, .86, .05, '#4b5b66', .01)
                m.kutu(0, -.88, 1.04, 2.26, .06, .05, '#4b5b66', .01)
                if i == 0:
                    m.cubuk((-1.1, -.84, 2.0), (1.1, -.84, 2.0), .012, '#f5f5f0', 4)
                    for a in (-1, 1): m.cubuk((a * 1.1, -.84, 1.02), (a * 1.1, -.84, 2.02), .02, '#4b5b66', 5)
                    for j, r in enumerate(('#4aa3b8', '#f6f2e6', '#f0c04a', '#d9584a', '#f6f2e6')): u = .28 + (j * 37 % 5) * .035; m.kutu(-.8 + j * .4, -.84, 2.0 - u / 2 - .01, .3, .025, u, r, .008)
                else: saksilik(m, .55, 1.0, .9, '#e2483d'); m.sil(-.8, -.5, .62, .14, .3, '#c2703f', 10, .17); m.kure(-.8, -.5, .98, .26, '#4f8a3c', sub=1, pur=.35)
                m.kutu(1.22, -.02, 1.75, .0001, .0001, .0001, K, 0)
            else:
                for a in (-1, 1): pencere(m, a * .72, 1.55, .66, .95, K, bol=(2, 1))
                if i == 2: m.kutu(0, -.16, .74, .62, .28, .44, '#f1f1ec', .03); m.sil(-.08, -.31, .74, .17, .02, '#9aa3a6', 14, D_=D(PI / 2), b=0)
                else: m.kure(.0, -.34, 1.2, .3, '#eceae2', (1, .34, 1), D_=D(-.5)); m.cubuk((0, 0, 1.0), (0, -.3, 1.16), .025, '#7d858a')
@ev('tas', 3.5, 3.1, 2.35, 1.0, 'kiremit', 1.45, '#b4653c')
def tas(m, w, d, h):
    m.kutu(0, 0, (h - .05) / 2, w - .08, d - .08, h - .05, '#8c7c66', .02, bol=.5); m.kutu(0, 0, h - .04, w + .06, d + .06, .1, '#a08c70', .02)
    def orgu(y, bos):
        z = 0; j = 0
        while z < h - .14:
            q = .25 + R.random() * .06; q = min(q, h - .1 - z); x = -y.en / 2 - (.12 if j % 2 else 0)
            while x < y.en / 2:
                g = .32 + R.random() * .3; a, b = max(x, -y.en / 2), min(x + g, y.en / 2)
                if b - a > .08 and not any(a < X + W / 2 - .03 and b > X - W / 2 + .03 and z < Z1 - .03 and z + q > Z0 + .03 for X, W, Z0, Z1 in bos): m.kutu((a + b) / 2, .03 - R.random() * .03, z + q / 2, b - a - .025, .17, q - .025, R.choice(('#c9b594', '#bda788', '#d4c3a3', '#b39d7e', '#c4ab86')), .035, oyna=.16)
                x += g
            z += q; j += 1
    for i in range(4):
        with Yuz(m, i, w, d) as y:
            P = [(0, .96, 0, 1.72)] if i == 0 else [(-.78, .74, .72, 1.72), (.78, .74, .72, 1.72)]; orgu(y, P)
            e = m.M; m.M = e @ T(0, -.02, 0)
            if i == 0:
                kapi(m, 0, '#5a3a24', .76, 1.45, cam=0)
                for a in (-1, 1): m.sil(a * 1.15, -.25, .24, .18, .4, '#a5603a', 10, .14); m.kure(a * 1.15, -.25, .62, .28, '#567f3c', (1, 1, 1.2), sub=1, pur=.3); m.kutu(a * .68, -.14, 1.5, .1, .1, .2, '#ffdf9a', .01, cam=1)
            else:
                for a in (-1, 1): pencere(m, a * .78, 1.22, .56, .8, '#6d4a30', '#4c7a8c' if i == 1 else None, saksi='#f0a63a' if i != 1 else None)
            m.M = e
@ev('ince', 2.25, 2.25, 3.05, 1.15, 'kiremit', .75, '#55606e')
def ince(m, w, d, h):
    K = '#fffaf0'; govde(m, w, d, h, '#8fc1b5', ust=K)
    for j in range(13):
        for a in (-1, 1): m.kutu(0, a * d / 2, .3 + j * .205, w - .1, .035, .175, '#9accc0', .01, oyna=.1); m.kutu(a * w / 2, 0, .3 + j * .205, .035, d - .1, .175, '#9accc0', .01, oyna=.1)
    kose(m, w, d, h, K, .16)
    for i in range(4):
        with Yuz(m, i, w, d) as y:
            e = m.M; m.M = e @ T(0, -.03, 0); m.kutu(0, -.01, 1.66, y.en, .07, .09, K, .01)
            if i == 0: kapi(m, 0, '#d9584a', .7, 1.35); m.prizma([(-.6, 0), (.6, 0), (0, .34)], -.38, 0, '#55606e', .015, M=T(0, 0, 1.68)); pencere(m, 0, 2.38, .6, .74, K, '#d9584a')
            elif i == 1: pencere(m, 0, 2.3, .8, .86, K, bol=(3, 2), saksi='#f3c948'); pencere(m, 0, .95, .7, .8, K, '#d9584a')
            else: pencere(m, 0, 2.3, .56, .8, K); pencere(m, 0, .95, .56, .8, K, saksi='#e27ab0' if i == 2 else None)
            m.M = e
@ev('sera', 2.7, 2.7, 2.15, .95, 'cam', .6, '#f6f4ea')
def sera(m, w, d, h):
    K = '#f6f4ea'; m.kutu(0, 0, .2, w, d, .4, '#b9694a', .03, bol=.5); m.kutu(0, 0, .43, w + .06, d + .06, .07, K, .015); m.kutu(0, 0, h - .05, w + .04, d + .04, .1, K, .02); m.kutu(0, 0, .47, w - .2, d - .2, .05, '#5b4030', 0)
    for i in range(4):
        with Yuz(m, i, w, d) as y:
            for j in range(5): m.kutu(-y.en / 2 + .05 + (y.en - .1) * j / 4, .03, h / 2 + .2, .08, .1, h - .5, K, .012)
            m.kutu(0, .03, 1.5, y.en, .08, .06, K, .01)
            for j in range(4):
                X = -y.en / 2 + .05 + (y.en - .1) * (j + .5) / 4
                if not (i == 0 and j in (1, 2)): m.kutu(X, .05, h / 2 + .2, (y.en - .1) / 4 - .07, .02, h - .55, '#a8dcd6', 0, cam=1)
            if i == 0: kapi(m, 0, '#5f9a78', .9, 1.5, .1)
            for j in range(3):
                X = -.8 + j * .8 + (R.random() - .5) * .2
                if i == 0 and j == 1: continue
                m.sil(X, -.18, .14, .13, .26, '#c2703f', 9, .16); m.kure(X, -.18, .42, .2, ('#4f8a3c', '#6fa84a', '#3f7a48')[j], sub=1, pur=.35); [m.kure(X + (R.random() - .5) * .28, -.28 - R.random() * .05, .42 + R.random() * .16, .05, ('#f3c948', '#e2483d', '#e27ab0')[(i + j) % 3], sub=1) for _ in range(5)]
    for i in range(14): a = i * 2.4; q = .25 + .75 * (i / 14) ** .5; m.kure(q * math.cos(a), q * math.sin(a), .8 + R.random() * .7, .26 + R.random() * .14, ('#4f8a3c', '#5f9a46', '#3f7a48', '#79ad52')[i % 4], sub=1, pur=.35, oyna=.3); m.cubuk((q * math.cos(a), q * math.sin(a), .45), (q * math.cos(a), q * math.sin(a), .9), .03, '#6b4a2e')

def harf(m, yazi, x, y, z, boy):
    cu = bpy.data.curves.new('h', 'FONT'); cu.body = yazi; cu.size = boy * 1.35; cu.extrude = .012; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.resolution_u = 2; ob = bpy.data.objects.new('h', cu); bpy.context.collection.objects.link(ob); me = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); bm = bmesh.new(); bm.from_mesh(me); bpy.data.objects.remove(ob); m.ekle(bm, '#fff6e6', 0, T(x, y, z) @ D(PI / 2), duz=1)
def hafif(P, N, C, I, a=.075):
    """Uzaktan görünen hâl: yakın köşeler birleşir, yassılan üçgenler atılır. Köşeler ortak, yalnız sıra listesi yeni"""
    k = np.concatenate([np.round(P / a), np.round(N * 1.1), C[:, 3:] > .5, np.round(C[:, :3] * 2.2)], 1).astype('i4'); _, ix, inv = np.unique(k, axis=0, return_index=True, return_inverse=True); J = ix[inv.reshape(-1)][I]; q = np.round(P[J] / a); al = np.linalg.norm(np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]), axis=1); return J[al > .9]
CIKTI = {}
def evleri_yap():
    for ad, e in EV.items():
        m = Model(); e['f'](m, e['w'], e['d'], e['h']); CIKTI[ad] = (m, 0)
        if e['cati'] == 'kubbe':
            k = Model(); k.sil(0, 0, .05, 1.16, .16, '#fdfaf3', 28); k.M = Matrix.Diagonal((1, 1, .9, 1)); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=28, v_segments=16, radius=1.04); bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0), plane_no=(0, 0, 1), clear_inner=True); k.ekle(bm, e['renk']); k.M = Matrix(); k.sil(0, 0, 1.0, .05, .24, '#fdfaf3', 8); k.kure(0, 0, 1.14, .08, '#f0c53a', sub=1)
            for a in range(4):
                with Yuz(k, a, 2.7, 2.7): k.kutu(0, .02, .1, 2.7, .12, .24, '#fdfaf3', .03)
            CIKTI[ad + '_k'] = (k, None)
        else:
            s = e['d'] / 2 + .26; boy = math.hypot(s, e['yuk'] * s / (e['d'] / 2)); CIKTI[ad + '_c'] = (yarim_cati(e['w'], boy, e['cati'], e['renk'], K_ALT[ad]), None)
            CIKTI[ad + '_k'] = (kalkan(e['w'], e['d'], e['yuk'], KALKAN[ad][0], KALKAN[ad][1], KALKAN[ad][2], KALKAN[ad][3]), None); e['boy'] = boy
K_ALT = dict(cumbali='#6b3f26', yayla='#5d3c22', bakkal='#7a4a2b', apartman='#f3e4cf', tas='#6d4a30', ince='#fffaf0', sera='#f6f4ea')
KALKAN = dict(cumbali=('#f6ead2', 'kalas', (.8, .35, '#b4593c'), 1), yayla=('#a0663a', 'kalas', (-.85, .4, '#9b9488'), 1), bakkal=('#f2b85a', 'duz', (.9, -.35, '#c98a4a'), 1), apartman=('#e88f74', 'duz', (-.8, .3, '#d8c6ae'), 1), tas=('#bda788', 'duz', (1.0, .4, '#a59274'), 1), ince=('#9accc0', 'duz', (.5, .25, '#c9694a'), 1), sera=('#f6f4ea', 'duz', None, 0))

# ---- meydan, vinç, mahalle, gökyüzü
def meydan():
    m = Model(); W = 5.3; m.kutu(0, 0, .48, W, W, .24, '#cdbfa6', .05, bol=.6); m.kutu(0, 0, .28, W - .5, W - .5, .2, '#b6a588', .05, bol=.6); m.kutu(0, 0, .1, W - 1.3, W - 1.3, .2, '#9c8a6e', .05, bol=.6)
    n = 12; s = (W - .3) / n
    for i in range(n):
        for j in range(n):
            r = math.hypot(i - 5.5, j - 5.5); m.kutu(-W / 2 + .15 + s * (i + .5), -W / 2 + .15 + s * (j + .5), .605, s - .03, s - .03, .05, '#d9694a' if 2.2 < r < 3.2 else ('#e8dcc4', '#dccdb0')[(i + j) % 2], .012, oyna=.1)
    q = W / 2 - .12
    for k in range(4):
        with Yuz(m, k, W - .24, W - .24):
            for j in range(15): m.cubuk((-q + j * 2 * q / 14, 0, .6), (-q + j * 2 * q / 14, 0, 1.1), .022, '#2f5d57', 5)
            m.kutu(0, 0, 1.12, 2 * q + .08, .08, .06, '#2f5d57', .015)
    for a in (-1, 1):
        for b in (-1, 1):
            x, y = a * (q - .34), b * (q - .34)
            if a * b > 0: m.sil(x, y, .74, .3, .3, '#b9694a', 12, .34); m.cubuk((x, y, .8), (x + .05, y, 1.9), .07, '#7a5334'); [m.kure(x + dx * .36, y + dy * .36, 2.1 + dz * .34, .46, c, pur=.18, oyna=.15) for dx, dy, dz, c in ((0, 0, .9, '#6fa84a'), (.8, .2, 0, '#4f8a3c'), (-.7, .5, .1, '#5f9a46'), (-.1, -.9, .05, '#4f8a3c'), (.2, .7, .5, '#79ad52'))]
            else: m.cubuk((x, y, .6), (x, y, 2.0), .045, '#2f5d57', 8); m.sil(x, y, .68, .12, .14, '#2f5d57', 10, .07); m.kutu(x, y, 2.16, .24, .24, .3, '#ffe2a0', .03, cam=1); m.sil(x, y, 2.38, .22, .14, '#2f5d57', 4, .03, D_=D(0, 0, PI / 4))
    return m
SARI = '#f5b51f'
def kafes(m, x0, x1, g, n, renk=SARI):
    """x boyunca kafes kiriş, kare kesit"""
    for a in (-1, 1):
        for b in (-1, 1): m.kutu((x0 + x1) / 2, a * g, b * g, x1 - x0, .11, .11, renk, .02)
    s = (x1 - x0) / n
    for i in range(n):
        a, b = x0 + i * s, x0 + (i + 1) * s; z = -g if i % 2 else g
        for q in (-1, 1): m.cubuk((a, q * g, z), (b, q * g, -z), .035, renk, 5); m.cubuk((a, z, q * g), (b, -z, q * g), .035, renk, 5)
        for q in (-1, 1): m.cubuk((a, -g, q * g), (a, g, q * g), .03, renk, 5); m.cubuk((a, q * g, -g), (a, q * g, g), .03, renk, 5)
def vinc():
    d = Model(); d.M = D(0, -PI / 2); kafes(d, 0, 3, .55, 3); CIKTI['direk'] = (d, None)
    k = Model(); kafes(k, .8, 15, .34, 12); kafes(k, -5.2, -.8, .34, 4); k.kutu(-4.4, 0, -.75, 1.3, 1.0, 1.3, '#8d9196', .06); k.kutu(-4.4, 0, -.75, 1.34, .7, .2, '#d8402f', .02); k.sil(0, 0, -.5, .72, .5, '#565c63', 20); k.kutu(0, 0, .1, 1.7, 1.3, .8, SARI, .06)
    d2 = [(-.5, 0, .4), (.5, 0, .4)]
    for p in d2: k.cubuk(p, (0, 0, 3.1), .06, SARI)
    k.cubuk((0, 0, 3.05), (11.5, 0, .36), .03, '#3b4046'); k.cubuk((0, 0, 3.05), (5.6, 0, .36), .03, '#3b4046'); k.cubuk((0, 0, 3.05), (-4.6, 0, .36), .03, '#3b4046'); k.kure(0, 0, 3.15, .1, '#ff5a3c', sub=1, cam=1)
    k.kutu(.9, -.95, -.45, 1.0, .9, 1.2, '#f7f0df', .08); k.kutu(1.15, -.95, -.3, .62, .94, .62, CAM, .03, cam=1); k.kutu(.9, -.95, .2, 1.12, 1.02, .1, '#d8402f', .03); CIKTI['kol'] = (k, None)
    a = Model(); a.kutu(0, 0, 0, .95, .9, .16, '#3f464d', .03)
    for x in (-1, 1):
        for y in (-1, 1): a.sil(x * .32, y * .42, .12, .11, .1, '#8d9196', 10, D_=D(PI / 2))
    a.sil(0, 0, -.16, .16, .5, '#8d9196', 12, D_=D(PI / 2)); CIKTI['araba_v'] = (a, None)
    h = Model(); h.kutu(0, 0, .28, .42, .3, .46, '#d8402f', .05)
    for j in range(3): h.kutu(0, 0, .16 + j * .13, .43, .31, .05, '#fff3dc', 0, D_=D(0, .0))
    P = [(0, 0, .04)] + [(.16 * math.sin(t), 0, -.2 - .16 * math.cos(t) + .0) for t in np.linspace(0, 4.4, 9)]
    for p, q in zip(P, P[1:]): h.cubuk(p, q, .05, '#565c63', 7)
    h.kutu(0, 0, -.62, 2.0, .1, .1, '#3f464d', .02); h.kutu(0, 0, -.62, .1, 2.0, .1, '#3f464d', .02)
    for a_ in range(4): h.cubuk((0, 0, -.34), (math.cos(a_ * PI / 2) * .95, math.sin(a_ * PI / 2) * .95, -.6), .018, '#3b4046', 4)
    CIKTI['kanca'] = (h, None)
def agaclar():
    a = Model(); a.cubuk((0, 0, 0), (.05, 0, 1.5), .15, '#7a5334', 8)
    for i, (x, y, z, r) in enumerate(((0, 0, 2.7, 1.0), (.75, .2, 2.1, .78), (-.7, .35, 2.2, .8), (-.1, -.75, 2.1, .78), (.3, .7, 2.5, .7), (-.35, -.2, 3.3, .66))): a.kure(x, y, z, r, ('#6ea64a', '#4f8a3c', '#5b9744', '#47803a', '#7db355', '#86bb5c')[i], pur=.13, oyna=.1)
    CIKTI['agac'] = (a, 0); s = Model(); s.cubuk((0, 0, 0), (0, 0, .5), .1, '#6b4a2e', 7); s.kure(0, 0, 2.3, .62, '#3c6e3f', (1, 1, 3.1), pur=.1); CIKTI['servi'] = (s, 0)
    l = Model(); l.cubuk((0, 0, 0), (0, 0, 2.7), .06, '#2f5d57', 8); l.sil(0, 0, .14, .16, .28, '#2f5d57', 10, .09); l.kutu(0, 0, 2.9, .3, .3, .38, '#ffe2a0', .03, cam=1); l.sil(0, 0, 3.17, .28, .18, '#2f5d57', 4, .03, D_=D(0, 0, PI / 4)); CIKTI['lamba'] = (l, 0)
    c = Model(); G = '#3f9db0'; c.prizma([(-1.35, .3), (1.35, .3), (1.42, .62), (1.25, .86), (.72, .92), (.38, 1.42), (-.62, 1.42), (-1.0, .92), (-1.32, .86), (-1.42, .6)], -.62, .62, G, .08)
    for y in (-1, 1): c.prizma([(-.9, .95), (.58, .95), (.3, 1.33), (-.56, 1.33)], y * .63 - .012, y * .63 + .012, CAM, 0, cam=1); [(c.sil(x, y * .58, .32, .3, .2, '#2c2f33', 16, D_=D(PI / 2)), c.sil(x, y * .69, .32, .15, .03, '#e8e4da', 12, D_=D(PI / 2), b=0)) for x in (-.85, .85)]; c.sil(1.4, y * .4, .68, .1, .06, '#fff1c4', 10, D_=D(0, PI / 2), b=0, cam=1)
    c.kutu(.56, 0, 1.15, .03, 1.05, .46, CAM, 0, D_=D(0, -.58), cam=1); c.kutu(0, 0, .4, 2.9, 1.1, .12, '#f3efe4', .03); c.kutu(-.1, 0, 1.56, 1.0, .95, .04, '#8d5f36', .01)
    for i, r in enumerate(('#d9584a', '#f0c04a', '#7a4a2b')): c.kutu(-.38 + i * .3, (i % 2 - .5) * .2, 1.68, .28, .5, .2, r, .04)
    CIKTI['araba'] = (c, 0)
def mahalle():
    m = Model(); m.sil(0, 0, -.35, 30, .7, '#8fb566', 64, 30, b=.1); Y = '#6f7378'
    for p, a, b in (((6.3, 0), 3.4, 58), ((0, -6.3), 58, 3.4)): m.kutu(p[0], p[1], .012, a, b, .05, Y, 0, bol=1.5); 
    for j in range(-13, 14):
        if abs(j * 2.1 + 6.3) > 2.6: m.kutu(6.3, j * 2.1, .045, .12, 1.0, .02, '#f3ead6', 0)
        if abs(j * 2.1 - 6.3) > 2.6: m.kutu(j * 2.1, -6.3, .045, 1.0, .12, .02, '#f3ead6', 0)
    for i in range(6): m.kutu(5.0 + i * .52, -3.9, .046, .3, 1.5, .02, '#fbf6ea', 0); m.kutu(3.9, -7.6 + i * .52, .046, 1.5, .3, .02, '#fbf6ea', 0)
    m.kutu(-.1, .1, .07, 9.2, 9.2, .16, '#d5c9b2', .05, bol=.8); n = 11; s = 9.0 / n
    for i in range(n):
        for j in range(n):
            if max(abs(i - 5), abs(j - 5)) >= 3: m.kutu(-.1 - 4.5 + s * (i + .5), .1 - 4.5 + s * (j + .5), .15, s - .03, s - .03, .05, '#e2d7c0', .012, oyna=.1)
    m.kutu(0, 0, .14, 4.1, 4.1, .18, '#c3a27a', .04, bol=.6); m.kutu(0, 0, .2, 3.8, 3.8, .1, '#b8b1a5', .03, bol=.5)   # temel
    for a in (-1, 1):
        for b in (-1, 1): m.kutu(a * 1.97, b * 1.97, .42, .1, .1, .6, '#f3efe4', .01); m.kutu(a * 1.97, b * 1.97, .62, .11, .11, .12, '#d8402f', 0)
    return m
def gok():
    for n, L in enumerate((((0, 0, 0, 1.5), (1.5, .2, -.2, 1.15), (-1.5, .1, -.25, 1.2), (.6, .6, .6, 1.05), (-.7, -.4, .55, 1.1), (2.6, 0, -.5, .7), (-2.6, .1, -.5, .75)), ((0, 0, 0, 1.3), (1.3, -.2, -.2, 1.0), (-1.2, .2, -.1, 1.05), (.2, .3, .75, .85), (2.2, .1, -.4, .6)))):
        b = Model(70); [b.kure(x, y, z, r, '#ffffff', (1, .9, .8), sub=3) for x, y, z, r in L]; CIKTI[f'bulut{n}'] = (b, None)
    m = Model(50)
    for i in range(16):   # balon dilimleri
        a0, a1 = i * PI / 8, (i + 1) * PI / 8; bm = bmesh.new(); P = [(.28, -1.75), (.85, -1.15), (1.35, -.35), (1.52, .4), (1.3, 1.1), (.75, 1.55), (.0, 1.72)]; o = []
        for r, z in P: o.append([bm.verts.new((r * k * math.cos(a), r * k * math.sin(a), z)) for a, k in ((a0, 1), ((a0 + a1) / 2, 1.045), (a1, 1))] if r else [bm.verts.new((0, 0, z))] * 3)
        for p, q in zip(o, o[1:]):
            for j in range(2):
                v = [p[j], p[j + 1], q[j + 1]] + ([q[j]] if q[j] is not q[j + 1] else []); bm.faces.new(v)
        m.ekle(bm, ('#e2483d', '#f8c13a', '#f6efe0', '#2f8f96')[i % 4])
    m.sil(0, 0, -2.55, .24, .36, '#a5733f', 10, .3); m.sil(0, 0, -2.37, .32, .06, '#7a4a2b', 10)
    for a in range(4): m.cubuk((.27 * math.cos(a * PI / 2 + .78), .27 * math.sin(a * PI / 2 + .78), -2.4), (.3 * math.cos(a * PI / 2 + .78), .3 * math.sin(a * PI / 2 + .78), -1.72), .012, '#6b4a2e', 4)
    CIKTI['balon'] = (m, None)
    u = Model(50); u.sil(0, 0, 0, .42, 4.2, '#f6f4ee', 16, D_=D(0, PI / 2), b=0); u.kure(2.1, 0, 0, .42, '#f6f4ee', (1.7, 1, 1)); u.sil(-2.7, 0, .1, .42, 1.3, '#f6f4ee', 16, .08, D_=D(0, -PI / 2), b=0); u.kutu(0, 0, -.12, 1.1, 6.6, .1, '#d9dfe3', .04); u.kutu(-2.95, 0, .18, .6, 2.2, .07, '#d8402f', .03); u.prizma([(-3.4, .1), (-2.5, .1), (-3.0, 1.15), (-3.45, 1.15)], -.04, .04, '#d8402f', .01)
    for y in (-1, 1): u.sil(.35, y * 1.5, -.36, .2, .8, '#8d9196', 12, D_=D(0, PI / 2)); [u.kutu(-1.6 + i * .42, y * .415, .1, .16, .03, .16, '#ffe2a0', 0, cam=1) for i in range(9)]
    CIKTI['ucak'] = (u, None)
    g = Model(50); g.kure(0, 0, 0, .2, '#ffffff', (1.9, .9, .85)); g.kure(.4, 0, .12, .12, '#ffffff'); g.sil(.62, 0, .1, .04, .3, '#f08a2c', 6, .005, D_=D(0, PI / 2), b=0); g.kutu(-.44, 0, .02, .3, .16, .03, '#2c2f33', .01); CIKTI['kus'] = (g, None)
    k = Model(50); k.prizma([(0, .16), (.34, .1), (.8, .02), (.8, -.03), (.3, -.16), (0, -.14)], -.015, .015, '#ffffff', 0, M=D(-PI / 2)); k.prizma([(.5, .07), (1.0, .0), (.5, -.12)], -.012, .012, '#2c2f33', 0, M=D(-PI / 2)); CIKTI['kanat'] = (k, None)
    # şemsiyeli mahalleli
    p = Model(50); p.sil(0, 0, .34, .15, .42, '#ffffff', 10, .1); p.kure(0, 0, .68, .14, '#f0c6a0'); p.kure(-.02, 0, .75, .135, '#4a3020', (1, 1, .75)); [p.cubuk((0, y * .05, .0), (0, y * .05, .18), .045, '#3c4a63') for y in (-1, 1)]; p.cubuk((0, .12, .5), (.05, .17, .92), .035, '#ffffff'); p.cubuk((0, -.12, .5), (.06, -.26, .36), .035, '#ffffff'); p.cubuk((.05, .17, .88), (.05, .17, 1.62), .016, '#6b4a2e', 5)
    for i in range(8):
        a0, a1 = i * PI / 4, (i + 1) * PI / 4; bm = bmesh.new(); o = []
        for r, z in ((0, 1.68), (.32, 1.6), (.56, 1.36)): o.append([bm.verts.new((.05 + r * math.cos(a), .17 + r * math.sin(a), z)) for a in (a0, a1)] if r else [bm.verts.new((.05, .17, z))])
        f = [(o[0][0], o[1][0], o[1][1]), (o[1][0], o[2][0], o[2][1], o[1][1])]; [bm.faces.new(q) for q in f]; b2 = bm.copy(); bmesh.ops.reverse_faces(b2, faces=b2.faces); p.ekle(bm, ('#e2483d', '#fff6e6')[i % 2]); p.ekle(b2, ('#a83229', '#d8cfbd')[i % 2])
    CIKTI['kisi'] = (p, None)
    t = Model(50); t.kure(0, 0, .2, .19, '#e8903a', (1.5, .85, .9)); t.kure(.3, 0, .36, .15, '#e8903a'); [t.sil(.3, y * .09, .5, .06, .12, '#e8903a', 4, .0, b=0) for y in (-1, 1)]; [t.cubuk((x, y * .08, .0), (x, y * .08, .2), .04, '#fff3dc') for x in (-.16, .18) for y in (-1, 1)]; t.cubuk((-.26, 0, .24), (-.42, 0, .52), .035, '#e8903a'); t.kure(.43, 0, .33, .05, '#fff3dc', sub=1); CIKTI['kedi'] = (t, None)

if __name__ == '__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True); cik = sys.argv[1]; yalniz = sys.argv[2:]
    evleri_yap(); CIKTI['meydan'] = (meydan(), None); vinc(); agaclar(); CIKTI['mahalle'] = (mahalle(), None); gok()
    bas, par, o = {'ev': {k: {q: (round(v, 4) if isinstance(v, float) else v) for q, v in e.items() if q not in ('f', 'renk')} for k, e in EV.items()}, 'm': {}}, [], 0; tt = 0
    for ad, (m, tb) in CIKTI.items():
        if yalniz and ad not in yalniz: continue
        P, N, C, I = m.cikis(tb, uz=.5 if ad.endswith('_c') else 1.1, guc=.5 if ad.startswith('bulut') else .72); n = len(P); assert n < 65536, ad; B = np.zeros(n, dtype=[('p', '<i2', 4), ('n', 'i1', 4), ('c', 'u1', 4)]); B['p'][:, :3] = np.clip(np.round(P * 1000), -32767, 32767); B['n'][:, :3] = np.round(np.clip(N, -1, 1) * 127); B['c'] = np.round(np.clip(C, 0, 1) * 255); ix = I.astype('<u2').tobytes(); ix += b'\0' * (-len(ix) % 4); v = B.tobytes(); J = hafif(P, N, C, I) if ad.split('_')[0] in EV else I[:0]; jx = J.astype('<u2').tobytes(); jx += b'\0' * (-len(jx) % 4)
        bas['m'][ad] = [n, I.size, o, J.size]; par += [v, ix, jx]; o += len(v) + len(ix) + len(jx); tt += len(I); print(f'{ad:12} {n:6} köşe {len(I):6} üçgen {len(J):6} uzak', flush=True)
    h = json.dumps(bas, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); open(cik, 'wb').write(struct.pack('<I', len(h)) + h + b''.join(par)); print('toplam', tt, 'üçgen', (o + len(h)) >> 10, 'KB')
