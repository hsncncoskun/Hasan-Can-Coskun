"""Anlatıcı: Chatterbox Multilingual (MIT) konuşur, Whisper dinleyip kelime zamanlarını çıkarır. SES=<klasör> python ses.py [bölüm no ...]   TEKRAR=2_04,4_08 → yalnız bu cümleleri yeniden dener, daha iyisini bulursa değiştirir"""
import json, os, re, subprocess, sys, difflib, time
import numpy as np, torch, soundfile as sf
from senaryo import BOLUMLER, oku
from faster_whisper import WhisperModel
_y = torch.load; torch.load = lambda *a, **k: _y(*a, **{**k, 'map_location': 'cpu'})
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
D = os.environ['SES']; os.makedirs(D, exist_ok=True); torch.set_num_threads(int(os.environ.get('IS', 4))); SR = 24000; HIZ = .061
tts = ChatterboxMultilingualTTS.from_pretrained(torch.device('cpu')); kulak = WhisperModel('small', device='cpu', compute_type='int8'); cikar = tts.t3.inference
def sayi(n):
    b, o = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'], ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan']
    return (('' if n // 1000 == 1 else sayi(n // 1000)) + 'bin' if n > 999 else '') + (('' if n // 100 % 10 == 1 else b[n // 100 % 10]) + 'yüz' if n // 100 % 10 else '') + o[n // 10 % 10] + b[n % 10]
sade = lambda s: re.sub(r'[^a-zçğıöşü]', '', re.sub(r'\d+', lambda m: sayi(int(m[0])), re.sub(r'(?<=\d)\.(?=\d{3})', '', s)).replace('İ', 'i').replace('I', 'ı').lower())
def dinle(y): return [(k.word.strip(), round(k.start, 2), round(k.end, 2)) for q in kulak.transcribe(y, language='tr', beam_size=5, condition_on_previous_text=False, word_timestamps=True)[0] for k in q.words]
for no in [int(a) for a in sys.argv[1:]] or range(1, 9):
    for i, (ad, soz) in enumerate(BOLUMLER[no - 1][1]):
        h = f'{D}/{no}_{i:02d}_{ad}'
        T = [x for x in os.environ.get('TEKRAR', '').split(',') if x]; eski = json.load(open(h + '.json')) if os.path.exists(h + '.json') else None
        if (T and f'{no}_{i:02d}' not in T) or (not T and eski and eski['soz'] == soz): continue
        m = oku(soz); en = (-1,); t = time.time()
        for k in range(20, 25) if T else range(3):
            torch.manual_seed(5 + k * 13); tts.t3.inference = lambda *a, **q: cikar(*a, **{**q, 'max_new_tokens': 60 + int(2.6 * len(m))})
            w = tts.generate(m, language_id='tr', exaggeration=.45, cfg_weight=.36 if T else .45, temperature=.68 if k < 2 else .6).squeeze().numpy(); sf.write(h + '.d.wav', w, SR); g = dinle(h + '.d.wav'); p = difflib.SequenceMatcher(None, sade(m), sade(''.join(a[0] for a in g))).ratio()
            if p > en[0]: en = (p, w, g)
            if p > (.965 if T else .92): break
        p, w, g = en
        if T and eski and p <= eski['puan']: print('eskisi kaldı', no, ad, round(p, 3), eski['puan'], flush=True); os.remove(h + '.d.wav'); continue
        e = np.array([np.sqrt((w[j:j + 480] ** 2).mean()) for j in range(0, len(w) - 480, 480)]); ses = e > e.max() * .05; b = max(0, int(np.argmax(ses)) - 2); s = len(e)   # başı ve son kelimeden sonrasını kırp
        for j in range(max(0, int((g[-1][2] - .12) / .02)) if g else 0, len(e) - 8):
            if not ses[j:j + 8].any(): s = j + 6; break
        sf.write(h + '.h.wav', w[b * 480:s * 480], SR); tempo = float(np.clip((s - b) * .02 / .93 / (len(soz) * HIZ), .84, 1.04))   # her cümle aynı sakinlikte aksın
        # Yaşlı bir anlatıcı: biraz kalın, ağır
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', h + '.h.wav', '-af', f'asetrate={int(SR * .93)},aresample=48000,atempo={tempo:.4f},highpass=f=70,equalizer=f=180:t=q:w=1:g=2,equalizer=f=3200:t=q:w=1.2:g=1.5,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=140,loudnorm=I=-17:TP=-2,aresample=48000,afade=t=in:d=0.015', '-ac', '1', h + '.wav'], check=True)
        os.remove(h + '.d.wav'); os.remove(h + '.h.wav'); hiz = .93 * tempo; json.dump({'soz': soz, 'puan': round(p, 3), 'tempo': tempo, 'sure': round(sf.info(h + '.wav').duration, 3), 'kelime': [(a, round((x - b * .02) / hiz, 2), round((y - b * .02) / hiz, 2)) for a, x, y in g]}, open(h + '.json', 'w'), ensure_ascii=False)
        print(f'{no}.{i:02d} {ad:12} {p:.2f} {k + 1}. deneme {time.time() - t:.0f} sn | {" ".join(a[0] for a in g)}', flush=True)
print('SESLER BITTI')
