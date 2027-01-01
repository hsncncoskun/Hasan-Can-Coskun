# PROTOTYPE - NOT FOR PRODUCTION
"""Ekip, silahlar, düşmanlar, patronlar. Düşmanlar -y'ye (oyuncuya), ekip +y'ye (yola) bakar. Bacaklar ve kollar ayrı, eklem yeri (0,0,0)"""
from evler import *
TUR, SARI2, LAC, TEN, CEL, KOYU, PAS, KIR, KRM = '#ff6a13', '#ffc21a', '#26365c', '#eab48c', '#9aa5ae', '#3a4048', '#a5552c', '#7d3f24', '#d9dee2'
GOZ = '#ff3b1f'
def goz(m, x, y, z, r, halka=KOYU, renk=GOZ):
    """Parlayan mercek: renk tam doygun kırmızı, oyun bunu ışıklı çizer"""
    m.sil(x, y + .02, z, r * 1.35, .1, halka, 14, D_=D(PI / 2)); m.kure(x, y - .03, z, r, renk, (1, .55, 1), 2, cam=.6 if renk != '#1b2530' else 1); m.kure(x - r * .3, y - .03 - r * .5, z + r * .35, r * .22, '#fff2e0', sub=1)
def civata(m, L, r=.03, renk=KRM, D_=None):
    for x, y, z in L: m.sil(x, y, z, r, .03, renk, 6, D_=D_ or D(PI / 2), b=0)
def yama(m, x, y, z, a, b, renk, d=0):
    m.kutu(x, y, z, a, .025, b, renk, .008, D_=D(0, d)); civata(m, [(x + sx * a * .38, y - .02, z + sz * b * .38) for sx in (-1, 1) for sz in (-1, 1)], .016)

# ---------------- ekip
def isci(tip):
    m = Model(48); ys = ('#fff27a', '#f4f6f2', '#fff27a')[tip]; ten = (TEN, '#c98d62', '#f0c6a0')[tip]; bar = (SARI2, '#f4f6f2', '#2f9be0')[tip]
    m.kutu(0, 0, .6, .4, .28, .16, LAC, .06, 2); m.kutu(0, 0, .88, .5, .34, .5, TUR, .11, 2)               # kalça, yelek
    m.kutu(0, 0, .76, .515, .355, .07, ys, .02); [m.kutu(s * .15, 0, .93, .07, .352, .42, ys, .02) for s in (-1, 1)]
    [m.kure(s * .27, 0, 1.03, .115, LAC, (1, 1, 1.05)) for s in (-1, 1)]
    m.cubuk((.27, 0, 1.0), (.3, .2, .8), .075, LAC, 8); m.cubuk((.3, .2, .8), (.13, .42, .86), .065, LAC, 8); m.kure(.12, .44, .87, .075, '#f2ede0')
    m.cubuk((-.27, 0, 1.0), (-.28, .26, .82), .075, LAC, 8); m.cubuk((-.28, .26, .82), (-.02, .55, .9), .065, LAC, 8); m.kure(0, .58, .9, .075, '#f2ede0')
    m.sil(0, .01, 1.15, .085, .1, ten, 10); m.kure(0, .02, 1.3, .185, ten, (1, 1, 1.02), 3)
    # baret: kubbe, siper, sırt çizgisi, kulaklık
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=12, radius=.225); bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0), plane_no=(0, 0, 1), clear_inner=True); m.ekle(bm, bar, M=T(0, 0, 1.34) @ Matrix.Diagonal((1, 1.08, .98, 1)))
    m.sil(0, .03, 1.345, .255, .035, bar, 20, b=.01); m.kutu(0, .2, 1.34, .3, .18, .03, bar, .012); m.kutu(0, 0, 1.52, .06, .36, .09, bar, .03, 2); [m.kutu(s * .1, 0, 1.5, .035, .3, .07, bar, .015) for s in (-1, 1)]
    [m.sil(s * .2, .02, 1.28, .07, .06, KOYU, 10, D_=D(0, PI / 2)) for s in (-1, 1)]
    if tip == 2: m.kure(0, -.2, 1.2, .09, '#5b2f1a', (1, .8, 1.3)); m.sil(0, -.25, 1.02, .05, .26, '#5b2f1a', 8, .02)
    # sırtta hava tüpü: kameranın gördüğü yüz
    t = ('#2f8f96', '#d8402f', '#3f7fd0')[tip]; m.kutu(0, -.19, .9, .34, .08, .42, KOYU, .03); [m.sil(s * .085, -.27, .9, .082, .4, t, 12, b=.035) for s in (-1, 1)]; [m.sil(s * .085, -.27, 1.13, .03, .07, SARI2, 8) for s in (-1, 1)]; m.kutu(0, -.27, .9, .36, .19, .04, KRM, .01)
    P = [(.09, -.27, 1.16), (.3, -.25, 1.14), (.38, -.02, .98), (.28, .3, .82)]; [m.cubuk(p, q, .022, '#20252b', 6) for p, q in zip(P, P[1:])]
    return m
