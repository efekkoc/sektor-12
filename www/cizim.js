// Çizim motoru: yüzler gerçek hacim (SDF) olarak kurulur, tek ışık düzeniyle aydınlatılır,
// sonra malzeme başına 8 basamaklı renge indirilir. Hem sayfada hem Worker içinde çalışır.
(function (root) {
  const { abs, max, min, sqrt, exp, sin, cos, floor, atan2 } = Math;
  const L2 = (a, b) => sqrt(a * a + b * b), L3 = (a, b, c) => sqrt(a * a + b * b + c * c);
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * .25; }, smax = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return max(a, b) + h * h * k * .25; };
  const ell = (x, y, z, a, b, c) => { const k0 = L3(x / a, y / b, z / c), k1 = L3(x / a / a, y / b / b, z / c / c); return k1 < 1e-6 ? -min(a, b, c) : k0 * (k0 - 1) / k1; };
  const cap = (x, y, z, ax, ay, az, bx, by, bz, r, r2 = r) => { const ux = bx - ax, uy = by - ay, uz = bz - az, px = x - ax, py = y - ay, pz = z - az, h = cl((px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz)); return L3(px - ux * h, py - uy * h, pz - uz * h) - (r + (r2 - r) * h); };
  const box = (x, y, z, a, b, c, r = 0) => { const X = abs(x) - a + r, Y = abs(y) - b + r, Z = abs(z) - c + r; return L3(max(X, 0), max(Y, 0), max(Z, 0)) + min(max(X, Y, Z), 0) - r; };
  const cyl = (x, y, z, r, h, e = 0) => { const a = L2(x, z) - r + e, b = abs(y) - h + e; return min(max(a, b), 0) + L2(max(a, 0), max(b, 0)) - e; }; // dikey silindir
  const h2 = (x, y) => { const s = sin(x * 127.1 + y * 311.7) * 43758.5453; return s - floor(s); };
  const noise = (x, y) => { const i = floor(x), j = floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (h2(i, j) * (1 - u) + h2(i + 1, j) * u) * (1 - v) + (h2(i, j + 1) * (1 - u) + h2(i + 1, j + 1) * u) * v; };
  const fbm = (x, y) => noise(x, y) * .55 + noise(x * 2.1 + 7, y * 2.1) * .3 + noise(x * 4.3, y * 4.3 + 3) * .15;
  const N3 = v => { const l = L3(v[0], v[1], v[2]); return v.map(a => a / l); };

  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const gri = (c, t) => { const l = c[0] * .3 + c[1] * .55 + c[2] * .15; return c.map(v => v + (l - v) * t); };
  // tek renkten 8 basamak: gölgeler soğuk siyaha, ışıklar sıcak kreme gider
  const merdiven = (base, sol = .22, orta = 5) => { const b = gri(typeof base === 'string' ? rgb(base) : base, sol), D = rgb('#0c1015'), M = rgb('#2a2a30'), W = rgb('#efdcb2'); return Array.from({ length: 8 }, (_, i) => { if (i <= orta) { const t = i / orta, a = mix(D, b, Math.pow(t, 1.15)); return mix(a, M, .22 * (1 - t) * t * 2); } return mix(b, W, (i - orta) / (7 - orta) * (orta > 5 ? .24 : .5)); }); };
  const R = {
    ten: ['#0f1216', '#1f1f24', '#38302f', '#59453b', '#80604c', '#a68163', '#c9a581', '#e4cba6'], dudak: ['#0f1216', '#1f1b20', '#34272a', '#523735', '#724b44', '#8f6455', '#ab7d69', '#c49a84'],
    atki: ['#0f0e12', '#1b1418', '#2e1a1d', '#472223', '#612d29', '#7a3d32', '#925442', '#ad7558'], metal: ['#0a0d10', '#12171b', '#1c2327', '#293134', '#3a4342', '#515954', '#70756a', '#a09f8a'],
    demir: ['#0c0c0e', '#171618', '#252224', '#383230', '#50473f', '#6c6052', '#8c7d67', '#b8a688'], ahsap: ['#0d0d0f', '#181516', '#271f1c', '#3a2c24', '#523e2e', '#6e553c', '#8e7150', '#b39469'],
    kagit: ['#1a1b1d', '#302d2b', '#4b453e', '#6d6455', '#93876f', '#b5a88a', '#d2c6a4', '#ebe1c1'], goz: ['#0b0d10', '#1b1d20', '#35363a', '#5a5a59', '#85827a', '#aca79a', '#cfc9b8', '#eee8d6'],
    siyah: ['#07090b', '#0c0f12', '#13171a', '#1d2224', '#2c3131', '#434845', '#666a61', '#a3a28c'], pirinc: ['#0f0e10', '#1f1a16', '#38291b', '#573f22', '#7c5b2c', '#a27c3e', '#c6a25c', '#eacb8a'],
    dis: ['#120d0f', '#2a1f1e', '#4a3a33', '#75614e', '#9d8767', '#bfa983', '#d9c79f', '#f0e3bf'], et: ['#0d080b', '#1e0f13', '#36171b', '#542226', '#743333', '#934a44', '#b06a5c', '#cc9079'],
    mor: ['#07060f', '#0f0b22', '#1a1138', '#281a54', '#3a2673', '#513894', '#6f54b4', '#9279cf'], beton: ['#0b0e11', '#14191c', '#1f2628', '#2d3535', '#3f4744', '#565c54', '#74776a', '#9d9c87'],
  };
  for (const k in R) R[k] = R[k].map(rgb);
  R.bos = R.siyah.map((c, i) => mix(rgb('#040305'), rgb('#1c0c10'), i / 7));
  const SIS = ['#0b1015', '#10171c', '#172125', '#202d30', '#2c3b3c', '#3c4c4a', '#51615a', '#6d7b6d', '#909a83', '#b9bd9d'].map(rgb);
  const SKIN = ['#a88467', '#926c52', '#785541', '#b8957a'];
  const tenler = SKIN.map((c, i) => i ? merdiven(c, .05) : R.ten), dudaklar = tenler.map(t => t.map((c, i) => mix(c, R.et[i], .5)));
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16 - .5);
  R.palto = merdiven('#5a5c3c', .2, 6); R.bere = merdiven('#4a5852', .1, 6); R.sac = merdiven('#3b2a1f', .1, 6); // hazır resimlerde yer tutucu, oyunda kişinin rengine çevrilir
  const tonDuz = (g, r) => { const t = cl(cl(1 - exp(-g * 2.1)) * 8.6 - .3, 0, 7), i = min(6, floor(t)); return mix(r[i], r[i + 1], t - i); };
  const tonB = (g, r, i, j, amt) => r[cl(floor(min(7.4, cl(1 - exp(-g * 2.1)) * 8.6) + B4[(j & 3) * 4 + (i & 3)] * amt), 0, 7)];

  /* ---------- kişi ---------- */
  const VEINS = [[-.66, .1, -.5, -.06, -.54, -.27, -.36, -.46], [-.5, -.06, -.36, -.1, -.31, -.23], [-.53, -.24, -.6, -.36], [.66, .2, .5, -.04, .58, -.24, .42, -.46], [.5, -.04, .37, -.12], [.55, -.2, .62, -.32], [-.06, .56, .01, .37, -.1, .24], [0, .38, .15, .31, .2, .19], [-.12, -.98, -.05, -1.2], [.16, -1, .11, -1.25]];
  const seg = (x, y, a, b, c, d) => { const ux = c - a, uy = d - b, h = cl(((x - a) * ux + (y - b) * uy) / (ux * ux + uy * uy)); return L2(x - a - ux * h, y - b - uy * h); };

  function kisi(a, mon, paltosuz) {
    const kad = a.sex === 'k', W = (a.w || 55) / 56 * (kad ? .95 : 1), J = ((a.jaw || 38) - 38) / 40 + (kad ? .78 : 1), old = a.old ? 1 : 0, kid = a.child ? 1 : 0;
    const S = kid ? .76 : 1, OY = kid ? -.6 : 0, nw = [.84, 1, 1.18][a.nose || 0] * (kad ? .86 : 1) * (kid ? .8 : 1), nl = [.93, .97, .99][a.nose || 0] - kid * .07, es = (kad ? 1.1 : 1) + kid * .22, mc = [0, -.03, .025][a.mouth || 0];
    const H = a.hair | 0, hat = a.hat | 0, uzun = H === 2 || H === 5, sh = kid ? .8 : kad ? .88 : 1, EX = .275, EY = .06;
    let M = 'ten';
    function bas(x, y, z) {
      x /= W; const ax = abs(x); let y0 = y; if (mon && y < -.22) y = -.22 + (y + .22) / 1.42;
      let d = ell(x, y - .3, z + .1, .73, .84, .86);
      d = smin(d, ell(x, y + .28, z - .1, .56 - kid * .02, .68, .62), .22);
      d = smin(d, ell(ax - .4, y + .52, z - .02, .14 * J, .2, .3), .2);
      d = smin(d, ell(x, y + .86 - kid * .06, z - .42, .19 * J, .12, .17), .2);
      d = smin(d, ell(ax - .4, y + .14, z - .4, .21, .18, .21), .3);
      const br = kad || kid ? .05 : .072; d = smin(d, cap(ax, y, z, .1, .2, .74, .44, .24, .55, br, br * .8), .1);
      d = smax(d, -ell(ax - .27, y - .04, z - .92, mon ? .21 : .18, mon ? .2 : .11, mon ? .34 : .19), mon ? .08 : .15);
      if (!kid) d = smax(d, -ell(ax - .56, y + .46, z - .64, .08 + old * .03, .2, .09 + old * .03), .3);
      d = smin(d, cap(x, y, z, 0, .16, .74, 0, -.17, .99 * nl, .068 * nw, .085 * nw), .12);
      d = smin(d, L3(x / nw, y + .215, z - .98 * nl) * min(1, nw) - .108 * min(1.05, nw), .07);
      d = smin(d, ell(ax - .115 * nw, y + .235, z - .87 * nl, .066 * nw, .058, .085), .05);
      d = smin(d, ell(x, y + .47, z - .62, .25, .17, .17), .13);
      if (!mon) {
        const lp = kad ? 1.35 : 1;
        d = smin(d, cap(ax, y, z, 0, -.452, .79, .2, -.474 - mc, .70, .023 * lp, .012), .04);
        d = smin(d, cap(ax, y, z, 0, -.522, .782, .17, -.503 - mc, .70, .03 * lp, .014), .045);
        d = smax(d, -cap(ax, y, z, 0, -.484, .87, .235, -.492 - mc, .70, .013, .011), .016);
        if (!kid) d = smax(d, -cap(ax, y, z, .15, -.27, .84, .27, -.45, .72, .016 + old * .012), .06);
        d = smin(d, L3(ax - EX, y - EY, z - .585) - .163, .03);
      } else {
        const c = ell(x, y + .5, z - .8, .43, .29, .62); if (-c > d) M = 'bos'; d = smax(d, -c, .03);
        if (y > -.95 && y < -.1 && z > .1) { // dişler
          let t = 9; const zz = .82 - x * x * .75;
          for (let i = 0; i < 9; i++) { const u = -.36 + i * .09, l = .14 + (i * 7 % 3) * .05; if (abs(x - u) < .16) t = min(t, cap(x, y, z, u, -.24 - u * u * .5, zz - .04, u * .96, -.26 - l, zz - .06, .046, .006)); }
          for (let i = 0; i < 8; i++) { const u = -.29 + i * .083, l = .11 + (i * 5 % 3) * .045; if (abs(x - u) < .16) t = min(t, cap(x, y, z, u, -.77 + u * u * .6, zz - .08, u * .96, -.74 + l, zz - .06, .042, .006)); }
          if (t < d) { d = t; M = 'dis'; }
        }
      }
      d = smin(d, smax(ell(ax - .75, y - .0, z + .1, .075, .2, .13), -ell(ax - .8, y - .02, z - .0, .04, .12, .07), .04), .05);
      return d * (mon ? .7 : .8) * min(1, W);
    }
    function sacD(x, y, z) { // baş uzayında
      const X = x / W, ax = abs(X); let d = 9;
      if (H === 3) { d = smax(ell(X, y - .3, z + .12, .775, .86, .9), y - .34 - z * -.1, .06); d = smax(d, z - .22 + max(0, -y) * .9, .06); d = smax(d, -.32 - y, .05); return d; }
      const puf = H === 6 ? .17 : H === 1 ? .012 : .055, nz = H === 6 ? .035 * sin(x * 13) * sin(y * 11 + 1) * sin(z * 12) : 0;
      d = ell(X, y - .33, z + .13, .74 + puf, .84 + puf, .87 + puf) + nz;
      const line = [.6, .66, .58, 0, .64, .3, .56][H]; // alın çizgisi
      const part = .022 * sin(X * 37) + .03 * sin(X * 15 + 2) + (H === 2 ? -.16 * cl(1 - ax * 2.2) : H === 0 ? .06 * sin(X * 4 + 1) : H === 6 ? .05 * sin(X * 9) : 0);
      const cut = smax(smax(y - line + part + ax * ax * (H === 5 ? .1 : .32), .12 - z + (H === 5 ? .1 : 0), .12), ax - (uzun ? .57 : .66), .05);
      d = smax(d, -cut, .025) + .012 * sin(atan2(X, z + 1) * 46) * (uzun || H === 0 || H === 4 ? 1 : 0);
      if (!uzun && H !== 6) { d = smax(d, -(y + .12 + (z + .1) * .25), .06); d = smax(d, -L3(ax - .8, y - .0, z + .06) + .23, .04); } else if (H === 6) d = smax(d, -(y + .5), .1);
      if (uzun) { // iki yandan inen saç
        d = smin(d, cap(ax, y, z, .66, .35, .12, .69, -1.12 + .1 * sin(x * 21), .1, .16, .1), .12); d = smin(d, ell(X, y + .3, z + .45, .78, 1.05, .45), .1);
        d = smax(d, -(ell(ax * .98, y + .1, z - .85, .56, .85, .72)), .04);
      }
      if (H === 4) d = min(d, L3(X - .06, y - 1.2, z + .3) - .27 + .012 * sin(y * 40));
      return d;
    }
    function map(px, py, pz) {
      M = 'ten'; const x = px / S, y = (py - OY) / S, z = pz / S; let d, e;
      const far = L3(x, y - .1, z) - 1.62;
      if (y > -1.62) {
        if (far > .4) d = far;
        else {
          const hx = x * .985 + (y + .9) * .05, X = hx * .98723 - z * .15932, Z = hx * .15932 + z * .98723;
          d = bas(X, y, Z); if (hat) d = smax(d, y - .68, .05); const m0 = M;
          if (a.beard === 2 && !mon) { e = smin(ell(X / W, y + .66, Z - .22, .52 * (.5 + J * .5), .42, .55), ell(X, y + .36, Z - .83, .2, .05, .08), .06) + .02 * sin(X * 34 + y * 9) * sin(y * 23 + X * 7); e = smax(e, y + .3 + abs(X) * -.28, .05); e = smax(e, -ell(X, y + .485, Z - .95, .145, .05, .3), .03); e = smax(e, -(Z - .0 + max(0, -y - .7) * -.5), .05); if (e < d) { d = e; M = 'sakal'; } }
          if (a.beard === 1 && !mon) { e = cap(abs(X), y, Z, .02, -.365, .9, .2, -.42, .74, .05, .024); if (e < d) { d = e; M = 'sakal'; } }
          e = sacD(X, y, Z); if (hat) e = smax(e, y - .46, .04); if (e < d) { d = e; M = 'sac'; } else if (m0 !== 'ten' && M === 'ten') M = m0;
          if (hat === 1) { const rib = sin(atan2(X, Z + .1) * 30) * .012; e = smax(ell(X / W, y - .4, Z + .13, .79, .78, .92) - rib, .44 - y - Z * .02, .05); e = min(e, smax(abs(ell(X / W, y - .4, Z + .11, .81, .84, .93)) - .045 - rib, abs(y - .5 - Z * .03) - .125, .05)); if (e < d) { d = e; M = 'bere'; } }
          if (hat === 2) { const yy = y - .74 + X * .16; e = smin(ell(X - .12, yy, Z + .12, 1.0, .3, 1.0), smax(ell(X / W, y - .4, Z + .13, .8, .8, .93), abs(y - .5) - .09, .04), .06); if (e < d) { d = e; M = 'bere'; } }
          if (hat === 3) { // asker şapkası
            e = smax(ell(X / W, y - .42, Z + .13, .81, 1.2, .94), abs(y - .62) - .2, .03); e = smin(e, ell(X, y - .95 - Z * .12, Z + .1, .98, .17, 1.05), .07); if (e < d) { d = e; M = 'bere'; }
            e = smax(ell(X / W, y - .43 + Z * .1, Z - .62, .6, .045, .56), .25 - Z, .03); if (e < d) { d = e; M = 'siyah'; }
            e = ell(X, y - .7, Z - .86, .075, .09, .05); if (e < d) { d = e; M = 'pirinc'; }
          }
          if (a.glasses && Z > -.2 && !(mon && 0)) { const ax = abs(X); let q = box(ax - .285, y - .05, 0, .2, .145, 1, .08); q = max(abs(q) - .02, abs(Z - .93 + ax * ax * .5) - .022); q = min(q, cap(ax, y, Z, 0, .09, .95, .09, .08, .94, .018), cap(ax, y, Z, .47, .09, .81, .76, .06, .05, .018)); if (q < d) { d = q; M = 'siyah'; } }
          { e = cap(x, y, z, 0, -.7, -.1, 0, -1.7, -.3, (kad || kid ? .32 : .4) , kad || kid ? .42 : .5); const q = smin(d, e, .1); if (mon && y > -1.02) { if (z < -.1 && e < d) { d = e; M = 'ten'; } } else if (M === 'ten') d = q; else if (e < d) { d = e; M = 'ten'; } }
        }
      } else d = 9;
      if (y < -.7) {
        const Yb = y + 1.72; if (Yb > 1.25) return d * S;
        if (a.scarf) { const an = atan2(x, z), yy = y + 1.27 + .1 * cos(an) + .05 * sin(an * 2 + 1), rr = L2(x * .92, z + .2); e = L2(rr - .52, yy * .78) - .2 - .028 * sin(an * 7 + yy * 16) - .012 * sin(yy * 42); e = smin(e, ell(x + .22, y + 1.72, z - .52, .2, .42, .13) - .012 * sin(y * 40), .08); if (e < d) { d = e; M = 'atki'; } }
        else { e = L2(L2(x * .94, z + .2) - .47, (y + 1.42 + .12 * z) * .8) - .085 - .008 * sin(atan2(x, z + .2) * 44); if (e < d) { d = e; M = 'gomlek'; } }
        if (paltosuz) return (a.scarf ? d : smax(d, -1.95 - y, .05)) * .88 * S; const u = x / sh; e = ell(u, y + 2.62, z + .32, 1.62, 1.08, .8); e = smin(e, cap(abs(u), y, z, .55, -1.72, -.3, 1.35, -2.1, -.32, .34, .4), .35) * sh;
        e += .018 * sin(x * 5 + y * 3) * ss(-1.7, -2.6, y) + .008 * sin(x * 11 - y * 8);
        e = smin(e, box(abs(x) * .82 + (y + 1.95) * .5 - .42, y + 1.86, z - .36 + abs(x) * .35, .17, .36, .05, .04), .03);
        if (hat === 3) e = smin(e, box(abs(x) - 1.12, y + 1.68 + (abs(x) - 1.12) * .42, z + .24, .3, .035, .16, .03), .02);
        e = smax(e, -(L2(x - .05, (z - .62) * .6) - .016), .03);
        for (const by of [-2.25, -2.62]) e = min(e, ell(x - .2, y - by, z - .5, .055, .055, .035));
        if (e < d) { d = e; M = 'palto'; }
      }
      return d * .88 * S;
    }
    return { map, mat: () => M, S, OY, W, EX, EY, es, kad, kid, old };
  }

  const KEY = N3([-.7, .42, .6]), RIM = N3([.85, .42, -.62]);
  // c: { w, h, sc: birim/piksel, cx, cy: görüntünün ortası }. Kamera z=8.2'de.
  function* gbuf(K, c, dilim) {
    const { map } = K, n = c.w * c.h, F = () => new Float32Array(n), G = { w: c.w, h: c.h, lit: F(), U: F(), Y: F(), Z: F(), ny: F(), m: new Array(n).fill('') };
    const golge = (x, y, z, l, k, far) => { let r = 1, t = .05; for (let i = 0; i < 18 && t < far; i++) { const d = map(x + l[0] * t, y + l[1] * t, z + l[2] * t); if (d < .004) return 0; r = min(r, k * d / t); t += cl(d, .05, .35); } return r; };
    let say = 0;
    for (let j = 0; j < c.h; j++) { for (let i = 0; i < c.w; i++) {
      let dx = (i + .5 - c.w / 2) * c.sc + c.cx, dy = (c.h / 2 - j - .5) * c.sc + c.cy + .28, dz = -8.2; const L = L3(dx, dy, dz); dx /= L; dy /= L; dz /= L;
      let t = 6.6, hit = 0; for (let k = 0; k < 60 && t < 10.2; k++) { const d = map(dx * t, -.28 + dy * t, 8.2 + dz * t); if (d < .004) { hit = 1; break; } t += d; }
      if (!hit) continue; say++;
      const x = dx * t, y = -.28 + dy * t, z = 8.2 + dz * t; map(x, y, z); const q = j * c.w + i, m = K.mat(), e = .009;
      const A = map(x + e, y - e, z - e), B = map(x - e, y - e, z + e), C = map(x - e, y + e, z - e), D = map(x + e, y + e, z + e); let nx = A - B - C + D, ny = -A - B + C + D, nz = -A + B - C + D; const l = L3(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      if (c.duz) { const a0 = cl(map(x + nx * .1, y + ny * .1, z + nz * .1) / .08); G.lit[q] = .47 * (.62 + .38 * a0); } else { const a1 = map(x + nx * .12, y + ny * .12, z + nz * .12) / .1, a2 = map(x + nx * .35, y + ny * .35, z + nz * .35) / .3, ao = cl(.35 * cl(a1) + .65 * cl(a2));
      const k = max(0, nx * KEY[0] + ny * KEY[1] + nz * KEY[2]), r = max(0, nx * RIM[0] + ny * RIM[1] + nz * RIM[2]), lx = .35 - x, ly = .55 - y, lz = 4.1 - z, nl = max(0, (nx * lx + ny * ly + nz * lz) / L3(lx, ly, lz));
      G.lit[q] = .15 * ao * (.65 + .35 * ny) + .66 * k * (k > 0 ? .12 + .88 * golge(x, y, z, KEY, 6, 2) : 0) * (.45 + .55 * ao) + .85 * r * ss(.1, .75, 1 - nz) * ao + .24 * nl * ao; }
      const X = x / K.S, Y = (y - K.OY) / K.S, Z = z / K.S, hx = X * .985 + (Y + .9) * .05; G.U[q] = (hx * .98723 - Z * .15932) / K.W; G.Y[q] = Y; G.Z[q] = hx * .15932 + Z * .98723; G.ny[q] = ny; G.m[q] = m;
    } if (dilim && say > 260) { say = 0; yield; } }
    return G;
  }

  function renkler(a) { const c = rgb(a.coat || '#5f4a37'), s = a.skin | 0, asker = a.hat === 3; return { ten: tenler[s], dudak: dudaklar[s], sac: merdiven(a.hc || '#2c2622', .1, 6), sakal: merdiven(a.hc || '#2c2622', .15, 6), palto: merdiven(gri(c, .25).map(v => v * .86 + 6), .1, 6), bere: merdiven(asker ? '#54573f' : mix(c, rgb('#4f5b54'), .6), .1, 6), gomlek: merdiven('#6d6a5a', .3, 6), atki: R.atki, siyah: R.siyah, pirinc: R.pirinc, bos: R.bos, dis: R.dis, goz: R.goz, goze: merdiven(a.eye || '#4a3a28', 0, 6) }; }
  // kare: a açık göz, b kapalı göz, m simsiyah göz, u mor ışık, v yalnızca damar/merhem
  function boya(G, K, a, kare, opt = {}) { const ton = opt.duz ? tonDuz : tonB;
    const { w, h } = G, P = new Uint8ClampedArray(w * h * 4), C = renkler(a), mon = opt.mon, kapali = kare === 'b' || kare === 'w', mor = kare === 'u' || kare === 'w', bak = kare === 'l' ? -.045 : kare === 'r' ? .045 : 0, bw0 = [0, -.05, .05, .07][a.brow || 0], izler = [];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const q = j * w + i; let m = G.m[q]; if (!m) continue; let g = G.lit[q]; const U = G.U[q], y = G.Y[q], Z = G.Z[q], au = abs(U); let amt = m === 'ten' ? .22 : .4, col = null;
      if (kare === 'v') {
        if (m !== 'ten' || Z < -.1) continue;
        if (opt.uv === 'veins') { let d = 9; for (const v of VEINS) for (let k = 0; k + 3 < v.length; k += 2) d = min(d, seg(U, y, v[k], v[k + 1], v[k + 2], v[k + 3])); if (d < .022) col = [236, 224, 255]; else if (d < .05 && ((i + j) & 1)) col = [150, 116, 232]; }
        else for (const [cx, cy, r] of [[-.42, -.2, .13], [.38, -.22, .1], [.16, .38, .1]]) { const d = L2(U - cx, (y - cy) * 1.25) / r + .3 * noise(U * 14, y * 14); if (d < 1) col = d < .72 ? [246, 226, 120] : [178, 156, 78]; }
        if (!col) continue; izler.push(i, j);
      } else {
        if (m === 'ten' && y > -1.05 && Z > .25) {
          if (mon) {
            const r = L2((au - K.EX) / 1.05, y - K.EY); if (r < .19) { m = 'bos'; g = .03; if (L2(au - K.EX - .012, y - K.EY + .005) < .028) col = [255, 226, 160]; }
            else { let d = 9; for (const v of VEINS) for (let k = 0; k + 3 < v.length; k += 2) d = min(d, seg(U, y, v[k], v[k + 1], v[k + 2], v[k + 3])); if (d < .018) g *= .35; if (r < .27) g *= .55; }
          } else {
            const W0 = .135 * K.es, e = (au - K.EX) / W0, up = .058 * K.es * sqrt(max(0, 1 - e * e)) * (1 - .15 * e) * (K.old ? .86 : 1), lo = .042 * K.es * sqrt(max(0, 1 - e * e)), yy = y - K.EY;
            if (abs(e) < 1 && yy < up && yy > -lo) {
              if (kapali) { g *= .92; if (yy < -lo + .03) g *= .4; }
              else { m = 'goz'; amt = 0; const ix = U - (U < 0 ? -1 : 1) * K.EX + .012 - bak, r = L2(ix, yy), ir = .052 * (K.es * .5 + .5); g *= .8; if (kare === 'm') g = r < ir * 1.6 ? .01 : g * .5; else if (r < ir) { if (r < ir * .48) g = .02; else { m = 'goze'; g = g * .9 + .14; } } if (up - yy < .024) g *= .4; if (L2(ix + .022, yy - .018) < .014) { m = 'goz'; g = kare === 'm' ? .5 : 1.4; } }
            } else if (abs(e) < 1.12 && yy >= up && yy < up + (K.kad ? .034 : .026)) g *= K.kad ? .25 : .4;
            else if (abs(e) < 1.1 && yy <= -lo && yy > -lo - .07) g *= K.old ? .66 : .8;
            const bw = (au - .09) / .37, by = .235 + .035 * sin(bw * 2.6) - bw * .02 + bw0 * (bw - .4), bt = K.kad ? .021 : K.kid ? .018 : .034; if (bw > 0 && bw < 1 && abs(y - by) < bt * (1.1 - bw * .6)) { m = 'sac'; g *= .75; }
            if (L2(au - .055, (y + .285) * 1.6) < .03 && Z > .7) g *= .3;
            if (au < .215 && y < -.425 && y > -.57 && Z > .55) { m = 'dudak'; if (K.kad) g *= .92; }
            if (abs(y + .487) < .012 && au < .185 && Z > .5) g *= .35;
            if (kare === 'k' && Z > .5) { const o = L2(U / .135, (y + .5) / .062); if (o < 1) { m = y > -.475 && au < .1 ? 'dis' : 'bos'; g = m === 'dis' ? g * 1.1 + .12 : .04; } else if (o < 1.45 && m !== 'sakal') { m = 'dudak'; g *= y < -.5 ? 1.05 : .8; } }
            if (a.beard === 3 || a.beard === 1) { const sk = ss(-.32, -.5, y); if (m === 'ten' && Z > .1) g *= 1 - (a.beard === 3 ? .42 : .2) * sk * (.4 + h2(i, j) * .6); }
            if (K.old && m === 'ten') { if (y > .29 && y < .56) g *= 1 - .3 * max(0, sin(y * 62 + sin(U * 5))) ** 3 * ss(.5, .3, au); const cr = L2(au - .5, y - .02); if (cr < .13 && cr > .05) g *= 1 - .22 * max(0, sin(atan2(y - .02, au - .5) * 9)); }
          }
        }
        if (m === 'sac' || m === 'sakal') { const tel = a.hair === 6 ? noise(U * 19, y * 19) : m === 'sakal' ? noise(U * 30 + y * 6, y * 11) : y > .45 ? noise(atan2(U + .12, Z + 1.3) * 62 + y * 3, y * 2.2) : noise(U * 44 + Z * 20, y * 1.6 + 3); g = g * (.42 + 1.05 * tel) + .02; amt = .15; }
        if (m === 'palto') g *= .88 + .22 * h2(i, j >> 1);
        if (m === 'dis') g = g * 1.2 + .05;
        if (mor) col = ton(g * .72, R.mor, i, j, m === 'goz' ? 0 : .35); else if (!col) col = ton(g, C[m] || C.ten, i, j, amt);
      }
      P[q * 4] = col[0]; P[q * 4 + 1] = col[1]; P[q * 4 + 2] = col[2]; P[q * 4 + 3] = 255;
    }
    return { px: P, iz: izler };
  }
  /* ---------- 3B ağlar: seyrek ızgarada yüzey çıkarma (surface nets) ----------
     map: uzaklık; b0: köşe; h: hücre; n: hücre sayısı. Yüzeye uzak bloklar atlanır. */
  function* agCikar(map, b0, h, n, dilim, e = h * .35) {
    const [nx, ny, nz] = n, B = 4, D = new Float32Array(nx * ny * nz), at = (i, j, k) => (k * ny + j) * nx + i, yar = h * B * .5 * 1.7321 * 1.25; let say = 0;
    for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
      const m = map(b0[0] + (i + 1.5) * h, b0[1] + (j + 1.5) * h, b0[2] + (k + 1.5) * h), dol = abs(m) > yar; if (!dol) say += 64;
      for (let c = k; c < min(k + B, nz); c++) for (let b = j; b < min(j + B, ny); b++) for (let a = i; a < min(i + B, nx); a++) D[at(a, b, c)] = dol ? m : map(b0[0] + a * h, b0[1] + b * h, b0[2] + c * h); if (dilim && say > 3000) { say = 0; yield; } }
    const P = [], I = [], id = new Int32Array(nx * ny * nz).fill(-1);
    for (let k = 0; k < nz - 1; k++) { for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      let m = 0; const o = at(i, j, k), d = [D[o], D[o + 1], D[o + nx], D[o + nx + 1], D[o + nx * ny], D[o + nx * ny + 1], D[o + nx * ny + nx], D[o + nx * ny + nx + 1]]; for (let c = 0; c < 8; c++) if (d[c] < 0) m++; if (!m || m === 8) continue; let q = 0, sx = 0, sy = 0, sz = 0;
      for (let c = 0; c < 8; c++) for (const b of [1, 2, 4]) if (!(c & b) && (d[c] < 0) !== (d[c | b] < 0)) { const t = d[c] / (d[c] - d[c | b]); sx += (c & 1) + (b === 1 ? t : 0); sy += (c >> 1 & 1) + (b === 2 ? t : 0); sz += (c >> 2) + (b === 4 ? t : 0); q++; }
      const x = b0[0] + (i + sx / q) * h, y = b0[1] + (j + sy / q) * h, z = b0[2] + (k + sz / q) * h, A = map(x + e, y - e, z - e), F = map(x - e, y - e, z + e), G = map(x - e, y + e, z - e), H = map(x + e, y + e, z + e); let a = A - F - G + H, b = -A - F + G + H, c = -A + F - G + H; const l = L3(a, b, c) || 1; id[o] = P.length / 6; P.push(x, y, z, a / l, b / l, c / l);
    } if (dilim) yield; }
    const quad = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; f ? I.push(a, b, c, a, c, d) : I.push(a, c, b, a, d, c); };
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const o = at(i, j, k), s = D[o] < 0;
      if (s !== (D[o + 1] < 0)) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[o], id[at(i, j - 1, k)], s);
      if (s !== (D[o + nx] < 0)) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[o], id[at(i, j, k - 1)], s);
      if (s !== (D[o + nx * ny] < 0)) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[o], id[at(i - 1, j, k)], s); }
    return { P, I };
  }

  /* ---------- vücut ----------
     Duruş: kollar 40 derece açık, ayaklar yerde, yüz +z yönünde, birim metre.
     Kemikler: 0 leğen 1 bel 2 göğüs 3 boyun 4 baş, 5-8 sol kol (üst, ön, el, parmak), 9-12 sağ kol, 13-15 sol bacak (uyluk, baldır, ayak), 16-18 sağ */
  const MAL = ['palto', 'pantolon', 'cizme', 'ten', 'koyu', 'et', 'metal', 'deri'], KA = 40 * Math.PI / 180;
  function eklemler(kad, tip) {
    const can = tip === 9, om = can ? .185 : kad ? .152 : .176, u1 = can ? .36 : .285, u2 = can ? .36 : .255, el = can ? .1 : .085, sy = 1.415, kx = sin(KA), ky = cos(KA), o = [om, sy, -.012], d = [o[0] + kx * u1, o[1] - ky * u1, -.012], b = [d[0] + kx * u2, d[1] - ky * u2, .0], p = [b[0] + kx * el, b[1] - ky * el, .0], ka = kad ? .088 : .094;
    const S = [o, d, b, p], B = [[ka, .915, 0], [ka + .004, .5, .008], [ka + .006, .088, -.012]], T = s => q => [q[0] * s, q[1], q[2]];
    return [[0, .96, 0], [0, 1.08, 0], [0, 1.25, -.005], [0, 1.455, -.015], [0, 1.555, 0], ...S.map(T(1)), ...S.map(T(-1)), ...B.map(T(1)), ...B.map(T(-1))];
  }
  function govde(kad, tip) {
    const can = tip === 9, J = eklemler(kad, tip), [om, dr, bl] = [J[5], J[6], J[7]], [ka, dz, ay] = [J[13], J[14], J[15]]; let M = 0, dG = 0, dK = 0;
    // gövde kesitleri: y, yarı genişlik, yarı derinlik, z kayması
    const g = kad ? .93 : 1, T = can ? [[.86, .11, .085, 0], [.95, .125, .09, 0], [1.06, .095, .07, .005], [1.2, .13, .095, 0], [1.33, .15, .1, -.012], [1.42, .115, .075, -.02], [1.5, .045, .045, -.02], [1.6, .04, .04, -.02]]
      : tip === 0 ? [[.44, .235 * g, .175, -.005], [.7, .205 * g, .155, -.004], [.94, .182, .138, 0], [1.07, .158 * g, .122, .003], [1.22, .182 * g, .134, .004], [1.35, .176 * g, .118, -.004], [1.43, .118 * g, .088, -.012], [1.5, .064, .06, -.014], [1.6, .05, .05, -.014]]
      : tip === 1 ? [[.78, .19, .143, 0], [.86, .192, .145, 0], [.95, .182, .14, 0], [1.07, .172 * g, .13, .003], [1.22, .188 * g, .14, .004], [1.35, .18 * g, .122, -.004], [1.43, .12 * g, .09, -.012], [1.5, .064, .06, -.014], [1.6, .05, .05, -.014]]
      : [[.62, .212 * g, .162, 0], [.8, .204 * g, .158, 0], [.95, .196, .152, 0], [1.07, .188 * g, .146, .003], [1.22, .2 * g, .152, .006], [1.35, .188 * g, .13, -.002], [1.43, .126 * g, .098, -.012], [1.5, .07, .068, -.016], [1.6, .05, .05, -.016]];
    const etek = T[0][0], kes = y => { let i = 0; while (i < T.length - 2 && y > T[i + 1][0]) i++; const a = T[i], b = T[i + 1], t = ss(0, 1, cl((y - a[0]) / (b[0] - a[0]))) * .5 + cl((y - a[0]) / (b[0] - a[0])) * .5; return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t]; };
    function map(x, y, z) {
      const ax = abs(x); let d, e; M = 0;
      const [rx, rz, cz] = kes(y), lz = z - cz, k0 = L2(x / rx, lz / rz), k1 = L2(x / rx / rx, lz / rz / rz); d = k1 < 1e-5 ? -min(rx, rz) : k0 * (k0 - 1) / k1; const an = atan2(x, lz);
      if (can) { d += .006 * sin(y * 118) * ss(1.08, 1.14, y) * ss(1.36, 1.28, y) * ss(.02, .07, ax); d = smin(d, L3(x, z + .092, ((y * 24) % 1) / 24 - .02) - .014, .03); d = smin(d, cap(ax, y, z, .02, 1.44, .06, .16, 1.435, .0, .011), .02); M = 5; }
      else { const as = ss(1.02, etek, y); d += as * (.011 * sin(an * 7 + y * 2) + .006 * sin(an * 13 + 1)) + .0035 * sin(y * 46 + x * 14 + sin(an * 3) * 2) * ss(1.24, 1.1, y) * ss(.95, 1.06, y); if (tip === 2) d += .0055 * abs(sin(y * 23.5)) * -1 + .004; }
      d = smax(d, etek - y + (tip === 0 ? .012 * sin(an * 5) : 0), .012); if (!can && y < etek + .3) d = smax(d, -(L2(x / (rx - .036), lz / (rz - .036)) - 1) * .1 - max(0, y - etek - .12) * 1, .008); dG = d;
      // kol
      const u1 = cap(ax, y, z, om[0] - .01, om[1] - .008, om[2], dr[0], dr[1], dr[2], can ? .036 : tip === 2 ? .078 : .068, can ? .026 : tip === 2 ? .062 : .054), u2 = cap(ax, y, z, dr[0], dr[1], dr[2], bl[0], bl[1], bl[2], can ? .027 : tip === 2 ? .062 : .054, can ? .02 : tip === 2 ? .05 : .049); let ko = smin(u1, u2, .03);
      if (!can) { const t = (ax - om[0]) * sin(KA) + (om[1] - y) * cos(KA), yk = exp(-((t - .28) ** 2) * 160), q = (ax - om[0]) * cos(KA) + (y - om[1]) * sin(KA); ko += .0042 * sin(t * 74 + z * 34 + q * 46 + 2.2 * sin(z * 31 + t * 9)) * (.12 + yk + .6 * exp(-((t - .47) ** 2) * 300)) + .003 * sin(z * 60 + t * 17) - .002; ko = smax(ko, t - .555, .008); if (t > .5 && t < .53) ko += .003; ko = smax(ko, -(L2(q, z) - .036) * (t > .52 ? 1 : 0) - (t > .52 ? 0 : 9), .004); } dK = ko; d = smin(d, ko, can ? .035 : .05);
      if (!can) {
        // yaka, düğme hattı, kemer, cep
        const rr = L2(x * .92, z + .016); if (tip !== 2) { e = L2(max(0, abs(y - 1.487 - z * .1) - .032), rr - .083 - (y - 1.487) * .28) - .0095; e = smax(e, -(cap(x, y, z, 0, 1.35, .14, 0, 1.58, .12, .034 + max(0, y - 1.44) * .35)), .01); d = smin(d, e, .008); }
        else { e = smax(abs(ell(x, y - 1.475, z + .072, .148, .088, .112)) - .011, -(z + .02) * -1 - .035 + (y - 1.47) * .4, .02); d = smin(d, e, .02); }
        if (z > 0) { d += .0035 * exp(-(((x - .012) / .005) ** 2)) * (y < 1.43 ? 1 : 0); }
        const cy = tip === 1 ? 1.0 : .88; e = box(ax - .122, y - cy, abs(lz) < .001 ? 0 : z - (cz + rz * sqrt(max(0, 1 - (.122 / rx) ** 2))), .048, .028, .012, .006); if (z > 0) d = smin(d, e, .006);
        if (tip === 0) { e = max(abs(y - 1.065) - .02, L2(x / (rx + .009), lz / (rz + .009)) * .14 - .14); e = smax(e, -(L2(x / rx, lz / rz) * .14 - .13), .004); if (e < d) { d = e; M = 7; } if (z > 0) { e = box(x - .01, y - 1.065, z - cz - rz - .012, .026, .026, .006, .004); e = max(e, -box(x - .01, y - 1.065, z - cz - rz - .012, .016, .016, .02, .002)); if (e < d) { d = e; M = 6; } } }
        if (tip === 1) { e = smax(dG - .008, abs((x + .17) * .857 - (y - 1.0) * .515) - .017, .003); if (y > .93 && y < 1.47 && e < d) { d = e; M = 7; } e = box(x + .222, y - .9, z, .035, .1, .1, .02); e = min(e, box(x + .262, y - .925, z, .008, .07, .102, .006)); if (e < d) { d = e; M = 7; } }
      }
      // bacak ve çizme
      if (y < 1.02) { e = smin(cap(ax, y, z, ka[0], ka[1], ka[2], dz[0], dz[1], dz[2], can ? .05 : .08, can ? .034 : .059), cap(ax, y, z, dz[0], dz[1], dz[2], ay[0], ay[1], ay[2], can ? .034 : .06, can ? .025 : .055), .03); if (!can) { e += .0038 * sin(y * 58 + z * 38 + ax * 26 + 2 * sin(z * 27 + y * 8)) * (exp(-((y - .5) ** 2) * 90) + 1.2 * exp(-((y - .29) ** 2) * 160)) + .003 * sin(z * 48 + ax * 30 + y * 7); if (y < .3) e += .004; }
        else e = smin(e, L3(ax - dz[0], y - dz[1], z - dz[2] - .012) - .034, .03); if (can) d = smin(d, e, .05); else if (e < d) { d = e; M = 1; }
        if (y < .4) { const fx = ax - ay[0] - .004 - max(0, z) * .07; if (can) { e = cap(fx, y, z, 0, .045, -.045, 0, .022, .13, .03, .018); for (let i = 0; i < 4; i++) e = smin(e, cap(fx, y, z, -.02 + i * .013, .03, .1, -.036 + i * .024, .012, .2, .011, .005), .012); d = smin(d, e, .03); }
          else { e = smin(cap(fx, y, z, 0, .05, -.055, 0, .046, .13, .047, .043), cap(fx, y, z, 0, .1, -.014, 0, .245, -.02, .056, .064), .06); e = smin(e, ell(fx, y - .062, z - .1, .047, .044, .07), .03); e = smax(e, .004 - y, .006); if (y < .026) e -= .004; e = smax(e, y - .255, .008); if (y > .1) e += .0022 * sin(y * 90); if (e < d) { d = e; M = y < .026 ? 4 : 2; } } } }
      return d * .82;
    }
    return { map, mat: () => M, J, ayir: () => [dG, dK], etek };
  }
  // el: yerel uzayda aşağı bakar, genişliği x, ayası -z. tut: parmak büküklüğü 0..1
  function el(tut, can) {
    const U = [-.03, -.0105, .0095, .0285], B = can ? [.115, .13, .125, .1] : [.071, .08, .075, .058], r = can ? .0085 : .0088, Pm = U.map((u, i) => { const L = [[u, -.088, 0]]; let a = .12 + tut * .55, y = -.088, z = 0; for (const f of [.45, .32, .23]) { y -= cos(a) * B[i] * f; z -= sin(a) * B[i] * f; L.push([u * (1 + (can ? .5 : .12) * f * 2), y, z]); a += .18 + tut * 1.15; } return L; });
    const Bp = [[-.026, -.028, -.004], [-.05, -.06, -.02 - tut * .008], [-.056 + tut * .02, -.086, -.034 - tut * .012], [-.052 + tut * .034, -.104, -.043 - tut * .01]];
    return (x, y, z) => { let d = box(x, y + .052, z, .038 - .004 * cl(-y * 12), .042, .0135, .013); d = smin(d, ell(x + .022, y + .045, z + .008, .018, .032, .014), .012); d = smin(d, cap(x, y, z, 0, .04, 0, 0, -.02, 0, can ? .019 : .0285, .027), .02);
      for (const L of Pm) { let e = 9; for (let i = 0; i < 3; i++) e = min(e, cap(x, y, z, ...L[i], ...L[i + 1], r * (1 - i * .1), r * (i === 2 ? (can ? .2 : .78) : 1 - (i + 1) * .1))); d = smin(d, e, .006); } { let e = 9; for (let i = 0; i < 3; i++) e = min(e, cap(x, y, z, ...Bp[i], ...Bp[i + 1], [.0135, .0115, .0105][i], [.0115, .0105, can ? .003 : .0085][i])); d = smin(d, e, .01); } return d * .9; };
  }
  /* Köşe başına 48 bayt: konum 3f, normal 3f, uv 2f, ön yüz payı ya da -1-malzeme 1f, kemik 4b, ağırlık 4b, renk+kapanma 4b */
  function paket(L) { const n = L.length, f = new Float32Array(n * 12), b = new Uint8Array(f.buffer); L.forEach((v, i) => { f.set(v.f, i * 12); const o = i * 48 + 36, s = v.w.slice().sort((a, c) => c[1] - a[1]).slice(0, 4), t = s.reduce((a, c) => a + c[1], 0) || 1; let kal = 255; s.forEach(([k, w], j) => { const q = j === s.length - 1 ? kal : Math.min(kal, Math.round(w / t * 255)); kal -= q; b[o + j] = k; b[o + 4 + j] = q; }); if (kal > 0) b[o + 4] += kal; b[o + 8] = v.c[0]; b[o + 9] = v.c[1]; b[o + 10] = v.c[2]; b[o + 11] = v.c[3]; }); return f; }
  function* govdeAg(is, dilim) {
    const G = govde(is.kad, is.tip), can = is.tip === 9, J = G.J, V = [], I = [], h = is.h || .0135, kx = sin(KA), ky = cos(KA);
    const B0 = [-(J[7][0] + .1), -.02, -.24], nn = [Math.ceil((J[7][0] + .1) * 2 / h) + 2, Math.ceil(1.66 / h), Math.ceil(.52 / h)], A = yield* agCikar(G.map, B0, h, nn, dilim);
    for (let i = 0; i < A.P.length; i += 6) { const [x, y, z, nx, ny, nz] = A.P.slice(i, i + 6); G.map(x, y, z); const m = G.mat(), [dg, dk] = G.ayir(), ax = abs(x), sg = x > 0 ? 0 : 4, bc = x > 0 ? 13 : 16, w = []; let ao = cl(G.map(x + nx * .03, y + ny * .03, z + nz * .03) / .024) * .5 + cl(G.map(x + nx * .1, y + ny * .1, z + nz * .1) / .078) * .5;
      const bacak = m === 1 || m === 2 || (m === 4 && y < .05) || (can && y < .84), t = (ax - J[5][0]) * kx + (J[5][1] - y) * ky, u1 = L3(J[6][0] - J[5][0], J[6][1] - J[5][1], 0);
      if (bacak) { const k = ss(.55, .45, y), f = ss(.13, .07, y) , q = ss(.84, .97, y) * .7; w.push([bc, (1 - k) * (1 - q)], [bc + 1, k * (1 - f)], [bc + 2, k * f], [0, (1 - k) * q]); }
      else { const ka = m === 7 || m === 6 ? 0 : ss(-.02, .045, dg - dk) * ss(-.07, .03, t), g = 1 - ka, p = ss(1.1, .98, y), b3 = ss(1.42, 1.5, y), s2 = ss(1.12, 1.24, y) * (1 - b3), s1 = max(0, 1 - p - s2 - b3), et = ss(.93, .55, y) * .8 * (m === 7 ? .15 : 1), sl = ss(-.09, .09, x); w.push([0, g * p * (1 - et)], [13, g * p * et * sl], [16, g * p * et * (1 - sl)], [1, g * s1], [2, g * s2], [3, g * b3]); if (ka > 0) { const d1 = ss(u1 - .05, u1 + .05, t); w.push([5 + sg, ka * (1 - d1)], [6 + sg, ka * d1]); } }
      V.push({ f: [x, y, z, nx, ny, nz, 0, 0, -1 - m], w: w.filter(q => q[1] > .003), c: [0, 0, 0, Math.round(cl(ao * .9 + .1) * 255)] }); }
    for (const q of A.I) I.push(q);
    if (!can) for (let i = 0; i < 6; i++) { const y = 1.375 - i * .112; if (y < G.etek + .08 || (is.tip === 0 && abs(y - 1.065) < .04)) continue; const x = .036; let z = .26; for (let k = 0; k < 40; k++) { const d = G.map(x, y, z); if (d < .0006) break; z -= d; } const e = .004, n = N3([G.map(x + e, y, z) - G.map(x - e, y, z), G.map(x, y + e, z) - G.map(x, y - e, z), G.map(x, y, z + e) - G.map(x, y, z - e)]), u = N3([n[2], 0, -n[0]]), v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]], o = V.length, p = ss(1.1, .98, y), s2 = ss(1.12, 1.24, y), w = [[0, p], [1, max(0, 1 - p - s2)], [2, s2]].filter(q => q[1] > .003);
      const kose = (a, r, h, t) => V.push({ f: [0, 1, 2].map(k => [x, y, z][k] + (u[k] * cos(a) + v[k] * sin(a)) * r + n[k] * h).concat([0, 1, 2].map(k => n[k] * (1 - t) + (u[k] * cos(a) + v[k] * sin(a)) * t), 0, 0, -1 - (is.tip === 2 ? 6 : 4)), w, c: [0, 0, 0, 235] }); kose(0, 0, .0035, 0); for (let k = 0; k < 10; k++) { kose(k * .6283, .0095, .005, .25); kose(k * .6283, .0125, -.001, .9); } for (let k = 0; k < 10; k++) { const a = o + 1 + k * 2, b = o + 1 + ((k + 1) % 10) * 2; I.push(o, a, b, a, a + 1, b + 1, a, b + 1, b); } }
    for (const s of [1, -1]) { const E = el(is.tut || .18, can), eh = can ? .0055 : .0046, H = yield* agCikar(E, [-.085, can ? -.27 : -.205, -.085], eh, [Math.ceil(.15 / eh), Math.ceil((can ? .3 : .235) / eh), Math.ceil(.125 / eh)], dilim), o = V.length, b = J[s > 0 ? 7 : 11];
      // yerel: x genişlik -> -z (başparmak önde), y kol boyunca, -z aya -> gövdeye
      const don = (x, y, z) => [s * (-y * kx + z * ky), y * ky + z * kx, -x];
      for (let i = 0; i < H.P.length; i += 6) { const [x, y, z, nx, ny, nz] = H.P.slice(i, i + 6), p = don(x, y, z), n = don(nx, ny, nz), ao = cl(E(x + nx * .012, y + ny * .012, z + nz * .012) / .01), q = ss(-.075, -.1, y) * (x < -.034 ? 0 : 1), ky2 = s > 0 ? 7 : 11, t = ss(.0, .03, y); V.push({ f: [p[0] + b[0], p[1] + b[1], p[2] + b[2], ...n, 0, 0, -1 - (can ? 5 : 3)], w: [[ky2 - 1, t], [ky2, (1 - t) * (1 - q)], [ky2 + 1, (1 - t) * q]].filter(a => a[1] > .003), c: [0, 0, 0, Math.round((.35 + .65 * ao) * 255)] }); }
      for (let i = 0; i < H.I.length; i += 3) s > 0 ? I.push(H.I[i] + o, H.I[i + 1] + o, H.I[i + 2] + o) : I.push(H.I[i] + o, H.I[i + 2] + o, H.I[i + 1] + o); }
    return { w: 1, h: 1, kare: {}, ag: { v: paket(V), i: new Uint16Array(I), J } };
  }
  /* Baş: yüz modelinden, boyun ve atkıyla. Gövdenin uzayına yerleştirilir. */
  const YUZCAM = { w: 300, h: 340, sc: .0098, cx: 0, cy: .12, duz: 1 }, BO = .122, BY = 1.598;
  function* basAg(is, dilim) {
    const a = is.art, KB = kisi({ ...a, scarf: 0 }, is.mon, 1), cc = a.child ? 1.5 : 0, K0 = cc ? { map: (x, y, z) => KB.map(x / cc, (y + .95) / cc - 1.32, z / cc) * cc, mat: KB.mat } : KB, atki = a.scarf && !is.mon; let am = 0; const K = !atki ? K0 : { map(x, y, z) { const d = K0.map(x, y, z), X = x, Yy = y + .86 + .16 * z, Zz = z + .13, r = L2(X, Zz * 1.06), an = atan2(X, Zz), h = L2(r - .8, Yy * .62) - .26 + .03 * sin(an * 5 + Yy * 9) + .025 * sin(an * 11); let e = smin(h, box(X - .3 - .05 * (y + 1.6), y + 1.75, z - 1.12 - (y + 1.75) * -.12, .2, .62, .05, .05) + .012 * sin(X * 40), .12); am = e < d; return min(d, e * .8); }, mat: () => am ? 'atki' : K0.mat() }, h = is.h || .056, T = YUZCAM, C = renkler(a), V = [], s = BO, A = yield* agCikar(K.map, [-1.25, -2.25, -1.35], h, [Math.ceil(2.5 / h), Math.ceil(4 / h), Math.ceil(2.7 / h)], dilim, .016);
    for (let i = 0; i < A.P.length; i += 6) { const [x, y, z, nx, ny, nz] = A.P.slice(i, i + 6); K.map(x, y, z); let m = K.mat(); if (m === 'bos' && z < .3) m = 'ten'; const xo = cc ? x / cc : x, yo = cc ? (y + .95) / cc - 1.32 : y, zo = cc ? z / cc : z, p = 8.2 / (8.2 - zo), u = (xo * p - T.cx) / T.sc + T.w / 2, v = T.h / 2 - ((yo + .28) * p - T.cy - .28) / T.sc, ao = cl(K.map(x + nx * .28, y + ny * .28, z + nz * .28) / .22) * .6 + cl(K.map(x + nx * .1, y + ny * .1, z + nz * .1) / .08) * .4;
      const tel = m === 'sac' || m === 'sakal' ? .55 + .8 * noise(atan2(x, z + .3) * 26 + 30, y * 2.4 + 9) : m === 'bere' ? .8 + .25 * noise(x * 20, y * 20) : .92 + .12 * noise(x * 9 + z * 5, y * 9), r = (C[m] || C.ten)[5], c = r.map(q => cl(q * tel, 0, 255)), b = ss(-.95, -1.6, y), bz = m === 'atki' ? ss(-1.2, -1.7, y) : b;
      V.push({ f: [x * s, y * s + BY, z * s + .004, nx, ny, nz, u / T.w, v / T.h, ss(.18, .5, nz) * (m === 'atki' ? 0 : 1)], w: [[4, 1 - bz], [3, bz * (m === 'atki' ? 0 : .6)], [2, bz * (m === 'atki' ? 1 : .4)]].filter(q => q[1] > .003), c: [...c, Math.round((.25 + .75 * ao) * 255)] }); }
    return { w: 1, h: 1, kare: {}, ag: { v: paket(V), i: new Uint16Array(A.I) } };
  }
  // kadrajlar: gişe penceresi, küçük vesikalık, sahnelerdeki büst
  const TUR = { gise: { w: 172, h: 182, sc: 4.72 / 230, cx: 0, cy: .011 }, foto: { w: 46, h: 58, sc: .0455, cx: 0, cy: -.12 }, yuz3: YUZCAM, bas3: { w: 1, h: 1 }, govde: { w: 1, h: 1 }, bust: { w: 104, h: 122, sc: .0345, cx: 0, cy: -.5 } };
  function* uret(is, dilim) {
    if (is.tur === 'bas3') return yield* basAg(is, dilim); if (is.tur === 'govde') return yield* govdeAg(is, dilim);
    const c = is.cam || (is.tur === 'foto' && is.art.child ? { ...TUR.foto, sc: .036, cy: -.62 } : TUR[is.tur]), K = kisi(is.art, is.mon), G = yield* gbuf(K, c, dilim), o = { mon: is.mon, uv: is.uv, duz: c.duz }, out = { w: c.w, h: c.h, kare: {} };
    for (const k of is.kare) { const r = boya(G, K, is.art, k, o); out.kare[k] = r.px; if (k === 'v') out.iz = r.iz; } return out;
  }
  const hemen = is => { const g = uret(is, false); let r; do r = g.next(); while (!r.done); return r.value; };
  root.Cizim = { kisiRenk: a => { const { sac, bere, palto } = renkler(a); return { sac, bere, palto }; }, uret, hemen, eklem: eklemler, MAL, YUZCAM, TUR, R, SIS, SKIN, tenler, merdiven, ton: tonB, B4, rgb, mix, kisi, KEY, RIM, VEINS, m: { L2, L3, cl, ss, smin, smax, ell, cap, box, cyl, h2, noise, fbm, N3, seg } };
  if (typeof module !== 'undefined') module.exports = root.Cizim;
  if (typeof WorkerGlobalScope !== 'undefined' && root instanceof WorkerGlobalScope) root.onmessage = e => { const r = hemen(e.data.is); root.postMessage({ id: e.data.id, r }, Object.values(r.kare).map(p => p.buffer)); };
})(typeof self !== 'undefined' ? self : globalThis);
