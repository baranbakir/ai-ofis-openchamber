# AI Ofis: OpenChamber eklentisi

[English](README.md) | **Türkçe**

OpenChamber'da açık olan oturumu 3D ofis olarak gösterir. Her kök oturum bir ofistir, subagent'lar o ofisin personelidir. Claude Code sürümü ayrı bir projedir: [AI-Ofis](https://github.com/baranbakir/AI-Ofis).

![OpenChamber'da sohbetin yanında açık AI Ofis](docs/openchamber.jpg)

OpenChamber'ın dili Türkçeyse ofis Türkçe, değilse İngilizcedir.

## Kurulum

1. OpenChamber'da **Settings → Extensions** sayfasını açın.
2. **Folder, ZIP, or URL** alanına `https://github.com/baranbakir/ai-ofis-openchamber` adresini yapıştırıp ekleyin. Depoyu indirdiyseniz klasörün tam yolunu da yazabilirsiniz.
3. İzin penceresinde istenen iki izni onaylayın:
   - **Yerel servis**: olayları çeviren küçük Node süreci.
   - **OpenCode okuma**: oturumları ve olayları salt okunur izler. Oturum içeriğini görebilir; hiçbir yere göndermez, diske yazmaz.

Ofis sağdaki simge şeridinden sohbetin yanında, sol menüdeki **AI Ofis** satırından tam sayfa açılır. Klasörden kurulan eklenti o klasörden çalışır; klasörü taşırsanız yeniden ekleyin.

OpenChamber 2.10.0 veya üstü gerekir. 2.10.2 ve OpenCode 2.5.1 ile denendi. OpenChamber'ın VS Code sürümü eklenti yüklemez.

## Ne neyi gösterir

| OpenCode | Ofis |
| --- | --- |
| Kullanıcı isteği | Müdür planlar |
| Subagent | Yeni çalışan, görevi ve departmanıyla |
| `shell` | Teknisyen; sıfırdan farklı çıkış kodu hata sayılır |
| MCP aracı (`sunucu_arac`) | Rafta o sunucu |
| İzin isteği, soru | Karar kartı; yanıt verilince kalkar |
| Akıl yürütme, bağlam sıkıştırma | Düşünce küresi |
| Belge yazma (`.md`, `.txt`…) | Kütüphaneye arşiv |

Kart yalnızca bilgi verir; izinleri OpenChamber'ın kendi penceresinden yanıtlayın. Hiç oturum açık değilse en son hareket eden ofis görünür. Bir ofise ilk kez bakıldığında önceki olaylar değil, güncel hal kurulur.

## Geliştirme

```sh
git clone https://github.com/baranbakir/AI-Ofis.git ai-ofis
git clone https://github.com/baranbakir/ai-ofis-openchamber.git
cd ai-ofis && npm install
cd ../ai-ofis-openchamber && npm install
npm run build
npm run typecheck
npm test
```

AI-Ofis deposu yanda, adı tam olarak `ai-ofis` olan bir klasörde durmalıdır: 3D ofisin kaynağı ortaktır. Eklentiyi kullanmak için gerekmez; `panel/` ve `service/` derlenmiş ve kendi başına yeterlidir. Kaynak değişince derleyip bu iki klasörü de commit edin.

- `src/translate.ts`: OpenCode olaylarını ofis olaylarına çevirir.
- `src/office.ts`: oturum başına ofis hali; yeni olayları panele iter.
- `src/service.ts`: OpenChamber'ın başlattığı süreç.
- `src/panel.ts`: ofisi OpenChamber'a bağlayan panel.
- `test/opencode-2.5.1.jsonl`: gerçek OpenCode'dan, sahte modelle alınmış olay kaydı.

## Lisans

[MIT](LICENSE). Pakete gömülü kütüphaneler [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) dosyasındadır.