def isci_sade(tip):
    """kalabalıkta arkadan ve üstten görünen işçi: az üçgen, aynı siluet"""
    m = Model(48); ys = ('#fff27a', '#f4f6f2', '#fff27a')[tip]; ten = (TEN, '#c98d62', '#f0c6a0')[tip]; bar = (SARI2, '#f4f6f2', '#2f9be0')[tip]; t = ('#2f8f96', '#d8402f', '#3f7fd0')[tip]
    m.kutu(0, 0, .6, .4, .28, .16, LAC, 0); m.kutu(0, 0, .88, .5, .34, .5, TUR, .09); m.kutu(0, 0, .76, .515, .355, .07, ys, 0); [m.kutu(s * .15, 0, .93, .07, .352, .42, ys, 0) for s in (-1, 1)]; [m.kure(s * .27, 0, 1.03, .115, LAC, sub=1) for s in (-1, 1)]
    m.cubuk((.28, 0, 1.0), (.13, .42, .86), .07, LAC, 5); m.cubuk((-.27, 0, 1.0), (-.02, .55, .9), .07, LAC, 5); m.kure(.06, .5, .89, .1, '#f2ede0', sub=1); m.kure(0, .02, 1.28, .18, ten, sub=1)
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=8, radius=.23); bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0), plane_no=(0, 0, 1), clear_inner=True); m.ekle(bm, bar, M=T(0, 0, 1.34) @ Matrix.Diagonal((1, 1.08, .98, 1)))
    m.sil(0, .03, 1.345, .26, .035, bar, 12, b=0); m.kutu(0, .2, 1.34, .3, .18, .03, bar, 0); m.kutu(0, 0, 1.53, .07, .34, .08, bar, .025)
    m.kutu(0, -.19, .9, .34, .08, .42, KOYU, 0); [m.sil(s * .085, -.27, .9, .082, .4, t, 8, b=.03) for s in (-1, 1)]; m.kutu(0, -.27, .9, .36, .19, .04, KRM, 0); return m
def bacak():
    m = Model(48); m.cubuk((0, 0, 0), (0, 0, -.3), .088, LAC, 9); m.kutu(0, 0, -.27, .175, .175, .05, '#fff27a', .02); m.kutu(0, .03, -.47, .17, .29, .15, '#6b4528', .05, 2); m.cubuk((0, 0, -.3), (0, 0, -.44), .08, LAC, 9); return m
def silahlar():
    o = {}; m = Model(45)   # namlu +y, tutma yeri 0
    m.kutu(0, .12, 0, .11, .42, .13, TUR, .03, 2); m.kutu(0, -.02, -.1, .07, .1, .16, KOYU, .02); m.sil(0, .42, .01, .035, .26, CEL, 10, D_=D(PI / 2)); m.sil(0, .53, .01, .05, .07, KOYU, 10, D_=D(PI / 2)); m.sil(0, .12, .11, .05, .24, SARI2, 10, D_=D(PI / 2)); o['sil_percin'] = m
    m = Model(45); m.kutu(0, .05, 0, .15, .36, .15, '#2f8f4e', .03, 2); [m.sil(s * .045, .42, .02, .045, .46, KOYU, 10, D_=D(PI / 2)) for s in (-1, 1)]; m.kutu(0, .36, -.05, .13, .18, .07, '#a5733f', .02); m.kutu(0, .63, .02, .2, .05, .11, SARI2, .02); m.kutu(0, -.02, -.1, .07, .1, .16, KOYU, .02); o['sil_pompali'] = m
    m = Model(45); m.kutu(0, .0, 0, .2, .3, .2, KOYU, .04, 2)
    for i in range(6): a = i * PI / 3; m.sil(.065 * math.cos(a), .44, .065 * math.sin(a) + .01, .024, .58, CEL, 6, D_=D(PI / 2), b=0)
    [m.sil(0, y, .01, .105, .04, SARI2, 14, D_=D(PI / 2)) for y in (.24, .48, .7)]; m.sil(.15, .02, -.02, .11, .16, TUR, 12, D_=D(0, PI / 2)); o['sil_makineli'] = m
    m = Model(45); m.sil(0, .14, .12, .11, .95, '#4f6b3a', 14, D_=D(PI / 2)); m.sil(0, .63, .12, .14, .08, KOYU, 14, D_=D(PI / 2)); m.sil(0, -.34, .12, .15, .1, KOYU, 14, .11, D_=D(PI / 2)); m.sil(0, .72, .12, .085, .2, '#e2483d', 12, .0, D_=D(-PI / 2), b=0); m.kutu(0, .05, -.03, .06, .1, .16, KOYU, .02); m.kutu(0, .2, .12, .235, .08, .235, SARI2, .03); o['sil_roket'] = m
    m = Model(45); m.kutu(0, .04, 0, .17, .32, .17, '#3f7fd0', .04, 2); m.sil(0, .36, .02, .04, .36, KRM, 10, D_=D(PI / 2)); [m.sil(0, y, .02, .085, .035, '#c8762c', 14, D_=D(PI / 2)) for y in (.26, .34, .42, .5)]; m.kure(0, .58, .02, .06, '#7ff3ff', cam=.6); m.kutu(0, -.02, -.1, .07, .1, .16, KOYU, .02); o['sil_kaynak'] = m
    return o

