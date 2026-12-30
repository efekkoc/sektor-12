// node arac/uret.js  ->  www/resim.js (bütün hazır resimler, paletli PNG olarak)
const fs = require('fs'), path = require('path'), { png } = require('./png.js'), P = require('./parca.js'), S = require('./sahneler.js'), M = require('./muayene.js'), B = require('./bina.js'), O = {};
const ek = (k, im) => { O[k] = [im.w, im.h, 'data:image/png;base64,' + png(im.px, im.w, im.h).toString('base64')]; };
for (const k in P) ek(k, P[k]()); for (const k of ['avlu', 'cerceve', 'kapak', 'uzak', 'masa', 'jenerator', 'ranza', 'kuyu', 'ayna', 'kopek', 'devriye', 'kalabalik', 'heli', 'pist']) ek(k, S[k]());
for (const k in B) ek(k, B[k]());
{ // kapaktaki kapalı gözler: yalnızca değişen bölge
  const a = S.kapak(), b = S.kapak(1); let x0 = 999, x1 = 0, y0 = 999, y1 = 0; for (let j = 0; j < a.h; j++) for (let i = 0; i < a.w; i++) { const q = (j * a.w + i) * 4; if (a.px[q] !== b.px[q] || a.px[q + 1] !== b.px[q + 1]) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j); } }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, px = new Uint8ClampedArray(w * h * 4); for (let j = 0; j < h; j++) px.set(b.px.subarray(((j + y0) * a.w + x0) * 4, ((j + y0) * a.w + x0 + w) * 4), j * w * 4); ek('kapakGoz', { w, h, px }); O.kapakGoz.push(x0, y0); }
for (const k of ['', 'six', 'smooth', 'missing', 'soot']) ek('el_' + k, M.el(k)); ek('kendiEl', M.kendiEl()); for (const k of ['', 'double', 'black', 'wall', 'gap', 'blood']) ek('agiz_' + k, M.agiz(k));
for (const poz of ['', 'knees', 'limp']) for (const s of [0, 1]) for (const c of [0, 1]) for (const kad of [0, 1]) if (!(s && kad)) ek(`fig_${poz}_${s}${c}${kad}`, M.figur(poz, s, c, kad));
const out = '// arac/uret.js üretir, elle değiştirme\nconst RESIM = ' + JSON.stringify(O) + ';\n'; fs.writeFileSync(path.join(__dirname, '../www/resim.js'), out); console.log(Object.keys(O).length, 'resim', (out.length / 1024).toFixed(0), 'KB');
