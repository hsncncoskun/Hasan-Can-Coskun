"""Ses dosyalarından bölümün zaman çizelgesini kurar. SES=<klasör> python zaman.py <bölüm> > b1.json   (TAHMIN=1: ses yoksa tahmini süre)"""
import json, os, re, sys, difflib
from senaryo import BOLUMLER, oku
from resimler import C as PLAN
no = int(sys.argv[1]); ad, L = BOLUMLER[no - 1]; D = os.environ['SES']; FPS = 24; KAP = 2.4 if no < 8 else 5.0
SON = {'dugum': .7, 'soru': .9, 'erken': .3, 'gemi': .3, 'cozdum': 1.6, 'son': 2.2, 'yolda': .8, 'onalti': .6, 'geciktiniz': .7, 'karanlik': .3, 'caldi': .9, 'vestine': .9, 'kapi': .3, 'bayrak': .5, 'mektup': .4, 'isik': .9, 'kurtulus': .5, 'donus': .4, 'herkes': .8, 'soz': .5}; BAS = {'geciktiniz': .5, 'cozdum': .5, 'benithra': .6, 'kesikip': .3, 'mektup': .5}
GEC = {1: 'buz kesikip isik', 2: 'morrigane rihtim meridanegiris kubbeler', 3: 'zahirel ruvianyol kurulus karanlik', 4: 'arsiv kacis tekerlek yolda', 5: 'ilvane sis ithriel kirkgun', 6: 'joruk haldis tokmak herkes', 7: 'ihanet ishket ocak', 8: 'arabalar beyazcizgi bentac kurtulus gemi benithra son'}[no].split()
sade = lambda s: re.sub(r'[^a-zçğıöşü0-9]', '', s.replace('İ', 'i').replace('I', 'ı').lower())
t = 0; C = []
for i, (a, soz) in enumerate(L):
    f = f'{D}/{no}_{i:02d}_{a}'; W = soz.split()
    if os.path.exists(f + '.json'): j = json.load(open(f + '.json')); kel, sure = j['kelime'], j['sure']
    elif os.environ.get('TAHMIN'): sure = len(soz) / 14.5 + .3; kel = []
    else: raise SystemExit('ses yok: ' + f)
    # Metindeki her kelimenin başlangıcı: dinlenen metinle harf harf eşle
    B = ''.join(sade(w) for w in W); hb = []
    for k, s, e in kel:
        q = sade(k); hb += [(c, s + (e - s) * n / max(1, len(q))) for n, c in enumerate(q)]
    es = {}
    for m in difflib.SequenceMatcher(None, B, ''.join(c for c, _ in hb), autojunk=False).get_matching_blocks():
        for n in range(m.size): es[m.a + n] = hb[m.b + n][1]
    es.setdefault(0, .05); es[len(B)] = min(sure, (kel[-1][2] if kel else sure)); K = sorted(es); once = 0; Z = []; p = 0
    def zam(n):
        lo = max(k for k in K if k <= n); hi = min(k for k in K if k >= n)
        return es[lo] if lo == hi else es[lo] + (es[hi] - es[lo]) * (n - lo) / (hi - lo)
    for w in W: s = max(once, zam(p)); p += len(sade(w)); Z.append([w, s, max(s, zam(p))]); once = s
    b = BAS.get(a, .22) + (.3 if a in GEC else 0) + (.5 if i == 0 else 0); s = b + sure + .38 + SON.get(a, 0) + (KAP if i == len(L) - 1 else 0); s = round((t + s) * FPS) / FPS - t
    K2 = [[w, round(x + b, 3), round(y + b, 3)] for w, x, y in Z]
    # Altyazı parçaları: noktalama ve en çok 30 harf
    P = []; q = []
    def uz(v): return len(' '.join(x[0] for x in v))
    for n, w in enumerate(K2):
        if q and uz(q + [w]) > 30: P.append(q); q = []
        q.append(w)
        if re.search(r'[.?!:]$', w[0]) or (w[0].endswith(',') and uz(q) > 13): P.append(q); q = []
    if q: P.append(q)
    n = 1
    while n < len(P):   # tek kelimelik artıkları öncekine ekle
        if len(P[n]) == 1 and not re.search(r'[.?!:]$', P[n - 1][-1][0]) and uz(P[n - 1] + P[n]) <= 36: P[n - 1] += P.pop(n)
        else: n += 1
    C.append({'ad': a, 'bas': round(t, 5), 'sure': round(s, 5), 'ses': f + '.wav', 'sesbas': round(t + b, 4), 'sesson': round(t + b + sure, 4), 'gec': a in GEC, 'plan': [PLAN[a][2], PLAN[a][3], PLAN[a][5] if len(PLAN[a]) > 5 else None], 'kelime': K2, 'parca': [{'m': ' '.join(x[0] for x in v), 'a': v[0][1], 'b': v[-1][2], 'k': [[x[0], x[1]] for x in v]} for v in P]}); t += s
json.dump({'no': f'{no}. BÖLÜM', 'sayi': no, 'ad': ad, 'sonraki': BOLUMLER[no][0] if no < 8 else None, 'fps': FPS, 'en': 1080, 'boy': 1920, 'kapanis': KAP, 'toplam': round(t, 5), 'cekim': C}, sys.stdout, ensure_ascii=False)
