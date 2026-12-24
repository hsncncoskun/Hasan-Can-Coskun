---
name: audio2face
description: NVIDIA Audio2Face-3D ile ses dosyasından 3D yüz ve dudak animasyonu üretme. Kullanıcı Audio2Face, A2F, dudak senkronu veya konuşan 3D karakter istediğinde kullan.
---

# Audio2Face-3D

**Bulut oturumunda çalışmaz.** SDK, NVIDIA ekran kartı, CUDA ve TensorRT ister. Önce `nvidia-smi` çalıştır. Kart yoksa kurmayı deneme, kullanıcıya bunu söyle ve kendi bilgisayarında kurmayı öner.

## Gereksinimler (SDK README, Eylül 2025)

- Windows 10/11 veya Ubuntu 20.04+
- CUDA 12.8 ve üstü, 13.0'dan küçük (12.9 öneriliyor); TensorRT 10.13 ve üstü, 11.0'dan küçük
- En az 8 GB RAM, 4 GB ve üstü ekran kartı belleği öneriliyor

## Hangi yol

- **Unreal Engine:** Audio2Face-3D Unreal eklentisi (v2.5, UE 5.5 ve 5.6). Proje sürümü farklıysa önce uyumluluğu kontrol et.
- **Kendi programı:** https://github.com/NVIDIA/Audio2Face-3D-SDK (C++ ve Python). Kurulumda depodaki README'yi izle.
- **Maya:** Maya ACE eklentisi.

Bağlantıların tamamı: https://github.com/NVIDIA/Audio2Face-3D

## Lisans

SDK ve Unreal eklentisi MIT. Hazır yüz modelleri NVIDIA Open Model License ile gelir. Audio2Emotion modelleri yalnızca Audio2Face ile kullanılabilir. Örnek veri kümesi yalnızca değerlendirme içindir, oyuna koyma.

## Web oyunları

Bu araç tarayıcıda çalışmaz. Animasyonu önceden üretip blendshape (morph target) olarak GLB içine koy, oyunda onu oynat.
