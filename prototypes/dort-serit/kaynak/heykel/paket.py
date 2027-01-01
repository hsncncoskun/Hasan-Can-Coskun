# PROTOTYPE - NOT FOR PRODUCTION
# Heykelleri, zemin ve gök resimlerini oyun paketine çevirir. python paket.py <çalışma klasörü> [ad ...]
# Ara sonuç: hazir/ad.pkl. Sonra varlik*.js yazılır. Heykel, doku ve kemik araçları Dokuz Kapı'dakilerle ortak
import sys, os, json, struct, io, base64, pickle, time, glob
import numpy as np
K = os.path.dirname(os.path.abspath(__file__)); OYUN = os.path.dirname(os.path.dirname(K)); sys.path[:0] = [K, os.path.dirname(OYUN) + '/dokuz-kapi/kaynak/heykel']
from pisir import yukle, isle, netlestir, birim, nd
from iskele import agirlik, durus, EB
from tarifler import T, YER, GOK
from PIL import Image
D = sys.argv[1]; os.makedirs(D + '/hazir', exist_ok=True)
def webp(a, q, sharp=False): b = io.BytesIO(); Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(b, 'WEBP', quality=q, method=6, **({'use_sharp_yuv': True} if sharp else {})); return b.getvalue()
def kucult(a, n): return np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).resize((n, n), Image.LANCZOS), np.float32) / 255
def isima(rs, kural):
    """kural: [(ton merkezi 0-1, genişlik, en az doygunluk, en az parlaklık)]"""
    mx, mn = rs.max(-1), rs.min(-1); d = np.maximum(mx - mn, 1e-6); r, g, b = rs[..., 0], rs[..., 1], rs[..., 2]; h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) / 6; s = d / np.maximum(mx, 1e-6); o = np.zeros(mx.shape)
    for t, w, ds, dv in kural: f = np.abs((h - t + .5) % 1 - .5); o = np.maximum(o, np.clip((w - f) / (w * .3), 0, 1) * np.clip((s - ds) / .12, 0, 1) * np.clip((mx - dv) / .12, 0, 1))
    return nd.gaussian_filter(o, .8)
def ayna(e):
    for a in list(e):
        if a.endswith('L') and a[:-1] + 'R' not in e: e[a[:-1] + 'R'] = e[a] * [-1, 1, 1]
    return e
