# Düz dokular: dikişsiz zemin ve madalyon, kabartmasını parlaklıktan çıkarır
import sys, os, pickle, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from paket import webp, isima, D, nd
from tarif import TURKUAZ, KOR, NANE, SARI
from PIL import Image
RD = sys.argv[1] if len(sys.argv) > 1 else 'r'
def dikissiz(m, k=.14):
    n = int(m.shape[0] * k)
    for e in (0, 1): m = np.moveaxis(m, e, 0); u = m.shape[0]; w = np.linspace(0, 1, n)[:, None, None]; w = w * w * (3 - 2 * w); g = m[:u - n].copy(); g[:n] = m[:n] * w + m[u - n:] * (1 - w); m = np.moveaxis(g, 0, e)
    return m
def kabart(l, guc, sar):
    md = 'wrap' if sar else 'nearest'; h = sum(a * nd.gaussian_filter(l, s, mode=md) for a, s in ((.5, 1.), (.8, 2.5), (1.4, 6))); gx = nd.sobel(h, 1, mode=md) * guc; gy = nd.sobel(h, 0, mode=md) * guc; n = np.stack([-gx, -gy, np.ones_like(gx)], -1); return n / np.linalg.norm(n, axis=-1, keepdims=True)
R = {'z_buz': (TURKUAZ, .84, .86, .92, 2.4), 'z_kurgan': (None, .86, 1.04, .88, 3.2), 'z_kok': (TURKUAZ, 1.15, .95, .9, 3.), 'z_demir': (KOR, 1.2, .9, 1., 3.4), 'z_saray': (NANE, 1.25, .88, 1., 3.), 'z_ev': (None, 1.05, .95, 1., 3.)}
for a, (k, isik, gama, doy, g) in R.items():
    p = f'{D}/{RD}/{a}.png'
    if not os.path.exists(p): p = p.replace('/r/', '/rg/')
    m = np.asarray(Image.open(p).convert('RGB'), np.float32) / 255; b_ = {'z_saray': 34}.get(a, 0); m = m[b_:m.shape[0] - b_, b_:m.shape[1] - b_]; m = dikissiz(m, .07); m = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).resize((1024, 1024), Image.LANCZOS), np.float32) / 255; l = m.mean(-1); du = nd.gaussian_filter(l, 90, mode='wrap'); m = m * (.35 + .65 * l.mean() / np.maximum(du, .02))[..., None]; m = np.clip(m * isik, 0, 1) ** gama; l3 = m.mean(-1, keepdims=True); m = np.clip(l3 + (m - l3) * doy, 0, 1); q = kabart(l, g, True) * .5 + .5; q[..., 2] = isima(m, [k]) if k else 0
    pickle.dump(dict(ad=a, tk=1, r=webp(m, 78), k=webp(q, 76, True)), open(f'{D}/hazir/{a}.pkl', 'wb')); print(a)
for a, k in (('m_buz', TURKUAZ), ('m_kurgan', (.75, .07, .4, .35)), ('m_kok', TURKUAZ), ('m_demir', KOR), ('m_saray', NANE)):
    p = f'{D}/{RD}/{a}.png'
    if not os.path.exists(p): p = p.replace('/r/', '/rg/')
    m = np.asarray(Image.open(p).convert('RGB'), np.float32) / 255; l = m.max(-1); dol = nd.binary_fill_holes(nd.binary_opening(l > .13, iterations=2)); e, n = nd.label(dol); b = nd.sum(dol, e, range(1, n + 1)); y, x = np.where(e == 1 + int(np.argmax(b))); cx, cy, r = (x.min() + x.max()) / 2, (y.min() + y.max()) / 2, min(np.ptp(x), np.ptp(y)) / 2 * {'m_kurgan': .95}.get(a, .985); m = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).crop((int(cx - r), int(cy - r), int(cx + r), int(cy + r))).resize((768, 768), Image.LANCZOS), np.float32) / 255; m = np.clip(m * 1.1, 0, 1) ** .92; q = kabart(m.mean(-1), 3., False) * .5 + .5; q[..., 2] = isima(m, [k]); pickle.dump(dict(ad=a, r=webp(m, 80), k=webp(q, 78, True)), open(f'{D}/hazir/{a}.pkl', 'wb')); print(a, round(r))
