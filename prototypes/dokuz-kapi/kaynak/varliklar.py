# PROTOTYPE - NOT FOR PRODUCTION
"""Çizimleri, yazı tiplerini ve simgeleri oyun klasörüne hazırlar: python3 varliklar.py <çizim klasörü> <npm klasörü> <game-icons deposu>"""
import sys, re, os, json, shutil
from PIL import Image, ImageFilter
import numpy as np
R, N, I = sys.argv[1:4]; K = os.path.dirname(os.path.abspath(__file__)); G = os.path.join(K, '..', 'gorsel')
def dikissiz(a, b, boy=512, k=.22):
    m = np.asarray(Image.open(f'{R}/{a}.png').convert('RGB').resize((640, 640), Image.LANCZOS), np.float32); n = int(640 * k)
    for eks in (0, 1):  # karşı kenarı örtüştürerek dikişsiz yap
        m = np.moveaxis(m, eks, 0); u = m.shape[0]; w = np.linspace(0, 1, n)[:, None, None]; w = w * w * (3 - 2 * w); g = m[:u - n].copy(); g[:n] = m[:n] * w + m[u - n:] * (1 - w); m = np.moveaxis(g, 0, eks)
    m = Image.fromarray(m.clip(0, 255).astype(np.uint8)).resize((boy, boy), Image.LANCZOS); m.save(f'{K}/{b}.webp', quality=80)
for a in ('z_kok', 'z_demir', 'z_saray'): dikissiz(a, a)
m = Image.open(f'{R}/z_kece.png').convert('L').resize((384, 384), Image.LANCZOS).filter(ImageFilter.GaussianBlur(.6)); m.save(f'{G}/kece.webp', quality=62)
for a, b in dict(umay='umay', kam='kam', erlik='erlik', tepegoz='tepegoz', aybars='aybars', ayca='ayca', ulgen='ulgen', odana='odana', yelana='yelana', kizagan='kizagan').items():
    p = f'{R}/{a}.png'; s = json.load(open(f'{R}/secim.json')) if os.path.exists(f'{R}/secim.json') else {}; p = f'{R}/{s.get(a, a)}.png'; m = Image.open(p).convert('RGB'); w, h = m.size; k = 10; m.crop((k, k, w - k, h - k)).resize((360, 464), Image.LANCZOS).save(f'{G}/{b}.webp', quality=80)
m = Image.open(f'{R}/son.png').convert('RGB'); w, h = m.size; m.crop((22, 26, w - 22, h - 26)).save(f'{G}/son.webp', quality=82)
for a in ('grenze-latin-800', 'grenze-latin-ext-800', 'alegreya-sans-latin-500', 'alegreya-sans-latin-ext-500', 'alegreya-sans-latin-800', 'alegreya-sans-latin-ext-800'): shutil.copy(f'{N}/node_modules/@fontsource/{"grenze" if a.startswith("grenze") else "alegreya-sans"}/files/{a}-normal.woff2', f'{G}/{a}.woff2')
S = dict(kilic='lorc/broadsword', balta='lorc/battle-axe', kargi='lorc/barbed-spear', yay='delapouite/bow-arrow', kivilcim='lorc/lightning-arc', yanki='lorc/lightning-storm', adim='lorc/winged-leg', kalkan='lorc/lightning-shield', ocak='lorc/burning-embers', kor='lorc/fire-punch', iz='lorc/fire-dash', koz='lorc/fire-ring', ayak='lorc/wingfoot', cifte='felbrigg/dodge', keskin='lorc/wind-slap', savuran='lorc/whirlwind', sut='lorc/holy-grail', kanat='lorc/feathered-wing', bereket='lorc/glowing-hands', besik='delapouite/healing-shield', ofke='lorc/crossed-swords', bilek='skoll/fist', sicak='lorc/heart-drop', direnc='delapouite/strong-man', can='lorc/heart-bottle', kut='delapouite/sparkles', damga='lorc/anvil-impact', armagan='lorc/sun', boss='lorc/horned-skull', tepegoz='lorc/cyclops', erlik='lorc/horned-helm', kok='delapouite/tree-roots', govde='delapouite/tree-growth', dal='lorc/tree-branch', yaprak='delapouite/oak-leaf', tomurcuk='lorc/sprout', tohum='lorc/acorn', halka='lorc/shield-reflect', recine='delapouite/honey-jar', hafif='lorc/saber-slash', agir='lorc/hammer-drop', ozel='lorc/sword-spin', kacin='lorc/sprint', karsila='lorc/sword-clash')
o, c = {}, set()
for ad, y in S.items():
    t = open(f'{I}/{y}.svg').read(); d = [x for x in re.findall(r'<path[^>]*?\sd="([^"]+)"', t) if not re.match(r'M0 0h512v512H0z?$', x)]; assert d and re.fullmatch(r'[MmLlHhVvCcSsQqTtAaZz0-9eE.,\s-]+', ' '.join(d)), ad; o[ad] = ' '.join(d); c.add(y.split('/')[0])
open(f'{K}/ikon.js', 'w').write('// game-icons.net, CC BY 3.0. Icons made by ' + ', '.join(sorted(c)) + '\nexport default ' + json.dumps(o) + ';\n'); print(sorted(c), len(o), 'simge'); print({f: os.path.getsize(f'{G}/{f}') // 1024 for f in os.listdir(G)})
