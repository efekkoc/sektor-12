# CMU mocap (mocap.cs.cmu.edu) kayıtlarından oyunun yürüyüş ve bekleyiş verisini çıkarır.
# Kullanım: python hareket.py <bvh klasörü> [rapor | <çıktı.js>]
import sys, re, json, base64, numpy as np
from concurrent.futures import ThreadPoolExecutor
D = sys.argv[1]
def rot(ax, a):
    c, s = np.cos(a), np.sin(a); o = np.zeros(a.shape + (3, 3)); i, j, k = {'X': (0, 1, 2), 'Y': (1, 2, 0), 'Z': (2, 0, 1)}[ax]
    o[..., i, i] = 1; o[..., j, j] = c; o[..., k, k] = c; o[..., j, k] = -s; o[..., k, j] = s; return o
def oku(f, adim=4): # 120 Hz -> 30 Hz; ilk kare T duruşudur, atılır
    T = open(f'{D}/{f}.bvh').read().split('MOTION'); ad, ust, off, ch, yig = [], [], [], [], []
    for s in T[0].split('\n'):
        q = s.split()
        if not q: continue
        if q[0] in ('ROOT', 'JOINT'): ad.append(q[1]); ust.append(yig[-1] if yig else -1)
        elif q[0] == 'End': ad.append('uc'); ust.append(yig[-1]); ch.append([])
        elif q[0] == '{': yig.append(len(ad) - 1)
        elif q[0] == '}': yig.pop()
        elif q[0] == 'OFFSET': off.append([float(v) for v in q[1:4]])
        elif q[0] == 'CHANNELS': ch.append(q[2:])
    M = np.array([l.split() for l in T[1].strip().split('\n')[2:]], float)[2::adim]; R, P, c = {}, {}, 0; off = np.array(off)
    for i, n in enumerate(ad):
        r = np.broadcast_to(np.eye(3), (len(M), 3, 3)); t = np.broadcast_to(off[i], (len(M), 3)).copy()
        for k in ch[i]:
            if k.endswith('position'): t[:, 'XYZ'.index(k[0])] += M[:, c]
            else: r = r @ rot(k[0], np.radians(M[:, c]))
            c += 1
        u = ust[i]
        if u < 0: R[i], P[i] = r, t
        else: R[i] = R[u] @ r; P[i] = P[u] + np.einsum('nij,nj->ni', R[u], t)
    ix = {n: i for i, n in enumerate(ad) if n != 'uc'}; ns = lambda *k: np.linalg.norm(off[[ix[q] for q in k]], axis=1).sum()
    return {n: R[i] for n, i in ix.items()}, {n: P[i] for n, i in ix.items()}, ns('LeftLeg', 'LeftFoot')
def yumusat(a, s):
    k = np.exp(-.5 * (np.arange(-3 * s, 3 * s + 1) / s) ** 2); k /= k.sum(); p = len(k) // 2; b = np.pad(a, [(p, p)] + [(0, 0)] * (a.ndim - 1), mode='edge'); return np.apply_along_axis(lambda v: np.convolve(v, k, 'valid'), 0, b)
Ry = lambda a: rot('Y', a)
def orto(R): u, _, v = np.linalg.svd(R); return u @ v
def kare(f, yon=None): # her karede, bakış yönüne göre duruş
    R, P, L = oku(f); h = R['Hips'][..., :, 2]; yw = np.unwrap(np.arctan2(h[:, 0], h[:, 2])); yw = yumusat(yw[:, None], 12)[:, 0] if yon is None else np.full(len(yw), yon(R, P))
    H = np.swapaxes(Ry(yw), 1, 2); yer = lambda n: np.einsum('nij,nj->ni', H, P[n] - P['Hips'] * [1, 0, 1]) / L; G = lambda n: H @ R[n]; d = lambda a, b: (lambda v: v / np.linalg.norm(v, axis=1, keepdims=True))(np.einsum('nij,nj->ni', H, P[b] - P[a]))
    zem = np.percentile(np.minimum(P['LeftFoot'][:, 1], P['RightFoot'][:, 1]), 8) / L
    o = {'yw': yw, 'L': L, 'kok': P['Hips'] / L, 'legen': G('Hips'), 'gogus': G('Spine1'), 'bas': G('Head'), 'zem': zem}
    for s, k in (('Left', 'l'), ('Right', 'r')):
        o['ay' + k] = yer(s + 'Foot') - [0, zem, 0]; o['fr' + k] = G(s + 'Foot'); o['parmak' + k] = d(s + 'Foot', s + 'ToeBase'); o['ka' + k] = yer(s + 'UpLeg') - [0, zem, 0]
        C = np.swapaxes(G('Spine1'), 1, 2); ic = lambda v: np.einsum('nij,nj->ni', C, v); x = 1 if k == 'l' else -1
        o['ust' + k] = ic(d(s + 'Arm', s + 'ForeArm')); o['on' + k] = ic(d(s + 'ForeArm', s + 'Hand')); o['el' + k] = ic(G(s + 'Hand')[..., :, 0] * x); o['bp' + k] = ic(G(s + 'Hand')[..., :, 2])
    o['diz'] = [np.degrees(np.arccos(np.clip((d(s + 'UpLeg', s + 'Leg') * d(s + 'Leg', s + 'Foot')).sum(1), -1, 1))) for s in ('Left', 'Right')]
    return o, P
