#!/usr/bin/env bash
# ACE-Step 1.5 turbo'yu ~/.cache/ace-step içine kurar (yaklaşık 14 GB), son satırda Python yolunu yazar.
set -euo pipefail
D="${ACE_STEP_DIR:-$HOME/.cache/ace-step}"
KOD=2e59c9d
REPO=https://huggingface.co/ACE-Step/Ace-Step1.5
mkdir -p "$D/checkpoints"; cd "$D"
if [ ! -f .hazir ]; then
  command -v uv >/dev/null || { echo "uv bulunamadı" >&2; exit 1; }
  bos=$(df -Pk "$D" | awk 'NR==2{print int($4/1048576)}')
  [ "$bos" -ge 18 ] || { echo "Yer yetmiyor: $bos GB boş, 18 GB gerekli" >&2; exit 1; }
  paketler() {
    [ -x venv/bin/python ] || uv venv -q --python 3.12 venv
    uv pip install -q --python venv/bin/python torch==2.10.0 torchvision==0.25.0 torchaudio==2.10.0 \
      'transformers>=4.51,<4.58' 'diffusers>=0.37' accelerate soundfile loguru einops scipy numba diskcache toml \
      fastapi 'uvicorn[standard]' python-multipart 'vector-quantize-pytorch>=1.27.15' 'torchao>=0.16,<0.17' \
      'peft>=0.18' typer-slim matplotlib 'pytorch-wavelets>=1.3' 'pywavelets>=1.9' 'setuptools<72' \
      'torchcodec>=0.9.1' modelscope lycoris-lora 'lightning>=2'
  }
  kod() {
    [ -d src/.git ] || git clone -q --filter=blob:none https://github.com/ace-step/ACE-Step-1.5 src
    git -C src checkout -q "$KOD"
  }
  model() {
    printf '%s\n' config.json vae/config.json vae/diffusion_pytorch_model.safetensors \
      acestep-v15-turbo/{config.json,configuration_acestep_v15.py,model.safetensors,modeling_acestep_v15_turbo.py,silence_latent.pt} \
      Qwen3-Embedding-0.6B/{added_tokens.json,chat_template.jinja,config.json,merges.txt,model.safetensors,special_tokens_map.json,tokenizer.json,tokenizer_config.json,vocab.json} |
      xargs -P 6 -I{} sh -c '[ -s "checkpoints/$1" ] || { curl -sSfL --retry 3 --create-dirs -o "checkpoints/$1.yarim" "$2/resolve/main/$1" && mv "checkpoints/$1.yarim" "checkpoints/$1"; }' _ {} "$REPO"
  }
  paketler >&2 & p1=$!; kod >&2 & p2=$!; model >&2 & p3=$!
  wait $p1; wait $p2; wait $p3
  touch .hazir
fi
echo "$D/venv/bin/python"
