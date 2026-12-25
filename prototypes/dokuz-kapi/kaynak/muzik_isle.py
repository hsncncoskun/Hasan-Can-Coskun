# PROTOTYPE - NOT FOR PRODUCTION
"""Üretilen müziği döngüye çevirir: python3 muzik_isle.py <kaynak klasör>
Başa en çok benzeyen yeri bulup oradan başa bağlar, ses düzeyini eşitler, süreleri muzik.json'a yazar."""
import numpy as np, subprocess, sys, json, re
from pathlib import Path
K = Path(sys.argv[1]); C = Path(__file__).resolve().parent.parent / 'ses'; C.mkdir(exist_ok=True); SR = 44100; HEDEF = -17.0
def oku(p, f='anull'): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-af', f, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, '<f4').reshape(-1, 2).astype(np.float64)
def lufs(x):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-af', 'ebur128=peak=true', '-f', 'null', '-'], input=x.astype('<f4').tobytes(), capture_output=True).stderr.decode()
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1]), float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', r)[-1])
def ozellik(x, h=441):
    m = x.mean(1); n = (len(m) - 2048) // h; w = np.hanning(2048); s = np.stack([np.abs(np.fft.rfft(m[i * h:i * h + 2048] * w)) for i in range(n)]); b = np.unique(np.geomspace(2, 900, 26).astype(int)); f = np.log1p(np.stack([s[:, a:c].mean(1) for a, c in zip(b, b[1:])], 1)); return f - f.mean(0)
sure = json.loads((Path(__file__).parent / 'muzik.json').read_text()) if (Path(__file__).parent / 'muzik.json').exists() else {}
for p in sorted(K.glob('*.mp3')):
    if len(sys.argv) > 2 and p.stem not in sys.argv[2:]: continue
    savas = p.stem not in ('ev', 'son'); x = oku(p, 'dynaudnorm=f=400:g=9:p=0.8:m=6' if savas else 'anull'); e = np.abs(x).max(1); g = np.sqrt(np.convolve(e ** 2, np.ones(4410) / 4410, 'same')); ses = np.where(g > g.max() * .03)[0]; x = x[max(0, ses[0] - 400):ses[-1]]; ad = p.stem; benz = 1.
    if savas:  # sessiz girişi at: savaş müziği hemen başlasın
        q = np.array([np.sqrt((x[i:i + SR] ** 2).mean()) for i in range(0, len(x) - SR, SR // 4)]); x = x[max(0, np.argmax(q > np.median(q) * .7) - 0) * (SR // 4):]
        q = q[::-1]; k = np.argmax(q > np.median(q) * .6); x = x[:len(x) - k * (SR // 4)] if k else x
    if ad != 'son':
        f = ozellik(x); n = len(f); B = 100; W = 350; en = (-1, 0, 0)
        for a in range(B, min(1500, int(n * .3)), 50):
            g0 = min(np.sqrt((x[a * 441 + j * SR:a * 441 + (j + 1) * SR] ** 2).mean()) for j in range(6))
            if savas and g0 < np.sqrt((x ** 2).mean()) * .3: continue
            h = f[a:a + W]; hn = np.linalg.norm(h)
            for c in range(int(n * .7), n - W - 30):
                q = f[c:c + W]; r = float((h * q).sum() / (hn * np.linalg.norm(q) + 1e-9)); r += .03 * (c - a) / n
                if r > en[0]: en = (r, a, c)
        benz, a, c = en; a *= 441; c *= 441; G = int(.18 * SR)
        if benz < .5: G = int(2.4 * SR); a = G; c = len(x)  # benzeyen yer yok: bütün parça, uzun geçişle
        L = c - a; body = x[a:c].copy(); t = np.linspace(0, np.pi / 2, G)[:, None]; body[-G:] = body[-G:] * np.cos(t) + x[a - G:a] * np.sin(t); y = np.concatenate([body, body[:int(.7 * SR)]]); sure[ad] = round(L / SR, 5)
    else: y = x; y[-int(2 * SR):] *= np.linspace(1, 0, int(2 * SR))[:, None] ** 1.5
    i, tepe = lufs(y); k = 10 ** ((HEDEF - i) / 20); y = y * k; asim = np.abs(y).max(); y = np.where(np.abs(y) > .75, np.sign(y) * (.75 + .2 * np.tanh((np.abs(y) - .75) / .2)), y)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-c:a', 'libmp3lame', '-b:a', '112k', str(C / f'{ad}.mp3')], input=y.astype('<f4').tobytes(), check=True)
    m = ozellik(x); o = np.maximum(0, np.diff(m, axis=0)).sum(1); o -= o.mean(); ac = np.array([(o[:-l] * o[l:]).sum() for l in range(25, 120)]) / (o ** 2).sum(); print('vuruş gücü', round(ac.max(), 2), 'bpm', round(6000 / (25 + ac.argmax())), end=' '); y3 = oku(C / f'{ad}.mp3'); print('3sn düzeyleri', [round(20 * np.log10(np.sqrt((y3[i:i + 3 * SR] ** 2).mean()) + 1e-9)) for i in range(0, len(y3) - 3 * SR, 3 * SR)]); print(ad, 'süre', round(len(y) / SR, 1), 'benzerlik', round(benz, 2), 'düzey', i, '->', lufs(oku(C / f'{ad}.mp3')), 'tepe önce', round(asim, 2), flush=True)
(Path(__file__).parent / 'muzik.json').write_text(json.dumps(sure))
