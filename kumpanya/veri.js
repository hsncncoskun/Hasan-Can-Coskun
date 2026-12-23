// Gölge Kumpanyası: tasvirler, düşmanlar, yol ve metinler
export const TIP = [
  { id: 'kesik', ad: 'Kesik' }, { id: 'darbe', ad: 'Darbe' }, { id: 'isik', ad: 'Işık' }, { id: 'soz', ad: 'Söz' },
];
// Her tasvirin dört vuruşu var, sırası TIP ile aynı. k: güç, n: kaç kez, hepsi: tüm düşmanlar, cd: kaç tur bekler
export const KAHRAMAN = {
  fitil: { ad: 'Fitil', is: 'Kandilci çırağı', hp: 98, pow: 20, hiz: 10, zayif: [1], soz: 'Kandil sönerse kim olduğumuzu kim bilecek?',
    vur: [{ ad: 'Fitil Kesen', k: 1, not: 'Düz, güvenilir kesik' }, { ad: 'Sopa Dürtüşü', k: 0.85, den: 1, not: 'Dengeyi bir fazla sarsar' }, { ad: 'Alev Topu', k: 1.35, dot: 'yanik', cd: 2, not: 'Yakar' }, { ad: 'Haydi Perde!', k: 0.6, alkis: 1, cd: 2, not: 'Fazladan 1 alkış' }] },
  suzul: { ad: 'Süzül', is: 'İp cambazı', hp: 80, pow: 19, hiz: 13, zayif: [1], soz: 'Yere basmak abartılıyor.',
    vur: [{ ad: 'Yelpaze Dansı', k: 0.62, n: 2, not: 'İki kez vurur' }, { ad: 'Takla Tekmesi', k: 0.95, not: 'Düz, hızlı darbe' }, { ad: 'Kıvılcım Kurdele', k: 0.62, hepsi: 1, cd: 2, not: 'Tüm düşmanlara' }, { ad: 'Alaycı Reverans', k: 0.6, dur: 'urkek', cd: 2, not: 'Rakibin gücü azalır' }] },
  gumbur: { ad: 'Gümbür', is: 'Ramazan davulcusu', hp: 142, pow: 18, hiz: 7, zayif: [0, 3], soz: 'Uyandırmak ayıp değil, vazife!',
    vur: [{ ad: 'Zil Fırlatma', k: 0.9, not: 'Düz kesik' }, { ad: 'Koca Tokmak', k: 1.5, cd: 1, not: 'Çok ağır darbe' }, { ad: 'Kıvılcımlı Tokmak', k: 0.85, not: 'Düz ışık vuruşu' }, { ad: 'Buraya Bak!', k: 0.5, kendi: ['kiskirt', 'siper'], cd: 3, not: 'Siper alır, saldırıları üstüne çeker' }] },
  nakis: { ad: 'Nakış', is: 'Meddah', hp: 90, pow: 19, hiz: 9, zayif: [1, 0], soz: 'Masalın sonunu ben de bilmiyorum, dinlemeye devam.',
    vur: [{ ad: 'Kalem Ucu', k: 0.95, not: 'Düz kesik' }, { ad: 'Baston', k: 0.85, den: 1, not: 'Dengeyi bir fazla sarsar' }, { ad: 'Altın Yaldız', k: 0.8, dost: 'siper', cd: 1, not: 'En yaralı dosta siper' }, { ad: 'Bitmeyen Masal', k: 0.75, hepsi: 1, gec: 25, cd: 2, not: 'Herkese vurur, sıralarını geciktirir' }] },
  sumak: { ad: 'Sumak', is: 'Attar', hp: 92, pow: 16, hiz: 10, zayif: [2], soz: 'Her derdin bir otu, her otun bir huyu var.',
    vur: [{ ad: 'Kekik Orağı', k: 1, not: 'Düz kesik' }, { ad: 'Havan', k: 1, not: 'Düz darbe' }, { ad: 'Şifalı Tütsü', k: 0.5, sifaHep: 0.17, cd: 3, not: 'Sahnedeki herkesi iyileştirir' }, { ad: 'Ninni', k: 0.6, sifa: 0.24, cd: 1, not: 'En yaralı dostu iyileştirir' }] },
  pul: { ad: 'Pul', is: 'Yılanların kraliçesi', hp: 86, pow: 20, hiz: 12, zayif: [0, 2], soz: 'Bana güvenmene gerek yok. Güvensen de olur.',
    vur: [{ ad: 'Zehirli Diş', k: 0.8, dot: 'zehir', not: 'Zehirler' }, { ad: 'Kuyruk Savurma', k: 0.68, hepsi: 1, cd: 1, not: 'Tüm düşmanlara' }, { ad: 'Ayna Parıltısı', k: 1, dur: 'isaret', cd: 2, not: 'Hedef daha çok hasar alır' }, { ad: 'Tıslama', k: 0.75, dur: 'urkek', cd: 1, not: 'Rakibin gücü azalır' }] },
  tekgoz: { ad: 'Tekgöz', is: 'Dağ bekçisi', hp: 165, pow: 21, hiz: 6, zayif: [2, 3], soz: 'Bir gözüm var ama iyi görür.',
    vur: [{ ad: 'Kaya Kıymığı', k: 0.95, not: 'Düz kesik' }, { ad: 'Dağ Devirme', k: 1.9, cd: 2, not: 'En ağır darbe' }, { ad: 'Tek Bakış', k: 1, den: 1, cd: 1, not: 'Dengeyi bir fazla sarsar' }, { ad: 'Kükreme', k: 0.6, hepsi: 1, kendi: ['sevk'], cd: 3, not: 'Herkese vurur, güçlenir' }] },
  nefes: { ad: 'Nefes', is: 'Kandilin soluğu', hp: 90, pow: 22, hiz: 12, zayif: [3], soz: 'Üflemek söndürmek değilmiş. Köz de üflenerek yanar.',
    vur: [{ ad: 'Keskin Esinti', k: 0.7, hepsi: 1, cd: 1, not: 'Tüm düşmanlara' }, { ad: 'Fırtına Yumruğu', k: 1.15, not: 'Güçlü darbe' }, { ad: 'Köz Üfleme', k: 1.1, dot: 'yanik', cd: 1, not: 'Yakar' }, { ad: 'Derin Nefes', k: 0.6, hizlan: 35, cd: 3, not: 'Dostların sırası öne gelir' }] },
};
// Niyet türleri: vur, hepsi, sevk (güçlenir), siper, cagir
export const DUSMAN = {
  guve: { ad: 'Güve', hp: 52, pow: 13, hiz: 11, zayif: [2], direnc: [3], den: 2, ham: [{ ad: 'Kemirme', t: 'vur', k: 1, w: 3 }, { ad: 'Toz Serpme', t: 'vur', k: 0.7, dur: 'urkek', w: 1 }] },
  fare: { ad: 'Fare', hp: 60, pow: 15, hiz: 12, zayif: [1, 3], direnc: [0], den: 3, ham: [{ ad: 'Isırık', t: 'vur', k: 1, w: 3 }, { ad: 'Çifte Isırık', t: 'vur', k: 0.62, n: 2, w: 1 }] },
  igne: { ad: 'İğne', hp: 50, pow: 18, hiz: 14, zayif: [1, 2], direnc: [0], den: 2, ham: [{ ad: 'Batırma', t: 'vur', k: 1, w: 3 }, { ad: 'Dikiş', t: 'vur', k: 0.8, gec: 25, w: 1 }] },
  makas: { ad: 'Makas', hp: 84, pow: 19, hiz: 8, zayif: [1], direnc: [0], den: 3, ham: [{ ad: 'Kırpma', t: 'vur', k: 1.1, w: 2 }, { ad: 'Bilenme', t: 'sevk', w: 1 }] },
  damla: { ad: 'Damla', hp: 78, pow: 15, hiz: 8, zayif: [2, 0], direnc: [1], den: 3, ham: [{ ad: 'Küf Bulaştırma', t: 'vur', k: 0.75, dot: 'zehir', w: 2 }, { ad: 'Islatma', t: 'vur', k: 1, w: 2 }, { ad: 'Yayılma', t: 'siper', w: 1 }] },
  esinti: { ad: 'Esinti', hp: 66, pow: 16, hiz: 15, zayif: [3, 0], direnc: [1], den: 3, ham: [{ ad: 'Savurma', t: 'vur', k: 1, w: 3 }, { ad: 'Uğultu', t: 'hepsi', k: 0.55, w: 1 }] },
  kurum: { ad: 'Kurum', hp: 72, pow: 18, hiz: 10, zayif: [2, 1], direnc: [3], den: 3, ham: [{ ad: 'Karartma', t: 'vur', k: 1, w: 3 }, { ad: 'İs Bulutu', t: 'hepsi', k: 0.55, w: 1 }] },
  // Başlar
  guveana: { ad: 'Güve Ana', bas: 1, hp: 255, pow: 15, hiz: 9, zayif: [2, 0], direnc: [3], den: 5, ham: [{ ad: 'Kanat Fırtınası', t: 'hepsi', k: 0.7, w: 2 }, { ad: 'Koca Isırık', t: 'vur', k: 1.35, w: 2 }, { ad: 'Yavrularını Çağırma', t: 'cagir', kim: 'guve', w: 1 }] },
  kormakas: { ad: 'Kör Makas', bas: 1, hp: 330, pow: 18, hiz: 9, zayif: [1, 3], direnc: [0], den: 6, ham: [{ ad: 'Şak!', t: 'vur', k: 1.5, w: 2 }, { ad: 'Kırpıntı', t: 'vur', k: 0.6, n: 3, w: 2 }, { ad: 'Bilenme', t: 'sevk', w: 1 }] },
  rutubet: { ad: 'Rutubet', bas: 1, hp: 420, pow: 17, hiz: 8, zayif: [2, 3], direnc: [1], den: 6, ham: [{ ad: 'Küf Yağmuru', t: 'hepsi', k: 0.5, dot: 'zehir', w: 2 }, { ad: 'Boğma', t: 'vur', k: 1.4, w: 2 }, { ad: 'Kabarma', t: 'siper', w: 1 }, { ad: 'Damlatma', t: 'cagir', kim: 'damla', w: 1 }] },
  kasirga: { ad: 'Koca Cereyan', bas: 1, hp: 470, pow: 19, hiz: 12, zayif: [3, 0], direnc: [2], den: 7, ham: [{ ad: 'Kapı Çarpması', t: 'vur', k: 1.45, gec: 20, w: 2 }, { ad: 'Bora', t: 'hepsi', k: 0.68, w: 2 }, { ad: 'Hız Toplama', t: 'sevk', w: 1 }] },
  ufleyen: { ad: 'Üfleyen', bas: 1, hp: 620, pow: 21, hiz: 11, zayif: [2, 3], direnc: [0], den: 8, ham: [{ ad: 'Kandile Üfleme', t: 'hepsi', k: 0.72, w: 2 }, { ad: 'Karanlık El', t: 'vur', k: 1.5, w: 2 }, { ad: 'Sus!', t: 'vur', k: 0.9, dur: 'urkek', w: 1 }, { ad: 'İs Çağırma', t: 'cagir', kim: 'kurum', w: 1 }, { ad: 'Soluk Alma', t: 'sevk', w: 1 }] },
};
// İsli tasvir: kahramanın düşman hali
export const isliDusman = id => { const h = KAHRAMAN[id]; return { ad: 'İsli ' + h.ad, isli: id, hp: h.hp * 1.05, pow: h.pow * 0.86, hiz: h.hiz, zayif: h.zayif, direnc: [[2], [0], [1], [3], [1], [3], [1], [2]][Object.keys(KAHRAMAN).indexOf(id)], den: 4, ham: [{ ad: h.vur[0].ad, t: 'vur', k: 1, w: 2 }, { ad: h.vur[1].ad, t: 'vur', k: 1.25, w: 2 }, { ad: 'İse Bürünme', t: 'siper', w: 1 }] }; };

