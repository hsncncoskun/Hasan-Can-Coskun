# PROTOTYPE - NOT FOR PRODUCTION
# Eklem ağırlıkları (ısı yayılımı) ve kolları aşağı indirip duruş pişirme
import numpy as np
from scipy import sparse as sp
from scipy.sparse.linalg import splu
from pisir import birim, normaller
EB = {'kalca': None, 'govde': 'kalca', 'bas': 'govde', 'kolUL': 'govde', 'kolAL': 'kolUL', 'kolUR': 'govde', 'kolAR': 'kolUR', 'bacUL': 'kalca', 'bacAL': 'bacUL', 'bacUR': 'kalca', 'bacAR': 'bacUR', 'pel': 'govde', 'pel2': 'pel'}
def parca(p, a, b):
    d = b - a; t = np.clip(((p - a) @ d) / max(d @ d, 1e-12), 0, 1); return np.linalg.norm(p - a - t[:, None] * d, axis=1)
def agirlik(v, f, kem, guc=1., sinir=None):
    """kem: {ad: [(a, b, yarıçap), ...]}; sinir: {ad: fonksiyon(v) -> izin maskesi}. Döner: n x kemik"""
    vv, ti = np.unique(np.round(v, 5), axis=0, return_inverse=True); ti = ti.ravel(); ff = ti[f]; ff = ff[(ff[:, 0] != ff[:, 1]) & (ff[:, 1] != ff[:, 2]) & (ff[:, 0] != ff[:, 2])]; n = len(vv); I, J, W = [], [], []; al = np.zeros(n)
    for k in range(3):
        a, b, c = ff[:, k], ff[:, (k + 1) % 3], ff[:, (k + 2) % 3]; p, q = vv[a] - vv[c], vv[b] - vv[c]; cr = np.linalg.norm(np.cross(p, q), axis=1); ct = np.clip((p * q).sum(1) / np.maximum(cr, 1e-9), .02, 20) * .5; I += [a, b]; J += [b, a]; W += [ct, ct]; np.add.at(al, a, cr / 6)
    A = sp.coo_matrix((np.concatenate(W), (np.concatenate(I), np.concatenate(J))), (n, n)).tocsr(); L = sp.diags(np.asarray(A.sum(1)).ravel()) - A; ad = list(kem); D = np.stack([np.min([parca(vv, np.asarray(a, float), np.asarray(b, float)) / r for a, b, r in kem[k]], 0) for k in ad], 1)
    if sinir:
        for k, fn in sinir.items():
            if k in ad: D[:, ad.index(k)] += np.where(fn(vv), 0, 50.)
    m = D.min(1); H = 420 * guc / np.maximum(m, .1) ** 2; P = np.exp(-np.maximum(D - m[:, None], 0) * 14); P /= P.sum(1, keepdims=True); H = H * al * 1.; M = (L + sp.diags(H + 1e-9)).tocsc(); lu = splu(M); W = np.stack([lu.solve(H * P[:, i]) for i in range(len(ad))], 1); W = np.clip(W, 0, None); W /= np.maximum(W.sum(1, keepdims=True), 1e-9); return W[ti], ad
def dort(W):
    ix = np.argsort(-W, 1)[:, :4]
    if ix.shape[1] < 4: ix = np.pad(ix, ((0, 0), (0, 4 - ix.shape[1])))
    w = np.take_along_axis(W, ix, 1); w[w < .03] = 0; w /= w.sum(1, keepdims=True); q = np.floor(w * 255 + .5).astype(int); q[:, 0] += 255 - q.sum(1); return ix.astype(np.uint8), q.clip(0, 255).astype(np.uint8)
def cevir(a, b):
    a, b = birim(np.asarray(a, float)), birim(np.asarray(b, float)); c = np.cross(a, b); d = a @ b; K = np.array([[0, -c[2], c[1]], [c[2], 0, -c[0]], [-c[1], c[0], 0]]); return np.eye(3) + K + K @ K / (1 + d + 1e-9)
def durus(v, n, W, ad, ek, hedef):
    """ek: eklem yerleri; hedef: {eklem: (çocuk ya da uç noktası, istenen yön)}. Yeni v, n, ek döner."""
    R, yer = {}, {}
    for a in [k for k in EB if k in ek]:
        p = EB[a]; Rp = R.get(p, np.eye(3)); yer[a] = yer[p] + Rp @ (np.asarray(ek[a]) - np.asarray(ek[p])) if p else np.asarray(ek[a], float)
        if a in hedef: u, y = hedef[a]; u = np.asarray(ek[u] if isinstance(u, str) else u, float); R[a] = cevir(u - np.asarray(ek[a]), y)
        else: R[a] = Rp if p else np.eye(3)
        if a in ('bacUL', 'bacUR', 'kolUL', 'kolUR') and a not in hedef: R[a] = Rp
    V = np.zeros_like(v); N = np.zeros_like(n)
    for i, a in enumerate(ad): w = W[:, i:i + 1]; V += w * ((v - np.asarray(ek[a])) @ R[a].T + yer[a]); N += w * (n @ R[a].T)
    return V, birim(N), {a: yer[a] for a in yer}
