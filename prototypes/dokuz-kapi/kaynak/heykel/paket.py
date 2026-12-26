# Heykelleri oyun paketine çevirir. python paket.py [ad ...]  (ara sonuç: hazir/ad.pkl), sonra varlik*.js yazar
import sys, os, json, struct, io, base64, pickle, time, glob
import numpy as np
K = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, K)
from pisir import *
from iskele import *
from tarif import T
D = '/tmp/claude-0/s/306278326974/scratchpad/dk2'; OYUN = '/home/user/Hasan-Can-Coskun/prototypes/dokuz-kapi'; os.makedirs(D + '/hazir', exist_ok=True)
from PIL import Image
def webp(a, q, sharp=False): b = io.BytesIO(); Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(b, 'WEBP', quality=q, method=6, **({'use_sharp_yuv': True} if sharp else {})); return b.getvalue()
def rgb2hsv(a):
    a = np.clip(a, 0, 1); mx, mn = a.max(-1), a.min(-1); d = np.maximum(mx - mn, 1e-9); r, g, b = a[..., 0], a[..., 1], a[..., 2]; h = np.where(mx == r, (g - b) / d % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) / 6; return np.stack([h, (mx - mn) / np.maximum(mx, 1e-9), mx], -1)
def hsv2rgb(q):
    k = (np.array([5, 3, 1]) + q[..., :1] * 6) % 6; return q[..., 2:] * (1 - q[..., 1:2] * np.clip(np.minimum(k, 4 - k), 0, 1))
def isima(rs, kural):
    """kural: [(ton merkezi 0-1, genişlik, en az doygunluk, en az parlaklık)]"""
    import colorsys; mx, mn = rs.max(-1), rs.min(-1); d = np.maximum(mx - mn, 1e-6); r, g, b = rs[..., 0], rs[..., 1], rs[..., 2]; h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) / 6; s = d / np.maximum(mx, 1e-6); o = np.zeros(mx.shape)
    for t, w, ds, dv in kural: f = np.abs((h - t + .5) % 1 - .5); o = np.maximum(o, np.clip((w - f) / (w * .3), 0, 1) * np.clip((s - ds) / .12, 0, 1) * np.clip((mx - dv) / .12, 0, 1))
    return nd.gaussian_filter(o, .8)
