// PROTOTYPE - NOT FOR PRODUCTION
// Question: Dört şeritte hangi tabelaya, hangi düşmana ateş edeceğini seçmek her bölümde bir sonrakini oynatıyor mu?
// Date: 2027-01-01
// Her ayarın değeri, en azı, en çoğu ve adımı. Oyun bunları her kullanışta buradan okur.
(() => {
  const a = (value, min, max, step) => ({ value, min, max, step });
  window.CONFIG = {
    seed: 7,
    yuru: a(6.2, 3, 10, .1),            // ekibin yürüyüşü, m/sn
    kay: a(1.35, .6, 2.5, .05),         // parmak hareketinin ekibe yansıması
    ekip: a(6, 1, 30, 1),               // bölüm başı ekip
    atis: a(2.4, .5, 6, .1),            // bir işçinin saniyedeki atışı
    hasar: a(1, .2, 4, .05),            // bir atışın hasarı
    menzil: a(44, 20, 60, 1),           // perçin menzili, m
    mermi: a(46, 20, 80, 1),            // mermi hızı, m/sn
    zorluk: a(.5, .1, 1.5, .01),        // dalganın canı: beklenen ateşin ne kadarı
    zor_art: a(.014, 0, .05, .001),     // bölüm başına artış
    uyum: a(.35, 0, 1, .05),            // düşman canının gerçek ekibe uyma payı
    destek: a(.08, 0, .2, .01),         // art arda kayıpta her denemede yumuşama
    carpma: a(.07, .01, .3, .01),       // bir Teneke ekibin ne kadarını götürür
    eksi_hiz: a(1, .2, 3, .1),          // tabelanın vurdukça değişme hızı
    alev: a(.35, .05, 1, .05),          // yanma: saniyedeki hasar payı
    buz: a(.4, .1, .8, .05),            // yavaşlatma
    yildirim: a(.45, .1, 1, .05),       // sıçrayan hasar payı
    hiz_gucu: a(.25, .05, 1, .05),      // hız tabelası başına atış artışı
    kamyon: a(100, 30, 300, 5),         // kornanın dolması için gereken
    kamyon_hasar: a(9, 1, 30, .5),      // kamyonun hasarı: ekibin kaç saniyelik ateşi
    patron_sure: a(26, 8, 60, 1),       // patronun dayandığı beklenen saniye
    patron_vurus: a(.24, .05, .6, .01), // patron darbesinin götürdüğü pay
    uyari: a(1.15, .5, 2.5, .05),       // darbe uyarısının süresi
    somun: a(1, .2, 4, .1),             // somun kazancı
    volume: a(.9, 0, 1, .05), muzik: a(.42, 0, 1, .02)
  };
})();