def bir(ad, t, H, uzak):
    h = {k: v.copy() if hasattr(v, 'copy') else v for k, v in H.items()}; t0 = time.time(); u, d = (t.get('uzak', (800, 256)) if uzak else (t.get('ucgen', 3000), t.get('doku', 768)))
    if 'ek' in t and t.get('don'): a = np.deg2rad(t['don']); R = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]]); t = {**t, 'don': 0}; H = {**H}; [x.__setitem__(k, x[k] @ R.T) for x in (h, H) for k in ('v', 'n', 'gx') if k in x]   # önce yüzünü bize çevir
    if t.get('sirt', 1):   # resimde görünmeyen yüz karanlık çıkar: aydınlık yüzün parlaklığına çek
        from scipy.spatial import cKDTree; nz = h['n'][cKDTree(h['v']).query(h['gx'], workers=4)[1]][:, 2]; L = h['gc'].mean(-1); yz = [float(np.clip(L[q], 0, .75).mean()) for q in (nz > .45, nz < -.45)]; yn = 1 if yz[0] < yz[1] else -1; G = min(3.4, max(yz) / max(.01, min(yz)) * .92 * t.get('sirt', 1))
        if G > 1.05: k = np.clip((nz * yn + .25) / .7, 0, 1); k = (k * k * (3 - 2 * k))[:, None]; h['gc'] = np.clip(h['gc'] * (1 + (G - 1) * k), 0, max(.9, 1e-3)).astype(np.float32); print(ad, 'sırt x', round(G, 2), 'ön' if yn > 0 else 'arka', flush=True)
    v, f, uv, n, rs, kb = isle(h, u, d); ham = rs; rs = netlestir(rs, t.get('net', .55), t.get('doy', 1.12)); rs = np.clip(rs * t.get('isik', 1.05), 0, 1) ** t.get('gama', .95); m = isima(ham, t.get('isima', []))
    if 'isi_yer' in t: m *= t['isi_yer'](v, uv, f, d) if callable(t['isi_yer']) else 1
    kb[..., 2] = m; o = dict(ad=ad + ('~' if uzak else ''), met=t.get('met', .3), pur=t.get('pur', .6), isi=t.get('isi', 2.6))
    if 'ek' in t:   # resim oranından heykel ölçüsüne
        lo, hi = H['v'].min(0), H['v'].max(0); ol = lambda p: np.array([(lo[0] + hi[0]) / 2 + p[0] * (hi[0] - lo[0]), lo[1] + p[1] * (hi[1] - lo[1]), p[2]]); ort = (lo[0] + hi[0]) / 2
        v = v - [ort, 0, 0]; lo = lo - [ort, 0, 0]; hi = hi - [ort, 0, 0]; t = {**t, 'ek': {a: ol(p) for a, p in t['ek'].items()}, 'uc': {a: ol(p) for a, p in t['uc'].items()}}
        ek = ayna({a: np.asarray(p, float) for a, p in t['ek'].items()}); ek = {a: ek[a] for a in EB if a in ek}; uc = ayna({a: np.asarray(p, float) for a, p in t['uc'].items()}); r = t.get('yari', {}); kem = {}
        for a in ek:
            c = [k for k in ek if EB[k] == a]; y = r.get(a, r.get(a[:-1], .06))
            if a[:4] in ('kolU', 'bacU') and c: kem[a] = [(ek[a], ek[c[0]], y)]
            elif a in uc: kem[a] = [(ek[a], uc[a], y)]
            else: kem[a] = [(ek[a], ek[a] + [0, .02, 0], y)]
        kem['govde'] = [(ek['govde'], ek['bas'], r.get('govde', .14))] + ([(ek['govde'] * .3 + ek['bas'] * .7, ek['kolU' + s] * [.75, 1, 1], r.get('omuz', .07)) for s in 'LR'] if 'kolUL' in ek else [])
        if 'bacUL' in ek: kem['kalca'] = [(ek['bacUL'], ek['bacUR'], r.get('kalca', .08)), (ek['kalca'], ek['govde'], r.get('govde', .14))]
        W, adl = agirlik(v, f, kem, t.get('guc', 1.), t.get('sinir')); hd = {}
        for a, y in t.get('hedef', {}).items(): 
            cc = (a[:3] + 'A' + a[4]) if a[3] == 'U' else None; hd[a] = (cc if cc in ek else uc[a], y)
        for a, y in list(hd.items()):
            if a[4] == 'L' and a[:4] + 'R' not in hd: cc = (a[:3] + 'AR') if a[3] == 'U' else None; hd[a[:4] + 'R'] = (cc if cc in ek else uc[a[:4] + 'R'], (-y[1][0], y[1][1], y[1][2]))
        V, N, yr = durus(v, n, W, adl, ek, hd); al = lambda a: W[:, adl.index(a)] if a in adl else np.zeros(len(V)); ag = np.stack([al('kolUL') + al('kolAL'), al('kolUR') + al('kolAR'), al('bacUL') + al('bacAL'), al('bacUR') + al('bacAR'), al('bacAL') + al('bacAR')], 1)
        pv = [yr.get(a, yr.get(a.replace('A', 'U'), np.zeros(3))) for a in ('kolUL', 'kolUR', 'bacUL', 'bacAL', 'bacUR', 'bacAR')]
    else: V, N, ag, pv = v, n, None, None
    if 'agir' in t: ag, pv = t['agir'](V); ag = np.asarray(ag); pv = [np.asarray(p, float) for p in pv]
    if t.get('don'): a = np.deg2rad(t['don']); R = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]]); V, N = V @ R.T, N @ R.T; pv = pv and [p @ R.T for p in pv]
    lo, hi = V.min(0), V.max(0); e = hi - lo; s = t['boy'] / e[t.get('eksen', 1)]; of = np.array([(lo[0] + hi[0]) / 2 if 'ek' not in t else 0, lo[1] if not t.get('orta') else (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2 if 'ek' not in t else 0]); V = (V - of) * s; V[:, 1] += t.get('alt', 0)
    o.update(v=V.astype(np.float32), n=N, uv=uv, f=f, r=webp(rs, t.get('kal', 80)), k=webp(kucult(kb, max(128, d // 2)) if not uzak else kucult(kb, 128), 80, True))
    if pv: o.update(ag=np.clip(ag, 0, 1), pv=[((p - of) * s).round(4).tolist() for p in pv])
    print(o['ad'], 'köşe', len(V), 'üçgen', len(f), 'renk', len(o['r']) // 1024, 'kabartma', len(o['k']) // 1024, 'KB ölçü', np.ptp(V, 0).round(2), 'ışıma', round(float((m > .3).mean()) * 100, 1), '%', round(time.time() - t0), 'sn', flush=True); return o
def hazirla(ad):
    if ad == 'ev_sehir':
        import kule; rs, m = kule.doku(); v, n, uv, f = kule.kule(); kb = np.stack([np.full_like(m, .5), np.full_like(m, .5), m], -1); print(ad, 'elle', len(v), len(f)); pickle.dump([dict(ad=ad + u, met=.1, pur=.55, isi=2.4, v=v, n=n, uv=uv, f=f, r=webp(kucult(rs, b) if b < 1024 else rs, 84), k=webp(kucult(kb, b // 2), 88, True)) for u, b in (('', 1024), ('~', 512))], open(f'{D}/hazir/{ad}.pkl', 'wb')); return
    t = T[ad]; H = yukle(f"{D}/h/{t.get('dosya', ad + '_1_a')}.npz"); pickle.dump([bir(ad, t, H, 0)] + ([bir(ad, t, H, 1)] if t.get('uzak', 1) else []), open(f'{D}/hazir/{ad}.pkl', 'wb'))
# ---- dikişsiz zemin: kenarları karıştırır, ışık farkını düzler, kabartmayı parlaklıktan çıkarır
def dikissiz(m, k=.1):
    n = int(m.shape[0] * k)
    for e in (0, 1): m = np.moveaxis(m, e, 0); u = m.shape[0]; w = np.linspace(0, 1, n)[:, None, None]; w = w * w * (3 - 2 * w); g = m[:u - n].copy(); g[:n] = m[:n] * w + m[u - n:] * (1 - w); m = np.moveaxis(g, 0, e)
    return m
def zemin(ad):
    isik, doy, guc = YER[ad]; m = np.asarray(Image.open(f'{D}/r/{ad}.png').convert('RGB'), np.float32) / 255; m = dikissiz(m[8:-8, 8:-8]); m = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).resize((1024, 1024), Image.LANCZOS), np.float32) / 255; l = m.mean(-1); du = nd.gaussian_filter(l, 90, mode='wrap'); m = np.clip(m * (.3 + .7 * l.mean() / np.maximum(du, .02))[..., None] * isik, 0, 1); g = m.mean(-1, keepdims=True); m = np.clip(g + (m - g) * doy, 0, 1)
    l = m.mean(-1); h = sum(a * nd.gaussian_filter(l, s, mode='wrap') for a, s in ((.5, 1.), (.8, 2.5), (1.4, 6))); gx, gy = nd.sobel(h, 1, mode='wrap') * guc, nd.sobel(h, 0, mode='wrap') * guc; n = birim(np.stack([-gx, -gy, np.ones_like(gx)], -1)); pickle.dump([dict(ad=ad, z=1, r=webp(m, 74), k=webp(kucult(n * .5 + .5, 512), 78, True))], open(f'{D}/hazir/{ad}.pkl', 'wb')); print(ad, 'zemin')
def gok(ad):
    u, isik, doy, *ton = GOK[ad]; isik = isik * np.array(ton or (1, 1, 1), np.float32); im = Image.open(f'{D}/r/{ad}.png').convert('RGB'); im = im.crop((0, 0, im.width, int(im.height * .9))).resize((im.width, im.height), Image.LANCZOS) if ad == 'g_sehir' else im; m = np.asarray(im, np.float32) / 255; g = m.mean(-1, keepdims=True); m = m ** .82 if ad == 'g_sahil' else m; g = m.mean(-1, keepdims=True); m = np.clip((g + (m - g) * doy) * isik, 0, 1); y = int((1 - u) * m.shape[0]); sis = np.median(m[y - 26:y - 6].reshape(-1, 3), 0); pickle.dump([dict(ad=ad, g=1, ufuk=u, sis=[round(float(x), 3) for x in sis], r=webp(m, 80))], open(f'{D}/hazir/{ad}.pkl', 'wb')); print(ad, 'gök, ufuk rengi', sis.round(2))
def yaz():
    B, G, o = [], [], 0; L = [m for p in sorted(glob.glob(D + '/hazir/*.pkl')) for m in pickle.load(open(p, 'rb'))]
    def ekle(x):
        nonlocal o
        y = o; n = len(x); x += b'\0' * (-n % 4); G.append(x); o += len(x); return [y, n]
    for m in L:
        if 'v' not in m: d = {k: m[k] for k in ('ad', 'z', 'g', 'ufuk', 'sis') if k in m}; d['t'] = [ekle(m[k]) for k in ('r', 'k') if k in m]; B.append(d); continue
        v = m['v']; nu = np.linalg.norm(m['n'], axis=1); nn = np.where((nu > .1)[:, None], m['n'], [0, 1, 0]); M = float(np.abs(v).max() * 1.0001); V = len(v); assert V < 65536, m['ad']
        b = np.concatenate([np.round(v / M * 32767), np.zeros((V, 1))], 1).astype('<i2').tobytes() + np.concatenate([np.round(birim(nn) * 127), np.zeros((V, 1))], 1).astype(np.int8).tobytes() + np.round(np.clip(m['uv'], 0, 1) * 65535).astype('<u2').tobytes()
        if 'ag' in m: b += np.concatenate([np.round(m['ag'] * 255), np.zeros((V, 3))], 1).astype(np.uint8).tobytes()
        b += m['f'].astype('<u2').tobytes(); d = dict(ad=m['ad'], v=V, i=int(m['f'].size), m=M, o=ekle(b)[0], met=m['met'], pur=m['pur'], isi=m['isi'], **({'pv': m['pv']} if 'ag' in m else {})); d['t'] = [ekle(m['r']), ekle(m['k'])]; B.append(d)
    j = json.dumps(B, ensure_ascii=False, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); H = struct.pack('<I', len(j)) + j + b''.join(G)
    for p in glob.glob(OYUN + '/varlik*.js'): os.remove(p)
    P = 3 * 900000; n = -(-len(H) // P)
    for i in range(n): open(f'{OYUN}/varlik{i + 1}.js', 'w').write('// PROTOTYPE - NOT FOR PRODUCTION\n(globalThis.VARLIK ||= [])[%d] = "%s";\n' % (i, base64.b64encode(H[i * P:i * P + P]).decode()))
    import re; h = open(OYUN + '/index.html').read(); open(OYUN + '/index.html', 'w').write(re.sub(r'<!-- varlik -->.*?<!-- /varlik -->', lambda _: '<!-- varlik -->' + ''.join(f'<script src="varlik{i + 1}.js"></script>' for i in range(n)) + '<!-- /varlik -->', h, flags=re.S))
    h = open(OYUN + '/sw.js').read(); open(OYUN + '/sw.js', 'w').write(re.sub(r'/\*n\*/\d+/\*n\*/', f'/*n*/{n}/*n*/', h))
    print('paket', round(len(H) / 1e6, 2), 'MB', n, 'parça', len(B), 'kayıt')
if __name__ == '__main__':
    for a in sys.argv[2:]: (zemin if a.startswith('z_') else gok if a.startswith('g_') else hazirla)(a)
    yaz()
