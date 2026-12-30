// Oyun kuralları. DOM'a dokunmaz; test/sim.js Node altında çalıştırır.
const Engine = (() => {
  const D = typeof DATA !== 'undefined' ? DATA : require('./data.js');
  let S = null;

  const rnd = () => { // mulberry32, durumu kayıtta saklanır
    let t = (S.r = (S.r + 0x6D2B79F5) | 0);
    t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const pick = a => a[Math.floor(rnd() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const COST = { durbun: 10, soru: 5, belge: 5, sicil: 10, uv: 10, geiger: 5, el: 10, agiz: 10, t101: 15, t102: 5 };
  const START = 10 * 60, CAP = 12;
  const REPORT = ['durbun', 'uv', 'geiger', 'el', 'agiz'];
  const PRICE = { su: 5, erzak: 6, uv: 12, kahve: 14 };
  // M: taklitçi, H: insan, R: rastgele, X: her oyunda değişen özel karakter, diğerleri senaryo
  const QUEUE = [null,
    ['H', 'M', 'elif', 'R'],
    ['M', 'anne1', 'X', 'kemal', 'H', 'R'],
    ['X', 'selim', 'anne2', 'M', 'X', 'R'],
    ['M', 'nermin', 'X', 'tahsin2', 'M', 'H'],
    ['M', 'X', 'sen', 'H', 'M']];
  const ORDINAL_YEAR = 1991;
  /* Dışarıdaki işler: servis avlusunda, yan kapıdan çıkılarak yapılır. x, z: hücre; a: baktığı yön. */
  const IS_YER = { sandik: [[1.7, 16.6, .3], [9.2, 20.5, .1], [18.4, 15.6, 1.4], [1.8, 8.7, -.4], [17.4, 5.2, .8], [6.9, 28.3, .5], [16.2, 26.6, -.4]], tel: [[.62, 11.5, Math.PI / 2], [6.5, 35.38, Math.PI], [12.2, 35.38, Math.PI], [.62, 29.5, Math.PI / 2], [19.38, 12.5, -Math.PI / 2]], sigorta: [[3.9, 4.31, 0]] };
  const IS_GUN = [null, ['sandik'], ['sandik', 'tel'], ['sigorta', 'sandik', 'tel'], ['sandik', 'tel', 'sandik'], ['sigorta', 'tel', 'sandik']], IS_DK = { sandik: 10, tel: 15, sigorta: 10 };
  let disari = false; // 3B dünya yoksa dışarı da yoktur

  const HAIR = ['#1e1814', '#3b2419', '#5b3a22', '#7a5a34', '#2c2622'];
  const COATS = ['#5f4a37', '#7b3b30', '#3f5b60', '#6d6a4c', '#4a4458', '#8a6a3c', '#394a3c', '#705060'];
  function makeArt(sex, age) {
    const old = age > 55 ? 1 : 0;
    return { sex, old, skin: ri(0, 3), w: ri(50, 61), jaw: ri(30, 46), hair: sex === 'e' ? ri(0, 3) : pick([2, 4, 5, 6]), hc: old ? pick(['#8d877c', '#b0aaa0']) : pick(HAIR),
      hat: rnd() < .45 ? ri(1, 2) : 0, coat: pick(COATS), beard: sex === 'e' ? ri(0, 3) : 0, brow: ri(0, 2), nose: ri(0, 2), mouth: ri(0, 2),
      glasses: rnd() < .25 ? 1 : 0, scarf: rnd() < .5 ? 1 : 0, eye: pick(['#4a3a28', '#5a6a5a', '#3a4a5a', '#2e221a']) };
  }

  /* yüz seçimi zar atmaz: kişinin numarasından hesaplanır; aynı yüz, havuz bitmeden ikinci kez gelmez */
  const TON = [[1, 1, 1], [.78, .86, 1], [1, .86, .74], [.82, .9, .74], [.7, .7, .72], [1, .93, .84]];
  function yuzSec(p, baska) {
    let h = 7; for (const c of p.no + p.name) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; const sag = /doktor|sağlık|hemşire|ebe\b/i.test(p.job), L = D.KADRO[p.job === 'Asker' && p.sex === 'e' ? 'as' : p.sex + (sag ? 's' : p.age > 55 ? 'y' : '')], U = S.yuz = S.yuz || [];
    let A = L.filter(m => m !== baska && !U.includes(m)); if (!A.length) { S.yuz = U.filter(m => !L.includes(m)); A = L.filter(m => m !== baska); } if (!A.length) A = D.KADRO[p.sex].filter(m => m !== baska); const m = A[h % A.length]; if (!baska) S.yuz.push(m); return { m, ton: TON[(h >>> 8) % TON.length] };
  }

  function docsFor(p) {
    const reg = { no: p.no, ad: p.name, dogum: p.dogum, sektor: p.sector, meslek: p.job, kan: pick(D.BLOOD), iz: pick(D.MARKS), aile: p.fam, durum: 'Sağ', art: p.art };
    const id = { no: p.no, ad: p.name, dogum: p.dogum, sektor: p.sector, meslek: p.job, art: p.art, gecerli: ri(1, 12) + '/' + ri(1992, 1995) };
    const permit = S.day >= 2 ? { ad: p.name, muhur: 'ok', kapi: 'S-12' } : null;
    return { reg, id, permit };
  }

  function applyBelge(p, k) {
    if (k === 'photo') { let a; do a = makeArt(p.sex, p.age); while (a.hair === p.art.hair && Math.abs(a.w - p.art.w) < 5); a.hc = p.art.hc === '#7a5a34' ? '#1e1814' : '#7a5a34'; Object.assign(a, yuzSec(p, p.art.m)); p.id.art = a; }
    if (k === 'dogum') p.id.dogum = p.dogum + pick([-11, -7, 6, 12]);
    if (k === 'meslek') { let j; do j = pick(Object.keys(D.JOBS)); while (j === p.job); p.id.meslek = j; }
    if (k === 'ad') { const l = p.name; let y; do y = p.name.split(' ')[0] + ' ' + pick(D.LAST); while (y === l); p.reg.ad = y; }
    if (k === 'muhur' && p.permit) p.permit.muhur = 'ters';
    if (k === 'kayitsiz') p.reg = null;
    if (k === 'expired') p.id.gecerli = '3/1991';
    if (k === 'nopermit') p.permit = null;
    if (k === 'kayip') p.reg.durum = 'Kayıp';
    if (k === 'olu') p.reg.durum = 'Ölü';
  }

  function normal(mimic) {
    const sex = pick(['e', 'k']), age = ri(20, 70), first = pick(D.NAMES[sex]), last = pick(D.LAST);
    let job = pick(Object.keys(D.JOBS));
    const sector = pick([3, 4, 5, 6, 7, 8, 9, 10, 11, 14, 16, 18, 21]);
    const p = { first, name: first + ' ' + last, sex, age, job, sector, mimic, no: sector + '-' + ri(1000, 9999), dogum: ORDINAL_YEAR - age, art: makeArt(sex, age), tells: {}, soft: {}, voice: ri(0, 100) };
    Object.assign(p.art, yuzSec(p)); p.fam = [pick(D.FAMILY)]; const fs = /annem|kızım/.test(p.fam[0]) ? 'k' : /oğlum/.test(p.fam[0]) ? 'e' : sex === 'e' ? 'k' : 'e';
    let fn; do fn = pick(D.NAMES[fs]); while (fn === first);
    p.fam[1] = fn + ' ' + last;
    Object.assign(p, docsFor(p));
    p.greet = pick(mimic && rnd() < .5 ? D.GREETM : D.GREET);
    p.q = { kim: `${p.name}. S-${sector} tarafından geldim.`, is: `${job}. İşimi iyi yapardım.`, aile: `${p.fam[0][0].toLocaleUpperCase('tr') + p.fam[0].slice(1)} var, adı ${fn}. Başka kimsem yok.`, neden: D.JOBS[job].why };
    const setSoft = c => {
      if (c === 'geiger') p.soft.geiger = 'high';
      else if (c === 'belge') { p.soft.belge = pick(S.day >= 2 ? ['expired', 'nopermit', 'kayip'] : ['expired', 'kayip']); if (p.reg || p.soft.belge !== 'kayip') applyBelge(p, p.soft.belge); }
      else if (c === 'ses') { p.soft.ses = 1; p.q.neden += pick(D.VOICES); }
      else p.soft[c] = pick(Object.keys(D.SOFT[c]));
    };
    if (mimic) {
      const n = [0, 5, 4, 4, 3, 3][S.day];
      const pool = shuffle(['durbun', 'ses', 'ani', 'belge', 'uv', 'geiger', 'el', 'agiz'].filter(c => !S.blind.includes(c)));
      for (const c of pool.slice(0, Math.max(2, n))) {
        if (c === 'ses') { p.tells.ses = 1; p.q.neden += pick(D.VOICE); }
        else if (c === 'geiger') p.tells.geiger = 1;
        else if (c === 'ani') {
          p.tells.ani = pick(['kim', 'is', 'aile']);
          if (p.tells.ani === 'kim') { let s; do s = ri(3, 21); while (s === sector || s === 12); p.q.kim = `${p.name}. S-${s} tarafından geldim.`; }
          if (p.tells.ani === 'is') { let j; do j = pick(Object.keys(D.JOBS)); while (j === job); p.q.is = `${j}. İşimi iyi yapardım.`; }
          if (p.tells.ani === 'aile') { let o; do o = pick(D.NAMES[fs]); while (o === fn || o === first); p.q.aile = p.q.aile.replace(`adı ${fn}`, `adı ${o}`); }
        } else if (c === 'belge') {
          let opts = ['photo', 'dogum', 'ad']; if (p.tells.ani !== 'is') opts.push('meslek'); if (S.day >= 2) opts.push('muhur'); if (!p.tells.ani) opts.push('kayitsiz');
          p.tells.belge = pick(opts); applyBelge(p, p.tells.belge);
        } else p.tells[c] = pick(Object.keys(D.TELL[c]));
      }
      // Sicil yoksa sözlü çelişki görülemez
      if (!p.reg && p.tells.ani) delete p.tells.ani;
    } else {
      const k = rnd() < (S.day >= 3 ? .8 : .55) ? 1 : 0;
      for (const c of shuffle(['durbun', 'belge', 'uv', 'geiger', 'el', 'agiz', 'ses']).slice(0, k)) setSoft(c);
    }
    return p;
  }

  function story(key) {
    const t = D.STORY[key], p = { key, first: t.first, name: (t.first || S.name) + (t.last ? ' ' + t.last : ''), sex: t.sex, age: t.age, job: t.job, sector: t.sector, mimic: t.mimic, voice: ri(0, 100), tells: { ...(t.tells || {}) }, soft: { ...(t.soft || {}) }, fam: t.fam.slice(), greet: t.greet, q: { ...t.q } };
    if (key === 'sen') { p.first = S.name; p.q.kim = p.q.kim.replace('@', S.name); }
    p.no = p.sector + '-' + ri(1000, 9999); p.dogum = ORDINAL_YEAR - p.age;
    if (t.twin) { // ikizlerden hangisinin taklitçi olduğu her oyunda değişir
      p.mimic = S.twin === key;
      if (p.mimic) { for (const c of shuffle(['durbun', 'uv', 'geiger', 'el', 'agiz'].filter(c => !S.blind.includes(c))).slice(0, 2)) p.tells[c] = c === 'geiger' ? 1 : pick(Object.keys(D.TELL[c])); p.tells.belge = 'muhur'; }
      else p.soft.agiz = 'blood';
    }
    p.art = t.art === 'ikiz' ? D.IKIZ : t.art === 'tahsin' ? D.TAHSIN : t.art === 'sen' ? D.SEN : { ...makeArt(t.sex, t.age), beard: 0, glasses: 0, m: D.YUZ[key], ...t.art };
    Object.assign(p, docsFor(p));
    if (t.noDocs) { p.id = null; p.permit = null; }
    if (p.tells.belge) applyBelge(p, p.tells.belge);
    if (p.soft.belge) applyBelge(p, p.soft.belge);
    if (key === 'sen') { p.no = p.reg.no = p.id.no = '12-0001'; p.reg.durum = 'Yolda kayıp'; p.reg.iz = 'Yok'; }
    if (key === 'nermin' && S.name) p.q.neden = p.q.neden.replace('senin dosyana baktım.', 'senin dosyana baktım, ' + S.name + '.');
    return p;
  }

  function deck() { // bu oyunda hangi özel karakter hangi gün gelecek
    const early = shuffle(['postaci', 'derya', 'can']), rest = ['postaci', 'derya'].filter(k => k !== early[0]);
    const d3 = [early[0] === 'can' ? 'cem' : 'tolga', pick(['derya', 'rifat', 'mubeccel'].filter(k => k !== early[0]))];
    const d4 = rnd() < .65 ? 'adsiz' : pick(['rifat', 'tolga', ...rest].filter(k => !d3.includes(k)));
    const d5 = pick(['mubeccel', 'rifat', 'tolga'].filter(k => ![...d3, d4].includes(k)));
    return { 2: [early[0]], 3: d3, 4: [d4], 5: d5 ? [d5] : [] };
  }

  function newGame(name, seed, perk) {
    S = { v: 1, r: seed | 0, name, nid: 0, day: 0, phase: 'intro', min: START, su: 8, erzak: 8, akil: 85, para: 25, uvBonus: 0, uv: 3, calls: 2, call102: 1,
      blind: [], residents: [], cell: null, queue: [], idx: 0, seen: {}, results: [], morning: [], flags: {}, stats: { saved: 0, lost: 0, caught: 0, let: 0 }, ending: null };
    S.perk = perk || null;
    if (perk === 'termos') S.akil = 100; if (perk === 'kumanya') { S.su += 5; S.erzak += 5; } if (perk === 'kasa') S.para += 35;
    S.deck = deck(); S.twin = pick(['can', 'cem']); S.evSeen = [];
    S.residents.push({ id: 0, key: 'tahsin', first: 'Tahsin', name: 'Tahsin Karaca', job: 'Asker', mimic: false, art: D.TAHSIN, sex: 'e', since: 0 });
    startDay();
    return S;
  }
  const human = () => S.residents.filter(r => !r.mimic);
  const has = key => S.residents.find(r => r.key === key);
  const bonus = b => human().filter(r => D.JOBS[r.job] && D.JOBS[r.job].b === b).reduce((n, r) => n + D.JOBS[r.job].n, 0);

  function startDay() {
    S.day++; S.phase = 'intro'; S.min = START; S.idx = 0; S.results = [];
    S.uv = clamp(3 + (S.perk === 'pil' ? 1 : 0) + S.uvBonus + bonus('uv') - (S.uvDebt || 0), 0, 9); S.uvBonus = 0; S.uvDebt = 0; S.calls = S.perk === 'hat' ? 3 : 2; S.call102 = 1;
    const xs = (S.deck[S.day] || []).slice(); S.gunOlay = 0;
    S.queue = QUEUE[S.day].map(k => k === 'X' ? (xs.length ? story(xs.shift()) : normal(rnd() < .5)) : k === 'H' ? normal(false) : k === 'M' ? normal(true) : k === 'R' ? normal(rnd() < .5) : story(k));
    if (S.day === 1) while (Object.keys(S.queue[0].soft).length) S.queue[0] = normal(false); // ilk kişi tertemiz
    S.seen = {}; S.guc = 100; S.kapi = disari; S.kapiCan = Math.max(70, S.kapiCan ?? 100); S.kopek = 0; S.gez = null; S.is = []; S.ara = [];
    if (disari) { const say = {}; for (const t of IS_GUN[S.day]) { const L = IS_YER[t], k = say[t] === undefined ? (say[t] = S.day === 1 ? 0 : Math.floor(Math.random() * L.length)) : (say[t] = (say[t] + 1) % L.length); S.is.push({ t, x: L[k][0], z: L[k][1], a: L[k][2], ok: 0 }); } }
    if (disari) araKur();
  }
  /* arka avluda aranacak yerler ve nöbetçi notları: her gün başka yerler */
  const ARA_YER = [['kamyon', 3.8, .95, 24.95, 'kamyon kasası'], ['bagaj', 14.15, .8, 22.65, 'aracın bagajı'], ['konteyner', 14.6, .7, 32.7, 'konteynerin dibi'], ['cadir', 9.1, .65, 33.35, 'çadırdaki sandık'], ['kulube', 1.75, .75, 22.45, 'üst üste kasalar'], ['pano', 17.4, 1, 21.75, 'anten dolabı'], ['ates', 9.45, .45, 25.6, 'ateşin yanındaki kasa'], ['lastik', 18.0, .5, 24.75, 'lastik yığını']];
  const NOT_YER = [[9.95, .81, 9.25], [4.4, .97, 16.75], [16.6, .93, 13.4], [11.75, .47, 14.75], [8.1, .02, 26.2], [14, .13, 30.4], [3.3, .02, 31.2], [10.3, .02, 31.9], [16.3, .02, 31.6], [6.3, .02, 24.1], [1.7, .02, 19.4], [18.4, .02, 17.6], [12.8, .02, 26.9]];
  function araKur() { const kar = L => L.map(q => [Math.random(), q]).sort((a, b) => a[0] - b[0]).map(q => q[1]); S.not = S.not || []; for (const [k, x, y, z, ad] of kar(ARA_YER).slice(0, S.day === 1 ? 2 : 3)) S.ara.push({ t: k, x, y, z, ad, ok: 0 });
    const kal = D.NOTLAR.map((_, i) => i).filter(i => !S.not.includes(i)).slice(0, 2); kar(NOT_YER).slice(0, kal.length).forEach(([x, y, z], i) => S.ara.push({ t: 'not', x, y, z, n: kal[i], ok: 0 })); }
  function araYap(i) { // döner: { t: metin, not: sıra ya da yok, kotu }
    const q = S.ara && S.ara[i]; if (!q || q.ok) return null; q.ok = 1; if (q.t === 'not') { S.not.push(q.n); return { not: q.n }; }
    S.min += 5; const L = [[3, () => { S.su++; return 'Dolu bir matara buldun. 1 su.'; }], [3, () => { S.erzak++; return 'İki konserve, ikisi de sağlam. 1 erzak.'; }], [2, () => { S.para += 4; return 'Bir cüzdan. İçinde 4 kupon ve bir çocuk fotoğrafı.'; }], [2, () => { S.uv++; return 'Mor ışığa uyan bir pil buldun.'; }], [2, () => { S.guc = 100; return 'Dolu bir akü. Gişenin aküsünü tamamladın.'; }], [1, () => { S.akil = clamp(S.akil + 4, 0, 100); return 'Eski bir radyo. Bir an müzik çaldı, sonra pil bitti. Akıl 4 arttı.'; }], [1.4, () => { S.akil = clamp(S.akil - 4, 0, 100); return { t: 'Bir çanta dolusu kimlik. Hepsinde aynı yüz var. Akıl 4 azaldı.', kotu: 1 }; }], [1.6, () => 'Boş. Senden önce biri aramış.']]; let r = Math.random() * L.reduce((n, q) => n + q[0], 0); const f = L.find(q => (r -= q[0]) < 0) || L[0], t = f[1](); return typeof t === 'string' ? { t } : t; }
  function besle() { if (S.kopek) return 'Paşa elini yaladı. Kulağı hep arka tarafta.'; if (S.erzak < 1) return null; S.erzak--; S.kopek = 1; S.akil = clamp(S.akil + 3, 0, 100); return 'Paşa konserveyi bir solukta bitirdi. Bugün gözü açık: bir şey yaklaşırsa havlar, kapıdakine hırlarsa dikkat et.'; }
  const hirla = p => !!S.kopek && Math.random() < (p.mimic ? .72 : .12); // köpek de yanılır
  function isYap(i) { // bir dış işi bitirir, ne kazandırdığını döndürür
    const q = S.is && S.is[i]; if (!q || q.ok) return null; q.ok = 1; S.min += IS_DK[q.t];
    if (q.t === 'sandik') { const su = 1 + Math.floor(Math.random() * 2), erzak = 3 - su; S.su += su; S.erzak += erzak; let ek = ''; if (S.day > 1 && Math.random() < .35) { S.uv++; ek = ' İçinde bir de mor ışık pili vardı.'; } return `Sandıktan ${su} su, ${erzak} erzak çıktı.${ek}`; }
    if (q.t === 'tel') { S.para += 4; return 'Yama tuttu. Tel örgü kapandı, 4 kupon onarım payı yazıldı.'; }
    S.akil = clamp(S.akil + 2, 0, 100); return 'Sigorta oturdu. Projektör yandı, avlu yeniden görünüyor.';
  }
  const isVar = t => (S.is || []).some(q => q.t === t && !q.ok);
  const cur = () => S.queue[S.idx] || null;
  // Zorluk: 0 ilk gün, 1 beşinci gün. Hızlı nöbette ziyaretçi sayısıyla artar.
  const hard = () => S.mode ? Math.min(1, (S.n - 1) / 16) : clamp((S.day - 1) / 4, 0, 1);
  const lerp = (a, b) => a + (b - a) * hard();
  const end = () => 17 * 60 - Math.round(120 * hard()); // kepenk saati: 17:00'den 15:00'e
  const tune = () => ({
    zone: lerp(1.35, .8),      // dokunma alanının çarpanı
    beam: lerp(76, 46),        // fener yarıçapı, piksel
    hold: lerp(.45, 1),        // feneri tutma süresi, saniye
    probe: lerp(.36, .2),      // Geiger sondasının yakalama alanı
    probeHold: lerp(.8, 1.6),  // sondayı sabit tutma süresi, saniye
    miss: Math.round(S.mode ? lerp(1, 3) : lerp(1, 5)), // boşa dokunmanın bedeli: dakika, hızlı nöbette saniye
    attack: lerp(3.8, 2.1),    // kepengi çekmek için süre, saniye
  });
  const late = () => S.min >= end();

  function spend(tool) { S.min += COST[tool]; }

  // Bir aleti kullanır. Aynı kişide ikinci bakış bedavadır.
  function inspect(tool, arg) {
    const p = cur(), key = tool + (arg ? ':' + arg : '');
    if (S.seen[key]) return { ...S.seen[key], again: true };
    if (tool === 'uv' && S.uv <= 0) return { error: 'Mor ışığın şarjı bitti. Yarın dolacak.' };
    if (tool === 't101' && S.calls <= 0) return { error: '101 bugün başka arama kabul etmiyor.' };
    if (tool === 't102' && S.call102 <= 0) return { error: 'Hat meşgul. Birinin soluğu duyuluyor.' };
    let r = {};
    if (tool === 'soru') r = { text: p.q[arg], q: arg };
    else if (tool === 'geiger') {
      const v = p.tells.geiger ? ri(0, 4) / 100 : p.soft.geiger ? ri(420, 780) / 100 : ri(24, 95) / 100;
      r = { v, text: v < .1 ? `${v.toFixed(2)} µSv. Havanın kendisi 0,20 okuyor. Cihaz neredeyse sustu.`.replace('.', ',') : v > 3 ? `${v.toFixed(2)} µSv. Çok yüksek: üstü başı kirli. Alırsan yıkanması 1 su ister.`.replace('.', ',') : `${v.toFixed(2)} µSv. Dışarıda yürümüş biri için olağan.`.replace('.', ',') };
    }
    else if (tool === 'belge') r = { text: p.id ? 'Belgeler masada.' : 'Verecek belgesi yok.' };
    else if (tool === 'sicil') r = { text: p.reg ? 'Kayıt bulundu.' : 'Bu numarada kayıt yok.' };
    else if (tool === 't101') {
      S.calls--;
      const dead = S.day >= 4 && !S.mode;
      r = { text: dead ? '"101. Ses eşleşiyor. Eşleşiyor. İçeri al."' : p.key === 'elif' ? '"101, Nermin. Çocuk sesi... Kayıttakiyle aynı. İçeri al onu, donmasın."' : p.mimic ? '"101, Nermin. Dinledim... Kayıttaki sese benziyor ama aynı değil. Dikkatli ol."' : '"101, Nermin. Ses, kayıttaki sesle aynı. Selam söyle."' };
    }
    else if (tool === 't102') {
      S.call102--;
      const truth = S.day <= 2 ? true : rnd() < .2;
      const alSay = truth ? !p.mimic : p.mimic;
      r = { text: alSay ? '"Yüz iki. Temiz o. İçeri al."' : '"Yüz iki. Onu içeri alma, gönder gitsin."' };
    }
    else r = { text: p.tells[tool] ? D.TELL[tool][p.tells[tool]] : p.soft[tool] ? D.SOFT[tool][p.soft[tool]] : D.CLEAN[tool], kind: p.tells[tool] || p.soft[tool] || null };
    if (tool === 'uv') S.uv--;
    spend(tool);
    S.seen[key] = r;
    return r;
  }

  const missingDocs = p => !p.id || (S.day >= 2 && !p.permit) || p.id.gecerli === '3/1991';

  function admit(p, from) {
    S.residents.push({ id: ++S.nid, key: p.key, first: p.first, name: p.name, job: p.job, mimic: p.mimic, art: p.art, sex: p.sex, age: p.age, voice: p.voice, since: S.day });
    if (p.soft.geiger) S.su = Math.max(0, S.su - 1);
    if (p.key === 'adsiz') S.akil = clamp(S.akil + 2, 0, 100); else if (p.mimic) S.stats.let++; else S.stats.saved++;
    if (p.key === 'rifat') S.para += 30;
    if (p.key) S.flags['in_' + p.key] = S.day;
  }

  function decide(what) {
    const p = cur();
    if (what === 'al' && S.residents.length >= CAP && p.key !== 'sen') return { error: 'Sığınakta boş ranza yok.' };
    if (what === 'hucre' && S.cell) return { error: 'Hücre dolu. Sonuç sabah belli olacak.' };
    let line;
    if (what === 'al') {
      admit(p);
      const fine = !p.mimic && missingDocs(p) && !p.key;
      if (p.key === 'sen') S.flags.twin = 1;
      if (!p.mimic) S.akil = clamp(S.akil + 2, 0, 100);
      S.results.push({ name: p.name, what, mimic: p.mimic, key: p.key, fine });
      line = p.key === 'sen' ? 'İçeri girdi, karşına oturdu. İkiniz de konuşmadınız.' : 'Kapı açıldı. İçeri girdi.';
    } else if (what === 'hucre') {
      S.cell = p; S.results.push({ name: p.name, what, mimic: null, key: p.key });
      line = 'Hücrenin kapısı kapandı. Sabaha belli olur.';
    } else {
      S.results.push({ name: p.name, what: 'ret', mimic: p.mimic, key: p.key, full: S.residents.length >= CAP });
      if (p.mimic) { S.stats.caught++; if (p.key !== 'adsiz') { S.gezArt = p.art; if (S.gez && S.gez.yer < 2) S.gez.art = p.art; } } else S.stats.lost++;
      if (p.key === 'sen') S.flags.twinOut = 1;
      line = p.mimic ? pick(['Gülümsedi. Dudakları gözlerinden sonra kıpırdadı.', 'Uzun süre cama baktı. Sonra karanlığa geri geri yürüdü.', '"Yarın yine gelirim," dedi. Kendi sesiyle değil.']) : pick(['Bir şey demedi. Başını eğip karanlığa döndü.', 'Eli bir süre camda kaldı. Sonra gitti.', '"Anlıyorum," dedi. Anlamamıştı.']);
      if (p.key === 'elif') line = '"Peki," dedi. "Ben burada, kenarda beklerim." Bekledi. Sonra beklemedi.';
    }
    return { line, p };
  }

  /* ---------- gezgin: geri çevrilen taklitçi binanın çevresinde dolaşır ----------
     Yol: 0 tel örgü, 1 avlu, 2 depo, 3 koridor, 4 yan kapı. Gerçek zamanlı işler, saati harcamaz. */
  const GEZ = { kapi: 2.6, isik: 3, kam: .9, ses: 6, sesBekle: 9 }; // saniyede akü yüzdesi; ses: hoparlörün bedeli
  const gezVar = () => !S.mode && S.stats.caught > 0;
  const gezTune = () => { const h = hard(); return { adim: 15 - 6.5 * h, sabir: 14 - 7 * h }; };
  const bekle = () => gezTune().adim * (.7 + Math.random() * .6);
  function tik(dt, bak = {}) { // bak: { isik, kam: izlenen kamera ya da null }. Olan biteni liste olarak döndürür.
    const out = []; if (S.mode || S.phase !== 'gise') return out; if (S.guc === undefined) S.guc = 100;
    if (!gezVar()) return out;
    if (!S.gez) { S.gez = { yer: 0, t: bekle() + 8, art: S.gezArt || null }; out.push('basladi'); }
    const g = S.gez, once = S.guc; if (g.ses > 0) g.ses -= dt;
    if (S.guc > 0) { S.guc = Math.max(0, S.guc - dt * ((S.kapi ? GEZ.kapi : 0) + (bak.isik ? GEZ.isik : 0) + (bak.kam != null ? GEZ.kam : 0))); if (S.guc <= 0) { S.kapi = false; out.push('bitti'); } else if (once >= 25 && S.guc < 25) out.push('az'); }
    g.t -= dt * (bak.kam != null && bak.kam === g.yer ? .4 : 1); // izlenince yavaşlar
    if (g.yer === 4 && S.kapi && !g.vurdu) { g.vurdu = 1; g.t = 3.2 + Math.random() * 1.6; out.push('vurdu'); }
    if (g.t > 0) return out;
    if (g.yer === 4) {
      if (g.vurdu) { g.yer = Math.random() < .5 ? 1 : 0; g.t = bekle() + 5; g.vurdu = 0; out.push('gitti'); }
      else { // içeri girdi
        g.yer = 0; g.t = bekle() + 22; S.akil = clamp(S.akil - 12, 0, 100); const k = S.erzak >= S.su ? 'erzak' : 'su'; S[k] = Math.max(0, S[k] - 2); g.girdi = (g.girdi || 0) + 1; out.push('girdi:' + k); if (S.akil <= 0) finish('akil');
      }
    } else { g.yer += g.yer > 0 && Math.random() < .14 ? -1 : 1; g.t = bekle(); if (g.yer === 4) { g.t = gezTune().sabir; g.vurdu = 0; out.push('kapida'); } else out.push('adim'); }
    return out;
  }
  /* 3B vardiya: akü ve yakalanma. Yaratığın yeri dunya.js içinde. */
  const harca = n => { if (S.guc === undefined) S.guc = 100; const o = S.guc; S.guc = clamp(S.guc - n, 0, 100); return o > 0 && S.guc <= 0; };
  function yakala() { S.akil = clamp(S.akil - 12, 0, 100); const k = S.erzak >= S.su ? 'erzak' : 'su'; S[k] = Math.max(0, S[k] - 2); if (S.akil <= 0) finish('akil'); return k; }
  function kapi() { if (S.guc <= 0) return false; S.kapi = !S.kapi; if (!S.kapi && S.gez) S.gez.vurdu = 0; if (!S.kapi && S.gez && S.gez.yer === 4) S.gez.t = Math.max(S.gez.t, 1.5); return true; }
  function sesle(k) { // hoparlör: iki adım yakınındaysa o kameraya çeker
    const g = S.gez; if (S.guc < GEZ.ses || (g && g.ses > 0)) return null; S.guc -= GEZ.ses; if (!g) return false; g.ses = GEZ.sesBekle;
    if (g.yer !== 4 && g.yer !== k && Math.abs(g.yer - k) <= 2) { g.yer = k; g.t = bekle() + 2; return true; } if (g.yer === k) g.t += 4; return false;
  }

  function next() { // sıradaki; mesai bittiyse yalnızca senaryolu kişiler cama ulaşır
    S.idx++; S.seen = {}; S.min += 5;
    skipLate();
    if (!cur()) endShift();
    else if (S.day >= 2 && S.idx >= 2 && !S.gunOlay && !late()) { S.gunOlay = 1; startEvent('gun'); }
    return cur();
  }
  function skipLate() { while (cur() && late() && !cur().key) { const p = cur(); S.results.push({ name: p.name, what: 'kaldi', mimic: p.mimic }); S.idx++; } }

  function endShift() {
    S.phase = 'rapor';
    let pay = 10, akil = 0;
    for (const r of S.results) {
      if (r.what === 'ret') { if (r.mimic) pay += 8; else akil -= r.key === 'elif' ? 14 : r.full ? 3 : 8; }
      if (r.what === 'kaldi' && !r.mimic) { akil -= 3; S.stats.lost++; }
      if (r.what === 'al' && !r.mimic) pay += r.fine ? -6 : 6;
    }
    S.acikTel = 0; if (isVar('tel')) { S.acikTel = 1; const k = S.erzak >= S.su ? 'erzak' : 'su'; S.acikNe = k; S[k] = Math.max(0, S[k] - 2); }
    S.kusursuz = !S.results.some(r => (r.what === 'ret' && !r.mimic) || r.what === 'kaldi' || (r.what === 'al' && r.mimic && r.key !== 'adsiz'));
    if (S.kusursuz) { pay += 10; akil += 5; }
    S.para = Math.max(0, S.para + pay); S.akil = clamp(S.akil + akil, 0, 100);
    S.pay = pay; S.dAkil = akil;
    if (S.akil <= 0) finish('akil');
  }

  function report(tool) { // 102'ye akşam raporu
    if (tool) { if (!S.blind.includes(tool)) S.blind.push(tool); S.su += 3; S.erzak += 3; S.flags.lastReport = tool; }
    else S.akil = clamp(S.akil - 3, 0, 100);
    S.phase = 'siginak'; S.talked = {}; S.checked = {};
    if (S.day === 5) S.phase = 'final';
  }

  /* ---------- saldırı ---------- */
  // Bedenine bakılan ve iki işareti görülen taklitçi köşeye sıkışır, cama atılabilir.
  function attackRoll(tool) {
    const p = cur(); if (!p || !p.mimic || p.key || p.atk || S.day < 2 || !['uv', 'geiger', 'el', 'agiz'].includes(tool) || !p.tells[tool]) return false;
    const seen = Object.keys(p.tells).filter(c => p.ev && p.ev[c]).length;
    if (seen < 2 || Math.random() > .45) return false;
    p.atk = 1; return true;
  }
  function attackEnd(ok) { // kepenk zamanında inerse ödül, inmezse bedel
    const p = cur();
    if (S.mode) return quickDecide(ok ? 'ret' : null);
    S.results.push({ name: p.name, what: 'ret', mimic: true }); S.stats.caught++; S.gezArt = p.art;
    if (ok) S.para += 5; else S.akil = clamp(S.akil - 12, 0, 100);
    return { line: ok ? 'Kepenk tam zamanında indi. Metalde beş uzun çizik kaldı. 5 kupon ödül.' : 'Cam çatladı. Yüzü bir karış ötendeydi ve seni kokladı. Sonra vazgeçti. Akıl 12 azaldı.' };
  }

  /* ---------- hızlı nöbet: üç can, gerçek süre, puan ---------- */
  function quick(seed, daily) {
    S = { v: 1, mode: 'hizli', daily: !!daily, seed: seed | 0, r: seed | 0, name: '', nid: 0, n: 0, day: 1, phase: 'gise', min: START, su: 0, erzak: 0, akil: 100, para: 0, uv: 2, calls: 1, call102: 0,
      blind: [], residents: [], cell: null, queue: [], idx: 0, seen: {}, results: [], morning: [], flags: {}, stats: { saved: 0, lost: 0, caught: 0, let: 0 }, can: 3, skor: 0, seri: 0, enSeri: 0, dogru: 0, evSeen: [], deck: {} };
    return S;
  }
  function quickNext() {
    S.n++; S.r = (S.seed ^ Math.imul(S.n, 0x9E3779B1)) | 0; // günün nöbeti herkese aynı kişileri getirsin
    S.day = Math.min(5, 1 + Math.floor((S.n - 1) / 4)); S.min = START; S.seen = {}; S.idx = 0; S.guc = 100; S.kapi = disari; S.is = []; S.ara = [];
    let news = null;
    if (S.n > 1 && S.n % 5 === 1) { S.blind = shuffle(REPORT).slice(0, S.n > 15 ? 2 : 1); S.uv += 2; S.calls++; news = `Öğrendiler. Artık gizledikleri: ${S.blind.map(b => D.TOOLN[b]).join(', ')}. 2 mor ışık ve 1 arama kazandın.`; }
    S.queue = [normal(rnd() < .5)]; S.sure = Math.max(30, 70 - S.n * 1.5);
    return news;
  }
  function quickDecide(w, left = 0) { // w null: süre doldu ya da saldırı yakaladı
    const p = cur(), ok = w !== null && (w === 'ret') === p.mimic, why = Object.keys(p.tells).map(c => D.CH[c]).join(', ');
    let pts = 0;
    if (ok) { S.seri++; S.dogru++; S.enSeri = Math.max(S.enSeri, S.seri); pts = Math.round((100 + left * 2) * Math.min(5, 1 + Math.floor(S.seri / 3))); S.skor += pts; if (p.mimic) S.stats.caught++; else S.stats.saved++; }
    else { S.can--; S.seri = 0; }
    if (S.can <= 0) S.bitti = 1;
    return { ok, pts, line: `${ok ? 'Doğru' : w === null ? 'Geç kaldın' : 'Yanlış'}. ${p.mimic ? 'Taklitçiydi: ' + why + '.' : 'İnsandı.'}` };
  }

  /* ---------- olaylar ---------- */
  const worker = o => o.need && human().find(r => o.need.includes(r.job) && r.key !== 'tahsin');
  const okIf = c => !c || ((!c.has || has(c.has)) && (!c.res || S.residents.length >= c.res) && (!c.kavga || S.residents.filter(r => r.key !== 'tahsin' && r.key !== 'elif').length >= 2));
  function canPick(o) {
    if (o.need && !worker(o)) return false;
    if (o.cost && S.para < o.cost) return false;
    if (o.cost3 && S[o.cost3] < 3) return false;
    if (o.uv && S.uv < 1) return false;
    if (o.fn === 'kavga' && (S.uvDebt || 0) >= 3) return false;
    return okIf(o.if);
  }
  function startEvent(ne) { // uygun ve daha önce görülmemiş bir olay seçer
    const L = Object.keys(D.EVENTS).filter(k => { const e = D.EVENTS[k]; return e.ne === ne && !S.evSeen.includes(k) && S.day >= e.gun[0] && S.day <= e.gun[1] && okIf(e.if); });
    if (!L.length) return null;
    const k = ne === 'gece' && L.includes('dogum') && (S.day === 4 || rnd() < .6) ? 'dogum' : pick(L), e = D.EVENTS[k];
    S.evSeen.push(k); S.ev = { k, back: S.phase, res: null }; S.phase = 'olay';
    if (e.if && e.if.kavga) {
      const c = shuffle(S.residents.filter(r => r.key !== 'tahsin' && r.key !== 'elif')), m = c.find(r => r.mimic) || c[0];
      S.ev.cast = shuffle([m, c.find(r => r !== m)]).map(r => r.id);
    }
    return S.ev;
  }
  const fill = (t, o) => { const c = (S.ev.cast || []).map(id => S.residents.find(r => r.id === id)), w = o && worker(o);
    return t.replace('{ad}', S.name).replace('{job}', w ? w.name : '').replace('{a}', c[0] ? c[0].name : '').replace('{b}', c[1] ? c[1].name : ''); };
  function chooseEvent(i) {
    const o = D.EVENTS[S.ev.k].o[i]; if (S.ev.res || !canPick(o)) return null;
    let t, fx = {};
    if (o.fn === 'kavga') {
      S.uvDebt = (S.uvDebt || 0) + 1; const c = S.ev.cast.map(id => S.residents.find(r => r.id === id)), m = c.filter(r => r.mimic);
      for (const r of c) S.checked[r.id] = r.mimic;
      t = m.length ? `${m.map(r => r.name).join(' ve ')}: damarları parladı. Oda bir anda boşaldı. Ne yapacağına sen karar vereceksin.` : 'İkisi de temiz. Birbirlerine baktılar, sonra utandılar. Sonra ikisi birden sana baktı.';
      fx = { akil: m.length ? -2 : 3 };
    } else {
      let x = rnd() * o.r.reduce((n, r) => n + (r.w || 1), 0); const r = o.r.find(r => (x -= r.w || 1) < 0) || o.r[0];
      t = fill(r.t, o); fx = r.fx || {};
    }
    for (const k of ['su', 'erzak', 'para']) if (fx[k]) S[k] = Math.max(0, S[k] + fx[k]);
    if (fx.akil) S.akil = clamp(S.akil + fx.akil, 0, 100);
    if (fx.uv) S.uvBonus += fx.uv; if (fx.uvNow) S.uv = Math.max(0, S.uv + fx.uvNow); if (fx.min) S.min += fx.min;
    if (fx.flag) S.flags[fx.flag] = 1;
    if (fx.kaybet) { S.residents = S.residents.filter(r => r.key !== fx.kaybet); S.stats.lost++; S.stats.saved--; }
    S.ev.res = { t, fx }; return S.ev.res;
  }
  function endEvent() { // gece olayı sığınağa, gündüz olayı gişeye döner
    const b = S.ev.back; S.ev = null; S.phase = b;
    if (S.akil <= 0) { finish('akil'); return; }
    if (b === 'gise') { skipLate(); if (!cur()) endShift(); }
  }

  function buy(k) {
    if (S.para < PRICE[k]) return false;
    S.para -= PRICE[k];
    if (k === 'su') S.su++; if (k === 'erzak') S.erzak++; if (k === 'uv') S.uvBonus++; if (k === 'kahve') S.akil = clamp(S.akil + 8, 0, 100);
    return true;
  }

  function talk(id) {
    const r = S.residents.find(x => x.id === id);
    if (S.talked[id]) return S.talked[id];
    let t = r.key && D.TALK[r.key] && D.TALK[r.key][S.day];
    const m = S.residents.filter(x => x.mimic && x.id !== id);
    if (r.key === 'elif' && has('anne1') && S.day === 2) t = '"O annem değil. Bana Elif\'im dedi. Annem bana Serçe der. Lütfen ona söyleme."';
    else if (r.key === 'elif' && has('anne2')) t = '"Annem geldi! Sana demiştim, ışığa gelir diye."';
    else if (r.key === 'elif' && !t) t = '"Annem bana Serçe der."';
    if (!t) {
      if (r.mimic) t = pick(['"Burası sıcak. Hepsi çok sıcak."', '"Uyuyorlar. Ben de uyuyorum. Gece uyunur."', `"${human().length ? pick(human()).first : 'O'} bana garip bakıyor. Onu göndersene."`, '"Yemek güzeldi." Tabağı dolu.']);
      else if (m.length && rnd() < .7) t = `"${pick(m).first} dün gece hiç kıpırdamadı. Gözleri açıktı."`;
      else t = pick(['"Kapı her açıldığında soluğumu tutuyorum."', '"Sağ ol. Bunu kimse yapmazdı."', '"Dışarıda ışığı görünce ağladım. İçeride de ağladım, kimse duymadı."', '"Helikopter gerçekten gelecek mi?"', '"Bazen sana bakıyorum da, hiç uyumuyorsun."', '"Tavandaki ses borulardan, değil mi?"']);
    }
    return (S.talked[id] = t);
  }

  function checkUV(id) { // yarının şarjından yer
    if (S.checked[id] !== undefined) return S.checked[id];
    if ((S.uvDebt || 0) >= 3) return null;
    S.uvDebt = (S.uvDebt || 0) + 1;
    return (S.checked[id] = S.residents.find(r => r.id === id).mimic);
  }

  function expel(id) {
    const r = S.residents.find(x => x.id === id);
    S.residents = S.residents.filter(x => x !== r);
    if (r.mimic) S.stats.caught++; else { S.stats.lost++; S.stats.saved -= r.id ? 1 : 0; S.akil = clamp(S.akil - 12, 0, 100); }
    if (S.akil <= 0) finish('akil');
    return r;
  }

  function need() { return { su: Math.max(1, 1 + S.residents.length - bonus('su')), erzak: Math.max(1, 1 + S.residents.length - bonus('erzak')) + (S.flags.dog ? 1 : 0) }; }

  function sleep() { // gece: tüketim, saldırılar, hücre, yeni gün
    const m = [], n = need();
    for (const [k, ad] of [['su', 'Su'], ['erzak', 'Erzak']]) {
      S[k] -= n[k];
      if (S[k] < 0) {
        S[k] = 0; S.akil = clamp(S.akil - 12, 0, 100);
        const weak = human().filter(r => !r.key);
        if (weak.length) { const r = pick(weak); S.residents = S.residents.filter(x => x !== r); S.stats.lost++; S.stats.saved--; m.push({ bad: 1, t: `${ad} yetmedi. ${r.name} gece kapıyı kendi açıp gitti. "Birine daha yeter," yazmış.` }); }
        else m.push({ bad: 1, t: `${ad} yetmedi. Kimse uyuyamadı.` });
      }
    }
    if (has('rifat') && S.erzak >= 2) { S.erzak -= 2; S.para += 5; m.push({ t: 'Dolaptan 2 erzak eksilmiş. Yastığının altında 5 kupon var. Rıfat sana göz kırptı.' }); }
    for (const k of S.residents.filter(r => r.mimic && r.key !== 'adsiz')) {
      if (has('adsiz') && rnd() < .5) { m.push({ t: `Adsız bütün gece ${k.first} adlı kişinin ranzası başında oturdu. İkisi de kıpırdamadı. Bu gece kimse eksilmedi.` }); continue; }
      const guard = human().some(r => r.job === 'Asker');
      if (guard && rnd() < .25) { S.residents = S.residents.filter(x => x !== k); S.stats.caught++; m.push({ t: `Nöbetteki asker ${k.first} adlı kişiyi tavanda buldu. Artık sığınakta değil.` }); continue; }
      const v = human().filter(r => r.key !== 'tahsin' || human().length === 1);
      if (v.length) {
        const elif = k.key === 'anne1' && has('elif'), r = elif || pick(v);
        S.residents = S.residents.filter(x => x !== r); S.stats.lost++; if (r.id) S.stats.saved--; S.akil = clamp(S.akil - 8, 0, 100);
        m.push({ bad: 1, t: `${r.name} ranzasında yok. Battaniyesi hâlâ sıcak, yerde ıslak izler var. İçeriden biri yaptı.` });
      } else if (S.flags.attacked) { finish('dustu'); return S; }
      else { S.flags.attacked = 1; S.akil = clamp(S.akil - 30, 0, 100); m.push({ bad: 1, t: 'Uyandığında başucunda biri duruyordu. Yüzünü inceliyordu. Işığı yakınca ranzasına döndü.' }); }
    }
    const foe = S.residents.filter(r => r.mimic && r.key !== 'adsiz');
    if (S.flags.dog && foe.length) m.push({ t: `Karabaş bütün gece ${pick(foe).name} adlı kişinin ranzasına hırladı.` });
    if (S.cell) {
      const p = S.cell; S.cell = null;
      if (p.key === 'adsiz') { S.akil = clamp(S.akil - 8, 0, 100); m.push({ bad: 1, t: 'Hücre: Adsız sabaha kadar kapıya vurmadı. Hücre yakılırken de ses çıkarmadı. Zaten ne olduğunu söylemişti.' }); }
      else if (p.mimic) { S.stats.caught++; S.para += 8; m.push({ t: `Hücre: ${p.name} sabaha karşı dört ayrı sesle ağlamaya başladı. İnsan değilmiş. Hücre yakıldı, 8 kupon yatırıldı.` }); }
      else if (S.residents.length < CAP) { admit(p); m.push({ t: `Hücre: ${p.name} insan çıktı. Titreyerek uyandı, su istedi. Sığınağa alındı.` }); }
      else { S.stats.lost++; S.akil = clamp(S.akil - 6, 0, 100); m.push({ bad: 1, t: `Hücre: ${p.name} insan çıktı. Ama boş ranza yoktu.` }); }
    }
    const h = human().length;
    let d = h === 0 ? -25 : h === 1 ? -14 : h < 4 ? -11 : -10; d += Math.min(7, bonus('akil') + (has('elif') ? 3 : 0) + (has('elif') && has('anne2') ? 3 : 0) + (S.flags.dog ? 2 : 0) + (S.flags.bebek ? 2 : 0));
    S.akil = clamp(S.akil + d, 0, 100); S.para += bonus('para');
    if (h === 0) m.push({ bad: 1, t: 'Bütün gece kendi sesinle konuştun. Bir ara cevap geldi.' });
    if (S.flags.lastReport && S.day >= 1) m.push({ t: `Kapıda ikmal sandığı var. Üstünde el yazısı: "${D.TOOLN[S.flags.lastReport]}. Teşekkürler."` });
    S.flags.lastReport = null;
    if (!m.length) m.push({ t: 'Gece olaysız geçti. Bu da insanı korkutuyor.' });
    S.morning = m;
    if (S.akil <= 0) { finish('akil'); return S; }
    startDay();
    return S;
  }

  const knowsPass = () => !!S.flags.pass;
  function finale() { // iki telsiz sesi
    if (!S.fin) { const realFirst = rnd() < .5; S.fin = { realFirst, asked: false }; }
    return S.fin;
  }
  function lamp(i) { // 0 ilk ses, 1 ikinci ses
    const real = (i === 0) === S.fin.realFirst;
    if (!real) return finish('suru');
    S.phase = 'cati'; return null;
  }
  function board(what) { // bin | kal | ver
    const hum = human().filter(r => r.key !== 'sen').length, mim = S.residents.some(r => r.mimic && r.key !== 'adsiz');
    if (mim) return finish('kacak');
    if (what === 'bin') return finish(hum ? 'yolcu' : 'bos');
    if (what === 'ver' && S.flags.twin) return finish('devir');
    if (what === 'kaset' && S.flags.kaset) return finish('yayin');
    if (has('adsiz')) return finish('iki');
    return finish(hum > 1 || S.flags.twin ? 'nobet' : 'bos');
  }
  function finish(k) { S.phase = 'son'; S.ending = k; return k; }

  return { isYap, isVar, araYap, besle, hirla,  set disari(v) { disari = !!v; }, get disari() { return disari; }, harca, yakala, newGame, attackRoll, attackEnd, quick, quickNext, quickDecide, tik, kapi, sesle, gezVar, gezTune, startEvent, chooseEvent, endEvent, canPick, fill,
    load: s => { S = Object.assign({ deck: {}, twin: 'can', evSeen: [], gunOlay: 0 }, s); // eski kayıtta duvarın içinde kalan sandık ve not
      for (const q of S.is || []) if (q.t === 'sandik' && q.x === 9.2 && q.z === 19.5) q.z = 20.5; for (const q of S.ara || []) if (q.t === 'not' && q.x === 17.7 && q.z === 16.5) { q.x = 18.4; q.z = 17.6; } return S; },
    IS_YER, ARA_YER, NOT_YER, get S() { return S; }, cur, late, inspect, decide, next, report, buy, talk, checkUV, expel, need, sleep, finale, lamp, board, knowsPass, human, has, bonus,
    hard, tune, end, COST, START, CAP, REPORT, PRICE };
})();
if (typeof module !== 'undefined') module.exports = Engine;
