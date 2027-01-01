# Game Brief: Bir Kat Daha

## In your words
Yeni bir oyun yapmak istiyorum. Oyun 3d olacak. Yukarıdan aşağıya vinç ile ev bırakacağım en üste kadar ne kadar üst üst ev dizebilirsem o kadar çok puan alacağım. (Öbür sohbetten aktarıldı, 1 Ocak 2027.)
Bunu Claude daki genel işlere yaptırman lazım. Öğrendiği skill ve oyun mantığını kullanarak yapmalı.

**Pitch:** Vincin ucunda sallanan evi tam zamanında bırak, Türkiye'nin evlerini üst üste dizip mahalleden yıldızlara çıkan bir kule kur. *(guessed)*

**Genre:** zamanlama ve denge, kule dizme *(inferred (strong))*

**Controls:** Ekrana dokun ya da Boşluk: evi bırak. P: duraklat. M: ses. *(guessed)*

**Question:** Evi doğru anda bırakıp kuleyi yükseltmek, bir kat daha dedirtiyor mu? *(guessed)*

**Hooks:** Üstüne ev inen çatı ikiye açılır ve iki yana saçak olur; her kat kuleye kiremitli bir etek ekler. Kule gerçek ağırlık merkezine göre yatar, sallanır, yıkılır. *(guessed)*

**Intent:** payoff builds (you said)

## Look and references
- Look: sıcak, oyuncak maketi gibi 3D; yumuşak kenarlı, ayrıntılı sekiz ayrı ev (cumbalı, yayla, sahil, bakkal, apartman, taş, ince ev, sera); kiremit kırmızısı çatı, kireç beyazı ve ahşap duvar, sarı vinç; ışık katla birlikte öğleden gün batımına, geceye döner. Her şey çizilmiş ya da modellenmiş, emoji yok. *(guessed)*
- References: yok, kullanıcı ad vermedi.
- View: 3D · Camera: dik telefonda çapraz ve biraz yukarıdan bakan, kuleyle yükselen kamera *(guessed)*

## First minute
Oyun mahallede, boş arsanın üstünde sallanan ilk evle açılır. Arsadaki ışıklı iz evin nereye ineceğini gösterir. Oyuncu dokunur, ev iner, toz kalkar. İkinci ev inerken alttaki çatı ikiye açılıp saçak olur. Ortasına tam denk gelen ev yerine oturur, çan çalar ve "Tam oturdu" yazar. İlk dakikanın sonunda kule mahallenin çatılarını aşar *(guessed)*.

## Challenge
İlk beş ev kolaydır. 6. evden sonra vinç iki yönde sırayla sallanır ve hızlanır, 12. evden sonra kule de sallanır, 20. evden sonra rüzgâr inen evi iter. Düşen ev bir can götürür, üç can biter bitmez oyun biter. Ağırlık merkezi bir evin dışına taşarsa üstü yıkılır ve bir can gider. Her 10 katta bir inen geniş meydan altını sağlama alır *(guessed)*.

## Core loop
- Sallanan evi bırak, ortaya ne kadar yakınsa kule o kadar dik kalır.
- Her ev puan getirir; yukarıdaki ev aşağıdakinden, tam oturan ev ötekinden çok getirir.
- Yatan kuleyi sonraki evle karşı yana basarak düzelt.
- Üç can bitince kulenin tamamı görünür; en iyi kat ve puan saklanır, yeniden başla.

## Goal & fail state
- Son yok: olabildiğince yükseğe çık, en iyi katını geç. Üç can bitince oyun biter.

## Features
- [x] Vinçle sallanan evi tek dokunuşla bırakma, ineceği yeri gösteren iz
- [x] Üstüne ev inince açılıp saçak olan çatı
- [x] Siluet, boy, en ve ağırlığı ayrı sekiz ev
- [x] Gerçek ağırlık merkezine göre yatan, sallanan ve yıkılan kule
- [x] Tam oturan evde puan zinciri; art arda beş tam oturuş bir can geri verir
- [x] Her 10 katta geniş meydan
- [x] Mahalleden uzaya değişen gökyüzü: kuşlar, bulutlar, balonlar, uçak, yıldızlar
- [x] Oyun sonunda kulenin tamamını gösteren kamera, kat ve puan rekoru

## Keep

## Avoid
- Sitede yayın: kullanıcı istemedi, önce özel sayfa.

## Out of scope
- İnternetten sıralama tablosu: sunucu ister
- Vinç ve ev geliştirme, görevler: add it as a feature

## Build order
1. Bırakma, denge ve yıkılma; evler ve çatı; gökyüzü; ses; bitiş ekranı.

---
**Kill condition:** İki ayar turundan sonra bırakma anı hâlâ şansa kalmış gibi geliyorsa.

**Who it's for / what they feel:** Telefonda birkaç dakikalık, "bu sefer geçeceğim" dedirten oyun arayan. *(guessed)*

**Games you love / don't:** Kullanıcı bu oyun için ad vermedi.
