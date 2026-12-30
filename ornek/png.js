// node ornek/png.js cikti.png [en] [boy] [kat]
const z = require('zlib'), fs = require('fs'), { ciz } = require('./cizim.js');
const [, , out, W = 188, H = 230, K = 4] = process.argv, w = +W, h = +H, k = +K, t = Date.now(), p = ciz(w, h);
const raw = Buffer.alloc((w * k * 3 + 1) * h * k); let o = 0;
for (let y = 0; y < h * k; y++) { raw[o++] = 0; for (let x = 0; x < w * k; x++) { const q = ((y / k | 0) * w + (x / k | 0)) * 4; raw[o++] = p[q]; raw[o++] = p[q + 1]; raw[o++] = p[q + 2]; } }
const T = Array.from({ length: 256 }, (_, n) => { for (let i = 0; i < 8; i++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const ch = (n, d) => { const b = Buffer.concat([Buffer.from(n), d]); let c = ~0; for (const v of b) c = T[(c ^ v) & 255] ^ (c >>> 8); const L = Buffer.alloc(4), C = Buffer.alloc(4); L.writeUInt32BE(d.length); C.writeUInt32BE(~c >>> 0); return Buffer.concat([L, b, C]); };
const I = Buffer.alloc(13); I.writeUInt32BE(w * k); I.writeUInt32BE(h * k, 4); I[8] = 8; I[9] = 2;
fs.writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), ch('IHDR', I), ch('IDAT', z.deflateSync(raw)), ch('IEND', Buffer.alloc(0))])); console.log(Date.now() - t, 'ms');
