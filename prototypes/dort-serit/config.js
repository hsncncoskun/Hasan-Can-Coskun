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
    ekip: a(20, 5, 100, 1),              // bölüm başı ekip; ekip sayısı aynı zamanda atış gücüdür
    ekip_art: a(4, 0, 12, .5),          // düşman canı hesabında bölüm başına beklenen ekip artışı
    atis: a(1, .4, 3, .05),             // bütün silahların atış sıklığı çarpanı
    menzil: a(44, 20, 60, 1),           // perçin menzili, m
    mermi: a(46, 20, 80, 1),            // mermi hızı, m/sn
    zorluk: a(.62, .2, 1.6, .01),       // dalgayı yıkmak için gereken atışın, atılabilene oranı
    zor_art: a(.018, 0, .05, .001),     // bölüm başına artış
    uyum: a(.6, 0, 1, .05),             // ekip beklenenden büyükse düşman canı ne kadar ardından gelir
    destek: a(.04, 0, .2, .01),         // art arda kayıpta her denemede yumuşama
    carpma: a(.5, .1, 1, .05),          // değen düşman kalan canının ne kadarını ekipten götürür
    carpma_ust: a(.6, .2, 1, .05),      // tek çarpışmada gidebilecek en büyük pay
    takip: a(1.7, 0, 4, .1),            // yaklaşan düşmanın ekibe doğru yana kayması, m/sn
    sarj: a(.09, 0, .3, .01),           // mavi göbekli düşman saniyede canının ne kadarını geri kazanır
    eksi_hiz: a(1, .2, 3, .1),          // tabelanın her atışta değişme hızı
    alev: a(.15, .05, .5, .01),         // yanma: her .4 saniyede atış gücünün payı
    buz: a(.4, .1, .8, .05),            // yavaşlatma
    yildirim: a(.45, .1, 1, .05),       // sıçrayan hasar payı
    hiz_gucu: a(.25, .05, 1, .05),      // hız tabelası başına atış artışı
    kamyon: a(100, 30, 300, 5),         // kornanın dolması için gereken
    kamyon_hasar: a(8, 1, 30, .5),      // kamyonun vuruşu: kaç atışlık
    patron_sure: a(34, 8, 80, 1),       // patronun canı: beklenen ekibin kaç atışı
    patron_vurus: a(.3, .05, .6, .01),  // patron darbesinin götürdüğü pay
    uyari: a(1.0, .5, 2.5, .05),        // darbe uyarısının süresi
    somun: a(1, .2, 4, .1),             // somun kazancı
    volume: a(.9, 0, 1, .05), muzik: a(.42, 0, 1, .02)
  };
})();
