# PROTOTYPE - NOT FOR PRODUCTION
# Arka planı keser (BiRefNet, MIT). python kes.py <klasör> ad ...  -> ad_a.png
import sys, os, numpy as np, onnxruntime as ort
from PIL import Image
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); K = sys.argv[1]; o = ort.SessionOptions(); o.enable_cpu_mem_arena = False; o.enable_mem_pattern = False; o.intra_op_num_threads = int(os.environ.get('IS', 4)); s = ort.InferenceSession(W + '/kes.onnx', o, providers=['CPUExecutionProvider'])
for a in sys.argv[2:]:
    if os.path.exists(f'{K}/{a}_a.png'): continue
    im = Image.open(f'{K}/{a}.png').convert('RGB'); x = np.asarray(im.resize((1024, 1024), Image.LANCZOS)).astype(np.float32) / 255; x = ((x - [.485, .456, .406]) / [.229, .224, .225]).transpose(2, 0, 1)[None].astype(np.float32); m = 1 / (1 + np.exp(-s.run(None, {s.get_inputs()[0].name: x})[0][0, 0])); im.putalpha(Image.fromarray((m * 255).astype(np.uint8)).resize(im.size, Image.LANCZOS)); im.save(f'{K}/{a}_a.png'); print(a, 'kesildi', flush=True)
