# uret.py'den sonra: tulumdaki işaretleri siler, düz kumaşa dokuma ve kir ekler. Kullanım: python tulum.py <www/insan>
import sys, numpy as np
from PIL import Image, ImageFilter
W = sys.argv[1]; a = np.asarray(Image.open(W + '/tulum.webp').convert('RGB')).astype('f4') / 255; b = np.asarray(Image.open(W + '/tulum_n.webp').convert('RGB')).astype('f4') / 255
if a.std(axis=2).mean() and abs(a[600, 600] - a[620, 640]).max() > .004: sys.exit('zaten işlenmiş')
duz = a[600, 600].copy(); k = 1024 / 900
for x0, y0, x1, y1 in ((405, 15, 505, 97), (430, 97, 508, 168)):
    a[int(y0 * k):int(y1 * k), int(x0 * k):int(x1 * k)] = duz; b[int(y0 * k / 2):int(y1 * k / 2), int(x0 * k / 2):int(x1 * k / 2)] = (.5, .5, 1)
ak = a.min(2) > .5; a[ak] = (.30, .30, .29)
rg = np.random.default_rng(7); S = 1024; o = np.zeros((S, S), 'f4')
for i, g in enumerate((6, 14, 40, 110)): o += np.asarray(Image.fromarray((rg.random((g, g)) * 255).astype('u1')).resize((S, S), Image.BICUBIC)).astype('f4') / 255 * (.4, .3, .2, .1)[i]
yy, xx = np.mgrid[0:S, 0:S]; dok = 1 + .10 * (((xx + yy) % 4 < 2) - .5) + rg.normal(0, .035, (S, S)); a = a * (.72 + .56 * o)[..., None] * dok[..., None]; gri = a @ np.array([.3, .59, .11], 'f4'); a = a * .72 + gri[..., None] * .28
Image.fromarray((np.clip(a, 0, 1) * 255).astype('u1')).save(W + '/tulum.webp', quality=82, method=4); Image.fromarray((np.clip(b, 0, 1) * 255).astype('u1')).save(W + '/tulum_n.webp', quality=84, method=4)
