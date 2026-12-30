// Efektler WebAudio ile üretilir; konuşmalar ses/<ad>.js paketlerinden gelir.
const Snd = (() => {
  let ac, out, konO, noise, drone, heart, on = true;
  try { on = localStorage.getItem('s12-ses') !== '0'; } catch (e) {}
  let ses = { genel: .8, konus: .7, ortam: .6 }, sesK, ortK; try { ses = { ...ses, ...JSON.parse(localStorage.getItem('s12-sesler') || '{}') }; } catch (e) {}
  const uygula = () => { if (!ac) return; const t = ac.currentTime; for (const k of [out, konO]) k.gain.setTargetAtTime(on ? ses.genel : 0, t, .03); sesK.gain.setTargetAtTime(ses.konus, t, .03); ortK.gain.setTargetAtTime(ses.ortam, t, .05); };
  const seviye = (k, v) => { if (k) { ses[k] = v; try { localStorage.setItem('s12-sesler', JSON.stringify(ses)); } catch (e) {} uygula(); } return ses; };
  const KUV = 2.6;
  function init() { // ilk dokunuşta çağrılır
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { ac = new AC(); } catch (e) { return; }
    // üst üste binen sesler patlamasın diye çıkışta sıkıştırıcı var
    const sik = ac.createDynamicsCompressor(); sik.threshold.value = -20; sik.knee.value = 14; sik.ratio.value = 6; sik.attack.value = .004; sik.release.value = .18; const denge = ac.createGain(); denge.gain.value = .5; sik.connect(denge).connect(ac.destination); // sıkıştırıcının kendi eklediği kazancı geri alır
   
    out = ac.createGain(); out.gain.value = on ? ses.genel : 0; out.connect(sik); // konuşma ayrı yoldan gider: efektler onu bastırmaz, tepe sınırlayıcı patlatmaz
    const kis = ac.createDynamicsCompressor(); kis.threshold.value = -8; kis.knee.value = 4; kis.ratio.value = 20; kis.attack.value = .002; kis.release.value = .12; konO = ac.createGain(); konO.gain.value = on ? ses.genel : 0; const kuv = ac.createGain(); kuv.gain.value = KUV; sesK = ac.createGain(); sesK.gain.value = ses.konus; sesK.connect(kuv).connect(kis).connect(konO).connect(ac.destination); ortK = ac.createGain(); ortK.gain.value = ses.ortam; ortK.connect(out);
    noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const g = ac.createGain(); g.gain.value = .028; g.connect(ortK); // jeneratör ve rüzgâr
    for (const f of [41, 41.7, 82.300]) { const o = ac.createOscillator(); o.type = 'triangle'; o.frequency.value = f; const l = ac.createBiquadFilter(); l.frequency.value = 130; o.connect(l).connect(g); o.start(); }
    const w = ac.createBufferSource(); w.buffer = noise; w.loop = true; const wf = ac.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 380; wf.Q.value = 1.2; const wg = ac.createGain(); wg.gain.value = .04;
    const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = .09; lg.gain.value = 180; lfo.connect(lg).connect(wf.frequency); lfo.start(); w.connect(wf).connect(wg).connect(ortK); w.start(); drone = g; ruz = wg;
  }
  let ruz = null, disG = -1; const disari = v => { if (ac && v !== disG) { disG = v; ruz.gain.setTargetAtTime(v ? .11 : .035, ac.currentTime, .5); } }; // dışarıda rüzgâr büyür
  let hedef = null; // sesin geldiği yön
  const env = (t, a, v, d) => { v = Math.max(v || 0, .0002); const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); g.connect(hedef || out); return g; };
  function tone(f, d = .1, v = .15, type = 'sine', dt = 0, f2) { if (!ac) return; const t = ac.currentTime + dt, o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); o.connect(env(t, .005, v, d)); o.start(t); o.stop(t + d + .05); }
  function hiss(d = .1, v = .2, f = 1000, dt = 0, q = .8) { if (!ac) return; const t = ac.currentTime + dt, s = ac.createBufferSource(), b = ac.createBiquadFilter(); s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; s.connect(b).connect(env(t, .004, v, d)); s.start(t, Math.random()); s.stop(t + d + .05); }
  /* konuşma: önceden seslendirilmiş Türkçe replikler. Her ses kendi dosyasından (ses/<ad>.js) gerektiğinde iner.
     Metin paketteki cümlelere bölünür, parçalar sırayla çalınır. Taklitçinin sesi cümlenin sonuna doğru çöker. */
  let okuT = 'ses', cal = null, sira = 0, olcer = null, olcB = null; try { okuT = localStorage.getItem('s12-konusma') === 'yok' ? 'yok' : 'ses'; } catch (e) {}
  const PK = new Map(), temiz = t => { t = String(t).replace(/\([^)]*\)/g, ' '); if (/^\s*"/.test(t)) t = (t.match(/"[^"]*"/g) || [t]).join(' '); return t.replace(/["“”]/g, '').replace(/…/g, '...').replace(/\s+/g, ' ').trim(); };
  const paket = ad => { let e = PK.get(ad); if (e) return e; e = { ad, m: null, tampon: new Map() }; PK.set(ad, e); let n = 0; e.soz = new Promise(ok => { e.ok = ok; const al = () => { const q = document.createElement('script'); q.src = 'ses/' + ad + '.js' + (n ? '?' + n : ''); q.onload = () => q.remove(); q.onerror = () => { q.remove(); if (++n < 4) setTimeout(al, 700 * n); else { PK.delete(ad); ok(null); } }; document.head.append(q); }; al(); }); return e; };
  function veri(ad, liste, b64) { const e = paket(ad), s = atob(b64), a = new Uint8Array(s.length); for (let i = 0; i < a.length; i++) a[i] = s.charCodeAt(i); e.b = a.buffer; e.m = new Map(liste.map(q => [q[0], q])); e.uz = liste.map(q => q[0]).sort((x, y) => y.length - x.length); e.ok(e); }
  const sesi = p => { const D = DATA.SES, k = p.ses || D[p.key]; if (k) return k; if ((p.age || 40) < 12) return 'elif'; const s = p.sex === 'k' ? 'k' : 'e', v = p.voice || 0; return (p.age || 40) > 55 ? s + 'o' : s + (v % 2 + 1); };
  const sesAl = p => { if (okuT !== 'yok') paket(sesi(p)); };
  function parcala(e, t) { const P = []; let i = 0; while (i < t.length) { if (t[i] === ' ') { i++; continue; } const k = e.uz.find(q => t.startsWith(q, i) && !/[a-zçğıöşü]/i.test(t[i + q.length] || ' ')); if (k) { P.push(e.m.get(k)); i += k.length; } else { while (i < t.length && t[i] !== ' ') i++; } } return P; }
  const coz = (e, q) => { let s = e.tampon.get(q[0]); if (!s) { if (e.tampon.size > 24) e.tampon.delete(e.tampon.keys().next().value); s = new Promise((ok, no) => ac.decodeAudioData(e.b.slice(q[1], q[1] + q[2]), ok, no)); s.catch(() => e.tampon.delete(q[0])); e.tampon.set(q[0], s); } return s; };
  // konuşmanın bitmesine kalan süre (ms). Sıradaki replik bunu bekler, kimse kimsenin sözünü kesmez
  let bitT = 0; const mesgul = () => Math.max(0, bitT - performance.now());
  const kis_ = v => { if (ac) ortK.gain.setTargetAtTime(ses.ortam * (v ? .4 : 1), ac.currentTime, v ? .08 : .5); }; // konuşurken uğultu geri çekilir
  // kayıtlar arasındaki düzey farkını kapatır
  const duzey = b => { if (b.kz) return b.kz; const d = b.getChannelData(0); let m = 0, s = 0, n = 0; for (let i = 0; i < d.length; i += 3) { const a = Math.abs(d[i]); if (a > m) m = a; } const e = m * .12; for (let i = 0; i < d.length; i += 3) if (Math.abs(d[i]) > e) { s += d[i] * d[i]; n++; } return b.kz = Math.min(3, Math.max(.5, .125 / Math.sqrt(s / (n || 1) + 1e-9)), .98 / (m || 1)); };
  function sus() { sira++; bitT = 0; kis_(0); if (cal) { const c = cal; cal = null; try { c.g.gain.cancelScheduledValues(ac.currentTime); c.g.gain.setTargetAtTime(0, ac.currentTime, .025); for (const n of c.L) n.stop(ac.currentTime + .15); } catch (e) {} } }
  let yanki = null; const odaYap = () => { const n = ac.sampleRate * .32 | 0, b = ac.createBuffer(2, n, ac.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / n * 6.5) * .5; } yanki = ac.createConvolver(); yanki.buffer = b; const g = ac.createGain(); g.gain.value = .16; yanki.connect(g).connect(sesK); };
  const hizi = p => p.ses || DATA.SES[p.key] ? 1 : 1 + (((p.voice || 0) * 7) % 11 - 5) * .011;
  function voice(p, text) { // süreyi milisaniye olarak döndürür
    const t = temiz(text), tahmin = Math.max(700, t.length * 68); if (!t) return 0; if (!ac || !on || okuT === 'yok') { bitT = performance.now() + tahmin; return tahmin; } sus(); const no = sira, e = paket(sesi(p)), bozuk = p.tells && p.tells.ses, r = hizi(p), P = e.m ? parcala(e, t) : null;
    const top = P ? P.reduce((s, q) => s + q[3] / r + .1, 0) * (bozuk ? 1.12 : 1) : 0, t1 = performance.now(); bitT = t1 + (top ? top * 1000 + 400 : 7000);
    e.soz.then(() => { if (no !== sira) return; if (!e.m || performance.now() - t1 > 6500) { bitT = t1 + tahmin; return; } return Promise.all((P || parcala(e, t)).map(q => coz(e, q))).then(B => {
      if (no !== sira) return; if (!B.length) { bitT = t1 + tahmin; return; } if (!yanki) odaYap(); if (!olcer) { olcer = ac.createAnalyser(); olcer.fftSize = 512; olcB = new Uint8Array(512); }
      const tel = p.hat, g = ac.createGain(), hp = ac.createBiquadFilter(), lp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = tel ? 420 : 95; lp.type = 'lowpass'; lp.frequency.value = tel ? 2900 : 7200; g.gain.value = tel ? 1.05 : .95; g.connect(hp).connect(lp); lp.connect(sesK); if (!tel) lp.connect(yanki); g.connect(olcer);
      let T = ac.currentTime + .04; const T0 = T, L = [], S = B.reduce((s, b) => s + b.duration, 0); let gec = 0; for (const b of B) { const n = ac.createBufferSource(); n.buffer = b; const h = f => r * (bozuk ? 1 - .24 * Math.max(0, f - .45) / .55 : 1), h0 = h(gec / S), h1 = h((gec + b.duration) / S), d = b.duration / ((h0 + h1) / 2); n.playbackRate.setValueAtTime(h0, T); if (h1 !== h0) n.playbackRate.linearRampToValueAtTime(h1, T + d); const kz = ac.createGain(); kz.gain.value = duzey(b); n.connect(kz).connect(g); n.start(T); T += d + .09; gec += b.duration; L.push(n); }
      bitT = performance.now() + (T - ac.currentTime) * 1000; kis_(1); const c = cal = { g, L }; L[L.length - 1].onended = () => { if (cal === c) { cal = null; bitT = 0; kis_(0); } setTimeout(() => g.disconnect(), 400); }; if (tel) { const n = ac.createBufferSource(), v = ac.createGain(); n.buffer = noise; n.loop = true; v.gain.value = .012; n.connect(v).connect(g); n.start(T0); n.stop(T + .1); L.unshift(n); } }); }).catch(() => { if (no === sira) bitT = t1 + tahmin; });
    return top ? top * 1000 : tahmin;
  }
  const agiz = () => { if (!cal || !olcer) return null; olcer.getByteTimeDomainData(olcB); let s = 0; for (const v of olcB) s += (v - 128) ** 2; return Math.min(1, Math.sqrt(s / 512) / 24); }; // konuşanın ağzı gerçek sesi izler
  // sayfa arkaya geçince ses durur, dönünce kaldığı yerden sürer
  let gizT = 0; const gizle = v => { if (!ac) return; if (v) { gizT = performance.now(); ac.suspend(); } else { if (gizT && bitT > gizT) bitT += performance.now() - gizT; gizT = 0; ac.resume(); } };
  const fx = {
    tap: () => tone(620, .03, .06, 'square'), paper: () => { hiss(.16, .18, 2600); hiss(.1, .12, 4200, .07); }, click: () => hiss(.02, .4, 3000, 0, 2),
    uv: () => { tone(120, .9, .09, 'sawtooth'); tone(2400, .7, .012); }, stampR: () => { tone(90, .16, .5, 'sine', 0, 45); hiss(.09, .4, 500); }, stampA: () => { tone(110, .14, .45, 'sine', 0, 60); hiss(.07, .3, 800); tone(56, .7, .22, 'sawtooth', .28, 40); hiss(.5, .14, 260, .3); },
    ring: () => { for (let i = 0; i < 2; i++) for (let k = 0; k < 8; k++) tone(k % 2 ? 480 : 440, .045, .09, 'square', i * .7 + k * .05); }, knock: () => { for (const t of [0, .28, .56]) { tone(80, .1, .5, 'sine', t, 50); hiss(.05, .2, 300, t); } },
    dread: () => { tone(58, 2.2, .3, 'sawtooth', 0, 38); tone(61, 2.2, .24, 'sawtooth', 0, 37); hiss(1.8, .1, 700); }, fax: () => { for (let i = 0; i < 9; i++) hiss(.07, .13, 1500 + i * 90, i * .11, 5); },
    heli: () => { for (let i = 0; i < 40; i++) { hiss(.06, .3, 180, i * .1); tone(52, .06, .25, 'sine', i * .1); } }, heart: () => { tone(52, .1, .45, 'sine', 0, 38); tone(48, .12, .35, 'sine', .22, 34); },
    adim: v => { for (let i = 0; i < 4; i++) { tone(62, .09, .16 + v * .3, 'sine', i * .42, 40); hiss(.06, .05 + v * .14, 260, i * .42 + .02); } },
    oksur: v => { for (const [t, g] of [[0, 1], [.3, .8], [.52, .5]]) { hiss(.03, .4 * v * g, 1500, t, 1); hiss(.13, .3 * v * g, 620, t + .02, 1.4); tone(150, .1, .1 * v * g, 'sawtooth', t + .01, 95); } },
    ayak: v => { tone(74, .08, .3 * v, 'sine', 0, 40); hiss(.05, .16 * v, 420); hiss(.03, .07 * v, 1900, .03); }, teneke: v => { for (const [i, f] of [1870, 2430, 1510].entries()) tone(f, .07, .09 * v, 'triangle', i * .045, f * .8); hiss(.04, .3 * v, 3200, 0, 3); }, sise: v => { for (const [i, f] of [2900, 3650].entries()) tone(f, .16, .07 * v, 'sine', i * .06); }, kova: v => { tone(410, .28, .16 * v, 'triangle', 0, 330); tone(1130, .2, .07 * v, 'triangle', .02); hiss(.06, .25 * v, 1500); }, koli: v => { hiss(.16, .3 * v, 420); tone(88, .07, .16 * v, 'sine', 0, 55); }, tabure: v => { hiss(.12, .16 * v, 1100, 0, 4); tone(170, .1, .12 * v, 'triangle', 0, 120); }, yumrukCam: v => { tone(82, .16, .55 * v, 'sine', 0, 42); hiss(.09, .35 * v, 700); hiss(.2, .12 * v, 4600, .02, 2); },
    cark: () => { tone(96, .12, .12, 'sawtooth', 0, 70); hiss(.05, .2, 900, .04, 3); }, ciglik2: v => { hiss(.7, .3 * v, 2300, 0, .8); for (const f of [410, 433, 618]) tone(f, .7, .1 * v, 'sawtooth', 0, f * .45); },
    devrildi: () => { hiss(.12, .3, 900); tone(210, .2, .1, 'triangle', 0, 120); for (let i = 1; i < 6; i++) tone(500 - i * 40, .05, .06 / i, 'triangle', .1 + i * .09); },
    soluk: () => { for (let i = 0; i < 3; i++) { hiss(.5, .22, 520, i * 1.25, 1.6); hiss(.7, .16, 300, i * 1.25 + .55, 1.2); } }, tirnak: () => { for (let i = 0; i < 6; i++) hiss(.09, .12, 3200 - i * 220, i * .1, 6); },
    yumruk1: v => { tone(68, .24, .62 * v, 'sine', 0, 34); hiss(.1, .3 * v, 260); tone(290, .26, .05 * v, 'triangle', .01, 180); hiss(.06, .1 * v, 1900, .03, 3); },
    gicir: v => { const f = 300 + Math.random() * 90; tone(f, .32, .022 * v, 'sawtooth', 0, f * 1.35); tone(f * 1.5, .2, .012 * v, 'sawtooth', .12, f * 1.9); hiss(.05, .2 * v, 1200, 0, 2); }, kapan: v => { tone(105, .12, .22 * v, 'sine', 0, 62); hiss(.06, .24 * v, 700); hiss(.02, .2 * v, 2600, .05, 3); },
    havla: v => { for (const t of [0, .34, .62, 1.3, 1.6]) { tone(330, .13, .22 * v, 'sawtooth', t, 170); hiss(.1, .3 * v, 780, t, 1.6); tone(150, .1, .16 * v, 'triangle', t, 90); } }, hirla: v => { for (let i = 0; i < 26; i++) tone(74 + (i % 3) * 7, .05, .12 * v, 'sawtooth', i * .048, 58); hiss(1.2, .06 * v, 420); },
    gok: v => { hiss(2.6, .34 * v, 120, 0, .5); hiss(1.7, .2 * v, 210, .35, .6); tone(44, 2.4, .3 * v, 'sine', .1, 27); }, cit: v => { for (let i = 0; i < 4; i++) hiss(.02, .3 * v * Math.random(), 1800 + Math.random() * 2200, Math.random() * .9, 2); }, salinc: v => { tone(690, .22, .018 * v, 'triangle', 0, 540); tone(610, .3, .014 * v, 'triangle', .75, 720); }, surgu: v => { hiss(.12, .3, 1500, 0, 3); tone(240, .09, .2, 'triangle', .11, 120); hiss(.03, .4, 2400, .13, 2); },
    yumruk: () => { for (const t of [0, .5, .8, 1.5]) { tone(64, .22, .6, 'sine', t, 34); hiss(.12, .3, 240, t); tone(310, .3, .05, 'triangle', t, 180); } },
    kapiIn: () => { hiss(.28, .25, 420); tone(130, .28, .14, 'sawtooth', 0, 70); tone(52, .4, .7, 'sine', .26, 30); hiss(.2, .5, 380, .26); }, kapiAc: () => { tone(70, .5, .14, 'sawtooth', 0, 130); hiss(.5, .2, 500); },
    salter: () => { hiss(.03, .4, 1800, 0, 2); tone(118, .5, .05, 'sawtooth', .02); }, parazit: () => hiss(.28, .2, 4200), don: () => hiss(.16, .06, 420), sonuk: () => { tone(160, 1.6, .22, 'sawtooth', 0, 22); hiss(.1, .4, 900); },
    hoparlor: () => { for (let i = 0; i < 7; i++) tone([392, 440, 392, 330, 392, 330, 294][i], .16, .06, 'square', i * .19); },
    ciglik: () => { hiss(1, .55, 1700, 0, .6); hiss(.8, .4, 3400); for (const f of [311, 330, 466, 622]) tone(f, .95, .2, 'sawtooth', 0, f * 2.3); tone(46, 1.3, .8, 'sine', 0, 28); },
    geiger: v => { const n = v > 3 ? 46 : v < .1 ? 1 : 9; for (let i = 0; i < n; i++) hiss(.012, .5, 3400, Math.random() * 1.7, 3); },
  };
  const play = (k, a, yon) => { if (!ac || !on) return; if (yon && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = yon; p.connect(out); hedef = p; setTimeout(() => p.disconnect(), 6000); } try { fx[k](a); } finally { hedef = null; } };
  let titre = true; const buzz = ms => { try { navigator.vibrate && titre && navigator.vibrate(ms); } catch (e) {} };
  return { set titresim(v) { titre = v; }, init, gizle, play, voice, sus, mesgul, seviye, disari, get konusma() { return okuT; }, set konusma(v) { okuT = v; sus(); try { localStorage.setItem('s12-konusma', v); } catch (e) {} }, sesAl, agiz, veri, get cal() { return cal; }, parcala: (p, t) => { const e = paket(sesi(p)); return e.m ? parcala(e, temiz(t)).map(q => q[0]) : null; }, get ac() { return ac; }, buzz, get on() { return on; }, toggle() { on = !on; uygula(); if (!on) sus(); try { localStorage.setItem('s12-ses', on ? '1' : '0'); } catch (e) {} return on; } };
})();
