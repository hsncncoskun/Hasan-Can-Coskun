// PROTOTYPE - NOT FOR PRODUCTION
// Karşılaşmalar: soru işaretli kapının ardındaki küçük olaylar. Her seçenek: [ad, ne olacağı, iş, koşul?]. İş, sonucu anlatan cümleyi döndürür
import { min, max, tune, rng, sec } from './cekirdek.js';
import { G, iyiles, kutKazan, maxCan } from './dovus.js';
const can = o => Math.round(G.o.maxC * o), kayip = n => { const o = G.o; o.can = max(1, o.can - n); }, akce = n => { G.akce = max(0, G.akce + n); }, oz = n => { const o = G.o; G.oz += n; o.maxC = maxCan(); o.can = max(1, min(o.maxC, o.can + max(0, n))); };
/** A: iniş tarafının verdiği işler {armagan(kadim), damga(), savas(tür), ani()} */
export const OLAY = [
  { id: 'geyik', esya: 'geyik', ad: 'Ak geyik', soz: 'Boynuzları ağaç dalına benzeyen ak bir geyik yolunu kesti. Sırtında bir ok saplı. Gözünü senden ayırmıyor.', sec: A => [
    ['Oku çıkar', `${can(.1)} can kaybedersin, geyik kutunu paylaşır: en yüksek canın 15 artar.`, () => { kayip(can(.1)); oz(15); return 'Geyik ürktü, tekmesi canını yaktı. Sonra alnını alnına dayadı. Göğsünde yeni bir sıcaklık var.'; }],
    ['Uzaktan selam ver', 'Geyik yolu gösterir: 20 kut.', () => { kutKazan(20); return 'Geyik başını eğdi ve karanlığa yürüdü. Ayak izlerinde ışık kaldı.'; }]] },
  { id: 'kuyu', esya: 'kupa', ad: 'Fısıldayan küp', soz: 'Toprağa gömülü bir küpün içinden sesler geliyor. Biri "elini uzat" diyor. Bir başkası "sakın" diyor.', sec: A => [
    ['Elini uzat', 'Ya kadim bir armağan bulursun ya da ısırılırsın.', () => { if (rng() < .6) { A.armagan(1); return 'Elin sıcak bir şeye değdi. Küp içini çekti, sesler sustu.'; } kayip(can(.22)); return '"Sakın demiştim," dedi küp. Parmakların uyuştu.'; }],
    ['Akçe at', '15 akçe verirsin, canının üçte biri yenilenir.', () => { akce(-15); iyiles(can(.33)); return 'Küp şıngırdadı, geğirdi ve sana ılık bir buhar üfledi.'; }, () => G.akce >= 15],
    ['Geç git', 'Hiçbir şey olmaz.', () => 'Arkandan "akıllıymış" diyen bir ses duydun.']] },
  { id: 'aldede', esya: 'balbal', ad: 'Uyuyan taş', soz: 'Bir dikilitaş horluyor. Göğsünde kazınmış bir kılıç var. Uyandırırsan ne yapacağı belli olmaz.', sec: A => [
    ['Silahını taşa sür', 'Silahın yeni bir damga taşır, ama taş uyanır ve seni sınar.', () => { A.damga(); A.savas(); return 'Taşın gözleri açıldı. "Keskinleştin mi? Göster bakalım."'; }, () => A.damgaVar()],
    ['Üstünü ört', 'Bütün düşmanlara karşı biraz daha keskin olursun: iki AL gücü.', () => { G.al += 2; return 'Kuşağının ucuyla tozunu sildin. Taş uykusunda gülümsedi.'; }]] },
  { id: 'cocuk', esya: 'davul', ad: 'Ağlayan davul', soz: 'Derisi yırtık küçük bir davul kendi kendine çalıyor. Ritmi Ayça\'nın topuk vuruşlarına benziyor.', sec: A => [
    ['Ritme eşlik et', 'Canının dörtte biri yenilenir.', () => { iyiles(can(.25)); return 'Ayağını yere vurdun. Bir an için göldeki o kışa döndün.'; }],
    ['Derisini onar', '20 akçe verirsin, kartları iki kez daha yeniden çekebilirsin.', () => { akce(-20); G.cark += 2; return 'Davul neşelendi. Kısmetin de öyle.'; }, () => G.akce >= 20]] },
  { id: 'terazi', esya: 'hazine', ad: 'Unutulmuş sandık', soz: 'Üstünde Temir Kağan\'ın mührü olan bir sandık. Altında küçük bir yazı: "Alan öder."', sec: A => [
    ['Sandığı aç', '60 akçe kazanırsın, ama yanında bekçileri var.', () => { akce(60); A.savas(); return 'Mühür kırılınca duvarlardan gölgeler indi.'; }],
    ['Kapağına akçe bırak', '10 akçe verirsin, en yüksek canın 10 artar.', () => { akce(-10); oz(10); return 'Sandık memnun bir gıcırtı çıkardı. "Dürüst," diye fısıldadı.'; }, () => G.akce >= 10],
    ['Dokunma', 'Hiçbir şey olmaz.', () => 'Mühür sana göz kırptı. Belki de yanıldın.']] },
  { id: 'sarmasik', esya: 'kok', ad: 'Konuşan kök', soz: 'Ulukayın\'ın ince bir kökü buraya kadar uzanmış. Ucunda iki tomurcuk var. "Birini kopar," diyor, "ikisini koparırsan kururum."', sec: A => [
    ['Ak tomurcuğu kopar', 'Canının yarısı yenilenir.', () => { iyiles(can(.5)); return 'Tomurcuk avucunda açıldı. Süt gibi kokuyordu.'; }],
    ['Kızıl tomurcuğu kopar', 'Üç AL gücü kazanırsın.', () => { G.al += 3; return 'Silahın ısındı. Kök acıyla büzüldü ama kızmadı.'; }],
    ['İkisini de bırak', '35 kut kazanırsın.', () => { kutKazan(35); return '"Sabır da bir meyvedir," dedi kök. Yukarıda ağaç hafifçe parladı.'; }]] },
  { id: 'ayna', esya: 'buzdik', ad: 'Buz ayna', soz: 'Buzda kendi yansımanı görüyorsun. O silahını sol elinde tutuyor ve senden biraz daha yorgun.', sec: A => [
    ['Kendinle dövüş', 'Kazanırsan kadim bir armağan alırsın.', () => { A.savas('golge'); A.sonra(() => A.armagan(1)); return 'Yansıman buzdan dışarı adım attı.'; }],
    ['Başını salla', 'O da sallar: canının beşte biri yenilenir.', () => { iyiles(can(.2)); return 'İkiniz de aynı anda rahatladınız.'; }]] },
  { id: 'kumar', esya: 'kaide', ad: 'Aşık oyuncuları', soz: 'İki Çor köşede aşık kemiği atıyor. Seni görünce kaçmak yerine yer açtılar. Biri "yirmi akçe" diye tısladı.', sec: A => [
    ['Oyna', '20 akçe koyarsın. Yarı yarıya ihtimalle 60 akçe alırsın.', () => { akce(-20); if (rng() < .5) { akce(60); return 'Kemikler dik durdu. Çorlar birbirini suçlamaya başladı.'; } return 'Kemikler yattı. Çorlar gülerken yuvarlandı.'; }, () => G.akce >= 20],
    ['Kemiklerini kap', '30 akçe kazanırsın, ama arkadaşlarını çağırırlar.', () => { akce(30); A.savas('cor'); return '"Hile!" diye bağırdılar. İlk kez haklıydılar.'; }],
    ['Kolay gelsin de', 'Hiçbir şey olmaz.', () => 'Çorlar şaşkınlıktan bir el karıştırdı.']] },
  { id: 'fener', esya: 'ates', ad: 'Sönmek üzere bir ateş', soz: 'Birinin yaktığı küçük bir ocak. Yanında turkuaz bir iplik düğümlenmiş. Ayça burada dinlenmiş olmalı.', sec: A => [
    ['Ateşi besle', 'Bir AL gücü verirsin, en yüksek canın 20 artar.', () => { G.al = max(0, G.al - 1); oz(20); return 'Ateş yeniden canlandı. İpliği bileğine bağladın.'; }, () => G.al >= 1],
    ['Isın', 'Canının üçte biri yenilenir.', () => { iyiles(can(.33)); return 'Gözlerini kapadın. Bir masalın ortası gibi bir an.'; }]] },
  { id: 'borc', esya: 'balbal', ad: 'Körmös kâtibi', soz: 'Boş bir cüppe, önünde upuzun bir liste. "Adın burada çok geçiyor," diyor. "İstersen birkaçını silerim. Karşılığı olur."', sec: A => [
    ['Pazarlık et', 'En yüksek canın 15 azalır, kadim bir armağan alırsın.', () => { oz(-15); A.armagan(1); return 'Kâtip bir satır karaladı. İçinden bir şey eksildi, eline bir şey kondu.'; }, () => G.o.maxC > 70],
    ['Listeyi yak', '40 kut kazanırsın, ama kâtip arkadaşlarını çağırır.', () => { kutKazan(40); A.savas('kormos'); return 'Liste alev aldı. Kâtip çok uzun, çok kuru bir çığlık attı.'; }],
    ['Teşekkür et', 'Hiçbir şey olmaz.', () => 'Kâtip hayatında ilk kez teşekkür duydu. Not aldı.']] },
  { id: 'merhem', esya: 'kupa', ad: 'Umay\'ın sütü', soz: 'Kırık bir kâsede hâlâ ılık süt var. Bir yudumluk. Kâsenin dibinde Umay Ana\'nın kanat damgası.', sec: A => [
    ['İç', 'Canın tamamen yenilenir.', () => { iyiles(G.o.maxC); return 'Bütün yaraların aynı anda unutuldu.'; }],
    ['Yere dök', 'Yer Ana içer: en yüksek canın 25 artar, ama canının beşte biri gider.', () => { oz(25); kayip(can(.2) + 25); return 'Toprak titredi, dizlerin çözüldü. Kalktığında daha ağırdın.'; }]] },
  { id: 'izler', esya: 'kemik', ad: 'Küçük ayak izleri', soz: 'Tozun üstünde iki çift ayak izi. Biri çocuk ayağı, seke seke gitmiş. Öteki sana ait. Buradan daha önce geçtin.', sec: A => [
    ['İzleri takip et', 'Bir armağan bulursun.', () => { A.armagan(0); return 'İzler duvarda bitti. Duvarın dibinde biri senin için bir şey bırakmış.'; }],
    ['Kendi izine bas', 'Nerede düştüğünü hatırlarsın: bir AL gücü ve 15 akçe.', () => { G.al += 1; akce(15); return 'Geçen sefer cebinden düşen akçeler hâlâ oradaydı.'; }]] },
];
