"""Resimdeki kişileri ve suyu gerçekten hareket ettirir: FastWan2.2-TI2V-5B (Apache-2.0), 3 adım.
python canlandir.py <model> <işler.json> <metin klasörü> <çıktı klasörü> [en boy kare]
işler.json: [{"ad", "resim", "tohum"}]; metin klasöründe ad.pt (metin.py). Üç aşama ayrı ayrı yapılır, her aşama kaldığı yerden sürer."""
import gc, json, os, subprocess, sys, time, numpy as np, torch
from diffusers import AutoencoderKLWan, WanTransformer3DModel
from PIL import Image
K, J, C, O = sys.argv[1:5]; EN, BOY, KR = (int(a) for a in sys.argv[5:8]) if len(sys.argv) > 5 else (480, 832, 81); os.makedirs(O, exist_ok=True); RENK = float(os.environ.get('RENK', .75)); torch.set_num_threads(int(os.environ.get('IS', 4)))
J = [j for j in json.load(open(J)) if not os.path.exists(f"{O}/{j['ad']}.mp4")]; yol = lambda j, e: f"{O}/.{j['ad']}.{e}"; T0 = time.time(); de = lambda *a: print(f'{time.time() - T0:6.0f} sn', *a, flush=True)
def vae():
    v = AutoencoderKLWan.from_pretrained(K + '/vae', torch_dtype=torch.bfloat16).eval(); s = lambda a: torch.tensor(a).view(1, -1, 1, 1, 1); return v, s(v.config.latents_mean), s(v.config.latents_std)
with torch.inference_mode():
    E = [j for j in J if not os.path.exists(yol(j, 'z0')) and not os.path.exists(yol(j, 'z'))]
    if E:
        v, o, s = vae()
        for j in E:
            im = Image.open(j['resim']).convert('RGB'); k = max(EN / im.width, BOY / im.height); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS); a, b = (im.width - EN) // 2, (im.height - BOY) // 2; im = im.crop((a, b, a + EN, b + BOY))
            x = torch.from_numpy(np.asarray(im).copy()).permute(2, 0, 1)[None, :, None].to(torch.bfloat16) / 127.5 - 1; torch.save(((v.encode(x).latent_dist.mode().float() - o) / s).clone(), yol(j, 'z0'))
        del v; gc.collect(); de(len(E), 'resim kodlandı')
    E = [j for j in J if not os.path.exists(yol(j, 'z'))]
    if E:
        m = WanTransformer3DModel.from_pretrained(K + '/transformer', torch_dtype=torch.bfloat16).eval()
        for j in E:
            z0 = torch.load(yol(j, 'z0')); e = torch.load(f"{C}/{j['ad']}.pt").to(torch.bfloat16); g = torch.Generator().manual_seed(j.get('tohum', 1)); n = (KR - 1) // 4 + 1; b = (1, z0.shape[1], n, *z0.shape[3:]); x = torch.randn(b, generator=g); q = torch.ones(1, 1, n, *b[3:]); q[:, :, 0] = 0; z = z0.expand(b)
            A = [1000, 757, 522]
            for i, t in enumerate(A):
                ts = (q[0, 0, :, ::2, ::2] * t).flatten()[None]; y = m(hidden_states=((1 - q) * z + q * x).to(torch.bfloat16), timestep=ts, encoder_hidden_states=e, return_dict=False)[0].float(); x = x - t / 1000 * y
                if i + 1 < len(A): u = A[i + 1] / 1000; x = (1 - u) * x + u * torch.randn(b, generator=g)
                de(j['ad'], 'adım', i + 1)
            torch.save(((1 - q) * z + q * x).clone(), yol(j, 'z'))
        del m; gc.collect()
    v, o, s = vae()
    for j in J:
        z, z0 = torch.load(yol(j, 'z')), torch.load(yol(j, 'z0')); a = (z - z.mean((3, 4), True)) / z.std((3, 4), keepdim=True) * z0.std((3, 4), keepdim=True) + z0.mean((3, 4), True)
        z = z * (1 - RENK) + a * RENK; z[:, :, :1] = z0   # model renkleri fazla parlatıyor: ilk resme yaklaştır
        x = v.decode((z * s + o).to(torch.bfloat16), return_dict=False)[0][0].float().clamp(-1, 1); x = ((x + 1) * 127.5).round().byte().permute(1, 2, 3, 0).contiguous().numpy()
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{EN}x{BOY}', '-r', '24', '-i', '-', '-c:v', 'libx264', '-crf', '10', '-pix_fmt', 'yuv420p', f"{O}/.{j['ad']}.mp4"], input=x.tobytes(), check=True); os.replace(f"{O}/.{j['ad']}.mp4", f"{O}/{j['ad']}.mp4"); de(j['ad'], 'bitti', x.shape)
print('CANLANDIRMA BITTI')
