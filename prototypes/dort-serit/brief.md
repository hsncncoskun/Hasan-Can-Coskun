# Game Brief: Dört Şerit

## In your words
Yeni bir oyun yapacağız. 4 şeritli bir alan var buradan düşmanlar geliyor silahlarla bunları öldürüyoruz. tabi o şeritlerden de + - * ve yeni özellikli çarpanlar da geliyor. Bunun üzerine sen de düşün ve oyunu üret. En iyi halini ortaya çıkar. Görseller kaliteli olsun.

**Pitch:** Karayolu ekibini dört şeritli otoyolda sağa sola kaydır; hurdadan yapılma robotları vur, tabelaları vurarak değiştir, doğru tabelanın altından geçip ekibini büyüt. *(guessed)*

**Genre:** şeritli koşu + nişancı *(guessed)*

**Controls:** Parmağını ya da fareyi sürükle: ekip sağa sola kayar, ateş kendiliğinden · Korna düğmesi ya da Boşluk: kamyon · Oklar ya da A D · P duraklat *(guessed)*

**Question:** Dört şeritte hangi tabelaya, hangi düşmana ateş edeceğini seçmek her bölümde bir sonrakini oynatıyor mu? *(guessed)*

**Hooks:** Tabelalar hedeftir: mermi eksiyi artıya çevirir, çarpanı büyütür, kilidi kırar; mor kemerin içinden geçen mermi çoğalır. Aynı mermi düşmana da lazımdır. Korna çalınca kamyon bulunduğun şeridi süpürür. *(guessed)*

## Look and references
- Look: 3D, yukarıdan ve arkadan; ışığı, gölgesi ve ayrıntısı özenli oyuncak maket; her düşmanın ayrı silueti. *(you said: kaliteli)*
- Signature: arayüz ve çarpanlar otoyol tabelası dilinde. *(guessed)*
- References: yok
- View: 3D · Camera: ekibin arkasında ve üstünde, dört şerit de görünür. *(guessed)*

## First minute
Ekip yürür, üstünde sayısı yazar. İlk tabelalar gelir, artının altından geçince ekip büyür. Tenekeler gelir ve vurulunca dağılır. Eksi tabela vurulunca sayısı artıya döner. Bölüm sonunda somun kazanılır ve garajda ekip güçlenir.

## Challenge
İlk üç bölüm öğretir. Dördüncü bölümde düşmanla iyi tabela ayrı şeritlere düşer, seçim zorlaşır. Her bölgenin sonunda şeritleri vuran bir patron vardır. Ekip sıfıra inince bölüm baştan başlar, kazanılan somun kalır.

## Features
- [x] Dört şerit, sürükleyerek kayma, kendiliğinden ateş
- [x] Artı, eksi, çarpı ve bölü tabelaları; vurdukça değişir
- [x] Özel tabelalar: alev, buz, yıldırım, delici, hız, kalkan, büyüyen çarpan, dönen çark, kilitli çarpan, mermi kemeri
- [x] Beş silah: perçin, pompalı, makineli, roket, kaynak ışını
- [x] Yedi düşman: Teneke, Lastik, Varil, Dolap, Çamaşırcı, Tüp, Taksi Dev
- [x] Beş patron: Kepçe, Vinç Örümcek, Tır, Silindir, Hurda Kral
- [x] Beş bölge, yirmi beş bölüm ve sonsuz yol
- [x] Korna ile çağrılan kamyon
- [x] Garaj: kalıcı güçlendirme, kayıt
- [x] Müzik, ses, titreşim ve ayarlar

## Avoid
- Kan ve insan düşman *(guessed)*
- Başka bir oyunun adı, çizimi, ekranı

## Out of scope
- Çok oyunculu, reklam, satın alma

## Build order
1. Bütün bölümler, düşmanlar, patronlar, tabelalar, garaj
2. Oynadıktan sonra gelen notlar

---
**Kill condition:** Tabela seçmek iki ayar turundan sonra hâlâ karar gibi gelmiyorsa. *(guessed)*
