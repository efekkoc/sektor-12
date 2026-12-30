# MakeHuman (CC0) gövdesi, giysiler ve ten dokularından oyunun insan paketini üretir.
# Kullanım: python uret.py <makehuman/data> <paketler> <www/insan> <node_modules>
# Çıktı: insan.js (sayısal veri, base64) ve *.webp dokular. Oyun, gövdeyi/yüzü/giysiyi çalışma anında birleştirir (insan.js -> kisi.js).
import sys, os, re, glob, json, base64, subprocess, tempfile, io
import numpy as np
from concurrent.futures import ThreadPoolExecutor
HAVUZ = ThreadPoolExecutor(6); ISLER = []
from PIL import Image, ImageFilter
D, PK, OUT, NM = sys.argv[1:5]; os.makedirs(OUT, exist_ok=True); SYS = PK + '/makehuman_system_assets_cc0'

# ---------- taban ağ ----------
def obj(yol):
    V, T, F, g = [], [], [], ''
    for s in open(yol, errors='ignore'):
        if s.startswith('v '): V.append([float(q) for q in s.split()[1:4]])
        elif s.startswith('vt '): T.append([float(q) for q in s.split()[1:3]])
        elif s[:2] in ('g ', 'o '): g = s.split()[1] if len(s.split()) > 1 else ''
        elif s.startswith('f '):
            q = [k.split('/') for k in s.split()[1:]]; q = [(int(k[0]) - 1, int(k[1]) - 1 if len(k) > 1 and k[1] else 0) for k in q]
            for i in range(1, len(q) - 1): F.append((g, q[0], q[i], q[i + 1]))
    return np.array(V), np.array(T if T else [[0, 0]]), F
BV, BT, BF = obj(D + '/3dobjs/base.obj'); NV = len(BV); print('taban', NV, len(BF))
def hedef(ad):
    o = np.zeros((NV, 3))
    for s in open(f'{D}/targets/{ad}.target'):
        if s[0] == '#' or not s.strip(): continue
        q = s.split(); o[int(q[0])] = [float(k) for k in q[1:4]]
    return o
onb = {}
def H(ad):
    if ad not in onb: onb[ad] = hedef(ad)
    return onb[ad]
def makro(cins, yas, kas=.5, kilo=.5, boy=0):
    # yas: 0 bebek, .1875 çocuk, .5 genç, 1 yaşlı
    c = 'male' if cins == 'e' else 'female'; o = np.zeros((NV, 3))
    if yas < .1875: Y = {'baby': 1 - yas / .1875, 'child': yas / .1875}
    elif yas < .5: Y = {'child': 1 - (yas - .1875) / .3125, 'young': (yas - .1875) / .3125}
    else: Y = {'young': 1 - (yas - .5) * 2, 'old': (yas - .5) * 2}
    uc = lambda v, a: {'min' + a: max(0, 1 - 2 * v), 'max' + a: max(0, 2 * v - 1), 'average' + a: 1 - abs(2 * v - 1)}
    for y, wy in Y.items():
        if wy <= 0: continue
        o += wy * H(f'macrodetails/caucasian-{c}-{y}')
        for m, wm in uc(kas, 'muscle').items():
            for k, wk in uc(kilo, 'weight').items():
                w = wy * wm * wk
                if w <= 0: continue
                o += w * H(f'macrodetails/universal-{c}-{y}-{m}-{k}')
                if boy: o += w * abs(boy) * H(f"macrodetails/height/{c}-{y}-{m}-{k}-{'max' if boy > 0 else 'min'}height")
    return BV + o

# ---------- iskelet: 163 kemik -> 21 ----------
SK = json.load(open(D + '/rigs/default.mhskel')); SB, SJ = SK['bones'], SK['joints']; W0 = json.load(open(D + '/rigs/default_weights.mhw'))['weights']
def bas_(V, b, u='head'): return V[SJ[SB[b][u]]].mean(0)
EK = ['spine05', 'spine03', 'spine01', 'neck01', 'head'] + [k + s for s in ('.L', '.R') for k in ('upperarm01', 'lowerarm01', 'wrist', 'finger3-1')] + [k + s for s in ('.L', '.R') for k in ('upperleg01', 'lowerleg01', 'foot')] + ['eye.L', 'eye.R']
def esle(b):
    k, s = (b.split('.') + [''])[:2]; r = s == 'R'
    if k == 'eye': return {20 if r else 19: 1}
    if k in ('root', 'pelvis', 'spine05'): return {0: 1}
    if k == 'spine04': return {0: .4, 1: .6}
    if k == 'spine03': return {1: 1}
    if k in ('spine02',): return {1: .35, 2: .65}
    if k in ('spine01', 'breast', 'clavicle'): return {2: 1}
    if k == 'shoulder01': return {2: .55, (9 if r else 5): .45}
    if k in ('neck01', 'neck02'): return {3: 1}
    if k == 'neck03': return {3: .6, 4: .4}
    a = 9 if r else 5; l = 16 if r else 13
    if k.startswith('upperarm'): return {a: 1}
    if k.startswith('lowerarm'): return {a + 1: 1}
    if k == 'wrist' or k.startswith('metacarpal') or k.startswith('finger1'): return {a + 2: 1}
    if k.startswith('finger'): return {a + 3: 1}
    if k.startswith('upperleg'): return {l: 1}
    if k.startswith('lowerleg'): return {l + 1: 1}
    if k == 'foot' or k.startswith('toe'): return {l + 2: 1}
    return {4: 1}
