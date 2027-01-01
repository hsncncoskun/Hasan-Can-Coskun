"""guncelle.py sınamaları: python3 -m unittest discover -s nobetci-eczane"""
import json, os, tempfile, unittest
from datetime import datetime
import guncelle as g

def liste(on, ilceler=None, n=2):
    return [{'ad': f'{on} {i} {k} Eczanesi', 'ilce': i, 'adres': 'Adres', 'tel': ['03220000000'], 'konum': None}
            for i in (ilceler or g.HER_GUN) for k in range(n)]

def yedek_html(gunler, ne_zaman='akşamından'):
    s = '<ul><li data-date="2026-12-29"><a href="#">29 Aralık Salı</a></li></ul>'
    for gun, baslik, l in gunler:
        s += f'<div class="active" data-date="{gun}">\n<h2 class="duty">{baslik} {ne_zaman} bir sonraki günün sabahına kadar nöbetçi eczaneler</h2><ul class="media-list">'
        for e in l:
            s += (f'<li class="media"><div class="media-body"><h3><a  href="x.html">{e["ad"]} <span class="label label-info">{e["ilce"]}</span> \n</a>\n</h3>'
                  f'<span class="list-pharmacy-address"><i class="fa" aria-hidden="true"></i> <b>Aladağ</b> Hastanesi Civarı Ptt Yanı</span>'
                  f'<div class="list-actions"><a href="tel:+905055963701" aria-label="ara"><i></i> 0505 596 37 01</a></div></div></li>')
        s += '</ul></div>'
    return s

A, B, C = liste('A'), liste('B'), liste('C')
KAPALI = OSError('HTTP Error 403: Forbidden')

class Yedek(unittest.TestCase):
    def test_gun_gun_okur(self):
        r = g.ayikla_yedek(yedek_html([('2026-12-29', '29 Aralık Salı', A), ('2026-12-30', '30 Aralık Çarşamba', B)]))
        self.assertEqual(sorted(r), ['2026-12-29', '2026-12-30'])
        self.assertEqual(len(r['2026-12-30']), 30)
        e = r['2026-12-30'][0]
        self.assertEqual((e['ad'], e['ilce'], e['adres'], e['tel'], e['konum']),
                         ('B Seyhan 0 Eczanesi', 'Seyhan', 'Aladağ Hastanesi Civarı PTT Yanı', ['05055963701'], None))
    def test_tatil_ve_hafta_sonu_basliklarini_okur(self):
        # Nöbet tatilde "sabahından", cumartesi "gününden" başlıyor; tarih aynı yerde duruyor
        for gun, baslik, ne_zaman in [('2027-01-01', '1 Ocak Cuma', 'sabahından'), ('2027-01-02', '2 Ocak Cumartesi', 'gününden')]:
            with self.subTest(ne_zaman):
                self.assertEqual(sorted(g.ayikla_yedek(yedek_html([(gun, baslik, A)], ne_zaman))), [gun])
    def test_haftanin_gunu_tutmuyorsa_almaz(self):
        self.assertEqual(g.ayikla_yedek(yedek_html([('2027-01-01', '1 Ocak Perşembe', A)])), {})
    def test_basligi_tarihiyle_uyusmayan_gunu_almaz(self):
        r = g.ayikla_yedek(yedek_html([('2026-12-29', '29 Aralık Salı', A), ('2026-12-30', '29 Aralık Salı', B)]))
        self.assertEqual(sorted(r), ['2026-12-29'])
    def test_kisa_ya_da_cok_ilcesi_eksik_gunu_almaz(self):
        r = g.ayikla_yedek(yedek_html([('2026-12-29', '29 Aralık Salı', liste('A', n=1)[:10]),
                                       ('2026-12-30', '30 Aralık Çarşamba', liste('B', ['Seyhan', 'Yüreğir'], 15))]))
        self.assertEqual(r, {})

