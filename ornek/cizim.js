// Görsel örnek: sahne gerçek hacim olarak kurulur (SDF), tek ışık düzeniyle aydınlatılır,
// sonra malzeme başına elle seçilmiş renk basamaklarına indirilir.
(function (root) {
  const { hypot, abs, max, min, sqrt, exp, sin, cos, floor } = Math;
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * .25; }, smax = (a, b, k) => -smin(-a, -b, k);
  const ell = (x, y, z, a, b, c) => { const k0 = hypot(x / a, y / b, z / c), k1 = hypot(x / a / a, y / b / b, z / c / c); return k1 < 1e-6 ? -min(a, b, c) : k0 * (k0 - 1) / k1; };
  const cap = (x, y, z, ax, ay, az, bx, by, bz, r, r2 = r) => { const ux = bx - ax, uy = by - ay, uz = bz - az, px = x - ax, py = y - ay, pz = z - az, h = cl((px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz)); return hypot(px - ux * h, py - uy * h, pz - uz * h) - (r + (r2 - r) * h); };
  const box = (x, y, z, a, b, c, r = 0) => { const X = abs(x) - a + r, Y = abs(y) - b + r, Z = abs(z) - c + r; return hypot(max(X, 0), max(Y, 0), max(Z, 0)) + min(max(X, Y, Z), 0) - r; };
  const h2 = (x, y) => { const s = sin(x * 127.1 + y * 311.7) * 43758.5453; return s - floor(s); };
  const noise = (x, y) => { const i = floor(x), j = floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (h2(i, j) * (1 - u) + h2(i + 1, j) * u) * (1 - v) + (h2(i, j + 1) * (1 - u) + h2(i + 1, j + 1) * u) * v; };
  const fbm = (x, y) => noise(x, y) * .55 + noise(x * 2.1 + 7, y * 2.1) * .3 + noise(x * 4.3, y * 4.3 + 3) * .15;

  // malzemeler: koyudan açığa. Gölgeler soğuk, ışıklar sıcak.
  const R = {
    ten: ['#0f1216', '#1f1f24', '#38302f', '#59453b', '#80604c', '#a68163', '#c9a581', '#e4cba6'],
    dudak: ['#0f1216', '#1f1b20', '#34272a', '#523735', '#724b44', '#8f6455', '#ab7d69', '#c49a84'],
    bere: ['#0b0e12', '#13181d', '#1d252a', '#2a3437', '#3a4645', '#505c56', '#6d7769', '#929981'],
    sac: ['#0b0d10', '#14151a', '#211f22', '#302b2a', '#433a35', '#5a4e45', '#75675a', '#968774'],
    palto: ['#0b0e12', '#14191d', '#20262a', '#2f3535', '#434640', '#5b5a4c', '#79745e', '#9b9376'],
    atki: ['#0f0e12', '#1b1418', '#2e1a1d', '#472223', '#612d29', '#7a3d32', '#925442', '#ad7558'],
    metal: ['#0a0d10', '#12171b', '#1c2327', '#293134', '#3a4342', '#515954', '#70756a', '#a09f8a'],
    demir: ['#0c0c0e', '#171618', '#252224', '#383230', '#50473f', '#6c6052', '#8c7d67', '#b8a688'],
    ahsap: ['#0d0d0f', '#181516', '#271f1c', '#3a2c24', '#523e2e', '#6e553c', '#8e7150', '#b39469'],
    kagit: ['#1a1b1d', '#302d2b', '#4b453e', '#6d6455', '#93876f', '#b5a88a', '#d2c6a4', '#ebe1c1'],
    goz: ['#0b0d10', '#1b1d20', '#35363a', '#5a5a59', '#85827a', '#aca79a', '#cfc9b8', '#eee8d6'],
    siyah: ['#07090b', '#0c0f12', '#13171a', '#1d2224', '#2c3131', '#434845', '#666a61', '#a3a28c'],
  };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); for (const k in R) R[k] = R[k].map(rgb);
  const SIS = ['#0b1015', '#10171c', '#172125', '#202d30', '#2c3b3c', '#3c4c4a', '#51615a', '#6d7b6d', '#909a83', '#b9bd9d'].map(rgb);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16 - .5);

  function sahne(o = {}) {
    const f = { w: 1, cene: 1, burun: 1, yas: .7, ...o };
    let M = ''; // son en yakın malzeme
    const EX = .275, EY = .06;
    function bas(x, y, z) {
      const s = x; x /= f.w; const ax = abs(x);
      let d = ell(x, y - .3, z + .1, .73, .84, .86);
      d = smin(d, ell(x, y + .28, z - .1, .56, .68, .62), .22);
      d = smin(d, ell(ax - .4, y + .52, z - .02, .15 * f.cene, .2, .3), .2);
      d = smin(d, ell(x, y + .86, z - .42, .2 * f.cene, .13, .17), .2);
      d = smin(d, ell(ax - .4, y + .14, z - .4, .21, .18, .21), .3);
      d = smin(d, cap(ax, y, z, .1, .2, .75, .44, .24, .56, .075, .06), .1);
      d = smax(d, -ell(ax - .27, y - .04, z - .92, .18, .11, .19), .15);
      d = smax(d, -ell(ax - .56, y + .46, z - .64, .08, .2, .09), .3); // çökük yanak
      d = smin(d, cap(x, y, z, 0, .16, .74, 0, -.17, .96 * f.burun, .072, .088), .12);
      d = smin(d, hypot(x, y + .215, z - .95 * f.burun) - .112, .07);
      d = smin(d, ell(ax - .115, y + .235, z - .85, .068, .06, .085), .05);
      d = smin(d, ell(x, y + .47, z - .62, .25, .17, .17), .13);
      d = smin(d, cap(ax, y, z, 0, -.445, .815, .15, -.468, .735, .032, .016), .035);
      d = smin(d, cap(ax, y, z, 0, -.525, .8, .13, -.505, .73, .042, .018), .035);
      d = smax(d, -cap(ax, y, z, 0, -.484, .87, .19, -.492, .735, .014, .012), .02);
      d = smax(d, -cap(ax, y, z, .15, -.27, .84, .27, -.45, .72, .018), .06); // burun-ağız çizgisi
      d = smin(d, hypot(ax - EX, y - EY, z - .585) - .163, .03);
      const k = smax(ell(ax - .75, y - .0, z + .1, .075, .2, .13), -ell(ax - .8, y - .02, z - .0, .04, .12, .07), .04);
      return smin(d, k, .05) * .8;
    }
    function map(x, y, z) {
      M = 'ten'; let d = 9, e;
      if (z < 1.75) {
        const hx = x * .985 + (y + .9) * .05, hy = y; // baş hafif yana eğik
        const t = 0.16, X = hx * cos(t) - z * sin(t), Z = hx * sin(t) + z * cos(t);
        if (y > -1.5) d = bas(X, hy, Z);
        // bere: kaburgalı örgü
        const rib = sin(Math.atan2(X, Z + .1) * 30) * .012;
        e = smax(ell(X / f.w, hy - .4, Z + .13, .775, .76, .9) - rib, -(hy - .43 + Z * .02), .05);
        e = min(e, smax(abs(ell(X / f.w, hy - .4, Z + .11, .79, .82, .91)) - .045 - rib, abs(hy - .49 - Z * .03) - .125, .05));
        if (e < d) { d = e; M = 'bere'; }
        e = cap(x, y, z, 0, -.7, -.1, 0, -1.7, -.3, .4, .5); { const q = smin(d, e, .1); if (e < d && M === 'ten') M = 'ten'; d = M === 'ten' ? q : min(d, e); }
        // atkı
        const a = Math.atan2(x, z), yy = y + 1.27 + .1 * cos(a) + .05 * sin(a * 2 + 1), rr = hypot(x * .92, z + .2);
        e = hypot(rr - .52, yy * .78) - .2 - .028 * sin(a * 7 + yy * 16) - .012 * sin(yy * 42);
        e = smin(e, ell(x + .22, y + 1.72, z - .52, .2, .42, .13) - .012 * sin(y * 40), .08);
        if (e < d) { d = e; M = 'atki'; }
        // palto: omuz, yaka, kapanma çizgisi
        e = ell(x, y + 2.62, z + .32, 1.62, 1.08, .8); e = smin(e, cap(abs(x), y, z, .55, -1.72, -.3, 1.35, -2.1, -.32, .34, .4), .35);
        e += .02 * fbm(x * 5, y * 4) + .03 * sin(x * 5 + y * 3) * ss(-1.7, -2.6, y);
        e = smin(e, box(abs(x) * .82 + (y + 1.95) * .5 - .42, y + 1.86, z - .36 + abs(x) * .35, .17, .36, .05, .04), .03);
        e = smax(e, -(hypot(x - .05, (z - .62) * .6) - .016), .03);
        for (const by of [-2.25, -2.62]) e = min(e, ell(x - .2, y - by, z - .5, .055, .055, .035));
        if (e < d) { d = e; M = 'palto'; }
      }
      // gişe: çerçeve, tezgâh, eşyalar
      e = smax(box(x, y, z - 2.1, 5, 5, .16, .02), -box(x, y + .11, z - 2.1, 1.23, 1.31, .6, .07), .05) + (y > 1.27 ? .022 * sin(y * 44) : 0);
      e = min(e, smax(box(x, y + .11, z - 2.27, 1.29, 1.37, .05, .08), -box(x, y + .11, z - 2.27, 1.235, 1.315, .3, .06), .02));
      { const rx = abs(x) - 1.36, ry = ((y + 5.1) % .52) - .26; e = min(e, hypot(rx, ry, (z - 2.26) * 1.4) - .032); }
      if (e < d) { d = e; M = 'metal'; }
      e = box(x, y + 2.02, z - 3.4, 5, .5, 1.2, .04) + .006 * noise(x * 3, z * 22); if (e < d) { d = e; M = 'ahsap'; }
      const Y0 = -1.52;
      { const c = cos(.24), s = sin(.24), u = (x + .5) * c - (z - 3.05) * s, v = (x + .5) * s + (z - 3.05) * c; e = box(u, y - Y0 - .012, v, .5, .01, .34, .004); if (e < d) { d = e; M = 'kagit'; } }
      { const u = x - .72, v = z - 2.95; e = min(box(u, y - Y0 - .09, v, .2, .07, .15, .03), cap(u, y, v, 0, Y0 + .1, 0, 0, Y0 + .36, 0, .05, .035)); e = smin(e, ell(u, y - Y0 - .42, v, .105, .1, .105), .04); if (e < d) { d = e; M = 'siyah'; } }
      return d * .85;
    }
    const nor = (x, y, z, e = .008) => { const a = map(x + e, y - e, z - e), b = map(x - e, y - e, z + e), c = map(x - e, y + e, z - e), d = map(x + e, y + e, z + e), X = a - b - c + d, Y = -a - b + c + d, Z = -a + b - c + d, l = hypot(X, Y, Z) || 1; return [X / l, Y / l, Z / l]; };
    const golge = (x, y, z, l, k, far) => { let r = 1, t = .04; for (let i = 0; i < 26 && t < far; i++) { const d = map(x + l[0] * t, y + l[1] * t, z + l[2] * t); if (d < .003) return 0; r = min(r, k * d / t); t += cl(d, .03, .3); } return r; };
    const N = v => { const l = hypot(...v); return v.map(a => a / l); };
    const KEY = N([-.7, .42, .6]), RIM = N([.85, .42, -.62]), LAMP = [.35, .55, 4.1];
    return { map, nor, golge, KEY, RIM, LAMP, mat: () => M, EX, EY, f };
  }

  function arka(u, v, w, h) { // sisli avlu, 0..1 parlaklık
    const lx = .2, ly = .135, A = h / w; let s = .15 + .24 * exp(-((u - .3) ** 2 * 4 + (v - .42) ** 2 * 9)) + (fbm(u * 4, v * 9) - .5) * .13;
    const t = v - .2, tw = .1 + .06 * ((v - .36) / .25) ** 2; // soğutma kulesi ve buharı
    { const c = .8 + .05 * sin(v * 26), b = .085 + (.2 - v) * .3; if (v < .21) s += .1 * ss(b, b * .4, abs(u - c)) * (.6 + .8 * fbm(u * 9, v * 14)); }
    if (t > 0 && v < .66 && abs(u - .8) < tw) s = .115 + .1 * ss(.72, .92, u) * 0 + .07 * ss(.8, .7, u) + .05 * (v - .2);
    { const c = floor(u * 11), top = .47 + h2(c, 3) * .1; if (v > top && u < .7) { s = s * .55 + .03; if (h2(floor(u * 66), floor(v * 80)) > .975 && v < .62) s = .42; } } // ölü şehir
    s += .2 * exp(-(((v - .62) / .06) ** 2)) * (.5 + .7 * fbm(u * 6 + 4, v * 10)); // yere yakın sis
    { const a = (u - lx) * .9 - (v - ly) * .42, b = v - ly; if (b > 0) s += .17 * exp(-((a / (.03 + b * .34)) ** 2)) * (1 - b * .8); } // projektör konisi
    const L = hypot(u - lx, (v - ly) * A); s += .62 * exp(-L * 17) + .5 * ss(.03, .018, L);
    if (abs(u - lx + .02) < .009 && v > ly + .02) s = .06; if (abs(v - ly + .026) < .006 && abs(u - lx + .01) < .035) s = .05;
    const X = u * w, Y = v * h; // tel örgü ve dikenli tel
    if (v > .5) { const f = ((X + Y) % 7 | 0) === 0 || ((X - Y + 700) % 7 | 0) === 0; if (f) s *= .62; if ((X % 47 | 0) < 2) s = .05; }
    for (const y0 of [.485, .455]) { const yy = (y0 + .006 * cos(u * 25)) * h; if (abs(Y - yy) < .6 || (abs(Y - yy) < 2 && (X % 9 | 0) === 0)) s = .06; }
    return s;
  }

  function ciz(w, h, o) {
    const S = sahne(o), px = new Uint8ClampedArray(w * h * 4), camZ = 8.2, sc = 4.72 / h, G = new Float32Array(w * h), ID = new Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const X = (i + .5 - w / 2) * sc, Y = (h / 2 - j - .5) * sc - .42;
      let dx = X, dy = Y + .28, dz = -camZ; const L = hypot(dx, dy, dz); dx /= L; dy /= L; dz /= L;
      const ox = 0, oy = -.28; let t = 3.6, hit = 0;
      for (let k = 0; k < 90 && t < 11; k++) { const d = S.map(ox + dx * t, oy + dy * t, camZ + dz * t); if (d < .0025) { hit = 1; break; } t += d; }
      const q = j * w + i;
      if (!hit) { G[q] = arka(i / w, j / h, w, h); ID[q] = 'sis'; continue; }
      const x = dx * t, y = oy + dy * t, z = camZ + dz * t; S.map(x, y, z); let m = S.mat(); const n = S.nor(x, y, z);
      const a = S.map(x + n[0] * .12, y + n[1] * .12, z + n[2] * .12) / .1, a2 = S.map(x + n[0] * .35, y + n[1] * .35, z + n[2] * .35) / .3, ao = cl(.35 * cl(a) + .65 * cl(a2));
      const ic = z > 2; let lit;
      const lv = [S.LAMP[0] - x, S.LAMP[1] - y, S.LAMP[2] - z], ld = hypot(...lv), ln = lv.map(v => v / ld), nl = max(0, n[0] * ln[0] + n[1] * ln[1] + n[2] * ln[2]);
      if (ic) lit = .05 * ao + 2.3 * nl / (1 + ld * ld * .6) * S.golge(x, y, z, ln, 9, ld - .1) + .02;
      else {
        const k = max(0, n[0] * S.KEY[0] + n[1] * S.KEY[1] + n[2] * S.KEY[2]), r = max(0, n[0] * S.RIM[0] + n[1] * S.RIM[1] + n[2] * S.RIM[2]);
        lit = .15 * ao * (.65 + .35 * n[1]) + .66 * k * (k > 0 ? .12 + .88 * S.golge(x, y, z, S.KEY, 6, min(2.2, (1.62 - z) / S.KEY[2])) : 0) * (.45 + .55 * ao) + .85 * r * ss(.1, .75, 1 - n[2]) * ao + .24 * nl * ao;
      }
      let g = lit;
      if (m === 'ten' && y > -1.05) { // yüz boyası
        const tt = .16, hx = x * .985 + (y + .9) * .05, U = (hx * cos(tt) - z * sin(tt)) / S.f.w, Z = hx * sin(tt) + z * cos(tt), au = abs(U);
        if (Z > .3) {
          const e = (au - S.EX) / .135, up = .058 * sqrt(max(0, 1 - e * e)) * (1 - .15 * e), lo = .042 * sqrt(max(0, 1 - e * e)), yy = y - S.EY;
          if (abs(e) < 1 && yy < up && yy > -lo) { m = 'goz'; const ix = U - (U < 0 ? -1 : 1) * S.EX + .012, r = hypot(ix, yy); g = r < .052 ? (r < .024 ? .02 : .2) : lit * .8; if (up - yy < .024) g *= .4; if (hypot(ix + .022, yy - .018) < .013) g = 1; }
          else if (abs(e) < 1.12 && yy >= up && yy < up + .026) g *= .4;
          else if (abs(e) < 1.1 && yy <= -lo && yy > -lo - .07) g *= .78;
          const bw = (au - .09) / .37, by = .235 + .035 * sin(bw * 2.6) - bw * .02; if (bw > 0 && bw < 1 && abs(y - by) < .034 * (1.1 - bw * .6)) { m = 'sac'; g *= .75; }
          if (hypot(au - .055, (y + .285) * 1.6) < .032 && Z > .7) g *= .3;
          if (au < .175 && y < -.425 && y > -.565 && Z > .55) m = 'dudak';
          if (abs(y + .487) < .012 && au < .185 && Z > .5) g *= .35;
          const sk = ss(-.32, -.5, y) * (1 - ss(.0, .03, max(0, .1 - hypot(U, (y + .49) * 1.6)))); if (m === 'ten' && Z > .1 && sk > 0) g *= 1 - .15 * sk * (.5 + h2(i, j)); // tıraş gölgesi
          if (y > .27) g *= 1 - .18 * S.f.yas * max(0, sin(y * 62)) ** 3;
          g *= 1 + .1 * (exp(-(((au - .38) / .15) ** 2 + ((y + .2) / .12) ** 2)) - .0);
        }
      }
      if (m === 'kagit' && n[1] > .7) { const u = (x + .5) * cos(.24) - (z - 3.05) * sin(.24), v = (x + .5) * sin(.24) + (z - 3.05) * cos(.24); if (u < -.2 && u > -.44 && abs(v) < .2) g *= .35 + .3 * noise(u * 20, v * 20); else if (u > -.1 && u < .42 && ((v + 1) * 11 % 1) < .4 && abs(v) < .25 && h2(floor(v * 11), 1) > (u + .1)) g *= .5; }
      if (m === 'metal') { g *= .62 + .75 * fbm(x * 3 + 9, y * 4); if (z > 2.2) m = 'demir'; } if (m === 'ahsap') g *= .8 + .35 * noise(x * 2, z * 26 + y * 26); if (m === 'palto') g *= .88 + .22 * h2(i, j >> 1);
      G[q] = g; ID[q] = m;
    }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const q = j * w + i, m = ID[q]; let r, v, amt;
      if (m === 'sis') { r = SIS; v = G[q] * 11; amt = .8; } else { r = R[m]; v = min(7.4, cl(1 - exp(-G[q] * 2.1)) * 8.6); amt = m === 'ten' ? .22 : m === 'goz' || m === 'dudak' ? 0 : .4; }
      const c = r[cl(floor(v + B4[(j & 3) * 4 + (i & 3)] * amt), 0, r.length - 1)]; px[q * 4] = c[0]; px[q * 4 + 1] = c[1]; px[q * 4 + 2] = c[2]; px[q * 4 + 3] = 255;
    }
    return px;
  }
  root.Cizim = { ciz };
  if (typeof module !== 'undefined') module.exports = root.Cizim;
})(typeof window !== 'undefined' ? window : globalThis);
