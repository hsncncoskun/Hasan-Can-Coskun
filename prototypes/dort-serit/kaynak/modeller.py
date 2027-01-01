# PROTOTYPE - NOT FOR PRODUCTION
"""Bütün modeller Blender'da koddan çizilir: python modeller.py varlik.bin [yalnız şu modeller]   (evler.py: Bir Kat Daha'nın evleri ve parça takımı)"""
import evler as E, sys, os, json, struct, pickle, tempfile, traceback, numpy as np, bpy
def paketle(ad, m):
    buyuk = ad.startswith(('z_', 'yol', 'tepe', 'kule', 'bulut')); tb = None if ad.startswith(('z_', 'yol', 'tepe', 'bulut', 'levha', 'sil_', 'teker', 'somun')) or ad.split('_')[-1] in ('k', 'b', 'a', 't') or 'bacak' in ad else 0
    P, N, C, I = m.cikis(tb, uz=.5 if ad.startswith('sil_') else .8 if not buyuk else 2.2, guc=.35 if ad.startswith(('z_', 'yol')) else .5 if ad.startswith('bulut') else .72); n = len(P); assert n < 65536, ad
    B = np.zeros(n, dtype=[('p', '<i2', 4), ('n', 'i1', 4), ('c', 'u1', 4)]); k = 1000 if np.abs(P).max() < 32 else 800; B['p'][:, :3] = np.round(P * k); B['n'][:, :3] = np.round(np.clip(N, -1, 1) * 127); B['c'] = np.round(np.clip(C, 0, 1) * 255); ix = I.astype('<u2').tobytes(); ix += b'\0' * (-len(ix) % 4)
    J = E.hafif(P, N, C, I, .3 if ad.startswith('kule') else .2 if ad.startswith('ev_') else .15 if ad[:5] in ('yigin', 'fabri') else .06 if len(I) < 4000 else .09) if not ad.startswith(('z_', 'yol', 'tepe', 'bulut')) else I[:0]; jx = J.astype('<u2').tobytes(); jx += b'\0' * (-len(jx) % 4); return B.tobytes(), ix, jx, n, I.size, J.size, k
def main():
    bpy.ops.wm.read_factory_settings(use_empty=True); cik, yalniz = sys.argv[1], set(sys.argv[2:]) or set('bariyer gantri levha kemer koni somun semsiye tekne turbin turbin_k saman lamba reklam0 reklam1 teker'.split())   # ötekilerin yerini dokulu heykeller aldı (heykel/)
    import figur, cevre
    L = {}; L.update(figur.hepsi()); L.update(cevre.hepsi()); E.evleri_yap(); E.agaclar()
    def birles(ad):   # ev + çatısı tek model
        m = E.Model(); m.p = list(E.CIKTI[ad][0].p); e = E.EV[ad]; q = ad + '_k'; c = ad + '_c'
        if q in E.CIKTI:
            for V, N, I, C in E.CIKTI[q][0].p: m.p.append((V + np.array([0, 0, e['h'] if 'h' in e else 0], 'f4'), N, I, C))
        if c in E.CIKTI:
            for s in (1, -1):
                for V, N, I, C in E.CIKTI[c][0].p:
                    K = np.array([s, s, 1], 'f4'); m.p.append((V * K + np.array([0, 0, e['h']], 'f4'), N * K, I, C))
        return m
    for a in ('sahil', 'bakkal', 'cumbali', 'yayla', 'tas', 'apartman'): L['ev_' + a] = birles(a)
    for a in ('agac', 'servi'): L[a] = E.CIKTI[a][0]
    bas, par, o, tt = {'m': {}}, [], 0, 0; L = {k: m for k, m in L.items() if not yalniz or k in yalniz}; AD = sorted(L, key=lambda k: -sum(len(p[0]) for p in L[k].p)); N_ = 4; td = tempfile.mkdtemp(); pid = []
    for i in range(N_):   # köşe gölgesi uzun sürer: dört süreç paylaşır
        q = os.fork()
        if q == 0:
            kod = 1
            try: pickle.dump({ad: paketle(ad, L[ad]) for ad in AD[i::N_]}, open(f'{td}/{i}', 'wb')); kod = 0
            except BaseException: traceback.print_exc()
            finally: sys.stdout.flush(); os._exit(kod)
        pid.append(q)
    assert all(os.waitpid(q, 0)[1] == 0 for q in pid); H = {}; [H.update(pickle.load(open(f'{td}/{i}', 'rb'))) for i in range(N_)]
    for ad in L:
        v, ix, jx, n, i1, i2, k = H[ad]; bas['m'][ad] = [n, i1, o, i2, k]; par += [v, ix, jx]; o += len(v) + len(ix) + len(jx); tt += i1 // 3; print(f'{ad:12} {n:6} köşe {i1 // 3:6} üçgen {i2 // 3:6} uzak')
    h = json.dumps(bas, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); open(cik, 'wb').write(struct.pack('<I', len(h)) + h + b''.join(par)); print('toplam', tt, 'üçgen', (o + len(h)) >> 10, 'KB')
main()
