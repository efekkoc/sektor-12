{
  const E = Engine, D = DATA, app = document.getElementById('app'), sheet = document.getElementById('sheet');
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }, del(k) { try { localStorage.removeItem(k); } catch (e) {} } };
  const save = () => { if (!E.S || E.S.mode) return; if (E.S && E.S.phase !== 'son') store.set('s12-kayit', E.S); else store.del('s12-kayit'); };
  const time = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const btn = (act, txt, cls = '', extra = '') => `<button type="button" data-a="${act}" class="${cls}" ${extra}>${txt}</button>`;
  /* ---------- canlı sahneler: 3B varsa ekranların görüntüsü oyunun içinden gelir ---------- */
  const V3 = () => typeof Dunya !== 'undefined' && Dunya.ok; let vCast = []; E.disari = V3();
  const SAD = { kapak: 'Gece, gişe penceresi. Avluda biri duruyor', masa: 'Gişenin içi', kepenk: 'Kepengi inik gişe', ranza: 'Ranzalı oda', kalabalik: 'Avluda bekleyen insanlar', jenerator: 'Jeneratör odası', ayna: 'Aynadaki yüzün', kopek: 'Tel örgüde siyah bir köpek', bavul: 'Yerde sahipsiz bir bavul', kuyu: 'Yerde demir bir kapak', devriye: 'Camın önünde üç asker', pist: 'Gece, binanın çatısında yanan lambalar', heli: 'Binanın üstünde bir helikopter' };
  const sahne = (k, cast = []) => V3() ? (vCast = cast, `<div class="sc sc3" data-v="${k}" role="img" aria-label="${SAD[k] || ''}"></div>`) : Art.scene(k === 'kepenk' ? 'masa' : k === 'bavul' ? 'kopek' : k, cast);
  const ekran = h => { app.innerHTML = h; const k = app.querySelector('.sc3'); if (k) Dunya.vitrin(k, k.dataset.v, vCast); };
  const fK = new Map(); let fSira = Promise.resolve(); // belge fotoğrafı: aynı 3B modelden bir kez çekilir
  function foto3(a, bare) { const q = bare ? { ...a, hat: 0, scarf: 0 } : a, k = JSON.stringify(q); let e = fK.get(k);
    if (!e) { e = { no: fK.size, url: '' }; fK.set(k, e); fSira = fSira.then(() => Dunya.studyo({ w: 176, h: 220, kisi: { art: q }, kam: [0, .02, .98], hedef: [0, -.035, 0], fov: .42, zemin: [.30, .32, .31], guc: .75, amb: .34 })).then(c => { e.url = c.toDataURL('image/jpeg', .86); document.querySelectorAll(`[data-f="${e.no}"]`).forEach(i => { i.src = e.url; }); }).catch(() => {}); }
    return `<img class="f3" data-f="${e.no}" ${e.url ? `src="${e.url}"` : ''} alt="Fotoğraf">`; }

  /* ---------- kalıcı ilerleme ---------- */
  const career = () => ({ puan: 0, rekor: 0, k: [], e: [], n: [], perk: null, gun: null, ...(store.get('s12-kariyer') || {}) });
  const setCareer = o => { const c = { ...career(), ...o }; store.set('s12-kariyer', c); return c; };
  const rankOf = p => D.RANKS.filter(r => p >= r.p).length - 1;
  const learn = (list, k) => { const c = career(); if (k !== undefined && k !== null && k !== "" && !c[list].includes(k)) setCareer({ [list]: [...c[list], k] }); };
  function earn(n) { const a = career().puan, b = a + n, r0 = rankOf(a), r1 = rankOf(b); setCareer({ puan: b }); return `<div class="radio"><p><b>+${n} sicil puanı</b></p>${rankBar()}${r1 > r0 ? D.RANKS.slice(r0 + 1, r1 + 1).map(r => `<p>Yeni rütbe: <b>${r.ad}</b>. Açıldı: ${r.t}. ${r.d}.</p>`).join('') : ''}</div>`; }
  function rankBar() { const p = career().puan, i = rankOf(p), r = D.RANKS[i], x = D.RANKS[i + 1]; return `<div class="rank"><span>${r.ad}, ${p} puan${x ? `. ${x.ad} için ${x.p - p} puan kaldı` : ''}</span><div class="bar"><i style="width:${x ? (p - r.p) / (x.p - r.p) * 100 : 100}%"></i></div></div>`; }
  const today = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
  let perkPick = null, qLeft = 0, atk = 0, introPage = 0, asking = false, busy = false, radioAsked = false;

  /* ---------- başlık ---------- */
  /* ---------- ayarlar ve duraklatma ---------- */
  const AYAR0 = { hassas: 1, parlak: 1, kalite: null, titre: 1 }, ayar = () => ({ ...AYAR0, ...(store.get('s12-ayar') || {}) }), ayarla = o => { const a = { ...ayar(), ...o }; store.set('s12-ayar', a); Snd.titresim = !!a.titre; if (V3()) Dunya.ayar(a); return a; }; ayarla({});
  const kaydir = (k, ad, v, a, b, st) => `<label class="kayd"><span>${ad}</span><input type="range" data-r="${k}" min="${a}" max="${b}" step="${st}" value="${v}"></label>`, sec3 = (k, ad, L, v) => `<div class="sec3"><span id="s3${k}">${ad}</span><div role="group" aria-labelledby="s3${k}">${L.map(([q, t]) => btn(`sec:${k}=${q}`, t, '', `aria-pressed="${String(q) === String(v)}"`)).join('')}</div></div>`;
  let durdu = false; // duraklatma, ayarlar ve yardım açıkken hızlı nöbetin süresi de durur; sicil ve telefonda durmaz
  const oyunda = () => !!$('.gate') && !!E.S;
  function ayarlar() { const a = ayar(), v = Snd.seviye(); durak(`<h2>Ayarlar</h2><h3>Ses</h3>${kaydir('genel', 'Genel', v.genel, 0, 1, .05)}${kaydir('konus', 'Konuşma', v.konus, 0, 1, .05)}${kaydir('ortam', 'Rüzgâr ve uğultu', v.ortam, 0, 1, .05)}${sec3('konusma', 'Konuşma sesi', [['ses', 'Açık'], ['yok', 'Kapalı']], Snd.konusma)}
    <h3>Kumanda ve görüntü</h3>${kaydir('hassas', 'Bakış hızı', a.hassas, .4, 2, .1)}${kaydir('parlak', 'Parlaklık', a.parlak, .7, 1.8, .05)}${V3() ? sec3('kalite', 'Çözünürlük', [['null', 'Otomatik'], [0, 'Düşük'], [2, 'Orta'], [3, 'Yüksek']], a.kalite) : ''}${sec3('titre', 'Titreşim', [[1, 'Açık'], [0, 'Kapalı']], a.titre)}${btn(oyunda() ? 'mola' : 'shut', 'Tamam', 'go')}`); }
  function mola() { if (atk || sic || busy) return; if (eSon && Snd.mesgul() && egtVar()) { eL.unshift(eSon); eT = .6; } eSon = null; Snd.sus(); const S = E.S; durak(`<h2>Duraklatıldı</h2><p>${S.mode ? `Puanın ${S.skor}.` : `${S.day}. gün, saat ${time(S.min)}. Oyun kendiliğinden kaydediliyor.`}</p>${btn('shut', 'Oyuna dön', 'go')}${btn('ayarlar', 'Ayarlar')}${btn('nasil', 'Nasıl oynanır')}${btn('cik', 'Ana menüye dön')}`); }
  const nasil = () => durak(`<h2>Nasıl oynanır</h2><ul><li>Sol parmağın yürütür, sağ parmağın etrafa baktırır. Bilgisayarda W A S D, fare ve E.</li><li>Baktığın şeyin adı sağ altta çıkar. Dokun ya da basılı tut.</li><li>Kapıya geleni mikrofondan çağır. Konuştur, belgesini iste, aletlerle bak. İki güçlü işaret gördüysen geri çevir.</li><li>Servis kapısı arka avluya açılır. Dışarıda ikmal, aranacak yerler ve eski nöbetçinin notları var.</li><li>Dışarı çıkınca kapıyı kapat. Açık kapıdan her şey girer.</li><li>Kapı zorlanırsa koş, kapıya bakıp basılı tut.</li></ul>${btn(oyunda() ? 'mola' : 'shut', 'Tamam', 'go')}`);
  document.addEventListener('input', e => { const k = e.target.dataset && e.target.dataset.r; if (!k) return; const v = +e.target.value; Snd.init(); if (k === 'hassas' || k === 'parlak') { ayarla({ [k]: v }); if (V3()) Dunya.tazele(); } else Snd.seviye(k, v); });
  document.addEventListener('change', e => { const k = e.target.dataset && e.target.dataset.r; if (k === 'konus') Snd.voice({ ses: 'tahsin', tells: {} }, 'Kapı senin evlat.'); else if (k === 'genel') Snd.play('knock'); });

  const gunun = () => { const g = career().gun; return g && g.d === today() ? `Günün nöbeti: ${g.s}` : 'Günün nöbeti'; };
  function title() { atk = 0; asking = false; busy = false; Snd.sus(); Snd.disari(0);
    const s = store.get('s12-kayit');
    ekran(`<section class="title">${V3() ? (vCast = [], `<div class="kapak sc3" data-v="kapak" role="img" aria-label="${SAD.kapak}"></div>`) : Art.im('kapak', 'kapak', null, '', 'kapakGoz')}
      <div class="name"><h1>Sektör-12</h1><p>Beş gün. Bir kapı. Dışarıdakilerin hepsi insan değil.</p></div>
      ${btn('sound', Art.icon(Snd.on ? 'ses' : 'sessiz'), 'sesb', `aria-label="${Snd.on ? 'Ses açık' : 'Ses kapalı'}"`)}
      <nav class="menu" aria-label="Ana menü">${s ? btn('resume', `<b>Devam et</b><span>${s.day}. gün, ${time(s.min)}</span>`, 'ilk') + btn('new', '<b>Yeni oyun</b>') : btn('new', '<b>Nöbeti devral</b><span>Beş günlük hikâye</span>', 'ilk')}
      ${btn('quick', `<b>Hızlı nöbet</b><span>${career().rekor ? 'Rekor ' + career().rekor : 'Süreye karşı'}</span>`)}${btn('daily', `<b>Günün nöbeti</b><span>${(g => g && g.d === today() ? g.s + ' puan' : 'Herkese aynı sıra')(career().gun)}</span>`)}
      ${btn('files', `<b>Dosyalar</b><span>${(store.get('s12-son') || []).length}/${Object.keys(D.ENDINGS).length} son</span>`)}${btn('ayarlar', '<b>Ayarlar</b>')}${btn('nasil', '<b>Nasıl oynanır</b>')}${rankBar()}</nav></section>`);
  }
  function perks() { const L = D.RANKS.slice(1, rankOf(career().puan) + 1); if (!L.length) return '<p>İlk rütbende çantana bir ekipman alabileceksin.</p>';
    if (!L.some(r => r.perk === perkPick)) perkPick = L[L.length - 1].perk;
    return `<div class="perks" id="perks"><p>Çantana bir şey al.</p>${L.map(r => btn('perk:' + r.perk, `${r.t}. ${r.d}.`, '', `aria-pressed="${r.perk === perkPick}"`)).join('')}</div>`; }
  function askName() { if (V3() && egtIste()) Snd.sesAl({ ses: 'tahsin' }); // ilk replik gecikmesin
    ekran(`<section class="page">${V3() ? sahne('kepenk') : ''}<h2>Görev belgesi</h2><div class="fax"><b>Sektör-12 karantina gişesi</b>Santral-4 patlayalı üç gün oldu. Sisin içinden gelenlerin hepsi insan değil. Görevli nöbeti Kıdemli Çavuş Tahsin Karaca'dan devralır. Beşinci günün şafağında gelecek tahliyeye kadar gişeyi terk etmez.</div>
      <label for="ad">Adını yaz. Biri soracak olursa.</label><input id="ad" maxlength="18" autocomplete="off" placeholder="Adın ve soyadın">${perks()}${V3() ? btn('egtsec', 'Tahsin yanında dursun, işi göstersin', 'sec', `role="switch" aria-checked="${egtIste()}"`) : ''}<div class="push">${store.get('s12-kayit') ? '<p>İmzalarsan kayıtlı nöbetin silinir.</p>' : ''}${btn('start', 'İmzala', 'go')}${btn('title', 'Geri', 'flat')}</div></section>`);
  }

  /* ---------- gün başı ---------- */
  const icer = () => E.S.residents.filter(q => q.key !== 'sen').slice(-3).map(q => q.art);
  function intro() {
    const S = E.S, d = D.DAYS[S.day]; if (!V3()) S.queue.slice(0, 2).forEach((q, i) => Art.hazirla(q, i));
    const news = S.morning.map(m => `<p class="${m.bad ? 'bad' : ''}">${esc(m.t)}</p>`).join('');
    const first = introPage === 0 && news, art = first ? sahne('ranza', icer()) : sahne(...[null, ['masa', [D.TAHSIN]], ['kalabalik'], ['kepenk'], ['jenerator'], ['ayna', [D.SEN]]][S.day]);
    ekran(`<section class="page">${art}<h2>${first ? 'Sabah' : d.head}</h2>${introPage === 0 && news ? news : d.intro.map(t => `<p>${t}</p>`).join('') + `<div class="fax"><b>${d.date} 1991, günün emri</b>${d.order}</div><p>Kepenk ${time(E.end())} olunca iner.${S.day > 1 ? ' ' + ['', '', 'Hava dünden erken kararıyor.', 'Işık azalıyor, feneri daha yakından tut.', 'İşaretlerini saklamayı öğreniyorlar. Tam yerine dokun.', 'Ellerin titriyor. Boşa giden her bakış pahalı.'][S.day] : ''}</p>`}
      <div class="push">${introPage === 0 && news ? btn('intro2', 'Gişeye geç', 'go') : btn('open', 'Kepengi aç', 'go')}</div></section>`);
    if (!(introPage === 0 && news)) Snd.play('fax');
  }

  /* ---------- gişe ---------- */
  const TOOLS = [['durbun', 'Dürbün'], ['soru', 'Diyafon'], ['belge', 'Belgeler'], ['sicil', 'Sicil'], ['tel', 'Telefon'], ['uv', 'Mor ışık'], ['geiger', 'Geiger'], ['el', 'El'], ['agiz', 'Ağız'], ['kitap', 'El kitabı']];
  const QS = [['kim', 'Kimsin, nereden geldin?'], ['is', 'Ne iş yaparsın?'], ['aile', 'Ailen var mı?'], ['neden', 'Neden buraya geldin?']];
  const hudQ = () => { const S = E.S; return `<div class="hearts" aria-label="${S.can} can">${[1, 2, 3].map(i => `<i class="${i > S.can ? 'no' : ''}"></i>`).join('')}</div><div class="score" style="flex:1;text-align:center">${S.skor}<small>rekor ${career().rekor}</small></div><div class="combo">${S.seri >= 3 ? 'x' + Math.min(5, 1 + Math.floor(S.seri / 3)) : S.seri + '/3'}</div>${btn('mola', Art.icon('menu'), '', 'aria-label="Duraklat ve menü"')}`; };
  const hud = () => { if (E.S.mode) return hudQ(); const S = E.S, n = E.need(), r = (k, low, l) => `<span class="${low ? 'low' : ''}" aria-label="${l} ${S[k]}">${Art.icon(k)}${S[k]}</span>`;
    return `<div class="clock ${E.end() - S.min <= 45 ? 'near' : ''}">${time(S.min)}<small>${S.day}. gün, son ${time(E.end())}</small></div><div class="res">${r('su', S.su < n.su, 'Su')}${r('erzak', S.erzak < n.erzak, 'Erzak')}${r('akil', S.akil < 35, 'Akıl')}${r('para', false, 'Kupon')}</div>${btn('mola', Art.icon('menu'), '', 'aria-label="Duraklat ve menü"')}`; };
  const aku = () => `<div class="aku ${E.S.guc < 25 ? 'az' : ''}"><span>Akü <b>${Math.ceil(E.S.guc ?? 100)}</b></span><div class="bar"><i style="width:${E.S.guc ?? 100}%"></i></div></div>`;
  function yanDock() { const S = E.S, bit = S.guc <= 0;
    if (bak < 0) return `${aku()}<div class="yan">${btn('isik', 'Işığı<br>basılı tut', 'amb', bit ? 'disabled' : '')}${btn('kapi', S.kapi ? 'Kapıyı<br>kaldır' : 'Kapıyı<br>indir', S.kapi ? 'a' : 'r', bit ? 'disabled' : '')}</div>${btn('don:0', 'Gişeye dön')}`;
    return `${aku()}<div class="kams">${KAM.map((t, i) => btn('kam:' + i, t, '', `aria-pressed="${i === kam}"`)).join('')}</div><div class="yan">${btn('sesle', 'Sesle çek', '', bit ? 'disabled' : '')}${btn('don:0', 'Gişeye dön')}</div>`;
  }
  function dock() {
    if (uc()) return dock3();
    if (bak && !atk) return yanDock();
    const S = E.S, seen = k => Object.keys(S.seen).some(x => x.startsWith(k)), p = E.cur();
    if (atk) return btn('kepenk', 'Kepengi aşağı çek!', 'panic');
    if (S.decided && S.mode) return btn('next', S.bitti ? 'Nöbeti bitir' : 'Sıradaki', 'go');
    if (S.decided) return btn('next', S.idx + 1 < S.queue.length ? 'Sıradaki' : 'Kepengi indir', 'go');
    if (asking) return `<div class="qs">${QS.map(([k, t]) => btn('ask:' + k, t, S.seen['soru:' + k] ? 'done' : '')).join('')}</div>${btn('tools', 'Aletlere dön')}`;
    const ex = p.key && D.STORY[p.key].extra;
    return `${ex && !S.flags[ex.flag] ? btn('extra', ex.label, 'self') : ''}${p.key === 'sen' ? btn('self', 'Mor ışığı kendi eline tut', 'self') : ''}<div class="tools">${TOOLS.map(([k, t]) => btn('tool:' + k, `${Art.icon(k)}${t}${k === 'uv' ? `<i>${S.uv}</i>` : ''}`, (k === 'uv' ? 'uvb ' : '') + (seen(k === 'tel' ? 't10' : k) ? 'done' : ''))).join('')}</div>
      <div class="dec"><div class="lever">${btn('dec:ret', 'Geri<br>çevir', 'r')}${btn('dec:al', 'İçeri<br>al', 'a')}<div class="knob" aria-hidden="true"></div></div>${S.mode ? btn('quit', 'Bırak') : btn('dec:hucre', 'Hücre', '', S.cell ? 'disabled' : '')}</div>`;
  }
  const logHTML = () => E.S.log.map((l, i, a) => `<p class="${l.c || ''} ${i < a.length - 1 ? 'old' : ''}">${l.i ? Art.icon(l.i) : ''}<span>${esc(l.t)}</span></p>`).join('');
  function gate(enter) {
    if (uc()) return gate3();
    const S = E.S, p = E.cur();
    app.innerHTML = `<section class="gate"><header class="hud">${hud()}</header>${S.mode ? '<div class="time"><i></i></div>' : ''}<div class="scene">${S.mode ? '' : yanlar()}<div class="yuz orta"><div class="stage"><div class="win">${Art.im('avlu', 'kisi')}<div class="who ${enter ? 'bekle' : ''} ${S.akil < 35 ? 'mad' : ''}">${S.decided ? '' : Art.kisi(p)}</div><canvas class="ash"></canvas></div>${Art.im('cerceve', 'cerceve')}</div></div></div>
      <div class="log" role="log" aria-live="polite">${logHTML()}</div><div class="dock">${dock()}</div></section>`;
    pano(); ash(); bottom(); pins(); const h = $('.who'); bekliyor = !!enter; Art.hazirla(p); if (enter) Art.kisiIs(p).hazir.then(() => { bekliyor = false; if (h.isConnected) h.classList.replace('bekle', 'in'); });
    if (!S.mode) for (const q of S.queue.slice(S.idx + 1, S.idx + 3)) Art.hazirla(q, 1);
  }
  let bekliyor = false; // yüz çizilene kadar hızlı nöbette süre işlemez
  const $ = s => app.querySelector(s);
  const bottom = () => { const l = $('.log'); if (l) l.scrollTop = l.scrollHeight; };
  function upd() { if (!$('.hud')) return; $('.hud').innerHTML = hud(); $('.dock').innerHTML = dock(); if (uc()) altyazi(); else { $('.log').innerHTML = logHTML(); bottom(); } save(); }
  function say(t, i, c) { E.S.log.push({ t, i, c }); }
  function arrive() {
    const S = E.S, p = E.cur(); S.log = []; S.decided = false; asking = false; bak = 0; p.ev = p.ev || {}; if (p.key) learn('k', p.key);
    if (E.late()) say('Mesai bitti ama biri kepengi yumrukluyor.', null, 'coach');
    if (uc()) { gate3(); return save(); }
    say(`"${p.greet}"`, 'soru'); coach();
    gate(true); Snd.play('knock'); setTimeout(() => konus(p, p.greet), 700); save();
  }
  function coach() { // ilk iki kişide Tahsin yol gösterir
    const S = E.S; if (S.mode || S.day !== 1 || S.idx > 1 || uc()) return;
    const s = S.seen, any = k => Object.keys(s).some(x => x.startsWith(k));
    const steps = S.idx === 0
      ? [['soru', 'Tahsin: "Önce diyafonu aç, konuştur. Adını, işini, ailesini sor."'], ['belge', 'Tahsin: "Belgelerini iste. Gözüne batan satıra dokun."'], ['sicil', 'Tahsin: "Sicil Kütüğü\'nü aç. Tutmayan iki satır görürsen ikisine sırayla dokun, işaretle."'], ['', 'Tahsin: "Her şey tutuyorsa kolu sağa çek, içeri al. Her bakış vakit yer, hava kararınca kepenk iner."']]
      : [['geiger', 'Tahsin: "Geiger sondasını göğsüne götür, sabit tut, sesi dinle. Cihaz susuyorsa kork."'], ['durbun', 'Tahsin: "Dürbünü sürükle, onu bul. Soluğuna, gölgesine, dizlerine bak. Tuhaf yere dokun."'], ['', 'Tahsin: "İki güçlü işaret buldun mu kolu sola çek. Tek işarette kalırsan hücreye at. Gerisi El kitabında."']];
    const st = steps.find(([k]) => !k || !any(k)); if (S.lastCoach === S.idx + st[1]) return;
    S.lastCoach = S.idx + st[1]; say(st[1], null, 'coach');
  }
  const over = html => { closeOver(); const d = document.createElement('div'); d.className = 'over'; d.innerHTML = html + btn('close', 'Kapat', 'x'); $('.scene').append(d); };
  const closeOver = () => app.querySelectorAll('.over').forEach(e => e.remove());

  /* ---------- elle inceleme ----------
     Alet yalnızca bakmanı sağlar. Tuhaflığı sen bulursun; bulduğun şey kâğıda geçer. */
  const Z = { // tuhaflığın çizimdeki yeri: [x, y, yarıçap]
    el: { six: [[116, 170, 54], [285, 170, 54]], smooth: [[116, 215, 84], [285, 215, 84]], missing: [[146, 180, 44]], soot: [[116, 150, 52], [285, 150, 52]] },
    agiz: { double: [[200, 180, 88], [200, 240, 84]], black: [[200, 245, 74]], wall: [[200, 206, 96]], gap: [[163, 145, 30], [238, 145, 30], [260, 285, 28]], blood: [[150, 140, 44], [214, 138, 44], [252, 150, 36], [180, 290, 36]] },
  };
  const farZone = Art.farZone;
  const inZone = (L, x, y) => { const m = E.tune().zone; return (L || []).some(([a, b, r]) => (x - a) ** 2 + (y - b) ** 2 < (r * m) ** 2); };
  const toSvg = (el, vb, e, bottom) => { const r = el.getBoundingClientRect(), k = Math.min(r.width / vb[2], r.height / vb[3]); return [(e.clientX - r.left - (r.width - vb[2] * k) / 2) / k + vb[0], (e.clientY - r.top - (r.height - vb[3] * k) / (bottom ? 1 : 2)) / k + vb[1]]; };
  function tip(t) { const s = $('.over') || $('.scene'); let e = s.querySelector('.tip'); if (!e) { e = document.createElement('div'); e.className = 'tip'; s.append(e); } e.textContent = t; }
  function mark(ch, text) { // oyuncu bir şey buldu
    const p = E.cur(); p.ev = p.ev || {}; if (p.ev[ch]) return false;
    p.ev[ch] = 1; say(text, ch === 'ani' || ch === 'ses' ? 'soru' : ch === 'evrak' ? 'belge' : ch); Snd.play('stampR'); Snd.buzz(50); upd(); pins();
    if (E.attackRoll(ch)) setTimeout(() => { if (E.cur() === p && !E.S.decided && !atk && $('.scene')) { shut(); attack(); } }, 700); return true;
  }
  function pins() { const p = E.cur(), n = Object.keys(p.ev || {}); app.querySelectorAll('.pins').forEach(e => e.remove()); if (n.length && !E.S.decided) $('.scene').insertAdjacentHTML('beforeend', `<div class="pins" aria-label="${n.length} işaret">${n.map(c => `<span>${Art.icon({ ani: 'soru', ses: 'ses', evrak: 'belge' }[c] || c)}</span>`).join('')}</div>`); }
  function waste() { const c = E.tune().miss; if (E.S.mode) qLeft -= c; else { E.S.min += c; $('.hud').innerHTML = hud(); save(); } }
  function drag(el, fn, up) { // dokunma ve sürükleme tek yerden
    let on = null;
    el.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; on = { x: e.clientX, y: e.clientY, far: 0 }; try { el.setPointerCapture(e.pointerId); } catch (_) {} fn(e, 0, 0); });
    el.addEventListener('pointermove', e => { if (!on) return; const dx = e.clientX - on.x, dy = e.clientY - on.y; on.far = Math.max(on.far, Math.abs(dx) + Math.abs(dy)); fn(e, dx, dy); });
    const end = e => { if (!on) return; const o = on; on = null; if (up) up(e, o.far < 9 && e.type === 'pointerup'); };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  }
  const panel = (html, cls, t) => { over(html); const o = $('.over'); o.classList.add(...cls.split(' ')); tip(t); return o; };

  async function yakin3(p, k, r) { // 3B modelden çekilmiş el ya da ağız; tuhaf yere dokun
    const o = panel('<div class="close3"></div>', 'tapme', 'Yaklaşıyor'), im = await Dunya.muayene(p, k).catch(() => null); if (!o.isConnected || !im) return; im.className = 'res3'; o.querySelector('.close3').append(im); tip('Tuhaf olan yere dokun');
    drag(o, () => {}, (e, tap) => { if (!tap) return; const [x, y] = toSvg(im, [0, 0, im.width, im.height], e); ring(o, e); if (r.kind && inZone(im.bolge, x, y)) { tip('İşaretlendi'); mark(k, r.text); } else { tip('Burası olağan'); waste(); Snd.play('tap'); } });
  }
  function lookClose(p, k, r) {
    if (V3()) return yakin3(p, k, r); // el ve ağız: tuhaf yere dokun
    const o = panel(k === 'el' ? Art.el(p) : Art.agiz(p), 'tapme', 'Tuhaf olan yere dokun'), vb = k === 'el' ? [30, 74, 340, 326] : [0, 0, 400, 400];
    drag(o, () => {}, (e, tap) => { if (!tap) return; const [x, y] = toSvg(o.querySelector('.close'), vb, e); ring(o, e);
      if (r.kind && inZone(Z[k][r.kind], x, y)) { tip('İşaretlendi'); mark(k, r.text); } else { tip('Burası olağan'); waste(); Snd.play('tap'); } });
  }
  function ring(o, e) { const b = o.getBoundingClientRect(), d = document.createElement('i'); d.className = 'ring'; d.style.left = e.clientX - b.left + 'px'; d.style.top = e.clientY - b.top + 'px'; o.append(d); setTimeout(() => d.remove(), 500); }
  function lookFar(p, r) { // dürbün: sürükle, bul, dokun
    const o = panel(Art.far(p, r.kind) + '<svg class="lens" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice"><defs><mask id="lm"><rect x="-200" y="-200" width="800" height="800" fill="#fff"/><circle cx="138" cy="200" r="112"/><circle cx="262" cy="200" r="112"/></mask></defs><rect x="-200" y="-200" width="800" height="800" fill="#000" mask="url(#lm)"/><path d="M190,200 h20 M200,190 v20" stroke="#a8221c" stroke-width="3"/></svg>', 'farme', 'Sürükleyip ara, tuhaf yere dokun');
    const w = o.querySelector('.world'), H = o.clientHeight * 1.7, W = H * 1.6, minX = o.clientWidth - W, minY = o.clientHeight - H; w.style.width = W + 'px'; w.style.height = H + 'px';
    let x = p.farX > 320 ? 0 : minX, y = minY / 2, sx = 0, sy = 0; const put = () => { x = Math.max(minX - 60, Math.min(60, x)); y = Math.max(minY, Math.min(0, y)); w.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`; }; put();
    drag(o, (e, dx, dy) => { if (!dx && !dy) { sx = x; sy = y; } x = sx + dx * 1.3; y = sy + dy * 1.3; put(); }, (e, tap) => { if (!tap) return; const [a, b] = toSvg(w, [0, 0, 640, 400], e); ring(o, e);
      if (r.kind && inZone(farZone(p, r.kind), a, b)) { tip('İşaretlendi'); mark('durbun', r.text); } else { tip('Burada bir şey yok'); waste(); } });
  }
  function lookUV(p, r) { // fener: yalnızca ışığın altı görünür
    const o = panel(`<div class="beam"><div class="stage"><div class="win">${Art.uvKat(p)}</div></div></div>`, 'uvme', 'Feneri yüzünde gezdir'), b = o.querySelector('.beam'), w = o.querySelector('.win'), T = E.tune(), need = Math.round(T.hold / .09), E0 = Art.kisiIs(p); let held = 0, at = null; b.style.setProperty('--r', Math.round(T.beam) + 'px');
    const mv = (x, y) => { b.style.setProperty('--x', x + 'px'); b.style.setProperty('--y', y + 'px'); }; mv(o.clientWidth * .5, o.clientHeight * .9); Snd.play('uv');
    drag(o, e => { const q = o.getBoundingClientRect(); mv(e.clientX - q.left, e.clientY - q.top); at = [e.clientX, e.clientY]; }, () => { at = null; });
    const degdi = () => { if (!at || !r.kind || !E0.iz) return false; const q = w.getBoundingClientRect(), k = E0.w / q.width, x = (at[0] - q.left) * k, y = (at[1] - q.top) * k, R = T.beam * .52 * T.zone * k; let n = 0; for (let i = 0; i < E0.iz.length; i += 2) if ((E0.iz[i] - x) ** 2 + (E0.iz[i + 1] - y) ** 2 < R * R && ++n > 11) return true; return false; };
    const t = setInterval(() => { if (!o.isConnected) return clearInterval(t); if (!degdi()) { held = 0; return; } held++; if (held === 2) tip('Orada bir şey var, ışığı tut'); if (held === need) { clearInterval(t); tip('İşaretlendi'); if (r.kind === 'veins') Snd.play('dread'); mark('uv', r.text); } }, 90);
  }
  function lookGeiger(p, r) { // sondayı bedene yaklaştır, sesi dinle, sabit tut
    const o = panel(`<div class="probe"></div><div class="dial"><svg viewBox="0 0 120 64"><path d="M12,56 A50,50 0 0 1 108,56" fill="none" stroke="#1d1608" stroke-width="2"/><path d="M84,16 A50,50 0 0 1 108,56" fill="none" stroke="#a8221c" stroke-width="7"/><path class="needle" d="M59,58 L60,14 L61,58Z" fill="#a8221c" stroke="#a8221c"/><circle cx="60" cy="58" r="5" fill="#1d1608"/></svg><b>0,20</b> µSv</div>`, 'geime', 'Sondayı göğsüne sürükle ve sabit tut'), pr = o.querySelector('.probe'), n = o.querySelector('.needle'), num = o.querySelector('.dial b'), T = E.tune(), need = Math.round(T.probeHold * 10);
    let x = o.clientWidth * .84, y = o.clientHeight * .2, held = 0, down = false; const put = () => { pr.style.left = x + 'px'; pr.style.top = y + 'px'; }; put();
    drag(o, e => { const q = o.getBoundingClientRect(); x = e.clientX - q.left; y = e.clientY - q.top; down = true; put(); }, () => { down = false; });
    const t = setInterval(() => { if (!o.isConnected) return clearInterval(t); const d = Math.hypot(x - o.clientWidth / 2, (y - o.clientHeight * .74) * .8), c = Math.max(0, Math.min(1, 1.35 - d / (o.clientWidth * T.probe))), v = Math.max(0, (.2 + (r.v - .2) * c) * (.85 + Math.random() * .3));
      num.textContent = v.toFixed(2).replace('.', ','); n.style.transform = `rotate(${-62 + Math.min(1, Math.sqrt(v / 8)) * 124}deg)`; if (Math.random() < (v < .1 ? .015 : v > 3 ? .95 : .12 + v * .4)) Snd.play('click');
      if (down && c > .85) { held++; if (held === need) { if (r.v < .1 || r.v > 3) { tip('İşaretlendi'); mark('geiger', r.text); } else { tip('Olağan'); if (!r.told) { r.told = 1; say(r.text, 'geiger'); upd(); } } } } else held = 0; }, 100);
  }

  function tool(k) {
    const S = E.S, p = E.cur(); closeOver();
    if (k === 'kitap') return book();
    if (k === 'soru') { asking = true; Snd.play('tap'); return upd(); }
    if (k === 'tel') return phone();
    const r = E.inspect(k);
    if (r.error) { say(r.error); Snd.play('tap'); return upd(); }
    if (k === 'belge' || k === 'sicil') { Snd.play('paper'); sel = null; open(docs(p, k === 'sicil')); if (!r.again && (k === 'sicil' ? !p.reg : !p.id)) say(r.text, k); if (k === 'sicil' && !p.reg) mark('belge', 'Bu numarada kayıt yok. Hiç olmamış.'); }
    coach(); upd();
    if (k === 'durbun') { if (!p.farX) p.farX = 170 + Math.random() * 300; Snd.play('click'); lookFar(p, r); }
    if (k === 'el' || k === 'agiz') { Snd.play('tap'); lookClose(p, k, r); }
    if (k === 'uv') lookUV(p, r); if (k === 'geiger') lookGeiger(p, r);
  }

  /* ---------- belgede çelişki işaretleme: aynı bilgiyi iki yerden seç ---------- */
  let sel = null;
  const FN = { no: 'Numara', ad: 'Ad', dogum: 'Doğum', sektor: 'Sektör', meslek: 'Meslek', yakin: 'Yakını', photo: 'Fotoğraf' };
  function valOf(p, src, f) {
    if (src === 'soz') return p.tells.ani === { sektor: 'kim', meslek: 'is', yakin: 'aile' }[f] ? 'söylediği başka' : f === 'sektor' ? p.sector : f === 'meslek' ? p.job : p.fam[1];
    const o = { id: p.id, sicil: p.reg, izin: p.permit }[src]; return f === 'photo' ? JSON.stringify(o.art) : f === 'yakin' ? o.aile[1] : o[f];
  }
  const verdict = (t, c = '') => { const v = sheet.querySelector('.verdict'); if (v) { v.textContent = t; v.className = 'verdict ' + c; } };
  function pickDoc(el) {
    const p = E.cur(), [src, f] = el.dataset.m.split(':'); Snd.play('tap');
    const one = (hard, ch, t) => { el.classList.add(hard ? 'hit' : 'fine'); verdict(t, hard ? 'bad' : ''); if (hard) mark(ch, t); else waste(); };
    if (f === 'muhur') return one(p.permit.muhur !== 'ok', 'belge', p.permit.muhur !== 'ok' ? 'Mührün üçgeni aşağı bakıyor.' : 'Mühür düzgün.');
    if (f === 'gecerli') return one(p.id.gecerli === '3/1991', 'evrak', p.id.gecerli === '3/1991' ? 'Kimliğin süresi martta dolmuş.' : 'Kimliğin süresi geçerli.');
    if (f === 'durum') return one(p.reg.durum !== 'Sağ', 'evrak', `Sicilde durumu: ${p.reg.durum}.`);
    if (f === 'neden') return one(p.tells.ses || p.soft.ses, 'ses', p.tells.ses ? 'Cümle takılıyor ya da kendini tekrarlıyor.' : p.soft.ses ? 'Sesi bozuk: öksürüyor ya da kekeliyor.' : 'Olağan bir cevap.');
    if (!sel || sel.f !== f || sel.src === src) { sheet.querySelectorAll('.sel').forEach(e => e.classList.remove('sel')); if (sel && sel.el === el) { sel = null; return verdict('Seçim kalktı'); } sel = { src, f, el }; el.classList.add('sel'); return verdict(`${FN[f]}: şimdi aynı bilgiyi başka yerden seç`); }
    const a = valOf(p, sel.src, f), b = valOf(p, src, f), bad = String(a) !== String(b), soz = src === 'soz' || sel.src === 'soz';
    for (const x of [sel.el, el]) { x.classList.remove('sel'); x.classList.add(bad ? 'hit' : 'fine'); } sel = null;
    if (bad) { const t = f === 'photo' ? 'Fotoğraflardaki yüz aynı değil.' : soz ? `${FN[f]}: söylediği ile kayıt tutmuyor.` : `${FN[f]} tutmuyor: ${a} ile ${b}.`; verdict(t, 'bad'); mark(soz ? 'ani' : 'belge', t); } else { verdict(`${FN[f]} tutuyor`); waste(); }
  }

  const REL = { 'eşim': 'Eşi', 'kardeşim': 'Kardeşi', annem: 'Annesi', 'oğlum': 'Oğlu', 'kızım': 'Kızı', 'ağabeyim': 'Ağabeyi' };
  const mini = (a, bare) => V3() ? foto3(a, bare) : Art.foto(a, bare);
  const M = (m, h, tag = 'span') => `<${tag} class="m" role="button" tabindex="0" data-m="${m}">${h}</${tag}>`;
  const dl = (src, o) => `<dl>${o.map(([k, v, f]) => `<dt>${k}</dt><dd>${f ? M(src + ':' + f, esc(v)) : esc(v)}</dd>`).join('')}</dl>`;
  function docs(p, withReg) {
    const S = E.S, r = p.reg, said = [['kim', 'sektor'], ['is', 'meslek'], ['aile', 'yakin'], ['neden', 'neden']].filter(([q]) => S.seen['soru:' + q]);
    const id = p.id ? `<div class="card"><h3>Kimlik kartı</h3>${M('id:photo', mini(p.id.art, 1), 'div').replace('class="m"', 'class="m ph"')}${dl('id', [['No', p.id.no, 'no'], ['Ad', p.id.ad, 'ad'], ['Doğum', p.id.dogum, 'dogum'], ['Sektör', 'S-' + p.id.sektor, 'sektor'], ['Meslek', p.id.meslek, 'meslek'], ['Geçerli', p.id.gecerli, 'gecerli']])}</div>` : `<p>Kimliği yok. ${p.key === 'elif' ? 'Montunun içine adı işlenmiş: Elif Akman.' : ''}</p>`;
    const per = S.day >= 2 ? (p.permit ? `<div class="card" style="grid-template-columns:1fr 92px"><h3>Giriş izni</h3>${dl('izin', [['Ad', p.permit.ad, 'ad'], ['Kapı', p.permit.kapi], ['Tarih', 'Kasım 1991']])}${M('izin:muhur', Art.seal(p.permit.muhur === 'ok'))}</div>` : '<p>Giriş izni yok.</p>') : '';
    const reg = r ? `<div class="card rec"><h3>Sicil kaydı</h3>${M('sicil:photo', mini(r.art, 1), 'div').replace('class="m"', 'class="m ph"')}${dl('sicil', [['No', r.no, 'no'], ['Ad', r.ad, 'ad'], ['Doğum', r.dogum, 'dogum'], ['Sektör', 'S-' + r.sektor, 'sektor'], ['Meslek', r.meslek, 'meslek'], ['Yakını', `${REL[r.aile[0]]} ${r.aile[1]}`, 'yakin'], ['Kan', r.kan], ['Durum', r.durum, 'durum']])}</div>` : '<p class="bad">Bu numarada kayıt yok. Hiç olmamış.</p>';
    const soz = said.length ? `<div class="card" style="display:block"><h3>Söyledikleri</h3>${said.map(([q, f]) => `<p>${M('soz:' + f, '"' + esc(p.q[q]) + '"')}</p>`).join('')}</div>` : '<p>Diyafondan soru sorarsan söyledikleri de buraya yazılır.</p>';
    return `<h2>${withReg ? 'Sicil Kütüğü' : 'Belgeler'}</h2><p class="verdict">Tutmayan iki satıra sırayla dokun</p>${withReg ? reg : ''}${id}${per}${soz}${btn('shut', withReg ? 'Kütüğü kapat' : 'Geri ver', 'go')}`;
  }
  function phone() { const S = E.S;
    open(`<h2>Telefon</h2><p>101 sesini kayıtla karşılaştırır, 15 dakika sürer. 102 emir verir, 5 dakika sürer.</p>${btn('call:t101', `101 Merkez Sicil (${S.calls} arama)`, '', S.calls || S.seen.t101 ? '' : 'disabled')}${btn('call:t102', `102 Tahliye Komutanlığı (${S.call102} arama)`, '', S.call102 || S.seen.t102 ? '' : 'disabled')}${btn('shut', 'Ahizeyi bırak', 'flat')}`); Snd.play('tap'); }
  function call(k) { shut(); const r = E.inspect(k); Snd.play('ring'); if (r.error) say(r.error); else if (!r.again) say(r.text, 'tel'); upd(); setTimeout(() => Snd.voice({ ses: k === 't101' ? 'nermin' : 't102', hat: 1, tells: { ses: k === 't102' || E.S.day >= 4 } }, r.text || ''), 1400); }
  function book() { const S = E.S;
    open(`<h2>El kitabı</h2><div class="fax"><b>Günün emri</b>${D.DAYS[S.day].order}</div>
      <h3>Güçlü işaretler: ikisi bir aradaysa açma</h3><ul><li>Dürbün: soluk buharı yok, gölge ışığa doğru, dizler ters</li><li>Mor ışık: deri altında dallanan damarlar</li><li>Geiger: 0,10'un altı. Radyasyonu yerler.</li><li>El: altı parmak ya da tırnaksız, çizgisiz avuç</li><li>Ağız: çift sıra diş, çatal kara dil, kapalı boğaz</li><li>Söz: sicille çelişen iş, aile ya da sektör. Takılan, tekrarlayan ses.</li><li>Belge: sicille tutmayan ad, doğum, meslek, fotoğraf. Ters mühür.</li></ul>
      <h3>Zayıf işaretler: insanda da olur</h3><ul><li>Topallama, eksik parmak, eksik diş, kanayan diş eti</li><li>Yüksek Geiger: kirli insan. Alırsan 1 su gider.</li><li>Sarı parlayan merhem, kekeleme, öksürük</li><li>Süresi geçmiş kimlik, kayıp izin. Alırsan ceza kesilir ama insandır.</li></ul>
      <div class="card" style="grid-template-columns:84px 1fr;align-items:center">${Art.seal(true)}<span>Gerçek mührün üçgeni yukarı bakar.</span></div>
      ${V3() ? `<h3>Dışarıdaki işler</h3><p>Koridorun solundaki servis kapısından çıkılır. İkmal sandığı su ve erzak verir. Kopuk teli onarmazsan gece oradan girip 2 erzak ya da su çalarlar, dolananlar da daha sık gelir. Projektörün sigortası atarsa avlu kararır, dürbün işe yaramaz. Her iş 10 ile 15 dakika sürer.</p><h3>Arka avlu</h3><p>Kamyon, konteyner, çadır, araç bagajı: her gün birkaç yer aranır, her arama 5 dakika sürer. Senden önceki nöbetçinin notları da oralarda, küçük bir parıltı ararsın. Paşa'ya 1 erzak verirsen o gün yaklaşanı haber verir, kapıdakine hırlar. Ara sıra yanılır.</p><h3>Binanın çevresi</h3><p>Geri çevirdiğin taklitçi arka avluda dolanır, sonra servis kapısına gelir. Kapalı kapıyı zorlar, sürgü yıpranır. Kapıya bakıp basılı tutarsan dayanırsın, vazgeçip gider. Sürgü gevşerse onar. Seni görürse feneri yüzüne tut ya da içeri kaçıp kapıyı kapat. Akü biterse jeneratör odasındaki kolu çevir.</p>` : `<h3>Binanın çevresi</h3><p>Geri çevirdiğin taklitçi tel örgüden avluya, depoya, koridora, sonra yan kapıya yürür. Kamerayla izlersen yavaşlar. Hoparlör onu iki adım öteden kendine çeker. Yan kapıya gelince kapıyı indir, vurup gidince kaldır. Kapı, ışık ve kameralar aynı aküyü yer. Akü sabah dolar.</p>`}
      <h3>Hücre</h3><p>Tek kişilik. Şüpheliyi sabaha kadar tutar, sabah ne olduğu belli olur.</p>
      ${S.blind.length && S.day >= 3 ? `<h3>Kenara yazdığın not</h3><p>102'ye anlattıklarım artık işe yaramıyor gibi: ${S.blind.map(b => D.TOOLN[b]).join(', ')}.</p>` : ''}${btn('shut', 'Kapat', 'go')}`); Snd.play('paper'); }

  /* ---------- saldırı ---------- */
  const monster = () => { const p = E.cur(), h = $('.who'); h.innerHTML = Art.canavar(p); h.classList.remove('in'); return h; };
  const crack = () => $('.win').insertAdjacentHTML('beforeend', '<svg class="crack" viewBox="0 0 300 300" preserveAspectRatio="none"><g fill="none" stroke="#b9bd9d" stroke-width="1.6" opacity=".8"><path d="M150,130 L20,10 M150,130 L290,40 M150,130 L300,210 M150,130 L180,300 M150,130 L40,290 M150,130 L0,150 M150,130 L160,0"/><path d="M110,94 L158,86 192,112 190,152 156,172 112,162Z M70,56 L156,44 236,76 236,176 166,226 82,226 56,142Z"/></g></svg>');
  function attack() { // iki işareti görüldü: kepengi zamanında indir
    atk = 1; if (uc()) return attack3(); don(0, 1); const t0 = E.cur(), win = E.tune().attack; say('Baktığını fark etti.', null, 'no'); upd();
    Snd.play('heart');
    setTimeout(() => { if (!atk || E.cur() !== t0) return; closeOver(); { const m = monster(); m.style.setProperty('--lunge', win - .35 + 's'); m.classList.add('lunge'); } Snd.play('dread'); Snd.buzz([60, 40, 60, 40, 200]); }, 350);
    setTimeout(() => { if (atk && E.cur() === t0) attackDone(false); }, matchMedia('(prefers-reduced-motion:reduce)').matches ? 5200 : win * 1000);
  }
  function attackDone(ok) {
    if (!atk) return; if (uc()) return attackDone3(ok); atk = 0; closeOver(); const r = E.attackEnd(ok), S = E.S; S.decided = true;
    if (ok) { $('.win').insertAdjacentHTML('beforeend', '<div class="shut"></div>'); Snd.play('stampR'); } else { $('.who').className = 'who out'; crack(); Snd.play('dread'); }
    pins(); Snd.buzz(ok ? 80 : [200, 60, 300]); say(r.line + (r.pts ? ` +${r.pts}` : ''), null, ok ? 'ok' : 'no'); upd();
  }

  // konuşan sözünü bitirsin, sonra f çalışsın (en çok 14 sn bekler)
  let bekleyen = null; const sozSonu = f => { clearInterval(bekleyen); bekleyen = null; if (!Snd.mesgul()) return f(); const t0 = performance.now(), no = bekleyen = setInterval(() => { if (!$('.d3')) { clearInterval(no); bekleyen = null; return; } if (!sheet.hidden || (Snd.mesgul() && performance.now() - t0 < 14000)) return; clearInterval(no); bekleyen = null; f(); }, 60); };
  const konus = (p, t) => { const ms = Snd.voice(p, t) || 900; Art.konus(ms); if (uc()) Dunya.konus(ms); return ms; };

  /* ---------- baş çevirme: solda yan kapı, sağda kameralar ----------
     Üç duvar bir altıgenin yüzleri gibi durur; dönerken perspektif oluşur, durunca düz çizilir. */
  const KAM = ['Tel örgü', 'Avlu', 'Depo', 'Koridor']; let bak = 0, acik = 0, donId = 0, kam = 0, kar = 0, isik = 0, sonDokun = performance.now(), sic = 0;
  const sakin = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const yanlar = () => `<div class="yuz sol ${E.S.kapi ? 'kapali' : ''}"><div class="stage"><div class="win">${Art.im('korKaranlik', 'kisi')}${Art.im('korAydinlik', 'kisi yanan')}<div class="gez"></div><div class="lev"></div></div>${Art.im('kapiCer', 'cerceve')}</div></div>
      <div class="yuz sag"><div class="stage"><canvas class="ekran" width="160" height="120"></canvas><div class="kamad"></div>${Art.im('monitor', 'cerceve')}</div></div>
      ${btn('don:-1', '', 'nav sola', 'aria-label="Sola dön, yan kapı"')}${btn('don:1', '', 'nav saga', 'aria-label="Sağa dön, kameralar"')}`;
  function pano() { // yüzleri o anki açıya göre yerleştirir
    const sc = $('.scene'); if (!sc) return; const W = sc.clientWidth, d = W * .866, duz = Math.abs(acik - bak) < .004; if (duz) acik = bak; sc.style.perspective = d + 'px';
    [['sol', -1], ['orta', 0], ['sag', 1]].forEach(([k, i]) => { const y = $('.' + k); if (!y) return; const f = i - acik; y.style.visibility = Math.abs(f) > .97 ? 'hidden' : 'visible'; y.style.transform = duz ? 'none' : `translateZ(${d}px) rotateY(${(-f * 60).toFixed(2)}deg) translateZ(${-d}px)`; });
    sc.classList.toggle('yanda', bak !== 0);
  }
  function donme() { cancelAnimationFrame(donId); const adim = () => { if (sur) return; acik += (bak - acik) * .17; if (Math.abs(bak - acik) < .004) acik = bak; pano(); if (acik !== bak) donId = requestAnimationFrame(adim); }; adim(); }
  function don(n, hemen) { if (E.S.mode || !$('.sol')) return; n = Math.max(-1, Math.min(1, +n)); if (n !== bak) { Snd.play('don'); closeOver(); if (n) app.querySelectorAll('.duy').forEach(e => e.remove()); } bak = n; isikYak(0); if (n > 0) { kar = 1; Art.kamYukle(); } if (hemen || sakin) acik = n; donme(); $('.dock').innerHTML = dock(); gezCiz(); }
  function isikYak(v) { if (v && E.S.guc <= 0) return; if (v !== isik && v) Snd.play('salter', 0, -.4); isik = v; const s = $('.sol'); if (s) s.classList.toggle('yanik', !!v); }
  function kapiCek() { if (!E.kapi()) return Snd.play('click'); const k = E.S.kapi; Snd.play(k ? 'kapiIn' : 'kapiAc', 0, bak ? 0 : -.7); Snd.buzz(k ? 60 : 25); const s = $('.sol'), d = $('.dock'); if (s) s.classList.toggle('kapali', k); if (d) d.innerHTML = dock(); save(); }
  function gezCiz() { const el = $('.gez'), g = E.S && E.S.gez; if (!el) return; const k = g && g.yer === 4 ? 'yuz' : g && g.yer === 3 ? 'uzak' : ''; if (el.dataset.k !== k) { el.dataset.k = k; el.innerHTML = k === 'yuz' ? Art.canavar({ art: g.art || D.IKIZ }) : k ? Art.im('gez0', 'uzakta') : ''; }
    const n = $('.nav.sola'); if (n) n.classList.toggle('uyari', !!g && g.yer === 4 && !E.S.kapi); Art.bak(g && g.yer >= 3 && !bak ? 'l' : null); }
  function duy(t, sol) { const sc = $('.scene'); if (!sc) return; app.querySelectorAll('.duy').forEach(e => e.remove()); const b = document.createElement(sol && bak >= 0 ? 'button' : 'div'); b.className = 'duy' + (sol ? ' sol2' : ''); b.setAttribute('role', 'status'); if (sol && bak >= 0) b.dataset.a = 'don:-1'; b.textContent = t; sc.append(b); setTimeout(() => b.remove(), sol ? 5200 : 2800); }
  function sicrama(art) { // içeri girdi: yüz ekrana fırlar
    sic = 1; closeOver(); isikYak(0); const d = document.createElement('div'); const b3 = !!$('.d3') && Dunya.sicra(art); d.className = 'sicra' + (b3 ? ' b3' : ''); if (!b3) d.innerHTML = Art.canavar({ art }); app.append(d); Snd.play('ciglik'); Snd.buzz([300, 60, 400]);
    setTimeout(() => { d.remove(); sic = 0; if (b3) Dunya.sicraBitti(); if (E.S.phase === 'son') return show(); if ($('.scene')) { don(0, 1); upd(); } }, sakin ? 1400 : 1050);
  }
  function olan(o) { // engine.tik'in bildirdikleri
    const S = E.S, g = S.gez, [k, n] = o.split(':');
    if (k === 'basladi') { say('Geri çevirdiğin gitmedi. Binanın çevresinde dolanıyor. Sağa dön, kameralardan izle. Yan kapıya gelirse sola dön, kapıyı indir.', null, 'coach'); upd(); $('.scene').classList.add('ogret'); Art.canavarIs({ art: g.art || D.IKIZ }, 1); }
    if (k === 'adim') { if (bak > 0 && (g.yer === kam || Math.abs(g.yer - kam) === 1)) kar = 1; if (g.yer === 1) Snd.play('adim', .1, -.2); if (g.yer === 2) Snd.play('devrildi', 0, .5); if (g.yer === 3) { Snd.play('adim', .5, -.8); } if (!bak) duy(['Tel örgü sallandı', 'Avluda çakıl sesi', 'Depoda bir şey devrildi', 'Koridorda ayak sesi'][g.yer], g.yer === 3); }
    if (k === 'kapida') { Snd.play('soluk', 0, bak < 0 ? 0 : -.8); Snd.buzz([40, 80, 40]); if (bak >= 0) duy(S.kapi ? 'Yan kapının ardında biri var' : 'Yan kapıda biri soluyor', 1); }
    if (k === 'vurdu') { Snd.play('yumruk', 0, bak < 0 ? 0 : -.8); Snd.buzz([80, 300, 80]); const l = $('.lev'); if (l) { l.classList.remove('vur'); void l.offsetWidth; l.classList.add('vur'); } if (bak >= 0) duy('Yan kapı yumruklanıyor', 1); }
    if (k === 'gitti') { Snd.play('adim', .2, -.6); duy(S.kapi ? 'Adımlar uzaklaştı. Kapıyı kaldır, akü yiyor' : 'Adımlar uzaklaştı', S.kapi); }
    if (k === 'az') duy('Akü azaldı');
    if (k === 'bitti') { Snd.play('sonuk'); isikYak(0); $('.sol').classList.remove('kapali'); say('Akü bitti. Yan kapı kendiliğinden kalktı, kameralar söndü.', null, 'no'); upd(); }
    if (k === 'girdi') { say(`Yan kapıdan girdi. Seni kokladı, ${n === 'su' ? '2 su' : '2 erzak'} döküp gitti. Akıl 12 azaldı.`, null, 'no'); save(); sicrama(g.art || D.IKIZ); }
    gezCiz();
  }
  let gezSon = performance.now(), sayac = 0;
  setInterval(() => { const n = performance.now(), dt = Math.min(.4, (n - gezSon) / 1000); gezSon = n; const S = E.S;
    if (!S || S.mode || S.phase !== 'gise' || !$('.sol') || atk || busy || sic || bekliyor || !sheet.hidden || document.hidden || n - sonDokun > 40000) return;
    const L = E.tik(dt, { isik: !!isik, kam: bak > 0 && acik > .9 && S.guc > 0 ? kam : null }); for (const o of L) olan(o);
    if (bak && !sic) { const a = $('.aku'); if (a) { a.querySelector('b').textContent = Math.ceil(S.guc); a.querySelector('i').style.width = S.guc + '%'; a.classList.toggle('az', S.guc < 25); } }
    if (++sayac % 50 === 0) save(); }, 100);
  setInterval(() => { const c = $('.ekran'); if (!c || document.hidden || acik < .03) return; const S = E.S; if (S.guc <= 0) { const x = c.getContext('2d'); x.fillStyle = '#050a09'; x.fillRect(0, 0, 160, 120); $('.kamad').textContent = 'Sinyal yok'; return; }
    kar = Math.max(0, kar - .16); const g = S.gez; Art.kamera(c, kam, !!g && g.yer === kam, kar, g && (g.art || D.IKIZ), performance.now() / 1000); const t = `Kam ${kam + 1}, ${KAM[kam]}`; if ($('.kamad').textContent !== t) $('.kamad').textContent = t; }, 110);
  let sur = null; // sahneyi parmakla çevir; yan kapıda aşağı ve yukarı çekmek kapıyı oynatır
  document.addEventListener('pointerdown', e => { sonDokun = performance.now(); if (e.target.closest('[data-a=isik]:not(:disabled)')) return isikYak(1); if (!E.S || E.S.mode || atk || busy || sic || e.target.closest('button,.over') || !e.target.closest('.scene') || !$('.sol')) return; sur = { x: e.clientX, y: e.clientY, a: acik, w: $('.scene').clientWidth, yon: 0 }; }, true);
  document.addEventListener('pointermove', e => { sonDokun = performance.now(); if (!sur) return; const dx = e.clientX - sur.x, dy = e.clientY - sur.y; if (!sur.yon && Math.abs(dx) + Math.abs(dy) > 10) sur.yon = Math.abs(dx) >= Math.abs(dy) ? 1 : 2; if (sur.yon !== 1) return; acik = Math.max(-1.12, Math.min(1.12, sur.a - dx / sur.w)); if (acik > .03) Art.kamYukle(); pano(); });
  const birak = e => { if (isik) isikYak(0); if (!sur) return; const q = sur, dx = e.clientX - q.x, dy = e.clientY - q.y; sur = null; if (e.type === 'pointerup' && q.yon === 2 && bak < 0 && Math.abs(dy) > 45 && (dy > 0) !== !!E.S.kapi) return kapiCek(); if (e.type === 'pointerup' && q.yon === 1 && Math.abs(dx) > q.w * .16) don(bak - Math.sign(dx)); else donme(); };
  document.addEventListener('pointerup', birak); document.addEventListener('pointercancel', birak);

  /* ---------- 3B vardiya: dunya.js ile oyun kuralları arasındaki bağ ---------- */
  let gun3 = null, tut = 0, bakSure = 0, hata3 = '', yaziT = 0, yaziN = 0, ipucu = '', olcek3 = 0;
  const uc = () => typeof Dunya !== 'undefined' && Dunya.ok && !!E.S && E.S.phase === 'gise', AL = [['fener', 'El feneri'], ['uv', 'Mor ışık'], ['geiger', 'Geiger'], ['durbun', 'Dürbün']];
  const aletler = () => { const O = Dunya.O; return AL.map(([k, t]) => btn('al3:' + k, `${Art.icon(k)}${k === 'uv' ? `<b>${E.S.uv}</b>` : ''}`, (O.alet === k ? 'sec' : '') + (O.alet === k && O.acik ? ' yan' : ''), `aria-label="${t}" aria-pressed="${O.alet === k && O.acik}"`)).join(''); };
  function gate3() {
    const S = E.S, p = E.cur(); const g3 = S.mode ? 'h' : S.day; if (gun3 !== g3) { gun3 = g3; Dunya.gun(); if (egtVar() && S.egt === 0) Object.assign(Dunya.O, { x: Yapi.c(6.6), z: Yapi.c(11.2), y: 1.25, hy: 1.25, fy: 1.25 }); } atk = 0;
    if (!$('.d3')) { app.innerHTML = `<section class="gate d3 ${S.mode ? 'hz' : ''}"><div class="scene"><div class="isaret" aria-hidden="true" hidden><i></i><b></b></div>${S.mode ? '<div class="time"><i></i></div>' : ''}<div class="nis" aria-hidden="true"></div><div class="maske" hidden></div><div class="perde"><p>${S.mode ? 'Hızlı nöbet' : S.day + '. gün'}</p><span>Gişe hazırlanıyor</span></div><p class="gorev" role="status"></p><p class="isler"></p>${btn('egtgec', 'Anlatımı geç', 'gec', egtVar() ? '' : 'hidden')}<div class="olc" hidden></div>
        <div class="akk"></div><div class="alet">${aletler()}</div>${btn('kul', '', 'kul', 'disabled')}<div class="ogren" ${S.mode || (Dunya.O.yurudu || 0) > 2 ? 'hidden' : ''}><p><b>Sol parmak</b> yürür</p><p><b>Sağ parmak</b> etrafa bakar</p></div></div><header class="hud">${hud()}</header><div class="log" role="log" aria-live="polite"></div><div class="dock"></div></section>`;
      Dunya.bagla($('.scene'), kanca3); yaziN = S.log.length; }
    if (egtVar() && !Dunya.rehber) { let y = [9.2, 10.7]; for (let i = 0; i <= S.egt; i++) if (EGT[i] && EGT[i].yer) y = EGT[i].yer; Dunya.rehberGel(...y); eS = -1; }
    if (egtVar() && S.egt < 2) Dunya.sakinKur(); else if (S.mode) { tut = bakSure = 0; if (!S.decided) Dunya.gel(p, 'cam'); } else if (S.decided) Dunya.sakinKur(); else { tut = bakSure = 0; Dunya.gel(p, !!Object.keys(S.seen).length); if (Object.keys(S.seen).length && S.cam === S.idx) Dunya.cagir(); } upd(); pins();
  }
  const dock3 = () => { const S = E.S, d = k => S.seen[k] ? 'done' : ''; if (atk) return btn('kepenk', 'Kepengi indir!', 'panic'); if (S.mode && S.decided) return btn('next', S.bitti ? 'Nöbeti bitir' : 'Sıradaki', 'go'); if (S.mode && !asking) return `<div class="hizli">${btn('tool:sicil', 'Sicil', d('sicil'))}${btn('tool:tel', 'Telefon')}${btn('quit', 'Bırak')}</div>`; if (!asking || S.decided || !E.cur()) return ''; const p = E.cur(), ex = p.key && D.STORY[p.key].extra;
    return `<div class="qs">${QS.map(([k, t]) => btn('ask:' + k, t, d('soru:' + k))).join('')}${btn('tool:belge', 'Belgelerini ver', d('belge'))}${btn('tool:el', 'Elini cama koy', d('el'))}${btn('tool:agiz', 'Ağzını aç', d('agiz'))}${ex && !S.flags[ex.flag] ? btn('extra', ex.label, 'self') : p.key === 'sen' ? btn('self', 'Mor ışığı kendi eline tut', 'self') : ''}${btn('tools', 'Kapat')}</div>`; };
  function altyazi() { const L = E.S.log, l = $('.log'); if (L.length < yaziN) yaziN = 0; const y = L.slice(yaziN).slice(-2); if (!y.length && !yaziT) l.innerHTML = ''; if (L.length === yaziN) return; yaziN = L.length; l.innerHTML = (y[y.length - 1].c === 'tah' ? y.slice(-1) : y).map(q => `<p class="${q.c || ''}">${q.i ? Art.icon(q.i) : ''}<span>${esc(q.t)}</span></p>`).join(''); clearTimeout(yaziT); yaziT = setTimeout(() => { yaziT = 0; l.innerHTML = ''; }, Math.max(Snd.mesgul() + 900, 2600 + y.reduce((n, q) => n + q.t.length, 0) * 62)); }
  /* dışarıdaki işler ve hedef işareti */
  const ISAD = { sandik: 'ikmal sandığını aç', tel: 'kopuk teli onar', sigorta: 'projektörün sigortasını kaldır' }, ISY = { sandik: .5, tel: 1.1, sigorta: 1.35 };
  const isler = () => (E.S.is || []).filter(q => !q.ok && !q.gizli), disarida = () => { const k = Yapi.at(Dunya.O.x, Dunya.O.z); return k === '.' || k === 'D'; };
  function hedef3() { if (atk || sic || busy) return null; const A = egtVar() && EGT[E.S.egt]; if (A) return A.hedef ? A.hedef() : null; if (!disarida()) return null; let en = null, m = 1e9; for (const q of isler()) { const x = Yapi.c(q.x), z = Yapi.c(q.z), d = Math.hypot(x - Dunya.O.x, z - Dunya.O.z); if (d < m) { m = d; en = [x, ISY[q.t], z]; } } return en; }
  function isaretle() { const e = $('.isaret'); if (!e) return; const h = hedef3(), q = h && Dunya.ekran(h); e.hidden = !q; if (q) { e.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px)`; e.classList.toggle('kenar', !q.on); yazT(e.lastChild, q.d > 2.2 ? Math.round(q.d) + ' m' : ''); } const L = isler(), t = egtVar() || E.S.mode ? '' : [L.length ? 'Dışarıda: ' + L.map(q => ISAD[q.t]).join(', ') : '', disarida() ? (n => n ? `Aranmamış ${n} yer` : '')((E.S.ara || []).filter(q => !q.ok && q.t !== 'not').length) : ''].filter(Boolean).join('. '); yazT($('.isler'), t); }

  /* ---------- ilk gün: Tahsin yanında durur, işi yaptırarak öğretir ---------- */
  const egtVar = () => !!E.S && !E.S.mode && E.S.day === 1 && E.S.egt >= 0 && E.S.egt < EGT.length, egtIste = () => career().egtKapat ? false : true, C3 = (x, y, z) => [Yapi.c(x), y, Yapi.c(z)], KOL3 = i => { const k = Yapi.KOLLAR[i]; return [k.x, 1.12, k.z]; };
  const g1 = () => E.S.decided || E.S.idx > 0, g2 = () => E.S.idx > 1 || (E.S.idx === 1 && E.S.decided), yuz3 = () => { const h = Dunya.hedefler(); return h ? [h.bas[0], h.bas[1] + .36, h.bas[2]] : null; }, tah3 = () => { const r = Dunya.rehber; return r ? [r.x, 2.02, r.z] : null; }, sus = () => !eL.length && eT <= 0 && !Snd.mesgul(), mik3 = () => [Yapi.c(7.5), 1.12, Yapi.MASA[0] + .22], son = i => { const q = E.S.results[i]; return q ? q.what : ''; };
  const EGT = [
    { ad: 'Sol parmağınla yürü, Tahsin\'in yanına git', yer: [9.2, 10.7], soz: () => ['Geç kaldın evlat. Ben Tahsin. Yaklaş, kapıyı sana devredeyim.'], hedef: tah3, bitti: () => { const t = Dunya.rehber; return !t || Math.hypot(t.x - Dunya.O.x, t.z - Dunya.O.z) < 1.9; } },
    { ad: 'Sağ parmağınla etrafa bak, camdan avluya dön', soz: () => ['Şu camdan avluyu görürsün. Gelen, sarı çizgide durur. Sen çağırmadan cama yaklaşmaz.'], hedef: () => C3(7.5, 1.6, 4), bitti: () => Math.abs(Math.atan2(Math.sin(Dunya.O.y), Math.cos(Dunya.O.y))) < .5, sur: 6 },
    { ad: 'Bekle, çizgiye gelsin', yer: [9.3, 10.2], soz: () => ['Bak, sisten biri çıktı. Sakin ol, bırak gelsin.', 'İnsan mı, yüzünü çalmış bir şey mi, buna sen karar vereceksin.'], gir() { if (!Dunya.P) Dunya.gel(E.cur(), !!Object.keys(E.S.seen).length, true); }, hedef: yuz3, bitti: () => Dunya.cizgide() || Dunya.camda() || g1() },
    { ad: 'Masadaki mikrofona bak, düğmeye dokun', soz: () => ['Masadaki mikrofonu aç, onu cama çağır.'], hedef: mik3, bitti: () => Dunya.camda() || g1() },
    { ad: 'Yüzüne bak, konuş. En az iki soru sor', soz: () => ['Gözünün içine bak, konuştur. Adını, işini, ailesini sor. Yalancı kendi sözünü tutamaz.'], hedef: yuz3, bitti: () => g1() || Object.keys(E.S.seen).filter(k => k.startsWith('soru:')).length > 1 },
    { ad: 'Konuşurken belgelerini iste', soz: () => ['Şimdi kâğıtlarını iste.'], hedef: yuz3, bitti: () => g1() || (!!E.S.seen.belge && sheet.hidden) },
    { ad: 'Tahsin\'i arşive kadar izle, sicil dolabını aç', yer: [6.7, 17.4], soz: () => ['Kâğıdı herkes uydurur. Gerçek kayıt arşivde, gel benimle.', 'Dolabı aç. Kimlikle sicilde aynı satırlara bak. Tutmayan iki satır görürsen ikisine sırayla dokun.'], hedef: () => { const O = Dunya.O, t = Dunya.rehber; return Yapi.at(O.x, O.z) === ',' && O.z > Yapi.c(15) && O.x < Yapi.c(8) ? C3(5.6, 1.3, 18.5) : t ? tah3() : null; }, bitti: () => g1() || (!!E.S.seen.sicil && sheet.hidden) },
    { ad: 'Gişeye dön. Satırlar tutuyorsa yeşil kolu çek', yer: [9.3, 10.4], asking: 0, soz: () => ['Hepsi tutuyorsa insandır. Gişeye dön, yeşil kolu çek, içeri al.', 'Kırmızı kol geri çevirir. Sarı kol hücreye atar, sabaha ne olduğu belli olur.'], hedef: () => KOL3(1), bitti: g1 },
    { ad: 'Mikrofona bak, sıradakini çağır', soz: () => [son(0) === 'al' ? 'Doğru karar. İnsandı, içeride bir ranzası var artık.' : son(0) === 'ret' ? 'O insandı evlat. Satırların hepsi tutuyordu. Dışarıda bıraktığın sabaha çıkmaz.' : 'Hücre de olur, ama bu adam temizdi. Orası tek kişilik, boşa harcama.', 'Sıradakini çağır. Bu sefer aletleri göstereceğim.'], hedef: mik3, bitti: () => E.S.idx > 0 && (Dunya.cizgide() || Dunya.camda() || g2()) },
    { ad: 'Sağdaki dürbünü al, çizgideki kişiye bak', soz: () => ['Daha çağırma. Dürbünü al, uzaktan bak.', 'Soğukta soluğu buhar olmalı. Gölgesi ışıktan kaçmalı. Dizleri öne bükülmeli.'], hedef: yuz3, bitti: () => g2() || Dunya.camda() || !!(E.S.seen.durbun && E.S.seen.durbun.told) },
    { ad: 'Mikrofondan cama çağır', soz: () => ['Yeter. Şimdi çağır, yakından bakalım.'], hedef: mik3, bitti: () => g2() || Dunya.camda() },
    { ad: 'Mor ışığı al, yüzünde sabit tut', soz: () => ['Mor ışığı yüzüne tut. Derisinin altında dallanan damar görürsen karşındaki insan değildir. Şarjı az, boşa yakma.'], hedef: yuz3, bitti: () => g2() || !!(E.S.seen.uv && E.S.seen.uv.told) || E.S.uv <= 0 },
    { ad: 'Geiger\'i al, göğsüne doğrult', soz: () => ['Geiger\'i göğsüne doğrult. İnsan hafif tıkırdar. Cihaz susuyorsa kork, onlar radyasyonu yer.'], hedef: () => { const h = Dunya.hedefler(); return h ? h.gogus : null; }, bitti: () => g2() || !!(E.S.seen.geiger && E.S.seen.geiger.told) },
    { ad: 'Kararını ver: kırmızı, yeşil ya da sarı kol', soz: () => ['Konuşurken elini cama koydurabilir, ağzını açtırabilirsin. Sicili de unutma.', 'Tek işarete güvenme. İki güçlü işaret gördün mü kırmızı kolu çek. Karar senin.'], hedef: () => KOL3(0), bitti: g2 },
    { ad: 'Feneri al, servis kapısından çık, ikmal sandığını aç', yer: [1.8, 15], soz: () => [son(1) === 'al' ? 'İçeri mi aldın? İnşallah pişman olmayız. Gece gözün üstünde olsun.' : son(1) === 'hucre' ? 'Hücre akıllıca. Sabaha dişini gösterir.' : 'Gördün mü yüzünü? Hepsi öyle gülümser.', 'Bir iş daha var. İkmali binanın yanına bırakıyorlar. Fenerini yak, peşimden gel.', 'Her gün dışarıda işin olacak: sandık, kopan tel, atan sigorta. Arkada kamyon, konteyner, çadır var, aramaya değer. Köpeğin adı Paşa, aç bırakma.'], gir() { (E.S.is || []).forEach(q => { q.gizli = 0; }); }, hedef: () => { const q = isler()[0], k = q && Yapi.at(Dunya.O.x, Dunya.O.z); return !q ? null : k === '.' || k === 'D' ? C3(q.x, .5, q.z) : tah3(); }, bitti: () => !isler().length },
    { ad: 'Tahsin\'i dinle', soz: () => ['Dinle şimdi, bu önemli. Geri çevirdiğin bazen gitmez, binanın çevresinde dolanır.', 'Servis kapısını hep sürgülü tut. Zorlarsa kapıya dayan, bırakma. Yakalarsa feneri yüzüne tut, ışığa dayanamaz.', 'Fener aküyü yer. Akü biterse koridorun sonundaki jeneratörü çevir. Gerisi masadaki el kitabında.', 'Ben üç gündür uyumadım. Kapı senin evlat.'], bitti: sus }
  ];
  let eS = -1, eL = [], eT = 0, eK = 0, eSon = null;
  const tahsin = t => { eSon = t; say('Tahsin: ' + t, null, 'tah'); const ms = Snd.voice({ ses: 'tahsin', tells: {} }, t) || 900; if (Dunya.rehber) Dunya.konusan(Dunya.rehber, ms); upd(); };
  function egtBit() { E.S.egt = -1; eS = -1; eL = []; (E.S.is || []).forEach(q => { q.gizli = 0; }); setCareer({ egt: 1 }); const b = $('.gec'); if (b) b.hidden = true; if (Dunya.rehber) Dunya.rehberYuru(10.2, 17, () => Dunya.rehberBit()); if (!Dunya.P && !E.S.decided) Dunya.gel(E.cur(), !!Object.keys(E.S.seen).length, true); save(); }
  setInterval(() => { const S = E.S; if (!S || !uc() || S.mode || !(S.egt >= 0) || !$('.d3') || document.hidden || !sheet.hidden || $('.over') || sic) return; const A = EGT[S.egt]; if (!A || S.day !== 1) return egtBit();
    if (eS !== S.egt) { eS = S.egt; eL = A.soz(); eT = .5; eK = 0; if (A.yer) Dunya.rehberYuru(...A.yer); if (A.gir) A.gir(); }
    eT -= .1; if (Snd.mesgul() || bekleyen) { eT = Math.max(eT, .35); return; } if (eL.length && eT <= 0) { const t = eL.shift(); tahsin(t); eT = .5; return; } if (eT <= 0) eSon = null;
    if (!eL.length && eT <= 1 && A.bitti()) { if (++eK > (A.sur || 2)) { S.egt++; save(); if (S.egt >= EGT.length) egtBit(); } } else eK = 0; }, 100);

  const gorev = () => { const S = E.S, Y = Dunya.Y, P = Dunya.P; if (atk) return 'Kepengi indir!'; if (egtVar()) return EGT[S.egt].ad; if (S.mode) return ''; if (S.guc <= 0) return 'Akü bitti. Jeneratör odasına koş, kolu çevir';
    if (Y && Y.dur === 'av') return 'Seni gördü. Kaç ya da feneri yüzüne tut'; if (Y && Y.dur === 'kapi' && !Y.yol.length) return S.kapi ? `Servis kapısını zorluyor. Koş, kapıya dayan. Sürgü yüzde ${Math.ceil(S.kapiCan ?? 100)}` : 'Servis kapısı açık. Koş, kapat'; if (Y && Y.dur === 'ic') return 'İçeride biri var'; if (S.kapiCan < 55 && !disarida()) return 'Sürgü gevşedi. Servis kapısını onar'; if (!S.kapi && !disarida() && (Y || S.stats.caught)) return 'Servis kapısı açık kaldı';
    if (S.decided) return P ? '' : S.idx + 1 < S.queue.length ? (isler().length && !disarida() ? 'Sıradakini çağır ya da servis kapısından dışarı çık' : disarida() ? 'Avluyu ara, işin bitince gişeye dön' : 'Mikrofona bak, sıradakini çağır') : 'Mikrofona bak, kepengi indir'; if (Dunya.cizgide()) return E.isVar('sigorta') ? 'Avlu karanlık. Projektörün sigortası atmış' : S.day === 1 && S.idx === 0 ? 'Masadaki mikrofona bak, cama çağır' : 'Dürbünle incele ya da mikrofondan çağır';
    if (Dunya.camda()) { const n = Object.keys(S.seen).length; return !S.seen['soru:kim'] ? 'Yüzüne bak, konuş' : S.day === 1 && S.idx < 2 && !S.seen.sicil ? 'Koridordan arşive git, sicil dolabını aç' : n < 5 ? 'Mor ışık, Geiger, el, ağız: işaret ara' : 'Sağdaki kollardan birini çek'; } return 'Avludan biri geliyor'; };
  const yazT = (el, t) => { if (el && el.textContent !== t) el.textContent = t; };
  let atT = 0, saT = 0; const ortamSes = () => { const O = Dunya.O, d = disarida(), t = performance.now() / 1000, u = (x, z) => Math.hypot(Yapi.c(x) - O.x, Yapi.c(z) - O.z); Snd.disari(d ? 1 : 0); if (!sheet.hidden) return; if (t > atT) { atT = t + .5; const v = 1 - u(9.2, 24.6) / 9; if (v > 0) Snd.play('cit', v * .6); } if (t > saT) { saT = t + 2.85; const v = 1 - u(6.3, 23) / 11; if (v > 0 && d) Snd.play('salinc', v); } };
  const kanca3 = {
    kare() { isaretle(); ortamSes(); const e = $('.perde'); if (e && !e.classList.contains('ac') && Dunya.hazir) { e.classList.add('ac'); setTimeout(() => e.remove(), 900); } },
    dur: () => !sheet.hidden || !!$('.over') || !!sic, sonraki: () => E.S.idx + 1 < E.S.queue.length ? 'Sıradakini çağır' : 'Kepengi indir',
    gosterge(s, f) { const b = $('.kul'); if (!b) return; const t = s ? s.ad() : ''; yazT(b, t); b.disabled = !t; b.style.setProperty('--f', f); $('.nis').classList.toggle('var', !!t); yazT($('.gorev'), gorev()); const S = E.S, a = $('.akk'), g = Math.ceil(S.guc ?? 100); if (a.dataset.g !== g + '') { a.dataset.g = g; a.innerHTML = aku(); } $('.maske').hidden = !(Dunya.O.alet === 'durbun' && Dunya.O.acik); if ((Dunya.O.yurudu || 0) > 2 || Dunya.camda() || (egtVar() && S.egt > 1)) $('.ogren').hidden = true; },
    etk(id) { const S = E.S; Snd.init(); if (busy || atk || sic) return; if (id === 'rehber') { const A = egtVar() && EGT[S.egt]; if (A && eS === S.egt && sus()) { const L = A.soz(); tahsin(L[L.length - 1]); eT = 1.5; } return; } if (id.startsWith('is:')) { const q = S.is[+id.slice(3)], t = E.isYap(+id.slice(3)); if (!t) return; Snd.play({ sandik: 'devrildi', tel: 'kapiAc', sigorta: 'salter' }[q.t]); Snd.buzz([30, 40, 60]); say(t, null, 'ok'); upd(); return save(); } if (id.startsWith('ara:')) { const i = +id.slice(4), q = S.ara[i], r = E.araYap(i); if (!r) return; if (r.not !== undefined) { learn('n', r.not); Snd.play('paper'); const n = D.NOTLAR[r.not]; open(`<h2>${n.t}</h2><div class="fax el">${n.x.map(t => `<p>${t}</p>`).join('')}</div><p>Yavuz'un notları ${career().n.length}/${D.NOTLAR.length}. Bulduklarını Dosyalar'da yeniden okursun.</p>${btn('shut', 'Cebine koy', 'go')}`); } else { Snd.play(r.kotu ? 'dread' : 'devrildi', .5); Snd.buzz(r.kotu ? [60, 40, 120] : 30); say(r.t, null, r.kotu ? 'no' : 'ok'); } upd(); return save(); } if (id === 'kopek') { const t = E.besle(); if (t) { Snd.play('havla', .35); say(t, null, 'ok'); } else { Snd.play('soluk'); say('Paşa boş ellerini kokladı. Ona verecek erzağın yok.'); } upd(); return save(); }
      if (id === 'kapi') { if (S.kapiCan < 55) { S.kapiCan = 100; Snd.play('surgu'); duy('Sürgü sağlam'); } else { S.kapi = !S.kapi; Snd.play(S.kapi ? 'kapiIn' : 'kapiAc'); if (S.kapi) setTimeout(() => Snd.play('surgu'), 420); Snd.buzz(S.kapi ? 60 : 25); } return save(); }
      if (id.startsWith('sakin:')) { const r = S.residents.find(x => x.id === +id.slice(6)); if (!r) return; const t = E.talk(r.id); say(`${r.first}: ${t}`); Snd.voice({ key: r.key, sex: r.sex, voice: r.voice === undefined ? r.id * 13 : r.voice, age: r.age || 40, tells: {} }, t); return upd(); }
      ({ kisi() { asking = true; Snd.play('tap'); upd(); }, yolla() { asking = false; S.cam = null; Dunya.geri(); Snd.play('click'); upd(); }, mik() { if (Dunya.cizgide()) { S.cam = S.idx; Dunya.cagir(); Snd.play('hoparlor'); save(); } else { Snd.play('hoparlor'); next(); } }, ret: () => decide('ret'), al: () => decide('al'), hucre: () => decide('hucre'), kitap: book, tel: phone, sicil: () => tool('sicil'),
        kam() { Snd.play('parazit'); duy(['Kamera: avlu', 'Kamera: arka avlu', 'Kamera: koridor', 'Kamera: sığınak'][Dunya.kam()]); }, jen() {} })[id](); },
    yakalandi(art) { if (!$('.d3') || !uc() || sic) return; const k = E.yakala(); asking = false; say(`Seni yakaladı. Yüzünü kokladı, ${k === 'su' ? '2 su' : '2 erzak'} döküp karanlığa karıştı. Akıl 12 azaldı.`, null, 'no'); save(); sicrama(art); },
    olay(k) { const S = E.S, p = E.cur(); if (!$('.d3') || !uc()) return;
      if (k === 'cizgi') { sozSonu(() => { if (E.cur() !== p || E.S.decided || Object.keys(E.S.seen).some(q => q.startsWith('soru:'))) return; say(`"${p.greet}"`, 'soru'); konus(p, p.greet); upd(); }); if (E.hirla(p)) setTimeout(() => { Snd.play('hirla', .5); duy('Paşa hırlıyor'); }, 900); if (E.late()) duy('Mesai bitti ama biri kepenge geldi'); upd(); } if (k === 'cam') Snd.play('knock');
      if (k === 'basladi') { say('Geri çevirdiğin gitmedi. Binanın çevresinde dolanıyor. Servis kapısını kapalı tut. Feneri yüzüne tutarsan kaçar.', null, 'no'); upd(); }
      if (k === 'kirildi') { say('Sürgü koptu, kapı açıldı. İçeride.', null, 'no'); Snd.buzz([200, 60, 200]); upd(); } if (k === 'havladi') duy('Paşa havlıyor, arkada biri var'); if (k === 'vurdu') duy('Servis kapısı zorlanıyor');
      if (k === 'iceride') { duy('Servis kapısından girdi'); Snd.buzz([60, 60, 60]); } if (k === 'vurdu') Snd.buzz([80, 200, 80]); if (k === 'gitti') duy('Adımlar uzaklaştı'); if (k === 'kacti') { duy('Işıktan kaçtı'); Snd.buzz(80); } if (k === 'gordu') Snd.buzz([40, 40, 40, 40, 160]); if (k === 'kaybetti') duy('İzini kaybetti'); if (k === 'az') duy('Akü azaldı');
      if (k === 'bitti') { Snd.play('sonuk'); $('.alet').innerHTML = aletler(); say('Akü bitti. Işıklar ve fener söndü. Jeneratör koridorun sonunda.', null, 'no'); upd(); } },
    alet(dt) { // elindeki aletle karşındakine bakmak
      if (!$('.olc') || !uc()) return;
      const S = E.S, O = Dunya.O, p = E.cur(), h = Dunya.hedefler(), T = E.tune(), o = $('.olc'); let yazi = '', d = 99, iyi = false; const k = O.alet; O.olcum = .2;
      const kul = () => { if (S.seen[k]) return S.seen[k]; bakSure += dt; if (bakSure < .3) return null; const r = E.inspect(k); if (r.error) { if (hata3 !== k) { hata3 = k; duy(r.error); } return null; } Snd.play(k === 'uv' ? 'uv' : 'click'); $('.hud').innerHTML = hud(); $('.alet').innerHTML = aletler(); save(); return r; };
      const son3 = (r, gerek) => { tut += dt; if (tut < gerek || r.told) return; r.told = 1; if (r.kind || (k === 'geiger' && (r.v < .1 || r.v > 3))) { if (r.kind === 'veins') Snd.play('dread'); mark(k, r.text); } else { say(r.text, k); Snd.play('tap'); upd(); } };
      if (!O.acik || S.decided || atk || !h || !p) { tut = 0; o.hidden = k !== 'geiger' || !O.acik; if (!o.hidden) yazT(o, '0,20 µSv'); return; }
      if (k === 'uv' && Dunya.camda()) { d = Dunya.nisan(h.bas, 3); if (d < .24) { const r = kul(); if (r) { son3(r, r.kind ? T.hold : 1.3); yazi = r.told ? '' : 'Işığı yüzünde tut'; iyi = true; } } }
      if (k === 'geiger') { const c = Dunya.camda() ? Math.max(0, Math.min(1, 1.5 - Dunya.nisan(h.gogus, 3) / (T.probe * .7))) : 0; let v = .2; if (c > 0) { const r = kul(); if (r) { v = .2 + (r.v - .2) * c; if (c > .85) { son3(r, T.probeHold); iyi = true; } } } v = Math.max(0, v * (.85 + Math.random() * .3)); O.olcum = v; olcek3 -= dt; if (olcek3 < 0) { olcek3 = .1; yazT(o, v.toFixed(2).replace('.', ',') + ' µSv'); if (Math.random() < (v < .1 ? .015 : v > 3 ? .95 : .12 + v * .4)) Snd.play('click'); } }
      if (k === 'durbun') { if (Dunya.cizgide()) { const z = .34 * T.zone, r0 = Math.min(Dunya.nisan(h.bas), Dunya.nisan(h.gogus), Dunya.nisan(h.diz)), r = S.seen.durbun || (r0 < .6 ? kul() : null); if (r) { const q = { breath: h.bas, shadow: h.golge, knees: h.diz, limp: h.diz, kol: h.gogus, still: h.gogus, cough: h.bas }[r.kind]; if (r.kind ? q && Dunya.nisan(q) < z : r0 < .5) { son3(r, r.kind ? T.hold + .5 : 2.6); iyi = true; } yazi = r.told ? '' : r.kind && !iyi ? 'Soluğuna, gölgesine, kollarına, dizlerine bak' : 'Bakışını sabit tut'; } } else yazi = Dunya.camda() ? 'Dürbün için çizgiye gönder' : ''; }
      if (!iyi) tut = 0; if (k !== 'geiger') yazT(o, yazi); o.hidden = k === 'geiger' ? false : !yazi; },
  };
  function decide3(w, who, r) { const S = E.S, mon = w === 'ret' && who.mimic && who.key !== 'adsiz'; asking = false; closeOver(); Snd.play(w === 'al' ? 'stampA' : 'stampR'); Snd.buzz(w === 'al' ? [30, 60, 30] : 45); if (mon) setTimeout(() => Snd.play('dread'), 250); Dunya.karar(w, mon); say(r.line); if (mon) say('Taklitçiydi. Gerçek yüzü buydu.', null, 'ok'); if (w === 'ret' && !who.mimic) say('Yüzü hiç değişmedi. İnsandı.', null, 'no'); upd(); pins(); }
  function attack3() { const p = E.cur(), sn = E.tune().attack; asking = false; closeOver(); say('Baktığını fark etti.', null, 'no'); Snd.play('dread'); Snd.buzz([60, 40, 60, 40, 200]); Dunya.saldir(sn); upd(); setTimeout(() => { if (atk && E.cur() === p) attackDone3(false); }, sakin ? 5200 : sn * 1000); }
  function attackDone3(ok) { atk = 0; const p = E.cur(), r = E.attackEnd(ok); if (r.pts) r.line += ` +${r.pts}`; E.S.decided = true; Snd.play(ok ? 'kapiIn' : 'ciglik'); Dunya.saldirBitti(ok); say(r.line, null, ok ? 'ok' : 'no'); if (!ok) sicrama(p.art); upd(); pins(); }

  /* ---------- hızlı nöbet ---------- */
  function startQuick(daily) { atk = 0; busy = false; gun3 = null; E.quick(daily ? today() : (Math.random() * 2 ** 31) | 0, daily); nextQuick(); }
  function nextQuick() {
    const S = E.S; if (S.bitti) return endQuick();
    const news = E.quickNext(), p = E.cur(); S.log = []; S.decided = false; asking = false; qLeft = S.sure;
    if (S.n === 1) say('Süre dolmadan karar ver. Üç hata hakkın var. Üst üste üç doğru puanı katlar.', null, 'coach');
    if (news) say(news, null, 'coach'); say(`"${p.greet}"`, 'soru'); gate(true); konus(p, p.greet);
  }
  function afterQuick(r, w) {
    const S = E.S; S.decided = true; closeOver(); shut(); asking = false;
    if (uc()) { const m = E.cur().mimic; if (Dunya.P) Dunya.karar(w === 'al' && !m ? 'al' : 'ret', m); if (m) Snd.play('dread'); }
    else if (E.cur().mimic) { monster().classList.add('mon'); Snd.play('dread'); }
    Snd.play(r.ok ? 'stampA' : 'stampR'); Snd.buzz(r.ok ? 30 : [120, 60, 120]); say(r.line + (r.pts ? ` +${r.pts}` : ''), null, r.ok ? 'ok' : 'no'); upd();
  }
  function endQuick() {
    const S = E.S, c = career(), rec = S.skor > c.rekor, first = S.daily && !(c.gun && c.gun.d === today());
    const o = {}; if (rec) o.rekor = S.skor; if (first) o.gun = { d: today(), s: S.skor }; setCareer(o); S.phase = 'hizliSon';
    const gain = earn(Math.round(S.skor / 40));
    ekran(`<section class="page">${V3() ? sahne('kepenk') : ''}<h2>${S.daily ? 'Günün nöbeti' : 'Hızlı nöbet'}</h2><p class="big">${S.skor}</p><p>${rec ? 'Yeni rekor.' : `Rekorun ${career().rekor}. ${career().rekor - S.skor} puan eksik kaldı.`}${S.daily ? (first ? ' Bugünün puanı kaydedildi.' : ` Bugünün kayıtlı puanı ${career().gun.s}, ilk deneme sayılır.`) + ' Yarın kapıda başkaları olacak.' : ''}</p>
      <div class="list"><div><span>Doğru karar</span><span>${S.dogru}</span></div><div><span>En uzun seri</span><span>${S.enSeri}</span></div></div>${gain}
      <div class="push">${btn(S.daily ? 'daily' : 'quick', 'Bir daha', 'go')}${btn('copy', 'Sonucu kopyala')}${btn('title', 'Ana ekran')}</div></section>`);
  }
  let last = performance.now();
  setInterval(() => { const n = performance.now(), dt = Math.min(.5, (n - last) / 1000); last = n; const S = E.S;
    if (!S || !S.mode || S.phase !== 'gise' || S.decided || atk || bekliyor || durdu || document.hidden || $('.perde') || !$('.time')) return;
    const w = Math.ceil(qLeft); qLeft -= dt; const b = $('.time'); b.firstChild.style.transform = `scaleX(${Math.max(0, qLeft / S.sure)})`; b.classList.toggle('hot', qLeft < 8);
    if (qLeft < 8 && Math.ceil(qLeft) !== w) Snd.play('click');
    if (qLeft <= 0) afterQuick(E.quickDecide(null)); }, 100);

  function decide(w) {
    if (busy || atk || E.S.decided) return; const S = E.S; closeOver();
    if (S.mode) return afterQuick(E.quickDecide(w, Math.max(0, Math.round(qLeft))), w);
    const who = E.cur();
    const r = E.decide(w);
    if (r.error) { say(r.error); return upd(); }
    S.decided = true; if (uc()) return decide3(w, who, r);
    busy = true;
    Snd.play(w === 'al' ? 'stampA' : 'stampR'); Snd.buzz(w === 'al' ? [30, 60, 30] : 45);
    $('.scene').insertAdjacentHTML('beforeend', `<div class="stamp ${w}">${{ al: 'Kabul', ret: 'Ret', hucre: 'Hücre' }[w]}</div>`);
    const show1 = w === 'ret' && who.mimic && who.key !== 'adsiz';
    if (show1) { monster().classList.add('mon'); Snd.play('dread'); }
    say(r.line); if (show1) say('Taklitçiydi. Gerçek yüzü buydu.', null, 'ok'); if (w === 'ret' && !who.mimic) say('Yüzü hiç değişmedi. İnsandı.', null, 'no'); $('.hud').innerHTML = hud(); $('.log').innerHTML = logHTML(); bottom(); $('.dock').innerHTML = ''; save();
    setTimeout(() => { const s = $('.stamp'); if (s) s.remove(); const h = $('.who'); if (h) { h.classList.remove('in'); h.classList.add('out'); if (w === 'al') h.classList.add('gir'); } busy = false; if (S.phase === 'gise' && $('.dock')) $('.dock').innerHTML = dock(); }, 950);
  }
  function next() { const S = E.S; if (S.mode) return nextQuick(); S.decided = false; E.next(); save(); if (S.phase === 'gise') arrive(); else { if (S.phase === 'olay') Snd.play('dread'); show(); } }

  /* ---------- akşam ---------- */
  function rapor() {
    const S = E.S, W = { al: 'içeri alındı', ret: 'geri çevrildi', kaldi: 'dışarıda kaldı', hucre: 'hücrede' };
    const fate = r => r.what === 'al' ? (r.fine ? 'Eksik evrak, 6 kupon ceza' : 'Sabah belli olur') : r.what === 'hucre' ? 'Sabah belli olur' : r.mimic ? 'Tel örgüde boş bir deri bulundu' : 'Sabaha karşı sesi kesildi. İnsandı.';
    const c = D.CALL102[S.day];
    ekran(`<section class="page">${V3() ? sahne('kepenk') : ''}<h2>Kepenk indi</h2><div class="list">${S.results.map(r => `<div><span>${esc(r.name)}<br><small>${W[r.what]}</small></span><span class="${!r.mimic && (r.what === 'ret' || r.what === 'kaldi') ? 'bad' : ''}">${fate(r)}</span></div>`).join('')}</div>
      ${S.kusursuz ? '<div class="radio"><p><b>Kusursuz nöbet.</b> 10 kupon ve 5 akıl ödül.</p></div>' : ''}${S.acikTel ? `<p class="bad">Tel örgü açık kaldı. Arkadan biri girmiş, 2 ${S.acikNe} eksik.</p>` : ''}<p>Maaş: ${S.pay} kupon.${S.dAkil ? ` Akıl ${S.dAkil > 0 ? '+' : ''}${S.dAkil}.` : ''}</p>
      ${c ? `<div class="radio"><p><b>Telefon çalıyor. Hat 102.</b></p><p>${c.t}</p><p>Rapor verirsen 3 su ve 3 erzak bırakacaklar.</p></div><div class="push"><p>Ona ne diyorsun?</p><div class="qs">${E.REPORT.map(t => btn('report:' + t, D.TOOLN[t])).join('')}${btn('report:', 'Ahizeyi kapat')}</div></div>`
        : `<div class="push">${btn('report:', 'Çatıya çık', 'go')}</div>`}</section>`);
    if (c) Snd.play('ring');
  }
  function siginak() {
    const S = E.S, n = E.need(), c = D.CALL102[S.day], P = E.PRICE;
    ekran(`<section class="page">${sahne('ranza', icer())}<h2>Sığınak</h2>${S.bye ? `<p>${c.bye}</p>` : ''}
      <div class="stock"><div class="${S.su < n.su ? 'low' : ''}">${Art.icon('su')}<b>${S.su}</b>Su, gece ${n.su}</div><div class="${S.erzak < n.erzak ? 'low' : ''}">${Art.icon('erzak')}<b>${S.erzak}</b>Erzak, gece ${n.erzak}</div><div class="${S.akil < 35 ? 'low' : ''}">${Art.icon('akil')}<b>${S.akil}</b>Akıl</div><div>${Art.icon('para')}<b>${S.para}</b>Kupon</div></div>
      <h3>Kantin otomatı</h3><div class="shop">${[['su', 'Su'], ['erzak', 'Erzak'], ['uv', 'UV pili'], ['kahve', 'Kahve, akıl +8']].map(([k, t]) => btn('buy:' + k, `${Art.icon(k)}${t}<b>${P[k]} kupon</b>`, '', S.para < P[k] ? 'disabled' : '')).join('')}</div>
      <h3>İçeridekiler (${S.residents.length}/${E.CAP})</h3>${S.residents.map(r => { const j = D.JOBS[r.job];
        return `<div class="res-row"><div class="ph">${mini(r.art)}</div><div><b>${esc(r.name)}</b><small>${r.key === 'adsiz' ? 'İnsan değil, bunu saklamıyor' : r.job}${j && r.key !== 'tahsin' ? '. ' + j.d : ''}</small>${S.checked[r.id] !== undefined ? `<small class="${S.checked[r.id] ? 'bad' : ''}">${S.checked[r.id] ? 'Mor ışıkta damarları parlıyor.' : 'Mor ışıkta temiz.'}</small>` : ''}</div>
        ${S.talked[r.id] ? `<p class="say">${esc(S.talked[r.id])}</p>` : ''}<div class="acts">${btn('talk:' + r.id, 'Konuş', '', S.talked[r.id] ? 'disabled' : '')}${btn('chk:' + r.id, 'Mor ışık', '', S.checked[r.id] !== undefined || (S.uvDebt || 0) >= 3 ? 'disabled' : '')}${btn('out:' + r.id, 'Dışarı at')}</div></div>`; }).join('') || '<p>Kimse yok.</p>'}
      <p>Burada kullandığın her mor ışık yarının şarjından düşer.</p><div class="radio"><p><b>Yarın</b></p><p>${D.TEASE[S.day] || ''}</p></div><div class="push">${btn('sleep', 'Işıkları söndür', 'go')}</div></section>`);
  }
  const keep = f => { const y = $('.page').scrollTop; f(); siginak(); $('.page').scrollTop = y; save(); };

  /* ---------- olay ---------- */
  function olay() {
    const S = E.S, v = S.ev; learn('e', v.k); const e = D.EVENTS[v.k], cast = v.k === 'ayna' ? [D.SEN] : (v.cast || []).map(id => (S.residents.find(r => r.id === id) || {}).art).filter(Boolean);
    const N = { su: 'su', erzak: 'erzak', akil: 'akıl', para: 'kupon' }, fx = v.res ? Object.entries(v.res.fx).filter(([k]) => N[k]) : [];
    ekran(`<section class="page">${sahne(v.k === 'canta' ? 'bavul' : e.art, cast)}<h2>${e.t}</h2>${v.res ? `<p>${esc(v.res.t)}</p>${fx.length ? `<div class="fx">${fx.map(([k, n]) => `<span class="${n < 0 ? 'bad' : ''}">${Art.icon(k)}${n > 0 ? '+' : '−'}${Math.abs(n)} ${N[k]}</span>`).join('')}</div>` : ''}<div class="push">${btn('evend', v.back === 'gise' ? 'Gişeye dön' : 'Uyumaya çalış', 'go')}</div>`
      : `<p>${esc(v.intro || (v.intro = E.fill(e.x)))}</p><div class="push opts">${e.o.map((o, i) => { const ok = E.canPick(o); return btn('ev:' + i, o.l + (!ok && o.need ? ` (${o.need.join(' ya da ')} yok)` : !ok && (o.cost || o.cost3 || o.uv) ? ' (yetmiyor)' : ''), '', ok ? '' : 'disabled'); }).join('')}</div>`}</section>`);
  }

  /* ---------- final ---------- */
  function radio() {
    const f = E.finale(), A = ['Sektör-12, burası Şahin-1. Dört dakikaya üzerinizdeyim. Kaç kişisiniz?', 'Sektör-12, burası Şahin-1. Dört dakikaya üzerinizdeyim. Kaç kişisiniz içeride?'], B = ['Kırlangıç. Lambayı görmem lazım.', 'Serçe. Lambayı yak. Lambayı yak.'];
    const o = f.realFirst ? [0, 1] : [1, 0];
    ekran(`<section class="page">${sahne('pist')}<h2>Çatı</h2><p>Hava karardı. Telsizde iki ses var. İkisi de aynı anda konuşuyor, sonra ikisi de susuyor.</p>
      ${o.map((i, n) => `<div class="radio"><b>${n ? 'İkinci' : 'Birinci'} ses</b><p>"${A[i]}"</p>${radioAsked ? `<p>"${B[i]}"</p>` : ''}${btn('lamp:' + n, 'Lambayı bu ses için yak')}</div>`).join('')}
      <div class="push">${radioAsked ? '' : btn('pass', 'Parolayı sor', 'go')}</div></section>`);
  }
  function roof() {
    const S = E.S, n = E.human().filter(r => r.key !== 'sen').length;
    ekran(`<section class="page">${sahne('heli')}<h2>Şahin-1</h2><p>Pervane külü savuruyor. Pilot kapıda, elinde mor ışık. Herkesi tek tek tarıyor. ${n ? `Arkanda ${n} kişi var.` : 'Arkanda kimse yok.'}</p>
      <p>Sıra sana geliyor. Işık eline değince damarların parlayacak. Bunu beş gündür biliyordun: soğuğu, aynayı, susan cihazları. Yalnızca adını koymamıştın.</p>
      <div class="push">${S.flags.twin ? btn('board:ver', `Adını geri ver: "${esc(S.name)} o. Onu götürün."`) : ''}${S.flags.kaset ? btn('board:kaset', 'Kaseti pilota ver, sen kal') : ''}${btn('board:kal', E.has('adsiz') ? 'Kapıyı kapat, Adsız ile kal' : 'Kapıyı kapat, gişede kal')}${btn('board:bin', 'Eldivenini tak, sıraya gir')}</div></section>`);
    Snd.play('heli');
  }
  function ending() {
    const S = E.S, e = D.ENDINGS[S.ending], got = store.get('s12-son') || [];
    const fresh = !got.includes(S.ending), gain = S.paid ? '' : earn(S.day * 15 + Math.max(0, S.stats.saved) * 10 + S.stats.caught * 8 + (fresh ? 100 : 0)); S.paid = 1;
    if (!got.includes(S.ending)) { got.push(S.ending); store.set('s12-son', got); }
    ekran(`<section class="page">${sahne(...({ akil: ['ayna'], dustu: ['ranza', icer()], bos: ['heli'], yolcu: ['heli'], devir: ['ayna'], iki: ['masa', [D.SEN]], yayin: ['heli'] }[S.ending] || ['pist']))}<h2>${e.t}</h2>${e.x.map(t => `<p>${t}</p>`).join('')}
      <div class="list"><div><span>Dayandığın gün</span><span>${S.day}</span></div><div><span>Kurtardığın insan</span><span>${Math.max(0, S.stats.saved)}</span></div><div><span>Kaybettiğin insan</span><span>${S.stats.lost}</span></div><div><span>Durdurduğun taklitçi</span><span>${S.stats.caught}</span></div><div><span>İçeri aldığın taklitçi</span><span>${S.stats.let}</span></div></div>${gain}
      <div class="push">${btn('new', 'Yeniden nöbet tut', 'go')}${btn('title', `Ana ekran, dosyalar ${got.length}/${Object.keys(D.ENDINGS).length}`)}</div></section>`);
    Snd.play('dread'); save();
  }
  function archive() { const c = career(), chip = (all, got, name) => `<div class="chips">${all.map(k => got.includes(k) ? `<span>${name(k)}</span>` : '<span class="no">Bilinmiyor</span>').join('')}</div>`, P = Object.keys(D.STORY), V = Object.keys(D.EVENTS);
    return `<h3>Kapıya gelenler ${c.k.length}/${P.length}</h3>${chip(P, c.k, k => ({ sen: 'Sen', anne1: 'Zeynep, ilk gelen', anne2: 'Zeynep, sonra gelen', tahsin2: 'Kapıdaki Tahsin' })[k] || D.STORY[k].first)}<h3>Yaşanan olaylar ${c.e.length}/${V.length}</h3>${chip(V, c.e, k => D.EVENTS[k].t)}`; }
  const files = () => { const got = store.get('s12-son') || []; open(`<h2>Dosyalar</h2><p>Ulaştığın sonlar burada açılır.</p><div class="files">${Object.entries(D.ENDINGS).map(([k, e]) => got.includes(k) ? `<div><b>${e.t}</b><p>${e.x[0]}</p></div>` : '<div class="no">Kapalı dosya</div>').join('')}</div>${archive()}<h3>Yavuz'un notları ${career().n.length}/${D.NOTLAR.length}</h3>${career().n.length ? career().n.slice().sort((a, b) => a - b).map(i => `<details><summary>${D.NOTLAR[i].t}</summary>${D.NOTLAR[i].x.map(t => `<p>${t}</p>`).join('')}</details>`).join('') : '<p>Arka avluda ve odalarda bulursun.</p>'}<h3>Emeği geçenler</h3><p class="kunye">Karakterler ve hareketleri: Microsoft Rocketbox, © 2020 Microsoft (MIT lisansı; dokular ve boyutlar değiştirildi). Seslendirme: Pocket TTS (Kyutai), Türkçe model kaanhgunay/pocket-tts-tr (CC BY 4.0). Örnek sesler: Kyutai tts-voices, VCTK (CC BY 4.0) ve LibriVox gönüllüleri; sesler yapay zekâ ile üretildi. Muayene yakın çekimleri: MakeHuman topluluğu (CC0). Giysiler: Mindfront, Elvaerwyn, Punkduck (CC BY 4.0, renkleri ve çözünürlükleri değiştirildi), toigo, cortu, janexx (CC0). Yüzey fotoğrafları: Poly Haven (CC0). Hareket kayıtları: mocap.cs.cmu.edu, Carnegie Mellon University. Lisans: creativecommons.org/licenses/by/4.0</p>${btn('shut', 'Kapat', 'go')}`); };

  function show() {
    const p = E.S.phase; closeSheet(); save();
    ({ intro, gise: () => gate(false), rapor, siginak, olay, final: radio, cati: roof, son: ending })[p]();
  }
  function durak(html) { open(html); durdu = true; }
  function open(html) { durdu = false; sheet.innerHTML = `<div class="sh" role="dialog" aria-modal="true">${html}</div>`; sheet.hidden = false; }
  function closeSheet() { durdu = false; sheet.hidden = true; sheet.innerHTML = ''; }
  const shut = closeSheet;

  /* ---------- kül ---------- */
  let ashId = 0;
  function ash() {
    cancelAnimationFrame(ashId); const c = $('.ash'); if (!c || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const x = c.getContext('2d'), w = (c.width = c.clientWidth / 1.9 | 0), h = (c.height = c.clientHeight / 1.9 | 0);
    const f = Array.from({ length: 34 }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() < .25 ? 2 : 1, v: .1 + Math.random() * .3, s: Math.random() * 6 }));
    const step = () => { if (!c.isConnected) return; x.clearRect(0, 0, w, h); x.fillStyle = '#6d7b6d'; for (const p of f) { p.y += p.v; p.s += .015; p.x += Math.sin(p.s) * .15; if (p.y > h) { p.y = -4; p.x = Math.random() * w; } x.fillRect(p.x | 0, p.y | 0, p.r, p.r); } ashId = requestAnimationFrame(step); };
    step();
  }
  setInterval(() => { if (E.S && E.S.akil < 35 && E.S.phase === 'gise' && $('.gate') && sheet.hidden && !document.hidden) Snd.play('heart'); }, 1900);

  /* ---------- dokunuşlar ---------- */
  const ACT = {
    don, kapi: kapiCek, isik() { isikYak(1); setTimeout(() => isikYak(0), 1500); }, kam(i) { kam = +i; kar = 1; Snd.play('parazit'); $('.dock').innerHTML = dock(); },
    sesle() { const r = E.sesle(kam); if (r === null) return duy(E.S.gez && E.S.gez.ses > 0 ? 'Hoparlör soğuyor' : 'Akü yetmiyor'); Snd.play('hoparlor', 0, .4); if (r) kar = 1; duy(r ? 'Sese geldi' : 'Hoparlör çaldı, gelen olmadı'); gezCiz(); },
    egtsec(_, b) { const v = b.getAttribute('aria-checked') === 'true'; setCareer({ egtKapat: v ? 1 : 0 }); b.setAttribute('aria-checked', String(!v)); }, egtgec() { egtBit(); yaziN = E.S.log.length; clearTimeout(yaziT); yaziT = 0; $('.log').innerHTML = ''; upd(); },
    quick() { startQuick(false); }, daily() { startQuick(true); }, quit() { E.S.bitti = 1; shut(); endQuick(); }, kepenk() { attackDone(true); },
    perk(k) { perkPick = k; const v = document.getElementById('ad').value; askName(); document.getElementById('ad').value = v; },
    copy(_, b) { const S = E.S, t = `Sektör-12 ${S.daily ? 'günün nöbeti' : 'hızlı nöbet'}: ${S.skor} puan, ${S.dogru} doğru karar, en uzun seri ${S.enSeri}`; const done = x => (b.textContent = x); try { navigator.clipboard.writeText(t).then(() => done('Kopyalandı'), () => done(t)); } catch (e) { done(t); } },
    yenile() { location.reload(); }, mola, ayarlar, nasil, cik() { shut(); save(); if (E.S.mode) { E.S.bitti = 1; return E.S.daily ? endQuick() : title(); } title(); }, sec(v) { const [k, q] = v.split('='); if (k === 'konusma') { Snd.konusma = q; Snd.voice({ ses: 'tahsin', tells: {} }, 'Kapı senin evlat.'); } else ayarla({ [k]: q === 'null' ? null : +q }); const y = sheet.firstChild.scrollTop; ayarlar(); sheet.firstChild.scrollTop = y; },
    title, new: askName, files, sound() { Snd.init(); Snd.toggle(); const g = $('.gate'); g ? ($('.hud').innerHTML = hud()) : title(); },
    resume() { const s = store.get('s12-kayit'); if (!s) return title(); gun3 = null; E.load(s); atk = 0; introPage = 0; show(); },
    start() { gun3 = null; const v = document.getElementById('ad').value.trim().replace(/\s+/g, ' ') || 'Deniz Arslan'; E.newGame(v, (Math.random() * 2 ** 31) | 0, rankOf(career().puan) ? perkPick : null); atk = 0; introPage = 0; radioAsked = false; if (V3() && egtIste()) { E.S.egt = 0; E.S.is.forEach(q => { q.gizli = 1; }); E.S.phase = 'gise'; E.S.log = []; return arrive(); } show(); },
    intro2() { introPage = 1; intro(); }, open() { E.S.phase = 'gise'; introPage = 0; arrive(); },
    kul() {}, al3(k) { const O = Dunya.O; if (O.alet === k) O.acik = !O.acik; else { O.alet = k; O.acik = true; } if (E.S.guc <= 0 && k === 'fener') O.acik = false; tut = bakSure = 0; hata3 = ''; Snd.play(k === 'fener' ? 'salter' : 'click'); $('.alet').innerHTML = aletler(); },
    tool, ask(k) { const p = E.cur(), r = E.inspect('soru', k); closeOver(); if (!r.again || uc()) say(r.text, 'soru'); konus(p, r.text); if (uc()) return upd(); if (QS.every(([q]) => E.S.seen['soru:' + q])) { asking = false; coach(); } upd(); },
    tools() { asking = false; coach(); upd(); }, call, dec: decide, next, close: closeOver, shut,
    self() { closeOver(); if (V3()) { over('<div class="close3 uvel"></div>'); Dunya.kendiEl().then(c => { c.className = 'res3'; const k = $('.close3'); if (k) k.append(c); }); } else over(Art.kendiEl()); say(E.S.flags.self ? 'Damarlar hâlâ parlıyor.' : 'Işık kendi elinde. Derinin altında damarlar dallanıyor, ışığa doğru kıpırdıyor. Karşındaki, camın ardından eline bakıyor.', 'uv'); E.S.flags.self = 1; Snd.play('uv'); Snd.play('dread'); Snd.buzz([80, 80, 200]); upd(); },
    report(t) { E.S.bye = !!t; E.report(t || null); show(); }, buy(k) { keep(() => { E.buy(k); Snd.play('tap'); }); }, talk(id) { keep(() => { const r = E.S.residents.find(x => x.id === +id); Snd.voice({ key: r.key, sex: r.sex, voice: r.voice === undefined ? r.id * 13 : r.voice, age: r.age || 40, tells: {} }, E.talk(+id)); }); },
    chk(id) { keep(() => { const m = E.checkUV(+id); Snd.play('uv'); if (m) Snd.play('dread'); }); },
    out(id) { const r = E.S.residents.find(x => x.id === +id); open(`<h2>Dışarı at</h2><p>${esc(r.name)} gece dışarıda kalacak. Geri alamazsın.</p>${btn('expel:' + id, 'Kapıyı aç ve çıkar', 'go')}${btn('shut', 'Vazgeç')}`); },
    expel(id) { const r = E.expel(+id); Snd.play('stampR'); if (E.S.phase === 'son') return show(); open(`<h2>${r.mimic ? 'Haklıydın' : 'Yanıldın'}</h2><p>${r.mimic ? 'Kapının önünde durdu. Yüzü yavaşça gevşedi, sonra başka birinin yüzü oldu.' : 'Kapıya bir saat vurdu. Sesi hep aynıydı, hep insandı. Akıl 12 azaldı.'}</p>${btn('shut', 'Kapat', 'go')}`); siginak(); save(); },
    sleep() { const S = E.S; if (S.geceOlay !== S.day) { S.geceOlay = S.day; if (E.startEvent('gece')) { Snd.play('dread'); return show(); } } E.sleep(); introPage = 0; show(); },
    ev(i) { if (!E.chooseEvent(+i)) return; Snd.play('tap'); Snd.buzz(40); show(); },
    evend() { const night = E.S.ev.back === 'siginak', kavga = E.S.ev.k === 'kavga'; E.endEvent(); const S = E.S;
      if (S.phase === 'gise') return arrive();
      if (night && S.phase === 'siginak' && !(kavga && S.residents.some(r => r.mimic && S.checked[r.id]))) { E.sleep(); introPage = 0; }
      show(); },
    extra() { const x = D.STORY[E.cur().key].extra; closeOver(); E.S.flags[x.flag] = 1; say(x.text.replace('{ad}', E.S.name), x.icon); Snd.play('paper'); if (x.flag !== 'fal') Snd.play('dread'); upd(); },
    pass() { radioAsked = true; radio(); }, lamp(i) { E.lamp(+i); show(); }, board(w) { E.board(w); show(); },
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); Snd.init(); if (!b || b.disabled) { if (e.target === sheet) shut(); return; } const i = b.dataset.a.indexOf(':'), k = i < 0 ? b.dataset.a : b.dataset.a.slice(0, i); if ((busy || sic) && k !== 'sound') return; if (e.detail > 0 && k === 'isik') return; if (e.detail > 0 && !uc() && (k === 'kepenk' || b.closest('.lever'))) { nudge(); return; } ACT[k](i < 0 ? undefined : b.dataset.a.slice(i + 1), b); });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'ad') ACT.start(); if (e.key === 'Escape') { if (sheet.hidden && oyunda()) mola(); else shut(); } });
  document.addEventListener('click', e => { const m = e.target.closest('[data-m]'); if (m) pickDoc(m); });
  document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset && e.target.dataset.m) { e.preventDefault(); pickDoc(e.target); } });

  /* ---------- kol ve kepenk: karar parmakla çekilir ---------- */
  let pull = null;
  const nudge = () => { const k = $('.knob'); if (k) { k.classList.remove('nudge'); void k.offsetWidth; k.classList.add('nudge'); } };
  const shutter = f => { let s = $('.shut'); if (f <= 0) { if (s) s.remove(); return; } if (!s) { $('.win').insertAdjacentHTML('beforeend', '<div class="shut hand"></div>'); s = $('.shut'); } s.style.transform = `translateY(${Math.round((Math.min(1, f) - 1) * 100)}%)`; };
  document.addEventListener('pointerdown', e => {
    if (uc()) return; if (atk) { pull = { atk: 1, y: e.clientY, f: 0 }; return; }
    const L = e.target.closest('.lever'); if (!L || busy || E.S.decided) return; pull = { L, k: L.querySelector('.knob'), x: e.clientX, w: L.clientWidth / 2 - 34, f: 0 }; closeOver();
  });
  document.addEventListener('pointermove', e => {
    if (!pull) return;
    if (pull.atk) { pull.f = (e.clientY - pull.y) / 170; if (atk) shutter(pull.f); if (pull.f >= 1 && atk) { pull = null; shutter(0); attackDone(true); } return; }
    const was = Math.abs(pull.f) * 6 | 0; pull.f = Math.max(-1, Math.min(1, (e.clientX - pull.x) / pull.w)); pull.k.style.transform = `translateX(${Math.round(pull.f * pull.w)}px)`; if ((Math.abs(pull.f) * 6 | 0) !== was) Snd.play('click');
    shutter(-pull.f * .8); const sc = $('.scene'); if (sc) sc.classList.toggle('green', pull.f > .35); pull.L.classList.toggle('armed', Math.abs(pull.f) > .85);
  });
  const letGo = e => { if (!pull) return; const q = pull; pull = null; if ($('.scene')) { shutter(0); $('.scene').classList.remove('green'); } if (q.atk) return;
    if (e.type === 'pointerup' && Math.abs(q.f) > .85) return decide(q.f < 0 ? 'ret' : 'al'); q.k.style.transform = ''; q.L.classList.remove('armed'); };
  document.addEventListener('pointerup', letGo); document.addEventListener('pointercancel', letGo);
  document.addEventListener('pointerdown', e => { const b = e.target.closest('.kul'); if (b && !b.disabled) { Snd.init(); try { b.setPointerCapture(e.pointerId); } catch (_) {} Dunya.bas(true); } });
  for (const k of ['pointerup', 'pointercancel']) document.addEventListener(k, e => { if (e.target.closest && e.target.closest('.kul')) Dunya.bas(false); });
  document.addEventListener('click', e => { if (e.detail === 0 && e.target.closest('.kul')) { Dunya.bas(true); setTimeout(() => Dunya.bas(false), 900); } });
  addEventListener('resize', () => { if (!uc()) pano(); if ($('.ash')) ash(); });
  // telefon kilitlenince ya da başka uygulamaya geçince: kaydet, sustur, duraklat
  document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); if (oyunda() && sheet.hidden && !E.S.decided) mola(); } Snd.gizle(document.hidden); });
  // tarayıcı ekran kartını elinden alırsa oyun donmuş görünmesin
  if (V3()) Dunya.koptu = () => { save(); atk = 0; durak(`<h2>Görüntü koptu</h2><p>Telefon oyunun görüntüsünü kapattı. ${E.S && E.S.mode ? 'Bu hızlı nöbet yarım kaldı.' : 'Oyunun kayıtlı, sayfa yenilenince Devam et ile sürer.'}</p>${btn('yenile', 'Sayfayı yenile', 'go')}`); };
  title();
}
