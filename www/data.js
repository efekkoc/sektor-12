// Sektör-12 — bütün metinler ve içerik burada. Oyun mantığı engine.js, çizimler art.js, ekranlar ui.js.
const DATA = {
  NAMES: {
    e: ['Hasan','Murat','Cemal','Orhan','Yusuf','Kadir','Rıza','Bülent','Tuncay','İlhan','Sabri','Ferit','Halil','Nuri','Erdal','Levent'],
    k: ['Hatice','Sevgi','Nurten','Aysel','Gülay','Meral','Filiz','Emine','Songül','Perihan','Leyla','Serpil','Hülya','Figen','Nazan','Yıldız'],
  },
  LAST: ['Demir','Aydın','Koç','Şahin','Polat','Ergin','Tunç','Bayram','Çetin','Uslu','Kaplan','Erdem','Güneş','Öztürk','Sezer','Akın','Toprak','Işık','Durmaz','Yalçın'],
  // bonus: gece sığınağa ne katar
  JOBS: {
    'Doktor':       { b:'akil', n:4, d:'Akıl +4', why:'Revirde ilaç bitti. Belki burada işe yararım.' },
    'Hemşire':      { b:'akil', n:3, d:'Akıl +3', why:'Hastane tahliye edildi. Beni unuttular.' },
    'Aşçı':         { b:'erzak', n:2, d:'Erzak tasarrufu 2', why:'Lokantanın çatısı çöktü. Üç gündür yürüyorum.' },
    'Tesisatçı':    { b:'su', n:2, d:'Su tasarrufu 2', why:'Borular patladı, bodrumu su bastı. Radyasyonlu su.' },
    'Elektrikçi':   { b:'uv', n:1, d:'Her gün +1 UV şarjı', why:'Trafoda çalışıyordum. Işıklar söndü, sonra bağırışlar başladı.' },
    'Asker':        { b:'guard', n:1, d:'Geceleri nöbet tutar', why:'Birliğim dağıldı. Emir verecek kimse kalmadı.' },
    'Öğretmen':     { b:'akil', n:3, d:'Akıl +3', why:'Okulu sığınak yapmıştık. Dün gece kapıyı biri içeriden açtı.' },
    'Kamyon şoförü':{ b:'para', n:6, d:'Günde 6 kupon', why:'Köprüde kaldım. Kamyonun yanında uyumaya cesaret edemedim.' },
    'Terzi':        { b:'para', n:5, d:'Günde 5 kupon', why:'Evin camları indi. Kül yatağın üstüne yağıyordu.' },
    'Muhasebeci':   { b:'para', n:5, d:'Günde 5 kupon', why:'Apartmanda bir ben kaldım. Ama üst kattan ayak sesi geliyordu.' },
  },
  FAMILY: ['eşim','kardeşim','annem','oğlum','kızım'],
  BLOOD: ['A Rh+','0 Rh+','B Rh+','AB Rh+','0 Rh−','A Rh−'],
  MARKS: ['Yok','Boynunda ben','Sağ kolunda dövme','Alnında yara izi','Yok','Sol bileğinde yanık'],
  GREET: ['Merhaba. Açın, ne olur. Çok soğuk.','Sonunda ışık. Beni duyuyor musunuz?','Belgelerim hazır. Lütfen acele edin.','Arkamda biri vardı. Artık yok. Açar mısınız?','Üç kapı gezdim. Üçü de kapalıydı.','Elim cama yapıştı. Alır mısınız beni?'],
  GREETM: ['Merhaba. Açın. Çok soğuk. Soğuk, değil mi?','Işığınız güzel. Uzaktan görünüyor. Hep görünüyor.','Belgelerim hazır. Hazırlandım.','Beni bekliyordunuz. Geldim.','İçeride kaç kişisiniz?'],
  // ses kusuru: "neden geldin" cevabının sonuna eklenir
  VOICE: [' Yürüdüm. Yürüdüm. Yürüdüm.',' İnsan üşüyünce titrer. Ben de titriyorum.',' ...tamir ederim, değil mi? Öyle söylenirdi.',' Açar mısın? Açar mısın? Annen de açardı.',' Senin sesin güzel. Tekrar söyle.'],
  VOICES: [' (Dişleri birbirine çarpıyor, kekeliyor.)',' (Uzun uzun öksürüyor.)',' (Sesi kısılmış, fısıldıyor.)'],
  TELL: {
    durbun: { breath:'Ağzı açık, soluk alıyor gibi yapıyor. Ama soğukta buhar çıkmıyor.', shadow:'Projektör soldan vuruyor. Gölgesi de sola düşüyor.', knees:'Yürürken dizleri arkaya kırılıyor.', kol:'Sağ koluyla sağ bacağı aynı anda öne gidiyor. İnsan böyle yürümez.', still:'Taş gibi duruyor. Ağırlığını değiştirmiyor, göğsü inip kalkmıyor, gözünü kırpmıyor.' },
    uv:     { veins:'Derinin altında dallanan parlak damarlar var. Işığa doğru kıpırdıyorlar.' },
    el:     { six:'Elinde altı parmak var. Hepsi aynı uzunlukta.', smooth:'Tırnak yok. Avuç içi dümdüz, tek çizgi bile yok.' },
    agiz:   { double:'Dişlerin arkasında bir sıra diş daha var.', black:'Dili simsiyah ve ucu çatallı.', wall:'Boğaz yok. Ağzın arkası düz bir et duvarı.' },
  },
  SOFT: {
    durbun: { limp:'Topallıyor, bir sopaya dayanıyor. Soluğu buhar oluyor.', cough:'Durmadan öksürüyor. Her öksürükte ağzından buhar çıkıyor.' },
    uv:     { cream:'Yanaklarında sarı lekeler parlıyor. Yanık merhemi böyle parlar.' },
    el:     { missing:'Bir parmağı eksik. Eski ve kapanmış bir yara.', soot:'Tırnaklarının altı simsiyah kurum.' },
    agiz:   { gap:'Birkaç dişi eksik.', blood:'Diş etleri kanıyor. Radyasyon ya da açlık.' },
  },
  CLEAN: {
    durbun:'Ağır ağır yürüyor. Soluğu buhar oluyor, gölgesi sağa düşüyor.',
    uv:'Mor ışıkta cilt donuk. Parlayan bir şey yok.',
    el:'Beş parmak. Tırnaklar kirli ama yerinde, avuç çizgileri belirgin.',
    agiz:'Dişler tek sıra. Dil pembe, boğaz açık.',
  },
  TOOLN: { durbun:'Dürbün', uv:'Mor ışık', geiger:'Geiger', el:'El muayenesi', agiz:'Ağız muayenesi' },

  DAYS: [null,
    { date:'14 Kasım', head:'1. gün', order:'Kimliği olmayanı alma. Kimlik ile Sicil Kütüğü birbirini tutmalı.',
      intro:['Santral-4 patlayalı üç gün oldu. Sis hâlâ kalkmadı.','Kıdemli Çavuş Tahsin Karaca 72 saattir uyumamış. Anahtarları avucuna bırakıyor.','"Geç kaldın. Şu işe bak, botların kupkuru. Neyse. Beş gün. Beşinci günün şafağında Şahin-1 çatıya inecek. O zamana kadar bu kapı senin."','"Dışarıdakilerin hepsi insan değil. Yüzünü alıyorlar, sesini alıyorlar, ananın adını biliyorlar. Tek işarete güvenme. İki işaret gördün mü, açma."'] },
    { date:'15 Kasım', head:'2. gün', order:'Artık herkeste giriş izni de aranacak. Mührün üçgeni yukarı bakmalı.',
      intro:['Gece boyunca biri tel örgüye vurdu. Hep aynı ritimle. Sabah yerde ayak izi yoktu.','Fakstan yeni emir çıkıyor: Giriş izni zorunlu.'] },
    { date:'16 Kasım', head:'3. gün', order:'S-25 tamamen mühürlendi. Oradan sağ çıkan yok. Sicilde ölü görünen biri gelirse kararı görevli verir.',
      intro:['Kül yağışı durdu. Dışarısı fazla sessiz.','Emir kâğıdının arkasına biri tükenmez kalemle bir şey yazmış: "Öğreniyorlar."'] },
    { date:'17 Kasım', head:'4. gün', order:'Kapasite sınırlı. Yarın şafakta tahliye var. Şüpheliyi alma.',
      intro:['Jeneratör iki kez sustu. İkisinde de karanlıkta birinin soluğunu tuttuğunu duydun.','Bir gün kaldı.'] },
    { date:'18 Kasım', head:'5. gün', order:'Son gün. Hava kararınca çatıya çıkın, pist lambasını yalnızca Şahin-1 için yakın.',
      intro:['Ufukta ilk kez soluk bir aydınlık var.','Aynaya bakıyorsun. Beş gündür tıraş olmadın, saçını taramadın. Yüzün ilk günkü gibi.'] },
  ],

  // Akşam 102 konuşmaları
  CALL102: [null,
    { t:'"Burası 102, Tahliye Komutanlığı. İlk günün için iyi iş. Raporunu alayım: Onları en çok neyle ayırt ettin?"', bye:'"Not ettim. İkmal kapıya bırakılacak. İyi geceler."' },
    { t:'"102. Sesin yorgun geliyor. Bugün hangi yöntem işe yaradı? Ayrıntı ver, diğer gişelere ileteceğiz."', bye:'"Teşekkür ederiz. Çok öğretici."' },
    { t:'"Yüz iki. Kaç kişi oldunuz içeride? Boş ver, önce şunu söyle: Bugün neye baktın?"', bye:'"Öğretici. Öğretici. İkmal kapıda."' },
    { t:'"Yarın geliyoruz. Yarın çatıdayız. Son bir kez anlat. Bizi nasıl tanıyorsun?" Kısa bir sessizlik. "Onları. Onları nasıl tanıyorsun?"', bye:'"Lambayı yakmayı unutma."' },
  ],

  ENDINGS: {
    akil:   { t:'Kapıyı açan', x:['Günlerdir aynı sesi duyuyordun. Bu gece adını doğru söyledi.','Sürgüyü sen çektin. Kapı içeriden açıldı, tıpkı öteki gişelerdeki gibi.'] },
    dustu:  { t:'Sığınak düştü', x:['Işıklar sönünce ranzalardan hiç ses gelmedi. Sonra hepsi aynı anda soluk aldı.','Sabah gişenin camında bir görevli oturuyordu. Senin üniformanla, senin yüzünle. Sıradakini çağırdı.'] },
    suru:   { t:'Yanlış ışık', x:['Lambayı yaktın. Pervane sesi yaklaştı, tam tepende durdu. Rüzgâr yoktu.','Yukarıda helikopter de yoktu. Yalnızca o sesi çıkaran yüzlerce ağız vardı.'] },
    bos:    { t:'Boş pist', x:['Şahin-1 indi. Pilot arkana baktı, sonra yine sana. "Kaç kişi?"','Kimse yoktu. Beş gün boyunca kapıyı korumuştun. Kapının ardında koruyacak kimse kalmamıştı.','Pilot tarayıcıyı sana tuttu. Sonra tek kelime etmeden havalandı.'] },
    yolcu:  { t:'Yolcu', x:['Tarayıcının pili bitmişti. Kemerini bağladın. Yanındaki çocuk elini tuttu, sonra elinin soğukluğundan ürküp bıraktı.','Aşağıda şehir küçüldü. Cebindeki telsizden 102 fısıldadı: "Aferin. Oraya varınca bize ne gördüğünü anlat."'] },
    kacak:  { t:'Kaçak yolcu', x:['Kapıyı onların ardından sen kapattın. Helikopter havalandı.','İçlerinden biri camdan sana el salladı. Eli yanlış yöne bükülüyordu.','Kırk dakika sonra Şahin-1 telsizden düştü.'] },
    nobet:  { t:'Son nöbet', x:['Pilot seni de çağırdı. Başını salladın. Mor ışığı kendi eline tuttun, damarların parladı. Pilot anladı ve kapıyı çekti.','Helikopter ufukta kayboldu. İçindekiler insandı. Hepsini sen seçtin.','Gişeye indin, sandalyene oturdun. Dışarıda biri cama vurdu. "Sıradaki," dedin.'] },
    devir:  { t:'Devir teslim', x:['Karşında kendi yüzün duruyordu. Üşümüş, yorgun, canlı. Anahtarları, sonra adını verdin.','"Sen kimsin peki?" diye sordu.','Beş gün önce yolda onu bulmuş, yüzünü almıştın. Görevini de almıştın. Ondan daha iyi yapmıştın belki.','"Gişe görevlisiyim," dedin. Helikopter onu ve ötekileri şafağa götürdü. Sen kapıyı kapattın, dışarıda kaldın ve ilk kez üşüdün.'] },
  },
};

