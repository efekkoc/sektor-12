// El, ağız ve dürbün figürü. Koordinatlar arayüzdeki dokunma alanlarıyla aynı (viewBox birimi / 100).
const C = require('../www/cizim.js'), { ciz } = require('./cekirdek.js'), { L2, L3, cl, ss, smin, smax, ell, cap, box, h2, noise, fbm, seg, N3 } = C.m, { abs, min, max, sin, sqrt } = Math;
const TEN = C.R.ten, K = {};
exports.el = (k, kendi) => { // vb 30 74 340 326
  const six = k === 'six', xs = six ? [7, 24, 41, 58, 75] : [9, 30.5, 52, 72], hs = six ? [80, 88, 90, 88, 78] : [74, 90, 95, 78], fw = six ? .077 : .094;
  const el = (X, y, z, arka) => { // X: elin kendi ekseni 0..86, y yukarı. 1 birim = 100
    let d = 9; const px = X, py = y; K.tip = 0;
    for (let i = 0; i < xs.length; i++) { const cut = k === 'missing' && !arka && i === 3, x0 = xs[i] / 100, h = (cut ? 24 : hs[i]) / 100, sp = (i - (xs.length - 1) / 2) * .035, y0 = -2.22, y1 = -(224 - 100 * h) / 100 - .0, yt = -2.24 + h;
      const zt = .05 + .05 * sin(i * 2 + (arka ? 1 : 0)), a = cap(px, py, z, x0, -2.3, .02, x0 + sp * .5, -2.24 + h * .5, .1, fw * 1.04, fw * .98), b = cap(px, py, z, x0 + sp * .5, -2.24 + h * .5, .1, x0 + sp, yt - fw, zt, fw * .98, fw * .82); let f = smin(a, b, .03); if (cut) f = cap(px, py, z, x0, -2.3, .02, x0, -2.24 + h - fw, .06, fw * 1.04, fw);
      if (k !== 'smooth' && !cut) for (const jy of [.36, .7]) f += (arka ? -.006 : .008) * Math.exp(-(((py - (yt - h * jy)) / .018) ** 2)); // boğumlar
      if (arka && k !== 'smooth' && !cut) { const nx = px - x0 - sp, ny = py - (yt - .085), q = smax(ell(nx, ny, z - zt - fw * .7, fw * .62, .085, .05), 0, .001); if (q < f) { f = q; K.n = 1; } }
      d = smin(d, f, .025); }
    d = smin(d, smax(box(px - .41, py + 2.58, z, .42 - .05 * ss(-2.6, -2.95, py), .4, .13, .13), -9, .1), .06);
    d = smin(d, ell(px - .1, py + 2.72, z - .06, .19, .3, .14), .1); d = smin(d, ell(px - .68, py + 2.72, z - .04, .15, .28, .12), .08);
    d = smin(d, smin(cap(px, py, z, .1, -2.78, .08, -.12, -2.42, .12, .13, .105), cap(px, py, z, -.12, -2.42, .12, -.25, -2.16, .1, .1, .078), .03), .08);
    if (arka && k !== 'smooth') { for (let i = 0; i < xs.length; i++) d = smin(d, ell(px - xs[i] / 100, py + 2.3, z - .1, .05, .06, .05), .06); }
    d = smin(d, cap(px, py, z, .41, -2.9, 0, .41, -3.5, 0, .27, .25), .08);
    return d; };
  const arkaM = (x, y, z) => { const sag = x > 2; K.n = 0; const X = sag ? 2.42 + .84 - x : x - .74; let d = el(X, y, z, sag); K.m = K.n ? 'tirnak' : 'ten'; K.X = X; K.sag = sag;
    let e = smax(cap(X, y, z, .41, -3.34, 0, .41, -4.4, -.05, .4, .52) - .012 * sin(y * 30 + X * 9), y + 3.3, .05); if (e < d) { d = e; K.m = 'palto'; }
    e = z + .42 + .004 * sin(x * 60); if (e < d) { d = e; K.m = 'ahsap'; } return d; };
  return ciz({ w: 188, h: 180, orto: 3.26, cx: 2, cy: -2.37, map: arkaM, K, yak: 2.5, uzak: 5, adim: .8, amb: .12, isik: [{ yon: N3([-.55, .62, .56]), guc: .72, yum: 7 }, { yon: N3([.8, -.1, .5]), guc: .12, golgesiz: 1 }],
    renk: { tirnak: k === 'soot' ? C.merdiven('#2a2422', 0, 6) : C.merdiven('#c9a893', 0) },
    boya: v => { const [x, y] = v.p, X = x > 2 ? 3.26 - x : x - .74, sag = x > 2; v.amt = v.m === 'ten' ? .22 : .35;
      if (v.m === 'ahsap') v.g *= .62 + .5 * noise(x * 1.6, y * 24);
      if (v.m === 'ten' && !sag && k !== 'smooth') { let d = 9; for (const s of [[.0, -2.48, .2, -2.4, .45, -2.4, .74, -2.5], [.02, -2.6, .25, -2.54, .5, -2.6, .7, -2.76], [.2, -2.42, .11, -2.6, .14, -2.8, .24, -2.98]]) for (let n = 0; n + 3 < s.length; n += 2) d = min(d, seg(X, y, s[n], s[n + 1], s[n + 2], s[n + 3])); if (d < .014) v.g *= .5; else if (d < .03) v.g *= .82; }
      if (k === 'soot' && v.m === 'ten' && y > -1.62) v.g *= .28 + .3 * noise(x * 12, y * 12);
      if (kendi) { let d = 9; for (const p of kendi) for (let n = 0; n + 3 < p.length; n += 2) d = min(d, seg(x, y, p[n], p[n + 1], p[n + 2], p[n + 3])); if (v.m === 'ten' && d < .018) v.col = [236, 224, 255]; else if (v.m === 'ten' && d < .045 && ((v.i + v.j) & 1)) v.col = [150, 116, 232]; else v.col = C.ton(v.g * .62, C.R.mor, v.i, v.j, .35); } } });
};
exports.kendiEl = () => exports.el('', ['110,350 118,300 102,266 116,226 110,166 104,130', '118,300 142,270 138,220 146,160', '102,266 78,236', '290,350 284,300 302,270 292,226 302,166 306,140', '284,300 264,266 270,210 262,160', '302,270 326,238'].map(s => s.split(' ').flatMap(q => { const [x, y] = q.split(',').map(Number); return [x / 100, -y / 100]; })));

