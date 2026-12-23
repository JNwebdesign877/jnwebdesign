"""Makes the unlit version of the night photo: moonlight only, every lamp and window off."""
import numpy as np
from PIL import Image, ImageFilter
D = 'site/assets/img/'
im = Image.open(D + 'talvi-ilta-1600.jpg').convert('RGB'); W, H = im.size
a = np.asarray(im).astype(float) / 255
cool = .08 * a[..., 0] + .32 * a[..., 1] + .60 * a[..., 2]          # warm light mostly disappears
warm = np.clip(a[..., 0] - a[..., 2], 0, 1)
y, x = np.mgrid[0:H, 0:W]; x = x / W * 100; y = y / H * 100
def spot(cx, cy, rx, ry): return np.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2) ** 1.5)
lamps = np.clip(spot(67.5, 66, 6, 13) + spot(6, 66, 5, 6) + spot(18.6, 52, 3, 4.5) + spot(34, 50, 6, 6) + spot(54, 44.6, 8, 7.5) + spot(80, 46, 6.5, 8), 0, 1)
L = .40 * (1 - np.exp(-cool * 1.9)) * (1 - .55 * warm)
L = L * (1 - .72 * lamps * np.clip(cool * 2.2, 0, 1))
out = np.stack([L * .92, L * 1.26, L * 1.84], -1) + np.array([.014, .026, .062])
o = Image.fromarray((np.clip(out, 0, 1) * 255).astype('uint8'))
for n, w in (('1600', W), ('900', 900)):
    o.resize((w, round(w * H / W)), Image.LANCZOS).save(D + f'talvi-ilta-pimea-{n}.jpg', quality=80, optimize=True, progressive=True)
