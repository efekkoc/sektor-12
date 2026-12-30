// Oyundaki görüntüler. Yüzler Cizim ile oyun sırasında, sahneler ve parçalar resim.js içinden gelir.
const Art = (() => {
  /* ---------- çizim kuyruğu ----------
     Varsa Worker'da, yoksa sayfada küçük dilimler hâlinde çizer. Acil iş öne geçer. */
  const isler = new Map(), sira = []; let isci = null, mesgul = null, no = 0;
  try { isci = new Worker('cizim.js'); isci.onerror = () => { isci = null; if (mesgul) { const m = mesgul; mesgul = null; sira.unshift(m); } calis(); }; isci.onmessage = e => { const m = mesgul; mesgul = null; if (m && e.data.id === m.id) m.bitti(e.data.r); calis(); }; } catch (e) { isci = null; }
  function calis() {
    if (mesgul || !sira.length) return; sira.sort((a, b) => b.acil - a.acil || a.id - b.id); const m = mesgul = sira.shift();
    if (isci) return isci.postMessage({ id: m.id, is: m.is });
    const g = m.gen || (m.gen = Cizim.uret(m.is, true)), adim = () => { const t = performance.now(), sure = m.acil > 1 ? 24 : 7; let r; do r = g.next(); while (!r.done && performance.now() - t < sure); if (r.done) { mesgul = null; m.bitti(r.value); return calis(); } if (sira.some(x => x.acil > m.acil)) { mesgul = null; sira.push(m); return calis(); } setTimeout(adim, m.acil > 1 ? 0 : 12); }; adim();
  }
  const tuval = (w, h, px) => { const c = document.createElement('canvas'); c.width = w; c.height = h; if (px) c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(px), w, h), 0, 0); return c; };
  function is(i, acil = 2) {
    const key = JSON.stringify(i); let e = isler.get(key); if (e) { isler.delete(key); isler.set(key, e); if (e.m && acil > e.m.acil) e.m.acil = acil; return e; }
    const c = Cizim.TUR[i.tur]; e = { w: c.w, h: c.h, kare: null }; e.hazir = new Promise(ok => { e.m = { id: ++no, is: i, acil, bitti: r => { e.kare = {}; for (const k in r.kare) e.kare[k] = tuval(r.w, r.h, r.kare[k]); e.iz = r.iz; e.ag = r.ag; e.m = null; ok(e); } }; sira.push(e.m); }); isler.set(key, e);
    if (isler.size > 70) for (const [k, v] of isler) if (v.kare) { isler.delete(k); break; } setTimeout(calis, 0); return e;
  }

  /* ---------- canlı yüz: soluk, göz kırpma, bakış, konuşma, hafif salınım ---------- */
  const yavas = matchMedia('(prefers-reduced-motion:reduce)').matches; let konusSon = 0, bakis = null;
  function canli(el, e, x, deli) {
    let t = Math.random() * 9, kirp = 1.5 + Math.random() * 2, goz = 'a', gozT = 2, egim = 0, hedef = 0, son = '';
    const W = e.w, H = e.h, orta = H * .9 | 0, don = setInterval(() => {
      if (!el.isConnected) return clearInterval(don); if (!e.kare || document.hidden) return; t += .1; kirp -= .1; gozT -= .1;
      if (kirp < -.13) kirp = 1.4 + Math.random() * 3.4; if (gozT < 0) { goz = Math.random() < .55 ? 'a' : Math.random() < .5 ? 'l' : 'r'; gozT = goz === 'a' ? 1.5 + Math.random() * 3 : .5 + Math.random(); hedef = Math.random() * 2 - 1; }
      egim += (hedef - egim) * .07; const k = kirp < 0 ? (deli() && Math.random() < .5 ? 'm' : 'b') : o_konus(el) && Math.random() < .62 ? 'k' : bakis || goz, soluk = yavas ? 0 : Math.sin(t * 1.7) > .1 ? 1 : 0, L = yavas ? 0 : egim * 2.4, key = k + soluk + Math.round(L * 3);
      if (key === son) return; son = key; const im = e.kare[k] || e.kare.a; x.clearRect(0, 0, W, H);
      for (let y = 0; y < H;) { const d = Math.round(L * (1 - y / H)); let y1 = y + 1; while (y1 < H && y1 !== orta && Math.round(L * (1 - y1 / H)) === d) y1++; const s = y < orta ? soluk : 0; x.drawImage(im, 0, y, W, y1 - y, d, y - s, W, y1 - y + (y1 === orta ? s : 0)); y = y1; }
    }, 100);
  }
  const o_konus = el => performance.now() < konusSon && el.closest('.who,.cast');

  /* ---------- sahnelerdeki hareket: toz, titreyen lamba, kırpılan gözler, pervane ---------- */
  const SAHNE = { masa: { toz: 1, lamba: 1 }, jenerator: { toz: 1, lamba: 1, isik: [208, 74, 46], titre: 1 }, ranza: { toz: 1, lamba: 1, goz: [226, 190, 120] }, kuyu: { toz: 1, lamba: 1, goz: [217, 195, 255] }, ayna: { lamba: 1 }, kopek: { kul: 1, goz: [240, 205, 130] }, devriye: { kul: 1, far: 1 }, kalabalik: { kul: 1, goz: [226, 190, 120] }, heli: { kul: 2, pervane: 1, isik: [246, 226, 160], titre: 1 }, pist: { kul: 1, isik: [246, 226, 160], alev: 1 } };
  const sahneCan = k => `<p-s data-s="${k}" aria-hidden="true"></p-s>`;
  customElements.define('p-s', class extends HTMLElement {
    connectedCallback() {
      const k = this.dataset.s, A = SAHNE[k]; if (!A || this.firstChild) return; const [W, H] = RESIM[k], c = tuval(W, H), x = c.getContext('2d'); this.append(c); if (A.titre && !yavas) this.previousElementSibling.classList.add('titre');
      yuk(k).then(im => {
        const px = im.getContext('2d').getImageData(0, 0, W, H).data, bul = r => { const L = []; if (r) for (let i = 0; i < W * H; i++) if (px[i * 4] === r[0] && px[i * 4 + 1] === r[1] && px[i * 4 + 2] === r[2]) L.push([i % W, i / W | 0]); return L; };
        const kume = L => { const G = []; for (const p of L) { const g = G.find(g => Math.abs(g[0][0] - p[0]) < 12 && Math.abs(g[0][1] - p[1]) < 5); g ? g.push(p) : G.push([p]); } return G.map(p => ({ p, t: Math.random() * 4 })); };
        const goz = kume(bul(A.goz)), isik = kume(bul(A.isik)), P = Array.from({ length: A.toz ? 16 : 26 * (A.kul || 0) }, () => ({ x: Math.random() * W, y: Math.random() * H, v: Math.random(), s: Math.random() * 6 })); let t = 0, lamba = 3, sonuk = 0;
        const ciz = () => { t += .1; x.clearRect(0, 0, W, H);
          for (const g of goz) { g.t -= .1; if (g.t < 0) { x.fillStyle = '#0a0f13'; for (const [a, b] of g.p) x.fillRect(a, b, 1, 1); if (g.t < -.2 - (g.uz || 0)) { g.t = 1 + Math.random() * 5; g.uz = Math.random() < .25 ? 2 : 0; } } }
          isik.forEach((g, i) => { if (((t * 1.6 + i * .5) % 2) < 1) { x.fillStyle = '#3a2f22'; for (const [a, b] of g.p) x.fillRect(a, b, 1, 1); } });
          if (A.pervane) { const cx = 88, cy = 54; for (let b = 0; b < 2; b++) for (let h = 0; h < 3; h++) { const a = t * 11 + b * Math.PI / 2 - h * .22, dx = Math.cos(a) * 104, dy = Math.sin(a) * 15 - Math.cos(a) * 9; x.fillStyle = h ? '#2b3438' : '#6d7a76'; for (let i = -104; i <= 104; i++) if (!h || (i & h)) x.fillRect(Math.round(cx + dx * i / 104), Math.round(cy + dy * i / 104), 1, h ? 1 : 2); } }
          x.fillStyle = A.toz ? '#8d8a72' : '#66736c'; for (const p of P) { p.s += .06; if (A.toz) { p.x += Math.sin(p.s) * .25; p.y -= .1 + p.v * .12; if (p.y < 0) { p.y = H; p.x = Math.random() * W; } if (Math.sin(p.s * 1.7) > -.2 && Math.abs(p.x - W / 2) < 18 + p.y * .5) x.fillRect(p.x | 0, p.y | 0, 1, 1); } else { p.x += (A.pervane ? 3.4 : .25) * (.5 + p.v); p.y += .4 + p.v * .7; if (p.y > H || p.x > W) { p.y = Math.random() * (A.pervane ? H : 1); p.x = A.pervane ? 0 : Math.random() * W; } x.fillRect(p.x | 0, p.y | 0, p.v > .8 ? 2 : 1, 1); } }
          if (A.lamba || A.far || A.alev) { lamba -= .1; if (lamba < 0) { sonuk = Math.random() < .5 ? 1 : 3; lamba = A.alev ? .3 : 1.5 + Math.random() * 5; } if (sonuk > 0) { sonuk--; x.fillStyle = `rgba(6,9,13,${A.alev ? .12 : sonuk & 1 ? .25 : .5})`; x.fillRect(0, 0, W, H); } } };
        ciz(); if (yavas) return; const don = setInterval(() => { if (!this.isConnected) return clearInterval(don); if (!document.hidden) ciz(); }, 100);
      });
    }
  });

  /* ---------- ekrana koyma ---------- */
  const bag = new Map(); let bid = 0;
  function koy(e, cls, o = {}) { const id = ++bid; bag.set(id, { e, o }); if (bag.size > 400) bag.delete(bag.keys().next().value); return `<p-x class="${cls}" data-k="${id}"${o.label ? ` role="img" aria-label="${o.label}"` : ' aria-hidden="true"'}></p-x>`; }
  customElements.define('p-x', class extends HTMLElement {
    connectedCallback() {
      const b = bag.get(+this.dataset.k); if (!b || this.firstChild) return; const { e, o } = b, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = e.w; c.height = e.h; this.append(c); this.is = e;
      const goster = k => { const im = e.kare[k] || e.kare.a; x.clearRect(0, 0, e.w, e.h); if (im) x.drawImage(im, 0, 0); };
      if (e.kare) goster(o.kare || 'a'); else e.hazir.then(() => goster(o.kare || 'a'));
      if (o.goz) { const [w, h, , X, Y] = RESIM[o.goz]; yuk(o.goz).then(g => { const don = () => setTimeout(() => { if (!this.isConnected) return; x.drawImage(g, X, Y); setTimeout(() => { goster('a'); don(); }, 140); }, 1800 + Math.random() * 4200); don(); }); return; }
      if (o.kirp) return canli(this, e, x, () => !!this.closest('.mad'));
    }
  });

  /* ---------- kişiler ---------- */
  const uvTur = p => p.tells.uv ? 'veins' : p.soft.uv ? 'cream' : '';
  const kisiIs = (p, acil) => is({ tur: 'gise', art: p.art, uv: uvTur(p), kare: ['a', 'b', 'm', 'u', 'v', 'l', 'r', 'k'] }, acil), canavarIs = (p, acil) => is({ tur: 'gise', art: p.art, mon: 1, kare: ['a'] }, acil);
  const kisi = p => koy(kisiIs(p), 'kisi', { kirp: 1, label: 'Camın arkasındaki kişi' }), canavar = p => koy(canavarIs(p, 3), 'kisi', { label: 'Taklitçinin gerçek yüzü' });
  const foto = (a, bare, acil = 2) => koy(is({ tur: 'foto', art: bare ? { ...a, hat: 0, scarf: 0 } : a, kare: ['a'] }, acil), 'foto');
  function hazirla(p, uzak) { if (!p) return; const k = uzak ? 0 : 1; kisiIs(p, uzak ? 1 : 2); for (const d of [p.reg, p.id]) if (d && d.art) is({ tur: 'foto', art: { ...d.art, hat: 0, scarf: 0 }, kare: ['a'] }, k); if (p.mimic) canavarIs(p, k); }

  /* ---------- hazır resimler ---------- */
  const yuk = k => { const r = RESIM[k]; return r.p || (r.p = new Promise(ok => { const im = new Image(); im.onload = () => { const c = tuval(r[0], r[1]); c.getContext('2d').drawImage(im, 0, 0); ok(c); }; im.src = r[2]; })); };
  const boyali = new Map();
  const renkOf = a => ({ ten: Cizim.tenler[a.skin | 0], dudak: Cizim.tenler[a.skin | 0].map((c, i) => Cizim.mix(c, Cizim.R.et[i], .5)), ...Cizim.kisiRenk(a) });
  function boya(c, a) { // yer tutucu basamakları kişinin renklerine çevirir
    const T = renkOf(a), m = new Map(); for (const k of ['sac', 'bere', 'palto', 'dudak', 'ten']) Cizim.R[k].forEach((q, i) => m.set(q[0] << 16 | q[1] << 8 | q[2], T[k][i]));
    const d = tuval(c.width, c.height), x = d.getContext('2d'); x.drawImage(c, 0, 0); const I = x.getImageData(0, 0, c.width, c.height), p = I.data; for (let i = 0; i < p.length; i += 4) { const q = p[i + 3] && m.get(p[i] << 16 | p[i + 1] << 8 | p[i + 2]); if (q) { p[i] = q[0]; p[i + 1] = q[1]; p[i + 2] = q[2]; } } x.putImageData(I, 0, 0); return d;
  }
  const resimIs = (w, h, f) => { const e = { w, h, kare: null }; e.hazir = f().then(c => { e.kare = { a: c }; return e; }); return e; };
  const im = (k, cls = '', a, label, goz) => { const key = k + (a ? JSON.stringify([a.skin, a.coat, a.hc]) : ''); let e = boyali.get(key); if (!e) { e = resimIs(RESIM[k][0], RESIM[k][1], () => yuk(k).then(c => a ? boya(c, a) : c)); boyali.set(key, e); } return koy(e, cls, { label, goz }); };

  const FB = 43.2; // dürbün figüründe birim başına piksel
  function far(p, kind) {
    const a = p.art, poz = kind === 'knees' || kind === 'limp' ? kind : '', h = a.hat ? 1 : 0, ad = `fig_${poz}_${h}${a.child ? 1 : 0}${!h && a.sex === 'k' ? 1 : 0}`, S = a.child ? .66 : 1;
    return koy(resimIs(400, 250, () => Promise.all([yuk('uzak'), yuk(ad)]).then(([bg, f0]) => {
      const c = tuval(400, 250), x = c.getContext('2d'), f = boya(f0, a), X = Math.round(p.farX * .625), Y = 209, fx = f.getContext('2d').getImageData(0, 0, f.width, f.height).data; x.drawImage(bg, 0, 0);
      const yon = kind === 'shadow' ? -1 : 1; x.fillStyle = '#0b1015'; // gölge: figürün izdüşümü
      for (let j = 0; j < 112; j++) for (let i = 0; i < f.width; i++) if (fx[(j * f.width + i) * 4 + 3]) { const b = 112 - j, q = X + i - 39 + yon * b * 1.15, r = Y + b * .16; if (b < 78 || ((i + j) & 1)) x.fillRect(Math.round(q), Math.round(r), 2, 1); }
      x.drawImage(f, X - 39, Y - 112);
      if (kind !== 'breath') { const B = [[-13, 0, 3], [-18, -2, 4], [-24, -5, 3]], y0 = Y - 2.06 * FB * S; for (const [u, v, r] of B) for (let j = -r; j <= r; j++) for (let i = -r - 1; i <= r + 1; i++) if (i * i * .7 + j * j < r * r && ((i + j) & 1 || r < 4 && Math.abs(i) < 2)) { x.fillStyle = '#b9bd9d'; x.fillRect(Math.round(X + u * (S * .4 + .6)) + i, Math.round(y0 + v) + j, 1, 1); } }
      return c; })), 'world');
  }
  const farZone = (p, k) => { const S = (p.art.child ? .66 : 1) * FB / .625, f = { breath: [-.38, 2.08, .5], shadow: [-1.2, -.14, .95], knees: [0, .5, .5], limp: [.46, .5, .4], kol: [.4, 1.1, .5], still: [0, 1.4, .6], cough: [0, 2, .5] }[k]; return f ? [[p.farX + f[0] * S, 334 - f[1] * S, Math.max(26, f[2] * S)]] : []; };

  const bust = a => koy(is({ tur: 'bust', art: a, kare: ['a', 'b', 'm', 'l', 'r', 'k'] }), 'bust', { kirp: 1 });
  const TROOP = [{ skin: 0, w: 54, jaw: 38, hair: 1, hc: '#1e1814', brow: 0, nose: 1, eye: '#4a3a28' }, { skin: 2, w: 58, jaw: 44, hair: 1, hc: '#1e1814', brow: 1, nose: 2, beard: 1, eye: '#2e221a' }, { skin: 3, w: 51, jaw: 34, hair: 1, hc: '#5b3a22', brow: 2, nose: 0, eye: '#5a6a5a' }];
  function scene(k, cast) {
    if (k === 'ayna') cast = null; if (k === 'devriye') cast = TROOP.map(t => ({ sex: 'e', hat: 3, coat: '#5a5c3c', beard: 0, old: 0, mouth: 0, glasses: 0, scarf: 0, ...t }));
    return `<div class="sc">${im(k, 'bg')}${sahneCan(k)}${cast && cast.length ? `<div class="cast n${cast.length}">${cast.map(bust).join('')}</div>` : ''}</div>`;
  }

  /* ---------- kameralar ---------- */
  const FOS = ['#050a09', '#0a1311', '#11201c', '#1a2f28', '#274438', '#3b5f4a', '#5d8664', '#93b288'].map(Cizim.rgb), fosM = new WeakMap();
  const fos = (c, kat = 1) => { let d = fosM.get(c); if (d) return d; d = tuval(c.width, c.height); const x = d.getContext('2d'); x.drawImage(c, 0, 0); const I = x.getImageData(0, 0, c.width, c.height), p = I.data; for (let i = 0; i < p.length; i += 4) if (p[i + 3]) { const q = FOS[Math.min(7, ((p[i] * .35 + p[i + 1] * .5 + p[i + 2] * .15) / 255 * 9 * kat + Math.random() * .6) | 0)]; p[i] = q[0]; p[i + 1] = q[1]; p[i + 2] = q[2]; } x.putImageData(I, 0, 0); fosM.set(c, d); return d; };
  const kamIm = {}; const kamYukle = () => { for (const k of ['kam0', 'kam1', 'kam2', 'kam3', 'gez0', 'gez1']) if (!kamIm[k]) yuk(k).then(c => { kamIm[k] = c; }); };
  // k: kamera, var: gezgin orada mı, kar: 0..1 parazit
  function kamera(c, k, var_, kar, art, t) {
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false; if (kamIm['kam' + k]) x.drawImage(kamIm['kam' + k], 0, 0); else x.fillRect(0, 0, 160, 120);
    if (var_ && kar < .8) {
      const s = Math.sin(t * .9), sic = Math.random() < .05 ? 3 : 0;
      if (k === 3) { const e = art && canavarIs({ art }, 1); if (e && e.kare) { const f = fos(e.kare.a, 1.1); x.drawImage(f, 0, 0, 172, 182, 8 + s * 3 + sic, 4, 144, 152); } }
      else { const g = kamIm[k === 2 ? 'gez1' : 'gez0']; if (g) { const f = fos(g, 1.25), [px, py, h] = [[112, 86, 46], [92, 96, 80], [96, 112, 92]][k], w = h * 64 / 112; x.fillStyle = '#050a09'; x.fillRect(Math.round(px - w * .22), py - 2, Math.round(w * .4), 2); x.drawImage(f, Math.round(px - w / 2 + s * (k ? 2 : 1) + sic), Math.round(py - h), Math.round(w), h); } }
    }
    const n = 90 + kar * 5200; for (let i = 0; i < n; i++) { x.fillStyle = Math.random() < .5 ? '#050a09' : kar > .3 ? '#5d8664' : '#1a2f28'; x.fillRect(Math.random() * 160 | 0, Math.random() * 120 | 0, kar > .3 ? 2 : 1, 1); }
    x.fillStyle = 'rgba(147,178,136,.1)'; x.fillRect(0, (t * 22 % 150) - 20, 160, 14); if (Math.random() < .08) { const y = Math.random() * 110 | 0; x.drawImage(c, 0, y, 160, 5, 5, y, 160, 5); }
  }

  const I = { // 24'lük ızgarada çizgi simgeler
    menu: '<path d="M4 6.500h16M4 12h16M4 17.500h16"/>', ses: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>', sessiz: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/>',
    su: '<path d="M12 3.500c3.400 4.200 5.700 7.200 5.700 10.400a5.700 5.700 0 0 1-11.400 0C6.300 10.700 8.600 7.700 12 3.500zM9.200 14.300a2.900 2.900 0 0 0 2.400 2.800"/>', erzak: '<path d="M6.500 5.500h11v13a1.500 1.500 0 0 1-1.500 1.500H8a1.500 1.500 0 0 1-1.500-1.500zM5.500 5.500c0-1 2.900-1.800 6.500-1.800s6.500.8 6.500 1.800M6.500 10h11M6.500 15.500h11"/>',
    akil: '<path d="M9 20.500v-3.200c-2.700-1.100-4.500-3.600-4.500-6.600a7 7 0 0 1 14-.4l1.500 3.200-1.700.7v2.300a1.700 1.700 0 0 1-1.700 1.700H14v2.300M9.500 10.800c0-1.500 1-2.500 2.300-2.500s2.200.9 2.200 2.100c0 1.700-2.200 1.800-2.200 3.500"/>', para: '<path d="M3.500 7.500h17v3a1.700 1.700 0 0 0 0 3.300v3h-17v-3a1.700 1.700 0 0 0 0-3.300zM14.500 7.500v1.500M14.500 11.300v1.500M14.500 15v1.700M7 12.200h4"/>',
    uv: '<path d="M4 9h9.500l3-2.500h3.500v11h-3.500l-3-2.500H4zM7.500 12h2.500M22 4.500l-1 1M22.500 12H22M22 19.500l-1-1"/>', kahve: '<path d="M5 9.500h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 11h1.500a2.300 2.300 0 0 1 0 4.700H16M8.500 6.500c0-1.200 1-1.200 1-2.500M12 6.500c0-1.200 1-1.200 1-2.500"/>',
    durbun: '<circle cx="7" cy="15.500" r="4"/><circle cx="17" cy="15.500" r="4"/><path d="M11 15h2M4 13 6 5.500h3.500l1 8M20 13l-2-7.500h-3.500l-1 8"/>', soru: '<path d="M4 5.500h16v10.500h-8.500L7.500 19.500V16H4zM8 9.500h8M8 12.300h5"/>', belge: '<path d="M4 5.500h16v13H4zM7 9h4v5H7zM13.500 9.500h4M13.500 12h4M7 16.200h10.500"/>',
    sicil: '<path d="M5 3.500h14v17H5zM5 9.200h14M5 14.800h14M10.500 6.400h3M10.500 12h3M10.500 17.700h3"/>', tel: '<path d="M6 4.500 9 4l1.700 4.200L8.500 10a12 12 0 0 0 5.500 5.500l1.800-2.200L20 15l-.5 3a2.200 2.200 0 0 1-2.400 1.800C10.600 19 5 13.400 4.200 6.900A2.200 2.200 0 0 1 6 4.500z"/>',
    geiger: '<path d="M4.500 17.500a7.700 7.700 0 1 1 15 0zM12 16l3.500-5M7.300 14.500l-1-.3M8.800 11.200l-.7-.8M12 9.700v-1M16.700 14.500l1-.3"/>', el: '<path d="M8 12V6a1.300 1.300 0 0 1 2.600 0v5V4.500a1.300 1.300 0 0 1 2.600 0V11V5.500a1.300 1.300 0 0 1 2.600 0V12V8a1.300 1.300 0 0 1 2.600 0v6.500c0 3.500-2.300 6-5.600 6-2.600 0-4-1-5.300-3.100L4.700 13.500a1.300 1.300 0 0 1 2.200-1.500z"/>',
    agiz: '<path d="M3 12c2.500-3 4.500-4.500 6.300-4.500 1.100 0 1.700.7 2.700.7s1.600-.7 2.700-.7c1.800 0 3.800 1.500 6.300 4.500-2.500 3.600-5.300 5.300-9 5.300S5.500 15.600 3 12zM5.500 12h13M9 12v1.800M12 12v2M15 12v1.800"/>', kitap: '<path d="M12 6.500C10 5 7 4.500 4 4.800v13.400c3-.3 6 .2 8 1.700 2-1.500 5-2 8-1.700V4.800c-3-.3-6 .2-8 1.700zM12 6.500v13.400"/>',
    fener: '<path d="M3.500 9.500H13l3-2.700h2.500v10.400H16l-3-2.700H3.500zM7 12h2.500M21.500 9l1-.7M21.700 12h1M21.500 15l1 .7"/>' };
  const icon = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[k] || I.soru}</svg>`;
  const seal = ok => `<svg class="seal" viewBox="0 0 80 80" role="img" aria-label="Mühür: üçgen ${ok ? 'yukarı' : 'aşağı'} bakıyor"><g fill="none" stroke="#a3271f" stroke-width="3.500" transform="rotate(-9 40 40)"><circle cx="40" cy="40" r="34"/><circle cx="40" cy="40" r="28" stroke-width="1.500"/><g transform="${ok ? '' : 'rotate(180 40 40)'}"><path d="M40 20 58 52H22z"/><circle cx="40" cy="42" r="4" fill="#a3271f"/></g></g></svg>`;
  for (const k of ['lDemir', 'lPercin', 'lKirmizi', 'lYesil', 'lMor', 'lAmber', 'lKemik', 'lCukur', 'topuz', 'kepenk', 'kapiLev', 'sonda', 'dBeton', 'dMetal', 'dKagit']) document.documentElement.style.setProperty('--' + k, `url(${RESIM[k][2]})`);
  return { is, uvTur, yuk, kamera, kamYukle, sahneCan, canavarIs, konus: ms => { konusSon = performance.now() + ms; }, bak: k => { bakis = k; }, kisi, canavar, foto, hazirla, kisiIs, im, far, farZone, scene, icon, seal, uvKat: p => koy(kisiIs(p), 'kisi', { kare: 'u' }) + (uvTur(p) ? koy(kisiIs(p), 'kisi iz', { kare: 'v' }) : ''), el: p => im('el_' + (p.tells.el || p.soft.el || ''), 'close', p.art), agiz: p => im('agiz_' + (p.tells.agiz || p.soft.agiz || ''), 'close', p.art), kendiEl: () => im('kendiEl', 'close') };
})();