KAN = ['legen', 'gogus', 'bas']
if len(sys.argv) > 2 and sys.argv[2] == 'rapor':
    def bir(f):
        o, P = kare(f); v = np.linalg.norm(np.gradient(o['kok'][:, [0, 2]], axis=0), axis=1) * 30; fy = [np.linalg.norm(np.gradient(P[s + 'Foot'][:, [0, 2]] / o['L'], axis=0), axis=1) * 30 for s in ('Left', 'Right')]; ad = (np.maximum(*fy) > .35).astype(int)
        dur = [m.span() for m in re.finditer('0+', ''.join(map(str, ad)))]; dur = sorted(dur, key=lambda q: q[0] - q[1])[:3]
        dz = o['diz'][0]; return f"{f} sn {len(v)/30:.1f} hız(bacak/sn) {np.median(v):.2f} diz {dz.min():.0f}-{dz.max():.0f} yaw {np.degrees(np.ptp(o['yw'])):.0f} durgun {[(round(a/30,1), round(b/30,1)) for a, b in dur]}"
    import glob, os
    with ThreadPoolExecutor(6) as e: print('\n'.join(e.map(bir, sorted(os.path.basename(q)[:-4] for q in glob.glob(D + '/*.bvh')))))
    sys.exit()
def quat(R):
    o = np.empty((len(R), 4))
    for i, m in enumerate(R):
        K = np.array([[m[0,0]-m[1,1]-m[2,2], 0, 0, 0], [m[0,1]+m[1,0], m[1,1]-m[0,0]-m[2,2], 0, 0], [m[0,2]+m[2,0], m[1,2]+m[2,1], m[2,2]-m[0,0]-m[1,1], 0], [m[2,1]-m[1,2], m[0,2]-m[2,0], m[1,0]-m[0,1], m[0,0]+m[1,1]+m[2,2]]]) / 3
        w, v = np.linalg.eigh(K); q = v[:, -1]; o[i] = q if q[3] >= 0 else -q
    return o
# kanallar: kalça merkezi 3, leğen/göğüs/baş dördeyleri 4x3, sonra sol ve sağ için: tabanın önü 3, ayak eğimi, ayak yönü, üst kol 3, ön kol 3, el 3, başparmak yanı 3
def kanal(o, P, bekle=False):
    L = o['L']; H = np.swapaxes(Ry(o['yw']), 1, 2); hx = lambda p: np.einsum('nij,nj->ni', H, p); kal = (P['LeftUpLeg'] + P['RightUpLeg']) / 2; C = []
    uc = [P[s + 'ToeBase'] for s in ('Left', 'Right')]; tz = np.percentile(np.minimum(uc[0][:, 1], uc[1][:, 1]), 10); mer = np.zeros_like(kal)
    if bekle: mer = (P['LeftFoot'] + P['RightFoot']) / 2 * [1, 0, 1]
    else: # gidiş çizgisi: doğrusal
        t = np.arange(len(kal)); 
        for k in (0, 2): mer[:, k] = np.polyval(np.polyfit(t, kal[:, k], 1), t)
    ab = np.percentile(np.minimum(P['LeftFoot'][:, 1], P['RightFoot'][:, 1]), 20); h = hx(kal - mer); h[:, 1] = kal[:, 1] - ab
    if bekle: h[:, 2] -= h[:, 2].mean(); 
    h[:, 0] -= h[:, 0].mean() if not bekle else 0; C += [h / L, quat(o['legen']), quat(o['gogus']), quat(o['bas'])]
    for i, k in enumerate('lr'):
        b = hx(uc[i] - mer); b[:, 1] = uc[i][:, 1] - tz; f = o['parmak' + k]; eg = np.arcsin(np.clip(f[:, 1], -1, 1)); dz = b[:, 1] < np.percentile(b[:, 1], 40); eg = eg - np.median(eg[dz]); C += [b / L, eg[:, None], np.arctan2(f[:, 0], f[:, 2])[:, None], o['ust' + k], o['on' + k], o['el' + k], o['bp' + k]]
    return np.concatenate(C, 1)