# ---------------- düşmanlar (önü -y)
def rbacak(r=.05, h=.34, renk=KOYU, ayak=PAS):
    m = Model(45); m.cubuk((0, 0, 0), (0, .05, -h * .5), r, renk, 7); m.kure(0, .05, -h * .5, r * 1.35, CEL, sub=1); m.cubuk((0, .05, -h * .5), (0, 0, -h * .88), r * .85, renk, 7); m.kutu(0, -.04, -h * .94, r * 3, r * 4.4, h * .14 + .03, ayak, .02); return m
def teneke():
    m = Model(40); m.sil(0, 0, .72, .27, .62, '#c9d0d4', 18, b=.02); [m.sil(0, 0, z, .285, .03, '#aeb7bd', 18, b=.008) for z in (.46, .6, .84, .98)]; m.sil(0, 0, .72, .276, .2, '#d8402f', 18, b=0); m.kutu(0, -.27, .72, .3, .03, .15, '#fff3dc', .01)   # konserve, etiketi
    m.sil(0, .17, 1.16, .27, .03, '#dfe4e7', 18, D_=D(-.95), b=.006); [m.cubuk((math.cos(a) * .25, math.sin(a) * .25, 1.03), (math.cos(a) * .27, math.sin(a) * .27, 1.1), .022, '#aeb7bd', 4) for a in [i * PI / 5 for i in range(11, 20)]]
    goz(m, 0, -.27, .9, .1); [m.cubuk((s * .27, 0, .82), (s * .42, -.12, .66), .035, KOYU, 6) for s in (-1, 1)]; [m.cubuk((s * .42, -.12, .66), (s * .36, -.4, .74), .03, KOYU, 6) for s in (-1, 1)]
    for s in (-1, 1): [m.cubuk((s * .36, -.4, .74), (s * .36 + q * .06, -.52, .74 + w), .018, CEL, 5) for q, w in ((-1, .03), (1, .03), (0, -.06))]
    return m