W = np.zeros((NV, 21))
for b, L in W0.items():
    for n, w in esle(b).items():
        for i, q in L: W[i, n] += q * w
W[W.sum(1) == 0, 4] = 1
for g, a, b, c in BF: # gözler tek kemiğe
    if g == 'helper-l-eye': W[[a[0], b[0], c[0]]] = np.eye(21)[19]
    if g == 'helper-r-eye': W[[a[0], b[0], c[0]]] = np.eye(21)[20]
W /= W.sum(1, keepdims=True)

# ---------- parmak pozu: serbest el ve kavrayan el ----------
def don(e, a):
    e = e / np.linalg.norm(e); x, y, z = e; c, s = np.cos(a), np.sin(a); C = 1 - c
    return np.array([[c + x * x * C, x * y * C - z * s, x * z * C + y * s], [y * x * C + z * s, c + y * y * C, y * z * C - x * s], [z * x * C - y * s, z * y * C + x * s, c + z * z * C]])
def parmak(V, bukum, bas, topla=0): # bukum: parmak başına (kök, orta, uç), bas: başparmak (kapanma, içeri, uç)
    V = V.copy()
    for s in ('L', 'R'):
        el = bas_(V, 'wrist.' + s); k2 = bas_(V, 'finger2-1.' + s); k5 = bas_(V, 'finger5-1.' + s); orta = bas_(V, 'finger3-1.' + s); y = orta - el; y /= np.linalg.norm(y); x = k2 - k5; x -= y * x.dot(y); x /= np.linalg.norm(x); n = np.cross(y, x) # avuç/sırt ekseni
        if s == 'R': n = -n
        # n: avuç içi yönü (içeri/aşağı); kontrol: başparmak ucu avuç tarafında
        uc = bas_(V, 'finger1-3.' + s) - orta
        yon = lambda f: (lambda v: v - n * v.dot(n) / n.dot(n))(bas_(V, f'finger{f}-3.' + s) - bas_(V, f'finger{f}-1.' + s)); u3 = yon(3); u3 /= np.linalg.norm(u3); nb = n / np.linalg.norm(n); donus = {f: np.arctan2(nb.dot(np.cross(yon(f), u3)), yon(f).dot(u3)) * topla for f in range(2, 6)} # duran elde parmaklar yan yana gelir
        for f in range(2, 6):
            if topla:
                m = np.zeros(NV)
                for t in range(1, 4):
                    for i, w in W0.get(f'finger{f}-{t}.{s}', []): m[i] += w
                tot = np.clip(m, 0, 1)
                for t in range(1, 4):
                    for u in ('head', 'tail'): tot[SJ[SB[f'finger{f}-{t}.{s}'][u]]] = 1
                ek = bas_(V, f'finger{f}-1.{s}'); V = V + tot[:, None] * ((V - ek) @ don(nb, donus[f]).T + ek - V)
            for j in range(3, 0, -1): # uçtan köke: her kemik kendi kökünde döner
                ek = bas_(V, f'finger{f}-{j}.{s}'); A = don(np.cross(y, n), bukum[f - 2][j - 1]); ids, ws = [], []
                m = np.zeros(NV)
                for t in range(j, 4):
                    for i, w in W0.get(f'finger{f}-{t}.{s}', []): m[i] += w
                tot = np.clip(m, 0, 1)
                for t in range(j, 4):
                    for u in ('head', 'tail'): tot[SJ[SB[f'finger{f}-{t}.{s}'][u]]] = 1
                V = V + tot[:, None] * ((V - ek) @ A.T + ek - V)
        for j, a, e in ((3, bas[2], np.cross(y, n)), (2, bas[2] * .6, np.cross(y, n)), (1, bas[1], y if s == 'L' else -y), (1, bas[0], np.cross(y, n))):
            ek = bas_(V, f'finger1-{j}.{s}'); m = np.zeros(NV)
            for t in range(j, 4):
                for i, w in W0.get(f'finger1-{t}.{s}', []): m[i] += w
            tot = np.clip(m, 0, 1)
            for t in range(j, 4):
                for u in ('head', 'tail'): tot[SJ[SB[f'finger1-{t}.{s}'][u]]] = 1
            V = V + tot[:, None] * ((V - ek) @ don(e, a).T + ek - V)
        if topla: # başparmak işaret parmağının yanına iner
            hd = y * .9 + x * .22 + n / np.linalg.norm(n) * .36; hd /= np.linalg.norm(hd)
            for j, oran in ((1, .5), (2, .55)):
                ek = bas_(V, f'finger1-{j}.{s}'); u = V[SJ[SB[f'finger1-3.{s}']['tail']]].mean(0) - ek; u /= np.linalg.norm(u); m = np.zeros(NV)
                for t in range(j, 4):
                    for i, w in W0.get(f'finger1-{t}.{s}', []): m[i] += w
                tot = np.clip(m, 0, 1)
                for t in range(j, 4):
                    for q in ('head', 'tail'): tot[SJ[SB[f'finger1-{t}.{s}'][q]]] = 1
                V = V + tot[:, None] * ((V - ek) @ don(np.cross(u, hd), np.arccos(np.clip(u.dot(hd), -1, 1)) * oran).T + ek - V)
    return V