// Senaryolu karakterler. gün -> sıradaki yeri engine.js içinde.
DATA.STORY = {
  elif: { first:'Elif', last:'Akman', sex:'k', age:8, job:'Çocuk', mimic:false, sector:9, noDocs:true, regMissing:false,
    greet:'Annem burada bekle dedi. Işıklı yerde. Sen ışıklı yer misin?',
    q:{ kim:'Elif Akman. Sekiz yaşındayım. Dokuzuncu sektörden geldik.', is:'Üçüncü sınıfa gidiyorum. Yani, gidiyordum.', aile:'Annem Zeynep. Bana hiç Elif demez, Serçe der.', neden:'Annem arkamdan gelecekti. Sayıyorum, dört bin oldu.' },
    fam:['annem','Zeynep Akman'], art:{ child:1, hair:5, hc:'#3b2419', hat:0, coat:'#b4493a' } },
  anne1: { first:'Zeynep', last:'Akman', sex:'k', age:34, job:'Terzi', mimic:true, sector:9, tells:{ ses:1, geiger:1, ani:'story' }, nick:"Elif'im. Benim güzel Elif'im.",
    greet:'Kızım burada. Biliyorum, burada. Sesini duydum.',
    q:{ kim:'Zeynep Akman. S-9. Kızımı almaya geldim.', is:'Terziyim. Dikerim. Deriyi, kumaşı.', aile:"Bir kızım var, Elif. Ona hep Elif'im derim.", neden:'Annesiyim. Anneler gelir. Anneler gelir. Aç.' },
    fam:['kızım','Elif Akman'], art:{ hair:2, hc:'#3b2419', hat:0, coat:'#6b5a3d', skin:1 } },
  kemal: { first:'Kemal', last:'Oral', sex:'e', age:21, job:'Asker', mimic:false, sector:12, soft:{ belge:'nopermit' },
    greet:'Komutanım, ateş etmeyin. Er Kemal Oral. Muhabere bölüğü.',
    q:{ kim:'Er Kemal Oral, Sektör-12 muhabere. Buranın eriyim ben.', is:'Askerim. Santralde telefon hatlarına bakardım.', aile:'Annem Döne, köyde. İnşallah köydedir.', neden:'Muhabere binası ilk gece yandı. 102 hattı da o binadaydı. Oradan sağ bir ben çıktım.' },
    fam:['annem','Döne Oral'], art:{ hair:1, hc:'#1e1814', hat:3, coat:'#5a5c3c', beard:0 } },
  selim: { first:'Selim', last:'Arda', sex:'e', age:58, job:'Doktor', mimic:false, sector:25, soft:{ geiger:'high', belge:'olu' },
    greet:'Sicilde ölü görünüyorum, biliyorum. Lütfen önce dinleyin.',
    q:{ kim:'Doktor Selim Arda. S-25, biyoloji laboratuvarı. Evet, sıfır noktası.', is:'Doktorum. Onları ilk biz gördük. Radyasyonu yiyorlar, bu yüzden Geiger onlarda susar.', aile:'Eşim Mualla. Onu en son laboratuvarın camında gördüm. Ama o değildi.', neden:'Uyarmaya geldim. Her gün daha iyi saklanıyorlar, çünkü biri onlara nasıl yakalandıklarını anlatıyor. Akşamları kime rapor veriyorsunuz? ...Tuhaf. Cama yaklaşınca benim cihaz da sustu.' },
    fam:['eşim','Mualla Arda'], art:{ hair:3, hc:'#8d877c', hat:0, coat:'#c9c2ae', beard:2, glasses:1, skin:0 } },
  anne2: { first:'Zeynep', last:'Akman', sex:'k', age:34, job:'Terzi', mimic:false, sector:9, soft:{ el:'soot' },
    greet:'Bir kız çocuğu... Kırmızı montlu. Buradan geçti mi?',
    q:{ kim:'Zeynep Akman. Dokuzuncu sektör. Üç gündür enkazın altındaydım.', is:'Terziyim. Montunu da ben dikmiştim.', aile:'Kızım. Serçem benim. Adı Elif ama Serçe derim, öyle bulursunuz onu.', neden:'Tavan çökünce onu iterek çıkardım. Işığa git dedim. Işık burası.' },
    fam:['kızım','Elif Akman'], art:{ hair:2, hc:'#3b2419', hat:0, coat:'#6b5a3d', skin:1 } },
  nermin: { first:'Nermin', last:'Soylu', sex:'k', age:46, job:'Telefon operatörü', mimic:false, sector:7, soft:{ agiz:'blood', durbun:'limp' },
    greet:'Sesimi tanıdın mı? 101. Üç gündür konuşuyoruz seninle.',
    q:{ kim:'Nermin Soylu. S-7, Merkez Sicil. Telefondaki kadınım işte.', is:'Operatörüm. 101 santralini dün gece kapattım. Bugün 101 açılırsa karşındaki ben değilim.', aile:'Bir ağabeyim vardı, Sedat. Şahin-1\'in pilotu. İnşallah hâlâ öyle.', neden:'Ağabeyimin parolasını getirdim: "Kırlangıç." Gerçek Şahin-1 bunu bilir. Bir de... senin dosyana baktım. Atanan görevli yolda kaybolmuş, gişeye hiç varmamış. Kayıt hatası olmalı.' },
    fam:['ağabeyim','Sedat Soylu'], art:{ hair:4, hc:'#5b2f22', hat:0, coat:'#3f5b60', glasses:1 } },
  tahsin2: { first:'Tahsin', last:'Karaca', sex:'e', age:52, job:'Asker', mimic:true, sector:12, tells:{ belge:'muhur', ses:2, geiger:1, ani:'aile' },
    greet:'Aç evlat. Benim, Tahsin. İçerideki ben değilim.',
    q:{ kim:'Kıdemli Çavuş Tahsin Karaca. Sektör-12. Bu gişenin eski sahibi.', is:'Askerim, otuz yıldır askerim.', aile:'Kızım Gülizar, okuyor.', neden:'O gece dışarı sigaraya çıktım, içeri başkası girdi. Yetmiş iki saat uyumayan insan olur mu? Düşün. Düşün. Düşün.' },
    fam:['kızım','Gülay Karaca'], art:'tahsin' },
  sen: { sex:'e', age:29, job:'Gişe görevlisi', mimic:false, sector:12, soft:{ durbun:'limp', agiz:'gap' }, last:'',
    greet:'Sonunda. Kusura bakma, geç kaldım. Gişeyi devralmaya geldim.',
    q:{ kim:'@. Sektör-12 gişesine atandım. Beş gün önce yola çıktım.', is:'Gişe görevlisiyim. Daha doğrusu olacaktım. İlk günümdü.', aile:'Annem Saadet. Yola çıkarken botlarımı yağlamıştı.', neden:'Yolda biri vardı. Yüzünü göremedim. Yalnızca adımı sordu, ben de söyledim. ...Sen neden benim yüzümü taşıyorsun?' },
    fam:['annem','Saadet'], art:'sen' },
};
DATA.TAHSIN = { m:'tahsin', sex:'e', skin:1, w:59, jaw:44, hair:1, hc:'#77726a', hat:3, coat:'#5a5c3c', beard:1, old:1, brow:3, nose:1, mouth:0, glasses:0, scarf:0, eye:'#4a3a28' };
DATA.SEN = { m:'sen', sex:'e', skin:1, w:54, jaw:36, hair:1, hc:'#2a201a', hat:0, coat:'#5a5c3c', beard:0, old:0, brow:1, nose:0, mouth:0, glasses:0, scarf:1, eye:'#4a5a52' };

