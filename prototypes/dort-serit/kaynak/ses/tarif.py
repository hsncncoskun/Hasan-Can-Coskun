# PROTOTYPE - NOT FOR PRODUCTION
# Ses tarifleri: ad > çeşitler > katmanlar. Katman: kayıt adı ya da (ad, {g: dB, t: sn, h: hız, hp, lp: Hz, son: sn}). _ ile başlayanlar calgi.py'de hesaplanır
SES = {
  'a_percin': [[('522529_0', dict(h=h, son=.13, hp=120)), ('333610_0', dict(h=1.3, son=.06, g=-9)), ('614062_0', dict(h=1.8, son=.09, g=-13, hp=600)), ('163455_0', dict(h=1.25, son=.24, g=-4))] for h in (1.1, 1.18, 1.04)],
  'a_pompali': [[('522284_0', dict(h=1.05, son=.42)), ('163455_0', dict(h=.95, son=.3, g=-5))], [('184418_0', dict(h=1, son=.42)), ('163455_0', dict(h=1.05, son=.3, g=-6))]],
  'a_makineli': [[('67584_0', dict(h=h, son=.1, hp=110)), ('482122_0', dict(h=1.1, son=.08, g=-8)), ('163455_0', dict(h=1.55, son=.16, g=-6))] for h in (1.0, 1.1, 1.16)],
  'a_roket': [[('162402_0', dict(h=.8, son=.5)), ('540068_0', dict(h=1.5, son=.7, g=-6))], [('162401_0', dict(h=.8, son=.5)), ('67544_0', dict(h=1.5, son=.7, g=-6))]],
  'a_kaynak': [[('466831_0', dict(h=1.3, son=.14, g=-3)), ('512471_0', dict(h=.8, son=.12, g=-4))], [('466831_1', dict(h=1.35, son=.14, g=-3)), ('393066_0', dict(h=1.1, son=.12, g=-5))]],
  'isabet': [[('522510_0', dict(h=1.25, son=.16))], [('522507_0', dict(h=1.15, son=.15))], [('482617_0', dict(h=.8, son=.12))]],
  'levha': [[('578789_0', dict(h=1.5, son=.3)), ('592042_0', dict(h=.9, son=.14, g=-9))], [('578789_0', dict(h=1.65, son=.28)), ('592042_0', dict(h=1, son=.12, g=-9))]],
  'kir': [[('530486_0', dict(h=1.7, son=.28)), ('592042_0', dict(h=1.1, son=.25, g=-5)), ('418487_0', dict(h=1.3, g=-9, t=.05))], [('614062_0', dict(h=1.6, son=.3)), ('462305_0', dict(h=1.2, g=-7, t=.04))], [('245714_0', dict(h=1.6, son=.35)), ('418487_1', dict(h=1.4, g=-9, t=.05))]],
  'kir2': [[('530486_0', dict(h=1.05, son=.7)), ('614062_0', dict(h=.95, son=.8, g=-3)), ('515359_0', dict(h=1.1, g=-8, t=.12))], [('245714_0', dict(h=1, son=.9)), ('569406_0', dict(h=.9, son=.6)), ('462305_0', dict(h=.9, g=-9, t=.15))]],
  'buyuk': [[('569406_0', dict(h=.7)), ('614062_0', dict(h=.6)), ('67465_0', dict(h=.8, g=-1)), ('245714_0', dict(h=.75, t=.12, g=-3)), ('515359_0', dict(h=.9, t=.3, g=-8))]],
  'patla': [[('500795_0', dict(h=1.05, son=1.8)), ('67465_0', dict(h=.9, g=-3)), ('614062_0', dict(h=.8, son=.5, g=-10))], [('83213_0', dict(h=1.1, son=1.7, hp=60)), ('67465_0', dict(h=1.05, g=-2)), ('542024_0', dict(h=1.1, son=1.2, g=-5))]],
  'patlaK': [[('67465_0', dict(h=1.3, son=.4)), ('83204_0', dict(h=1.5, son=.5, g=-6))], [('67465_0', dict(h=1.15, son=.42)), ('83207_0', dict(h=1.8, son=.5, g=-6, hp=80))]],
  'darbe': [[('359141_0', dict(h=.8)), ('83207_0', dict(h=1.2, son=1.3)), ('569406_0', dict(h=.55, g=-2)), ('245714_0', dict(h=.6, g=-7, t=.05))]],
  'silah': [[('386315_0', dict(h=1)), ('495237_0', dict(h=.9, t=.3, g=-3))]], 'kur': [[('386209_0', dict(h=1)), ('592042_0', dict(h=.8, t=.42, g=-6, son=.5))], [('386315_0', dict(h=1.1)), ('592042_0', dict(h=.9, t=.4, g=-6, son=.5))]],
  'kilit': [[('592042_0', dict(h=.7)), ('495237_0', dict(h=.7, g=-4)), ('_dondu', dict(t=.08, g=-4))]], 'kalkan': [[('592042_0', dict(h=.55, son=.9)), ('_kalkan', dict(g=-2))]],
  'kayip': [[('530486_0', dict(h=.8, son=.4, lp=1400)), ('_kayip', dict(g=-3))], [('614062_0', dict(h=.7, son=.4, lp=1400)), ('_kayip', dict(g=-3, h=.94))]],
  'yildirim': [[('136542_0', dict(h=1.2, son=.3))], [('531421_0', dict(h=1.2, son=.28))], [('393066_0', dict(h=.9, son=.3))]], 'firlat': [[('162401_0', dict(h=.65)), ('588963_0', dict(h=.8, g=-9))]],
  'korna': [[('131930_0', dict(h=.8)), ('537583_0', dict(h=1, son=1.5, g=-1))]], 'motor': [[('_motor', {})]], 'siren': [[('_siren', {}), ('625526_0', dict(h=.8, g=-3))]], 'uyari': [[('_uyari', {})]],
  'somun': [[('_somun', {}), ('333610_0', dict(h=1.6, son=.08, g=-10))]], 'arti': [[('_arti', {})]], 'eksi': [[('_eksi', {})]], 'guc': [[('_guc', {}), ('589065_0', dict(h=1, g=-10))]], 'dondu': [[('_dondu', {})]], 'dolu': [[('_dolu', {})]], 'zafer': [[('_zafer', {})]], 'bitti': [[('_bitti', {})]],
  'dugme': [[('333610_0', dict(h=.9, son=.14)), ('578789_0', dict(h=1.8, son=.12, g=-8))]], 'bos': [[('495237_0', dict(h=.7, son=.2, lp=3000))]],
}
DEGME = {'a_percin', 'a_makineli', 'isabet', 'levha', 'kir', 'patlaK', 'darbe', 'dugme', 'a_kaynak'}
DUZEY = dict(a_percin=-22, a_pompali=-20, a_makineli=-23, a_roket=-20, a_kaynak=-23, isabet=-30, levha=-27, kir=-23, kir2=-19, buyuk=-14, patla=-13, patlaK=-19, darbe=-12, silah=-18, kur=-18, kilit=-17, kalkan=-17, kayip=-17, yildirim=-25, firlat=-20, korna=-13, motor=-20, siren=-16, uyari=-20, somun=-25, arti=-18, eksi=-18, guc=-16, dondu=-19, dolu=-18, zafer=-15, bitti=-17, dugme=-23, bos=-24)
