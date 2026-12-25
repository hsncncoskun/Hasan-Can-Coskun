"""Kareleri, anlatıcıyı, müziği ve efektleri tek MP4'te birleştirir. python birlestir.py b1.json <kare klasörü> muzik.mp3 efekt.wav cikti.mp4"""
import json, sys, subprocess, re, glob, os, wave
import numpy as np
B = json.load(open(sys.argv[1])); K, muz, ef, cik = sys.argv[2:6]; SR = 48000; T = B['toplam']; g = lambda *a: subprocess.run(['ffmpeg', '-v', 'error', '-y', *a], check=True)
y = np.zeros(int(T * SR) + SR)
for c in B['cekim']:
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', c['ses'], '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, 'f4').copy(); b = 480; x[-b * 3:] *= np.linspace(1, 0, b * 3); i = int(c['sesbas'] * SR); y[i:i + len(x)] += x[:len(y) - i]
an = cik + '.anlat.wav'; w = wave.open(an, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y[:int(T * SR)], -1, 1) * 32767).astype('<i2').tobytes()); w.close()
son = [c for c in B['cekim']][-1]['sesson']
L = f"[0:a]aresample={SR},asplit[a1][a2];[1:a]aresample={SR},aformat=channel_layouts=stereo,atrim=0:{T},afade=t=in:d=0.6,afade=t=out:st={T - 1.9}:d=1.9,loudnorm=I=-20:TP=-3,aresample={SR},equalizer=f=2200:t=q:w=1:g=-2.5[m];[m][a2]sidechaincompress=threshold=0.02:ratio=3.2:attack=90:release=650:makeup=1[md];[a1]aformat=channel_layouts=stereo,volume=1.0[an];[2:a]aresample={SR}[ef];[an][md][ef]amix=inputs=3:normalize=0:duration=first,apad=whole_dur={T}[k]"
kr = cik + '.karisim.wav'; g('-i', an, '-stream_loop', '-1', '-i', muz, '-i', ef, '-filter_complex', L, '-map', '[k]', '-t', str(T), kr)
o = json.loads(re.search(r'\{[^{}]*\}\s*$', subprocess.run(['ffmpeg', '-hide_banner', '-i', kr, '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr)[0])
f = sorted(x for x in glob.glob(K + '/*.mp4') if not x.endswith('.y.mp4')); assert len(f) == len(B['cekim']), (len(f), len(B['cekim'])); l = cik + '.txt'; open(l, 'w').write(''.join(f"file '{os.path.abspath(x)}'\n" for x in f))
g('-f', 'concat', '-safe', '0', '-i', l, '-i', kr, '-af', f"loudnorm=I=-15:TP=-1.5:LRA=11:measured_I={o['input_i']}:measured_TP={o['input_tp']}:measured_LRA={o['input_lra']}:measured_thresh={o['input_thresh']}:offset={o['target_offset']}:linear=true,aresample={SR}", '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', '-metadata', f"title=Ostrevane {B['no']}: {B['ad']}", cik)
for x in (an, kr, l): os.remove(x)
print(cik, subprocess.run(['ffprobe', '-v', 'error', '-count_packets', '-show_entries', 'stream=codec_name,width,height,nb_read_packets,duration,color_space:format=size', '-of', 'csv=p=0', cik], capture_output=True, text=True).stdout)
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', cik, '-af', 'ebur128=peak=true', '-vn', '-f', 'null', '-'], capture_output=True, text=True).stderr; print(re.findall(r'(I:\s+\S+ LUFS|LRA:\s+\S+ LU|Peak:\s+\S+ dBFS)', r)[-3:], 'beklenen kare', round(T * B['fps']))
