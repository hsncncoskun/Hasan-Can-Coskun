"""Anlatıcı seslerini üretir: Chatterbox Multilingual (MIT) konuşur, Whisper kontrol eder, olmazsa yeniden dener.
Çalıştırma: python kaynak/sesler.py [cümle adları]   (chatterbox-tts ve faster-whisper gerekir)"""
import json, os, re, subprocess, sys, time, difflib
import numpy as np, torch, soundfile as sf
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SOZ = json.loads(re.sub(r'^.*?export default', '', open('sozler.js', encoding='utf8').read(), flags=re.S))
from huggingface_hub import snapshot_download
from pathlib import Path
from faster_whisper import WhisperModel
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
HAM = os.environ.get('HAM', '/tmp/damla-ham'); os.makedirs(HAM, exist_ok=True); os.makedirs('ses/soz', exist_ok=True)
torch.set_num_threads(int(os.environ.get('IS', 4)))
_yukle = torch.load; torch.load = lambda *a, **k: _yukle(*a, **{**k, 'map_location': 'cpu'})   # model dosyası GPU için kaydedilmiş
tts = None if 'KIRP' in os.environ else ChatterboxMultilingualTTS.from_pretrained(torch.device('cpu'))   # KIRP=1: ham kayıtları yalnızca yeniden kırp
kulak = WhisperModel('small', device='cpu', compute_type='int8')
RAKAM = {'1': 'bir', '2': 'iki', '3': 'üç', '4': 'dört', '5': 'beş'}   # Whisper sayıları rakamla yazabilir
sade = lambda s: re.sub(r'[^a-zçğıöşü ]', '', re.sub('[1-5]', lambda m: RAKAM[m[0]], s).replace('İ', 'i').replace('I', 'ı').lower()).strip()
SR = 24000
_cikar = tts.t3.inference if tts else None
def dinle(y):
    w = [k for q in kulak.transcribe(y, language='tr', beam_size=5, condition_on_previous_text=False, word_timestamps=True)[0] for k in q.words]
    return ''.join(k.word for k in w).strip(), (w[-1].end if w else 0)
def kirp(w, son):
    """Model sözden sonra boşluk ve ses artığı bırakabiliyor: son kelimeden sonraki ilk sessizlikte kes"""
    n = int(.02 * SR); e = np.array([np.sqrt((w[i:i + n] ** 2).mean()) for i in range(0, len(w) - n, n)]); sessiz = e < e.max() * .05; b = max(0, int((son - .12) / .02))
    for i in range(b, len(sessiz) - 8):
        if sessiz[i:i + 8].all(): return w[:(i + 5) * n]
    return w
def yaz(ad, w):
    sf.write(f'{HAM}/{ad}.k.wav', w, SR)
    # Biraz incelt (Damla küçük), biraz yavaşlat (dinleyen de küçük), düzeyi eşitle
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{HAM}/{ad}.k.wav', '-af',
        f'silenceremove=start_periods=1:start_threshold=-42dB,asetrate={int(SR * 1.16)},aresample=44100,atempo={.93 / 1.16:.4f},highpass=f=90,loudnorm=I=-16:TP=-1.5,afade=t=in:d=0.01,apad=pad_dur=0.12',
        '-ac', '1', '-ar', '44100', '-b:a', '64k', f'ses/soz/{ad}.mp3'], check=True)
for ad, metin in [(a, SOZ[a]) for a in sys.argv[1:] or SOZ]:
    if tts is None:
        w = sf.read(f'{HAM}/{ad}.wav')[0]; yaz(ad, kirp(w, dinle(f'{HAM}/{ad}.wav')[1])); continue
    if 'YENI' not in os.environ and os.path.exists(f'ses/soz/{ad}.mp3'): continue
    en = (-1,)
    for k in range(6):
        torch.manual_seed(int(os.environ.get('TOHUM', 11)) + k * 7)
        tts.t3.inference = lambda *a, **q: _cikar(*a, **{**q, 'max_new_tokens': 45 + 3 * len(metin)})   # bazen durmayı unutuyor (saniyede 25 parça)
        w = tts.generate(metin, language_id='tr', exaggeration=.65, cfg_weight=.5, temperature=.7 if k < 3 else .55).squeeze().numpy()
        y = f'{HAM}/{ad}.d.wav'; sf.write(y, w, SR); yaz(ad, kirp(w, dinle(y)[1])); duy, _ = dinle(f'ses/soz/{ad}.mp3')   # oyunda çalacak dosyayı dinle
        puan = difflib.SequenceMatcher(None, sade(metin), sade(duy)).ratio()
        if puan > en[0]: en = (puan, w, duy)
        if puan > .97: break
    sf.write(f'{HAM}/{ad}.wav', en[1], SR); yaz(ad, kirp(en[1], dinle(f'{HAM}/{ad}.wav')[1]))
    print(f'{ad:10} {en[0]:.2f} {k + 1}. deneme | {en[2]}', flush=True)
print('SESLER BITTI')
