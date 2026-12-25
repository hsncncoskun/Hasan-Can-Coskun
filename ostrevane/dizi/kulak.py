"""ses.py'nin kulağı: ayrı süreçte çalışır, satır satır dosya yolu alır, kelime zamanlarını JSON döner."""
import json, sys
from faster_whisper import WhisperModel
m = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=int(sys.argv[1]))
for y in sys.stdin: print(json.dumps([(k.word.strip(), round(k.start, 2), round(k.end, 2)) for q in m.transcribe(y.strip(), language='tr', beam_size=5, condition_on_previous_text=False, word_timestamps=True)[0] for k in q.words]), flush=True)
