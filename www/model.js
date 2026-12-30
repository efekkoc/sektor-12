// İnsan modelleri: Microsoft Rocketbox (MIT). Her kişi kendi dosyasından, gerektiğinde iner: insan/m_<ad>.js + dokular.
const Model = (() => {
  const GV = ['Pelvis', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LClav', 'LUp', 'LFore', 'LHand', 'RClav', 'RUp', 'RFore', 'RHand'], PAR = [-1, 0, 1, 2, 3, 4, 3, 6, 7, 8, 3, 10, 11, 12];
  for (const el of [9, 13]) for (let f = 0; f < 5; f++) for (let j = 0; j < 3; j++) { GV.push('p' + el + f + j); PAR.push(j ? GV.length - 2 : el); }
  for (const s of 'LR') for (const b of ['Thigh', 'Calf', 'Foot', 'Toe']) { GV.push(s + b); PAR.push(b === 'Thigh' ? 0 : GV.length - 2); } // 44..51
  for (const b of ['LEye', 'REye', 'Jaw', 'LUst', 'RUst', 'LAlt', 'RAlt', 'LKose', 'RKose']) { GV.push(b); PAR.push(5); } // 52..60
  const NB = GV.length, K = new Map();
  const al = ad => { let e = K.get(ad); if (e) return e; e = { ad, m: null, hata: false }; K.set(ad, e); let n = 0; e.soz = new Promise(ok => { e.ok = ok; const dene = () => { const s = document.createElement('script'); s.src = 'insan/m_' + ad + '.js' + (n ? '?' + n : ''); s.onload = () => { s.remove(); if (!e.m && ++n < 5) setTimeout(dene, 400 * n); }; s.onerror = () => { s.remove(); if (++n < 5) setTimeout(dene, 500 * n); else { e.hata = true; ok(e); } }; document.head.append(s); }; dene(); }); return e; };
  function veri(ad, o, b64) {
    const s = atob(b64), a = new Uint8Array(s.length); for (let i = 0; i < a.length; i++) a[i] = s.charCodeAt(i); const e = al(ad), nb = o.nv * 36, G = [];
    const D = ['', '', '_s']; [1, 0, 2].forEach(k => { const [i0, n] = o.g[k]; if (!n) return; G.push({ tur: k === 2 ? 6 : 5, doku: 'm_' + ad + D[k], nrm: k === 2 ? null : 'm_' + ad + '_n', renk: new Float32Array([1, 1, 1, 1, 1, 1]), l: [[i0, n], [0, n]], ad: 'm' + k }); }); for (const g of G) g.l[1] = [g.l[0][0], g.l[0][1]];
    // uzaktan ve gölgede de aynı ağ: kaba bölüm bütün üçgenlerdir
    const R0 = [], P0 = []; for (const w of o.W) { R0.push(w.slice(0, 9)); P0.push(w.slice(9, 12)); }
    const T = P0.map((p, i) => { const j = PAR[i]; if (j < 0) return p.slice(); const r = R0[j], d = [p[0] - P0[j][0], p[1] - P0[j][1], p[2] - P0[j][2]]; return [r[0] * d[0] + r[3] * d[1] + r[6] * d[2], r[1] * d[0] + r[4] * d[1] + r[7] * d[2], r[2] * d[0] + r[5] * d[1] + r[8] * d[2]]; });
    const J = [0, 1, 3, 4, 5, 7, 8, 9, 20, 11, 12, 13, 35, 44, 45, 46, 48, 49, 50, 52, 53].map(i => P0[i].slice()); J.R0 = R0; J.P0 = P0; J.T = T; J.model = ad; J.bacak = uz(P0[44], P0[45]) + uz(P0[45], P0[46]); J.agiz = [0, P0[59][1], P0[59][2]];
    e.m = { v: a.buffer.slice(0, nb), i: new Uint16Array(a.buffer.slice(nb)), g: G, J, nv: o.nv, hepsi: 1 }; e.ok(e);
  }
  const uz = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  // model inene kadar kullanılan ölçüler
  const YER = b => { const k = b || 1, J = [[0, .895, 0], [0, 1.015, 0], [0, 1.321, -.02], [0, 1.521, -.012], [0, 1.587, .008], [.21, 1.43, -.02], [.42, 1.23, -.02], [.59, 1.05, .08], [.64, .98, .11], [-.21, 1.43, -.02], [-.42, 1.23, -.02], [-.59, 1.05, .08], [-.64, .98, .11], [.09, .895, 0], [.11, .5, .016], [.117, .1, -.015], [-.09, .895, 0], [-.11, .5, .016], [-.117, .1, -.015], [.032, 1.686, .094], [-.032, 1.686, .094]].map(p => p.map(v => v * k)); return J; };
  const R = {}, doku = o => { for (const k in o) R['insan/' + k + '.webp'] = 'data:image/webp;base64,' + o[k]; }; // dokular modelle aynı dosyada gelir
  return { GV, PAR, NB, al, veri, doku, resim: y => R[y], YER, var: ad => { const e = K.get(ad); return e && e.m; } };
})();
if (typeof module !== 'undefined') module.exports = Model;
