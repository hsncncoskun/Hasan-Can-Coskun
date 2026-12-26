# Game Brief: Dokuz Kapı

## In your words
Yine bir mitoloji oyunu yapmanı istiyorum. Hades gibi olacak ama god of war gibi dövüşecek. Yine farklı silahlarla oynayabileceğiz. Mitolojide bir evren seç ve onun için oyunu baştan yarat. Hata yapma bu sefer. Sendeki skillerin en iyilerini kullan.

1. Yapayım mı: Yap
2. Kamera: Yukarıdan
3. Zorluk: Dengeli

After play: Oyun çok güzel ama görseller çok kötü. Daha iyisini yapabilirsin. Tüm görseller oynayış , karakter , dünya , silahlar vs.

**Pitch:** Erlik Han kardeşinin kutunu (canını) çaldı; yeraltının dokuz kapısından aşağı in, ağır ve sert dövüşlerle onu geri al, her ölümde Ulukayın'ın köklerinde yeniden uyan.

**Genre:** action-roguelite + character-action, Türk ve Altay mitolojisi

**Controls:** WASD/oklar yürü · J/sol tık hafif vuruş · K/sağ tık ağır vuruş · L/Q özel · Boşluk kaçın · Shift karşıla · E bitirici: canı al · R bitirici: canı sal · Esc duraklat; telefonda sol başparmak çubuk, sağda düğmeler *(guessed)*

**Question:** Yukarıdan kamerayla God of War ağırlığında bir dövüş, oda oda seçimlerle her inişte yeniden oynatıyor mu? *(guessed)*

**Hooks:** Bitirici darbede düşmanın kutu için karar: AL (silah bu iniş boyunca güçlenir, can gelir) ya da SAL (Ulukayın büyür, kalıcı güç). *(guessed)*

**Intent:** payoff builds (from Hades)

## Look and references
- Mood: ağır, kadim, yeraltının demir soğuğunda kor sıcaklığı.
- Look: 3D, yukarıdan açılı kamera; elle boyanmış gibi zengin dokulu, ayrıntılı heykel figürler; her düşmanın ayrı silueti; dalgalanan pelerinler, oymalı taş, ışık huzmesi; her şey çizilmiş ya da modellenmiş, emoji ve düz daire yok. *(you said)*
- Palette: zemin koyu demir ve kurşun moru; oyuncu keçe beyazı ve turkuaz; tehdit kor kırmızısı; kut altın; gölgeler soğuk, ışıklar sıcak. *(guessed)*
- Signature: altın kut iplikleri: bitirici darbede düşmandan çıkar, ya silaha dolanır ya da yukarı, Ulukayın'ın köküne akar. Menüler koçboynuzu işlemeli bronz çerçeveli. *(guessed)*
- References: Hades (oda oda iniş, armağan seçimi, ölünce eve dönüş, yukarıdan kamera), God of War (ağır vuruş, sersemletme, bitirici darbe, karşılama).
- View: 3D · Camera: yukarıdan, yaklaşık 50 derece eğik, oyuncuyu ve düşmanları birlikte kadrajlar.

## First minute
Ulukayın'ın köklerinde uyanırsın, Umay Ana iki cümleyle derdini söyler. Dört silah köklere saplı durur; birine yürüyüp alırsın. Kapıdan inersin; ilk odada iki Çor gelir, ekranda vuruş ve kaçınma tuşu yazar. Biri sersemler, oyun yavaşlar, "AL ya da SAL" sorulur ve altın iplik seçtiğin yere akar.

## Challenge
İlk iki kapı öğretir. Gerçek tehlike üçüncü kapıda gelir (kalkanlı Arçura ile okçu Yek birlikte), beşinci kapıda Tepegöz bekler, dokuzuncuda Erlik Han iki aşamalı dövüşür. Ölmek o inişin armağanlarını siler, salınan kutla büyüyen Ulukayın kalır. İlk inişlerde ölmek beklenir; Ulukayın büyüdükçe daha derine inilir.

## Core loop
- Kapıdan gir, dalga dalga düşmanı yen: vur, kaçın, karşıla, sersemlet.
- Bitiricide kutu al ya da sal: şimdi mi güçlü olacaksın, sonra mı?
- Oda temizlenince dört armağandan birini seç, sonra gideceğin kapıyı seç.
- Öl ya da Erlik'i yen, köklere dön, Ulukayın'ı büyüt, başka silahla yeniden in.
- Leads: girdi, vuruş ve sersemletme character-action; kamera, iniş, ölüm ve ilerleme action-roguelite. Dikiş yeri: bitirici darbe.

## Goal & fail state
- Dokuzuncu kapıda Erlik Han'ı yenip kardeşinin kutunu geri almak. Can bitince iniş biter ve köklerde uyanırsın.

## Features
- [x] 4 silah: kılıç, balta, kargı, yay; her birinde hafif zincir, ağır ve özel vuruş ayrı
- [x] Kaçınma ilk andan dokunulmaz, tam zamanında karşılama düşmanı sersemletir
- [x] Bitirici darbe ve AL ya da SAL kararı
- [x] 5 düşman türü, her biri başka saldırır: Çor, Yek, Al Karısı, Arçura, Körmös; ara boss Tepegöz, son boss Erlik Han
- [x] Oda sonunda dört armağandan biri: Ülgen, Od Ana, Yel Ana, Umay Ana, Kızagan, Ayaz Han, Yer Ana; her birinde altı güç ve bir çağrı
- [x] Çağrı: vurdukça dolan büyük güç; takım: aynı tanrıdan 2 ve 4 armağan; birleşik güç: iki tanrıdan birden; silah başına beş damga; inişte iki kez kartları yeniden çekme
- [x] Dokuz kapı, her inişte başka oda ve düşman sırası; ödülü görünen iki kapıdan biri seçilir
- [x] Kök evi: Ulukayın'da kalıcı güçler, ölümden sonra değişen konuşmalar, kayıt

## Keep
- "Oyun çok güzel" *(you said)*

## Avoid
- "görseller çok kötü": köşeli, düz renkli figürler, silahlar ve boş görünen odalar *(you said)*
- Hata: donma, sonraki odaya geçememe, çalışmayan ses, kayan ekran
- Hades ve God of War'ın adı, çizimi, karakterleri, arayüzü; geri dönen balta, zincirli bıçaklar
- Kan ve vahşet görüntüsü *(guessed)*

## Out of scope
- Konuşan karakterlerle dolu büyük bir ev ve uzun hikâye: grow it
- Başka diyarlar ve bosslar: grow it
- Kazandıktan sonra zorluk seçenekleri: change it after play
- İniş ortasında dükkân: change it after play
- Çok oyunculu, açık dünya, konuşma seslendirmesi

## Build order
1. Tam bir iniş: kök evi, 4 silah, 9 kapı, 5 düşman, Tepegöz, Erlik Han, armağanlar, al/sal, ölüm ve kayıt
2. Müzik, sesler, dokunmatik kontrol, ayarlar
3. Oynadıktan sonra gelen notlarla denge

---
**Kill condition:** İki ayar turundan sonra vuruşlar hâlâ hafif hissettiriyorsa. *(guessed)*

**Who it's for / what they feel:** Aksiyon sevenler; on beş dakikalık bir inişte ağır, güçlü ve inatçı hissetmek. *(guessed)*

**Games you love / don't:** Hades (yapısı), God of War (dövüşü)
