# PROTOTYPE - NOT FOR PRODUCTION
# Her modelin tarifi. Eklemler resimdeki orana göre: x eninde -.5 ile .5, y boyunda 0 ile 1, z heykel ölçüsünde. boy metredir
import numpy as np
KIZIL, KOR, SARI, CAM = (0, .045, .7, .62), (.075, .05, .75, .8), (.145, .05, .72, .85), (.5, .07, .45, .6)
ASAGI = {'kolUL': (.22, -1, .05), 'kolAL': (.1, -1, .22)}
def kisi(kUL, kAL, kuc, bUL, bAL, buc, kalca, govde, bas, yari, **o): return dict(ek=dict(kalca=(0, kalca, 0), govde=(0, govde, 0), bas=(0, bas, 0), kolUL=kUL, kolAL=kAL, bacUL=bUL, bacAL=bAL), uc=dict(kolAL=kuc, bacAL=buc, bas=(0, 1, 0)), yari=yari, hedef=o.pop('hedef', ASAGI), **o)
def _ag(n, **w): a = np.zeros((n, 5)); [a.__setitem__((slice(None), i), v) for i, v in ((int(k[1]), v) for k, v in w.items())]; return a
def kepce_kol(v):   # ön kol: sağ kol, yandaki ikinci kepçe: sol kol
    x, y, z = v.T; on = ((z > .175) & (y > -.02)) | ((y > .195) & (x < .24) & (z > .03)); yan = (x > .215) & (y > .1) & ~on
    return _ag(len(v), k0=yan * 1., k1=on * 1.), [(.18, .2, 0), (.14, .13, .06)] + [(0, 0, 0)] * 4
def orumcek_bacak(v):   # bacaklar iki takım hâlinde sırayla kalkar
    x, y, z = v.T; k = np.clip((np.abs(x) - .1) / .05, 0, 1) * (y < .08); a = (x > 0) ^ (z < .12) ^ (z < -.05); return _ag(len(v), k2=k * a, k3=k * ~a), [(0, 0, 0)] * 2 + [(0, 0, .2)] * 4