SERBEST = ([(.3, .42, .24), (.36, .5, .3), (.42, .54, .33), (.46, .55, .34)], (.0, .0, .22), .85); KAVRA = ([(1.0, 1.25, .7), (1.05, 1.3, .75), (1.08, 1.3, .75), (1.1, 1.25, .7)], (.75, .95, .45)); GERGIN = ([(.05, .12, .06), (.0, .1, .06), (.04, .12, .07), (.1, .16, .08)], (-.05, -.1, .05)); PENCE = ([(.15, .75, .7), (.1, .8, .7), (.15, .8, .75), (.25, .85, .75)], (.0, .1, .5))
def uzat(V, kemik, kat): # kol/bacak/boyun uzatma: kemik ekseni boyunca
    V = V.copy()
    for b0, b1, ust in kemik:
        A, B = bas_(V, b0), bas_(V, b1); e = B - A; L = np.linalg.norm(e); e /= L; ids = [i for i, n in enumerate(EK)]; t = np.clip(((V - A) @ e) / L, 0, 1); m = np.zeros(NV)
        for k in ust: m = np.maximum(m, W[:, k])
        for j in SJ: # eklem küpleri
            pass
        V += (m * t * L * (kat - 1))[:, None] * e
    return V

# ---------- gövdeler ----------
IF_ = 'expression/units/caucasian/'
G = {
 'e_genc': makro('e', .52, .55, .5, .15), 'e_orta': makro('e', .72, .5, .62, 0), 'e_iri': makro('e', .68, .62, .92, .1), 'e_yasli': makro('e', .97, .35, .4, -.25),
 'k_genc': makro('k', .5, .45, .46, 0), 'k_orta': makro('k', .7, .45, .66, -.1), 'k_yasli': makro('k', .97, .35, .62, -.45), 'c_kiz': makro('k', .21, .45, .5, 0), 'c_oglan': makro('e', .21, .5, .45, 0),
 'yaratik': makro('e', .78, .3, .08, .9), 'el': makro('e', .55, .55, .45, .1) }
y = G['yaratik']; y = y + .8 * H('head/head-scale-vert-incr') + .9 * H('chin/chin-jaw-drop-incr') + .7 * H('eyes/l-eye-bag-incr') + .7 * H('eyes/r-eye-bag-incr') + .8 * H('neck/neck-scale-vert-incr') + .9 * H('cheek/l-cheek-volume-decr') + .9 * H('cheek/r-cheek-volume-decr') + .8 * H('eyes/l-eye-scale-incr') + .8 * H('eyes/r-eye-scale-incr') + .6 * H('nose/nose-volume-decr') + 1. * H('head/head-fat-decr')
G['yaratik'] = y
for k in G: G[k] = parmak(G[k], *(KAVRA if k == 'el' else PENCE if k == 'yaratik' else SERBEST))
GERG = parmak(makro('e', .55, .5, .5, .1), *GERGIN); G['muayene'] = GERG
GAD = list(G)

# ---------- yüz biçimleri (seyrek) ve mimikler ----------
YB = ['head/head-oval', 'head/head-round', 'head/head-square', 'head/head-triangular', 'head/head-fat-incr', 'head/head-fat-decr', 'head/head-scale-horiz-decr', 'head/head-scale-vert-incr', 'nose/nose-hump-incr', 'nose/nose-scale-horiz-incr', 'nose/nose-scale-vert-incr', 'nose/nose-point-up', 'nose/nose-point-down', 'nose/nose-scale-depth-incr', 'mouth/mouth-scale-horiz-incr', 'mouth/mouth-scale-horiz-decr', 'mouth/mouth-lowerlip-volume-incr', 'mouth/mouth-upperlip-volume-decr', 'mouth/mouth-angles-down', 'chin/chin-width-incr', 'chin/chin-prominent-incr', 'chin/chin-height-incr', 'chin/chin-prognathism-decr', 'forehead/forehead-temple-decr', 'forehead/forehead-trans-forward', 'neck/neck-scale-horiz-incr', 'neck/neck-double-incr', 'eyes/*eye-scale-decr', 'eyes/*eye-bag-incr', 'eyes/*eye-corner1-down', 'eyes/*eye-corner1-up', 'eyes/*eye-trans-in', 'eyes/*eye-trans-out', 'eyes/*eye-height2-decr', 'cheek/*cheek-bones-incr', 'cheek/*cheek-volume-incr', 'cheek/*cheek-volume-decr', 'ears/*ear-scale-incr', IF_ + 'eyebrows-left-down+' + IF_ + 'eyebrows-right-down', IF_ + 'eyebrows-left-inner-up+' + IF_ + 'eyebrows-right-inner-up', IF_ + 'mouth-corner-puller', IF_ + 'mouth-depression', IF_ + 'eye-left-slit+' + IF_ + 'eye-right-slit', IF_ + 'mouth-parling', IF_ + 'eye-left-opened-up+' + IF_ + 'eye-right-opened-up']
def birles(a):
    o = np.zeros((NV, 3))
    for q in a.split('+'):
        for s in (('l-', 'r-') if '*' in q else ('',)): o += H(q.replace('*', s))
    return o
KIRP = birles(IF_ + 'eye-left-closure+' + IF_ + 'eye-right-closure'); AGIZ = birles(IF_ + 'mouth-open')

