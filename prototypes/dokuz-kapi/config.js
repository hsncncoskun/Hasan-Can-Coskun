// PROTOTYPE - NOT FOR PRODUCTION
// Question: Elli bölümlük, ölünce baştan başlayan bir iniş, her seferinde yeniden oynatıyor ve hikâyeyi merak ettiriyor mu?
// Date: 2026-12-25
// Bütün ayar değerleri burada; oyun bunları tune.<ad> ile her seferinde yeniden okur.
(() => { const a = (value, min, max, step) => ({ value, min, max, step }); window.CONFIG = {
  seed: a(1, 1, 999, 1),
  volume: a(1.15, 0, 1.5, .05),            // efekt sesi
  muzik: a(.5, 0, 1, .02),            // müzik sesi
  muzik_sakin: a(1100, 200, 18000, 100), // dövüş bitince müziğin tiz sınırı, Hz
  cikis: a(.72, .3, 1, .02),            // son çıkış düzeyi; tepeler bundan sonra yumuşatılır
  // ---- ekran: boy ve saydamlık Ayarlar'dan seçilir ----
  dugme_kucuk: a(.62, .4, 1, .02),     // dokunmatik düğme boyları (1 = 86 piksellik vuruş düğmesi)
  dugme_orta: a(.76, .4, 1.2, .02),
  dugme_buyuk: a(1, .6, 1.4, .02),
  yazi_kucuk: a(.68, .5, 1, .02),      // oyun içi yazı ve gösterge boyları, telefonda
  yazi_orta: a(.8, .5, 1.2, .02),
  yazi_buyuk: a(1, .6, 1.4, .02),
  can_cubuk: a(60, 30, 160, 2),        // düşman can çubuğunun en geniş hâli, piksel; azmanda bir buçuk katı
  sayi_topla: a(1.5, 0, 4, .1),        // aynı düşmana art arda gelen hasar bu süre boyunca tek sayıda toplanır, sn
  yazi_genis: a(1.25, 1, 1.6, .05),    // tablet ve bilgisayarda yukarıdakilerin çarpanı
  // ---- çizim: milyon piksel tavanı; yavaşlarsa oyun çözünürlüğü kendisi indirir ----
  piksel_dokunma: a(1.5, .5, 3, .1),   // telefon ve tablet
  piksel_genis: a(3.7, 1, 8.3, .1),    // bilgisayar
  // ---- pil: saniyede kaç kare çizileceği. Oyunun kendi adımı hep 60, yalnızca çizim seyrekleşir ----
  kare_pencere: a(15, 5, 60, 5),       // pencere açıkken arkadaki sahne
  kare_durgun: a(30, 15, 60, 5),       // düşman yokken ve oyuncu dururken
  kare_tasarruf: a(30, 20, 60, 5),     // "Tasarruf" seçiliyken dövüşte de
  golge_kare: a(30, 10, 60, 5),        // gölge saniyede en çok bu kadar yenilenir ("En güzel" dışında)
  // ---- oyuncu ----
  hiz: a(6.2, 3, 10, .1),              // m/sn
  ivme: a(16, 4, 40, 1),               // hıza yaklaşma
  can: a(100, 40, 250, 5),
  atilma: a(5.2, 2, 9, .1),            // kaçınma mesafesi, m
  atilma_sure: a(.22, .1, .5, .01),    // sn, tamamı dokunulmaz
  atilma_bekle: a(.45, .1, 1.5, .05),  // sn
  tampon: a(.2, .05, .4, .01),         // tuş önceden basılırsa bekletme, sn
  hedef_mesafe: a(5, 1, 9, .25),       // yumuşak nişan, m
  hedef_aci: a(120, 30, 240, 5),       // yumuşak nişan, derece
  karsila_tam: a(.2, .05, .4, .01),    // tam karşılama penceresi, sn
  karsila_sure: a(.45, .2, 1, .05),    // kalkan süresi, sn
  karsila_kes: a(.6, 0, 1, .05),       // geç karşılamada kesilen hasar oranı
  hasar_sonrasi: a(.6, .1, 1.5, .05),  // vurulunca dokunulmazlık, sn
  hasar_sonrasi_derin: a(.5, .1, 1.5, .05), // derin_bolum'den sonra
  enerji: a(100, 50, 200, 5),
  enerji_vurus: a(9, 1, 30, 1),        // vuruş başına
  enerji_ozel: a(50, 10, 100, 5),      // özel vuruşun bedeli
  // ---- his ----
  durma: a(1, 0, 2, .05),              // vuruşta anlık durma çarpanı
  sarsinti: a(1, 0, 2, .05),
  kamera_uzaklik: a(1, .6, 1.6, .02),
  lamba: a(26, 0, 80, 1),
  agir_cekim: a(.28, .05, 1, .01),     // tam karşılama ve bitiricide zaman hızı
  // ---- sersemletme ve bitirici ----
  sersem_sure: a(3, 1, 8, .25),        // sn
  sersem_bey: a(5.5, 1, 8, .25),       // beylerde sn
  sersem_esik: a(1.1, .5, 3, .05),    // sıradan düşmanların sersemleme eşiği çarpanı
  sersem_guc: a(.5, 0, 1, .05),        // armağanlardan gelen sersemletmenin düşmana işleyen payı (silah 1)
  sersem_ust: a(1.5, 1, 3, .05),       // her sersemleyişten sonra eşik bu kadar büyür
  irkilme_hak: a(1, 0, 8, 1),          // art arda bu kadar vuruştan sonraki irkilme son olur, sonra bir süre irkilmez
  irkilme_zirh: a(2.4, 0, 5, .1),      // sn; bu sırada ağır vuruş da bölmez, özel vuruş böler
  irkilme_son: a(.4, 0, 1, .05),       // hazırlığın bu payından sonra hafif vuruş saldırıyı bölemez
  sersem_azalma: a(5, 0, 30, 1),       // sn başına
  karsila_sersem: a(60, 10, 150, 5),
  duvar_sersem: a(28, 0, 100, 2),
  duvar_hasar: a(14, 0, 60, 1),
  kilic_guc: a(1.04, .5, 1.5, .02),       // silahların hasar dengesi
  balta_guc: a(1, .5, 1.5, .02),
  kargi_guc: a(.78, .5, 1.5, .02),
  yay_guc: a(1.16, .5, 1.5, .02),
  yakin_hasar: a(.84, .5, 1, .02),        // kılıç ve baltayla alınan hasar; dibinde dövüşmenin karşılığı
  kilic_derin: a(1.04, .5, 1.5, .02),       // silahın onuncu bölümden sonraki hasar çarpanı
  balta_derin: a(1.06, .5, 1.5, .02),
  kargi_derin: a(1, .5, 1.5, .02),
  yay_derin: a(.88, .5, 1.5, .02),
  kargi_yara: a(1, .5, 2, .02),         // uzaktan vuran silahlarla alınan hasar, onuncu bölümden sonra
  yay_yara: a(1.2, .5, 2, .02),
  bitir_menzil: a(3.1, 1, 5, .1),
  al_guc: a(.06, 0, .3, .01),          // ilk "al"ın hasar artışı; sonrakiler azalarak ekler
  al_tavan: a(.8, .2, 4, .05),        // al gücünün yaklaştığı en yüksek hasar artışı
  sal_kut: a(1.5, .5, 4, .1),          // salınan canın verdiği kut çarpanı
  al_can: a(12, 0, 50, 1),
  boss_bitir: a(.05, .02, .5, .01),    // bossa bitiricinin can oranı
  azman_bitir: a(.25, .05, 1, .05),   // azmana bitiricinin can oranı; altına inince ölür
  // ---- düşman ----
  d_can: a(1.25, .3, 3, .05),
  d_hasar: a(1.1, .2, 3, .05),
  d_hiz: a(1, .5, 1.6, .05),
  d_artis: a(.2, 0, .3, .005),       // bölüm başına can artışı
  d_hasar_artis: a(.07, 0, .2, .005),  // bölüm başına hasar artışı
  d_hasar_derin: a(.11, 0, .3, .005),  // onuncu bölümden sonra bölüm başına hasar artışı
  d_sersem: a(.095, 0, .3, .005),       // bölüm başına sersemleme eşiği artışı
  bey_sersem: a(.06, 0, .3, .005),     // bey ve azmanlarda
  boss_direnc: a(1.2, 1, 2, .05),      // bey her bitiricide bu kadar zor sersemler
  saldiran: a(2, 1, 5, 1),             // aynı anda saldırabilen (ilk diyar)
  disari_bekle: a(6, 0, 20, .5),       // ekran dışındaki düşman en çok bu kadar saldırmadan bekler, sn
  saldiran_sonra: a(3, 1, 6, 1),       // ikinci diyarda
  saldiran_derin: a(4, 1, 6, 1),       // derin_bolum'den sonra
  derin_bolum: a(20, 10, 50, 1),       // son diyarların zorluğu bu bölümden sonra başlar
  // Son diyarlar: 20. bölümden 50'ye kadar düzgün artar
  derin_hasar: a(.3, 0, 2, .05),
  derin_hiz: a(.12, 0, .5, .01),       // düşmanın hazırlığı ve yürüyüşü
  derin_can: a(.15, 0, 1, .05),
  // Ulukayın: büyüyen ağaç ilk üç diyarı da sertleştirir (dolu ağaçta tam, ağaçsız sıfır), dördüncü diyarda söner
  agac_hasar: a(.15, 0, 2, .05),
  agac_can: a(.15, 0, 2, .05),
  // Erlik'in Öfkesi: Erlik'i yenen için onuncu bölümden sonra, yenme sayısı kadar basamak
  ofke_en: a(5, 0, 10, 1),
  ofke_hasar: a(.15, 0, .5, .01),
  ofke_hiz: a(.05, 0, .2, .01),
  ofke_can: a(.1, 0, .5, .01),
  ofke_kut: a(.1, 0, .5, .05),
  tepegoz_can: a(2300, 400, 6000, 50),
  yelbegen_can: a(7500, 600, 15000, 50),
  temir_can: a(12000, 800, 30000, 50),
  altin_can: a(18000, 1000, 50000, 50),
  erlik_can: a(42000, 1000, 80000, 50),
  azman_can: a(6, 1.5, 10, .1),      // azmanın can çarpanı
  azman_boy: a(1.32, 1, 1.8, .02),
  azman_hasar: a(1.2, 1, 2, .05),
  dirilme: a(3.4, 1.5, 6, .1),         // Kurgan Bekçisi yerde kaç sn kalır
  dirilme_can: a(.4, .1, 1, .05),
  // ---- bölümler ----
  dalga: a(4.3, 1, 8, .1),             // ilk diyarda bir dalganın bütçesi
  dalga_diyar: a(.85, 0, 2, .05),      // diyar başına bütçe artışı
  dalga_bolum: a(.22, 0, .6, .02),      // bölüm başına bütçe artışı
  sinav_sure: a(32, 15, 90, 1),        // "dayan" sınavı, sn
  olay_sans: a(.34, 0, 1, .02),        // kapılardan birinin karşılaşma olma olasılığı
  muska_sans: a(.05, 0, 1, .01),       // Çerçi'nin rafında muska çıkma ihtimali (ölümden döndürür, aşırı nadir)
  muska_fiyat: a(300, 50, 900, 10),    // muskanın taban akçe fiyatı, diyarla artar
  konak_can: a(.35, 0, 1, .05),        // konaktaki ateşin yenilediği can oranı
  bey_can: a(.4, 0, 1, .05),           // bey yenilince yenilenen can oranı
  // ---- ödül ----
  oda_can: a(35, 0, 100, 5),           // can ödülü
  oda_kut: a(20, 5, 80, 5),
  oda_oz: a(12, 2, 40, 1),             // can özünün en yüksek cana eklediği
  oda_akce: a(35, 5, 150, 5),
  akce_dus: a(.8, 0, 4, .1),           // düşmandan düşen akçe çarpanı
  fiyat: a(1, .3, 3, .05),             // Çerçi'nin fiyat çarpanı
  fiyat_diyar: a(.22, 0, 1, .02),      // diyar başına zam
  kadim_sans: a(.08, 0, .5, .01),
  // ---- armağan ----
  kart: a(4, 2, 4, 1),                 // seçimde kart sayısı
  birlesik: a(.6, 0, 1, .05),          // uygun birleşik gücün karta çıkma olasılığı
  cark: a(2, 0, 9, 1),                 // inişte kartları yeniden çekme hakkı
  adim_ara: a(1.2, 0, 5, .1),          // Yıldırım Adımı ve Fırtına Yürüyüşü en sık bu kadar sn'de bir çalışır
  kacin_ara: a(1.2, 0, 5, .1),         // Kar Fırtınası ve Yer Sarsan aynı düşmana en sık bu kadar sn'de bir değer
  kacin_ara_acemi: a(.8, 0, 5, .1),    // ilk beyi hiç geçmemiş oyuncuda
  adim_r: a(2.1, 1, 4, .1),            // Yıldırım Adımı'nın menzili, m
  adim_say: a(3, 1, 8, 1),             // bir kaçınmada çarpılan düşman
  cagri: a(100, 20, 300, 5),           // çağrının dolu hâli
  cagri_dolum: a(420, 100, 2000, 20),  // çağrıyı dolduran silah hasarı
  kolay_oner: a(15, 0, 50, 1),         // bu bölüme kadar her üç ölümde bir Umay'ın Eli önerilir
  ders_bekle: a(7, 0, 20, .5),         // ilk oyunda düşman, oyuncu yürüyene dek en çok bu kadar bekler, sn
  // ---- ustalık: çeşitli vuruşla yükselen basamak ----
  ust_1: a(5, 1, 20, 1),               // basamakların puanı; öncekinden farklı vuruş 2, bir öncekine dönüş 1 puan
  ust_2: a(13, 2, 40, 1),
  ust_3: a(24, 3, 60, 1),
  ust_4: a(38, 4, 90, 1),
  ust_sure: a(3.5, 1, 10, .25),          // yeni vuruş gelmezse basamak bu kadar sn'de düşer
  ust_ayni: a(3, 1, 10, 1),            // aynı vuruş en çok bu kadar kez süreyi tazeler
  ust_balta: a(1.45, 1, 3, .05),       // baltada puan ve süre çarpanı
  ust_akce: a(.5, 0, 10, .5),           // bölümde ilk kez çıkılan basamağın akçesi, basamak sayısıyla çarpılır
  ust_cagri: a(.15, 0, 1, .01),        // basamak başına çağrının dolma hızı
  ust_ses: a(.035, 0, .1, .005),       // basamak başına vuruş sesinin incelmesi
  // ---- zincirlerin son vuruşu ----
  etki_it: a(1.8, 1, 4, .1),           // iten son vuruşun itiş çarpanı
  etki_at: a(2.6, 0, 6, .1),           // atılan son vuruşun fazladan yolu, m
  etki_kok: a(1.1, 0, 4, .1),          // mıhlanan düşman yürüyemez, sn
  etki_yer: a(.3, 0, 1, .05),          // yere çakmanın yakındakilere değen hasar payı
  etki_yer_r: a(2.6, 1, 5, .1),
  // ---- zorlu kapı ----
  zorlu_sans: a(.4, 0, 1, .05),        // sıradan bölümden önce iki kapıdan birinin zorlu olma olasılığı
  zorlu_ilk: a(3, 2, 50, 1),           // en erken bu bölümde çıkar
  zorlu_can: a(1.6, 1, 4, .05),
  zorlu_hasar: a(1.45, 1, 3, .05),
  zorlu_sersem: a(1.35, 1, 3, .05),    // sersemletme çubuğunun büyümesi
  // Kahramanın ekranda çıkamayacağı bölüm; ortadan kenara oran (1 kenar). Dışındaki yer düğmelerin ve göstergelerin
  guvenli_yan: a(.54, .2, 1, .02),
  guvenli_ust: a(.42, .1, 1, .02),
  guvenli_alt: a(.5, .1, 1, .02),
  guvenli_yan_dik: a(.5, .2, 1, .02),
  guvenli_ust_dik: a(.5, .1, 1, .02),
  guvenli_alt_dik: a(.26, .1, 1, .02),
  bey_kamera: a(1.9, 0, 4, .1),        // yan telefonda beyi can çubuğunun altından indiren kamera payı, m
  kolay_hasar: a(.5, .1, 1, .05),      // "Umay'ın Eli" açıkken alınan hasar çarpanı
}; })();
