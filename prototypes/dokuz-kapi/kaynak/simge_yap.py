# PROTOTYPE - NOT FOR PRODUCTION
# Uygulama simgesi: kapak çiziminden Erlik'in başı. python3 simge_yap.py p_kapak.png
import sys, os
from PIL import Image, ImageEnhance, ImageFilter, ImageDraw
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'gorsel')
i = Image.open(sys.argv[1]).convert('RGB').crop((206, 34, 658, 486)).resize((1024, 1024), Image.LANCZOS)
i = ImageEnhance.Color(ImageEnhance.Contrast(i).enhance(1.18)).enhance(1.15)
m = Image.new('L', (1024, 1024), 0); ImageDraw.Draw(m).ellipse((-90, -90, 1114, 1114), fill=255)
i = Image.composite(i, Image.new('RGB', i.size, '#07121a'), m.filter(ImageFilter.GaussianBlur(90)))
for b in (512, 180): i.resize((b, b), Image.LANCZOS).save(f'{G}/ikon-{b}.png', optimize=True)
