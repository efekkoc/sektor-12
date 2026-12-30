// uret.py çağırır: köşeleri değiştirmeden üçgen sayısını düşürür.
import fs from 'fs'; import { pathToFileURL } from 'url';
const [, , t, nm, h] = process.argv, { MeshoptSimplifier: S } = await import(pathToFileURL(nm + '/meshoptimizer/index.js').href); await S.ready;
const oku = (f, T) => { const b = fs.readFileSync(t + '/' + f); return new T(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); }, p = oku('p', Float32Array), u = oku('u', Float32Array), i = oku('i', Uint32Array);
JSON.parse(h).forEach((n, k) => { let [o] = S.simplifyWithAttributes(i, p, 3, u, 2, [.6, .6], null, n * 3, 1, []); if (o.length > n * 3 * 1.4 && S.simplifySloppy) { const [q] = S.simplifySloppy(i, p, 3, null, n * 3, 1); if (q.length > n) o = q; } fs.writeFileSync(`${t}/o${k}`, new Uint8Array(o.buffer, o.byteOffset, o.byteLength)); });