# ---------- parçalar ----------
def mhclo(yol):
    R, sc, dl, md = [], [None] * 3, set(), 0; o = ''
    for s in open(yol, errors='ignore'):
        q = s.split()
        if not q or s[0] == '#': continue
        if q[0] in ('x_scale', 'y_scale', 'z_scale'): sc['xyz'.index(q[0][0])] = (int(q[1]), int(q[2]), float(q[3]))
        elif q[0] == 'obj_file': o = q[1]
        elif q[0] == 'verts': md = 1
        elif q[0] == 'delete_verts': md = 2
        elif md == 1 and re.match(r'^-?\d', q[0]):
            if len(q) == 1: R.append((int(q[0]),) * 3 + (1., 0., 0., 0., 0., 0.))
            elif len(q) >= 9: R.append(tuple(int(k) for k in q[:3]) + tuple(float(k) for k in q[3:9]))
            else: R.append(tuple(int(k) for k in q[:3]) + tuple(float(k) for k in q[3:6]) + (0., 0., 0.))
        elif md == 2 and re.match(r'^[\d\s-]+$', s):
            t = s.replace('-', ' - ').split(); i = 0
            while i < len(t):
                if i + 2 < len(t) and t[i + 1] == '-': dl.update(range(int(t[i]), int(t[i + 2]) + 1)); i += 3
                else: dl.add(int(t[i])); i += 1
        elif md == 1 and R: md = 0
    return R, sc, dl, o
def bul(ad):
    for d in glob.glob(PK + '/*/*/' + ad):
        if glob.glob(d + '/*.mhclo'): return d
    raise SystemExit('yok: ' + ad)
def tekil(F): # (köşe, uv) çiftleri
    m, K, I = {}, [], []
    for t in F:
        for q in t:
            if q not in m: m[q] = len(K); K.append(q)
            I.append(m[q])
    return np.array(K), np.array(I, np.uint32)
