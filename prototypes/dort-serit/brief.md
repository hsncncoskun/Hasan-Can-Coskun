# Game Brief: Dört Şerit

## In your words
Yeni bir oyun yapacağız. 4 şeritli bir alan var buradan düşmanlar geliyor silahlarla bunları öldürüyoruz. tabi o şeritlerden de + - * ve yeni özellikli çarpanlar da geliyor. Bunun üzerine sen de düşün ve oyunu üret. En iyi halini ortaya çıkar. Görseller kaliteli olsun.

After play: Grafikler kötü daha iyi olsun. Oyun kolay . Daha zorlaşsın. Düşmannın canı yazmalı benim mevcut gücüm kadar ondan düşmeli. Örneğin 100 atış gücüm varsa düşmanın canı 120 ise ilk atışta 20 ye düşmeli bunu göstermeli.

**Pitch:** Karayolu ekibini dört şeritli otoyolda sağa sola kaydır; hurdadan yapılma robotları vur, tabelaları vurarak değiştir, doğru tabelanın altından geçip ekibini büyüt. *(guessed)*

**Genre:** şeritli koşu + nişancı *(guessed)*

**Controls:** Parmağını ya da fareyi sürükle: ekip sağa sola kayar, ateş kendiliğinden · Korna düğmesi ya da Boşluk: kamyon · Oklar ya da A D · P duraklat *(guessed)*

**Question:** Dört şeritte hangi tabelaya, hangi düşmana ateş edeceğini seçmek her bölümde bir sonrakini oynatıyor mu? *(guessed)*

**Hooks:** Tabelalar hedeftir: mermi eksiyi artıya çevirir, çarpanı büyütür, kilidi kırar; mor kemerin içinden geçen mermi çoğalır. Aynı mermi düşmana da lazımdır. Korna çalınca kamyon bulunduğun şeridi süpürür. *(guessed)*

## Look and references
- Look: 3D, arkadan ve biraz yukarıdan; paslı, yıpranmış metal dokulu robotlar, ışıyan gözler, dokulu yol ve zemin, parlama ve yansıma; her düşmanın ayrı silueti. *(you said: daha iyi olsun)*
- Signature: arayüz ve çarpanlar otoyol tabelası dilinde. *(guessed)*
- References: yok
- View: 3D · Camera: ekibin arkasında ve üstünde, dört şerit de görünür. *(guessed)*

## First minute
Ekip yürür, üstünde sayısı yazar. İlk tabelalar gelir, artının altından geçince ekip büyür. Tenekeler gelir; üstlerinde canları yazar, her atış gücün kadar düşürür. Eksi tabela vurulunca sayısı artıya döner. Bölüm sonunda somun kazanılır ve garajda ekip güçlenir.

## Challenge
Her dalga, atabileceğin atışların çoğunu ister: tabelaya giden atış düşmana gitmez. Değen robot kalan canının yarısı kadar ekip götürür. Dördüncü bölümden sonra mavi göbekli robotlar canını geri doldurur. Her bölgenin sonunda şeritleri vuran bir patron vardır. Ekip sıfıra inince bölüm baştan başlar, kazanılan somun kalır.

## Features
- [x] Dört şerit, sürükleyerek kayma, kendiliğinden ateş
- [x] Can sayıları: her düşmanın, patronun, sandığın ve enkazın canı üstünde yazar; bir atış tam atış gücü kadar düşürür, düşen sayı uçar
- [x] Atış gücü rozeti: ekip sayısı aynı zamanda atış gücü
- [x] Canını geri dolduran mavi göbekli robotlar
- [x] Artı, eksi, çarpı ve bölü tabelaları; vurdukça değişir
- [x] Özel tabelalar: alev, buz, yıldırım, delici, hız, kalkan, büyüyen çarpan, dönen çark, kilitli çarpan, mermi kemeri
- [x] Beş silah: perçin, pompalı, makineli, roket, kaynak ışını
- [x] Yedi düşman: Teneke, Lastik, Varil, Dolap, Çamaşırcı, Tüp, Taksi Dev
- [x] Beş patron: Kepçe, Vinç Örümcek, Tır, Silindir, Hurda Kral
- [x] Beş bölge, yirmi beş bölüm ve sonsuz yol
- [x] Korna ile çağrılan kamyon
- [x] Garaj: kalıcı güçlendirme, kayıt
- [x] Müzik, ses, titreşim ve ayarlar

## Keep
- Düşmanın canı yazar, atış gücüm kadar düşer: 100 güç, 120 can, ilk atışta 20 *(you said)*

## Avoid
- Kolay oyun *(you said)*
- Kötü görünen grafik *(you said)*
- Kan ve insan düşman *(guessed)*
- Başka bir oyunun adı, çizimi, ekranı

## Out of scope
- Çok oyunculu, reklam, satın alma

## Build order
1. Bütün bölümler, düşmanlar, patronlar, tabelalar, garaj
2. Oynadıktan sonra gelen notlar

---
**Kill condition:** Tabela seçmek iki ayar turundan sonra hâlâ karar gibi gelmiyorsa. *(guessed)*
