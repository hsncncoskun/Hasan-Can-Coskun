---
name: muzik-uret
description: Bu makinede ACE-Step 1.5 ile ücretsiz, API anahtarı olmadan müzik üretir. Kullanıcı oyun müziği, şarkı, fon müziği, jingle veya enstrümantal parça istediğinde önce bunu kullan; "acestep" skill'i aynı işi internet servisi ve API anahtarıyla yapar.
---

# Yerel müzik üretimi (ACE-Step 1.5 turbo)

Bulut makinesi her oturumda sıfırlanabilir. Önce kur (kuruluysa hemen biter, yaklaşık 14 GB indirir):

```bash
PY=$(bash .claude/skills/muzik-uret/scripts/kur.sh)
"$PY" .claude/skills/muzik-uret/scripts/uret.py \
  --tarif "energetic chiptune battle music, 8-bit synths, driving drums" \
  --sure 20 --bpm 140 --cikti muzik.mp3
```

Ölçülen süreler (4 çekirdek, 16 GB): sıfırdan kurulum 1 dakikadan az, model yükleme 30 sn, 20 sn'lik müzik 54 sn, 60 sn'lik müzik 3,5 dakika. Parçaların sonunda 3-5 sn sessizlik kalabiliyor, kes.

Kurulum ve üretimi `run_in_background` ile başlat. Aynı anda yalnızca bir üretim çalıştır: yaklaşık 14 GB bellek kullanıyor, ikincisi bellek yetmezliğinden kapanır.

## Seçenekler

- `--tarif`: İngilizce yaz; tür, çalgılar, duygu, kullanım yeri.
- `--sozler "[Verse] ... [Chorus] ..." --dil tr`: şarkı sözü. Boşsa enstrümantal olur. Söz yazarken `acestep-songwriting` skill'ine bak.
- `--ton "A minor"`, `--tohum 2` (başka bir sonuç için değiştir), `--cikti` uzantısı mp3, wav veya flac.

## Oyunda kullanma

- Çıktı kendiliğinden döngüye uygun olmaz. Döngü için başı ve sonu `ffmpeg` ile geçişli birleştir, dinlenince kopukluk olup olmadığını kullanıcıya sor.
- Sesi dinleyemezsin. Süreyi, ses düzeyini ve sessizlik olup olmadığını `ffmpeg` ile ölç, beğeniyi kullanıcıya bırak.
- Model MIT lisanslı ve geliştiricisi ticari kullanıma izin veriyor. Tanınmış bir şarkının veya sanatçının taklidini isteme.
- Dosyayı depoya ekle ve oyunun `sw.js` listesini güncelle.

## İndirme engellenirse

`huggingface.co` ve `us.aws.cdn.hf.co` ortamın izinli sitelerinde olmalı. Sunucu adı başka bir bölgede farklı olabilir; hatada yazan adrese bak.