def lastik():
    g = Model(45); g.kutu(0, .02, .98, .3, .42, .26, '#3f7fd0', .07, 2); goz(g, 0, -.22, 1.02, .1); [g.cubuk((s * .16, 0, .95), (s * .2, 0, .42), .035, CEL, 7) for s in (-1, 1)]; [g.cubuk((s * .1, .05, 1.1), (s * .3, .2, 1.34), .025, KOYU, 6) for s in (-1, 1)]; [g.kure(s * .3, .2, 1.34, .05, SARI2, sub=1) for s in (-1, 1)]; g.sil(0, .3, .98, .05, .3, '#8d9196', 8, .08, D_=D(1.2)); g.kutu(0, .03, 1.13, .16, .3, .06, SARI2, .02)
    t = Model(45); bm = bmesh.new(); n, k = 22, 9; V = [[bm.verts.new((.11 * 1.15 * math.sin(q * 2 * PI / k) * (1.15 if abs(math.sin(q * 2 * PI / k)) > .5 else 1), (.3 + .12 * math.cos(q * 2 * PI / k)) * math.cos(a * 2 * PI / n), (.3 + .12 * math.cos(q * 2 * PI / k)) * math.sin(a * 2 * PI / n))) for q in range(k)] for a in range(n)]
    for a in range(n):
        for q in range(k): bm.faces.new((V[a][q], V[(a + 1) % n][q], V[(a + 1) % n][(q + 1) % k], V[a][(q + 1) % k]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); t.ekle(bm, '#2b2e33'); t.sil(0, 0, 0, .2, .16, '#c9d0d4', 14, D_=D(0, PI / 2)); [t.kutu(0, .42 * math.cos(a), .42 * math.sin(a), .2, .06, .035, '#1d1f23', .01, D_=D(a + PI / 2)) for a in [i * PI / 8 for i in range(16)]]; [t.kutu(0, .1 * math.cos(a), .1 * math.sin(a), .19, .05, .05, KOYU, .01) for a in (0, PI / 2, PI, PI * 1.5)]
    return g, t
def varil():
    m = Model(40); m.sil(0, 0, .95, .44, .95, '#2f6fa8', 20, b=.03); [m.sil(0, 0, z, .46, .05, '#25587f', 20, b=.015) for z in (.5, .78, 1.1, 1.4)]; m.kutu(.0, -.44, .68, .34, .03, .16, SARI2, .01); m.kutu(0, -.455, .68, .2, .02, .05, KOYU, 0); yama(m, .22, -.4, 1.24, .2, .16, PAS, .2)
    [goz(m, s * .15, -.43, 1.22, .085) for s in (-1, 1)]; m.kutu(0, -.44, 1.0, .36, .06, .1, KOYU, .02); [m.kutu(x, -.47, 1.0, .05, .03, .08, KRM, .005) for x in (-.12, -.04, .04, .12)]
    for s in (-1, 1): m.kure(s * .5, 0, 1.2, .15, KOYU); m.cubuk((s * .5, 0, 1.2), (s * .68, -.1, .86), .08, CEL, 8); m.cubuk((s * .68, -.1, .86), (s * .6, -.5, .84), .09, PAS, 8); m.kutu(s * .6, -.58, .84, .2, .18, .2, KOYU, .05)
    m.cubuk((.6, -.58, .6), (.6, -.58, 1.5), .035, CEL, 7); m.kutu(.6, -.58, 1.52, .2, .08, .13, '#d8402f', .03); m.sil(0, .1, 1.5, .05, .22, '#8d9196', 8); return m
def dolap():
    m = Model(40); m.kutu(0, .04, 1.0, .72, .5, 1.25, '#eef1ee', .07, 2); m.kutu(0, -.2, 1.0, .68, .02, .03, CEL, 0); [m.kutu(.27, -.235, z, .035, .04, .22, CEL, .01) for z in (1.3, .8)]; goz(m, -.06, -.21, 1.38, .12); m.kutu(0, .3, .95, .5, .05, .8, KOYU, .02); [m.kutu(0, .33, z, .46, .02, .025, CEL, 0) for z in (.65, .8, .95, 1.1, 1.25)]; yama(m, .2, -.215, 1.5, .18, .14, PAS, -.15)
    [m.cubuk((s * .36, 0, 1.15), (s * .5, -.3, .95), .07, KOYU, 8) for s in (-1, 1)]; [m.kure(s * .5, -.32, .95, .1, CEL) for s in (-1, 1)]; m.kutu(-.24, -.215, .72, .12, .02, .12, '#f5c842', .01); m.kutu(-.1, -.215, .62, .1, .02, .1, '#4fb0d8', .01)
    k = Model(40); k.M = D(0, 0, 0); k.prizma([(-.72, .12), (.72, .12), (.78, .5), (.74, .92), (-.5, .92), (-.72, .62)], -.05, .05, '#d8402f', .03); k.prizma([(-.52, .95), (.68, .95), (.5, 1.42), (-.18, 1.42)], -.03, .03, '#a92c20', .02); k.prizma([(-.38, .99), (.56, .99), (.44, 1.35), (-.13, 1.35)], -.045, .045, CAM, .0, cam=1); k.kutu(.48, -.07, .76, .2, .05, .05, KRM, .015); k.kutu(0, -.06, .42, 1.38, .03, .06, '#f4f6f2', .01); yama(k, -.35, -.06, .68, .24, .2, CEL, .1); yama(k, .2, -.06, .24, .2, .14, PAS, -.1)
    return m, k
def camasirci():
    m = Model(40); m.kutu(0, .05, .95, .92, .74, .95, '#f2f4f2', .07, 2); m.sil(0, -.34, .92, .33, .08, CEL, 22, D_=D(PI / 2)); m.sil(0, -.36, .92, .25, .08, '#1b2530', 20, D_=D(PI / 2)); m.sil(0, -.4, .92, .2, .03, '#ff7a3c', 18, D_=D(PI / 2), b=0, cam=.6); m.kutu(0, -.33, 1.33, .84, .04, .14, '#cfd6da', .02)
    goz(m, .22, -.35, 1.33, .055); [m.sil(-.3 + i * .12, -.36, 1.33, .03, .03, c, 8, D_=D(PI / 2), b=0) for i, c in enumerate((SARI2, '#3f9be0', '#4fbf6a'))]
    m.cubuk((0, .25, 1.4), (0, .1, 1.75), .07, KOYU, 8); m.sil(0, -.02, 1.82, .16, .56, PAS, 14, .2, D_=D(PI / 2 + .55)); m.sil(0, -.28, 1.98, .21, .06, KOYU, 14, D_=D(PI / 2 + .55)); [m.kure(s * .5, .05, .7, .13, KOYU) for s in (-1, 1)]; m.cubuk((.4, .36, .6), (.5, .5, 1.2), .05, '#8d9196', 8); return m
def tup():
    m = Model(40); m.sil(0, 0, .78, .32, .72, '#3aa0dc', 20, b=.11); m.sil(0, 0, .78, .328, .13, '#f4f6f2', 20, b=0); m.sil(0, 0, .42, .28, .08, '#256a94', 18); m.sil(0, 0, 1.24, .1, .16, '#c9a04a', 12); m.sil(0, 0, 1.36, .15, .05, '#d8402f', 12)
    [m.cubuk((math.cos(a) * .24, math.sin(a) * .24, 1.1), (math.cos(a) * .22, math.sin(a) * .22, 1.3), .025, '#256a94', 6) for a in (0, PI / 2, PI, PI * 1.5)]
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=False, segments=18, radius1=.24, radius2=.24, depth=.06); m.sil(0, 0, 1.31, .25, .035, '#256a94', 18); bm.free()
    [goz(m, s * .12, -.3, .96, .075) for s in (-1, 1)]; m.prizma([(-.1, .7), (.1, .7), (0, .87)], -.345, -.325, SARI2, 0); m.kutu(0, -.35, .77, .02, .02, .07, KOYU, 0); m.cubuk((0, 0, 1.38), (.12, .0, 1.56), .02, '#e8dcc0', 5); m.kure(.13, 0, 1.58, .07, '#ffb02a', sub=1, cam=.6)
    [m.cubuk((s * .3, 0, .9), (s * .46, -.08, 1.14), .035, KOYU, 6) for s in (-1, 1)]; [m.kure(s * .47, -.09, 1.17, .06, CEL, sub=1) for s in (-1, 1)]; return m