// Sığınakta konuşma satırları
DATA.TALK = {
  tahsin: [null,'"Dürbünle uzaktan bak, sonra camda konuştur. Işığı en sona sakla, şarjı az. Şu soğukta hiç titremiyorsun, gençlik işte."','"Kızım Gülay\'ı rüyamda gördüm. Uyumak güzelmiş. 102 mi aradı dedin? Garip, o hat bende hiç çalışmadı."','"102\'ye ne anlattıysan ertesi gün o işe yaramıyor. Fark ettin mi? Yalan söyle onlara, bakalım ne olacak."','"Gerçek Şahin-1\'in bir parolası var. Bir kuş adıydı... Göç eden küçük bir kuş. Karga değil, serçe değil."'],
  elif: [null,'"Annem bana Serçe der. Başkası anlamasın diye. Sen niye hiç üşümüyorsun?"','"Dün gece camdan biri annemin sesiyle ninni söyledi. Sözleri yanlıştı."','"Senin de ağzından buhar çıkmıyor. Tahsin Amca\'ya söylemedim."','"Helikopterde cam kenarı benim olsun mu? Sen de gelirsin, değil mi?"'],
  kemal: [null,'','"Yemin ederim 102 yandı. Kabloyu elimle söktüm. Sen akşamları kiminle konuşuyorsun?"','"Onlara doğruyu anlatma. Kullanmadığın bir aleti söyle, ondan saklansınlar."','"Şahin-1 diye iki ses duyarsan şaşırma. Biri mutlaka onlardır."'],
  selim: [null,'','','"Bazıları ne olduğunu bilmiyor. Yüzünü aldığı insan olduğuna inanıyor. Bence en tehlikelisi bu. Ya da en zararsızı."','"Seni ölçtüm. Affet. Sonucu kimseye söylemeyeceğim. Beş gündür bizi koruyan sensin."'],
  nermin: [null,'','','','"Parola Kırlangıç. Pilot ağabeyim. Sana dosyanı da anlatmıştım... Yok, boş ver. İyi ki buradasın."'],
  anne2: [null,'','','"Teşekkür ederim. Serçem uyudu. Üç gündür ilk kez."','"Yarın gideceğiz, değil mi? Hepimiz?"'],
};
// Her oyunda bir kısmı gelen karakterler. extra: o kişiye özel düğme.
Object.assign(DATA.STORY, {
  postaci: { first:'Şükrü', last:'Tan', sex:'e', age:61, job:'Postacı', mimic:false, sector:8, soft:{ durbun:'limp' },
    greet:'Posta! Vallahi posta. Otuz sekiz yıldır bir mektup kaybetmedim.',
    q:{ kim:'Şükrü Tan, S-8 posta şubesi.', is:'Postacıyım. Dağıtacak kimse kalmadı ama çanta dolu.', aile:'Eşim Nebahat. Mektuplarını hâlâ ben yazarım, o okur.', neden:'Bu gişenin görevlisine bir mektup var. Adı üstünde. Seninmiş.' },
    fam:['eşim','Nebahat Tan'], art:{ hair:3, hc:'#b0aaa0', hat:2, coat:'#3f5b60', beard:1, old:1 },
    extra:{ label:'Mektubu al', icon:'belge', text:'Zarfta adın yazıyor. "Evladım, botlarını yağladım, kar geçirmez. Sol dizin sızlarsa üstüne basma. Annen Saadet." Senin sol dizin hiç sızlamadı.', flag:'mektup' } },
  derya: { first:'Derya', last:'Kılıç', sex:'k', age:29, job:'Öğretmen', mimic:false, sector:14, soft:{ geiger:'high', uv:'cream' },
    greet:'İki kişiyiz. Yani, birazdan iki kişi olacağız.',
    q:{ kim:'Derya Kılıç. S-14.', is:'Öğretmenim. Birinci sınıflar.', aile:'Eşim Okan. Köprüyü tutuyordu. Bir de bu karnımdaki.', neden:'Bugün yarın doğuracağım. Dışarıda doğurmayacağım.' },
    fam:['eşim','Okan Kılıç'], art:{ hair:4, hc:'#5b3a22', hat:0, coat:'#8a6a3c', scarf:1 } },
  tolga: { first:'Tolga', last:'Sezgin', sex:'e', age:37, job:'Gazeteci', mimic:false, sector:5, soft:{ belge:'expired', el:'missing' },
    greet:'Basın. Gülme, hâlâ basınım.',
    q:{ kim:'Tolga Sezgin. S-5, Akşam Postası.', is:'Gazeteciyim. Son sayı hiç basılmadı.', aile:'Kardeşim Pınar. Onu dinledikten sonra bu işin peşine düştüm.', neden:'On bir gişe dolaştım, dokuzu düşmüş. Hepsi her akşam 102 ile konuşmuş. Kasete aldım, dinle.' },
    fam:['kardeşim','Pınar Sezgin'], art:{ hair:2, hc:'#2c2622', hat:0, coat:'#4a4458', beard:3, glasses:1 },
    extra:{ label:'Kaseti dinle', icon:'ses', text:'Kasette 102 var. Önce Sektör-9 görevlisinin sesiyle konuşuyor, sonra Sektör-7\'ninkiyle. En sonda seninkiyle. Tolga kaseti sana bırakıyor.', flag:'kaset' } },
  rifat: { first:'Rıfat', last:'Kör', sex:'e', age:45, job:'Kaçakçı', mimic:false, sector:10, soft:{ belge:'nopermit', agiz:'gap' },
    greet:'Selam patron. Ben belge taşımam, kupon taşırım.',
    q:{ kim:'Rıfat Kör. S-10. Soyadım kör, kendim değil.', is:'Kaçakçıyım. Bari dürüst olalım.', aile:'Oğlum Mert. Benden akıllıdır, erken kaçtı.', neden:'İçeri alırsan 30 kupon. Geceleri elim uzun olur, onu da baştan söyleyeyim.' },
    fam:['oğlum','Mert Kör'], art:{ hair:0, hc:'#1e1814', hat:2, coat:'#7b3b30', beard:3, scarf:1 } },
  mubeccel: { first:'Mübeccel', last:'Hanım', sex:'k', age:70, job:'Falcı', mimic:false, sector:4, soft:{ agiz:'gap', el:'soot' },
    greet:'Ah, sensin. Fincanda çıkmıştın. Yüzün yoktu ama.',
    q:{ kim:'Mübeccel derler. S-4.', is:'Fal bakarım. Üç gündür bütün fincanlar aynı.', aile:'Kızım Nihal. Fincanında yol çıkmıştı, gitti.', neden:'Kapıyı bekleyen, kapının hangi yanında olduğunu bilmiyor. Bunu söylemeye geldim. Bir de üşüdüm.' },
    fam:['kızım','Nihal Hanım'], art:{ hair:4, hc:'#b0aaa0', hat:0, coat:'#705060', scarf:1, old:1 },
    extra:{ label:'Fincanı göster', icon:'akil', text:'Fincanın dibinde iki insan var, el ele. "İkisi de sensin," diyor. "Biri yolda. Topallıyor."', flag:'fal' } },
  can: { first:'Can', last:'Vural', sex:'e', age:24, job:'Tesisatçı', twin:1, sector:11,
    greet:'Biz ikiziz. Cem arkada kaldı. Ya da ben öndeyim.',
    q:{ kim:'Can Vural. S-11.', is:'Tesisatçıyım. Cem de öyle, birlikte çalışırdık.', aile:'Kardeşim Cem. İkizim. Geceyi ayrı geçirdik.', neden:'Dün gece ikimizden birinin peşine düştüler. Hangimiz kurtuldu, bilmiyorum.' },
    fam:['kardeşim','Cem Vural'], art:'ikiz' },
  cem: { first:'Cem', last:'Vural', sex:'e', age:24, job:'Tesisatçı', twin:1, sector:11,
    greet:'Kardeşim buraya geldi mi? Benim yüzümle dolaşan biri?',
    q:{ kim:'Cem Vural. S-11.', is:'Tesisatçıyım. Can ile birlikte.', aile:'Kardeşim Can. İkizim. Buraya geldiyse ona iyi bak. Yani dikkatle bak.', neden:'O gece ikimizden biri geri döndü. Ben döndüm. O da döndüm diyor.' },
    fam:['kardeşim','Can Vural'], art:'ikiz' },
  adsiz: { first:'Adsız', last:'', sex:'k', age:30, job:'Adsız', mimic:true, sector:25, tells:{ uv:'veins', geiger:1, durbun:'breath', belge:'kayitsiz' },
    greet:'Vakit kaybetme. Ben insan değilim.',
    q:{ kim:'Adım yok. Bu yüzün adı vardı, onu almadım. Almak istemedim.', is:'Dinlerim. Ötekiler öğrenmek için dinler, ben dinlemek için.', aile:'Bizde öyle bir şey yok. Olsun isterdim.', neden:'Aç değilim. Yalnızım. Bir kapının içinde olmak nasıl, merak ettim. Sen biliyorsun, değil mi?' },
    fam:['kardeşim','yok'], art:{ hair:2, hc:'#1e1814', hat:0, coat:'#394a3c', skin:3, eye:'#8a86a0', brow:2 } },
});
DATA.IKIZ = { m:'ikiz', sex:'e', skin:0, w:53, jaw:35, hair:0, hc:'#5b3a22', hat:0, coat:'#6d6a4c', beard:0, old:0, brow:2, nose:1, mouth:2, glasses:0, scarf:0, eye:'#5a6a5a' };
Object.assign(DATA.TALK, {
  postaci: [null,'','"Çantada kırk mektup kaldı. Hepsini ezbere biliyorum artık."','"Nebahat\'a yazdım. Seni de yazdım. İyi biri, dedim, biraz soğuk."','"Yarın helikoptere çantayı da alırım. Mektup beklemez."'],
  derya: [null,'','"Tekmeliyor. Korkunca değil, şarkı söyleyince."','"Oğlan olursa Okan. Kız olursa Umut."','"Elini koysana. ...Çok soğukmuş elin."'],
  tolga: [null,'','','"Dokuz gişe düştü. Hepsinde rapor saati aynı. Sence de garip değil mi?"','"Kaset sende mi? Pilota ver onu. Bütün gişeler duymalı."'],
  rifat: [null,'','"Dolabın kilidi zayıf patron. Öylesine söylüyorum."','"Uyumuyorsun sen. Ben de uyumam ama ben iş üstündeyim."','"Şu 102 var ya, benimle bile pazarlık yapmadı. İnsan dediğin pazarlık yapar."'],
  mubeccel: [null,'','"Bu odada biri kendini arıyor. Kim olduğunu söylemem, ayıp olur."','"Yolda biri var. Topallıyor. Adını biliyorsun."','"Yarın iki kere aynı kişiye bakacaksın."'],
  adsiz: [null,'','','"Uyuyanları izledim. Zarar vermek için değil. Göğüsleri inip kalkıyor, güzel."','"Sen de benim gibisin. Kızma. Onları seviyorsun, bu da sayılır."'],
});
Object.assign(DATA.ENDINGS, {
  iki:   { t:'İki nöbetçi', x:['Helikopter gitti. Gişede iki sandalye vardı, birine Adsız oturdu.','"Şimdi ne yapıyoruz?" diye sordu. Ona kepengi, mührü, ışığı gösterdin.','Dışarıda biri cama vurdu. İkiniz de insan değildiniz. Kapı hiç bu kadar iyi korunmamıştı.'] },
  yayin: { t:'Son yayın', x:['Kaseti pilotun avucuna bıraktın. "Bütün gişeler dinlesin," dedin. "Benim sesim de var içinde. Ona da inanmasınlar."','O gece on bir sektörde telefonlar çaldı. Hiç kimse açmadı.','102 bir daha aramadı. Sen yine de ahizeyi yanında tuttun.'] },
});

