# PROTOTYPE - NOT FOR PRODUCTION
# Ses tarifleri: ad > çeşitler > katmanlar. Katman: kayıt adı ya da (ad, {g: dB, t: sn, h: hız, hp, lp: Hz, son: sn}). _ ile başlayanlar calgi.py'de hesaplanır
SES = {
  'dugme': [[('104000_1', dict(h=1.5, son=.12))]],
  'vinc': [[('338213_3', dict(h=.8, g=-4)), ('407322_1', dict(h=1.25, g=-9, son=.35))], [('338213_3', dict(h=.72, g=-4)), ('407322_0', dict(h=1.3, g=-9, son=.3))]],
  'birak': [[('182821_1', dict(h=.8, son=.22, g=-5)), ('407322_0', dict(h=1.5, son=.2))], [('182821_1', dict(h=.7, son=.22, g=-5)), ('407322_1', dict(h=1.6, son=.2))]],
  'dusus': [[('351256_0', dict(h=1.9, son=.5, hp=160))], [('391447_0', dict(h=.8, son=.5, hp=140))]],
  'otur': [[('395324_0', dict(h=.8, lp=900, g=3)), ('465807_0', dict(h=1.15, g=-3, son=.4)), ('395282_1', dict(h=.62, g=-2))],
           [('395324_0', dict(h=.72, lp=900, g=3)), ('522922_0', dict(h=1.1, g=-3, son=.4)), ('395282_2', dict(h=.6, g=-2))],
           [('395324_0', dict(h=.86, lp=900, g=3)), ('512243_0', dict(h=.9, g=-4, son=.35)), ('104000_1', dict(h=.6, g=-3))]],
  'kiremit': [[('569504_0', dict(h=1.7, hp=700, son=.3)), ('395282_1', dict(h=1.7, t=.05, g=-6)), ('395282_2', dict(h=1.95, t=.11, g=-9))], [('569500_0', dict(h=1.8, hp=700, son=.35)), ('395282_2', dict(h=1.6, t=.06, g=-6)), ('104000_1', dict(h=1.9, t=.13, g=-9, son=.1))]],
  'gicir': [[('490556_0', dict(h=.62, son=1.0, g=0)), ('449522_1', dict(h=.7, t=.3, g=-7))], [('490556_0', dict(h=.52, son=1.1, bas=.5)), ('338213_3', dict(h=.5, t=.1, g=-3))]],
  'kacti': [[('_kaydir', {})]],
  'cokus': [[('155934_0', dict(h=.9)), ('449522_1', dict(h=.75, g=-2)), ('512243_2', dict(h=.8, t=.08, g=-3)), ('578487_1', dict(h=.9, t=.16, g=-6))], [('155934_5', dict(h=.95)), ('449522_1', dict(h=.65, g=-2, t=.05)), ('569499_0', dict(h=.9, t=.1, g=-4))]],
  'yere': [[('512243_2', dict(h=.7)), ('395324_0', dict(h=.6, lp=600, g=3)), ('449522_1', dict(h=.9, t=.04, g=-4)), ('203375_0', dict(h=.9, t=.06, g=-13)), ('569499_0', dict(h=.85, t=.1, g=-5))]],
  'tam': [[('_can', {})]], 'can': [[('_yuksel', {})]], 'meydan': [[('_meydan', {})]], 'rekor': [[('_rekor', {})]], 'bitti': [[('_bitti', {})]],
}
DEGME = {'otur', 'birak', 'dugme', 'yere', 'cokus', 'kiremit'}
DUZEY = dict(dugme=-22, vinc=-31, birak=-22, dusus=-25, otur=-14, kiremit=-24, gicir=-23, kacti=-20, cokus=-14, yere=-13, tam=-18, can=-18, meydan=-16, rekor=-16, bitti=-18)