def taksi():
    S = '#ffc414'; g = Model(40)   # dikine duran taksi: önü yukarı
    g.kutu(0, 0, 1.9, 1.5, .72, 1.9, S, .16, 3); g.kutu(0, .42, 1.75, 1.3, .5, 1.1, S, .2, 3); g.kutu(0, -.34, 2.5, 1.2, .1, .34, '#23272d', .03); [g.kutu(-.42 + i * .12, -.4, 2.5, .05, .04, .3, KRM, .01) for i in range(8)]
    for i in range(12):
        for j in range(2): g.kutu(-.66 + i * .12, -.37, 1.66 + j * .1, .12, .03, .1, '#1d2024' if (i + j) % 2 else '#f8f6ee', 0)
    [goz(g, s * .48, -.36, 2.72, .17, CEL, '#ffd45a') for s in (-1, 1)]; g.kutu(0, -.36, 2.86, 1.5, .14, .13, KRM, .04); g.kutu(0, .0, 3.0, .7, .3, .26, '#f8f6ee', .05); g.kutu(0, -.16, 3.0, .56, .02, .14, '#23272d', 0)
    [g.sil(s * .78, .15, z, .3, .22, '#2b2e33', 18, D_=D(0, PI / 2), b=.05) for s in (-1, 1) for z in (1.35, 2.45)]; [g.sil(s * .88, .15, z, .16, .06, CEL, 14, D_=D(0, PI / 2)) for s in (-1, 1) for z in (1.35, 2.45)]; yama(g, .3, -.37, 2.08, .4, .3, PAS, .1); yama(g, -.35, -.37, 1.4, .36, .22, CEL, -.06)
    k = Model(40); k.kure(0, 0, 0, .28, KOYU); k.cubuk((0, 0, 0), (0, -.1, -.75), .15, '#8d9196', 10); k.sil(0, -.1, -.78, .22, .2, KOYU, 12); k.cubuk((0, -.1, -.8), (0, -.55, -1.25), .2, S, 10); k.kutu(0, -.72, -1.36, .46, .46, .42, '#23272d', .1, 2); [k.kutu(x, -.95, -1.38, .1, .2, .3, CEL, .03) for x in (-.15, 0, .15)]
    b = Model(40); b.kure(0, 0, 0, .22, KOYU); b.cubuk((0, 0, 0), (0, .05, -.55), .16, '#8d9196', 10); b.kutu(0, -.05, -.62, .36, .4, .3, S, .07, 2); b.kutu(0, -.14, -.86, .46, .78, .2, '#23272d', .07, 2); return g, k, b

