# Proje notları

## Oyun kaynakları

Kullanıcı oyun yapılmasını (veya `oyun/` içindeki oyunların geliştirilmesini) istediğinde ikon, ses, müzik, font ve yöntem için aşağıdaki kaynakları kullan. Listeyi kullanıcı seçti (kontrol: Aralık 2026).

### Oyuna konabilecek dosyalar

Siteler ağ ayarında engelliyse "Nereden" sütunundaki kaynaktan al.

| Kaynak | Nereden | Lisans ve kural |
|---|---|---|
| game-icons.net (4 binden fazla ikon) | npm `@iconify-json/game-icons` veya `github.com/game-icons/icons` | CC BY 3.0, birkaç çizer CC0. "Icons made by {çizer}" yazılmalı. Çizer npm paketinde yok, GitHub deposundaki klasör adıdır (`badges` çizer değildir) |
| sfxr.me (retro ses efekti) | npm `jsfxr` | Kod Unlicense. Üretilen sesler için açık bir lisans ifadesi bulunamadı; kullanılabilir, ama oyun satılacaksa kullanıcıya hatırlat |
| beepbox.co (chiptune müzik) | npm `beepbox` | MIT. Çalma denenmedi |
| fonts.google.com | npm `@fontsource/<font>` veya `fonts.googleapis.com` | Çoğu OFL, fonta göre kontrol et. Türkçe karakterleri (ğ ş ı İ) dene |
| freesound.org (ses efekti) | Yalnızca site | Dosya dosya değişir. CC0 tercih et, CC BY ise kaynak yaz, NonCommercial kullanma |
| lospec.com (piksel paletleri) | Yalnızca site | Ortak lisans yok. CC0 etiketli paletleri tercih et |

### Yöntem ve kod

- redblobgames.com: yol bulma, altıgen ızgara, prosedürel harita. Kod MIT veya Apache 2.0, dosyadaki lisansa bak.
- gameprogrammingpatterns.com: oyun kod mimarisi. Kod MIT, metin CC BY-NC-ND (kopyalama).
- gameaccessibilityguidelines.com: en azından "Basic" maddelerini uygula.
- easings.net: animasyon eğrileri. Site kodu GPL, kodu kopyalama, eğrileri kendin yaz.
- mapeditor.org: Tiled, 2D seviye editörü. Kullanıcı bölüm çizerse dosyalarını kullan.
- thebookofshaders.com: yalnızca öğrenmek için. Tüm hakları saklı, içeriğini projeye koyma.
- shadertoy.com: yalnızca fikir için. Varsayılan lisansın CC BY-NC-SA olduğu söyleniyor, yazarı açıkça izin vermedikçe kodu kopyalama.

### İlham ve araştırma

- gameuidatabase.com: arayüz örnekleri. Görselleri kopyalama.
- gamedeveloper.com ("postmortem" ara), gdcvault.com/free: geliştirici deneyimleri.
- itch.io/jams: oyun yarışmaları.
- steamdb.info, gamalytic.com (satışlar tahmini), howtomarketagame.com: Steam ve pazarlama.

### Kurallar

- Kullanılan dosyaları depoya ekle, dış siteden yükleme: oyunlar `sw.js` ile çevrimdışı da çalışıyor. Dosya eklenir veya değişirse `sw.js` içindeki listeyi ve önbellek sürümünü güncelle.
- Kaynak ve çizer adı gerektiren her dosya için oyunun içine görünür bir "Emeği geçenler" bölümü koy.
- Bunların dışında, lisansı belli olmayan dosyayı kullanma.

## Yayınlama izni

- Kullanıcı `damla/` klasöründeki düzeltmelerin sorulmadan `main` ile birleştirilip yayınlanmasına izin verdi (Aralık 2026). Önce testler geçmeli, `damla/sw.js` içindeki önbellek sürümü de artırılmalı.
- Bu izin yalnızca `damla/` içindir. Diğer klasörler ve dosyalar için `main`'e göndermeden önce sor.