def sadeles(P, UV, I, hedefler): # meshoptimizer: aynı köşelerle daha az üçgen
    with tempfile.TemporaryDirectory() as t:
        P.astype('<f4').tofile(t + '/p'); UV.astype('<f4').tofile(t + '/u'); I.astype('<u4').tofile(t + '/i')
        subprocess.run(['node', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sadeles.mjs'), t, NM, json.dumps(hedefler)], check=True); return [np.fromfile(f'{t}/o{n}', '<u4') for n in range(len(hedefler))]
blob, kafa = bytearray(), {}
def koy(a):
    while len(blob) % 4: blob.append(0)
    o = len(blob); blob.extend(a.tobytes()); return [o, len(a.ravel())]
REF = 'e_orta'
def fit(R, sc, V):
    r = np.array([q[:3] for q in R]); w = np.array([q[3:6] for q in R]); d = np.array([q[6:9] for q in R]); s = np.array([abs(V[q[0], k] - V[q[1], k]) / q[2] if q else 1 for k, q in enumerate(sc)])
    return np.einsum('ij,ijk->ik', w, V[r]) + d * s
parcalar, silme = {}, {}
def bilesen(nv, I): # bağlı bileşenler
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    I = I.reshape(-1, 3); a = np.concatenate([I[:, 0], I[:, 1]]); b = np.concatenate([I[:, 1], I[:, 2]]); return connected_components(coo_matrix((np.ones(len(a)), (a, b)), shape=(nv, nv)), False)[1]
def parca(ad, kaynak, uvf=None, tris=(2600, 700), en=None, alt=None, govde=REF, ekF=None):
    d = bul(kaynak) if '/' not in kaynak else kaynak; R, sc, dl, o = mhclo(glob.glob(d + '/*.mhclo')[0]); V, T, F = obj(d + '/' + o) if os.path.exists(d + '/' + o) else obj(glob.glob(d + '/*.obj')[0]); assert len(R) == len(V), (ad, len(R), len(V))
    F = [f[1:] for f in F]; K, I = tekil(F); P = fit(R, sc, G[govde])[K[:, 0]]; UV = T[K[:, 1]]; UV = UV if uvf is None else uvf(UV)
    n0 = len(I) // 3; L = [I]
    if n0 > tris[0] * 1.15: L[0] = sadeles(P, UV, I, [tris[0]])[0]
    L.append(sadeles(P, UV, L[0], [min(tris[1], len(L[0]) // 3)])[0])
    kul = np.unique(np.concatenate(L)); ye = np.full(len(K), -1); ye[kul] = np.arange(len(kul)); K = K[kul]; UV = UV[kul]; L = [ye[q].astype('<u2') for q in L]; P = P[kul]
    bl = bilesen(len(V), np.array([[q[0] for q in f] for f in F]).ravel()); slot = np.zeros(len(K), 'u1')
    if alt is not None:
        ym = {b: np.median(fit(R, sc, G[govde])[bl == b][:, 1]) for b in np.unique(bl)}; slot = np.array([1 if ym[bl[k]] < alt else 0 for k in K[:, 0]], 'u1')
    r = np.array([R[k][:3] for k in K[:, 0]], '<u2'); w = np.array([R[k][3:6] for k in K[:, 0]]); of = np.array([R[k][6:9] for k in K[:, 0]])
    ws = float(min(8000, 32000 / np.abs(w).max())); ds = float(min(3000, 32000 / max(1e-6, np.abs(of).max())))
    u, tek = np.unique(K[:, 0], return_inverse=True)
    parcalar[ad] = { 'n': len(K), 'r': koy(r), 'w': koy(np.round(w * ws).astype('<i2')), 'd': koy(np.round(of * ds).astype('<i2')), 'ws': ws, 'ds': ds, 'uv': koy(np.clip(np.round(UV * 16384), -32768, 32767).astype('<i2')), 'kay': koy(tek.astype('<u2')), 'slot': koy(slot), 'i': [koy(q) for q in L], 'sc': [[int(q[0]), int(q[1]), q[2]] if q else None for q in sc] }
    if dl: silme[ad] = dl
    print(f'{ad:14s} köşe {len(K):5d}  üçgen {[len(q)//3 for q in L]}  sil {len(dl)}')

# ten: tabanın kendisi; doku yeniden paketlenir (baş ve eller büyük, gövde küçük)
TW, TH = 1280, 1408
def adalar(): # uv adası -> bölge: sınır hesabı köşe köşe yapılırsa avucun ortasından geçiyor
    ust = np.arange(len(BT))
    def kok(i):
        while ust[i] != i: ust[i] = ust[ust[i]]; i = ust[i]
        return i
    for f in BF:
        if f[0] == 'body':
            a = kok(f[1][1])
            for q in f[2:]: ust[kok(q[1])] = a
    kk = np.array([kok(i) for i in range(len(BT))]); u, v = BT[:, 0], 1 - BT[:, 1]; bas = (u > .63) & (v > .17) & (v < .857); el = (v > .783) & (u > .345) & (u < .7999) & ~bas; o = np.zeros(len(BT), int)
    for k in np.unique(kk):
        m = kk == k; o[m] = 1 if bas[m].mean() > .5 and u[m].max() - u[m].min() > .2 else 2 if v[m].min() > .775 and u[m].min() > .34 and u[m].max() < .81 else 0 if not bas[m].all() else 1
    return o
ADA = adalar(); print('uv adaları', np.bincount(ADA))
def tenUV(T, idx): # kaynak uv -> atlas uv (v aşağı)
    u, v = T[:, 0], 1 - T[:, 1]; o = np.zeros_like(T); bol = ADA[idx]; bas, el, g = bol == 1, bol == 2, bol == 0; _ = (u > .63) & (v > .17) & (v < .857); el = (v > .783) & (u > .345) & (u < .7999) & ~bas; g = ~(bas | el)
    o[bas] = np.c_[(u[bas] - .632) * 2048 / TW, (v[bas] - .176) * 2048 / TH]
    sol = el & (u < .572); sag = el & ~sol
    for m, x0, y0 in ((sol, .345, 0), (sag, .572, 440)): o[m] = np.c_[(754 + (u[m] - x0) * 2048) / TW, (y0 + (v[m] - .783) * 2048) / TH]
    o[g] = np.c_[(754 + u[g] * 526) / TW, (882 + v[g] * 526) / TH]; return o
F = [f[1:] for f in BF if f[0] == 'body']; K, I = tekil(F); UV = tenUV(BT[K[:, 1]], K[:, 1]); P = G[REF][K[:, 0]]
L = [I, *sadeles(P, UV, I, [2600])]; parcalar['ten'] = { 'n': len(K), 'taban': koy(K[:, 0].astype('<u2')), 'uv': koy(np.round(UV * 16384).astype('<i2')), 'i': [koy(q.astype('<u2')) for q in L] }; print('ten', len(K), [len(q) // 3 for q in L])
HIZLI = os.environ.get('HIZLI') # dokular hazırsa atla
def tenDoku(ad, yol, f=None):
    if HIZLI and os.path.exists(f'{OUT}/ten_{ad}.webp'): return
    s = Image.open(yol).convert('RGB').resize((2048, 2048), Image.LANCZOS); o = Image.new('RGB', (TW, TH)); X = lambda a: int(round(a * 2048))
    o.paste(s.resize((526, 526), Image.LANCZOS), (754, 882)); o.paste(s.crop((X(.632), X(.176), 2048, X(.176) + 1408)), (0, 0)); o.paste(s.crop((X(.345), X(.783), X(.572), X(.783) + 440)), (754, 0)); o.paste(s.crop((X(.572), X(.783), X(.80), X(.783) + 440)), (754, 440))
    if f: o = f(o)
    o.save(f'{OUT}/ten_{ad}.webp', quality=80, method=6)
def biyikli(o): # üst dudağa tel tel bıyık: yüzeydeki yön dokuya taşınır
    from PIL import ImageDraw
    rg = np.random.default_rng(4); V = G['e_yasli']; m = np.nonzero(np.abs(H('mouth/mouth-philtrum-volume-incr')).max(1) > .01)[0]; c = V[m].mean(0); X = o.convert('RGB'); d = ImageDraw.Draw(X); say = 0
    for g, a, b, e in BF:
        if g != 'body': continue
        q = V[[a[0], b[0], e[0]]]; w = q.mean(0); x = abs(w[0])
        if x > .36 or w[2] < c[2] - .45 or not (-.115 - x * .30 < w[1] - c[1] + .0 < .075 - x * .32): continue
        t = tenUV(BT[[a[1], b[1], e[1]]], [a[1], b[1], e[1]]) * [TW, TH]; E = np.c_[q[1] - q[0], q[2] - q[0]]; alan = np.linalg.norm(np.cross(E[:, 0], E[:, 1])) / 2; J = np.c_[t[1] - t[0], t[2] - t[0]] @ np.linalg.pinv(E)
        for _ in range(int(alan * 26000 + rg.random())):
            u, v = rg.random(2)
            if u + v > 1: u, v = 1 - u, 1 - v
            p = t[0] + (t[1] - t[0]) * u + (t[2] - t[0]) * v; y = np.array([np.sign(w[0]) * (.25 + x * 2.2) + rg.normal() * .12, -.8, .05]); y = J @ (y / np.linalg.norm(y) * (.05 + rg.random() * .045)); k = int(48 + rg.random() * 78); d.line([tuple(p), tuple(p + y)], fill=(k + 6, k + 2, k - 4), width=1 if rg.random() < .7 else 2); say += 1
    print('bıyık teli', say); return X
SKN = {'e_genc': 'young_caucasian_male2', 'e_orta': 'middleage_caucasian_male', 'e_yasli': 'old_caucasian_male', 'e_sakal': 'jartur69_middleage_slavic_male_with_genitals_and_beard', 'e_aksakal': 'jartur69_old_slavic_male_with_genitals_and_beard', 'e_yara': 'mindfront_aksel_skin', 'e_esmer': 'onlytheghosts_old_eurasian_male', 'k_genc': 'young_caucasian_female', 'k_orta': 'middleage_caucasian_female', 'k_yasli': 'old_caucasian_female', 'k_esmer': 'onlytheghosts_young_eurasian_female', 'y_olu': 'naim_abbassi_zombie_skin', 'y_kadin': 'sohh_female_zombie_skin', 'y_beyaz': 'reizibarrientos_white_walker_skin'}
for k, s in SKN.items():
    d = glob.glob(PK + '/*/skins/' + s)[0]; f = [q for q in glob.glob(d + '/*.png') if not re.search('NRM|SPEC|bump|NORMAL', q)][0]; ISLER.append(HAVUZ.submit(tenDoku, k, f)) # noqa
    if k == 'e_yasli': ISLER.append(HAVUZ.submit(tenDoku, 'e_biyik', f, biyikli))

# yüz eki: gözler, kaş, kirpik, diş, dil tek dokuda (1024x1024)
A = Image.new('RGBA', (1024, 1024), (0, 0, 0, 0)); goz = ['brown', 'blue', 'green', 'grey', 'brownlight']
for i, g in enumerate(goz): A.paste(Image.open(f'{SYS}/eyes/materials/{g}_eye.png').convert('RGBA').resize((256, 256), Image.LANCZOS), ((i % 4) * 256, (i // 4) * 256))
KAS = ['001', '002', '006', '009', '012', '010']
kutu_ = {}
def ekle(ad, yol, x, y, w, h, renk=None):
    t = Image.open(yol).convert('RGBA'); t = t.resize((w, h), Image.LANCZOS); A.paste(t, (x, y)); kutu_[ad] = (x, y, w, h)
ekle('dis', SYS + '/teeth/teeth_base/teeth.png', 256, 256, 384, 384); ekle('dil', SYS + '/tongue/tongue01/tongue01_diffuse.png', 640, 256, 128, 128); ekle('kirpik', SYS + '/eyelashes/eyelashes01/eyelashes01.png', 768, 256, 256, 256)
for i, k in enumerate(KAS): ekle('kas' + k, f'{SYS}/eyebrows/eyebrow{k}/eyebrow{k}.png', (i % 4) * 256, 640 + (i // 4) * 192, 256, 192)
def yer(ad): x, y, w, h = kutu_[ad]; return lambda T: np.c_[(x + T[:, 0] % 1.0001 * w) / 1024, (y + (1 - T[:, 1] % 1.0001) * h) / 1024]
A.save(OUT + '/yuzek.webp', quality=88, method=6, exact=True)
parca('goz', SYS + '/eyes/low-poly', lambda T: np.c_[T[:, 0] * .25, (1 - T[:, 1]) * .25], (400, 200)); parca('dis', SYS + '/teeth/teeth_base', yer('dis'), (1500, 60)); parca('dil', SYS + '/tongue/tongue01', yer('dil'), (400, 40)); parca('kirpik', SYS + '/eyelashes/eyelashes01', yer('kirpik'), (400, 60))
for k in KAS: parca('kas' + k, f'{SYS}/eyebrows/eyebrow{k}', yer('kas' + k), (300, 60))

ters = lambda T: np.c_[T[:, 0], 1 - T[:, 1]]
def doku(ad, d, boy=1024, nb=512, gri=False, ao=True, alfa=False, parlak=1., q=80, ren=None):
    m = [x for x in glob.glob(d + '/*.mhmat')][0]; t = open(m, errors='ignore').read(); al = lambda k: (re.findall(rf'^{k}\s+(\S.*?)\s*$', t, re.M) or [None])[0]; yol = lambda k: d + '/' + os.path.basename(al(k)) if al(k) else None
    f = yol('normalmapTexture')
    if HIZLI and os.path.exists(f'{OUT}/{ad}.webp'): return bool(f and nb)
    c = Image.open(yol('diffuseTexture')); en = max(c.size); c = c.convert('RGBA' if alfa else 'RGB'); s = min(1, boy / en); c = c.resize((max(4, round(c.width * s)), max(4, round(c.height * s))), Image.LANCZOS); a = np.asarray(c).astype('f4') / 255; r = a[..., :3]
    if ren: r = r * np.array(ren)
    f = yol('aomapTexture')
    if ao and f: o = np.asarray(Image.open(f).convert('L').resize(c.size, Image.LANCZOS)).astype('f4')[..., None] / 255; r = r * (.35 + .65 * o)
    if gri: g = r @ np.array([.3, .59, .11]); al_ = a[..., 3] > .4 if alfa else g > .02; ort = np.median(g[al_]) if al_.any() else .5; r = np.repeat(np.clip(g / max(ort, .03) * .6, 0, 1)[..., None], 3, 2)
    if alfa: # saç: büyük parlama lekelerini at, tel ayrıntısını bırak
        g = r[..., 0]; bul_ = np.asarray(Image.fromarray((g * 255).astype('u1')).filter(ImageFilter.GaussianBlur(14))).astype('f4') / 255; g = np.clip(.5 + (g - bul_) * .95 + (bul_ - .5) * .22, .04, 1); r = np.repeat(g[..., None], 3, 2)
    if ad in OZEL: r = OZEL[ad](r)
    r = np.clip(r * parlak, 0, 1); a = np.concatenate([r, a[..., 3:]], 2) if alfa else r; Image.fromarray((a * 255).astype('u1')).save(f'{OUT}/{ad}.webp', quality=q, method=6)
    f = yol('normalmapTexture')
    if f and nb: Image.open(f).convert('RGB').resize((nb, nb), Image.LANCZOS).save(f'{OUT}/{ad}_n.webp', quality=82, method=6)
    return bool(f and nb)
gr = lambda r: (r @ np.array([.3, .59, .11]))[..., None]
def _mont(r): # kot kalır, ceket boyanabilir gri olur
    kot = np.clip((r[..., 2:3] - r[..., 0:1]) * 9 - .5, 0, 1); g = gr(r); return kot * (r * .8 + g * .2) + (1 - kot) * np.clip(g * 2.6 + .1, 0, .95)
def _saglik(r):
    from PIL import ImageDraw, ImageFont
    im = Image.fromarray((np.clip(r, 0, 1) * 255).astype('u1')); d = ImageDraw.Draw(im); w, h = im.size; d.rectangle([w * .565, h * .57, w, h], fill=(214, 20, 16)); d.ellipse([w * .60, h * .60, w * .97, h * .97], fill=(222, 218, 205)); f = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf', int(w * .125)); d.text((w * .785, h * .785), 'S-12', font=f, fill=(30, 44, 60), anchor='mm'); d.rectangle([w * .56, 0, w, h * .08], fill=(40, 40, 40)); r = np.asarray(im).astype('f4') / 255; return (r * .8 + gr(r) * .2) * .72
OZEL = {'mont': _mont, 'saglik': _saglik, 'kapson': lambda r: .5 + .45 * r, 'kazak2': lambda r: r * 1.9, 'etek': lambda r: (r * .5 + gr(r) * .5) * 1.25, 'tulum': lambda r: (r * .6 + gr(r) * .4) * 2.6, 'bot': lambda r: r * 2.2 + .03, 'desenli': lambda r: r * .65 + gr(r) * .35, 'takim': lambda r: r * .55 + gr(r) * .45}
GIY = [ # ad, kaynak, üçgen, alt parça eşiği (dm), gri, gövde
 ('mont', 'male_casualsuit05', (4600, 1100), -1.2, 0, 'e_orta'), ('takim', 'toigo_male_double-breasted_suit', (5200, 1100), -1.2, 0, 'e_orta'), ('kazak', 'mindfront_knitted_sweater_01', (2400, 600), None, 1, 'e_orta'), ('kazak2', 'mindfront_knitted_sweater_02', (2400, 600), None, 1, 'e_orta'),
 ('tulum', 'elvs_male_coveralls_1', (6500, 1200), None, 0, 'e_orta'), ('gomlek', 'elvs_male_shirt_untucked_bd1', (4600, 800), None, 1, 'e_orta'), ('saglik', 'elvs_emt_uniform_jacket_female', (6000, 1100), None, 0, 'k_genc'), ('sagpan', 'elvs_emt_uniform_pants_female', (3600, 700), None, 0, 'k_genc'),
 ('kapson', 'elvs_hooded_sweat_jacket1', (5600, 1000), None, 1, 'k_genc'), ('eskikazak', 'janexx_old_female_sweater', (2800, 700), None, 1, 'k_genc'), ('hirka', 'mindfront_cardigan_long_open_front', (4600, 900), None, 1, 'k_genc'), ('desenli', 'mindfront_lusekofta', (2600, 700), None, 0, 'k_genc'), ('etek', 'female_elegantsuit01', (3800, 900), None, 0, 'k_genc'),
 ('yunpan', 'toigo_wool_pants', (2700, 600), None, 1, 'e_orta'), ('bot', 'shoes03', (2600, 500), None, 0, 'e_orta'), ('bot2', 'toigo_ankle_boots_male', (2600, 500), None, 0, 'e_orta'),
 ('bere', 'mindfront_knitted_hat_01', (460, 200), None, 1, 'e_orta'), ('kasket', 'elvs_male_flat_cap1', (1500, 300), None, 1, 'e_orta'), ('kep', 'mindfront_patrol_cap', (740, 250), None, 1, 'e_orta'), ('fotr', 'fedora01', (1240, 300), None, 1, 'e_orta'), ('serpa', 'mindfront_sherpa_hat', (2000, 350), None, 0, 'e_orta'), ('migfer', 'mindfront_helmet_kz45', (3200, 500), None, 0, 'e_orta')]
nrm = {}
for ad, k, u, alt, gri, gv in GIY:
    d = bul(k); parca(ad, k, ters, u, alt=alt, govde=gv); kucuk = ad in ('bere', 'kasket', 'kep', 'fotr', 'serpa', 'migfer', 'bol', 'bot', 'bot2'); nrm[ad] = HAVUZ.submit(doku, ad, d, 512 if kucuk else 1024, 256 if kucuk else 512, gri)
SAC = [('sac1', 'short01', 3400), ('sac2', 'short02', 3300), ('sac3', 'short03', 1900), ('sac4', 'short04', 1000), ('atkuyruk', 'ponytail01', 4600), ('uzun', 'long01', 3800), ('orgu', 'braid01', 4600), ('kut', 'bob01', 5200)]
for ad, k, u in SAC: d = bul(k); parca(ad, k, ters, (u, 700), govde='k_genc'); ISLER.append(HAVUZ.submit(doku, ad, d, 768, 0, 1, alfa=True, q=84))

# gövde konumları: yalnız kullanılan taban köşeleri
kul = np.zeros(NV, bool); kul[parcalar and np.frombuffer(bytes(blob), '<u2', parcalar['ten']['n'], parcalar['ten']['taban'][0])] = 1
for p in parcalar.values():
    if 'r' in p: kul[np.frombuffer(bytes(blob), '<u2', p['n'] * 3, p['r'][0])] = 1; [kul.__setitem__([q[0], q[1]], True) for q in p['sc'] if q]
EKI = [SJ[SB[b]['head']] for b in EK + ['finger2-1.L', 'finger5-1.L', 'finger2-1.R', 'finger5-1.R']]
for q in EKI: kul[q] = 1
ids = np.nonzero(kul)[0]; ye = np.full(NV, 65535); ye[ids] = np.arange(len(ids)); print('taban köşe', len(ids))
def yaz(a): return koy(np.clip(np.round(a[ids] / 10 * 20000), -32768, 32767).astype('<i2')) # birim: 0.05 mm
for ad, p in parcalar.items():
    for k in ('taban', 'r'):
        if k in p: q = np.frombuffer(bytes(blob), '<u2', p[k][1], p[k][0]); blob[p[k][0]:p[k][0] + 2 * p[k][1]] = ye[q].astype('<u2').tobytes()
    if 'sc' in p: p['sc'] = [[int(ye[q[0]]), int(ye[q[1]]), q[2] / 10 * 10] if q else None for q in p['sc']]
govdeler = {k: yaz(v) for k, v in G.items()}
def seyrek(d):
    d = d[ids]; m = np.nonzero(np.abs(d).max(1) > .004)[0]; s = np.abs(d).max() or 1; return [koy(m.astype('<u2')), koy(np.round(d[m] / s * 127).astype('i1')), s / 10]
bicim = {re.sub(r'.*/', '', k.split('+')[0]).replace('*', '').replace('-left', '').replace('l-', ''): seyrek(birles(k)) for k in YB}
Wn = W[ids]; s4 = np.argsort(-Wn, 1)[:, :4]; w4 = np.take_along_axis(Wn, s4, 1); w4 /= w4.sum(1, keepdims=True)
# altıncı parmak ve eksik parmak için: 4. ve 5. parmak köşeleri (sol/sağ)
prm = {}
for f in (2, 4, 5):
    for s in 'LR':
        m = np.zeros(NV); [m.__setitem__([i for i, _ in W0.get(f'finger{f}-{t}.{s}', [])], 1) for t in (1, 2, 3)]; prm[f'{f}{s}'] = koy(np.nonzero(m[ids])[0].astype('<u2'))
nrm = {k: v.result() for k, v in nrm.items()}; [q.result() for q in ISLER]
# silme maskeleri
sil_ = {}
for ad, dl in silme.items(): m = np.zeros(NV, bool); m[[q for q in dl if q < NV]] = 1; sil_[ad] = koy(np.packbits(m[ids], bitorder='little'))
kafa = dict(nv=len(ids), govde=govdeler, parca=parcalar, bicim=bicim, kirp=seyrek(KIRP), agiz=seyrek(AGIZ), kemik=koy(s4.astype('u1')), agirlik=koy(np.round(w4 * 255).astype('u1')), eklem=[[int(ye[i]) for i in q] for q in EKI], sil=sil_, parmak=prm, nrm=nrm, ten=[TW, TH])
veri = base64.b64encode(bytes(blob)).decode(); open(OUT + '/veri.js', 'w').write('// arac/insan/uret.py üretir. İnsan modeli: MakeHuman (CC0). Giysi ve eşya sahipleri README içinde.\nconst InsanVeri={k:' + json.dumps(kafa, separators=(',', ':')) + ',b:"' + veri + '"};\n')
print('veri', len(blob) // 1024, 'KB; dokular', sum(os.path.getsize(f) for f in glob.glob(OUT + '/*.webp')) // 1024, 'KB')
