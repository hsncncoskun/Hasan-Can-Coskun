"""Adana nöbet listesini okuyup veri.json dosyasını günceller.

Asıl kaynak Eczacı Odası. Oda okunamazsa ya da günün listesi hâlâ gelmediyse
liste yedek kaynaktan alınır; Oda yeniden yanıt verince onun listesi geçer."""
import html, json, os, re, sys, urllib.request
from datetime import date, datetime, timedelta, timezone

URL = 'https://www.adanaeo.org.tr/nobetci-eczaneler'
YEDEK = 'https://adana.eczaneleri.org/'
YOL = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'veri.json')
AYLAR = 'ocak şubat mart nisan mayıs haziran temmuz ağustos eylül ekim kasım aralık'.split()
# Oda'nın listesinde her gün nöbetçisi olan ilçeler
HER_GUN = ('Seyhan Çukurova Yüreğir Sarıçam Ceyhan Yumurtalık Pozantı İmamoğlu Kozan Saimbeyli '
           'Karaisalı Aladağ Tufanbeyli Karataş Feke').split()
TR = timezone(timedelta(hours=3))
GUNLER = 'pazartesi salı çarşamba perşembe cuma cumartesi pazar'.split()
KISALTMA = {'asm', 'ptt', 'bim', 'toki', 'tcdd', 'avm', 'thk', 'çeaş'}

def kucuk(s): return s.replace('I', 'ı').replace('İ', 'i').lower()
def buyuk(s): return s.replace('i', 'İ').replace('ı', 'I').upper()

def baslik(s):
    def f(m):
        k = kucuk(m.group())
        if k in ('ve', 'ile') and m.start(): return k
        return buyuk(k) if k in KISALTMA else buyuk(k[0]) + k[1:]
    return re.sub(r"[^\W\d_]+(?:['’][^\W\d_]+)*", f, s)

def metin(s):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s))).strip()

def ayikla(t):
    m = re.search(r'Adana\s+(\d{1,2})\s+(\S+)\s+(\d{4})\s+Bugün\s+Nöbetçi', metin(t))
    if not m: raise ValueError('Sayfada tarih bulunamadı')
    gun = date(int(m[3]), AYLAR.index(kucuk(m[2])) + 1, int(m[1])).isoformat()
    liste = []
    bolumler = re.split(r'<strong>\s*([^<]+?)\s+BUGÜN NÖBETÇİ ECZANELER\s*</strong>', t)
    for ilce, govde in zip(bolumler[1::2], bolumler[2::2]):
        for ad, g in re.findall(r'<h4 class="red"><strong>(.*?)</strong></h4>\s*<p>(.*?)</p>', govde, re.S):
            tel = list(dict.fromkeys(re.sub(r'\D', '', x) for x in re.findall(r'href="tel:([^"]*)"', g)))
            k = re.search(r'maps\?q=\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)', g)
            konum = [float(k[1]), float(k[2])] if k else None
            if konum and not (36.4 < konum[0] < 38.5 and 34.6 < konum[1] < 36.6): konum = None
            liste.append({'ad': baslik(metin(ad)), 'ilce': baslik(metin(ilce)),
                          'adres': baslik(metin(re.split(r'<br', g)[0])),
                          'tel': ['0' + x[-10:] for x in tel if len(x) >= 10], 'konum': konum})
    adet = len(re.findall(r'<h4 class="red"><strong>', t))
    if len(liste) != adet or adet < 8 or not any(e['ilce'] == 'Seyhan' for e in liste):
        raise ValueError(f'Liste eksik görünüyor: {len(liste)}/{adet}')
    return gun, liste

def ayikla_yedek(t):
    """Yedek sayfadaki günler: {gün: liste}. Tarihi ya da içeriği şüpheli gün alınmaz."""
    gunler = {}
    bolumler = re.split(r'<div[^>]*\bdata-date="(\d{4}-\d\d-\d\d)"[^>]*>', t)
    for gun, govde in zip(bolumler[1::2], bolumler[2::2]):
        m = re.search(r'<h2[^>]*>\s*(\d{1,2})\s+(\S+)\s+([^\s<]+)', govde)
        d = date.fromisoformat(gun)
        if not m or (int(m[1]), kucuk(m[2]), kucuk(m[3])) != (d.day, AYLAR[d.month - 1], GUNLER[d.weekday()]): continue
        liste = []
        for b in re.split(r'<li class="media">', govde)[1:]:
            ad = re.search(r'<h3>(.*?)<span class="label[^>]*>(.*?)</span>', b, re.S)
            tel = [re.sub(r'\D', '', x) for x in re.findall(r'href="tel:([^"]*)"', b)]
            adres = [metin(x) for x in re.findall(r'<span class="list-pharmacy-(?:address|body)">(.*?)</span>', b, re.S)]
            if ad: liste.append({'ad': baslik(metin(ad[1])), 'ilce': baslik(metin(ad[2])),
                                 'adres': baslik(', '.join(filter(None, adres))),
                                 'tel': list(dict.fromkeys('0' + x[-10:] for x in tel if len(x) >= 10)), 'konum': None})
        if len(liste) == len(re.findall(r'<h3', govde)) >= 20 and len(eksikler(liste)) <= 3: gunler[gun] = liste
    return gunler

