"""Mask for the northern lights. Red = open sky, green = snow that can catch a faint glow."""
import base64, io
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
im = Image.open('site/assets/img/talvi-ilta-1600.jpg').convert('RGB'); W, H = im.size
a = np.asarray(im.filter(ImageFilter.GaussianBlur(1.2))).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
sky = (b - np.maximum(r, g) * 1.25 > 14) & (g < 62) & (r < 60)
sky[int(H * .46):] = False
sky = nd.binary_opening(sky, iterations=2); lab, n = nd.label(sky)
size = nd.sum(sky, lab, range(1, n + 1)); sky = np.isin(lab, [i + 1 for i, s in enumerate(size) if s > 900])
sky[:int(H * .036), :int(W * .045)] = True  # vignetted corner
lum = (.2 * r + .5 * g + .3 * b) / 255; cool = np.clip(lum * 1.5 - np.clip(r - b, 0, 255) / 255 * 1.5, 0, 1)
glow = np.where(sky, 0, cool); glow[int(H * .47):int(H * .74)] *= .25  # lamps and windows light this part
wide = nd.binary_dilation(sky, iterations=5)  # meet the branches, no dark rim
m = np.stack([wide * 255., glow * 255., np.zeros_like(glow)], -1).astype('uint8')
o = Image.fromarray(m).filter(ImageFilter.GaussianBlur(1.3)).resize((1200, 900), Image.LANCZOS)
o.save('/tmp/s5/sky.png'); f = io.BytesIO(); o.save(f, 'WEBP', quality=45, method=6)
open('src/sky.txt', 'w').write('data:image/webp;base64,' + base64.b64encode(f.getvalue()).decode()); print(len(f.getvalue()))