exports.agiz = k => { // vb 0 0 400 400
  const wall = k === 'wall', dis = (x, y, z, ust, sira) => { let d = 9; const n = 8, a = sira ? .19 : ust ? .25 : .24, x0 = sira ? 2 - 3.5 * a : ust ? 1.125 : 1.15, bos = k === 'gap' && !sira ? (ust ? [2, 5] : [6]) : [];
      for (let i = 0; i < n; i++) { if (bos.includes(i)) continue; const cx = x0 + i * a, u = i - 3.5; if (abs(x - cx) > .3) continue; const cy = ust ? (sira ? -1.82 : -1.37) - u * u * .014 : (sira ? -2.3 : -2.86) + u * u * .016, zz = (sira ? -.5 : -.12) - u * u * .03, h = (sira ? .11 : ust ? .18 : .155) - abs(u) * .008;
        d = min(d, box(x - cx, y - cy, z - zz, a * .46, h, .07, .055)); } return d; };
  const map = (x, y, z) => { const X = x - 2, Y = y + 2.06; let e; K.m = 'ten';
    let d = z - .12 + .1 * X * X + .06 * Y * Y; d = smin(d, ell(X, y + 3.95, z - .02, 1.1, .62, .34), .7);
    d = smin(d, ell(X, y + .1, z - .28, .42, .6, .45), .22); d = smax(d, -ell(abs(X) - .2, y + .47, z - .42, .12, .07, .2), .05); d = smax(d, -cap(X, y, z, 0, -.7, .32, 0, -.98, .3, .06, .09), .1);
    const r = L2(X / 1.33, Y / (Y > 0 ? 1.12 - .05 * Math.exp(-X * X * 60) : 1.17)), an = Math.atan2(Y, X), kal = (Y > 0 ? .1 : .135) * (.35 + .65 * abs(sin(an)) ** .8); d = smin(d, L2((r - 1.12) * 1.1, z - .08 + .1 * X * X) - .13, .25); // dudak çevresi kası
    const dudak = L2((r - 1) * 1.1, (z - .2 + .16 * X * X) * .8) - kal + .004 * sin(an * 60); e = smin(d, dudak, .06); if (dudak < d + .012) K.m = 'dudak'; d = e;
    const bosluk = ell(X, Y, z + .5, 1.34, 1.14, 1.5); if (-bosluk > d) K.m = 'et'; d = smax(d, -bosluk, .05);
    if (z < .4) { if (!wall) { e = ell(X, y + 1.9, z + 1.7, .5, .42, .7); if (-e > d) { d = -e; K.m = 'bos'; } }
      else { e = z + .62 - .16 * (1 - X * X * .5 - Y * Y * .6) + .025 * sin(Y * 22 + sin(X * 3)); if (e < d) { d = e; K.m = 'et'; K.z = 1; } }
      e = ell(X, y + 1.36, z + .32, 1.12 , .2, .32); e = smax(e, -(y + 1.6), .06); { const g = abs(z + .16 + X * X * .32) - .1, u = max(g, y < -2 ? 1 : -(y + 1.42)); } // damak
      const gu = max(abs(z + .2 + X * X * .32) - .09, abs(y + 1.18 + X * X * .18) - .14), ga = max(abs(z + .2 + X * X * .32) - .09, abs(y + 3.05 - X * X * .2) - .13); e = smin(gu, ga, .01) - .03; if (e < d) { d = e; K.m = 'diseti'; }
      if (!wall) { if (k === 'black') { e = smin(ell(X, y + 2.75, z + .5, .5, .3, .7), smin(cap(abs(X), y, z, .1, -2.66, 0, .2, -2.3, .06, .2, .13), cap(abs(X), y, z, .2, -2.3, .06, .4, -1.98, .02, .13, .025), .06), .08); if (e < d) { d = e; K.m = 'siyah'; } }
        else { e = smin(ell(X, y + 2.66, z + .75, .74, .32, .85), ell(X, y + 2.6, z + .2, .56, .2, .42), .15); if (e < d) { d = e; K.m = 'dil'; } } }
      e = min(dis(x, y, z, 1), dis(x, y, z, 0)); if (k === 'double') e = min(e, dis(x, y, z, 1, 1), dis(x, y, z, 0, 1)); if (e < d) { d = e; K.m = 'dis'; } }
    return d; };
  return ciz({ w: 188, h: 188, orto: 4, cx: 2, cy: -2, map, K, yak: 2.6, uzak: 7, adim: .7, amb: .13, isik: [{ yer: [1.1, -.9, 3.2], guc: 1.5, sonum: .12, yum: 8 }, { yon: N3([.7, .3, .6]), guc: .12, golgesiz: 1 }],
    renk: { dil: C.merdiven('#8f4f47', 0), diseti: C.merdiven(k === 'blood' ? '#8a2620' : '#7d443f', 0) },
    boya: v => { const [x, y] = v.p; v.amt = v.m === 'ten' ? .22 : .3; if (v.m === 'dis') { v.g = v.g * 1.05 * (.86 + .2 * noise(x * 9, y * 5)); if (k === 'blood' && (y > -1.3 || y < -2.9) && noise(x * 7, 3) > .4) v.m = 'diseti'; }
      if (k === 'blood' && v.m === 'dis' && abs((x * 100 % 48) - 20) < 2.5) v.m = 'diseti';
      if (v.m === 'ten') { v.g *= .93 + .12 * h2(v.i, v.j); } if (v.m === 'et') v.g *= wall ? 1.1 : .75; if (v.m === 'dil') v.g *= (.85 + .2 * h2(v.i, v.j)) * (1 - .45 * Math.exp(-(((x - 2) / .025) ** 2))); } });
};

