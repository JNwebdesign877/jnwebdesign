"""Daylight version of the night photo: evens out the lamplight, cools the snow, swaps in a pale winter sky."""
import base64, io
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
D = 'site/assets/img/'
im = Image.open(D + 'talvi-ilta-1600.jpg').convert('RGB'); W, H = im.size
s = np.asarray(im).astype(float) / 255; a = s ** 2.2
# light in the photo, estimated with an edge-keeping (guided) blur
Y = .34 * a[..., 0] + .46 * a[..., 1] + .20 * a[..., 2]; g = np.log(Y + .0009)
box = lambda x, r: nd.uniform_filter(x, 2 * r + 1, mode='nearest')
def guided(p, r, e):
    m, v = box(p, r), box(p * p, r); v = v - m * m; k = v / (v + e); return box(k, r) * p + box(m - k * m, r)
base = guided(g, 90, .55); det = g - base
flat = base * .22 + np.log(.30) * .78 + .10                      # squeeze strong light and deep shadow together
L = np.exp(flat + det * 1.0); L = L / (1 + .55 * L) * 1.18
d = np.clip((L ** (1 / 2.2) - .40) / (.74 - .40), 0, 1.1); V = .13 + .72 * d ** .85      # softer than night, still dark logs
yy, xx = np.mgrid[0:H, 0:W]; X = xx / W * 100; Yp = yy / H * 100
def rect(x0, y0, x1, y1, f=.25): return (1 / (1 + np.exp(-(X - x0) / f)) * 1 / (1 + np.exp((X - x1) / f)) * 1 / (1 + np.exp(-(Yp - y0) / f)) * 1 / (1 + np.exp((Yp - y1) / f)))[..., None]
ramp = lambda v, lo, hi: (lambda q: q * q * (3 - 2 * q))(np.clip((v - lo) / (hi - lo), 0, 1))
tree = np.exp(-(((X - 85) / 9.5) ** 2 + ((Yp - 68) / 17) ** 2) ** 2)     # the small spruce stays dark
snow = ramp(Yp - np.interp(X, [0, 20, 40, 55, 75, 100], [74, 74, 72.5, 75.5, 76, 74]), -1, 5) * (1 - tree)
near = np.clip(g - guided(g, 40, .9), -1.2, 1.2)                        # fine relief, also in the deep shade
V = V * (1 - snow) + snow * np.clip(.70 + .15 * np.tanh(1.5 * nd.gaussian_filter(near, 1.6)) + .13 * np.clip(d, 0, 1) - .10 * ramp(Yp, 84, 100) - .05 * ramp(X, 70, 100), 0, 1)            # daylight reaches all of the snow
warm = np.clip((s[..., 0] - s[..., 2] - .08) * 3, 0, 1)
house = np.clip(rect(4, 27, 91, 63.2, .8), 0, 1)[..., 0]                # log walls keep some brown
k = np.clip((V - .35) / .45, 0, 1)[..., None]
tint = np.array([1.13, .99, .86]) * (1 - k) + np.array([.955, .99, 1.045]) * k
tint = tint * (.35 + .65 * house[..., None]) + np.array([.98, 1., 1.03]) * (.65 - .65 * house[..., None])
col = V[..., None] * tint
wood = lambda m, c, f=.85: col * (1 - m * f) + m * f * V[..., None] * np.array(c)
doors = np.clip(rect(56.7, 60.8, 62.6, 75.5) + rect(10.2, 64.2, 13.7, 74.2), 0, 1); col = wood(doors, [1.12, .80, .54])
# windows: unlit glass that mirrors a little sky, wooden frames redrawn over it (corners read off the photo at 2000 px)
def layer(draw):
    m = Image.new('L', (W, H)); draw(ImageDraw.Draw(m)); return np.asarray(m.filter(ImageFilter.GaussianBlur(1.1))).astype(float)[..., None] / 255
q = W / 2000; mix = lambda a, b, t: (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); S = lambda a: (a[0] * q, a[1] * q)
wins = [((338, 712), (396, 701), (396, 807), (340, 820), [], .5), ((548, 677), (751, 649), (750, 793), (546, 811), [.36, .69], .47), ((949, 620), (1213, 578), (1213, 743), (950, 767), [.32, .665], .5), ((1516, 629), (1658, 623), (1658, 768), (1520, 771), [.42], .47)]
pane = layer(lambda c: [c.polygon([S(z) for z in w[:4]], fill=255) for w in wins])
def bars(c):
    for a, b, e, f, vs, h in wins:
        c.line([S(z) for z in (a, b, e, f, a)], fill=255, width=round(13 * q))
        for v in vs: c.line([S(mix(a, b, v)), S(mix(f, e, v))], fill=255, width=round(15 * q))
        c.line([S(mix(a, f, h)), S(mix(b, e, h))], fill=255, width=round(6 * q))
frame = layer(bars); lum = s.mean(-1)
sheen = .20 + .16 * np.clip(1 - (Yp - 38) / 16, 0, 1) + .10 * nd.gaussian_filter(lum, 3)
col = col * (1 - pane) + pane * sheen[..., None] * np.array([.84, .98, 1.14])
col = col * (1 - frame) + frame * (.35 + .10 * nd.gaussian_filter(np.random.default_rng(1).normal(size=(H, W)), 2))[..., None] * np.array([1.2, .78, .52])
mask = np.asarray(Image.open(io.BytesIO(base64.b64decode(open('src/sky.txt').read().split(',')[1]))).convert('RGB').resize((W, H), Image.BICUBIC)).astype(float)[..., 0:1] / 255
mask = np.clip(mask * 1.25, 0, 1)
t = np.clip(Yp / 42, 0, 1)[..., None]
sky = np.array([.60, .73, .87]) * (1 - t) + np.array([1.0, .89, .85]) * t
out = col * (1 - mask) + sky * mask
out = out * (1 + (np.array([.90, .96, 1.07]) - 1) * np.maximum(snow[..., None] * .75, .2 + .5 * k)); out = np.clip(out * .95, 0, 1)
o = Image.fromarray((out * 255).astype('uint8'))
for n, w in (('1600', W), ('900', 900)):
    o.resize((w, round(w * H / W)), Image.LANCZOS).save(D + f'talvi-ilta-paiva-{n}.jpg', quality=80, optimize=True, progressive=True)
