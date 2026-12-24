"""ACE-Step'in ürettiği parçaları kesintisiz dönen mp3 yapar. Kullanım: python muzik.py <ham klasörü> <ses klasörü>"""
import numpy as np, soundfile as sf, subprocess, sys, os
ham, cik = sys.argv[1:3]
BPM = dict(deniz=100, bulut=84, dag=126, orman=108)
for ad, bpm in BPM.items():
    x, sr = sf.read(f'{ham}/{ad}.wav'); m = x.mean(1); vurus = 60 / bpm * sr
    n = int(.05 * sr); e = np.sqrt(np.convolve(m ** 2, np.ones(n) / n, 'same')); yuk = e > e.max() * .12
    a, z = np.argmax(yuk), len(yuk) - np.argmax(yuk[::-1])
    a = min(a + int(vurus * 4), a + int(2.5 * sr)) if a > sr else a
    # En iyi dönüş: baş ve sonun ses şekli birbirine en çok benzeyen, 4 vuruşun katı olan uzunluk
    k = 200; w = e[::k]; en = (-9, 0)
    for olcu in range(6, 40):
        if olcu * 4 * vurus < 19 * sr: continue   # kısa döngü çabuk bıktırır
        u = olcu * 4 * vurus
        if a + u + 2 * sr > z: break
        for kay in range(-int(.12 * sr), int(.12 * sr), k):
            i, j, L = a // k, int(a + u + kay) // k, int(2 * sr) // k; p = np.corrcoef(w[i:i + L], w[j:j + L])[0, 1] + olcu * .012
            if p > en[0]: en = (p, int(a + u + kay))
    b = en[1]; f = int(.25 * sr); t = np.linspace(0, np.pi / 2, f)[:, None]
    y = x[a:b].copy(); y[-f:] = y[-f:] * np.cos(t) + x[a - f:a] * np.sin(t) if a >= f else y[-f:]
    if a < f: y = x[a:b + f].copy(); y[:f] = y[:f] * np.sin(t) + y[-f:] * np.cos(t); y = y[:-f]
    sf.write(f'/tmp/{ad}_d.wav', y, sr)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'/tmp/{ad}_d.wav', '-af', 'loudnorm=I=-18:TP=-2', '-ar', '44100', '-b:a', '96k', f'{cik}/{ad}.mp3'], check=True)
    os.remove(f'/tmp/{ad}_d.wav'); print(ad, f'{len(x)/sr:.0f} sn ham, dolu {a/sr:.1f}-{z/sr:.1f}, döngü {(b-a)/sr:.1f} sn, benzerlik {en[0]:.2f}')
