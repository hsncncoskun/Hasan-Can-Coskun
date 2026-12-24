"""ACE-Step 1.5 turbo ile ekran kartı olmadan müzik üretir. kur.sh'nin verdiği Python ile çalıştır."""
import argparse, gc, os, shutil, sys, tempfile, time

p = argparse.ArgumentParser()
p.add_argument("--tarif", required=True, help="İngilizce müzik tarifi")
p.add_argument("--sozler", default="", help="Şarkı sözleri; boşsa enstrümantal")
p.add_argument("--dil", default="unknown", help="Söz dili, ör. tr")
p.add_argument("--sure", type=float, default=30, help="Saniye (10-600)")
p.add_argument("--bpm", type=int)
p.add_argument("--ton", default="", help="ör. 'A minor'")
p.add_argument("--adim", type=int, default=8)
p.add_argument("--tohum", type=int, default=1)
p.add_argument("--cikti", required=True, help="ör. muzik.mp3")
a = p.parse_args()
cikti = os.path.abspath(a.cikti)
uzanti = os.path.splitext(cikti)[1].lstrip(".").lower()
if uzanti not in ("mp3", "wav", "flac", "opus", "aac"):
    p.error("--cikti uzantısı mp3, wav, flac, opus veya aac olmalı")

D = os.environ.get("ACE_STEP_DIR", os.path.expanduser("~/.cache/ace-step"))
os.environ.update(HF_HUB_OFFLINE="1", TRANSFORMERS_OFFLINE="1", TOKENIZERS_PARALLELISM="false",
                  ACESTEP_CHECKPOINTS_DIR=D + "/checkpoints")
sys.path.insert(0, D + "/src")
from acestep.handler import AceStepHandler
from acestep.llm_inference import LLMHandler
from acestep.inference import GenerationConfig, GenerationParams, generate_music

t = time.time()
dit = AceStepHandler()
mesaj, tamam = dit.initialize_service(project_root=D, config_path="acestep-v15-turbo", device="cpu", use_mlx_dit=False)
if not tamam:
    sys.exit(mesaj)

# Sese çevirme çok bellek ister. Bu aşamada büyük modellere gerek kalmaz, 16 GB'a sığması için bırak.
coz = dit.tiled_decode
def hafif_coz(*x, **k):
    dit.model.to("meta")
    dit.text_encoder.to("meta")
    gc.collect()
    print("Ses çözülüyor", flush=True)
    return coz(*x, **k)
dit.tiled_decode = hafif_coz

print(f"Model yüklendi: {time.time() - t:.0f} sn", flush=True)
t = time.time()
with tempfile.TemporaryDirectory() as g:
    r = generate_music(dit, LLMHandler(), GenerationParams(
        caption=a.tarif, lyrics=a.sozler or "[Instrumental]", instrumental=not a.sozler, vocal_language=a.dil,
        duration=a.sure, bpm=a.bpm, keyscale=a.ton, inference_steps=a.adim, seed=a.tohum, thinking=False,
        use_cot_metas=False, use_cot_caption=False, use_cot_language=False),
        GenerationConfig(batch_size=1, use_random_seed=False, seeds=[a.tohum], audio_format=uzanti), save_dir=g)
    if not r.success or not r.audios:
        sys.exit(f"Üretilemedi: {r.error or r.status_message}")
    os.makedirs(os.path.dirname(cikti), exist_ok=True)
    shutil.copy(r.audios[0]["path"], cikti)
print(f"{cikti} hazır: {time.time() - t:.0f} sn")