def dongu(f, N=32): # ortalama yürüyüş döngüsü
    R, P, L = oku(f); hz = P['Hips'][:, [0, 2]]; g = yumusat(hz, 10); d = np.gradient(g, axis=0) * 30 / L; v = np.linalg.norm(d, axis=1); yw = np.unwrap(np.arctan2(d[:, 0], d[:, 1])); il = np.stack([np.sin(yw), np.cos(yw)], 1); z = ((P['LeftFoot'] - P['Hips'])[:, [0, 2]] * il).sum(1) / L; z = yumusat(z[:, None], 2)[:, 0]
    tp = [i for i in range(3, len(z) - 3) if z[i] == z[i - 3:i + 4].max() and z[i] > .3 * np.percentile(z, 97)]; A = []
    for a, b in zip(tp, tp[1:]):
        if not 18 < b - a < 70: continue
        duz = np.ptp(yw[a:b]); A.append((duz + abs(v[a:b].mean() - np.percentile(v, 75)) * .5, a, b))
    A = sorted(A)[:3]; out, ad = [], []
    for _, a, b in A:
        o, P2 = kare(f, lambda R, P: yw[a:b].mean()); al = lambda q: {k: (w[a:b + 1] if isinstance(w, np.ndarray) else w) for k, w in q.items() if k != 'diz'}
        C = kanal(al(o), {k: w[a:b + 1] for k, w in P2.items()}); C = C - np.linspace(0, 1, len(C))[:, None] * (C[-1] - C[0]); ad.append(np.linalg.norm(hz[b] - hz[a]) / L); x = np.linspace(0, len(C) - 1, N + 1)[:-1]; out.append(np.stack([np.interp(x, np.arange(len(C)), C[:, j]) for j in range(C.shape[1])], 1))
    C = np.mean(out, 0); basim = []
    for i in (15, 32): # taban önü yerde mi
        vz = np.gradient(np.concatenate([C[-2:, i:i + 3], C[:, i:i + 3], C[:2, i:i + 3]]), axis=0)[2:-2] * N; hizi = np.hypot(vz[:, 0], vz[:, 2] + np.mean(ad)) / np.mean(ad); y = hizi < .38; k = np.flatnonzero(y & ~np.roll(y, 1)); r = max((next((j for j in range(1, N) if not y[(q + j) % N]), N), q) for q in k); basim += [r[1] / N, r[0] / N]
    return C, float(np.mean(ad)), basim, [(a, b) for _, a, b in A]
def bekle(f, a, b, fps=10):
    a, b, g = int(a * 30), int(b * 30), 24; o, P = kare(f, lambda R, P: (lambda m: np.arctan2(m[0], m[2]))(orto(R['Hips'][a:b].mean(0))[:, 2])); al = lambda w: w[a:b]
    C = kanal({k: (al(w) if isinstance(w, np.ndarray) else w) for k, w in o.items() if k != 'diz'}, {k: al(w) for k, w in P.items()}, True); C = yumusat(C, 1); w = np.linspace(0, 1, g)[:, None]; w = w * w * (3 - 2 * w); s = C[g:].copy(); s[-g:] = s[-g:] * (1 - w) + C[:g] * w; return s[::30 // fps]
YUR = {'n': '07_01', 's': '07_04', 'd': '37_01', 'k': '137_24', 'y': '137_33'}
BEK = {'n': ('77_02', .2, 7.5), 'd': ('113_21', .2, 11.2), 'k': ('137_23', 31, 37.7), 'y': ('137_32', 21.1, 31.2), 'k1': ('19_08', 2.1, 13.9), 'k2': ('18_08', 7.4, 16.4)}
V, B = {'yur': {}, 'bek': {}}, b''
def koy(C):
    global B
    for s in (3, 7, 11): # dördey işareti sürekli kalsın
        for i in range(len(C)):
            if C[i, s + 3] < 0: C[i, s:s + 4] *= -1
    assert C.shape[1] == 49 and abs(C).max() < 4, abs(C).max(); r = [len(B) // 2, len(C)]; B += np.round(C * 8192).astype('<i2').tobytes(); return r
for k, f in YUR.items(): C, ad, bs, kk = dongu(f); V['yur'][k] = koy(C) + [round(ad, 4)] + [round(q, 4) for q in bs]; print(k, f, 'adım', round(ad, 2), 'basış', np.round(bs, 2), kk, 'kalça', C[:, 1].min().round(3), C[:, 1].max().round(3), 'eğim', C[:, 18].min().round(2), C[:, 18].max().round(2), 'üst kol z', C[:, 22].min().round(2), C[:, 22].max().round(2))
for k, a in BEK.items(): C = bekle(*a); V['bek'][k] = koy(C); print(k, len(C), 'kalça', C[:, 1].min().round(3), C[:, 1].max().round(3))
V['b'] = base64.b64encode(B).decode(); open(sys.argv[2], 'w').write('// CMU mocap verisinden arac/insan/hareket.py üretir\nconst Hareket = ' + json.dumps(V, separators=(',', ':')) + ';\nif (typeof module !== "undefined") module.exports = Hareket;\n'); print(len(V['b']))
