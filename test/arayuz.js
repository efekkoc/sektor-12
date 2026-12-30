// Tarayıcı konsoluna yapıştır: arayüzü rastgele dokunuşlarla n kez baştan sona oynatır, hataları sayar.
window.uitest = async n => {
  const errs = [], ends = {}, seen = new Set(), st = window.setTimeout; let clicks = 0;
  addEventListener('error', e => errs.push(e.message));
  window.setTimeout = (f, t) => st(f, t > 900 && t < 1100 ? 0 : 1e6); // damga beklemesini atla, sesleri sustur
  const rnd = a => a[Math.floor(Math.random() * a.length)], q = s => [...document.querySelectorAll(s)].filter(b => !b.disabled);
  const good = () => { const p = Engine.cur(); return Math.random() < .85 ? (p.mimic ? 'dec:ret' : 'dec:al') : rnd(['dec:hucre', 'dec:ret', 'dec:al']); };
  for (let g = 0; g < n; g++) {
    document.querySelector('[data-a=title]') ? 0 : 0; localStorage.removeItem('s12-kayit');
    let guard = 0, started = false;
    while (guard++ < 1500) {
      await new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
      if (guard % 9 === 0) await new Promise(r => st(r, 0));
      const sh = !document.getElementById('sheet').hidden;
      let bs = q(sh ? '#sheet [data-a]' : '#app [data-a]').filter(b => !['sound', 'files', 'mola', 'cik', 'ayarlar', 'nasil', 'yenile'].includes(b.dataset.a));
      if (started && Engine.S.phase === 'son' && !sh) { ends[Engine.S.ending] = (ends[Engine.S.ending] || 0) + 1; q('[data-a=title]')[0].click(); break; }
      if (!bs.length) continue;
      const ms = q('#sheet [data-m]'); if (sh && ms.length && Math.random() < .6) { rnd(ms).click(); clicks++; seen.add('belge-satiri'); }
      const ov = document.querySelector('#app .over'); if (ov && !sh) for (let i = 0; i < 4; i++) { const R = ov.getBoundingClientRect(), o = { bubbles: true, clientX: R.left + Math.random() * R.width, clientY: R.top + Math.random() * R.height, pointerId: 1 }; for (const T of ['pointerdown', 'pointermove', 'pointerup']) ov.dispatchEvent(new PointerEvent(T, o)); clicks++; seen.add('elle'); }
      let b = rnd(bs);
      const dec = bs.find(x => x.dataset.a.startsWith('dec:')); if (dec && Math.random() < .3) b = bs.find(x => x.dataset.a === good()) || b;
      if (b.dataset.a.startsWith('expel') && Math.random() < .8) b = bs.find(x => x.dataset.a === 'shut');
      if (b.dataset.a === 'start') { document.getElementById('ad').value = '<b>Ada & "Efe"</b>'; started = true; }
      if (['title', 'resume', 'quit', 'copy'].includes(b.dataset.a)) continue; if (b.dataset.a === 'quick' || b.dataset.a === 'daily') { b.click(); for (let i = 0; i < 200 && !Engine.S.bitti; i++) { const L = q('#app [data-a]').filter(x => !['sound', 'quit', 'mola'].includes(x.dataset.a)); rnd(L).click(); if (!document.getElementById('sheet').hidden) q('[data-a=shut]')[0]?.click(); } if (Engine.S.phase === 'gise') { (q('[data-a=kepenk]')[0] || q('[data-a=tools]')[0])?.click(); (q('[data-a=quit]')[0] || q('[data-a=next]')[0])?.click(); } seen.add(b.dataset.a + ':' + Engine.S.phase); if (Engine.S.phase === 'hizliSon') q('[data-a=title]')[0].click(); continue; }
      seen.add(b.dataset.a.replace(/:\d+$/, '')); clicks++;
      try { b.click(); } catch (e) { errs.push(e.stack); }
      const t = document.getElementById('app').textContent + document.getElementById('sheet').textContent;
      if (/undefined|NaN|\[object|null/.test(t)) errs.push('metin: ' + t.match(/.{30}(undefined|NaN|\[object|null).{20}/)?.[0]);
      if (document.documentElement.scrollWidth > innerWidth) errs.push('taşma ' + b.dataset.a);
      for (const e of document.querySelectorAll('#app .page,#sheet .sh')) if (e.scrollWidth > e.clientWidth + 1) errs.push('yatay taşma ' + b.dataset.a);
    }
    if (guard >= 1500) errs.push('takıldı: ' + Engine.S?.phase);
  }
  window.setTimeout = st;
  return { clicks, ends, errs: [...new Set(errs)].slice(0, 12), actions: [...seen].sort().join(' ') };
};
