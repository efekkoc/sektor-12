// Sahne ve eşya çizici: harita(x,y,z) mesafe verir, malzemeyi K.m ile bildirir.
const C = require('../www/cizim.js'), { L3, cl, smin, max, min } = { ...C.m, max: Math.max, min: Math.min };
exports.ciz = o => {
  const { w, h, map, isik, renk = {} } = o, K = o.K, P = new Uint8ClampedArray(w * h * 4), yak = o.yak || 0, uzak = o.uzak || 20, amb = o.amb ?? .1, R = { ...C.R, ...renk };
  const golge = (p, l, k, far) => { let r = 1, t = .05; for (let i = 0; i < 28 && t < far; i++) { const d = map(p[0] + l[0] * t, p[1] + l[1] * t, p[2] + l[2] * t); if (d < .003) return 0; r = min(r, k * d / t); t += cl(d, .03, .5); } return r; };
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    let O, D; if (o.isin) [O, D] = o.isin(i, j); const X = (i + .5 - w / 2) / h, Y = (h / 2 - j - .5) / h;
    if (o.isin) ; else if (o.orto) { O = [X * o.orto + (o.cx || 0), Y * o.orto + (o.cy || 0), 4]; D = [0, 0, -1]; if (o.egim) { D = C.m.N3([0, -o.egim, -1]); O[1] += o.egim * 4; } }
    else { O = o.goz; const F = C.m.N3(o.hedef.map((v, k) => v - O[k])), S = C.m.N3([-F[2], 0, F[0]]), U = [S[1] * F[2] - S[2] * F[1], S[2] * F[0] - S[0] * F[2], S[0] * F[1] - S[1] * F[0]], f = o.odak || 1.3; D = C.m.N3([0, 1, 2].map(k => F[k] * f + S[k] * X + U[k] * Y)); }
    let t = yak, hit = 0; for (let k = 0; k < 110 && t < uzak; k++) { const d = map(O[0] + D[0] * t, O[1] + D[1] * t, O[2] + D[2] * t); if (d < .0022 + t * .0003) { hit = 1; break; } t += d * (o.adim || .85); }
    const q = (j * w + i) * 4; let col = null;
    if (!hit) { col = o.arka ? o.arka(i / w, j / h, i, j, D) : null; if (!col) continue; }
    else {
      const p = [O[0] + D[0] * t, O[1] + D[1] * t, O[2] + D[2] * t]; map(...p); let m = K.m; const e = .008, a = map(p[0] + e, p[1] - e, p[2] - e), b = map(p[0] - e, p[1] - e, p[2] + e), c = map(p[0] - e, p[1] + e, p[2] - e), d = map(p[0] + e, p[1] + e, p[2] + e), n = C.m.N3([a - b - c + d, -a - b + c + d, -a + b - c + d]);
      const a1 = map(p[0] + n[0] * .1, p[1] + n[1] * .1, p[2] + n[2] * .1) / .09, a2 = map(p[0] + n[0] * .35, p[1] + n[1] * .35, p[2] + n[2] * .35) / .3, ao = cl(.4 * cl(a1) + .6 * cl(a2)); let g = amb * ao * (.7 + .3 * n[1]);
      for (const L of isik) { let l, far, f; if (L.yon) { l = L.yon; far = 6; f = L.guc; } else { const v = [L.yer[0] - p[0], L.yer[1] - p[1], L.yer[2] - p[2]]; far = L3(...v); l = v.map(x => x / far); f = L.guc / (1 + far * far * (L.sonum ?? .3)); if (L.koni) { const c0 = -l[1]; f *= C.m.ss(L.koni, L.koni + .12, -c0); } far -= L.r || .1; }
        const nl = max(0, n[0] * l[0] + n[1] * l[1] + n[2] * l[2]); if (nl > 0) g += f * nl * (.5 + .5 * ao) * (L.golgesiz ? 1 : golge(p, l, L.yum || 9, far)); }
      const v = { g, m, amt: .35, col: null, p, n, i, j, t }; if (o.boya) o.boya(v);
      if (o.sis) v.g = v.g * Math.exp(-t * o.sis);
      col = v.col || C.ton(v.g, R[v.m], i, j, v.amt);
    }
    P[q] = col[0]; P[q + 1] = col[1]; P[q + 2] = col[2]; P[q + 3] = 255;
  }
  return { w, h, px: P };
};