exports.figur = (poz, sapka, cocuk, kad) => { // uzaktan yürüyen kişi; ayak y=0, baş 2.12
  const S = cocuk ? .66 : 1, map = (x, y, z) => { x /= S; y /= S; z /= S; let d = 9, e; K.m = 'pant'; const ters = poz === 'knees';
    for (const s of [-1, 1]) { const f = s < 0 ? .18 : -.16, kz = ters ? -.02 : 0, kx = ters ? s * .11 - .14 : s * .13 + f * .12, fx = ters ? s * .11 + .1 : s * .14 - f * .5; // ters diz: bacak geriye kırılır
      e = smin(cap(x, y, z, s * .1, .92, 0, kx, .48, kz + f * .2, .11, .085), cap(x, y, z, kx, .48, kz + f * .2, fx, .1, f * .5, .085, .065), .03); e = smin(e, cap(x, y, z, fx, .06, f * .5, fx - .1, .05, f * .5 + .12, .07, .06), .03); d = min(d, e); }
    if (poz === 'limp') { e = cap(x, y, z, .5, .02, .12, .43, 1.0, .1, .022); if (e < d) { d = e; K.m = 'kagit'; } }
    e = smax(smin(cap(x, y, z, 0, 1.62, 0, 0, .95, 0, .27, .33), cap(abs(x), y, z, .1, 1.68, 0, .24, 1.62, 0, .13), .1) + .01 * sin(x * 22), .72 - y, .04); for (const s of [-1, 1]) { const hx = poz === 'limp' && s > 0 ? .43 : s * .4; e = smin(e, smin(cap(x, y, z, s * .3, 1.62, 0, s * .4, 1.28, -.02, .1, .085), cap(x, y, z, s * .4, 1.28, -.02, hx, 1.02, .1, .085, .07), .03), .04); } if (e < d) { d = e; K.m = 'palto'; }
    e = min(ell(x, y - 2.1, z, .17, .215, .19), cap(x, y, z, 0, 1.75, 0, 0, 2, 0, .08)); if (e < d) { d = e; K.m = 'ten'; }
    e = sapka ? smax(ell(x, y - 2.14, z + .01, .2, .21, .22), 2.13 - y, .02) : smax(ell(x, y - 2.13, z + .03, .195, .22, .205), -max(y - 2.2, .06 - z), .02); if (kad && !sapka) e = smin(e, ell(x, y - 1.95, z + .11, .19, .28, .1), .05); if (e < d) { d = e; K.m = sapka ? 'bere' : 'sac'; }
    return d * S * .9; };
  return ciz({ w: 78, h: 114, orto: 2.64, cx: 0, cy: 1.27, map, K, yak: 2, uzak: 6, amb: .13, isik: [{ yon: N3([-.75, .5, .4]), guc: .62 }, { yon: N3([.8, .3, -.4]), guc: .35, golgesiz: 1 }], renk: { pant: C.merdiven('#2f3034', 0, 6) } });
};
if (require.main === module) { const { levha } = require('./png.js'), fs = require('fs'); const t = Date.now(), L = ['', 'six', 'smooth', 'missing', 'soot'].map(k => exports.el(k)).concat(exports.kendiEl(), ['', 'double', 'black', 'wall', 'gap', 'blood'].map(k => exports.agiz(k)), [exports.figur('', 0), exports.figur('knees', 1), exports.figur('limp', 0, 0, 1), exports.figur('', 1, 1)]); fs.writeFileSync(process.argv[2], levha(L, 4, 2)); console.log(Date.now() - t); }
