"""Normal haritasından yükseklik haritası (displacement) çıkarır, yuzey_b.webp'nin alfa kanalına koyar.
Dokular döşenebilir olduğu için Poisson denklemi FFT ile çözülür. Tek dokudan gelen katmanlarda Poly Haven'ın kendi yükseklik taraması kullanılır. Kullanım: python yukseklik.py <www/insan> <kaynak/ph/t> <ham yuzey_*.webp klasörü>"""
import sys, numpy as np
from PIL import Image
W, T, K = sys.argv[1:4]; # K: malzeme.py'nin ham çıktısı
EK = [(4, 1), (4, 0), (5, 1), (5, 0)]; HAZIR = {1: 'worn_tile_floor', 2: 'concrete_wall_008', 5: 'wood_table_worn', 7: 'concrete_slab_wall', 9: 'corrugated_iron_02'}; S = 512; A = np.asarray(Image.open(K + '/yuzey_a.webp').convert('RGB')).astype('f4') / 255; I = Image.open(K + '/yuzey_b.webp').convert('RGB'); B = np.asarray(I).astype('f4') / 255
u = np.fft.fftfreq(S)[None] * 2 * np.pi; v = np.fft.fftfreq(S)[:, None] * 2 * np.pi; k2 = u * u + v * v; k2[0, 0] = 1
# kenarları birbirini tutmayan katmanlar: kenar bandına yarım tur kaydırılmış kopya karıştırılır
A, B = A.copy(), B.copy(); xx = np.arange(S)
def ekle(k, eksen, en=56):
    y, x = k // 4 * S, k % 4 * S; rg = np.random.default_rng(k); dal = np.convolve(np.tile(rg.random(S), 3), np.ones(25) / 25, 'same')[S:2 * S] * 44 - 22
    d = np.minimum(xx, S - 1 - xx)[None].repeat(S, 0) + dal[:, None]; m = np.clip((en - d) / 18, 0, 1); m = np.where(np.minimum(xx, S - 1 - xx)[None] < 6, 1, m); m = (m * m * (3 - 2 * m))[..., None]; m = m if eksen == 1 else m.transpose(1, 0, 2)
    for M in (A, B): q = M[y:y + S, x:x + S].copy(); M[y:y + S, x:x + S] = q * (1 - m) + np.roll(q, S // 2, eksen) * m
for k, e in EK: ekle(k, e)
H = np.zeros((S * 4, S * 4), 'f4')
for k in range(16):
    y, x = k // 4 * S, k % 4 * S; n = B[y:y + S, x:x + S, :2] * 2 - 1; z = np.sqrt(np.clip(1 - (n ** 2).sum(-1), .08, 1)); gx, gy = -n[..., 0] / z, -n[..., 1] / z
    gx -= gx.mean(); gy -= gy.mean(); F = (-1j * u * np.fft.fft2(gx) - 1j * v * np.fft.fft2(gy)) / k2; F *= k2 / (k2 + (2 * np.pi / 260) ** 2); F[0, 0] = 0; h = np.real(np.fft.ifft2(F))
    if k not in (11, 12, 13): # koyu çatlak ve derzler çukurdur
        l = A[y:y + S, x:x + S] @ np.array([.3, .59, .11], 'f4'); G = np.fft.fft2(l); l = l - np.real(np.fft.ifft2(G * np.exp(-k2 * 24. ** 2 / 2))); l = np.real(np.fft.ifft2(np.fft.fft2(l) * np.exp(-k2 * 1.3 ** 2 / 2))); h = h / (h.std() + 1e-6) + .7 * np.clip(l / (l.std() + 1e-6), -3, 1)
    if k in HAZIR: h = np.asarray(Image.open(f'{T}/{HAZIR[k]}_h.jpg').convert('L').resize((S, S), Image.LANCZOS)).astype('f4')
    a, b = np.percentile(h, 1.5), np.percentile(h, 97); H[y:y + S, x:x + S] = np.clip((h - a) / (b - a), 0, 1)
by = lambda a: Image.fromarray((np.clip(a, 0, 1) * 255).round().astype('u1')); by(A).save(W + '/yuzey_a.webp', quality=84, method=5); im = by(B).convert('RGBA'); im.putalpha(Image.fromarray((40 + H * 215).round().astype('u1'))); im.save(W + '/yuzey_b.webp', quality=84, alpha_quality=70, method=5, exact=True)
Image.fromarray((H * 255).astype('u1')).resize((1024, 1024)).save(sys.argv[4] if len(sys.argv) > 4 else '/dev/null', 'PNG')
