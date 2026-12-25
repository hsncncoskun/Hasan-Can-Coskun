// PROTOTYPE - NOT FOR PRODUCTION
// Kök evindeki konuşmalar. kosul: k = kayıt; bir kez görülen satırların kimliği kayit.gorulen'e yazılır
export const GIRIS = [['umay', 'Uyan Aybars. Erlik Han kardeşin Ayça\'nın kutunu, yani canını çaldı. Onu dokuz kapının ardında saklıyor.'], ['umay', 'Köklere bırakılmış dört silahtan birini al ve kapıdan in. Düşersen korkma, Ulukayın seni yine buraya getirir.']];
export const SOZ = [
  // Zafer
  { id: 'ayca1', kim: 'umay', k: k => k.zafer === 1, s: [['ayca', 'Ağabey! Karanlıkta hep senin ayak seslerini saydım.'], ['aybars', 'Dokuz kapı saydım ben de. Sonunda bir tane ışık vardı.'], ['umay', 'Erlik ölmez Aybars, yalnızca çekilir. Aşağıda başka kutlar da bekliyor. İstersen onlar için de in.']] },
  { id: 'ayca2', kim: 'umay', k: k => k.zafer >= 2, s: [['ayca', 'Bugün kim için iniyorsun?'], ['aybars', 'Adını bilmediğim biri için.'], ['ayca', 'O zaman adını sor da gel.']] },
  // Kimin öldürdüğüne göre
  { id: 'o_cor', kim: 'umay', k: k => k.sonOlum === 'cor', s: [['umay', 'Çorlar küçük diye gülme. Atlamadan önce yere çömelirler. O an yana kaçın.']] },
  { id: 'o_yek', kim: 'kam', k: k => k.sonOlum === 'yek', s: [['kam', 'Yek yayını gerince yerde kızıl bir çizgi belirir. Üstünde durma. Ya da oku tam zamanında karşıla, sahibine geri gitsin.']] },
  { id: 'o_al', kim: 'umay', k: k => k.sonOlum === 'al', s: [['umay', 'Al Karısı üç kez pençe atar, sonra soluklanır. Sen üçüncüden sonra vur.']] },
  { id: 'o_arcura', kim: 'kam', k: k => k.sonOlum === 'arcura', s: [['kam', 'Arçura kalkanını önünde tutar. Arkasına dolan ya da vurmasını bekle. Kolunu indirdiği an açıktır.']] },
  { id: 'o_kormos', kim: 'kam', k: k => k.sonOlum === 'kormos', s: [['kam', 'Körmös mührünü bastığın yere koyar. Durmazsan sana değmez.']] },
  { id: 'o_tepegoz', kim: 'kam', k: k => k.sonOlum === 'tepegoz', s: [['kam', 'Tepegöz koşmaya başlayınca durmayı bilmez. Arkanda duvar varken yana çekil. Gerisini duvar halleder.']] },
  { id: 'o_erlik', kim: 'umay', k: k => k.sonOlum === 'erlik', s: [['umay', 'Erlik\'in yüzünü gördün ve yine buradasın. Bundan sonra o da senden çekinecek.'], ['aybars', 'Kürelerini gördüm. Karşılanabiliyorlar.'], ['umay', 'Öyleyse kendi karanlığını ona geri ver.']] },
  // İlerleme
  { id: 'ilk_kam', kim: 'kam', k: k => 1, s: [['kam', 'Ha, geldin demek. Ben Kam Ata. Davulum bir gözümden daha iyi görür.'], ['kam', 'Aşağıda bir düşmanı sersemlettiğinde iki yolun var. Canını alırsan silahın o iniş boyunca keskinleşir. Salarsan Ulukayın büyür.']] },
  { id: 'agac', kim: 'umay', k: k => k.kut >= 15 && !Object.keys(k.dal).length, s: [['umay', 'Saldığın kutlar köklere ulaştı. Ulukayın\'a yaklaş, hangi dalı büyüteceğini sen seç.']] },
  { id: 'agac2', kim: 'kam', k: k => Object.values(k.dal).reduce((a, b) => a + b, 0) >= 5, s: [['kam', 'Ağaç kalınlaşmış. Sen de öyle. Aynaya bakmıyorsun ama ben görüyorum.']] },
  { id: 'demir', kim: 'umay', k: k => k.enDerin >= 4, s: [['umay', 'Demir Ova\'ya vardın. Orada toprak bile paslıdır. Erlik\'in ocağı o ovanın altında yanar.']] },
  { id: 'tepe', kim: 'kam', k: k => k.enDerin >= 5, s: [['kam', 'Beşinci kapıda kimin beklediğini biliyorum. Anasını da tanırdım. O da tek gözle bakardı insana.']] },
  { id: 'saray', kim: 'umay', k: k => k.enDerin >= 7, s: [['umay', 'Kara Saray\'ın taşları konuşur derler. Duyduklarına inanma. Ayça\'nın sesini kullanabilirler.']] },
  { id: 'kap8', kim: 'kam', k: k => k.enDerin >= 8, s: [['kam', 'Sekizinci kapıyı geçen son kişi bendim. Gençtim. Dokuzuncuyu açmadan geri döndüm. Sen dönme.']] },
  { id: 'olum5', kim: 'kam', k: k => k.olum >= 5, s: [['kam', 'Beş kez öldün. Beş kez kalktın. Hesap hâlâ senden yana.']] },
  { id: 'olum10', kim: 'umay', k: k => k.olum >= 10, s: [['umay', 'On kez uyandırdım seni. On birincide de yoruldum demem.']] },
  // Her zaman
  ...[['u1', 'umay', 'Ayça küçükken bu ağaca tırmanırdı. En üst dalda hâlâ bir kurdele vardır.'], ['u2', 'umay', 'Kut, insanın içindeki sıcaklıktır. Çalınabilir ama sönmez.'], ['u3', 'umay', 'Ağır vuruşların düşmanı duvara savurursa duvar da senden yana dövüşür.'], ['u4', 'umay', 'Kaçınırken sana hiçbir şey değemez. Yer dalgasının içinden bile geçersin.'], ['u5', 'umay', 'Erlik eskiden göğün oğluydu. Kıskançlık onu bir adım aşağı indirdi, sonra bir adım daha.'], ['u6', 'umay', 'Dinlen biraz. Yeraltı bir yere kaçmaz.'],
    ['k1', 'kam', 'Karşılamak cesaret işidir. Vuruş inerken bekle, tam değecekken kaldır silahını.'], ['k2', 'kam', 'Balta sabırlıya, kılıç aceleciye yakışır. Kargı uzağı sever, yay korkağı. Alınma, ben de yay kullanırdım.'], ['k3', 'kam', 'Davulumdaki geyik her gece bir adım yürür. Bir gün o da iner aşağı.'], ['k4', 'kam', 'Tanrıların armağanı iyidir. Ama aynı tanrıdan iki kez almak, iki tanrıdan birer kez almaya benzemez.'], ['k5', 'kam', 'Gücün dolunca özel vuruşu bekletme. Mezara enerjiyle gidilmez.'], ['k6', 'kam', 'Kapının üstündeki simgeye bak. Hangi yolun ne vereceğini söyler.']].map(([id, kim, s]) => ({ id, kim, k: () => 1, s: [[kim, s]], hep: 1 })),
];
export const OLUM = ['Kökler seni çağırıyor.', 'Bu son değil.', 'Ulukayın adını unutmadı.', 'Kapılar yeniden kapandı. Sen yeniden açacaksın.', 'Ayça hâlâ bekliyor.'];
export const SON = { al: 'Erlik\'in demirini söktün. Kardeşinin kutu avucunda, sıcacık.', sal: 'Erlik\'i karanlığına saldın. Kardeşinin kutu ışığa doğru yükseldi.' };
