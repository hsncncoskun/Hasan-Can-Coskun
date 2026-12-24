---
name: blender
description: Blender ile ekransız (arayüz açmadan) 3D model yapma, düzenleme, dönüştürme ve render alma. Kullanıcı Blender, 3D model, GLB/glTF, .blend, mesh, malzeme, 3D animasyon veya render istediğinde kullan.
---

# Blender (ekransız)

Blender'ın resmî Python paketi `bpy` kullanılır. Arayüz, MCP sunucusu ve ekran kartı gerekmez.

## Kurulum

Bulut makinesi her oturumda sıfırlanabilir, bu yüzden işe başlamadan önce çalıştır (kuruluysa hemen biter):

```bash
PY=$(bash .claude/skills/blender/scripts/kur.sh)
"$PY" betik.py
```

`kur.sh` son satırda Python yolunu yazar. Sürüm `bpy==5.3.1`, Python 3.13 ister ve yaklaşık 1,1 GB yer kaplar.

## Kurallar

- Betiğe `bpy.ops.wm.read_factory_settings(use_empty=True)` ile başla.
- Render: `CYCLES` ve `cycles.device='CPU'` kullan. Ekran kartı olmadığı için EEVEE'ye güvenme. Önizlemede 640x480 ve 32 örnek yeterlidir.
- Web oyunları için `bpy.ops.export_scene.gltf(filepath='x.glb')`. Üçgen sayısını ve dosya boyutunu düşük tut, sonucu kullanıcıya söyle.
- Her modelden sonra render alıp görüntüye bak. Bakmadan "tamam" deme.
- Kaynak `.blend` dosyasını da sakla, sonradan düzenlenebilsin.
- Dışarıdan alınan model ve dokularda `CLAUDE.md` içindeki lisans kurallarına uy.
- Kaynağı bilinmeyen `.blend` dosyasını `use_scripts=False` ile aç; içinde kod olabilir.

## Kullanıcının bilgisayarındaki Blender

Açık bir Blender penceresini yönetmek için Blender Lab'in resmî bağlayıcısı vardır (Blender 5.1 ve üstü): https://claude.com/connectors/blender