# ---------------- patronlar
def kepce():
    S = '#ffb414'; g = Model(40)
    for s in (-1, 1):
        g.kutu(s * 1.35, 0, .5, .72, 3.5, .95, '#2b2e33', .36, 4); [g.kutu(s * 1.35, -1.6 + i * .29, z, .78, .14, .07, '#4a5058', .01) for i in range(12) for z in (.05, .97)]; [g.sil(s * 1.72, y, .5, .3, .08, CEL, 14, D_=D(0, PI / 2)) for y in (-1.1, 0, 1.1)]
    g.sil(0, 0, 1.08, .95, .3, KOYU, 20); g.kutu(.0, .55, 1.9, 2.7, 2.3, 1.3, S, .16, 3); g.kutu(-.62, -.55, 2.35, 1.3, 1.3, 2.1, S, .16, 3); g.kutu(-.62, -1.15, 2.75, 1.05, .14, .85, '#23272d', .05); goz(g, -.62, -1.22, 2.78, .3); g.kutu(-.62, -1.25, 2.2, .9, .05, .22, '#23272d', .02); [g.prizma([(-.98 + i * .18, 2.31), (-.8 + i * .18, 2.31), (-.89 + i * .18, 2.16)], -1.31, -1.27, KRM, 0) for i in range(4)]
    for i in range(9): g.kutu(-1.2 + i * .3, 1.71, 1.5, .15, .03, .4, KOYU if i % 2 else S, 0)
    g.sil(.95, 1.1, 2.85, .12, .7, KOYU, 10); g.sil(.6, 1.1, 2.75, .12, .5, KOYU, 10); g.sil(-.62, -.5, 3.48, .18, .22, '#ff7a1a', 12); yama(g, .75, -.62, 1.9, .7, .5, PAS, .08)
    k = Model(40); k.M = D(0); k.kutu(0, -1.3, .0, .42, 2.9, .5, S, .12, 2); k.sil(0, 0, 0, .34, .56, KOYU, 14, D_=D(0, PI / 2)); k.cubuk((0, -.1, .42), (0, -2.0, .48), .1, KRM, 10); k.sil(0, -2.7, 0, .3, .6, KOYU, 14, D_=D(0, PI / 2))
    b = Model(40); b.kutu(0, 0, -.95, .34, .4, 2.1, S, .1, 2); b.sil(0, 0, -2.0, .24, .5, KOYU, 12, D_=D(0, PI / 2)); [b.prizma([(-.55, -2.05), (.35, -2.05), (.62, -2.6), (.3, -3.15), (-.5, -3.0)], s * .85 - .06, s * .85 + .06, '#4a5058', .03, M=D(0, 0, PI / 2)) for s in (-1, 1)]
    b.kutu(0, .42, -2.55, 1.7, .12, 1.1, '#5a616a', .04, D_=D(-.2)); b.kutu(0, -.05, -3.06, 1.7, .9, .12, '#5a616a', .04); [b.prizma([(-.1, 0), (.1, 0), (0, -.42)], -.06, .06, KRM, .01, M=T(-.68 + i * .34, -.55, -3.02)) for i in range(5)]
    return dict(kepce_g=g, kepce_k=k, kepce_b=b)
def orumcek():
    K = '#d8402f'; g = Model(40); g.sil(0, 0, 2.1, 1.25, .7, K, 8, b=.1); g.sil(0, 0, 2.55, 1.0, .5, '#a92c20', 8, .7); g.kutu(0, -.95, 2.35, 1.5, .7, .9, K, .14, 3); [goz(g, x, -1.32, 2.45 + abs(x) * .2, r) for x, r in ((-.48, .15), (-.15, .2), (.22, .2), (.52, .13))]; g.kutu(0, -1.32, 2.06, 1.1, .1, .12, KOYU, .03)
    for s in (-1, 1): g.cubuk((s * .35, -1.3, 2.05), (s * .5, -1.7, 1.7), .09, CEL, 8); g.cubuk((s * .5, -1.7, 1.7), (s * .15, -1.85, 1.45), .07, KRM, 8)
    for a in range(4):
        x, y = .3 * (1 if a in (0, 3) else -1), .3 * (1 if a < 2 else -1); g.cubuk((x, y, 2.7), (x * .5, y * .5, 5.2), .05, SARI2, 5)
    for i in range(6): z = 2.9 + i * .42; q = .3 * (1 - (z - 2.7) / 5); [g.cubuk((q * a, q * b, z), (q * c * .93, q * d * .93, z + .42), .035, SARI2, 4) for a, b, c, d in ((1, 1, -1, 1), (-1, 1, -1, -1), (-1, -1, 1, -1), (1, -1, 1, 1))]
    g.kutu(0, -1.1, 5.2, .26, 3.0, .24, SARI2, .05); g.kutu(0, .9, 5.15, .6, .7, .5, KOYU, .08); g.cubuk((0, 0, 5.9), (0, -2.4, 5.3), .03, KOYU, 4); g.cubuk((0, 0, 5.9), (0, .9, 5.35), .03, KOYU, 4); g.cubuk((0, 0, 5.2), (0, 0, 5.95), .06, SARI2, 5); g.cubuk((0, -2.45, 5.1), (0, -2.45, 4.1), .03, KOYU, 4); g.sil(0, -2.45, 4.0, .5, .24, '#23272d', 16); g.sil(0, -2.45, 3.86, .52, .08, '#d8402f', 16)
    b = Model(40); b.kure(0, 0, 0, .3, KOYU); b.cubuk((0, 0, 0), (1.5, 0, 1.15), .16, K, 9); b.kure(1.5, 0, 1.15, .24, CEL); b.cubuk((1.5, 0, 1.15), (2.2, 0, -1.7), .13, SARI2, 9, ) ; b.sil(2.25, 0, -1.85, .16, .5, KOYU, 8, .02, D_=D(PI)); b.cubuk((.4, 0, .62), (1.2, 0, 1.22), .07, KRM, 7)
    return dict(or_g=g, or_b=b)
