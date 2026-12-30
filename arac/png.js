// Paletli PNG yazıcı ve önizleme yardımcıları
const z = require('zlib'), T = Array.from({ length: 256 }, (_, n) => { for (let i = 0; i < 8; i++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const ch = (n, d) => { const b = Buffer.concat([Buffer.from(n), d]); let c = ~0; for (const v of b) c = T[(c ^ v) & 255] ^ (c >>> 8); const L = Buffer.alloc(4), C = Buffer.alloc(4); L.writeUInt32BE(d.length); C.writeUInt32BE(~c >>> 0); return Buffer.concat([L, b, C]); };
exports.png = (p, w, h, k = 1) => { // RGBA -> en çok 256 renkli PNG, saydamlık 0/255
  const pal = new Map([['0,0,0,0', 0]]), idx = new Uint8Array(w * h); for (let q = 0; q < w * h; q++) { const key = p[q * 4 + 3] < 128 ? '0,0,0,0' : `${p[q * 4]},${p[q * 4 + 1]},${p[q * 4 + 2]},255`; if (!pal.has(key)) { if (pal.size > 255) throw Error('renk çok'); pal.set(key, pal.size); } idx[q] = pal.get(key); }
  const raw = Buffer.alloc((w * k + 1) * h * k); let o = 0; for (let y = 0; y < h * k; y++) { raw[o++] = 0; for (let x = 0; x < w * k; x++) raw[o++] = idx[(y / k | 0) * w + (x / k | 0)]; }
  const I = Buffer.alloc(13); I.writeUInt32BE(w * k); I.writeUInt32BE(h * k, 4); I[8] = 8; I[9] = 3; const cs = [...pal.keys()].map(s => s.split(',').map(Number));
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), ch('IHDR', I), ch('PLTE', Buffer.from(cs.flatMap(c => c.slice(0, 3)))), ch('tRNS', Buffer.from(cs.map(c => c[3]))), ch('IDAT', z.deflateSync(raw, { level: 9 })), ch('IEND', Buffer.alloc(0))]);
};
exports.levha = (L, cols, k = 2, bg = [23, 33, 37]) => { // birkaç resmi yan yana dizer
  const W = Math.max(...L.map(i => i.w)) + 2, H = Math.max(...L.map(i => i.h)) + 2, rows = Math.ceil(L.length / cols), w = W * cols, h = H * rows, p = new Uint8ClampedArray(w * h * 4); for (let q = 0; q < w * h; q++) p.set([...bg, 255], q * 4);
  L.forEach((im, n) => { const ox = n % cols * W, oy = (n / cols | 0) * H; for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) { const q = (y * im.w + x) * 4; if (im.px[q + 3]) p.set(im.px.subarray(q, q + 4), ((oy + y) * w + ox + x) * 4); } });
  return exports.png(p, w, h, k);
};
