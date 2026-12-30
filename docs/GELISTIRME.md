# Sektör-12

- `www/data.js`: hikâye, karakterler, diyaloglar, olaylar (`EVENTS`), sonlar. Metin değiştirmek için yalnızca bu dosya yeter.
- `www/engine.js`: kurallar ve denge (fiyatlar, süreler, kapasite, gün sıraları).
- `www/cizim.js`: yüzleri oyun sırasında çizer. `www/resim.js`: hazır sahneler, eller, ağızlar, tuşlar (`node arac/uret.js` üretir, elle değiştirme). `www/art.js`: ikisini ekrana koyar.
- `arac/`: sahnelerin modelleri (`sahneler.js`), muayeneler (`muayene.js`), arayüz parçaları (`parca.js`); `alanlar.js` dokunma alanlarını resmin üstünde gösterir.
- `www/audio.js`: kodla üretilen sesler.
- `www/ui.js`, `www/style.css`: ekranlar.
- `node test/sim.js`: kuralları doğrular, beş oyuncu tipiyle 10.000 oyun oynatır.
- `test/arayuz.js`: tarayıcı konsolunda `uitest(10)` arayüzü rastgele oynatır.

Gezgin (geri çevrilen taklitçi): kuralları `engine.js` içindeki `tik`, `kapi`, `sesle`; hız ve bedeller `GEZ` ile `gezTune`. Çizimleri `arac/bina.js`.

## 3B vardiya
Hikâye modunda gişe artık `www/dunya.js` içindeki birinci şahıs 3B dünyadır (kütüphanesiz WebGL 2). Harita `www/yapi.js` başındaki `HARITA` metnidir: `#` duvar, `,` iç zemin, `.` avlu, `W` pencere, `D` yan kapı, `K` ana kapı, `H` hücre. `ETK` listesi kullanılabilen eşyaları, `yaratik` kovalamayı, `ui.js` içindeki `kanca3` oyun kurallarıyla bağı tutar. Hızlı nöbet de 3B oynanır. WebGL 2 açılmazsa eski piksel gişe ekranı kullanılır.

- `www/yapi.js`: harita, mobilya, lambalar ve ışığın yüzeylere önceden hesaplanması.
- `www/gpu.js`: çizim motoru; malzemeler, gölgeler, hacimli ışık, cam, parlama.
- `www/iskelet.js`: yürüyüş, duruş, bakış ve el hareketleri. Yürüyüş, bekleyiş ve konuşma gerçek insan kayıtlarından gelir, basan ayak yere kilitlenir. Küçük hareketler (saate bakma, öksürme, göz siperi) `JEST` listesinde.
- `www/insan/hareket.js`: hareket verisi. Üretim: `python arac/insan/hareket.py kaynak/cmu www/insan/hareket.js`.
- `www/cizim.js` içindeki `govdeAg`, `basAg`, `el`: insan ve yaratık modelleri.
- `www/dunya.js`: oyuncu, çarpışma, yaratığın davranışı, eşya fiziği (`ESYA`, `TUR`). `KISA` listesi çizim çözünürlüğüdür; telefon zorlanırsa oyun kendiliğinden düşürür.

- `www/kisi.js`, `www/insan/`: MakeHuman tabanlı insanlar, giysiler, dokular. Üretim: `arac/insan/uret.py`, ardından `tulum.py`; yüzeyler `malzeme.py`, sonra kabartma için `yukseklik.py` (yükseklik `yuzey_b.webp` alfa kanalında). Ham dosyalar `kaynak/` içinde, yayına girmez.
- `www/ui.js` içindeki `EGT`: Tahsin'in 16 adımlık anlatımı. `www/dunya.js` içindeki `SAHNE`: sayfa üstü canlı sahneler; `muayene`: el ve ağız resimleri.
- `www/engine.js` içindeki `IS_GUN`, `IS_YER`: günlük dış işler (ikmal sandığı, kopuk tel, sigorta).

## Menü, kapılar ve arka avlu
Harita 20×36 hücredir; bina 20. satırda biter, arka avlu ondan sonra gelir. Avlunun ve yolun geometrisi `www/yapi.js` içinde `arkaAvlu` ve `yol` parçalarındadır. İç kapıların listesi `IC`, dünyadaki davranışları `www/dunya.js` içinde `kapiAdim`.
Servis kapısı güne kapalı başlar, akü yemez. Zorlanınca `S.kapiCan` düşer, sıfırda açılır; 55'in altında onarılır.
Aranacak yerler ve not yerleri `www/engine.js` içinde `ARA_YER`, `NOT_YER`; not metinleri `www/data.js` içinde `DATA.NOTLAR`. Bulunan notlar kariyerde (`n`) kalır.
Ayarlar `s12-ayar`, ses düzeyleri `s12-sesler`, konuşma türü `s12-konusma` anahtarında durur.

Gövde açıları `www/iskelet.js` içinde `SINIR` ile sınırlanır (dönme, öne eğim, yana yatma; radyan), kaydın kalıcı eğriliğini `duzelt` atar.

## Yeni insanlar, hareketler ve sesler
- `www/insan/m_<ad>.js`: Microsoft Rocketbox insanları; dokular aynı dosyanın içindedir (`tekdosya.py`). `www/data.js` içinde `KADRO` (kim çıkabilir), `YUZ` (hikâye kişileri), `TEN` (ağız yakın çekimi ten rengi). Yüz seçimi `engine.js` içinde `yuzSec`.
- `www/model.js` yükler, `www/oynat.js` hareketi çalar (`www/insan/klip.js`), ayağı yere kilitler, başı ve elleri hedefe götürür. Eski `iskelet.js` ve `kisi.js` yalnızca ağız yakın çekiminde çalışır.
- Üretim: `arac/insan2/` sırayla `indir.py`, `av.py` (Blender), `kl.py` (Blender), `klip.py`, `paket.py`, `tekdosya.py`. Ölçüm: `node arac/insan2/olc.js "$PWD/www"`.
- `www/ses/<ses>.js`: seslendirilmiş replikler. Metin değişirse `arac/ses/` içinde `metin.js`, `uret.py`, `denet.py` (konuşma tanıma ile denetim), `paketle.py`. Karşılığı olmayan metin sessiz kalır.

## Lisanslar
- MIT: Microsoft Rocketbox (karakterler ve hareketler), metni `www/insan/rocketbox-lisans.txt`; kaldırma.
- CC BY 4.0: kaanhgunay/pocket-tts-tr ses modeli, Kyutai Pocket TTS, VCTK örnek sesleri. Kyutai tts-voices içindeki expresso ve ears sesleri ticari kullanıma kapalıdır, kullanılmadı.
- CC0: MakeHuman sistem paketi, toigo, cortu, janexx, skins01-03, Poly Haven dokuları.
- Hareket kayıtları: mocap.cs.cmu.edu, Carnegie Mellon University (NSF EIA-0196217). Ticari kullanıma açık. BVH çevirisi: cgspeed.com.
- CC BY 4.0: Mindfront (Sweden); Elvaerwyn ve Punkduck.
- CC BY: Elvaerwyn.
Bu adlar oyunda Dosyalar > Emeği geçenler bölümünde görünür; kaldırma.