def hazirla(ad):
    t = T[ad]; t0 = time.time(); h = yukle(f"{D}/h/{t.get('dosya', ad + '_1_a')}.npz")
    if 'cev' in t:
        R = np.array(t['cev'], float)
        for k in ('v', 'n', 'gx'): h[k] = h[k] @ R.T
    if t.get('don'): a = np.deg2rad(t['don']); R = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]]); h['v'] = h['v'] @ R.T; h['n'] = h['n'] @ R.T; h['gx'] = h['gx'] @ R.T
    if 'kirp' in t: k = t['kirp'](h['v'][h['f']].mean(1)); f = h['f'][k]; u, i = np.unique(f, return_inverse=True); h['v'], h['n'], h['f'] = h['v'][u], h['n'][u], i.reshape(-1, 3).astype(np.int32)
    if 'sap' in t:   # zincir yerine düz sap: silindir, sarımlı deri rengi
        r0, y0, y1 = t['sap']; m = 14; ys = np.array([y0, y0, y0 + .035, y0 + .035, y1]); rr = np.array([0, r0 * 1.5, r0 * 1.5, r0, r0]); an = np.linspace(0, 2 * np.pi, m, endpoint=False); vv = np.array([[q * np.sin(a_), y, q * np.cos(a_)] for y, q in zip(ys, rr) for a_ in an]); nn = np.array([[0, -1, 0] if i < 2 * m and i < m else [np.sin(a_), 0, np.cos(a_)] for i, a_ in enumerate(np.tile(an, 5))], float); ff = []
        for i in range(4):
            for j in range(m): k = (j + 1) % m; ff += [[i * m + j, i * m + k, (i + 1) * m + k], [i * m + j, (i + 1) * m + k, (i + 1) * m + j]]
        gy = np.random.default_rng(1).uniform(y0, y1, 40000); ga = np.random.default_rng(2).uniform(0, 6.283, 40000); gr = np.where(gy < y0 + .035, r0 * 1.5, r0); bant = ((gy * 26 + ga / 6.283) % 1); g_ = np.where(bant[:, None] < .16, np.array([[.07, .05, .05]]), np.array([[.27, .15, .1]])) * (.75 + .5 * np.random.default_rng(3).random((40000, 1))); g_[gy < y0 + .035] = (.3, .28, .29); h['f'] = np.concatenate([h['f'], np.array(ff, h['f'].dtype) + len(h['v'])]); h['v'] = np.concatenate([h['v'], vv]).astype(h['v'].dtype); h['n'] = np.concatenate([h['n'], nn]).astype(h['n'].dtype); k_ = h['gx'][:, 1] > y1 - .04; h['gx'], h['gc'], h['go'] = h['gx'][k_], h['gc'][k_], np.concatenate([h['go'][k_], np.full(40000, h['go'].max(), h['go'].dtype)]); h['gx'] = np.concatenate([h['gx'], np.stack([gr * np.sin(ga), gy, gr * np.cos(ga)], -1)]).astype(h['gx'].dtype); h['gc'] = np.concatenate([h['gc'], g_]).astype(h['gc'].dtype)
    v, f, uv, n, rs, kb = isle(h, t.get('ucgen', 3000), t.get('doku', 512), goz=t.get('goz', ()))
    if 'renksil' in t:   # istenmeyen renkli işaretleri çevresindeki taşla örter
        m_ = nd.binary_dilation(isima(rs, t['renksil']) > .12, iterations=3); w_ = (~m_).astype(float); d_ = np.stack([nd.gaussian_filter(rs[..., i] * w_, 9) for i in range(3)], -1) / np.maximum(nd.gaussian_filter(w_, 9), 1e-4)[..., None]; rs[m_] = d_[m_]; kb[m_] = (.5, .5, 1)
    for k_, dh, ds, dv in t.get('ton', []):   # bir renk ailesini başka tona çeker
        m_ = isima(rs, [k_])[..., None]; q_ = rgb2hsv(rs); q_[..., 0] = (q_[..., 0] + dh) % 1; q_[..., 1] = np.clip(q_[..., 1] * ds, 0, 1); q_[..., 2] *= dv; rs = rs * (1 - m_) + hsv2rgb(q_) * m_
    rs = netlestir(rs, t.get('net', .5), t.get('doy', 1.15)); rs = np.clip(rs * t.get('isik', 1.), 0, 1) ** t.get('gama', 1.); kb[..., 2] = isima(rs, t.get('isima', [])); o = dict(ad=ad)
    if 'ek' in t:
        ek = {a: np.asarray(p, float) for a, p in t['ek'].items()}
        for a in list(ek):
            if a.endswith('L') and a[:-1] + 'R' not in ek: ek[a[:-1] + 'R'] = ek[a] * [-1, 1, 1]
        for a in [x for x in ek if x[-1] == 'L' and len(x) > 4]: pass
        ek = {a: ek[a] for a in EB if a in ek}; uc = {a: np.asarray(p, float) for a, p in t['uc'].items()}
        for a in list(uc):
            if a.endswith('L') and a[:-1] + 'R' not in uc: uc[a[:-1] + 'R'] = uc[a] * [-1, 1, 1]
        r = t.get('yari', {}); kem = {}
        for a in ek:
            c = [k for k in ek if EB[k] == a]; y = r.get(a, r.get(a[:-1], .06))
            if a in ('kolUL', 'kolUR', 'bacUL', 'bacUR'): kem[a] = [(ek[a], ek[c[0]], y)]
            elif a in uc: kem[a] = [(ek[a], uc[a], y)]
            else: kem[a] = [(ek[a], ek[a] + [0, .02, 0], y)]
        if 'govde' in kem: kem['govde'] = [(ek['govde'], ek['bas'], r.get('govde', .1))] + [(ek['govde'] * .3 + ek['bas'] * .7, ek['kolU' + s] * [.8, 1, 1], r.get('omuz', .06)) for s in 'LR' if 'kolU' + s in ek]
        if 'bacUL' in ek: kem['kalca'] = [(ek['bacUL'], ek['bacUR'], r.get('kalca', .08)), (ek['kalca'], ek['govde'], r.get('kalca', .08))]
        for a, l in t.get('ek_kemik', {}).items(): kem[a] = kem.get(a, []) + [tuple(np.asarray(q, float) if i < 2 else q for i, q in enumerate(x)) for x in l]
        W, adl = agirlik(v, f, kem, t.get('isi', 1.), t.get('sinir')); hd = {}
        for a in ('kolUL', 'kolUR', 'kolAL', 'kolAR', 'bacUL', 'bacUR'):
            if a in ek and not t.get('durma'): hd[a] = (a[:3] + 'A' + a[4] if a[3] == 'U' else uc[a], (0, -1, 0) if a[:3] == 'kol' else np.array([(ek[a[:3] + 'A' + a[4]] - ek[a])[0] * .3, -1, 0]) if False else (0, -1, 0))
        if t.get('kolyon'):
            for a in ('kolUL', 'kolUR', 'kolAL', 'kolAR'): hd[a] = (hd[a][0], (t['kolyon'] * (1 if a[4] == 'L' else -1), -1, 0))
        for a in ('bacUL', 'bacUR'):
            if a in hd: q = ek['bacA' + a[4]] - ek[a]; hd[a] = ('bacA' + a[4], (q[0] * .35, q[1], q[2] * .5))
        V, N, yer = durus(v, n, W, adl, ek, hd); s = t['boy'] / (np.ptp(V[:, 1]) if not t.get('tamboy') else t['tamboy']); tb = V[:, 1].min(); of = np.array([0, tb - t.get('yuk', 0) / s, 0]); v, n = (V - of) * s, N; yer = {a: (p - of) * s for a, p in yer.items()}
        el = {}
        for x in 'LR':
            a = 'kolA' + x
            if a in ek: el[x] = float(np.linalg.norm(uc[a] - ek[a]) * s)
        ix, w = dort(W); o.update(ix=ix, w=w, el=el, e=[[a, adl.index(EB[a]) if EB[a] else -1, *np.round(yer[a], 4).tolist()] for a in adl])
    else:
        lo, hi = v.min(0), v.max(0); s = t.get('boy', 1.) / (hi - lo)[t.get('eksen', 1)]; m = (lo + hi) / 2; m[1] = lo[1]; s = np.full(3, s)
        if 'kutu' in t: e = hi - lo; q = [k / x if k else None for k, x in zip(t['kutu'], e)]; o_ = np.mean([x for x in q if x]); s = np.array([x or o_ for x in q])
        v = (v - m) * s; n = birim(n / s); v[:, 1] += t.get('alt', 0)
        if 'son' in t: v, n = t['son'](v, n)
        if 'ip' in t:
            A, B_, yr = np.asarray(t['ip'][0], float), np.asarray(t['ip'][1], float), t['ip'][2]; c = rs[np.clip((uv[:, 1] * rs.shape[0]).astype(int), 0, rs.shape[0] - 1), np.clip((uv[:, 0] * rs.shape[1]).astype(int), 0, rs.shape[1] - 1)].mean(-1); u = uv[np.argmax(c)]; k = len(v); w = np.array([[1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1]]) * 1.; v = np.concatenate([v, A + w * yr, B_ + w * yr]); n = np.concatenate([n, w, w]); uv = np.concatenate([uv, np.tile(u, (8, 1))]); f = np.concatenate([f, [[k + i, k + (i + 1) % 4, k + 4 + i] for i in range(4)] + [[k + (i + 1) % 4, k + 4 + (i + 1) % 4, k + 4 + i] for i in range(4)]]).astype(f.dtype)
    o.update(v=v.astype(np.float32), n=n, uv=uv, f=f, r=webp(rs, t.get('kal', 82)), k=webp(kb, 84, True)); pickle.dump(o, open(f'{D}/hazir/{ad}.pkl', 'wb')); print(ad, 'köşe', len(v), 'üçgen', len(f), 'renk', len(o['r']) // 1024, 'kabartma', len(o['k']) // 1024, 'KB', 'boy', np.ptp(v, 0).round(2), 'el', o.get('el'), round(time.time() - t0), 'sn', flush=True)
def eski(adlar):
    b = open(D + '/eski_modeller.bin', 'rb').read(); n = struct.unpack('<I', b[:4])[0]; o = 4 + n
    for m in json.loads(b[4:4 + n]):
        V, I = m['v'], m['i']; q = np.frombuffer(b, np.int16, V * 4, o).reshape(-1, 4); c = np.frombuffer(b, np.uint8, V * 4, o + V * 8).reshape(-1, 4); f = np.frombuffer(b, np.uint16, I, o + V * 12).reshape(-1, 3); o += V * 12 + I * 2; o += (4 - o % 4 + (4 + n) % 4) % 4 if (I * 2) % 4 else 0
        if m['ad'] in adlar: v = q[:, :3] / 32767. * m['m']; F = f.astype(int); v2 = v[F].reshape(-1, 3); c2 = c[F].reshape(-1, 4); fn = birim(np.cross(v[F[:, 1]] - v[F[:, 0]], v[F[:, 2]] - v[F[:, 0]])); yield dict(ad=m['ad'], **({'e': m['e'], 'el': {}, 'ix': np.repeat(q[F].reshape(-1, 4)[:, 3:4], 4, 1) * [1, 0, 0, 0], 'w': np.tile([255, 0, 0, 0], (len(v2), 1))} if len(m['e']) > 1 else {}), v=v2, n=np.repeat(fn, 3, 0), c=c2, f=np.arange(len(v2)).reshape(-1, 3))
def yaz():
    B, G, o = [], [], 0; L = [pickle.load(open(p, 'rb')) for p in sorted(glob.glob(D + '/hazir/*.pkl'))]; var = {m['ad'] for m in L}; L += list(eski([a for a in ESKI if a not in var]))
    for m in L:
        if 'v' not in m:
            d = dict(ad=m['ad'], t=[], **({'tk': 1} if 'tk' in m else {}))
            for x in (m['r'], m['k']): d['t'].append([o, len(x)]); x += b'\0' * (-len(x) % 4); G.append(x); o += len(x)
            B.append(d); continue
        v = m['v']; nu = np.linalg.norm(m['n'], axis=1); m['n'] = np.where((nu > .1)[:, None], m['n'], [0, 1, 0]); M = float(np.abs(v).max() * 1.0001); V = len(v); assert V < 65536, m['ad']; b = np.concatenate([np.round(v / M * 32767), np.zeros((V, 1))], 1).astype('<i2').tobytes() + np.concatenate([np.round(birim(m['n']) * 127), np.zeros((V, 1))], 1).astype(np.int8).tobytes()
        b += np.round(np.clip(m['uv'], 0, 1) * 65535).astype('<u2').tobytes() if 'uv' in m else m['c'].tobytes()
        if 'ix' in m: b += np.pad(m['ix'], ((0, 0), (0, 4 - m['ix'].shape[1]))).astype(np.uint8).tobytes() + m['w'].astype(np.uint8).tobytes()
        b += m['f'].astype('<u2').tobytes(); b += b'\0' * (-len(b) % 4); d = dict(ad=m['ad'], v=V, i=int(m['f'].size), m=M, o=o); G.append(b); o += len(b)
        if 'e' in m: d.update(e=m['e'], el=m['el'])
        if 'r' in m:
            d['t'] = []
            for x in (m['r'], m['k']): d['t'].append([o, len(x)]); x += b'\0' * (-len(x) % 4); G.append(x); o += len(x)
        if 'tk' in m: d['tk'] = 1
        B.append(d)
    j = json.dumps(B, ensure_ascii=False, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); H = struct.pack('<I', len(j)) + j + b''.join(G)
    for p in glob.glob(OYUN + '/varlik*.js'): os.remove(p)
    P = 3 * 700000; n = -(-len(H) // P); [open(f'{OYUN}/varlik{i + 1}.js', 'w').write('// PROTOTYPE - NOT FOR PRODUCTION\n(globalThis.VARLIK ||= [])[%d] = "%s";\n' % (i, base64.b64encode(H[i * P:i * P + P]).decode())) for i in range(n)]; json.dump({'n': n}, open(OYUN + '/kaynak/varlik.json', 'w')); print('paket', round(len(H) / 1e6, 2), 'MB', n, 'parça', len(B), 'model')
ESKI = 'ok aybars cor yek al arcura kormos tepegoz erlik umay kam kilic balta kargi yay asa sopa sutun_kok sutun_demir sutun_saray duvar_kok duvar_demir duvar_saray gecit kanat canak balbal kaya kemik dikit taht ulukayin kok kaide'.split()
if __name__ == '__main__':
    for a in sys.argv[1:]: hazirla(a)
    yaz()
