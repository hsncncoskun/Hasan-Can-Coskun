"""Her resmi 1440x2560'a büyütür (realesr-general-x4v3, BSD-3) ve derinlik haritasını çıkarır (Depth Anything V2 Small, Apache-2.0).
python buyut.py <model klasörü> <resim klasörü> <çıktı klasörü>   → ad.jpg + ad_d.png"""
import glob, os, sys, numpy as np, torch, torch.nn as nn, torch.nn.functional as F
from PIL import Image, ImageFilter
from safetensors.torch import load_file
from transformers import AutoImageProcessor, AutoModelForDepthEstimation
D, G, O = sys.argv[1:4]; os.makedirs(O, exist_ok=True); torch.set_num_threads(int(os.environ.get('IS', 4)))
a = load_file(D + '/sr.safetensors'); a = {k.split('body.')[-1]: v for k, v in a.items()}; n = max(int(k.split('.')[0]) for k in a)
L = []
for i in range(n + 1):
    w = a[f'{i}.weight']
    L.append(nn.PReLU(w.numel()) if w.dim() == 1 else nn.Conv2d(w.shape[1], w.shape[0], 3, 1, 1))
sr = nn.Sequential(*L); sr.load_state_dict(a); sr.eval()
pr = AutoImageProcessor.from_pretrained(D); dm = AutoModelForDepthEstimation.from_pretrained(D).eval()
with torch.inference_mode():
    for f in sorted(glob.glob(G + '/*.png')):
        ad = os.path.basename(f)[:-4]
        if ad.endswith('.y') or os.path.exists(f'{O}/{ad}_d.png'): continue
        im = Image.open(f).convert('RGB'); x = torch.from_numpy(np.asarray(im).copy()).permute(2, 0, 1)[None].float() / 255
        y = (F.pixel_shuffle(sr(x), 4) + F.interpolate(x, scale_factor=4, mode='nearest')).clamp(0, 1); b = Image.fromarray((y[0].permute(1, 2, 0) * 255).round().byte().numpy()).resize((1440, 2560), Image.LANCZOS)
        # Fırçalanmış görünmesin: aslının dokusundan biraz geri kat
        b = Image.blend(b, im.resize((1440, 2560), Image.BICUBIC), .22); b.save(f'{O}/{ad}.jpg', quality=93)
        d = dm(**pr(images=im, return_tensors='pt')).predicted_depth[0]; d = (d - d.min()) / (d.max() - d.min() + 1e-6); d = Image.fromarray((d.numpy() * 255).astype('uint8')).resize((576, 1024), Image.BICUBIC)
        d.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(5)).save(f'{O}/{ad}_d.png'); print(ad, flush=True)
