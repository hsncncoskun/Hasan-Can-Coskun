# PROTOTYPE - NOT FOR PRODUCTION
# Heykeli oyuna hazırlar: sadeleştirir, doku ve kabartma işler. from pisir import isle
import numpy as np, fast_simplification as fs, xatlas
from scipy.spatial import cKDTree
from scipy import ndimage as nd, sparse as sps
from PIL import Image
def birim(a): return a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-9)
def normaller(v, f):
    a, b, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]; n = np.cross(b - a, c - a); o = np.zeros_like(v)
    for i in range(3): np.add.at(o, f[:, i], n)
    return birim(o)
def parcalar(v, f):
    from scipy.sparse.csgraph import connected_components as cc
    n = len(v); e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]]]); return cc(sps.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)), directed=False)[1]
def temizle(v, f, en=.004):
    p = parcalar(v, f); s = np.bincount(p[f[:, 0]]); f = f[s[p[f[:, 0]]] > en * len(f)]; u, i = np.unique(f, return_inverse=True); return v[u], i.reshape(-1, 3).astype(np.int32)
def yumusat(v, f, k=3, l=.5, m=-.52):
    n = len(v); e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]]); A = sps.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)).tocsr(); A.data[:] = 1; d = np.asarray(A.sum(1)).ravel()[:, None]; d[d == 0] = 1
    for _ in range(k):
        for q in (l, m): v = v + q * (A @ v / d - v)
    return v
def yukle(yol):
    z = np.load(yol); D = lambda a: np.stack([a[:, 0], a[:, 2], -a[:, 1]], -1)   # z yukarı -> y yukarı, ön +z
    v, f = temizle(D(z['v']), z['f']); v = yumusat(v, f, 2); n = normaller(v, f)
    s = (v[f[:, 0]] * np.cross(v[f[:, 1]], v[f[:, 2]])).sum()
    if s < 0: f = f[:, ::-1].copy(); n = -n
    k = z['go'] > .25; return dict(v=v.astype(np.float64), f=f, n=n, gx=D(z['gx'])[k].astype(np.float64), gc=z['gc'][k], go=z['go'][k])
def renk(h, p, k=10, s=.0045):
    d, i = h['ag'].query(p, k=k, workers=4); w = np.exp(-(d / np.maximum(d[:, :1], s)) ** 2) * h['go'][i]; return (h['gc'][i] * w[..., None]).sum(1) / np.maximum(w.sum(1), 1e-9)[:, None]
def isle(h, ucgen, boy, kabart=1., goz=()):
    """h: yukle() çıktısı -> köşeler, üçgenler, uv, normal, renk resmi, kabartma resmi"""
    h['ag'] = cKDTree(h['gx']); vt = cKDTree(h['v']); v, f = fs.simplify(h['v'].astype(np.float32), h['f'], target_count=ucgen, agg=5); v, f = temizle(v, f, .002)
    vm, fi, uv = xatlas.parametrize(v, f, normaller(v, f).astype(np.float32)) if False else at(v, f, boy); V = v[vm]; N = normaller(v, f)[vm]; B = boy; T = V[fi]; U = uv[fi] * B
    # üçgenleri doku üzerine çiz
    P = np.zeros((B, B, 3)); NN = np.zeros((B, B, 3)); TG = np.zeros((B, B, 3)); mk = np.zeros((B, B), bool)
    e1, e2 = T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]; u1, u2 = U[:, 1] - U[:, 0], U[:, 2] - U[:, 0]; dt = u1[:, 0] * u2[:, 1] - u1[:, 1] * u2[:, 0]; sg = np.sign(dt)[:, None]; tg = (e1 * u2[:, 1:2] - e2 * u1[:, 1:2]) * sg; bg = (e2 * u1[:, 0:1] - e1 * u2[:, 0:1]) * sg; BT = np.zeros((B, B, 3))
    for i in range(len(fi)):
        a, b, c = U[i]; x0, y0 = np.floor(U[i].min(0) - 1).astype(int).clip(0); x1, y1 = np.minimum(np.ceil(U[i].max(0) + 1).astype(int), B - 1); D = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(D) < 1e-9: continue
        yy, xx = np.mgrid[y0:y1 + 1, x0:x1 + 1]; px, py = xx + .5, yy + .5; l0 = ((b[1] - c[1]) * (px - c[0]) + (c[0] - b[0]) * (py - c[1])) / D; l1 = ((c[1] - a[1]) * (px - c[0]) + (a[0] - c[0]) * (py - c[1])) / D; l2 = 1 - l0 - l1; ok = (l0 > -.02) & (l1 > -.02) & (l2 > -.02)
        if not ok.any(): continue
        L = np.stack([l0[ok], l1[ok], l2[ok]], -1); Y, X = yy[ok], xx[ok]; P[Y, X] = L @ T[i]; NN[Y, X] = L @ N[fi[i]]; TG[Y, X] = tg[i]; BT[Y, X] = bg[i]; mk[Y, X] = 1
    p, n = P[mk], birim(NN[mk]); d, j = vt.query(p, k=6, workers=4); hn = h['n'][j]; w = (1 / (d + 1e-5)) * ((hn * n[:, None]).sum(-1) > .1); hn = birim((hn * w[..., None]).sum(1) + n * 1e-3); hp = (h['v'][j] * w[..., None]).sum(1) / np.maximum(w.sum(1), 1e-9)[:, None]; hp = np.where(w.sum(1)[:, None] > 0, hp, p)
    r = renk(h, hp)
    for x, y, z, rx, ry, c in goz: m_ = np.clip(1.6 - 1.6 * (((p[:, 0] - x) / rx) ** 2 + ((p[:, 1] - y) / ry) ** 2), 0, 1) * (p[:, 2] > z); r = r * (1 - m_[:, None]) + np.array(c) * m_[:, None]
    t = TG[mk]; t = birim(t - n * (t * n).sum(-1, keepdims=True)); b = np.cross(n, t); b = b * np.where((b * BT[mk]).sum(-1, keepdims=True) < 0, -1, 1); q = np.stack([(hn * t).sum(-1) * kabart, (hn * b).sum(-1) * kabart, np.maximum((hn * n).sum(-1), .2)], -1); q = birim(q)
    RS = np.zeros((B, B, 3)); KB = np.zeros((B, B, 3)); RS[mk] = r; KB[mk] = q * .5 + .5; ix = nd.distance_transform_edt(~mk, return_distances=False, return_indices=True); RS = RS[ix[0], ix[1]]; KB = KB[ix[0], ix[1]]; KB[nd.distance_transform_edt(~mk) > 6] = (.5, .5, 1)
    return V, fi.astype(np.int32), uv, N, RS, KB
def at(v, f, boy):
    a = xatlas.Atlas(); a.add_mesh(v.astype(np.float32), f.astype(np.uint32)); c = xatlas.ChartOptions(); c.max_cost = 4.; c.normal_seam_weight = 1.; p = xatlas.PackOptions(); p.resolution = boy; p.padding = 3; p.bilinear = True; a.generate(c, p); vm, fi, uv = a[0]
    if a.atlas_count > 1: raise Exception('dokuya sığmadı')
    m = uv.max(); return vm, fi.astype(np.int64), uv.astype(np.float64)
def netlestir(r, k=.5, doy=1.12):
    b = nd.gaussian_filter(r, (1.2, 1.2, 0)); r = np.clip(r + (r - b) * k, 0, 1); g = r.mean(-1, keepdims=True); return np.clip(g + (r - g) * doy, 0, 1)