def tir():
    K = '#5b2f86'; g = Model(40); g.kutu(0, .2, 2.3, 2.9, 2.5, 3.0, K, .3, 4); g.kutu(0, -1.05, 3.0, 2.5, .2, 1.0, '#1b2530', .08, 2); [goz(g, s * .62, -1.16, 2.95, .3, '#1b2530') for s in (-1, 1)]; [g.prizma([(s * .15, 3.3), (s * 1.15, 3.62), (s * 1.15, 3.42), (s * .15, 3.12)][::s], -1.25, -1.12, K, .02) for s in (-1, 1)]
    g.kutu(0, -1.2, 1.55, 2.5, .3, 1.3, KRM, .1, 2); g.kutu(0, -1.33, 1.55, 2.2, .1, 1.05, '#15181c', .03); [g.prizma([(-.99 + i * .33, 2.05), (-.66 + i * .33, 2.05), (-.825 + i * .33, 1.6)], -1.45, -1.33, '#f8f6ee', .01) for i in range(6)]; [g.prizma([(-.825 + i * .33, 1.05), (-.495 + i * .33, 1.05), (-.66 + i * .33, 1.5)][::-1], -1.45, -1.33, '#f8f6ee', .01) for i in range(5)]
    g.kutu(0, -1.35, .68, 3.1, .5, .5, KOYU, .1, 2); [g.kutu(-1.35 + i * .3, -1.62, .68, .15, .03, .4, SARI2, 0) for i in range(10)]; [goz(g, s * 1.2, -1.3, 1.2, .22, KRM, '#fff0b0') for s in (-1, 1)]
    for s in (-1, 1): g.sil(s * 1.35, -.3, .7, .7, .5, '#2b2e33', 20, D_=D(0, PI / 2), b=.1); g.sil(s * 1.6, -.3, .7, .36, .1, CEL, 14, D_=D(0, PI / 2)); g.sil(s * 1.6, .95, 3.0, .17, 3.4, KRM, 12); g.sil(s * 1.6, .95, 4.75, .2, .2, KOYU, 12, .15)
    g.kutu(0, -.3, 4.0, 2.5, 1.3, .3, K, .12, 2); [g.kure(x, -.9, 4.15, .09, '#ffb43a', sub=1) for x in (-.9, -.45, 0, .45, .9)]; g.kutu(0, 2.6, 2.4, 2.7, 2.2, 3.1, '#c9ccd2', .1); [g.kutu(s * 1.37, 2.6, 2.4, .04, 2.0, .4, '#d8402f', 0) for s in (-1, 1)]; [g.sil(s * 1.2, 2.7, .7, .7, .55, '#2b2e33', 18, D_=D(0, PI / 2), b=.1) for s in (-1, 1)]
    return dict(tir_g=g)
def silindir():
    Y = '#2f9a5c'; g = Model(40); g.kutu(0, .9, 1.9, 2.5, 2.6, 1.3, Y, .2, 3); g.kutu(0, .7, 3.15, 2.2, 1.5, 1.4, '#1b2530', .1, 2); g.kutu(0, .7, 3.95, 2.6, 1.9, .24, Y, .08, 2); [goz(g, s * .5, -.08, 3.2, .26) for s in (-1, 1)]; [g.kutu(s * 1.15, .7, 3.2, .14, 1.7, 1.5, Y, .04) for s in (-1, 1)]; [g.sil(s * 1.15, 1.5, .85, .85, .6, '#2b2e33', 20, D_=D(0, PI / 2), b=.1) for s in (-1, 1)]
    [g.kutu(s * 2.05, -1.0, 1.25, .2, 2.4, .36, SARI2, .06) for s in (-1, 1)]; g.kutu(0, -.1, 1.75, 4.2, .34, .5, SARI2, .08); [g.kutu(-1.9 + i * .42, -.285, 1.75, .2, .03, .48, KOYU, 0) for i in range(10)]; g.sil(.8, 1.6, 2.9, .14, 1.2, KOYU, 10); g.sil(-.7, .7, 4.2, .2, .24, '#ff7a1a', 12); yama(g, -.5, -.42, 2.25, .6, .4, PAS, .1)
    t = Model(40); t.sil(0, 0, 0, 1.2, 3.8, '#8d979f', 32, D_=D(0, PI / 2), b=.06); [t.sil(x, 0, 0, 1.23, .1, '#6f7880', 32, D_=D(0, PI / 2), b=.01) for x in (-1.5, 0, 1.5)]
    for i in range(10):
        a = i * PI / 5; [t.sil(x, 1.25 * math.cos(a + (q % 2) * .3), 1.25 * math.sin(a + (q % 2) * .3), .11, .3, KRM, 6, .0, D_=D(a + (q % 2) * .3 - PI / 2), b=0) for q, x in enumerate((-1.1, -.4, .4, 1.1))]
    return dict(si_g=g, si_t=t)
