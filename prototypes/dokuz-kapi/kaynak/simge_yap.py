# PROTOTYPE - NOT FOR PRODUCTION
"""Uygulama simgesi: kapı kemeri içinde Erlik Han. python3 simge_yap.py"""
from PIL import Image, ImageDraw, ImageFilter
from pathlib import Path
G = Path(__file__).resolve().parent.parent / 'gorsel'; N = 1024
im = Image.new('RGB', (N, N), '#17111f'); k = Image.open(G / 'kece.webp').convert('L').resize((N, N)); im = Image.blend(im, Image.merge('RGB', [k.point(lambda v: v * f // 100) for f in (22, 17, 30)]), .6)
def kemer(p): return [(200 - p, 940 + p), (200 - p, 400), (300 - p * .6, 220 - p * .5), (512, 110 - p), (724 + p * .6, 220 - p * .5), (824 + p, 400), (824 + p, 940 + p)]
g = Image.new('L', (N, N)); ImageDraw.Draw(g).polygon(kemer(60), fill=255); im.paste(Image.new('RGB', (N, N), '#35bdb6'), mask=g.filter(ImageFilter.GaussianBlur(34)).point(lambda v: v * 6 // 10))
d = ImageDraw.Draw(im); d.polygon(kemer(44), fill='#5a3a26'); d.polygon(kemer(44), outline='#2b1a14', width=10); d.polygon(kemer(12), fill='#ffc34d')
m = Image.new('L', (N, N)); ImageDraw.Draw(m).polygon(kemer(0), fill=255); p = Image.open(G / 'erlik.webp').convert('RGBA'); w, h = p.size; o = 700 / w; p = p.resize((700, int(h * o)), Image.LANCZOS); ic = Image.new('RGBA', (N, N), '#123238'); ic.alpha_composite(p, (162, 150)); im.paste(ic.convert('RGB'), mask=m)
for n in (512, 180): im.resize((n, n), Image.LANCZOS).save(G / f'ikon-{n}.png', optimize=True)