/* Olaylar. ne: gece | gun. gun: [ilk, son]. if: gerekli koşul.
   o: seçenekler. need: o meslekten biri gerekir. fx sonuçları: su erzak akil para uv min flag kaybet.
   r birden çoksa w ağırlığıyla biri seçilir. {job} o meslekteki kişi, {ad} oyuncunun adı. */
DATA.EVENTS = {
  jenerator: { ne:'gece', gun:[1,4], art:'jenerator', t:'Jeneratör sustu', x:'Motor iki kez öksürdü ve durdu. Karanlıkta herkes aynı anda soluğunu tuttu.', o:[
    { l:'Bodruma in, kendin çalıştır', r:[{ w:7, t:'Kolu üçüncü çevirişte motor tuttu. Karanlıkta hiç zorlanmadın, her şeyi gördün.', fx:{ akil:-2 } },{ w:3, t:'Kolda ıslak bir el izi vardı. Senden önce biri dokunmuş. Motor yine de çalıştı.', fx:{ akil:-8 } }] },
    { l:'Elektrikçiyi gönder', need:['Elektrikçi'], r:[{ t:'{job} on dakikada halletti, üstüne bir de pil doldurdu.', fx:{ uv:1, akil:2 } }] },
    { l:'Sabahı bekle', r:[{ t:'Dolap çözüldü, 2 erzak bozuldu. Kimse yerinden kıpırdamadı. Biri saydı, bir kişi fazla çıktı. Yeniden saydı, doğruydu.', fx:{ erzak:-2, akil:-4 } }] }] },
  kopek: { ne:'gece', gun:[1,4], art:'kopek', t:'Tel örgüde bir köpek', x:'Sıska, kara bir köpek kepengin önüne oturdu. Soluğu buhar oluyor. Taklitçiler hayvan taklit edemez, etselerdi duyardık.', o:[
    { l:'İçeri al (gecede 1 erzak)', r:[{ t:'Adını Karabaş koydular. Herkesin elini yaladı. Seninkini kokladı, uzun uzun baktı, sonra ayağının dibine yattı.', fx:{ akil:6, flag:'dog' } }] },
    { l:'Bir parça ekmek at', r:[{ t:'Ekmeği aldı, ormana değil şehre doğru koştu. Birine götürüyordu.', fx:{ erzak:-1, akil:2 } }] },
    { l:'Kepengi kapalı tut', r:[{ t:'Sabaha kadar oturdu. Sabah yoktu.', fx:{ akil:-4 } }] }] },
  ninni: { ne:'gece', gun:[1,4], if:{ has:'elif' }, art:'ranza', t:'Diyafonda ninni', x:'Diyafon kapalı ama ses geliyor. Bir kadın ninni söylüyor. Elif yatağında doğruldu.', o:[
    { l:'Elif\'in yanına otur, kulaklarını kapat', r:[{ t:'"O annem değil," dedi. "Annem ikinci kıtayı bilmez, hep uydurur." Uyuyana kadar yanında kaldın.', fx:{ akil:4 } }] },
    { l:'Diyafonu sök', r:[{ t:'Kabloyu kopardın. Ses bir kıta daha sürdü. Tamir için 6 kupon gitti.', fx:{ para:-6, akil:-2 } }] },
    { l:'Ninniye karşılık ver', r:[{ t:'Sözlerini bildiğini fark ettin. Nereden bildiğini bilmiyorsun. Dışarıdaki ses sustu ve güldü.', fx:{ akil:-8 } }] }] },
  depo: { ne:'gece', gun:[2,4], art:'kuyu', t:'Deponun dibi', x:'Musluktan gri su akıyor. Deponun dibinde yumuşak bir tortu var. El feneri tutunca kenara çekildi.', o:[
    { l:'Suyun 3 birimini boşalt', r:[{ t:'Giderden aşağı ses çıkararak gitti. Kalan su temiz.', fx:{ su:-3 } }] },
    { l:'Tesisatçı baksın', need:['Tesisatçı'], r:[{ t:'{job} filtreyi değiştirdi, yedek hattan 2 su da kazandırdı. Çıkardığı şeyi kimseye göstermedi.', fx:{ su:2 } }] },
    { l:'Kaynat, kimseye söyleme', r:[{ w:6, t:'Tadı metal gibiydi ama kimse hastalanmadı.', fx:{ akil:-2 } },{ w:4, t:'Gece yarısı hepsi aynı rüyayı gördü. Rüyada sen vardın, kapıyı açıyordun.', fx:{ akil:-9 } }] }] },
  ayna: { ne:'gece', gun:[3,4], art:'ayna', t:'Lavabodaki ayna', x:'Yüzünü yıkıyorsun. Aynadaki gözünü senden yarım an sonra kırptı.', o:[
    { l:'Bakmaya devam et', r:[{ t:'Dakikalarca baktın. Yüzün kusursuz. Çocukluktan kalma tek bir iz yok. Çocukluğunu düşündün. Bir yol hatırladın, bir de adını soran birini. Yoksa soran sen miydin?', fx:{ akil:-9, flag:'ayna' } }] },
    { l:'Aynayı havluyla ört', r:[{ t:'Sabah havlu katlanmış, rafa konmuştu.', fx:{ akil:-3 } }] },
    { l:'Aynayı kır', r:[{ t:'Elin kesildi. Kan bir an bekledi, sonra akmaktan vazgeçti.', fx:{ akil:-6 } }] }] },
  kavga: { ne:'gece', gun:[2,4], if:{ kavga:1 }, art:'ranza', t:'Ranzalar arasında kavga', x:'{a} ile {b} birbirinin yakasına yapışmış. İkisi de aynı şeyi bağırıyor: "O insan değil!"', o:[
    { l:'İkisine de mor ışık tut (yarının 1 şarjı)', fn:'kavga' },
    { l:'Aralarına gir, sakinleştir', r:[{ t:'Yatıştılar. Ama kimse sırtını kimseye dönmüyor artık.', fx:{ akil:-4 } }] },
    { l:'Tahsin\'e bırak', if:{ has:'tahsin' }, r:[{ t:'"Otuz yıl koğuş yönettim," dedi. Beş dakikada ikisi de uyuyordu. Sabaha neyin haklı çıkacağını kimse sormadı.', fx:{ akil:-1 } }] }] },
  dogum: { ne:'gece', gun:[2,4], if:{ has:'derya' }, once:1, art:'ranza', t:'Doğum', x:'Derya battaniyeyi dişlerinin arasına almış. "Şimdi," diyor. "Şimdi oluyor."', o:[
    { l:'Doktora ya da hemşireye bırak (2 su)', need:['Doktor','Hemşire'], r:[{ t:'{job} sabaha karşı kapıyı açtı. Bir kız. Adı Umut. Üç gündür ilk kez biri mutluluktan ağladı.', fx:{ su:-2, akil:14, flag:'bebek' } }] },
    { l:'Kolları sıva, sen yap (2 su)', r:[{ w:7, t:'Ellerin hiç titremedi. Bir kız. Adı Umut. Onu ilk sen tuttun, soğuk ellerinde ağlamayı bıraktı ve sana baktı.', fx:{ su:-2, akil:10, flag:'bebek' } },{ w:3, t:'Bebek yaşıyor. Derya sabahı görmedi. Kızın adını Umut koymanı istemişti.', fx:{ su:-2, akil:-12, flag:'bebek', kaybet:'derya' } }] }] },
  defter: { ne:'gece', gun:[2,4], if:{ has:'tahsin' }, art:'masa', t:'Tahsin\'in defteri', x:'Tahsin uyurken defteri yere düşmüş. Açık sayfada senin adın yazıyor.', o:[
    { l:'Oku', r:[{ t:'"Yeni görevli: {ad}. Dosyasına göre sol bacağı topal, birkaç dişi eksik. Gelen topallamıyor. Dişleri tam. Yine de iyi iş çıkarıyor. Şimdilik susuyorum."', fx:{ akil:-6, flag:'defter' } }] },
    { l:'Kapat, yastığının altına koy', r:[{ t:'Tahsin gözünü açmadan konuştu: "Okumadın, değil mi? Sağ ol evlat."', fx:{ akil:3 } }] }] },
  hirsiz: { ne:'gece', gun:[2,4], if:{ res:4 }, art:'masa', t:'Dolap açık', x:'Erzak dolabının kilidi sökülmüş. Yerde kırıntılar var, ranzalara kadar gidiyor.', o:[
    { l:'Herkesin yatağını ara', r:[{ t:'Eksiğin çoğu bir yastığın içinden çıktı. Kimin yastığı olduğunu söylemedin. Kimse yüzüne bakmıyor.', fx:{ erzak:-1, akil:-5 } }] },
    { l:'Görmezden gel', r:[{ t:'3 erzak eksildi. Sabah masada bir özür notu ve 4 kupon vardı.', fx:{ erzak:-3, para:4 } }] },
    { l:'Aşçıya emanet et', need:['Aşçı'], r:[{ t:'{job} dolabın önüne yatağını serdi. Ertesi sabah çorba bile çıktı.', fx:{ akil:4 } }] }] },
  tunel: { ne:'gece', gun:[3,4], art:'kuyu', t:'Mahzendeki kapak', x:'Bodrumda, planlarda olmayan demir bir kapak buldunuz. Altından ılık bir hava geliyor.', o:[
    { l:'Aç ve in', r:[{ w:5, t:'Eski bir kışla deposu. 4 su ve 4 erzak taşıdın. Dönerken arkandan biri teşekkür etti.', fx:{ su:4, erzak:4, akil:-3 } },{ w:5, t:'Aşağıda onlarca kişi ayakta uyuyordu. Hepsinin yüzü boştu. Geçerken hiçbiri sana dönmedi. Seni yabancı saymadılar.', fx:{ akil:-13 } }] },
    { l:'Kaynakla kapat (10 kupon)', cost:10, r:[{ t:'Kaynak tuttu. Gece alttan üç kez vuruldu, sonra kesildi. İçin rahat.', fx:{ para:-10, akil:5 } }] },
    { l:'Üstüne ranza çek', r:[{ t:'O ranzada kimse yatmak istemedi.', fx:{ akil:-4 } }] }] },
  gise9: { ne:'gece', gun:[2,4], art:'masa', t:'Sektör-9 arıyor', x:'Telsizde yorgun bir ses: "Burası dokuzuncu gişe. Bizi her akşam 102 arıyor. Sizi de arıyor mu? Ne diyelim onlara?"', o:[
    { l:'"Hiçbir şey anlatmayın"', r:[{ t:'Uzun bir sessizlik. "Anladım. Sağ ol on iki." Sabah telsizde hâlâ oradaydılar.', fx:{ akil:7 } }] },
    { l:'"Doğruyu söyleyin, ikmal gelir"', r:[{ t:'Teşekkür ettiler. Ertesi sabah aynı ses aradı ama soluk almadan konuşuyordu.', fx:{ akil:-9 } }] },
    { l:'Telsizi kapat', r:[{ t:'Belki onlardı, belki değildi. Bilmemek de bir ağırlık.', fx:{ akil:-4 } }] }] },

  sayim: { ne:'gece', gun:[2,4], if:{ res:4 }, art:'ranza', t:'Herkes aynı yana yattı', x:'Devriye atarken durdun. Ranzalardakilerin hepsi sol yanına yatmış, sol elini yanağının altına koymuş. Hepsi aynı anda soluk alıyor.', o:[
    { l:'Işığı yak', r:[{ w:6, t:'Homurdandılar, küfrettiler, biri yastık attı. İnsan gibiydiler. Yastığa sevindin.', fx:{ akil:5 } },{ w:4, t:'Işık yanınca herkes gözünü ovuşturdu. Biri bir saniye geç kaldı, öteki ellere baktı, sonra aynısını yaptı.', fx:{ akil:-7 } }] },
    { l:'Parmak uçlarında geri çık', r:[{ t:'Kapıyı çekerken hepsi birden öbür yana döndü.', fx:{ akil:-5 } }] },
    { l:'Yanlarına otur, bekle', r:[{ t:'Bir saat sonra biri horladı, biri dirsek attı, düzen bozuldu. Rahatladın.', fx:{ akil:2 } }] }] },
  mektup: { ne:'gece', gun:[1,4], if:{ res:3 }, once:1, art:'masa', t:'Bir deste mektup', x:'İçeridekiler dışarıdaki yakınlarına mektup yazmış. "Kapıya koysan yeter, belki geçerken alırlar," diyorlar.', o:[
    { l:'Mektupları bariyere as', r:[{ w:7, t:'Sabah yarısı alınmıştı. Yerinde bir avuç ceviz ve bir şişe su duruyordu.', fx:{ akil:5, erzak:1, su:1 } },{ w:3, t:'Sabah hepsi yerindeydi, zarflar açılmıştı. Altlarına aynı el yazısıyla cevap yazılmış: "Geliyoruz."', fx:{ akil:-6 } }] },
    { l:'"Yolu öğrenmesinler," de', r:[{ t:'Kimse itiraz etmedi. Mektuplar sobada iyi yandı.', fx:{ akil:-3 } }] },
    { l:'Sen de bir mektup yaz', r:[{ t:'Kâğıdın başında uzun süre oturdun. Kime yazacağını hatırlayamadın.', fx:{ akil:-4 } }] }] },
  dondurmaca: { ne:'gece', gun:[1,4], if:{ has:'elif' }, once:1, art:'ranza', t:'Donma oyunu', x:'Elif oyun kurmuş. Müzik durunca herkes donuyor, kıpırdayan yanıyor. Müzik on dakika önce sustu. Bir kişi hâlâ kıpırdamadı.', o:[
    { l:'"Oyun bitti" de', r:[{ t:'"Ben kazandım," dedi, gülerek. Elif gülmedi. "Gözünü hiç kırpmadı," diye fısıldadı sana.', fx:{ akil:-3 } }] },
    { l:'Müziği yeniden aç', r:[{ t:'Hepsi oynadı. Beş dakikalığına kimse dışarıyı düşünmedi.', fx:{ akil:7 } }] },
    { l:'Sen de katıl', r:[{ t:'Müzik durdu, dondun. Elif sıkılıp yatana kadar öyle kaldın. Hiç zorlanmadın.', fx:{ akil:-5 } }] }] },

  kalabalik: { ne:'gun', gun:[2,5], art:'kalabalik', t:'Tel örgüde kırk kişi', x:'Sisten bir kalabalık çıktı. Bağırmıyorlar. Yalnızca duruyorlar ve ışığına bakıyorlar.', o:[
    { l:'3 erzak dağıt', cost3:'erzak', r:[{ t:'Sırayla aldılar, sırayla gittiler. Üçü ekmeğe hiç dokunmadı, elinde tuttu.', fx:{ erzak:-3, akil:7 } }] },
    { l:'Havaya ateş et', r:[{ t:'Kaçıştılar. İçlerinden beşi kaçmadı, başını sesin geldiği yöne çevirdi.', fx:{ akil:-5 } }] },
    { l:'Dağılmalarını bekle (40 dakika)', r:[{ t:'Hepsi aynı anda döndü ve gitti.', fx:{ min:40 } }] }] },
  devriye: { ne:'gun', gun:[2,5], art:'devriye', t:'Sektör-7 devriyesi', x:'Üç asker cama yanaştı. "Su lazım. Sonra yolumuza gideriz." Üçü de aynı anda gülümsedi.', o:[
    { l:'3 su ver', cost3:'su', r:[{ t:'Mataraları doldurup gittiler. Pencereye 10 kupon bıraktılar. Mataralar köşede duruyordu, hepsi dolu.', fx:{ su:-3, para:10, akil:-3 } }] },
    { l:'Mor ışık tut (1 şarj)', uv:1, r:[{ t:'Üç yüz birden parladı. "Haklısın," dedi ortadaki. Geri geri gittiler. Raporun için 12 kupon yatırıldı.', fx:{ uvNow:-1, para:12, akil:-2 } }] },
    { l:'Geri çevir', r:[{ t:'"Anlaşıldı," dediler, üçü birden, tek sesle.', fx:{ akil:-4 } }] }] },
  telefon: { ne:'gun', gun:[3,4], art:'masa', t:'Yanlış numara', x:'Telefon çalıyor. Karşıdaki ses seninki. "Alo? Sektör-12 mi? Ben yeni görevliyim. Yolumu kaybettim, bacağım kötü."', o:[
    { l:'Yolu tarif et', r:[{ t:'"Projektörü sağına al, tel örgüyü izle," dedin. "Sağ ol," dedi. "Sesin tanıdık geldi." Elin ahizede kaldı.', fx:{ akil:3, flag:'tarif' } }] },
    { l:'Adını sor', r:[{ t:'"{ad}," dedi. Hat kesildi. Adını sormak sana neden bu kadar tanıdık geldi?', fx:{ akil:-8, flag:'tarif' } }] },
    { l:'Kapat', r:[{ t:'On dakika boyunca çaldı. Sonra yürümeye karar vermiş olmalı.', fx:{ akil:-4 } }] }] },
  yagmur: { ne:'gun', gun:[2,5], art:'kalabalik', t:'Kara yağmur', x:'Kül yağmura döndü. Damlalar camda iz bırakıyor. Dışarıdakiler ağzını açmış, içiyor.', o:[
    { l:'Kovaları çıkar', r:[{ w:6, t:'Süzdükten sonra 3 su kaldı. Tadını kimse sormadı.', fx:{ su:3, akil:-3 } },{ w:4, t:'Kovalar doldu ama Geiger çığlık attı. Hepsini döktün.', fx:{ akil:-4 } }] },
    { l:'Kepengi indir, dinmesini bekle (30 dakika)', r:[{ t:'Dindiğinde camda onlarca avuç izi vardı. İç tarafta da bir tane.', fx:{ min:30, akil:-1 } }] }] },
  ucaydim: { ne:'gun', gun:[2,5], art:'devriye', t:'Uygun adım', x:'Sisin içinden on iki kişi geçiyor. Hepsi aynı ayağı aynı anda atıyor. Kolları da bacaklarıyla aynı yana gidiyor.', o:[
    { l:'Işığı söndür, geçmelerini bekle (20 dakika)', r:[{ t:'Gişenin önünde bir adımlık durdular. Sonra yine hep birlikte yürüdüler.', fx:{ min:20, akil:-1 } }] },
    { l:'"Dur!" diye bağır', r:[{ w:5, t:'Durdular. On iki ayak havada kaldı. Sen kepengi indirene kadar da inmedi.', fx:{ akil:-7 } },{ w:5, t:'On biri durdu. Biri koşup cama geldi, gerçek bir askermiş. Aralarına saklanarak yürümüş. 8 kupon ve bir pil bırakıp ormana daldı.', fx:{ para:8, uv:1, akil:3 } }] }] },
  canta: { ne:'gun', gun:[2,5], art:'kopek', t:'Sahipsiz bavul', x:'Bariyerin dibinde bir bavul duruyor. Sabah yoktu. İçinden saat tıkırtısı geliyor.', o:[
    { l:'Çık ve al', r:[{ w:6, t:'Bir saat, 14 kupon ve bir kutu konserve. Saat beş gün geri kalmış.', fx:{ para:14, erzak:2 } },{ w:4, t:'Açınca tıkırtı durdu. İçi dişle doluydu. Tıkırdayan onlardı.', fx:{ akil:-9 } }] },
    { l:'Yerinde bırak', r:[{ t:'Akşama doğru bavul kalktı ve yürüyüp gitti. Belki de öyle gördün.', fx:{ akil:-3 } }] }] },
};
// Kalıcı ilerleme: puan eşiği, rütbe, o rütbede açılan ekipman
  /* senden önceki nöbetçinin bıraktığı notlar; sırayla bulunur, kariyerde kalır */