def kral():
    g = Model(40); g.kutu(0, 0, 4.0, 3.0, 1.7, 2.3, '#7a4a35', .3, 3); g.kutu(-.8, -.82, 4.3, 1.3, .2, 1.2, '#2f6fa8', .08, D_=D(0, .06)); g.kutu(.75, -.84, 4.5, 1.2, .2, .9, '#d8402f', .08, D_=D(0, -.08)); g.kutu(.2, -.86, 3.35, 1.7, .2, .7, SARI2, .08, D_=D(0, .03)); g.sil(0, -.95, 4.1, .52, .2, KOYU, 20, D_=D(PI / 2)); g.sil(0, -1.06, 4.1, .38, .1, '#ff7a1f', 18, D_=D(PI / 2), b=0, cam=.6); [g.cubuk((-.4 + .4 * i, -1.12, 3.7), (-.4 + .4 * i, -1.12, 4.5), .04, KOYU, 5) for i in range(3)]
    civata(g, [(x, -.95, z) for x in (-1.3, -.3, .3, 1.25) for z in (3.75, 4.85)], .07); g.kutu(0, 0, 2.7, 1.7, 1.2, .5, KOYU, .12, 2); [g.sil(s * 1.5, .2, 5.1, .62, .5, '#2b2e33', 20, D_=D(0, PI / 2 + s * .25), b=.1) for s in (-1, 1)]; [g.sil(s * .9, .95, 5.3, .16, 1.6, '#8d9196', 10) for s in (-1, 1)]; g.kutu(0, 1.0, 4.2, 1.8, .6, 1.6, PAS, .15)
    b = Model(40); b.kutu(0, 0, .5, 1.25, 1.05, 1.0, '#8d979f', .16, 3); b.kutu(0, -.5, .62, 1.05, .12, .32, '#15181c', .04); [goz(b, s * .28, -.56, .64, .15) for s in (-1, 1)]; b.kutu(0, -.52, .2, .9, .12, .26, KOYU, .03); [b.kutu(-.35 + i * .14, -.59, .2, .09, .04, .2, KRM, .01) for i in range(6)]; b.sil(0, 0, 1.06, .78, .16, '#e8b32a', 18)
    for i in range(7): a = i * 2 * PI / 7 - PI / 2; b.sil(.66 * math.cos(a), .6 * math.sin(a), 1.4, .1, .62, '#f0c53a', 8, .13 if i % 2 else .05); b.kure(.66 * math.cos(a), .6 * math.sin(a), 1.74, .09, '#d8402f' if i % 2 else '#4fd0e8', sub=1)
    k = Model(40); k.kure(0, 0, 0, .55, KOYU); k.cubuk((0, 0, 0), (.25, -.1, -1.3), .3, PAS, 10); k.sil(.25, -.1, -1.4, .42, .36, '#2f6fa8', 14); k.cubuk((.25, -.1, -1.4), (.1, -.7, -2.3), .38, '#7a4a35', 10); k.kutu(.1, -.9, -2.6, 1.05, 1.0, .9, '#4a5058', .18, 3); [k.kutu(-.25 + i * .35, -1.4, -2.65, .24, .3, .6, KRM, .06) for i in range(3)]
    a = Model(40); a.kure(0, 0, 0, .45, KOYU); a.cubuk((0, 0, 0), (0, .05, -1.2), .34, PAS, 10); a.kutu(0, -.05, -1.4, .85, .9, .7, '#2f9a5c', .14, 2); a.kutu(0, -.25, -2.1, 1.05, 1.6, .55, KOYU, .14, 3); [a.kutu(-.32 + i * .32, -1.06, -2.15, .24, .2, .34, KRM, .05) for i in range(3)]
    return dict(kr_g=g, kr_b=b, kr_k=k, kr_a=a)
def hepsi():
    o = {f'isci{i}': isci(i) for i in range(3)}; o.update({f'isci{i}s': isci_sade(i) for i in range(3)}); o['bacak'] = bacak(); o.update(silahlar()); o['teneke'] = teneke(); o['rbacak'] = rbacak(); o['rbacak2'] = rbacak(.085, .48, KOYU, '#2f6fa8'); o['lastik'], o['teker'] = lastik(); o['varil'] = varil(); o['dolap'], o['kapi'] = dolap(); o['camasirci'] = camasirci(); o['tup'] = tup(); o['taksi'], o['taksi_k'], o['taksi_b'] = taksi()
    for f in (kepce, orumcek, tir, silindir, kral): o.update(f())
    return o
