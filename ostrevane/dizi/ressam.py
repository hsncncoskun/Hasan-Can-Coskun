"""Resimleri çizer: FLUX.2-klein-4B (Apache-2.0). python ressam.py <model> <işler.json> <çıktı klasörü> [en boy]
işler.json: [{"ad": .., "istem": .., "tohum": 1, "ref": ["yol.png"]}]. Var olan resmi atlar. Bellek için önce bütün istemler kodlanır, sonra metin modeli bırakılır."""
import gc, hashlib, json, os, sys, time, torch
from diffusers import Flux2KleinPipeline
from PIL import Image
K, J, O = sys.argv[1:4]; EN, BOY = (int(a) for a in sys.argv[4:6]) if len(sys.argv) > 5 else (576, 1024); os.makedirs(O, exist_ok=True); torch.set_num_threads(int(os.environ.get('IS', 4)))
isler = [j for j in json.load(open(J)) if not os.path.exists(f"{O}/{j['ad']}.png")]; kod = lambda j: f"{O}/.{hashlib.sha1(j['istem'].encode()).hexdigest()[:16]}.pt"
eksik = [j for j in isler if not os.path.exists(kod(j))]
with torch.inference_mode():
    if eksik:
        t = time.time(); p = Flux2KleinPipeline.from_pretrained(K, transformer=None, vae=None, torch_dtype=torch.bfloat16)
        for j in eksik: torch.save(p.encode_prompt(j['istem'], device='cpu', max_sequence_length=256)[0].clone(), kod(j))
        del p; gc.collect(); print(f'{len(eksik)} istem {time.time() - t:.0f} sn', flush=True)
    p = Flux2KleinPipeline.from_pretrained(K, text_encoder=None, tokenizer=None, torch_dtype=torch.bfloat16); p.set_progress_bar_config(disable=False)
    for j in isler:
        t = time.time(); r = [Image.open(x).convert('RGB') for x in j.get('ref', [])]
        im = p(image=r or None, prompt_embeds=torch.load(kod(j)), width=EN, height=BOY, num_inference_steps=j.get('adim', 4), guidance_scale=1.0, generator=torch.Generator().manual_seed(j.get('tohum', 1))).images[0]
        im.save(f"{O}/{j['ad']}.y.png"); os.replace(f"{O}/{j['ad']}.y.png", f"{O}/{j['ad']}.png"); print(f"{j['ad']} {time.time() - t:.0f} sn", flush=True)
print('RESIMLER BITTI')