export const PERDE = [
  { ad: 'Han Avlusu', isik: ['#ffe9b0', '#f2a94a'], giris: 'Kervanlar bu handa geceler. Üç gecedir hiç kimse uyanmıyor, sandıklardan kemirme sesi geliyor.',
    dur: [{ t: 'kavga', d: ['guve', 'guve'] }, { t: 'kavga', d: ['fare', '*gumbur'], al: 'gumbur' }, { t: 'yol', d: ['fare', 'guve', 'fare'] }, { t: 'bas', d: ['guveana'] }], son: 'Güve Ana dağılırken kanatlarından bir parça alev düştü. Kandilin ilk alevi sende.' },
  { ad: 'Çarşı', isik: ['#ffdcc0', '#e8836a'], giris: 'Çarşıda herkes birbirine bakıyor ama kimse kimseyi tanımıyor. Terzinin takımları tezgâhtan inmiş, dolaşıyor.',
    dur: [{ t: 'kavga', d: ['igne', 'fare', 'igne'] }, { t: 'kavga', d: ['igne', '*nakis', 'fare'], al: 'nakis' }, { t: 'yol', d: ['makas', 'igne', 'makas'] }, { t: 'bas', d: ['igne', 'kormakas'] }], son: 'Kör Makas ağzını son kez kapattı. İkinci alev, tezgâhın altındaki kutudaydı.' },
  { ad: 'Sazlık', isik: ['#e6f2c4', '#7fb58a'], giris: 'Ay suya düşmüş, çıkamıyor. Burada deri kabarır, boya akar. Kuru kalmaya bak.',
    dur: [{ t: 'kavga', d: ['damla', 'guve', 'damla'] }, { t: 'kavga', d: ['damla', '*sumak', 'guve'], al: 'sumak' }, { t: 'kavga', d: ['fare', '*pul', 'damla'], al: 'pul' }, { t: 'yol', d: ['damla', 'makas', 'damla'] }, { t: 'bas', d: ['rutubet'] }], son: 'Rutubet çekildi, sazlar hışırdadı. Üçüncü alev suyun dibinde sönmeden bekliyormuş.' },
  { ad: 'Rüzgârlı Geçit', isik: ['#dfe6ff', '#8a92d6'], giris: 'Geçitte kapı yok ama kapılar çarpıyor. Kandili koynunda taşı.',
    dur: [{ t: 'kavga', d: ['esinti', 'igne', 'esinti'] }, { t: 'kavga', d: ['esinti', '*tekgoz', 'esinti'], al: 'tekgoz' }, { t: 'yol', d: ['esinti', 'makas', 'esinti'] }, { t: 'bas', d: ['kasirga', 'esinti'] }], son: 'Koca Cereyan bir iç çekişe dönüştü. Dördüncü alev rüzgârın tam ortasındaydı.' },
  { ad: 'Kandil Kulesi', isik: ['#ffd2a6', '#a8473a'], giris: 'Perdenin tepesi. Işık burada başlıyordu. Şimdi her köşeden birinin soluk alıp verdiği duyuluyor.',
    dur: [{ t: 'kavga', d: ['kurum', 'kurum', 'kurum'] }, { t: 'kavga', d: ['*suzul', '*fitil'] }, { t: 'yol', d: ['kurum', 'esinti', 'kurum'] }, { t: 'bas', d: ['ufleyen'], al: 'nefes' }], son: '' },
];
export const ACILIS = [
  'Dünya bir perdedir. Ardında Ulu Kandil yanar, ışığı vurdukça bizler var oluruz.',
  'Bir gece biri kandile üfledi. Alev beşe bölündü, perdeye is çöktü. İse bulanan herkes önce adını, sonra repliğini unuttu.',
  'Sen kandilcinin çırağı Fitil’sin. Yanında cambaz Süzül, elinde yarım bir mum var. Beş perdeyi geçip alevi toplayacaksın.',
  'İsini sildiğin her tasvir adını hatırlar ve kumpanyana katılır. Tek kişilik oyun olmaz.',
];
export const KAPANIS = [
  'Üfleyen dizlerinin üstüne çöktü. İsin altından küçücük bir çocuk yüzü çıktı.',
  '“Ben kandilin nefesiydim,” dedi. “Alevi canlı tutmak için üflerdim. Bir gece fazla üfledim ve korkumdan karanlığa saklandım.”',
  'Fitil beş alevi yan yana koydu. “Köz de üflenerek yanar,” dedi. “Hadi, bu sefer yavaşça.”',
  'Nefes üfledi. Ulu Kandil yandı. Perdedeki herkes kendi adını, sonra birbirinin adını söyledi.',
];
export const TILSIM = {
  zil: { ad: 'Bakır Zil', not: 'Her kavgaya 2 alkışla başlarsın' },
  boncuk: { ad: 'Nazar Boncuğu', not: 'Her tasvirin aldığı ilk vuruş yarıya iner' },
  karanfil: { ad: 'Kuru Karanfil', not: 'Sırası gelen tasvir biraz iyileşir' },
  dugme: { ad: 'Sedef Düğme', not: 'Herkesin canı %12 artar' },
  kulah: { ad: 'Mum Külahı', not: 'Coşku 3 yerine 2 alkış ister' },
  kadife: { ad: 'Kadife Parça', not: 'Savunan tasvir canının onda birini toplar' },
  gulu: { ad: 'Rüzgâr Gülü', not: 'Herkes %10 hızlanır' },
  yama: { ad: 'Yama', not: 'Her kavgada ilk düşen tasvir geri kalkar' },
  tas0: { ad: 'Bileği Taşı', not: 'Kesik vuruşları %20 güçlenir' },
  tas1: { ad: 'Kurşun Ağırlık', not: 'Darbe vuruşları %20 güçlenir' },
  tas2: { ad: 'Ayna Kırığı', not: 'Işık vuruşları %20 güçlenir' },
  tas3: { ad: 'Şeker Kamışı', not: 'Söz vuruşları %20 güçlenir' },
};
// Konak olayları. sonuc: tilsim | bileme | seviye
export const OLAY = [
  { ad: 'Sessiz Berber', m: 'Bir berber aynanın karşısında, boş koltuğu tıraş ediyor. Müşterisinin adını unutmuş ama işini unutmamış.', s: [['Koltuğa otur', 'bileme', 'Usturası hâlâ keskin. Sana bir iki numara gösterdi.'], ['Aynasındaki isi sil', 'tilsim', 'Kendini görünce gülümsedi, cebinden bir şey uzattı.']] },
  { ad: 'Kuyu Başı', m: 'Kuyudan bir ses geliyor: “Bana bir hikâye anlat, sana bir şey vereyim.”', s: [['Doğru bir hikâye anlat', 'tilsim', 'Kova yukarı kendi çıktı. İçinde bir hediye vardı.'], ['Uydur gitsin', 'seviye', 'Kuyu kahkahalarla güldü. Kumpanyanın neşesi yerine geldi.']] },
  { ad: 'Yarım Köprü', m: 'Köprünün yarısı çizilmiş, yarısı unutulmuş. Karşıda bir ışık titriyor.', s: [['Köprüyü sen tamamla', 'seviye', 'Hep birlikte çizdiniz. Artık daha uyumlusunuz.'], ['İp gerip geç', 'bileme', 'Zor yoldan geçince eller ustalaştı.']] },
  { ad: 'Uyuyan Bekçi', m: 'Bekçi ayakta uyuyor. Anahtarlığında tanımadığın bir tılsım sallanıyor.', s: [['Uyandır ve iste', 'tilsim', '“Kaç gecedir kimse benden bir şey istememişti,” deyip verdi.'], ['Yerine nöbet tut', 'seviye', 'Sabaha kadar beklediniz. Kumpanya birbirine alıştı.']] },
  { ad: 'Boyacı Kazanı', m: 'Kazanda her renk var, yalnız siyah yok. Boyacı “Siyahı ben sattım,” diyor, “pişmanım.”', s: [['Renklerini tazele', 'seviye', 'Derileriniz parladı. Herkes kendini daha sağlam hissediyor.'], ['Fırçaları iste', 'bileme', 'İnce fırça, ince vuruş demek.']] },
];
