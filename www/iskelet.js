// İnsan hareketi: ayaklar dünyada bastığı yere kilitlenir, bacak ve kollar ters kinematikle çözülür.
const Iskelet = (() => {
  const { sin, cos, sqrt, atan2, PI, abs, max, min, hypot } = Math, cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, aci = a => atan2(sin(a), cos(a)), kar = (a, b, t) => a + (b - a) * t;
  const V = { t: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], c: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], k: (a, s) => [a[0] * s, a[1] * s, a[2] * s], n: a => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, d: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], x: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l: (a, b, t) => [kar(a[0], b[0], t), kar(a[1], b[1], t), kar(a[2], b[2], t)] };
  // 3x3 matris, satır satır
  const mm = (a, b) => { const o = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]; return o; }, mv = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]], tr = m => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
  const rx = a => { const s = sin(a), c = cos(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }, ry = a => { const s = sin(a), c = cos(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }, rz = a => { const s = sin(a), c = cos(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const taban = (d, p) => { const y = V.n(d), x = V.n(V.x(y, p)), z = V.x(x, y); return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; }; // sütunlar x,y,z
  const cevir = (d0, p0, d, p) => mm(taban(d, p), tr(taban(d0, p0)));
  function ikiKemik(A, C, l1, l2, kutup) { // A'dan C'ye; dirsek ya da diz yerini verir
    let v = V.c(C, A), d = hypot(...v); const m = (l1 + l2) * .9985; if (d > m) { v = V.k(v, m / d); C = V.t(A, v); d = m; } d = max(d, abs(l1 - l2) + .02); const n = V.n(v), p = V.n(V.c(kutup, V.k(n, V.d(kutup, n)))), a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = sqrt(max(0, l1 * l1 - a * a)); return [V.t(A, V.t(V.k(n, a), V.k(p, h))), C];
  }

  /* kayıtlı insan hareketi (CMU mocap): kanallar kalça 3, leğen/göğüs/baş dördeyleri, sonra iki yan için taban önü 3, eğim, yön, üst kol 3, ön kol 3, el 3, başparmak yanı 3 */
  const HV = typeof Hareket !== 'undefined' ? Hareket : typeof require !== 'undefined' ? require('./insan/hareket.js') : null, KN = 49;
  const HB = (() => { const s = atob(HV.b), a = new Uint8Array(s.length); for (let i = 0; i < a.length; i++) a[i] = s.charCodeAt(i); return new Int16Array(a.buffer); })();
  const orta = {}, klip = (t, ad) => { const q = HV[t][ad]; if (!orta[t + ad]) { const m = new Float32Array(KN); for (let i = 0; i < q[1]; i++) for (let j = 0; j < KN; j++) m[j] += HB[(q[0] + i * KN) + j] / 8192 / q[1]; orta[t + ad] = m; } return q; };
  const ornek = (q, u, o) => { const n = q[1], x = ((u % 1) + 1) % 1 * n, i = x | 0, t = x - i, a = q[0] + i * KN, b = q[0] + (i + 1) % n * KN; let is = 1; for (let j = 0; j < KN; j++) { if (j === 3 || j === 7 || j === 11) { let d = 0; for (let k = 0; k < 4; k++) d += HB[a + j + k] * HB[b + j + k]; is = d < 0 ? -1 : 1; } else if (j === 15) is = 1; o[j] = (HB[a + j] * (1 - t) + HB[b + j] * t * is) / 8192; } return o; };
  const kat = (o, p, w, i0 = 0) => { if (w <= 0) return o; let is = 1; for (let j = i0; j < KN; j++) { if (j === 3 || j === 7 || j === 11) { let d = 0; for (let k = 0; k < 4; k++) d += o[j + k] * p[j + k]; is = d < 0 ? -1 : 1; } else if (j === 15) is = 1; o[j] += (p[j] * is - o[j]) * w; } return o; };
  const dor = (o, i, g = 1) => { let x = o[i] * g, y = o[i + 1] * g, z = o[i + 2] * g, w = o[i + 3]; if (w < 0) { x = -x; y = -y; z = -z; w = -w; } const l = 1 / (hypot(x, y, z, w) || 1); x *= l; y *= l; z *= l; w *= l; return [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]; };
  const u3 = (o, i) => [o[i], o[i + 1], o[i + 2]], DURUS = (() => { const o = new Float32Array(KN); o[1] = .992; o[6] = o[10] = o[14] = 1; [1, -1].forEach((s, i) => { const b = 15 + i * 17; o.set([s * .12, 0, .14, 0, s * .12, s * .16, -.985, .02, s * .07, -.985, .16, s * .03, -.985, .17, -s * .35, .1, .93], b); }); return o; })();
  /* gövde: kayıttaki kalça ve göğüs açıları insan sınırlarına yumuşakça çekilir, kaydın kalıcı eğriliği atılır.
     açılar [dönme, öne eğim, yana yatma]; leğen gövde yönüne, göğüs leğene göre */
  const acilar = R => [atan2(R[2], R[8]), Math.asin(cl(-R[5], -1, 1)), atan2(R[3], R[4])], acidan = a => mm(ry(a[0]), mm(rx(a[1]), rz(a[2]))), yum = (v, m) => m * Math.tanh(v / m);
  const dortlu = a => { const [y, x, z] = a.map(v => v / 2), a1 = sin(y), b1 = cos(y), a2 = sin(x), b2 = cos(x), a3 = sin(z), b3 = cos(z); return [b1 * a2 * b3 + a1 * b2 * a3, a1 * b2 * b3 - b1 * a2 * a3, b1 * b2 * a3 - a1 * a2 * b3, b1 * b2 * b3 + a1 * a2 * a3]; };
  const SINIR = { bek: { l: [.07, .025, .035], g: [.13, .05, .035], x: .02, on: .02 }, yur: { l: [.11, .025, .055], g: [.17, .03, .06], x: .05, on: .035 } }, egri = {};
  const govdeOrta = (t, ad) => egri[t + ad] || (() => { const q = HV[t][ad], o = new Float32Array(KN), m = [0, 0, 0, 0, 0, 0, 0, 0]; for (let i = 0; i < q[1]; i++) { ornek(q, i / q[1], o); const a = acilar(dor(o, 3)), b = acilar(dor(o, 7)); for (let j = 0; j < 3; j++) { m[j] += a[j] / q[1]; m[3 + j] += aci(b[j] - a[j]) / q[1]; } m[6] += o[0] / q[1]; m[7] += o[2] / q[1]; } return egri[t + ad] = m; })();
  const duzelt = (o, t, ad) => { const m = govdeOrta(t, ad), S = SINIR[t], a = acilar(dor(o, 3)), b = acilar(dor(o, 7)), yas = ad === 'y' ? .13 : 0, L = [0, 1, 2].map(j => yum(aci(a[j] - m[j]), S.l[j]) + (j === 1 ? S.on * .5 + yas * .25 : 0)), G = [0, 1, 2].map(j => L[j] + yum(aci(b[j] - a[j] - m[3 + j]), S.g[j]) + (j === 1 ? S.on + yas : 0));
    G[2] -= L[2] * .8; /* kalça yana yatınca göğüs karşılar, omuzlar yere paralel kalır */ o[0] = yum(o[0] - m[6], S.x); o[2] = yum(o[2] - m[7], .025); o.set(dortlu(L), 3); o.set(dortlu(G), 7); return o; };
  const A1_ = new Float32Array(KN), A2_ = new Float32Array(KN), A3_ = new Float32Array(KN), sec = L => L[Math.random() * L.length | 0];
  const TURLER = { e: [['n', 's', 'd', 'n'], ['n', 'd']], k: [['k', 'd', 'k'], ['k', 'n']], y: [['s', 'd'], ['y']], c: [['n', 'd'], ['d', 'n']] };

  /* küçük hareketler: [yer, parmak yönü, başparmak yönü, parmak büküklüğü], sol ve sağ el.
     yer: 'g' göğse göre, 'a' ağza göre, 'z' iki gözün ortasına göre; baş dönünce el de onunla gider */
  const JEST = {
    ov: { s: 3.8, k: 'g', el: (t, sn) => [1, -1].map(s => [[s * .02, -.17 + s * .014 * sn(t * 7), .27 + s * .016 * sn(t * 7)], [-s * .5, .3, .8], [0, .85, -.35], .75]) },
    saat: { s: 2.8, k: 'g', el: () => [[[-.03, -.05, .29], [-.96, .06, .12], [0, .55, -.83], .55], null], bas: () => [.12, .5] },
    oks: { s: 2.3, k: 'a', el: (t, sn) => [null, [[-.022, -.012 + .007 * sn(t * 14), .062], [.62, .74, -.12], [-.1, .15, -1], 1.35]], bas: (t, sn) => [.06, .26 + .1 * max(0, sn(t * 9))] },
    cene: { s: 3.6, k: 'a', el: (t, sn) => [null, [[-.028, -.082 + .006 * sn(t * 4.5), .052], [.42, .9, .05], [-.75, .4, -.35], 1.05]], bas: (t, sn) => [.1, .08 + .02 * sn(t * 2)] },
    alin: { s: 2.4, k: 'z', el: (t, sn) => [null, [[-.03 + .035 * sn(t * 2.6 - 1.6), .078, .066], [.9, .42, -.1], [-.3, .5, -.8], .35]], bas: () => [-.06, .2] },
    isik: { s: 1.9, k: 'z', el: () => [null, [[-.005, .098, .125], [.93, .34, -.1], [-.25, .3, -.92], .3]], bas: () => [.3, .24] },
    kavus: { s: 5.5, k: 'g', sar: 1, el: () => [null, null] }
  };
  const don3 = (e, a) => { const [x, y, z] = V.n(e), s = sin(a), c = cos(a), t = 1 - c; return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c]; };
  /* üst kolun kendi ekseninde dönmesi: omuz bunun ancak bir kısmına izin verir, yoksa kol yeni burulmuş çuval gibi şişer */
  const donSinir = (f, n, ek, m) => { const a = atan2(V.d(V.x(n, f), ek), V.d(n, f)); return abs(a) <= m ? f : mv(don3(ek, m * Math.sign(a)), n); };
  /* gövdenin ön yüzü: giyili ağdan çıkarılır, kol bu yüzeyin önünde kalır */
  const PX = 16, PY = 20, PA = .04;
  function profil(m, J) { const q = new Float32Array(PX * PY).fill(-9), n = m.v.byteLength / 36, D = new DataView(m.v.buffer || m.v, m.v.byteOffset || 0, m.v.byteLength);
    for (let i = 0; i < n; i++) { const o = i * 36; let en = 0, b = 0; for (let j = 0; j < 4; j++) { const w = D.getUint8(o + 24 + j); if (w > en) { en = w; b = D.getUint8(o + 20 + j); } } if (b > 3) continue; const x = D.getFloat32(o, true), y = D.getFloat32(o + 4, true) - J[2][1], z = D.getFloat32(o + 8, true), a = Math.floor(x / PA + PX / 2), c = Math.floor(y / PA + 11); if (a < 0 || a >= PX || c < 0 || c >= PY) continue; const k = c * PX + a; if (z > q[k]) q[k] = z; }
    const r = q.slice(); for (let c = 0; c < PY; c++) for (let a = 0; a < PX; a++) { const k = c * PX + a; if (q[k] > -9) continue; let t = 0, v = 0; for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const e = a + i, f = c + j; if (e >= 0 && f >= 0 && e < PX && f < PY && q[f * PX + e] > -9) { t += q[f * PX + e]; v++; } } if (v > 1) r[k] = t / v; } return r; }
  const onYuz = (J, x, y) => { const a = x / PA + PX / 2 - .5, c = (y - J[2][1]) / PA + 10.5, i = Math.floor(a), j = Math.floor(c), g = (u, v) => u < 0 || v < 0 || u >= PX || v >= PY ? -9 : J.prof[v * PX + u], u = a - i, v = c - j, L = [g(i, j), g(i + 1, j), g(i, j + 1), g(i + 1, j + 1)]; if (max(...L) < -5) return -9; const e = min(...L.filter(q => q > -5)); for (let k = 0; k < 4; k++) if (L[k] < -5) L[k] = e - .05; return (L[0] * (1 - u) + L[1] * u) * (1 - v) + (L[2] * (1 - u) + L[3] * u) * v; };

  const yap = (o = {}) => { const T = TURLER[o.tur] || TURLER.e; return { x: 0, z: 0, yaw: 0, v: 0, vx: 0, vz: 0, B: 1, faz: Math.random(), ts: Math.random() * 20, ayak: null, bakY: 0, bakP: 0, kol: [null, null], uzan: [0, 0], stil: { yur: sec(T[0]), bek: sec(T[1]), kon: sec(['k1', 'k2']), kolS: .8 + Math.random() * .35, kambur: (o.tur === 'y' ? .05 : 0) + Math.random() * .04, tempo: .95 + Math.random() * .1, ac: .12 + Math.random() * .04 }, kemik: new Float32Array(21 * 12), ...o }; };
  /* k: kişi, dt, e: { J eklemler, hiz: istenen hız vektörü [x,z], yaw: istenen yön, bak: bakılacak nokta, ters, topal, can, el: [sol hedef, sağ hedef], konus, titre, duz: kıpırtısız dik duruş } */
  function adim(k, dt, e) {
    const J = e.J, B = k.B, S = k.stil, can = e.can, bacak = (hypot(...V.c(J[14], J[13])) + hypot(...V.c(J[15], J[14]))) * B, on = .115 * B; k.ts += dt;
    // hızlanma ve dönüş yumuşak
    const iv = can ? 7 : 2.6, dvx = e.hiz[0] - k.vx, dvz = e.hiz[1] - k.vz, dl = hypot(dvx, dvz), q = dl > iv * dt ? iv * dt / dl : 1; k.vx += dvx * q; k.vz += dvz * q; k.x += k.vx * dt; k.z += k.vz * dt; const v0 = k.v; k.v = hypot(k.vx, k.vz); const ivme = (k.v - v0) / max(dt, .001);
    k.dv = kar(k.dv || 0, cl(aci(e.yaw - k.yaw) * 4, -2.6, 2.6), min(1, dt * 7)); k.yaw = aci(k.yaw + k.dv * dt); k.egim = kar(k.egim || 0, cl(ivme * .03, -.07, .09) + (can ? k.v * .1 : 0), min(1, dt * 5));
    const sn = sin(k.yaw), cs = cos(k.yaw), il = [sn, 0, cs], yan = [cs, 0, -sn], yuru = k.v > (k.yuruyor ? .1 : .2), yk = klip('yur', S.yur), bk = klip('bek', S.bek);
    // adım sıklığı ve boyu hızla birlikte büyür; kayıttaki adım boyuna oranı hareketin genliğidir
    const frek = min(can ? 1.9 : 1.3, .94 * (max(k.v, .05) / (1.3 * bacak / .84)) ** .45 * S.tempo / sqrt(bacak / .84)), gen = cl(k.v / (frek * yk[2] * bacak), .22, 1.02);
    if (yuru && !k.yuruyor) k.faz = (yk[3] + yk[4] + .01) % 1; else if (yuru) k.faz = (k.faz + k.v / (gen * yk[2] * bacak) * dt) % 1; k.yuruyor = yuru; k.yurur = kar(k.yurur || 0, yuru ? 1 : 0, min(1, dt * 6)); const Y = k.yurur, D = 1 - Y;
    const W = duzelt(ornek(yk, k.faz, A1_), 'yur', S.yur), kb = S.yur === 'k' ? 's' : S.yur, yM = (klip('yur', kb), orta['yur' + kb]), C = e.duz ? Float32Array.from(DURUS) : duzelt(ornek(bk, k.ts * 10 / bk[1], A2_), 'bek', S.bek);
    if (!e.duz && S.bek !== 'n' && S.bek !== 'd') { const q = ornek(klip('bek', 'd'), k.ts * 10 / HV.bek.d[1] + .37, A3_); for (let j = 15; j < KN; j++) if ((j - 15) % 17 > 4) C[j] = q[j]; }
    k.konG = kar(k.konG || 0, e.konus && !can && !e.duz ? 1 : 0, min(1, dt * 3)); if (k.konG > .01) { const q = klip('bek', S.kon), G = duzelt(ornek(q, k.ts * 10 / q[1], new Float32Array(KN)), 'bek', S.kon); kat(C, G, ss(0, 1, k.konG) * .9, 7); }
    if (e.ayniKol) { const q = ornek(HV.yur[kb], k.faz + .5, A3_); for (let j = 15; j < KN; j++) if ((j - 15) % 17 > 4) W[j] = q[j]; } // taklitçi: kol kendi yanındaki bacakla gider
    else if (kb !== S.yur) { const q = ornek(HV.yur[kb], k.faz, A3_); for (let j = 15; j < KN; j++) if ((j - 15) % 17 > 4) W[j] = q[j]; } // zarif yürüyüşün kolları önde kalıyor, kol başka kayıttan
    for (let j = 15; j < KN; j++) if ((j - 15) % 17 > 4) W[j] = yM[j] + (W[j] - yM[j]) * min(1.1, .35 + .65 * gen) * S.kolS; const w1 = 1 - (1 - W[1]) * (.35 + .65 * min(1, gen)); W[1] = w1; if (S.yur === 'y') for (let j = 15; j < KN; j++) if ((j - 15) % 17 > 4) W[j] += (DURUS[j] - W[j]) * .55;
    if (!k.ayak) k.ayak = [1, -1].map((s, i) => { const h = s * max(.075 * B, s * C[15 + i * 17] * bacak * .8); return { x: k.x + yan[0] * h, z: k.z + yan[2] * h, y: 0, yaw: k.yaw + s * .13, p: 0, u: -1, k: 1 }; });
    if (S.bek === 'y') { kat(C, DURUS, .55, 15); C[1] = .98; } // yaşlı kaydın kolları abartılı, yarı yarıya düzelir
    let yere = null;
    k.ayak.forEach((a, i) => {
      const s = i ? -1 : 1, b = 15 + i * 17, sy = k.yaw + s * .13, hh = s * max(.08 * B, s * DURUS[b] * bacak * .85), evx = k.x + yan[0] * hh, evz = k.z + yan[2] * hh;
      if (yuru) {
        const top = e.topal && i ? .6 : 1, fz = k.faz, b0 = yk[3 + i * 2], b1 = yk[4 + i * 2], ic = ((fz - b0 + 1) % 1), bs = b1, basik = ic < bs, X = s * max(.055 * B, s * W[b] * bacak * .8), Z = (W[b + 2] - (S.yur === 'y' ? .19 : .085)) * gen * bacak * top, dy = s * cl(s * W[b + 4], .02, .2), ty = k.yaw + dy;
        const tx = k.x + yan[0] * X + il[0] * Z, tz = k.z + yan[2] * X + il[2] * Z; a.u = -1;
        if (basik && a.k !== 1) { a.k = 1; a.lx = a.x; a.lz = a.z; a.ly = a.yaw; yere = i; } else if (!basik && a.k !== 0) { a.k = 0; a.ox = a.x - tx; a.oz = a.z - tz; a.oy = aci(a.yaw - ty); }
        if (basik) { if (a.lx === undefined) { a.lx = a.x; a.lz = a.z; a.ly = a.yaw; } const uz = hypot(a.lx - tx, a.lz - tz); if (uz > .34 * bacak) { a.lx = kar(a.lx, tx, min(1, dt * 8)); a.lz = kar(a.lz, tz, min(1, dt * 8)); } a.x = a.lx; a.z = a.lz; a.yaw = a.ly; }
        else { const u = (ic - bs) / (1 - bs), w = 1 - ss(0, .85, u); a.x = tx + a.ox * w; a.z = tz + a.oz * w; a.yaw = ty + a.oy * w; }
        const gp = .45 + .55 * min(1, gen), hp = max(-1, W[b + 3] * gp * top), g = min(1, dt * 40); a.p = kar(a.p, hp, g); a.y = kar(a.y, max(0, W[b + 1]) * bacak * (.6 + .4 * min(1, gen)) * top, g);
      } else {
        const o = k.ayak[1 - i], ht = hypot(a.x - evx, a.z - evz), hy = abs(aci(a.yaw - sy)); a.lx = undefined;
        if (a.k === 0) { a.k = 1; a.u = 0; a.bx = a.x; a.bz = a.z; a.by = a.yaw; a.b0 = a.y; a.bp = a.p; }
        if (a.u < 0) { a.p = kar(a.p, 0, min(1, dt * 9)); a.y = kar(a.y, 0, min(1, dt * 12)); if ((ht > .09 || hy > .5) && o.u < 0) { a.u = 0; a.bx = a.x; a.bz = a.z; a.by = a.yaw; a.b0 = 0; a.bp = 0; } }
        else { a.u += dt / .46; const u = min(1, a.u), w = ss(0, 1, u); a.x = kar(a.bx, evx, w); a.z = kar(a.bz, evz, w); a.yaw = a.by + aci(sy - a.by) * w; a.y = a.b0 * (1 - w) + .035 * sin(PI * u) * B; a.p = kar(a.bp, 0, w) - .3 * sin(PI * min(1, u * 1.3)) * (u < .77 ? 1 : 0); if (u >= 1) { a.u = -1; a.y = 0; yere = i; } }
      }
    });
    kat(C, W, Y);
    // ayak bileği yerleri: taban önü çevresinde döner, topuk ve burun yere girmez
    const AY = k.ayak.map((a, i) => { const j3 = J[15 + i * 3], uc = [0, 0, on], fR = mm(ry(a.yaw), rx(-a.p)), y = max(a.y, a.p > 0 ? .17 * B * sin(a.p) : .035 * B * sin(-a.p)); return { fR, p: V.t([a.x, y, a.z], V.t(mv(ry(a.yaw), uc), mv(fR, V.c([0, j3[1] * B, 0], uc)))) }; });
    const nef = e.tas ? 0 : sin(k.ts * (can ? 3.4 : 1.5 + k.v * .5)), KM = can ? .3 : S.kambur + (e.titre ? .07 : 0), RY = ry(k.yaw), R0 = mm(RY, mm(dor(C, 3), rx(k.egim * .5 + (can ? .22 : 0)))), AL = acilar(dor(C, 3)), AG = acilar(dor(C, 7)), eL = k.egim * .5 + (can ? .22 : 0), eG = k.egim + KM - nef * .007 + (can ? .25 + .06 * sin(k.ts * 1.3) : 0), R2 = mm(RY, mm(acidan(AG), rx(eG))), R1 = mm(RY, mm(acidan([0, 1, 2].map(j => (AL[j] + AG[j]) / 2)), rx((eL + eG) / 2))); // bel, leğenle göğsün tam ortasında kalır
    const om = Y > .5 || e.duz ? [k.x, k.z] : [kar((k.ayak[0].x + k.ayak[1].x) / 2, k.x, .3 + .7 * Y), kar((k.ayak[0].z + k.ayak[1].z) / 2, k.z, .3 + .7 * Y)], kx = kar(k.omx ?? om[0], om[0], 1), kz = kar(k.omz ?? om[1], om[1], 1); k.mrk = k.mrk || [0, 0]; k.mrk[0] = kar(k.mrk[0], kx - k.x, min(1, dt * 5)); k.mrk[1] = kar(k.mrk[1], kz - k.z, min(1, dt * 5));
    const kal = [0, (J[13][1] + J[16][1]) / 2, (J[13][2] + J[16][2]) / 2], sx = cl(C[0], -.09, .09) * bacak, sz = cl(C[2], -.06, .06) * bacak, hy = min(.992, C[1]) * bacak + J[15][1] * B - (can ? .1 + .02 * sin(k.ts * 2.1) : 0) - (e.ters ? .05 : 0);
    let HC = [k.x + k.mrk[0] + yan[0] * sx + il[0] * sz, hy, k.z + k.mrk[1] + yan[2] * sx + il[2] * sz]; if (e.topal) HC[1] -= Y * .03 * max(0, sin(k.faz * 2 * PI)); { // yürürken kalça, basan bacağın üstünde yükselip alçalır; diz ancak gereği kadar bükülür
      let yh = 9; const m = bacak * (S.yur === 'y' ? .988 : .99); [0, 1].forEach(i => { const H = V.t(HC, V.k(mv(R0, V.c(J[13 + i * 3], kal)), B)), yt = hypot(H[0] - AY[i].p[0], H[2] - AY[i].p[2]); yh = min(yh, AY[i].p[1] + sqrt(max(.01, m * m - yt * yt)) + HC[1] - H[1]); });
      yh = min(yh, J[15][1] * B + bacak * (S.yur === 'y' ? .982 : .984)) - (can ? .1 : 0) - (e.ters ? .05 : 0); k.hyS = Y < .02 ? HC[1] : kar(k.hyS ?? yh, yh, min(1, dt * 15)); HC[1] = kar(HC[1], k.hyS, Y); }
    let ind = 0; // bacak yetmezse kalça iner
    [0, 1].forEach(i => { const H = V.t(HC, V.k(mv(R0, V.c(J[13 + i * 3], kal)), B)), yt = hypot(H[0] - AY[i].p[0], H[2] - AY[i].p[2]), m = bacak * .994, y = AY[i].p[1] + sqrt(max(.01, m * m - yt * yt)); ind = max(ind, H[1] - y); }); k.ind = ind > (k.ind || 0) ? kar(k.ind || 0, ind, .6) : kar(k.ind || 0, ind, min(1, dt * 10)); HC[1] -= k.ind;
    const P0 = V.t(HC, V.k(mv(R0, V.c(J[0], kal)), B)), P1 = V.t(P0, V.k(mv(R0, V.c(J[1], J[0])), B)), P2 = V.t(P1, V.k(mv(R1, V.c(J[2], J[1])), B)), P3 = V.t(P2, V.k(mv(R2, V.c(J[3], J[2])), B));
    if (k.jst) { k.jst.t += dt; if (k.jst.t > JEST[k.jst.ad].s || yuru || e.konus || (e.el && (e.el[0] || e.el[1]))) k.jst = null; }
    // baş: hedefe bakar, gövdeden bağımsız dengede kalır
    let by = 0, bp = 0; if (e.bak) { const dx = e.bak[0] - P3[0], dy = e.bak[1] - P3[1] - .13 * B, dz = e.bak[2] - P3[2]; by = aci(atan2(dx, dz) - k.yaw); if (abs(by) > 1.75) by = 0; by = cl(by, -1.15, 1.15); bp = cl(-atan2(dy, hypot(dx, dz)), -.5, .6); } else { by = .22 * sin(k.ts * .43) * D + cl(k.dv * .22, -.4, .4); bp = .05 + .04 * sin(k.ts * .31); }
    if (k.jst && JEST[k.jst.ad].bas) { const q = JEST[k.jst.ad].bas(k.jst.t, sin); by = q[0]; bp = q[1]; }
    k.bakY = kar(k.bakY, by, min(1, dt * (can ? 12 : 4.5))); k.bakP = kar(k.bakP, bp, min(1, dt * 4.5)); const sars = can ? (sin(k.ts * 47) * sin(k.ts * 5.3) > .72 ? .16 : 0) : 0, Hy = mm(ry(k.yaw + k.bakY), rx(k.bakP + (e.konus ? .035 * sin(k.ts * 7.3) : 0))), Ry = mm(ry(k.yaw + k.bakY * .45), rx((can ? .3 : .1) + k.bakP * .4)), R4 = mm(Hy, rz((can ? .22 * sin(k.ts * .9) + sars : .025 * sin(k.ts * .7) + (e.konus ? .03 * sin(k.ts * 4.1) : 0)))), P4 = V.t(P3, V.k(mv(Ry, V.c(J[4], J[3])), B));
    const M = k.kemik, yaz = (i, R, P) => { const o = i * 12, j = J[i], a = V.k(mv(R, j), B); for (let r = 0; r < 3; r++) { M[o + r * 4] = R[r * 3] * B; M[o + r * 4 + 1] = R[r * 3 + 1] * B; M[o + r * 4 + 2] = R[r * 3 + 2] * B; M[o + r * 4 + 3] = P[r] - a[r]; } };
    yaz(0, R0, P0); yaz(1, R1, P1); yaz(2, R2, P2); yaz(3, Ry, P3); yaz(4, R4, P4); const gz = V.l(J[19], J[20], .5); k.basP = V.t(P4, V.k(mv(R4, V.c([0, gz[1], gz[2] - .05], J[4])), B)); k.basR = R4;
    // gözler: hedefe döner, arada küçük sıçramalar yapar
    k.szT = (k.szT || 0) - dt; if (k.szT < 0) { k.szT = .35 + Math.random() * 1.6; k.sz = [(Math.random() - .5) * (e.bak ? .1 : .5), (Math.random() - .5) * .09]; } if (e.tas) k.sz = [0, 0]; let gy = k.sz[0], gp = k.sz[1]; if (e.bak && !can) { const h = mv(tr(R4), V.c(e.bak, k.basP)); if (h[2] > .05) { gy += cl(atan2(h[0], h[2]), -.5, .5); gp += cl(-atan2(h[1], hypot(h[0], h[2])), -.35, .3); } } k.gzY = kar(k.gzY || 0, gy, min(1, dt * 28)); k.gzP = kar(k.gzP || 0, gp, min(1, dt * 28)); const RG = mm(R4, mm(ry(k.gzY), rx(k.gzP))); for (const i of [19, 20]) yaz(i, RG, V.t(P4, V.k(mv(R4, V.c(J[i], J[4])), B))); k.gogusP = V.t(P2, V.k(mv(R2, [0, .08, .12]), B));
    // bacaklar
    k.ayak.forEach((a, i) => { const b = 13 + i * 3, j1 = J[b], j2 = J[b + 1], j3 = J[b + 2], l1 = hypot(...V.c(j2, j1)) * B, l2 = hypot(...V.c(j3, j2)) * B, H = V.t(HC, V.k(mv(R0, V.c(j1, kal)), B)), ky = aci(a.yaw - k.yaw) * .55 + k.yaw, kut = e.ters ? [-sin(ky), .1, -cos(ky)] : [sin(ky), .1, cos(ky)], [D1, A1] = ikiKemik(H, AY[i].p, l1, l2, kut), kp = e.ters ? V.k(kut, -1) : kut; yaz(b, cevir(V.c(j2, j1), [0, 0, 1], V.c(D1, H), kp), H); yaz(b + 1, cevir(V.c(j3, j2), [0, 0, 1], V.c(A1, D1), kp), D1); yaz(b + 2, AY[i].fR, A1); });
    // kollar; duran insanın küçük işleri: el ovuşturur, saatine bakar, öksürür, yakasını düzeltir, ensesini kaşır
    const oy = (J[19][1] - J[2][1]) / .351, ok = min(1.05, (hypot(...V.c(J[6], J[5])) + hypot(...V.c(J[7], J[6]))) / .535);
    const JT = k.jst && !can ? JEST[k.jst.ad] : null, jst = JT ? JT.el(k.jst.t, sin) : null, sar = JT && JT.sar, R2t = tr(R2), gz0 = V.l(J[19], J[20], .5), agz = J.agiz || [0, gz0[1] - .07, gz0[2] + .01];
    const jer = q => JT.k === 'g' ? V.t(P2, V.k(mv(R2, [q[0] * ok, q[1] * oy, q[2] * ok]), B)) : V.t(P4, V.k(mv(R4, V.t(V.c(JT.k === 'a' ? agz : [0, gz0[1], agz[2]], J[4]), V.k(q, .4 + .6 * oy))), B));
    // kol parçalarının gövde yüzeyine ne kadar girdiği
    const giris = (O, E, W) => { if (!J.prof) return 0; let en = 0; const kal = k.ince ? 0 : .012; for (const [A, C, t, r] of [[O, E, .75, .04], [O, E, 1, .045], [E, W, .3, .045], [E, W, .6, .04], [E, W, .85, .034], [E, W, 1.12, .026]]) { const q = V.k(mv(R2t, V.c(V.l(A, C, t), P2)), 1 / B), y = onYuz(J, q[0] + J[2][0], q[1] + J[2][1]); if (y > -5) en = max(en, y + r + kal - q[2] - J[2][2]); } return en; };
    const kolCoz = (O, T, l1, l2, s, i) => { // dirseğin yönü: önce doğal duruş, gövdeye giriyorsa dışa ve öne açılır
      const N = V.n(V.c(T, O)), k0 = mv(R2, [s * .65, -1, -.2]), u = V.n(V.c(k0, V.k(N, V.d(k0, N)))), w = V.k(V.x(N, u), s); let en = 1e9, ea = 0; for (let j = 0; j <= 9; j++) { const a = -.35 + j * .19; let e = 9; for (const q of j ? [a, -a] : [0]) { const [D, C] = ikiKemik(O, T, l1, l2, V.t(V.k(u, cos(q)), V.k(w, sin(q)))); e = giris(O, D, C) * 14 + abs(q) * .3 + (V.d(V.c(D, O), mv(R2, [s, 0, 0])) < -.02 ? .8 : 0); if (e < en) { en = e; ea = q; } } }
      k.kut = k.kut || [0, 0]; k.kut[i] = kar(k.kut[i], ea, min(1, dt * 7)); return ikiKemik(O, T, l1, l2, V.t(V.k(u, cos(k.kut[i])), V.k(w, sin(k.kut[i])))); };
    [1, -1].forEach((s, i) => { const b = 5 + i * 4, l1 = hypot(...V.c(J[b + 1], J[b])) * B, l2 = hypot(...V.c(J[b + 2], J[b + 1])) * B, O = V.t(P2, V.k(mv(R2, V.t(V.c(J[b], J[2]), can ? [0, 0, 0] : [s * .004, .012, 0])), B)); // kol inince omuz başı çökmesin
      const c0 = 15 + i * 17, yn = (t, a) => mv(R2, [s * sin(a), -cos(a) * cos(t), cos(a) * sin(t)]); let d1, d2, pl, ed;
      if (can) { const th = .5 + k.egim, al = .3, fl = .9 + .25 * sin(k.ts * 2.3 + s * 2); d1 = yn(th, al); d2 = yn(th + fl, al * .2); pl = mv(R2, [-s * .25, .15, 1]); ed = d2; }
      else { // kayıttaki kol; kalın giysi için gövdeden biraz açık
        const a1 = u3(C, c0 + 5), a2 = u3(C, c0 + 8); a1[0] = s * cl(s * a1[0], S.ac * (k.ince ? .72 : 1), .27 + .15 * max(k.konG, Y * .3)); a1[1] = min(a1[1], -.62); a2[0] = s * max(s * a2[0], k.konG > .5 ? -.75 : -.12); a2[0] = s * min(s * a2[0], .5); d1 = mv(R2, V.n(a1)); d2 = mv(R2, V.n(a2)); const E0 = V.t(O, V.k(d1, l1)), W0 = V.t(E0, V.k(d2, l2)), g = V.c(W0, P0), gx = V.d(g, yan) * s, gz = V.d(g, il), esik = ((k.ince ? .196 : .222) * min(1, .25 + .75 * ok) - .12 * cl((abs(gz) - .12) / .12)) * B;
        if (g[1] < .2 * B && gx < esik) { const W2 = V.t(W0, V.k(yan, s * (esik - gx) * ss(.2 * B, .06 * B, g[1]))), [E2, W3] = ikiKemik(O, W2, l1, l2, V.t(V.k(yan, s * .5), V.c(E0, V.l(O, W0, .5)))); d1 = V.n(V.c(E2, O)); d2 = V.n(V.c(W3, E2)); }
        ed = V.n(V.l(d2, mv(R2, V.n(u3(C, c0 + 11))), .35)); pl = V.n(V.l(mv(R2, [-s * .45, .1, .9]), mv(R2, V.n(u3(C, c0 + 14))), .35)); }
      const hd = (e.el && e.el[i]) || (jst && jst[i] && { p: jer(jst[i][0]), y: V.n(mv(JT.k === 'g' ? R2 : R4, jst[i][1])), a: V.n(mv(JT.k === 'g' ? R2 : R4, jst[i][2])), b: jst[i][3] }); k.uzan[i] = kar(k.uzan[i], hd ? 1 : 0, min(1, dt * (hd ? 5 : 4))); if (hd) k.elH = k.elH || [], k.elH[i] = hd;
      const g = k.uzan[i]; if (g > .01 && k.elH && k.elH[i]) { const h = k.elH[i], [E, W] = kolCoz(O, V.t(h.p, V.k(h.y, -.07 * B)), l1, l2, s, i); const w = ss(0, 1, g); d1 = V.n(V.l(d1, V.n(V.c(E, O)), w)); d2 = V.n(V.l(d2, V.n(V.c(W, E)), w)); ed = V.n(V.l(ed, h.y, w)); pl = V.n(V.l(pl, h.a || [0, 1, 0], w)); }
      if (i === 0) k.titG = kar(k.titG || 0, (e.titre || sar) && !(e.el && (e.el[0] || e.el[1])) && (!jst || sar) ? D : 0, min(1, dt * 3.2));
      if (k.titG > .01) { const w = ss(0, 1, k.titG), T = V.t(P2, V.k(mv(R2, [-s * .085 * ok, (-.145 + s * .03) * oy + .004 * sin(k.ts * 5.1 + s), (.2 + s * .022) * min(1, ok + .12)]), B)), [E, W] = kolCoz(O, T, l1, l2, s, i); d1 = V.n(V.l(d1, V.n(V.c(E, O)), w)); d2 = V.n(V.l(d2, V.n(V.c(W, E)), w)); ed = V.n(V.l(ed, mv(R2, [-s * .93, .12, -.3]), w)); pl = V.n(V.l(pl, mv(R2, [0, 1, .25]), w)); }
      if (!can) for (let n = 0; n < 2; n++) { // son denetim: geçişte bile kol gövdenin önünde kalır
        const E = V.t(O, V.k(d1, l1)), W = V.t(E, V.k(d2, l2)), f = ss(.1 * B, .22 * B, W[1] - P0[1]); if (f <= 0) break; const g = giris(O, E, W) * f; if (g < .003) break; const [E2, W2] = ikiKemik(O, V.t(W, V.k(mv(R2, [s * .25, 0, 1]), g * B)), l1, l2, V.t(V.c(E, V.l(O, W, .5)), mv(R2, [s * .1, 0, g * 1.5]))); d1 = V.n(V.c(E2, O)); d2 = V.n(V.c(W2, E2)); }
      const E = V.t(O, V.k(d1, l1)), W = V.t(E, V.k(d2, l2)), r1 = V.c(J[b + 1], J[b]), r2 = V.c(J[b + 2], J[b + 1]), r3 = V.c(J[b + 3], J[b + 2]), dik = (v, n) => { n = V.n(n); return V.c(v, V.k(n, V.d(v, n))); }, f0 = V.n(dik(r2, r1)), fx = dik(d2, d1), fl_ = hypot(...fx), fA0 = V.n(V.t(fx, V.k(dik(pl, d1), max(0, .3 - fl_)))), fA = donSinir(fA0, V.n(dik(mv(R2, [-s * .22, .1, 1]), d1)), d1, kar(.45, 3.2, max(k.uzan[i], k.titG || 0, ss(.45, .85, fl_)))), q0 = V.n(V.t(dik(f0, r2), V.k(V.n(dik(J.bas[i], r2)), .9))), qA = V.n(V.t(V.n(dik(fA, d2)), V.k(V.n(dik(pl, d2)), .9)));
      yaz(b, cevir(r1, f0, d1, fA), O); yaz(b + 1, cevir(r2, q0, d2, qA), E); const HR = cevir(r3, J.bas[i], ed, pl); yaz(b + 2, HR, W);
      k.buk = k.buk || [0, 0]; k.buk[i] = kar(k.buk[i], hd ? hd.b || 0 : can ? -.15 : e.el ? 0 : k.titG > .4 ? .5 : .18 + .12 * sin(k.ts * .7 + s), min(1, dt * 6)); const ic = V.x(J.bas[i], r3), av = ic[0] * s > 0 ? V.k(ic, -1) : ic; yaz(b + 3, mm(HR, don3(V.x(r3, av), k.buk[i])), V.t(W, V.k(mv(HR, r3), B))); k.elP = k.elP || []; k.elP[i] = V.t(W, V.k(ed, .08)); });
    return yere;
  }
  return { yap, adim, JEST, profil, V, mm, mv, tr, rx, ry, rz, cevir, taban, ikiKemik };
})();
if (typeof module !== 'undefined') module.exports = Iskelet;
