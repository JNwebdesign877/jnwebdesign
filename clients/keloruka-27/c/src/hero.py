# Opening picture: the owner's own night photo with nothing added. Only the phone's strong blue and turquoise are calmed down.
import numpy as np, os
from PIL import Image
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../site/assets/img/')
a = np.asarray(Image.open(d + 'talvi-ilta-1600.jpg').convert('HSV')).astype(float)
h = a[..., 0] * 360 / 255
w = np.clip((h - 70) / 40, 0, 1) * np.clip((330 - h) / 30, 0, 1)      # 1 for green to violet, 0 for the warm lights
cut = np.where(h < 205, .62, .40)                                      # trees more, sky less
cut = np.where((h >= 190) & (h < 220), .62 - (h - 190) / 30 * .22, cut)
a[..., 1] *= 1 - w * cut
im = Image.fromarray(a.clip(0, 255).astype('uint8'), 'HSV').convert('RGB')
im.save(d + 'avaus-2048.jpg', quality=86, optimize=True, progressive=True)
im.resize((1200, 900), Image.LANCZOS).save(d + 'avaus-1200.jpg', quality=82, optimize=True, progressive=True)