T = {
 'isci': kisi((.17, .77, 0), (.3, .66, 0), (.47, .54, 0), (.1, .47, 0), (.14, .28, 0), (.17, .02, .02), .5, .58, .84, dict(govde=.12, bas=.08, omuz=.05, kolU=.05, kolA=.05, bacU=.07, bacA=.07, kalca=.08), boy=1.5, sirt=1.45, ucgen=3600, doku=768, uzak=(1000, 320), met=.12, pur=.62, isik=1.12,
   hedef={'kolUL': (-.1, -.8, .6), 'kolAL': (-.62, .1, .8), 'kolUR': (.12, -.95, .25), 'kolAR': (.45, .12, .9)}),
 'teneke': kisi((.27, .74, 0), (.33, .55, 0), (.45, .3, 0), (.18, .33, 0), (.2, .25, 0), (.24, .03, .03), .4, .5, .9, dict(govde=.24, bas=.2, omuz=.03, kolU=.03, kolA=.035, bacU=.05, bacA=.055, kalca=.07), don=180, boy=1.8, ucgen=3000, uzak=(900, 320), isima=[KIZIL], met=.5, pur=.5),
 'varil': kisi((.25, .83, 0), (.32, .66, 0), (.42, .38, 0), (.13, .4, 0), (.17, .28, 0), (.23, .03, .03), .45, .55, .9, dict(govde=.2, bas=.16, omuz=.05, kolU=.08, kolA=.08, bacU=.07, bacA=.08, kalca=.07), boy=2.45, ucgen=3600, uzak=(1000, 320), isima=[KIZIL], met=.45, pur=.48, isik=1.15),
 'dolap': kisi((.26, .82, 0), (.32, .66, 0), (.44, .42, 0), (.12, .4, 0), (.15, .32, 0), (.22, .03, .03), .48, .58, .9, dict(govde=.22, bas=.2, omuz=.04, kolU=.06, kolA=.06, bacU=.06, bacA=.07, kalca=.06), boy=2.45, ucgen=3600, uzak=(1000, 320), isima=[KIZIL], isik=.84, met=.15, pur=.5),
 'camasirci': kisi((.25, .78, 0), (.32, .63, 0), (.45, .4, 0), (.1, .4, 0), (.15, .31, 0), (.21, .03, .03), .46, .55, .85, dict(govde=.22, bas=.2, omuz=.04, kolU=.055, kolA=.05, bacU=.06, bacA=.07, kalca=.06), boy=2.7, ucgen=3600, uzak=(1000, 320), isima=[KOR], isik=.84, met=.15, pur=.5),
 'tup': kisi((.16, .67, 0), (.28, .57, 0), (.45, .4, 0), (.09, .32, 0), (.14, .23, 0), (.18, .03, .03), .4, .5, .72, dict(govde=.14, bas=.1, omuz=.03, kolU=.03, kolA=.03, bacU=.03, bacA=.035, kalca=.05), boy=2.25, ucgen=2800, uzak=(800, 320), isima=[SARI, KOR], met=.3, pur=.42),
 'taksi': kisi((.28, .82, 0), (.37, .64, 0), (.43, .38, 0), (.13, .5, 0), (.17, .34, 0), (.22, .03, .03), .5, .62, .9, dict(govde=.2, bas=.16, omuz=.06, kolU=.09, kolA=.09, bacU=.08, bacA=.09, kalca=.07), boy=4.2, ucgen=7000, doku=1024, uzak=(1800, 384), met=.25, pur=.42),
 'kral': kisi((.26, .78, 0), (.33, .6, 0), (.42, .38, 0), (.12, .44, 0), (.16, .28, 0), (.2, .03, .03), .48, .58, .84, dict(govde=.18, bas=.08, omuz=.07, kolU=.09, kolA=.1, bacU=.08, bacA=.1, kalca=.08), boy=6.0, ucgen=11000, doku=1024, uzak=0, isima=[KOR, KIZIL], met=.55, pur=.5, isik=1.25),
 'lastik': dict(don=180, boy=1.95, ucgen=3600, uzak=(1000, 320), isima=[KOR, KIZIL], met=.3, pur=.55, isik=1.15),
 'kepce': dict(boy=4.9, ucgen=11000, doku=1024, uzak=0, isima=[KIZIL], met=.3, pur=.5, don=28, agir=kepce_kol), 'orumcek': dict(agir=orumcek_bacak, isik=.82, boy=4.6, ucgen=11000, doku=1024, uzak=0, isima=[KIZIL], met=.35, pur=.48), 'tir': dict(boy=4.6, ucgen=10000, doku=1024, uzak=0, isima=[(0, .03, .85, .8)], met=.4, pur=.35, isik=1.2), 'silindir': dict(boy=4.3, ucgen=10000, doku=1024, uzak=0, isima=[(0, .03, .85, .85)], met=.4, pur=.48, isik=1.1),
 'kamyon': dict(don=180, boy=3.3, ucgen=7000, doku=1024, uzak=0, met=.25, pur=.42),
 'sandik': dict(don=90, boy=1.35, ucgen=1600, doku=512, uzak=(400, 256), isima=[KOR, SARI], met=.3, pur=.55), 'enkaz0': dict(don=90, boy=1.5, ucgen=3200, uzak=(900, 320), met=.35, pur=.5), 'enkaz1': dict(boy=1.9, ucgen=3000, uzak=(900, 320), met=.3, pur=.5),
 **{'sil_' + a: dict(boy=e, eksen=2, don=d, orta=1, ucgen=1500, doku=384, uzak=(260, 192), met=.55, pur=.42, isima=i, kal=78) for a, e, d, i in (('percin', .95, 90, []), ('pompali', .95, -90, []), ('makineli', 1.05, 180, []), ('roket', 1.25, 0, []), ('kaynak', 1.0, -90, [CAM]))},
 'ev_sahil': dict(boy=7.5, ucgen=4200, doku=768, uzak=(1100, 384), met=0, pur=.85), 'ev_bozkir': dict(boy=5.8, ucgen=4200, doku=768, uzak=(1100, 384), met=0, pur=.9), 'ev_dag': dict(boy=7.0, ucgen=4200, doku=768, uzak=(1100, 384), isima=[(.11, .05, .55, .8)], met=0, pur=.85, isi=1.6), 'ev_sehir': dict(boy=19, ucgen=5000, doku=1024, uzak=(1200, 512), isima=[(.1, .06, .35, .6), (.52, .1, .45, .55), (.85, .08, .5, .6)], met=.3, pur=.4, isi=2.2),
 'yigin': dict(boy=5.5, ucgen=4200, doku=768, uzak=(1000, 384), met=.4, pur=.6), 'baca': dict(boy=14, ucgen=5000, doku=768, uzak=(1200, 384), isima=[KOR], met=.35, pur=.6, isi=3), 'kaya': dict(boy=1.9, ucgen=1600, doku=512, uzak=(400, 256), met=0, pur=.95),
 'palmiye': dict(boy=6.6, ucgen=3600, doku=512, uzak=(1000, 320), met=0, pur=.8, isik=1.15), 'cam': dict(boy=7.5, ucgen=3000, doku=512, uzak=(800, 320), met=0, pur=.9, isik=1.1), 'agac': dict(boy=4.8, ucgen=3000, doku=512, uzak=(800, 320), met=0, pur=.9, isik=1.1),
}
# zemin: ışık, doygunluk, kabartma gücü
YER = {'z_asfalt': (1.0, .8, 2.6), 'z_sahil': (1.05, 1.05, 2.6), 'z_kum': (1.1, 1.0, 1.8), 'z_bozkir': (1.05, 1.05, 2.8), 'z_dag': (1.05, .95, 2.2), 'z_sehir': (.95, .9, 2.4), 'z_hurda': (1.05, 1.0, 3.0)}
# gök: ufkun alttan oranı, ışık, doygunluk
GOK = {'g_sahil': (.262, 1.1, .9, 1.06, 1.12, 1.0), 'g_bozkir': (.3, 1.0, 1.05), 'g_dag': (.2, 1.0, 1.05), 'g_sehir': (.3, 1.1, 1.05), 'g_hurda': (.27, 1.1, 1.05)}
