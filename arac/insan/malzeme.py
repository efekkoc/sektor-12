# Poly Haven (CC0) fotoğraf dokularından oyunun 16 yüzey katmanını hazırlar. Kullanım: python malzeme.py <dokular> <www/insan>
import sys, numpy as np
from PIL import Image, ImageFilter, ImageDraw
D, OUT = sys.argv[1:3]; S = 512
def al(k, n, b=S, t=1): # t: tekrar
    im = Image.open(f'{D}/{k}_{n}.jpg').convert('RGB').resize((b // t, b // t), Image.LANCZOS); a = np.asarray(im).astype('f4') / 255; return np.tile(a, (t, t, 1))[:b, :b]
def kat(k, t=1, renk=(1, 1, 1), doy=1., kon=1., par=1., puruz=(0, 1)): # albedo, normal, pürüz
    a = al(k, 'd', t=t) * (.35 + .65 * al(k, 'a', t=t)[..., :1]); g = a @ np.array([.3, .59, .11]); a = g[..., None] * (1 - doy) + a * doy; m = a.mean((0, 1)); a = np.clip((m + (a - m) * kon) * np.array(renk) * par, 0, 1); n = al(k, 'n', t=t)[..., :2]; r = al(k, 'r', t=t)[..., :1] * (puruz[1] - puruz[0]) + puruz[0]; return a, n, r
def karis(x, y, m): m = m[..., None]; return tuple(p * (1 - m) + q * m for p, q in zip(x, y))
yy, xx = np.mgrid[0:S, 0:S] / S
def gurultu(k, s): # döşenebilir yumuşak gürültü
    rg = np.random.default_rng(s); o = 0
    for i in range(4): q = rg.random((k << i, k << i)); o = o + np.asarray(Image.fromarray(np.tile((q * 255).astype('u1'), (3, 3))).resize((S * 3, S * 3), Image.BICUBIC)).astype('f4')[S:2 * S, S:2 * S] / 255 * .5 ** (i + 1)
    return o
K = {}
ust = kat('peeling_painted_wall', 1, (1.0, .95, .78), .12, .8, 1.22, (.35, .95)); ham = kat('damaged_plaster', 1, (.92, .86, .74), .5, .9, .66, (.5, 1)); dk = np.clip((gurultu(3, 21) * .75 + gurultu(12, 8) * .25 - .645 + .10 * np.clip((yy - .3) / .25, 0, 1)) * 26, 0, 1); ust = karis(ust, ham, dk); kenar = np.clip(1 - np.abs(dk - .5) * 2.4, 0, 1); ust[0][:] *= 1 - .4 * kenar[..., None]; isl = np.clip(gurultu(2, 14) - .42, 0, 1) * np.clip(.45 - yy, 0, 1) * 5; ust[0][:] *= 1 - np.clip(isl, 0, .45)[..., None] * np.array([.7, .85, 1]); alt = kat('peeling_painted_wall', 2, (.62, .80, .70), .35, 1.1, .62, (.25, .8)); m = np.clip((yy - .553) / .004, 0, 1); w = karis(ust, alt, m); a = w[0].copy(); a[np.abs(yy - .555) < .004] *= .45; ak = np.clip(gurultu(20, 3)[:1] - .45, 0, 1).repeat(S, 0) * np.clip(.7 - yy, 0, 1) * 2.2; a *= 1 - np.clip(ak, 0, .4)[..., None]; a *= 1 - .6 * np.clip((yy - .93) / .07, 0, 1)[..., None]; K[0] = (a, w[1], w[2])
K[1] = kat('worn_tile_floor', 1, (.80, .84, .78), .5, 1.1, .62, (.12, .85)); K[2] = kat('concrete_wall_008', 1, (.95, .93, .86), .5, 1, .62)
as_ = kat('asphalt_snow', 1, (.72, .74, .74), .5, 1, .55, (.2, 1)); as2 = kat('asphalt_04', 2, (.8, .8, .78), .6, 1, .62, (.2, 1)); g = gurultu(3, 5); z = karis(as2, as_, np.clip((g - .47) * 8, 0, 1)); su = np.clip((.40 - gurultu(3, 9)) * 14, 0, 1); a = z[0] * (1 - .55 * su[..., None]); n = z[1] * (1 - su[..., None]) + .5 * su[..., None]; K[3] = (a, n, z[2] * (1 - su[..., None]) + .05 * su[..., None])
K[4] = kat('green_metal_rust', 1, (1., .98, .93), .3, 1.15, 1.25, (.2, .9)); K[5] = kat('wood_table_worn', 1, (.9, .8, .7), .9, 1.1, .72, (.2, .9)); K[7] = kat('concrete_slab_wall', 1, (.95, .92, .85), .7, 1.05, .78)
me = kat('green_metal_rust', 1, (1, 1, 1), .1, 1, 1.05, (.2, .9)); s = ((((xx + yy) * 4) % 1) > .5)[..., None]; pas = np.clip((gurultu(8, 2) - .55) * 9, 0, 1)[..., None]; L = me[0].mean(2, keepdims=True); sr = np.where(s, np.array([.86, .60, .10]), np.array([.07, .07, .07])) * (.55 + .7 * L); K[8] = (sr * (1 - pas * .8) + me[0] * pas * .8 * np.array([.75, .5, .35]), me[1], me[2])
K[9] = kat('corrugated_iron_02', 1, (.95, .95, .9), .6, 1.05, .85, (.15, .95))
c = kat('green_metal_rust', 1, (.78, .92, .84), .45, 1, .78, (.2, .9)); im = Image.new('L', (S, S), 0); d = ImageDraw.Draw(im); et = Image.new('L', (S, S), 0); e = ImageDraw.Draw(et); kl = Image.new('L', (S, S), 0); q = ImageDraw.Draw(kl)
for i in range(4): y = i * 128; d.rectangle([6, y + 5, S - 7, y + 123], fill=255); e.rectangle([170, y + 30, 342, y + 62], fill=255); q.rounded_rectangle([206, y + 82, 306, y + 96], 6, fill=255)
h = np.asarray(im.filter(ImageFilter.GaussianBlur(2))).astype('f4') / 255 + np.asarray(kl.filter(ImageFilter.GaussianBlur(2))).astype('f4') / 255 * 1.6; gy, gx = np.gradient(h); a = c[0] * (.35 + .65 * np.clip(h, 0, 1))[..., None]; E = (np.asarray(et) > 0)[..., None]; a = np.where(E, np.array([.74, .69, .55]) * (.75 + .4 * L), a); a = np.where((np.asarray(kl) > 0)[..., None], np.array([.66, .66, .62]) * (.6 + .5 * L), a); K[10] = (a, np.clip(c[1] - np.stack([gx, gy], 2) * 1.6, 0, 1), c[2])
K[11] = kat('hessian_230', 2, (1.05, 1.05, 1.02), .5, 1, 1.0); K[12] = kat('poly_wool_herringbone', 2, (1, 1, 1), 0, 1, 1); a, n, r = K[12]; K[12] = (np.clip(a / a.mean() * .80, 0, 1), n, r)
a, n, r = kat('brown_leather', 2, (1, 1, 1), 0, 1, 1); K[13] = (np.clip(a / a.mean() * .88, 0, 1), n, r * .4 + .35); a, n, r = kat('blue_metal_plate', 1, (1, 1, 1), 0, .5, 1, (.35, .75)); K[14] = (np.clip(a / a.mean() * .92, 0, 1), .5 + (n - .5) * .5, r); K[15] = kat('hessian_230', 1, (.95, .9, .75), .9, 1, .8)
A = Image.new('RGB', (S * 4, S * 4)); B = Image.new('RGB', (S * 4, S * 4)); by = lambda a: Image.fromarray((np.clip(a, 0, 1) * 255).astype('u1'))
for k, (a, n, r) in K.items(): n = n.copy(); n[..., 1] = 1 - n[..., 1]; A.paste(by(a), (k % 4 * S, k // 4 * S)); B.paste(by(np.concatenate([n, np.broadcast_to(r, (S, S, 1))], 2)), (k % 4 * S, k // 4 * S))
A.save(OUT + '/yuzey_a.webp', quality=80, method=4); B.save(OUT + '/yuzey_b.webp', quality=84, method=4)