def eksikler(liste):
    var = {e['ilce'] for e in liste}
    return [i for i in HER_GUN if i not in var]

def kopya(a, b):
    """b, a gününün listesi mi? Art arda iki günün listesinde normalde en çok birkaç eczane ortaktır."""
    A, B = ({(kucuk(e['ad']), e['ilce']) for e in x} for x in (a, b))
    return 2 * len(A & B) > min(len(A), len(B))

def gun_ekle(gun, n): return (date.fromisoformat(gun) + timedelta(days=n)).isoformat()

def nobet_gunu(simdi):
    # Sabah 08.30'a kadar bir önceki günün nöbeti sürer (index.html'deki duty ile aynı)
    return (simdi - timedelta(hours=8, minutes=30)).date().isoformat()

def guncelle(eski, simdi, oda_oku, yedek_oku):
    gunler, kaynaklar = {}, dict(eski.get('kaynaklar', {}))
    for g, l in sorted(eski['gunler'].items()):  # önceki günün kopyası olarak kaydedilmiş günü at
        if gun_ekle(g, -1) in gunler and kopya(gunler[gun_ekle(g, -1)], l): print('::warning::Kopya liste silindi:', g); kaynaklar.pop(g, None)
        else: gunler[g] = l
    nobet = nobet_gunu(simdi)

    oda_var = False
    try:
        gun, liste = oda_oku()
        # Oda gece yarısı yeni tarihi yazıyor ama sabaha kadar önceki günün listesini gösteriyor
        onceki = gunler.get(gun_ekle(gun, -1))
        if kopya(onceki, liste) if onceki else gun > nobet: print(gun, 'için Oda henüz yeni listeyi koymamış')
        else: gunler[gun] = liste; kaynaklar[gun] = 'oda'; print(gun, len(liste), 'eczane, Oda')
        oda_var = True
    except (OSError, ValueError) as e: print('::warning::Eczacı Odası okunamadı:', e)

    asil = lambda g: g in gunler and kaynaklar.get(g, 'oda') == 'oda'
    if not asil(nobet) or not oda_var:
        # Bitmiş günün yalnız eksiği tamamlanır, süren ve başlayacak günün yedek listesi yenilenir
        istenen = [g for g in sorted({gun_ekle(nobet, -1), nobet, simdi.date().isoformat()})
                   if not asil(g) and (g >= nobet or g not in gunler)]
        try: yedek = yedek_oku() if istenen else {}
        except (OSError, ValueError) as e: yedek = {}; print('::warning::Yedek kaynak okunamadı:', e)
        for g in istenen:
            onceki = gunler.get(gun_ekle(g, -1))
            if g not in yedek: print(g, 'yedek kaynakta yok ya da eksik'); continue
            if onceki and kopya(onceki, yedek[g]): print(g, 'yedek kaynakta önceki günün aynısı'); continue
            gunler[g] = yedek[g]; kaynaklar[g] = 'yedek'; print(g, len(yedek[g]), 'eczane, yedek kaynak')

    son = sorted(gunler)[-3:]
    kaynaklar = {g: kaynaklar[g] for g in son if g in kaynaklar}
    return {'kaynak': URL, 'yedek': YEDEK, 'kaynaklar': kaynaklar,
            'eksik': {g: x for g in son if kaynaklar.get(g) == 'yedek' and (x := eksikler(gunler[g]))},
            'gunler': {g: gunler[g] for g in son}}

def indir(url):
    r = urllib.request.Request(url, headers={'User-Agent': 'AdanaNobetciEczane/1.0 (kisisel uygulama)'})
    return urllib.request.urlopen(r, timeout=45).read().decode('utf-8')

def main():
    def oda_oku(): return ayikla(open(sys.argv[1], encoding='utf-8').read() if len(sys.argv) > 1 else indir(URL))
    simdi = datetime.now(TR)
    try: eski = json.load(open(YOL, encoding='utf-8'))
    except FileNotFoundError: eski = {'gunler': {}}
    veri = guncelle(eski, simdi, oda_oku, lambda: ayikla_yedek(indir(YEDEK)))
    with open(YOL, 'w', encoding='utf-8') as f:
        json.dump(veri, f, ensure_ascii=False, indent=1)
        f.write('\n')
    # Öğlene kadar günün listesi hiçbir kaynaktan gelmediyse iş hata verir, GitHub e-posta atar
    if simdi.hour >= 12 and nobet_gunu(simdi) not in veri['gunler']: sys.exit('Bugünün listesi hâlâ yok')

if __name__ == '__main__': main()
