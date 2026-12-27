# goddard — bu deponun ilk tam filmi: "Ay Profesörü"

Yuxor 3D v4 ile baştan sona üretilmiş ilk film: 80 saniye, Türkçe; İngilizce sürümü de var. Yeni bir film için
başlangıç noktası. V4 sürümünde objeleri Three.js oluşturur.

## Yeni bir film için

```bash
S=~/.codex/skills/yuxor-3d-v4
mkdir -p src/videos out public stories/<isim>
cp $S/templates/goddard/project/package.json $S/templates/goddard/project/tsconfig.json .
cp -r $S/templates/goddard/project/src .                        # index.ts + Root.tsx
npm install                                                      # three@0.170.0, postprocessing@6.36.6, @react-three/postprocessing@3.0.4
cp -r $S/templates/goddard/video  src/videos/<isim>
cp -r $S/templates/scripts scripts
cp -r $S/templates/goddard/story/voice stories/<isim>/voice      # örnek zamanlamalar; yeni sesle değişecek
cp $S/templates/props/props.ts src/videos/<isim>/
```

Ardından iki yolu değiştir:

- `src/videos/<isim>/story.ts`: `stories/goddard/voice/words.json` → `stories/<isim>/voice/words.json`
- `src/Root.tsx`: kompozisyon adı ve import yolu

İngilizce sürüm için ayrı bir klasör: `src/videos/<isim>_en/`. Ortak dosyalar bağlantı (symlink) olabilir;
dile bağlı beş dosya `video_en/` içinden gelir. Örnekte `stories/<isim>_en/voice/words.json` da ayrı.

İlk kontrol: `COMP=GoddardShort node scripts/bridge-stills.mjs out/t_ 100,900,1900 0.5`
(üç kare: gece laboratuvarı, karlı çiftlik, kalkış). `npx tsc --noEmit` çıkışında `scripts/mc-direct.mts`
ile ilgili hatalar upstream'in Minecraft yardımcısından gelir; bu şablonla ilgisi yok.

## Ne korunur, ne değişir

| Korunan (makine) | Değişen (hikaye) |
|---|---|
| `ink.ts`, `lensblur.ts`, `grade.ts`, `lights.ts`, `paint.ts`, `build.ts`, `shade.ts` | `story.ts`: çekim planı, her kesim bir kelimeye kilitli |
| `toon.ts` (karakter çizimi), `cardshade.ts` | `cast.ts`: kim nerede, hangi ifadede |
| `solids.ts`: `frame_check` için çarpışma ve z-fight kaydı | `sets.ts`: setlerin geometrisi |
| `Subtitle.tsx`: gömülü tek satır altyazı | `layout.ts`: setlerin işaret noktaları (metre) |
| `Bridge.tsx`: kompozisyon ve görüntü işleme zinciri | `filmfx.ts`: filme özel efekt kartları |
| | `world.ts`'teki setler ve objeler, `words.ts`, objeler, senaryo |

## Dosyaların rolleri

| Dosya | Ne |
|---|---|
| `video/` | Türkçe filmin kaynak kodu → `src/videos/<isim>/` |
| `video_en/` | İngilizce sürümün dile bağlı beş dosyası (`Bridge.tsx`, `cast.ts`, `story.ts`, `world.ts`, `words.ts`). Ortak kod `../<isim>/…` adresinden gelir; `Subtitle.tsx` kopya ya da bağlantı (symlink). |
| `story/` | Senaryo (Türkçe ve İngilizce), kaynak tablosu ve iki dil için örnek `words.json` |
| `audio/` | Bu filmin müziği, efekt yerleşimi ve miksajı (`score_goddard.py`); efekt kayıtlarının kaynakları |
| `project/` | `src/Root.tsx` (iki kompozisyon), `src/index.ts`, `package.json`, `tsconfig.json` |

## Objeler

`world.ts` içindeki `loadKit()` modelleri `props.ts` fonksiyonlarıyla kurar. Her dünya kendi klonunu alır.
`layout.ts` yerleşimi, `applyMat` görünümü belirler. Satürn kademeleri kendi koyu halkalarını da taşır.
İngilizce sürümde ortak `props.ts` dosyasını Türkçe klasöründen içe aktar.

## Sayılar ve beat numaraları

- Bu film sayıları ayrı bir "söylenen metin" dosyasıyla ve elle yazılmış bir eşlemeyle çözdü (`words.ts`
  içindeki `SUBWORDS`). Yeni filmlerde bunun yerine `templates/scripts/gen_voice.py` ve `{{yazıyla|rakam}}`
  belirteci var.
- Beat numaraları bu şablonda **0'dan** başlar (`B(0, …)` ilk satır). `gen_voice.py` de varsayılan olarak
  0'dan başlar; upstream `rail` şablonu 1'den başlar, orada `--beat-from 1` ver.

## İkinci tur inceleme düzeltmeleri (şablona eşitlendi)

- Açılış artık ay penceresiyle açılıp profesöre çekiliyor; editör gazeteyi göğüs hizasında tutuyor.
- Gece sahnesindeki V-2'nin gövdesi açık renge çevrildi; pencere çubukları ve derin denlik eklendi.
- Altyazı parçaları artık kelimelerin gerçek zamanlarıyla değişiyor (ilk turda her cümlenin ilk parçası
  düşüyordu); teslim edilen `.srt` de rakamları gösteriyor.
- Uzer bekleme planları yan doğru kayarak oynuyor; ateşleme anlarında alev kartları var.

## Hâlâ bilinen zayıflar

- Patent sahnesi (~8 saniye, "proof") hâlâ masa üstündeki belgelerde geçiyor; artık yan kaymayla oynuyor ama
  tek plan.

## Doğrulama

Şablon, bu dosyadaki adımlarla boş bir klasörde kuruldu ve filmle karşılaştırıldı: sıkıştırma farkı düzeyinde
aynı çıktı. İlk kurulumda yedi kare (Türkçe ve İngilizce, kademe ayrılması dâhil); filmin ikinci tur
inceleme düzeltmeleri (ay-öncelikli açılış, V-2 gece okunurluğu, altyazı parçalama, kamera rayı) şablona
eşitlendikten sonra dört kareyle yeniden doğrulandı.

Bu şablon filmin referans kodudur: makine dosyalarındaki iyileştirmeler önce gerçek filmde denenir, sonra
buraya gelir.
