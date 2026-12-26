# PROTOTYPE - NOT FOR PRODUCTION
# Heykele önden, yandan, üstten, arkadan bak (ızgaralı). python bak.py h/ad.npz çıktı.png [yalnız önden büyük]
import sys, numpy as np
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from pisir import yukle
from PIL import Image, ImageDraw
def ciz(h, B, R):
    p = h['gx'] @ R.T; c = h['gc']; n = 0; x = ((p[:, 0] + .55) / 1.1 * B).astype(int).clip(0, B - 1); y = ((.55 - p[:, 1]) / 1.1 * B).astype(int).clip(0, B - 1); z = p[:, 2]; o = np.argsort(z); im = np.full((B, B, 3), .28); im[y[o], x[o]] = c[o]
    return im
if __name__ == '__main__':
    h = yukle(sys.argv[1]); B = 640; r = lambda t: np.array([[np.cos(t), 0, -np.sin(t)], [0, 1, 0], [np.sin(t), 0, np.cos(t)]]); u = np.array([[1, 0, 0], [0, .62, -.78], [0, .78, .62]]); L = [np.eye(3), r(np.pi / 2), r(np.pi), u @ r(np.pi * .85)]; L = L[:int(sys.argv[3])] if len(sys.argv) > 3 else L
    K = Image.fromarray((np.concatenate([ciz(h, B, q) for q in L], 1) * 255).astype(np.uint8)); d = ImageDraw.Draw(K)
    for j in range(len(L) - (len(L) > 3)):
        for i in range(-5, 6): s = (i / 10 + .55) / 1.1 * B; d.line([j * B + s, 0, j * B + s, B], fill=(90, 160, 90) if i else (255, 80, 80)); d.line([j * B, B - s, j * B + B, B - s], fill=(90, 160, 90) if i else (255, 80, 80)); d.text((j * B + 2, B - s - 11), f'{i / 10:.1f}', fill=(255, 255, 0)); d.text((j * B + s + 1, 2), f'{i / 10:.1f}', fill=(255, 255, 0))
    K.save(sys.argv[2]); print('köşe', len(h['v']), 'sınır', h['v'].min(0).round(3), h['v'].max(0).round(3), 'renk noktası', len(h['gx']))
