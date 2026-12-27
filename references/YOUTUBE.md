# YouTube Shorts için V4 yayın akışı

## Editör görevi

Sadece kullanıcının videosunu işle. Script, zamanlı altyazılar, kaynaklar, lisanslar, gerçek video ve kapanış karesini incele. Kullanıcı yalnızca metin istiyorsa mevcut bağlamdan metin üret. Video yoksa süre, kapak ve ses kontrolü yapılmış gibi davranma. Yeni filmlerde ilk iki saniyeyi, ilk cümleyi ve başlığı aynı soruya bağla. Önemli yüzleri, nesneleri ve altyazıları Shorts arayüzünden uzak tut.

Film başına ayrı bir çıktı klasörüne youtube.json, studio.txt ve mümkünse cover.jpg yaz. Metinleri asistan her öyküye özel üretir. Python aracı bu metinleri denetler ve API'ye aktarır. Yeniden çalıştırırken kullanıcının düzenlemelerini koru.

- Üç farklı başlık üret. Birinde merak sorusu, birinde aranabilir özel ad, diğerinde tarih veya beklenmedik ayrıntı kullan. İlkini öneri olarak seç, gerekçesini kullanıcıya bir cümleyle söyle. Önemli kelimeleri başa al. Telefonda okunabilmesi için mümkünse 40–65 karakter hedefle. API sınırı 100 karakter. Efsaneyi olgu gibi sunma, sürprizi başlıkta açıklama.
- Açıklamanın ilk iki satırı izleyiciye olayın ne zaman ve nerede geçtiğini, hangi sorunun yanıtlandığını söylesin. Doğal arama terimleri, kaynak bağlantıları, gerekli ses ve müzik atıfları, varsa kurmaca bilgisi ekle. En fazla üç alakalı hashtag kullan. #Shorts zorunlu değildir. Açıklama en fazla 5000 UTF-8 baytı. Başlıkta ve açıklamada açı işareti kullanma.
- Tags alanına kısa arama ifadeleri, yabancı isimler ve yazım varyantlarını koy. Gereksiz tekrar ve ilgisiz gündem etiketlerinden kaçın. Animasyonda kategori 1, eğitsel kanalda tercihe göre 27. Dil kodunu videonun sesinden belirle.
- studio.txt başlığı, açıklamayı, virgülle ayrılmış etiketleri ve alternatif başlıkları ayrı bölümlerde içersin. Alternatifleri veya iç notları API açıklamasına ekleme.
- Videodan üç olası kareyi telefon boyutunda kontrol et. Net, yüzü kesilmeyen, merak uyandıran ve sürprizi bozmayan kareyi coverFrame alanına yaz. Sıfırdan başlayan kare numarasını fps'ye bölerek zamanı bul. ffmpeg ile o kareyi cover.jpg olarak çıkar. Shorts özel kapak yüklemeyi desteklemeyebilir. Varsayılan thumbnail null kalsın. YouTube mobil uygulamasında seçilebilecek zamanı paylaş.
- Çocuklara yönelik olup olmadığına yalnızca çizim stilinden karar verme. Kullanıcının veya kanalın açık beyanı yoksa selfDeclaredMadeForKids null kalır. Yüklemeden önce bu kararı al. Gerçekçi sentetik olaylar ve yanıltıcı gerçek kişi tasvirlerinde YouTube'un değiştirilmiş içerik açıklamasını değerlendir. Basit, gerçekçi olmayan çizgi animasyon ile gerçek bir kişiyi taklit eden ses farklıdır. Karar belirsizse yükleme öncesi netleştir. Ücretli tanıtım gibi ek beyanlar varsa Studio'da kontrol ettir.
- Video tek başına izlendiğinde altyazılar gömülü olmalı. Erişilebilirlik için zamanlı SRT'yi ayrıca hazırlayabilirsin. API altyazı yüklemesi daha geniş izin gerektirir. Gerekmiyorsa captions null kullan.

## Manifest örneği

Dosya yolları youtube.json konumuna göredir. Şablon değerlerini filme göre değiştir. check komutunun geçmesi yayın izni anlamına gelmez.

```json
{
  "video": "../film.mp4",
  "title": "Fransızlar Kaleye Gerçekten Tuvaletten mi Girdi?",
  "alternatives": ["Gaillard Kalesi Nasıl Düştü?", "1204 Kuşatmasının Pencere Sırrı"],
  "description": "1204’te Normandiya’da bir kuşatma. Askerler surları nasıl geçti?",
  "tags": ["Gaillard Kalesi", "Orta Çağ"],
  "categoryId": "1",
  "language": "tr",
  "privacy": "private",
  "selfDeclaredMadeForKids": null,
  "containsSyntheticMedia": false,
  "captions": null,
  "thumbnail": null,
  "coverFrame": 751
}
```

## Teknik kontrol ve hesap

V4 standardı 1440×2560, 30 fps ve en fazla 180 saniye. Bu boyutlar yerel üretim standardıdır. YouTube'un tüm yüklemelerine zorunlu değildir. Ayrı sessiz render varsa son miksle birleştir. Kaynağı koru ve yeni ada yaz.

