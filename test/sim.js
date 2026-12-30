// node test/sim.js — kuralları doğrular ve farklı oyuncu tiplerinin sonuçlarını ölçer
const E = require('../www/engine.js');
const assert = require('assert');
const hardFound = new Set();
function score(p, tools, kind) { // yalnızca oyuncunun görebildiğine bakar
  let n = 0;
  for (const t of tools) {
    if (E.late()) break;
    if (t === 'soru') { for (const q of ['kim', 'is', 'aile', 'neden']) E.inspect('soru', q); if (p.tells.ses) n++; if (p.tells.ani === 'story') n++; }
    else if (t === 'sicil') { E.inspect('belge'); E.inspect('sicil'); if (p.tells.belge) n++; if (p.tells.ani && p.tells.ani !== 'story') n++; }
    else { const r = E.inspect(t); if (!r.error && p.tells[t]) n++; }
    if (kind === 'orta') E.S.min += E.tune().miss; // her alette bir kez boşa dokunur
    if (n >= 2) break;
  }
  return n;
}
const gz = {}, gucler = [[], [], [], [], [], []];
const kaldi = [0, 0, 0, 0, 0, 0];
const D = require('../www/data.js'), evs = {}, who = {};
const TOOLS = ['soru', 'sicil', 'geiger', 'durbun', 'el', 'uv', 'agiz'];
function play(seed, kind) {
  let S = E.newGame('Deniz', seed), guard = 0;
  while (S.phase !== 'son') {
    assert(guard++ < 400, 'döngü bitmedi');
    if (S.phase === 'intro') { S.phase = 'gise'; continue; }
    if (S.phase === 'gise') {
      const p = E.cur(); if (p.key) who[p.key] = (who[p.key] || 0) + 1;
      if (p.mimic) assert(Object.keys(p.tells).length >= 2, `az işaret g${S.day} ${JSON.stringify(p.tells)} blind ${S.blind}`);
      else assert(Object.keys(p.tells).length === 0);
      for (const b of S.blind) if (!p.key) assert(!p.tells[b], 'öğrenilen işaret hâlâ var');
      let a;
      if (kind === 'rastgele') a = Math.random() < .5 ? 'al' : 'ret';
      else if (kind === 'hep al') a = 'al'; else if (kind === 'hep ret') a = 'ret';
      else { const n = score(p, kind === 'usta' ? TOOLS : TOOLS.slice(0, 4), kind); a = n >= (kind === 'usta' ? 1 : 2) ? 'ret' : 'al'; if (n === 1 && kind === 'orta' && !S.cell) a = 'hucre'; }
      { // gezgin: kapıdakini kind'a göre fark eder; ışığa bakar, kapıyı kapatır
        const fark = { usta: .97, orta: .8 }[kind]; let kapat = 0, g0 = null; if (fark) for (let t = 0; t < 55 && S.phase === 'gise'; t += .25) {
          for (const o of E.tik(.25, { kam: t % 14 < 2 ? 3 : null, isik: g0 && !S.kapi && t % 3 < .5 })) { gz[kind + S.day] = gz[kind + S.day] || {}; const q = o.split(':')[0]; gz[kind + S.day][q] = (gz[kind + S.day][q] || 0) + 1; if (o === 'kapida' && Math.random() < fark) g0 = 1, kapat = t + 2 + Math.random() * (kind === 'orta' ? 5 : 2); if (o === 'gitti') { g0 = 0; if (S.kapi) E.kapi(); } if (o.startsWith('girdi')) g0 = 0; }
          if (g0 && !S.kapi && t >= kapat) E.kapi(); assert(S.guc >= 0 && S.guc <= 100); }
        if (S.day > 1) gucler[S.day].push(S.guc); if (S.kapi) E.kapi(); if (S.phase === 'son') break; }
      if (E.decide(a).error) E.decide('ret');
      { const b = S.results.length; E.next(); if (kind === 'orta') for (const r of S.results.slice(b)) if (r.what === 'kaldi') kaldi[S.day]++; } continue;
    }
    if (S.phase === 'olay') {
      const e = D.EVENTS[S.ev.k], ok = e.o.map((o, i) => i).filter(i => E.canPick(e.o[i])); assert(ok.length, 'seçeneksiz olay ' + S.ev.k);
      const i = ok[Math.floor(Math.random() * ok.length)], r = E.chooseEvent(i), all = E.fill(e.x) + r.t; evs[S.ev.k] = (evs[S.ev.k] || 0) + 1;
      assert(!/[{}]|undefined/.test(all), all); E.endEvent(); continue;
    }
    if (S.phase === 'rapor') { E.report(kind === 'usta' ? (S.day < 3 ? 'agiz' : 'uv') : E.REPORT[S.day % 5]); continue; }
    if (S.phase === 'siginak') {
      assert.strictEqual(new Set(S.residents.map(r => r.id)).size, S.residents.length); assert(S.residents.every(r => typeof r.id === 'number'), 'sakin numarası');
      for (const r of S.residents) assert.strictEqual(typeof E.talk(r.id), 'string');
      if (kind === 'usta') for (const r of S.residents.slice()) if (r.id && r.since === S.day && E.checkUV(r.id)) E.expel(r.id);
      if (S.phase === 'son') break;
      if (kind !== 'rastgele') { let g = 0; while (g++ < 60) { const n = E.need(); if (S.su < n.su) { if (!E.buy('su')) break; } else if (S.erzak < n.erzak) { if (!E.buy('erzak')) break; } else if (S.akil < 60) { if (!E.buy('kahve')) break; } else break; } }
      if (!S.geceOlay || S.geceOlay !== S.day) { S.geceOlay = S.day; if (E.startEvent('gece')) continue; }
      E.sleep(); S = E.S; continue;
    }
    if (S.phase === 'final') { const f = E.finale(); E.lamp(kind === 'usta' ? (f.realFirst ? 0 : 1) : Math.random() < .5 ? 0 : 1); continue; }
    if (S.phase === 'cati') E.board(S.flags.twin ? 'ver' : 'kal');
    for (const k of ['su', 'erzak', 'para', 'akil']) assert(S[k] >= 0 && Number.isFinite(S[k]), k);
  }
  return S;
}
for (const kind of ['usta', 'orta', 'rastgele', 'hep al', 'hep ret']) {
  const N = 2000, end = {}; let day = 0, saved = 0, ak = 0, para = 0;
  for (let i = 0; i < N; i++) { const s = play(i * 7919 + 13, kind); end[s.ending] = (end[s.ending] || 0) + 1; day += s.day; saved += E.human().length; ak += s.akil; para += s.para; }
  console.log(kind.padEnd(9), 'gün', (day / N).toFixed(1), 'insan', (saved / N).toFixed(1), 'akıl', (ak / N).toFixed(0), 'para', (para / N).toFixed(0), Object.entries(end).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} %${(v / N * 100).toFixed(0)}`).join('  '));
}
for (let i = 0; i < 400; i++) { // hızlı nöbet
  let S = E.quick(i * 31 + 7, true), first = null;
  while (!S.bitti && S.n < 60) { E.quickNext(); const p = E.cur(); if (p.mimic) assert(Object.keys(p.tells).length >= 2); for (const b of S.blind) assert(!p.tells[b]); if (S.n === 3) first = p.name; E.inspect('geiger'); const r = E.quickDecide(Math.random() < .8 ? (p.mimic ? 'ret' : 'al') : null, 10); assert(!/undefined/.test(r.line)); }
  E.quick(i * 31 + 7, true); E.quickNext(); E.quickNext(); E.quickNext(); if (first) assert.strictEqual(E.cur().name, first, 'günün nöbeti aynı olmalı');
}
for (const k in D.EVENTS) assert(evs[k], 'hiç çıkmayan olay ' + k);
for (const k in D.STORY) assert(who[k], 'hiç gelmeyen karakter ' + k);
console.log('olaylar', evs, 'karakterler', who);

console.log('gezgin, gün başına oyun başına:', Object.entries(gz).map(([k, v]) => k + ' ' + Object.entries(v).map(([a, b]) => a + ' ' + (b / 2000).toFixed(2)).join(' ')).join('\n  '));
console.log('akü ortalaması', gucler.slice(2).map(l => (l.reduce((a, b) => a + b, 0) / l.length).toFixed(0)).join(' '), 'biten', gucler.slice(2).map(l => (l.filter(x => x <= 0).length / l.length).toFixed(3)).join(' '));
{ // zorluk günden güne tek yönde artmalı
  const S = E.newGame('x', 1), T = [1, 2, 3, 4, 5].map(d => { S.day = d; return { ...E.tune(), end: E.end() }; });
  for (let i = 1; i < 5; i++) { for (const k of ['zone', 'beam', 'probe', 'attack', 'end']) assert(T[i][k] < T[i - 1][k], k); for (const k of ['hold', 'probeHold', 'miss']) assert(T[i][k] > T[i - 1][k], k); }
  console.log('orta oyuncuda süre yetmediği için dışarıda kalan, güne göre:', kaldi.slice(1).map(n => (n / 2000).toFixed(2)).join(' '));
}
{ // dışarıdaki işler, aranacak yerler ve notlar duvarın içinde olamaz
  const src = require('fs').readFileSync(__dirname + '/../www/yapi.js', 'utf8'), H = src.match(/(?:[f#.,WKDH]{20}[^f#.,WKDH]+){36}/)[0].match(/[f#.,WKDH]{20}/g), k = (x, z) => H[Math.floor(z)][Math.floor(x)];
  for (const [t, L] of Object.entries(E.IS_YER)) for (const [x, z] of L) assert(t === 'tel' || k(x, z) === '.', `${t} duvarda: ${x},${z}`);
  for (const q of E.ARA_YER) assert('.,'.includes(k(q[1], q[3])), 'arama yeri duvarda: ' + q);
  for (const q of E.NOT_YER) assert('.,'.includes(k(q[0], q[2])), 'not duvarda: ' + q);
  console.log('dış yerler duvarın dışında');
}