class Guncelle(unittest.TestCase):
    def kur(self, saat, gunler, oda, yedek=KAPALI, kaynaklar=None):
        def oku(x):
            if isinstance(x, Exception): raise x
            return x
        self.yedek_okundu = False
        def yedek_oku():
            self.yedek_okundu = True
            return oku(yedek)
        return g.guncelle({'gunler': gunler, 'kaynaklar': kaynaklar or {}}, datetime.fromisoformat(saat), lambda: oku(oda), yedek_oku)

    def test_oda_calisiyorsa_yedege_bakmaz(self):
        v = self.kur('2026-12-30T10:00', {'2026-12-29': A}, ('2026-12-30', B), {'2026-12-30': C})
        self.assertEqual(v['gunler']['2026-12-30'], B); self.assertEqual(v['kaynaklar']['2026-12-30'], 'oda')
        self.assertFalse(self.yedek_okundu)
    def test_oda_kapaliysa_yedekten_alir(self):
        v = self.kur('2026-12-30T10:00', {'2026-12-29': A}, KAPALI, {'2026-12-30': B, '2026-12-31': C})
        self.assertEqual(v['gunler'], {'2026-12-29': A, '2026-12-30': B}); self.assertEqual(v['kaynaklar'], {'2026-12-30': 'yedek'})
    def test_oda_sayfasi_bozuksa_yedekten_alir(self):
        v = self.kur('2026-12-30T10:00', {'2026-12-29': A}, ValueError('Sayfada tarih bulunamadı'), {'2026-12-30': B})
        self.assertEqual(v['gunler']['2026-12-30'], B)
    def test_oda_donunce_yedegin_yerine_gecer(self):
        v = self.kur('2026-12-30T10:00', {'2026-12-30': B}, ('2026-12-30', C), kaynaklar={'2026-12-30': 'yedek'})
        self.assertEqual(v['gunler']['2026-12-30'], C); self.assertEqual(v['kaynaklar']['2026-12-30'], 'oda')
    def test_odanin_listesi_varken_yedek_ustune_yazmaz(self):
        v = self.kur('2026-12-30T10:00', {'2026-12-30': B}, KAPALI, {'2026-12-30': C})
        self.assertEqual(v['gunler']['2026-12-30'], B)
    def test_gece_yarisi_eski_listeyi_yeni_gune_yazmaz(self):
        v = self.kur('2026-12-30T00:05', {'2026-12-29': A}, ('2026-12-30', A[1:]))
        self.assertEqual(v['gunler'], {'2026-12-29': A})
    def test_sabah_yeni_liste_gelince_alir(self):
        v = self.kur('2026-12-30T08:08', {'2026-12-29': A}, ('2026-12-30', B))
        self.assertEqual(v['gunler']['2026-12-30'], B)
    def test_onceki_gun_bilinmiyorsa_sabahtan_once_almaz(self):
        self.assertEqual(self.kur('2026-12-30T00:05', {}, ('2026-12-30', A))['gunler'], {})
        self.assertEqual(self.kur('2026-12-30T09:00', {}, ('2026-12-30', A))['gunler'], {'2026-12-30': A})
    def test_kayitli_kopya_gunu_duzeltir(self):
        v = self.kur('2026-12-30T20:00', {'2026-12-28': A, '2026-12-29': list(A)}, KAPALI, {'2026-12-29': B, '2026-12-30': C})
        self.assertEqual(v['gunler'], {'2026-12-28': A, '2026-12-29': B, '2026-12-30': C})
    def test_yedek_de_onceki_gunun_aynisiysa_almaz(self):
        v = self.kur('2026-12-30T10:00', {'2026-12-29': A}, KAPALI, {'2026-12-30': A})
        self.assertEqual(v['gunler'], {'2026-12-29': A})
    def test_ikisi_de_kapaliysa_liste_degismez(self):
        self.assertEqual(self.kur('2026-12-30T10:00', {'2026-12-29': A}, KAPALI)['gunler'], {'2026-12-29': A})
    def test_yedekte_olmayan_ilceyi_yazar(self):
        l = [e for e in B if e['ilce'] != 'Ceyhan']
        self.assertEqual(self.kur('2026-12-30T10:00', {}, KAPALI, {'2026-12-30': l})['eksik'], {'2026-12-30': ['Ceyhan']})
        self.assertEqual(self.kur('2026-12-30T10:00', {}, KAPALI, {'2026-12-30': B})['eksik'], {})
    def test_uc_gun_tutar(self):
        v = self.kur('2026-12-30T10:00', {'2026-12-27': liste('X'), '2026-12-28': liste('Y'), '2026-12-29': A}, ('2026-12-30', B), kaynaklar={'2026-12-27': 'yedek'})
        self.assertEqual(sorted(v['gunler']), ['2026-12-28', '2026-12-29', '2026-12-30']); self.assertEqual(v['kaynaklar'], {'2026-12-30': 'oda'})

if __name__ == '__main__': unittest.main()