DATA.NOTLAR = [
    { t: 'Birinci gün', x: ['Adım Yavuz. Bu gişe benden önce kimsenindi, benden sonra kimin olur bilmiyorum.','Bugün on dört kişi geldi. On dördü de teşekkür etti. İnsan on dörtte bir küfür eder.'] },
    { t: 'Soluk', x: ['Hava eksi altı. Çizgide durana baktım, ağzı açık, buhar yok.','Tahsin görmedim diyor. Görmek istemedi. Ben bir daha dürbünsüz karar vermem.'] },
    { t: 'Paşa', x: ['Tahsin\'in köpeği bugün bir kadına hırladı. Kadın geri adım atmadı. Köpeklerden korkmayan insan olur, köpeği fark etmeyen insan olmaz.','Paşa yine de iki kez yanıldı. İkisi de et kokuyordu.'] },
    { t: 'Kasa kimin', x: ['İkmal sandığını kim bırakıyor diye bekledim. Kimse gelmedi. Arkamı döndüm, sandık oradaydı.','102\'ye sordum. "Biz yollamıyoruz," dediler. Ertesi gün "Tabii biz yolluyoruz," dediler. Aynı ses değildi.'] },
    { t: 'Kapı', x: ['Servis kapısını yumrukladı. Omzumla dayandım. Dokuz dakika sürdü.','Vazgeçince dışarıdan "Yavuz, benim," dedi. Kendi sesimdi. Işığı yüzüne tutunca kaçıyor, ışıktan değil, görülmekten korkuyor.'] },
    { t: 'Mezarlar', x: ['Arkaya beş mezar kazdık. Dördünde adam var. Beşincide yatan sabah gişeye geldi, sıraya girdi, belgesini uzattı.','Belgesi tamdı.'] },
    { t: 'Salıncak', x: ['Kışla çocukları için kurmuşlar. Rüzgâr yokken de sallanıyor.','Yüz iki kere saydım. Yüz ikide duruyor, sonra baştan başlıyor.'] },
    { t: 'Konteyner', x: ['Gece orada uyuyorum. Gişede uyuyunca biri karşıma oturup beni izliyor.','Yatağın yanına bir çizik atıyorum her gece. Bu sabah iki çizik vardı.'] },
    { t: 'Yüzüm', x: ['Aynada gözümü kırptım. Geç kırptı.','Tahsin\'e sordum: "Ben ne zamandır buradayım?" "Sen mi?" dedi. "Sen dün geldin evlat."'] },
    { t: 'Son not', x: ['Mor ışığı elime tuttum. Bunu sen de yapacaksın. Yapmadan önce şunu bil: Damarlar sonradan çıktı. Ben buraya insan geldim.','Kapıyı bekleyen, bir süre sonra kapının olur. Şahin-1 gelince binebiliyorsan bin. Yavuz.'] },
];
DATA.RANKS = [
  { p:0, ad:'Er' },
  { p:150, ad:'Onbaşı', perk:'termos', t:'Termos', d:'Akıl 15 fazla başlar' },
  { p:400, ad:'Çavuş', perk:'pil', t:'Yedek pil', d:'Her gün 1 fazla mor ışık' },
  { p:800, ad:'Üstçavuş', perk:'hat', t:'Özel hat', d:'101 her gün 1 arama fazla kabul eder' },
  { p:1400, ad:'Astsubay', perk:'kumanya', t:'Kışla kumanyası', d:'5 su, 5 erzak fazla' },
  { p:2200, ad:'Yüzbaşı', perk:'kasa', t:'Gişe kasası', d:'35 kupon fazla' },
];
DATA.CH = { durbun:'dürbün', ses:'ses', ani:'sicille çelişen söz', belge:'belge', uv:'mor ışık', geiger:'Geiger', el:'el', agiz:'ağız' };
DATA.TEASE = [null,
  'Uzakta bir kadın, küçük bir kızın adını sayıklıyor. Yarın kapıda olur.',
  'Telsizde bir cümle dönüp duruyor: "Sicilde ölü görünüyorum, ama geliyorum."',
  'Tahsin uykusunda konuştu: "Yarın ben gelirsem sakın açma."',
  'Yolda biri topallayarak yürüyor. Işığını gördü. Sabaha burada.'];
