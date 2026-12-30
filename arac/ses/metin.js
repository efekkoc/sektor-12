const P=require('path').join(__dirname,'../../www/');
const D=require(P+'data.js'),fs=require('fs');
const temiz=t=>{t=String(t).replace(/\([^)]*\)/g,' ');if(/"/.test(t)&&/^\s*"/.test(t))t=(t.match(/"[^"]*"/g)||[]).join(' ');return t.replace(/["“”]/g,'').replace(/…/g,'...').replace(/\s+/g,' ').trim();};
const O={},ek=(v,t)=>{t=temiz(t);if(t)(O[v]=O[v]||new Set()).add(t);};
const SES={elif:'elif',anne1:'zeynep',anne2:'zeynep',kemal:'kemal',selim:'selim',nermin:'nermin',tahsin2:'tahsin',sen:'sen',postaci:'postaci',derya:'derya',tolga:'tolga',rifat:'rifat',mubeccel:'mubeccel',can:'ikiz',cem:'ikiz',adsiz:'adsiz'};
for(const k in D.STORY){const s=D.STORY[k];ek(SES[k],s.greet);for(const q in s.q)ek(SES[k],s.q[q].replace('@. ',''));if(s.nick)ek(SES[k],s.nick);}
for(const k in D.TALK)(D.TALK[k]||[]).forEach(t=>t&&ek(SES[k]||k,t));
ek('elif','O annem değil. Bana Elif\'im dedi. Annem bana Serçe der. Lütfen ona söyleme.');ek('elif','Annem geldi! Sana demiştim, ışığa gelir diye.');ek('elif','Annem bana Serçe der.');
const ui=fs.readFileSync(P+'ui.js','utf8'),a=ui.indexOf('const EGT = ['),b=ui.indexOf('let eS = -1'),E=ui.slice(a,b);
for(const m of E.matchAll(/soz: \(\) => \[(.*?)\](?=, (?:hedef|gir|bitti))/g))for(const s of m[1].matchAll(/'((?:[^'\\]|\\.)*)'/g)){const t=s[1].replace(/\\'/g,"'");if(t.length>7&&/[.!?]$/.test(t))ek('tahsin',t);}
ek('tahsin','Kapı senin evlat.');
for(const t of['101. Ses eşleşiyor. Eşleşiyor. İçeri al.','101, Nermin. Çocuk sesi... Kayıttakiyle aynı. İçeri al onu, donmasın.','101, Nermin. Dinledim... Kayıttaki sese benziyor ama aynı değil. Dikkatli ol.','101, Nermin. Ses, kayıttaki sesle aynı. Selam söyle.'])ek('nermin',t);
for(const t of['Yüz iki. Temiz o. İçeri al.','Yüz iki. Onu içeri alma, gönder gitsin.'])ek('t102',t);
const G={e1:'e',e2:'e',eo:'e',k1:'k',k2:'k',ko:'k'};
for(const v in G){const s=G[v];
 D.NAMES[s].forEach(n=>ek(v,n));D.LAST.forEach(n=>ek(v,n+'.'));[...D.NAMES.e,...D.NAMES.k].forEach(n=>ek(v,'adı '+n+'.'));
 for(let i=3;i<=21;i++)if(i!==12)ek(v,`S-${i} tarafından geldim.`);
 D.FAMILY.forEach(f=>ek(v,f[0].toLocaleUpperCase('tr')+f.slice(1)+' var,'));ek(v,'Başka kimsem yok.');ek(v,'İşimi iyi yapardım.');
 for(const j in D.JOBS){ek(v,j+'.');ek(v,D.JOBS[j].why);}[...D.GREET,...D.GREETM,...D.VOICE].forEach(t=>ek(v,t));
 ['Burası sıcak. Hepsi çok sıcak.','Uyuyorlar. Ben de uyuyorum. Gece uyunur.','bana garip bakıyor. Onu göndersene.','Yemek güzeldi.','dün gece hiç kıpırdamadı. Gözleri açıktı.','Kapı her açıldığında soluğumu tutuyorum.','Sağ ol. Bunu kimse yapmazdı.','Dışarıda ışığı görünce ağladım. İçeride de ağladım, kimse duymadı.','Helikopter gerçekten gelecek mi?','Bazen sana bakıyorum da, hiç uyumuyorsun.','Tavandaki ses borulardan, değil mi?'].forEach(t=>ek(v,t));}
const GN=["Burası sıcak. Hepsi çok sıcak.", "Uyuyorlar. Ben de uyuyorum. Gece uyunur.", "bana garip bakıyor. Onu göndersene.", "Yemek güzeldi.", "dün gece hiç kıpırdamadı. Gözleri açıktı.", "Kapı her açıldığında soluğumu tutuyorum.", "Sağ ol. Bunu kimse yapmazdı.", "Dışarıda ışığı görünce ağladım. İçeride de ağladım, kimse duymadı.", "Helikopter gerçekten gelecek mi?", "Bazen sana bakıyorum da, hiç uyumuyorsun.", "Tavandaki ses borulardan, değil mi?"];for(const v of['zeynep','tahsin','ikiz'])GN.forEach(t=>ek(v,t));ek('nermin',"Ağabeyimin parolasını getirdim: Kırlangıç. Gerçek Şahin-1 bunu bilir. Bir de... senin dosyana baktım,");ek('nermin',"Atanan görevli yolda kaybolmuş, gişeye hiç varmamış. Kayıt hatası olmalı.");
const J={};let n=0,h=0;for(const v in O){J[v]=[...O[v]];n+=J[v].length;h+=J[v].join('').length;console.log(v,J[v].length,J[v].join('').length);}console.log(n,h,'~sn',h/15|0);fs.writeFileSync('metin.json',JSON.stringify(J,null,1));
console.log(J.tahsin.join('\n'));
