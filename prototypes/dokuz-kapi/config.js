// PROTOTYPE - NOT FOR PRODUCTION
// Question: Yukarıdan kamerayla God of War ağırlığında bir dövüş, oda oda seçimlerle her inişte yeniden oynatıyor mu?
// Date: 2026-12-25
// Bütün ayar değerleri burada; oyun bunları tune.<ad> ile her seferinde yeniden okur.
(() => { const a = (value, min, max, step) => ({ value, min, max, step }); window.CONFIG = {
  seed: a(1, 1, 999, 1),
  volume: a(.8, 0, 1, .05),            // efekt sesi
  muzik: a(.55, 0, 1, .02),            // müzik sesi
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
  sersem_sure: a(4, 1, 8, .25),        // sn
  sersem_azalma: a(5, 0, 30, 1),       // sn başına
  karsila_sersem: a(60, 10, 150, 5),
  duvar_sersem: a(28, 0, 100, 2),
  duvar_hasar: a(14, 0, 60, 1),
  bitir_menzil: a(3.1, 1, 5, .1),
  al_guc: a(.06, 0, .3, .01),          // her "al" için hasar artışı
  al_can: a(12, 0, 50, 1),
  boss_bitir: a(.08, .02, .5, .01),    // bossa bitiricinin can oranı
  // ---- düşman ----
  d_can: a(1.25, .3, 3, .05),
  d_hasar: a(1.1, .2, 3, .05),
  d_hiz: a(1, .5, 1.6, .05),
  d_artis: a(.14, 0, .3, .01),         // kapı başına can artışı
  d_hasar_artis: a(.07, 0, .3, .01),   // kapı başına hasar artışı
  saldiran: a(2, 1, 5, 1),             // aynı anda saldırabilen (ilk kapılar)
  saldiran_sonra: a(3, 1, 6, 1),       // 6. kapıdan sonra
  tepegoz_can: a(1600, 400, 4000, 50),
  erlik_can: a(3000, 600, 7000, 50),
  // ---- ödül ----
  oda_can: a(35, 0, 100, 5),           // can ödülü
  oda_kut: a(20, 5, 80, 5),
  // ---- armağan ----
  kart: a(4, 2, 4, 1),                 // seçimde kart sayısı
  birlesik: a(.6, 0, 1, .05),          // uygun birleşik gücün karta çıkma olasılığı
  cark: a(2, 0, 9, 1),                 // inişte kartları yeniden çekme hakkı
  cagri: a(100, 20, 300, 5),           // çağrının dolu hâli
  cagri_dolum: a(420, 100, 2000, 20),  // çağrıyı dolduran silah hasarı
  kolay_hasar: a(.5, .1, 1, .05),      // "Umay'ın Eli" açıkken alınan hasar çarpanı
}; })();