/* Oyuncu kadrosu: her anahtar insan/m_<anahtar>.js dosyasındaki tam bir insandır */
DATA.KADRO = { e: ['e8','e12','e2','e7','e14','e3','e11','e15','e13','e1','e6','e9','e10'], ey: ['e5','e4','e3','e11'], k: ['k3','k6','k2','k4','k1','k5'], ky: ['k9','k10','k3'], es: ['e16'], ks: ['k7','k8'], as: ['asker2'] };
DATA.TEN = { e10:[.24,.17,.14], e6:[.36,.26,.20], e13:[.62,.47,.36], e15:[.62,.47,.36], asker2:[.74,.58,.47], k1:[.60,.44,.34], e1:[.95,.84,.70], e9:[.95,.84,.70], k5:[.95,.82,.68], mubeccel:[.80,.64,.50], sen:[.9,.76,.63], rifat:[.86,.72,.62] };
DATA.SES = { elif:'elif', anne1:'zeynep', anne2:'zeynep', kemal:'kemal', selim:'selim', nermin:'nermin', tahsin:'tahsin', tahsin2:'tahsin', sen:'sen', postaci:'postaci', derya:'derya', tolga:'tolga', rifat:'rifat', mubeccel:'mubeccel', can:'ikiz', cem:'ikiz', adsiz:'adsiz' };
DATA.YUZ = { elif:'elif', anne1:'zeynep', anne2:'zeynep', kemal:'kemal', selim:'selim', nermin:'nermin', postaci:'postaci', derya:'derya', tolga:'tolga', rifat:'rifat', mubeccel:'mubeccel', adsiz:'adsiz' };
DATA.model = a => { if (a.m) return a.m; let h = 2166136261; for (const c of JSON.stringify([a.sex, a.w, a.jaw, a.hair, a.hc, a.nose, a.eye])) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; if (a.child) return a.sex === 'k' ? 'elif' : 'oglan'; const L = DATA.KADRO[a.sex + (a.old ? 'y' : '')]; return L[h % L.length]; };
if (typeof module !== 'undefined') module.exports = DATA;