```bash
ffmpeg -n -i silent.mp4 -i master.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 256k -movflags +faststart film.mp4
S="$HOME/.codex/skills/yuxor-3d-v4"
M="out/youtube/youtube.json"
python3 "$S/scripts/youtube.py" check "$M"
python3 "$S/scripts/youtube.py" package "$M"
```

Önce asistan youtube.json dosyasını hazırlar. check ve package çevrimdışı çalışır. package manifestteki üç başlığı doğrular, studio.txt ve cover.jpg üretir. Mevcut dosyaları korur. --replace sadece mevcut metin ve kapak bilinçli olarak yenilenecekse kullanılır. FFmpeg, ffprobe ve Python 3.10+ gerekir. Kısa bir bölüm dinle, dilleri ve ses eşleşmesini kontrol et. Sessizlik kontrolü doğru anlatımın seçildiğini tek başına göstermez.

Kullanıcı hesap bağlantısı veya yükleme isterse [Google Cloud Console](https://console.cloud.google.com/apis/library/youtube.googleapis.com) üzerinden YouTube Data API v3 etkinleştirilmiş bir proje kullan. Google Auth Platform'da izin ekranını, gerekiyorsa test kullanıcısını ve Desktop app OAuth istemcisini ayarla. Anahtar veya servis hesabı tek başına yeterli değildir. İndirilen istemci JSON dosyası yerelde kalır. Kullanıcıdan gizli içeriği sohbete yapıştırmasını isteme.

```bash
D="${XDG_CONFIG_HOME:-$HOME/.config}/yuxor-3d-v4"
install -d -m 700 "$D"
# İndirilen istemci dosyasının gerçek yolunu kullan. Mevcut dosyayı izinsiz değiştirme.
install -m 600 /path/to/desktop-client.json "$D/client_secret.json"
uv run "$S/scripts/youtube.py" channel "$M"
```

uv betik bağımlılıklarını yalıtılmış olarak kurar. İlk kullanımda kullanıcı tarayıcıda hesap seçer. Kanal adı ve kimliğini doğrula. Tokenlar yalnızca yerel yapılandırma dizinindedir. Altyazı olmadan youtube.upload ve youtube.readonly, altyazı varsa youtube.force-ssl kapsamı kullanılır. İkinci kapsam için ayrı izin ekranı açılabilir. İzin iptali Google hesap bağlantılarından yapılır.

## Yetkilendirilmiş yükleme

Kullanıcı yükleme istediyse mevcut talimatlarını uygula. Görünürlük belirtilmemişse private kullan. unlisted veya public ancak açık kullanıcı tercihiyle hem JSON hem komutta eşleştirilir. Kullanıcı yalnızca paket istediyse burada dur. OAuth onayı, yayın talimatı yerine geçmez.

```bash
uv run "$S/scripts/youtube.py" upload "$M" --channel-id "$CHANNEL_ID" --visibility private
```

Kanal kimliğini channel çıktısından al. API videos.insert ile parçalı yükleme yapar. Geçici hatalarda aynı oturumda tekrar dener. Kayıtlar yapılandırma klasörünün uploads altındadır. Video kimliği ve URL ek işlemlerden önce kaydedilir. Ek işlem başarısız olursa önce Studio'da video ve altyazıları incele. Aynı komut mevcut ID üzerinden eksik ekleri tekrar dener. ID olmadan kesilen yükleme otomatik yinelenmez. Studio'da yüklenmediğini doğrulamadan kaydı kaldırma. Hesap değişikliği gerekiyorsa tokenı paylaşmadan ilgili yetkiyi iptal edip yenile.

Yanıttaki kimliği, gerçek görünürlük bilgisini ve varsa eksik ekleri kullanıcıya bildir. Doğrulanmamış API projelerinde YouTube videoyu gizli tutabilir. Yükleme yanıtı işleme, Shorts sınıflandırması veya herkese açık yayın garantisi vermez. Yetkili bir kanal işlemi istenmedikçe denemeler yerel veya taklit API ile sınırlıdır.

[Video yükleme](https://developers.google.com/youtube/v3/docs/videos/insert) · [Altyazı](https://developers.google.com/youtube/v3/docs/captions/insert) · [Kapak](https://support.google.com/youtube/answer/72431) · [Sentetik içerik](https://support.google.com/youtube/answer/14328491)

## Zorunlu kapak kuralı

Her V4 videosunda ayrı bir `cover.jpg` üret. Kapak, filmin içinden alınmış basit bir kare olarak bırakılmamalı. Yuxor görsel dilinde yeniden düzenlenmiş, telefonda okunaklı tek odaklı bir kompozisyon olmalı. En fazla üç kelimelik kapak metni kullan ve başlığın tamamını kapağa kopyalama. Karakter yüzü, ana nesne ve güçlü kontrast Shorts boyutunda okunmalı. Manifestte `thumbnail` alanı `cover.jpg` olmalı. `youtube.py upload` thumbnail yüklemesini tamamlamadan teslim raporu verme. YouTube Shorts bazı yüzeylerde özel thumbnail yerine video içinden kare gösterebilir. API yanıtı başarılıysa bunu raporda belirt.
