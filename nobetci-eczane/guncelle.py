"""Adana Eczacı Odası nöbet sayfasını okuyup veri.json dosyasını günceller."""
import html, json, os, re, sys, urllib.request
from datetime import date, datetime, timedelta, timezone

URL = 'https://www.adanaeo.org.tr/nobetci-eczaneler'
YOL = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'veri.json')
AYLAR = 'ocak şubat mart nisan mayıs haziran temmuz ağustos eylül ekim kasım aralık'.split()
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

def ulasilamadi(e):
    # Site arada bir yanıt vermiyor; bir sonraki saat yeniden denenir.
    # Öğlene kadar bugünün listesi gelmediyse iş hata verir, GitHub e-posta atar.
    simdi = datetime.now(timezone(timedelta(hours=3)))
    try: var = simdi.date().isoformat() in json.load(open(YOL, encoding='utf-8'))['gunler']
    except FileNotFoundError: var = False
    print('::warning::Siteye ulaşılamadı:', e)
    if simdi.hour >= 12 and not var: sys.exit('Bugünün listesi hâlâ yok')

def main():
    if len(sys.argv) > 1:
        t = open(sys.argv[1], encoding='utf-8').read()
    else:
        r = urllib.request.Request(URL, headers={'User-Agent': 'AdanaNobetciEczane/1.0 (kisisel uygulama)'})
        try: t = urllib.request.urlopen(r, timeout=45).read().decode('utf-8')
        except OSError as e: return ulasilamadi(e)
    gun, liste = ayikla(t)
    try: eski = json.load(open(YOL, encoding='utf-8'))
    except FileNotFoundError: eski = {'gunler': {}}
    gunler = {**eski['gunler'], gun: liste}
    gunler = {g: gunler[g] for g in sorted(gunler)[-3:]}
    with open(YOL, 'w', encoding='utf-8') as f:
        json.dump({'kaynak': URL, 'gunler': gunler}, f, ensure_ascii=False, indent=1)
        f.write('\n')
    print(gun, len(liste), 'eczane')

if __name__ == '__main__': main()
