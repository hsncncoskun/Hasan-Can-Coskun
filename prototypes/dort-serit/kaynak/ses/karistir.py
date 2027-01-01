# PROTOTYPE - NOT FOR PRODUCTION
"""Ses efektleri: ham/ içindeki gerçek kayıtlar (CC0) tarif.py'ye göre üst üste biner, eşitlenir, tek mp3'e dizilir.
python3 karistir.py ../efekt.bin [önizleme klasörü]      Gerekenler: numpy, scipy, soundfile, ffmpeg (libmp3lame)"""
import json, os, struct, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt, resample_poly
from tarif import SES, DUZEY, DEGME
from calgi import URET
SR = 44100; BURA = os.path.dirname(os.path.abspath(__file__)); BEL = {}

def suz(x, f, tip, n=2): return sosfiltfilt(butter(n, f, tip, fs=SR, output='sos'), x) if len(x) > 40 else x
def oku(ad):
    if ad[0] == '_' and ad not in BEL: BEL[ad] = URET[ad]()
    if ad not in BEL:
        x, z = sf.read(f'{BURA}/ham/{ad}.flac'); assert z == SR and x.ndim == 1, ad; BEL[ad] = x - x.mean()
    return BEL[ad].copy()
def hizla(x, h):
    if abs(h - 1) < .004: return x
    p = round(h * 200); return resample_poly(x, 200, p)
def duy(x):
    """Kulağın (ve telefon hoparlörünün) duyduğu en yüksek 90 ms'nin düzeyi, dB"""
    y = suz(np.pad(x, 2000), 280, 'high', 1); n = int(SR * .09); k = np.cumsum(np.r_[0, y ** 2]); m = min(n, len(k) - 1); return 10 * np.log10((k[m:] - k[:-m]).max() / n + 1e-12)
def katman(ad, g=0, t=0, h=1, hp=45, lp=0, bas=0, son=0, sol=0, gir=0, ters=0):
    x = oku(ad); x = x[int(bas * SR):]; x = hizla(x, h); x = suz(x, hp, 'high'); x = suz(x, lp, 'low') if lp else x
    if son: x = x[:int(son * SR)]
    if ters: x = x[::-1]
    n = min(len(x), int((sol or min(.08, len(x) / SR * .35)) * SR)); x[-n:] *= np.cos(np.linspace(0, np.pi / 2, n)) ** 2
    a = min(len(x), max(24, int(gir * SR))); x[:a] *= np.linspace(0, 1, a) ** 1.5
    return x / 10 ** (duy(x) / 20) * 10 ** (g / 20), int(t * SR)
def degme(x, on=.01):
    """Temas sesi: darbe anından önceki hazırlık kesilir, vuruş gecikmesiz duyulur"""
    e = np.sqrt(np.convolve(x ** 2, np.ones(132) / 132, 'same')); i = max(0, int((e > e.max() * .5).argmax()) - int(on * SR)); x = x[i:].copy()
    if i: x[:220] *= np.linspace(0, 1, 220)
    return x
def yap(kat, dg):
    L = [katman(k) if isinstance(k, str) else katman(k[0], **k[1]) for k in kat]; L = [(degme(x), i) for x, i in L] if dg else L; o = np.zeros(max(i + len(x) for x, i in L))
    for x, i in L: o[i:i + len(x)] += x
    return o
def tepe(x, u=.89):
    """Yumuşak sınır: yalnızca tepeler bastırılır"""
    a = np.abs(x); k = u * .6; return np.where(a <= k, x, np.sign(x) * (k + (u - k) * np.tanh((a - k) / (u - k))))

if __name__ == '__main__':
    cik, on = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None; ISARET = .1; bas, par, o = {}, [np.zeros(int(SR * .5))], int(SR * .5); par[0][int(ISARET * SR)] = .95; rap = {}
    if on: os.makedirs(on, exist_ok=True)
    for ad, L in SES.items():
        bas[ad] = []; rap[ad] = []
        for j, kat in enumerate(L):
            x = yap(kat, ad in DEGME); x = x * 10 ** ((DUZEY.get(ad, -17) - duy(x)) / 20); x = tepe(x); e = np.abs(x) > .0022; b, s = int(e.argmax()), len(x) - int(e[::-1].argmax()); x = x[max(0, b - 30):s]; n = min(len(x), 700); x[-n:] *= np.linspace(1, 0, n); assert np.isfinite(x).all() and len(x) > 400, (ad, j)
            bas[ad].append([round(o / SR, 5), round(len(x) / SR, 5)]); rap[ad].append((round(len(x) / SR, 2), round(duy(x), 1), round(float(np.abs(x).max()), 2)))
            if on: sf.write(f'{on}/{ad}_{j}.wav', x, SR)
            par += [x, np.zeros(int(SR * .06))]; o += len(x) + int(SR * .06)
    par.append(np.zeros(int(SR * .2))); t = np.concatenate(par); r = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', 'pipe:0', '-c:a', 'libmp3lame', '-b:a', '128k', '-map_metadata', '-1', '-f', 'mp3', 'pipe:1'], input=t.astype('<f4').tobytes(), capture_output=True, check=True)
    h = json.dumps({'isaret': ISARET, 'ses': bas}, separators=(',', ':')).encode(); open(cik, 'wb').write(struct.pack('<I', len(h)) + h + r.stdout)
    print(len(SES), 'ses', sum(map(len, SES.values())), 'çeşit', round(len(t) / SR, 1), 'sn', (len(r.stdout) + len(h)) >> 10, 'KB')
    for a, l in rap.items(): print(' ', a, l)
