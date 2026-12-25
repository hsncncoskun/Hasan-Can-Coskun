"""Hareket tariflerini video modelinin anlayacağı biçime çevirir. python metin.py <model> <işler.json> <çıktı klasörü>"""
import json, sys, torch, os
from transformers import AutoTokenizer, UMT5EncoderModel
torch.set_num_threads(4); J = json.load(open(sys.argv[2])); tk = AutoTokenizer.from_pretrained(sys.argv[1] + '/tokenizer'); m = UMT5EncoderModel.from_pretrained(sys.argv[1] + '/text_encoder', dtype=torch.bfloat16).eval()
with torch.inference_mode():
    for j in J:
        a = tk([j['istem']], padding='max_length', max_length=512, truncation=True, return_tensors='pt'); n = int(a.attention_mask.sum()); e = m(a.input_ids, a.attention_mask).last_hidden_state[:, :n]; torch.save(torch.cat([e, e.new_zeros(1, 512 - n, e.shape[2])], 1).clone(), f"{sys.argv[3]}/{j['ad']}.pt"); print(j['ad'], n, flush=True)
