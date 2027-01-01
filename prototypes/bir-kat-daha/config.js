// PROTOTYPE - NOT FOR PRODUCTION
// Question: Evi doğru anda bırakıp kuleyi yükseltmek, bir kat daha dedirtiyor mu?
// Date: 2027-01-01
// Her ayarın değeri, en azı, en çoğu ve adımı. Oyun bunları her kullanışta buradan okur.
(() => {
  const a = (value, min, max, step) => ({ value, min, max, step });
  window.CONFIG = {
    seed: 20270101,
    // Vinç
    genis: a(2.5, 1, 4, .05), genis_son: a(3.25, 1, 4.5, .05), genis_kat: a(30, 5, 80, 1),
    sure: a(3.3, 1, 6, .05), sure_son: a(1.95, .8, 5, .05), sure_kat: a(45, 5, 100, 1),
    iki_yon: a(6, 1, 30, 1), bosluk: a(3.1, 1, 6, .1), indir: a(.62, .1, 2, .02), ip_gecikme: a(.42, 0, 1, .02),
    // Bırakma
    yercekimi: a(34, 5, 80, 1), ilk_hiz: a(2, 0, 10, .1), tam: a(.19, .02, .6, .01), bekle: a(.34, 0, 2, .02), tampon: a(.16, 0, .5, .01),
    // Rüzgâr
    ruzgar_kat: a(20, 1, 80, 1), ruzgar: a(3.2, 0, 12, .1), ruzgar_son: a(7.5, 0, 20, .1),
    // Denge
    yatis: a(1.25, 0, 4, .05), yay: a(3, .5, 8, .1), sonum: a(.16, .01, 1, .01), vurus: a(.55, 0, 3, .05),
    salinti_kat: a(12, 0, 60, 1), salinti: a(.75, 0, 3, .05), uyari: a(.62, .2, 1, .01),
    // Kurallar
    can: a(3, 1, 9, 1), zincir_can: a(5, 2, 15, 1), meydan: a(10, 3, 30, 1),
    puan: a(10, 1, 100, 1), puan_kat: a(2, 0, 20, 1), puan_tam: a(2, 1, 5, .5), puan_zincir: a(10, 0, 100, 1), puan_meydan: a(100, 0, 1000, 10),
    // Görüntü ve ses
    kam_hiz: a(2.6, .5, 10, .1), sarsinti: a(1, 0, 3, .1), volume: a(.85, 0, 1, .05), muzik: a(.42, 0, 1, .02)
  };
})();
