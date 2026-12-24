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
tts = ChatterboxMultilingualTTS.from_pretrained(torch.device('cpu'))
kulak = WhisperModel('small', device='cpu', compute_type='int8')
RAKAM = {'1': 'bir', '2': 'iki', '3': 'üç', '4': 'dört', '5': 'beş'}   # Whisper sayıları rakamla yazabilir
sade = lambda s: re.sub(r'[^a-zçğıöşü ]', '', re.sub('[1-5]', lambda m: RAKAM[m[0]], s).replace('İ', 'i').replace('I', 'ı').lower()).strip()
for ad, metin in [(a, SOZ[a]) for a in sys.argv[1:] or SOZ]:
    if 'YENI' not in os.environ and os.path.exists(f'ses/soz/{ad}.mp3'): continue
    en = (-1,)
    for k in range(5):
        torch.manual_seed(11 + k * 7); t = time.time()
        w = tts.generate(metin, language_id='tr', exaggeration=.65, cfg_weight=.5, temperature=.7 if k < 3 else .55).squeeze().numpy()
        y = f'{HAM}/{ad}.wav'; sf.write(y, w, tts.sr)
        duy = ' '.join(s.text for s in kulak.transcribe(y, language='tr', beam_size=5, condition_on_previous_text=False)[0])
        puan = difflib.SequenceMatcher(None, sade(metin), sade(duy)).ratio(); sure = len(w) / tts.sr
        if sure > 1.4 + len(metin) * .115: puan -= .15   # sonunda fazladan ses var
        if puan > en[0]: en = (puan, w, duy, sure)
        if puan > .93: break
    sf.write(f'{HAM}/{ad}.wav', en[1], tts.sr)
    # Sessizliği kırp, biraz incelt (Damla küçük), düzeyi eşitle
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{HAM}/{ad}.wav', '-af',
        f'silenceremove=start_periods=1:start_threshold=-42dB,areverse,silenceremove=start_periods=1:start_threshold=-42dB,areverse,asetrate={int(tts.sr * 1.16)},aresample=44100,atempo={1 / 1.10:.4f},highpass=f=90,loudnorm=I=-16:TP=-1.5,afade=t=in:d=0.01,apad=pad_dur=0.12',
        '-ac', '1', '-ar', '44100', '-b:a', '64k', f'ses/soz/{ad}.mp3'], check=True)
    print(f'{ad:10} {en[0]:.2f} {en[3]:.1f}sn {k + 1}. deneme | {en[2].strip()}', flush=True)
print('SESLER BITTI')
