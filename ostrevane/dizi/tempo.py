"""Eski kayıtları ortak konuşma hızına getirir (bir kez). SES=<klasör> python tempo.py"""
import glob, json, os, subprocess
for f in sorted(glob.glob(os.environ['SES'] + '/*.json')):
    j = json.load(open(f)); w = f[:-5] + '.wav'
    if 'tempo' in j: continue
    a = max(.82, min(1.02, j['sure'] / (len(j['soz']) * .061))); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-af', f'rubberband=tempo={a:.4f}:formant=preserved:pitchq=quality' if 'rubberband' in subprocess.run(['ffmpeg', '-hide_banner', '-filters'], capture_output=True, text=True).stdout else f'atempo={a:.4f}', w + '.y.wav'], check=True); os.replace(w + '.y.wav', w)
    j['tempo'] = a; j['sure'] = round(float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', w], capture_output=True, text=True).stdout), 3); j['kelime'] = [[k, round(s / a, 2), round(e / a, 2)] for k, s, e in j['kelime']]; json.dump(j, open(f, 'w'), ensure_ascii=False)
