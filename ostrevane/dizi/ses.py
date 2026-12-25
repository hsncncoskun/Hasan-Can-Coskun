"""Anlatıcı: VoxCPM2 (Apache-2.0) anlatici.flac içindeki kendi ürettiğimiz sesle konuşur, Whisper dinleyip kelime zamanlarını çıkarır. VOX=<model klasörü> SES=<klasör> python ses.py [bölüm no ...]   TEKRAR=2_04,4_08 → yalnız bu cümleleri yeniden dener, daha iyisini bulursa değiştirir"""
import json, os, re, subprocess, sys, difflib, time
import numpy as np, torch, soundfile as sf
from senaryo import BOLUMLER, oku
from voxcpm import VoxCPM
REF = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'anlatici.flac'); REFM = 'Bizim dünyamızda deniz, her altmış iki yılda bir çekilir gider. Altından yollar çıkar. Şehirler çıkar. Ölülerimiz çıkar.'
D = os.environ['SES']; os.makedirs(D, exist_ok=True); torch.set_num_threads(int(os.environ.get('IS', 4))); SR = 48000; HIZ = .074
tts = VoxCPM(os.environ['VOX'], zipenhancer_model_path=None, enable_denoiser=False, optimize=False, device='cpu'); kulak = subprocess.Popen([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'kulak.py'), os.environ.get('IS', '4')], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)
def sayi(n):
    b, o = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'], ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan']
    return (('' if n // 1000 == 1 else sayi(n // 1000)) + 'bin' if n > 999 else '') + (('' if n // 100 % 10 == 1 else b[n // 100 % 10]) + 'yüz' if n // 100 % 10 else '') + o[n // 10 % 10] + b[n % 10]
sade = lambda s: re.sub(r'[^a-zçğıöşü]', '', re.sub(r'\d+', lambda m: sayi(int(m[0])), re.sub(r'(?<=\d)\.(?=\d{3})', '', s)).replace('İ', 'i').replace('I', 'ı').lower())
def dinle(y): kulak.stdin.write(y + '\n'); kulak.stdin.flush(); return json.loads(kulak.stdout.readline())
for no in [int(a) for a in sys.argv[1:]] or range(1, 9):
    for i, (ad, soz) in enumerate(BOLUMLER[no - 1][1]):
        h = f'{D}/{no}_{i:02d}_{ad}'
        T = [x for x in os.environ.get('TEKRAR', '').split(',') if x]; eski = json.load(open(h + '.json')) if os.path.exists(h + '.json') else None
        if (T and f'{no}_{i:02d}' not in T) or (not T and eski and eski['soz'] == soz): continue
        m = oku(soz); en = (-1,); t = time.time()
        for k in range(20, 25) if T else range(3):
            torch.manual_seed(5 + k * 13); w = tts.generate(text=m, prompt_wav_path=REF, prompt_text=REFM, reference_wav_path=REF, cfg_value=2.0, inference_timesteps=10, retry_badcase=False, max_len=15 + int(.85 * len(m))); sf.write(h + '.d.wav', w, SR); g = dinle(h + '.d.wav'); p = difflib.SequenceMatcher(None, sade(m), sade(''.join(a[0] for a in g))).ratio()
            if p > en[0]: en = (p, w, g)
            if p > (.965 if T else .92): break
        p, w, g = en
        if T and eski and p <= eski['puan']: print('eskisi kaldı', no, ad, round(p, 3), eski['puan'], flush=True); os.remove(h + '.d.wav'); continue
        e = np.array([np.sqrt((w[j:j + 960] ** 2).mean()) for j in range(0, len(w) - 960, 960)]); ses = e > e.max() * .05; b = max(0, int(np.argmax(ses)) - 2); s = len(e)   # başı ve son kelimeden sonrasını kırp
        for j in range(max(0, int((g[-1][2] - .12) / .02)) if g else 0, len(e) - 8):
            if not ses[j:j + 8].any(): s = j + 6; break
        sf.write(h + '.h.wav', w[b * 960:s * 960], SR); tempo = float(np.clip((s - b) * .02 / (len(soz) * HIZ), .94, 1.14))   # her cümle aynı sakinlikte aksın
        # Sesi olduğu gibi bırak, yalnız düzeyi ve hızı eşitle
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', h + '.h.wav', '-af', f'rubberband=tempo={tempo:.4f}:formant=preserved:pitchq=quality,highpass=f=60,acompressor=threshold=-20dB:ratio=2:attack=10:release=160,loudnorm=I=-17:TP=-2,aresample=48000,afade=t=in:d=0.015', '-ac', '1', h + '.wav'], check=True)
        os.remove(h + '.d.wav'); os.remove(h + '.h.wav'); hiz = tempo; json.dump({'soz': soz, 'puan': round(p, 3), 'tempo': tempo, 'sure': round(sf.info(h + '.wav').duration, 3), 'kelime': [(a, round((x - b * .02) / hiz, 2), round((y - b * .02) / hiz, 2)) for a, x, y in g]}, open(h + '.json', 'w'), ensure_ascii=False)
        print(f'{no}.{i:02d} {ad:12} {p:.2f} {k + 1}. deneme {time.time() - t:.0f} sn | {" ".join(a[0] for a in g)}', flush=True)
kulak.stdin.close(); print('SESLER BITTI')
