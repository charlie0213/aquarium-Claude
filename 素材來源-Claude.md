# 素材來源

Made by Claude

## 自製

生物、魚缸、造景、建築、貓咪的 3D 模型，所有動畫、圖示、音樂與音效，都是用本專案的程式產生。

## 改作與使用的素材

- **人物的臉、身體與部分頭髮**：以 VRoid Project 的 CC0 範例模型改作，抽出的資料在 `tools/models/base/`
- **字型**：jf open 粉圓（Huninn），SIL Open Font License 1.1，透過 `@fontsource/huninn` 使用
- **開源元件**：three.js、glTF Transform、meshoptimizer、three-mesh-bvh、Vite、vite-plugin-pwa 等，版本見 `package.json`，授權見各套件

## 生物資料

學名、體長、分布、水溫與習性參考下列來源。`src/data/species.ts` 裡標記 `est` 的水溫（〈模型清單-Claude.md〉標 * 的）沒有查到該物種的專屬數據，是依分布與相近物種訂的參考值，不要拿來當實際飼養的依據。圖鑑裡「舒適度」是遊戲規則，也不等於真實的飼養建議。

- 綜合資料庫：[FishBase](https://www.fishbase.se/)、[SeaLifeBase](https://www.sealifebase.ca/)、[Animal Diversity Web](https://animaldiversity.org/)、[MarLIN](https://www.marlin.ac.uk/)、[Reef Life Survey](https://reeflifesurvey.com/)、[GBIF](https://www.gbif.org/)
- 觀賞魚：[Seriously Fish](https://www.seriouslyfish.com/)、[ORA](https://www.orafarm.com/)、[Reef Builders](https://reefbuilders.com/)、[Fishkeeper](https://www.fishkeeper.co.uk/)、[PetMD](https://www.petmd.com/)、[UF/IFAS](https://ask.ifas.ufl.edu/publication/IN1301)
- 水族館、博物館與研究機構：[Georgia Aquarium](https://www.georgiaaquarium.org/)、[MBARI](https://www.mbari.org/)、[WHOI](https://www.whoi.edu/)、[NOAA](https://www.noaa.gov/)、[Florida Museum](https://www.floridamuseum.ufl.edu/)、[Australian Museum](https://australian.museum/)、[Natural History Museum](https://www.nhm.ac.uk/)、[國立科學博物館（日本）](https://www.kahaku.go.jp/)、[北海道立總合研究機構](https://www.hro.or.jp/)、[J-STAGE](https://www.jstage.jst.go.jp/)
- 日本的金魚、錦鯉、青鱂與櫻花蝦：[All About](https://allabout.co.jp/gm/gc/407511/)、[BE-PAL](https://www.bepal.net/play/birdwatching/64276)、[nippon.com](https://www.nippon.com/hk/guide-to-japan/gu900176/)、[靜岡縣](https://www.pref.shizuoka.jp/kensei/information/myshizuoka/1002255/1040934/1011244.html)
- 其他形態與名稱：維基百科（英文、中文、日文）的物種條目

異色款只收真實存在的品系或色型，例如紅色型花斑連鰭䲗（[ORA](https://www.orafarm.com/product/red-mandarin/)）、緋泥鰍（[日淡といっしょ](https://nittanwith.com/dojyo/)）、山吹黃金（[Champkoi](https://www.champkoi.com/pages/koi-variety/yamabuki-ogon)）。

「幻之生物」是虛構的，在遊戲與模型清單裡都有標明。造型為了可愛和看得清楚有簡化，遊戲裡的大小比例也不是真實比例。

## 外海的野生動物

鯨魚的動作（躍身擊浪、噴氣、舉尾下潛、浮窺）參考 [NOAA Stellwagen Bank](https://stellwagen.noaa.gov/visit/whalewatching/whale-behaviors.html)；飛魚參考 [Live Science](https://www.livescience.com/flying-fish.html)、[National Geographic](https://www.nationalgeographic.com/animals/fish/facts/flying-fish)。出現的頻率和距離是為了好看而訂的，不是真實的生態。

## 放到主畫面的教學

步驟參考 [MacRumors](https://www.macrumors.com/how-to/save-safari-bookmark-web-app-iphone-home-screen/)、[Tuckii](https://tuckii.app/blog/add-website-to-home-screen)、[Chrome for Developers](https://developer.chrome.com/blog/how_chrome_helps_users_install_the_apps_they_value?hl=zh-tw)、[gHacks](https://www.ghacks.net/2023/07/17/google-chrome-for-ios-now-lets-you-add-web-apps-to-your-home-screen/)、[BrowserHow](https://browserhow.com/how-to-add-site-on-home-screen-on-samsung-internet)。iPhone 主畫面版與瀏覽器的進度分開存，見 [WebKit 181849](https://bugs.webkit.org/show_bug.cgi?id=181849)。各家瀏覽器改版後，文字和位置可能會變。

## 極地冰海與救援的哺乳動物

- 裸海蝶：[Wikipedia](https://en.wikipedia.org/wiki/Clione_limacina)
- 南極磷蝦：[Australian Antarctic Program](https://www.antarctica.gov.au/about/animals/krill/)、[National Geographic](https://www.nationalgeographic.com/animals/invertebrates/facts/krill)
- 北極鱈、圓腹魚、鱷冰魚、東方狼魚：FishBase（[北極鱈](https://www.fishbase.se/summary/Boreogadus-saida)、[圓腹魚](https://fishbase.se/summary/4177)、[鱷冰魚](https://www.fishbase.se/summary/473)、[東方狼魚](https://fishbase.se/summary/SpeciesSummary.php?id=3812)）
- 巴布亞企鵝：[Wikipedia](https://en.wikipedia.org/wiki/Gentoo_penguin)
- 斑海豹：[NOAA Fisheries](https://www.fisheries.noaa.gov/species/spotted-seal)
- 海獺：[Georgia Aquarium](https://www.georgiaaquarium.org/animal/southern-sea-otter/)、[Animal Diversity Web](https://animaldiversity.org/accounts/enhydra_lutris/)、[SeaWorld](https://seaworld.org/animals/facts/mammals/sea-otter/)
- 白鯨：[NOAA Fisheries](https://www.fisheries.noaa.gov/species/beluga-whale)
- 瓶鼻海豚：[National Park Service](https://www.nps.gov/places/bottlenose-dolphin.htm)、[DOSITS](https://dosits.org/galleries/audio-gallery/marine-mammals/toothed-whales/bottlenose-dolphin)、[Frontiers in Marine Science](https://frontiersin.org/articles/10.3389/fmars.2022.923046/full)

沒有查到飼養水溫的生物，遊戲裡標示為「參考值」。救援任務的故事是虛構的。

## 章魚、烏賊與龜

- 真蛸：[Wikipedia](https://en.wikipedia.org/wiki/Common_octopus)、[Animal Diversity Web](https://animaldiversity.org/accounts/Octopus_vulgaris/)、[National Geographic](https://www.nationalgeographic.com/animals/invertebrates/facts/common-octopus)
- 虎斑烏賊：[FAO](https://fao.org/docrep/pdf/009/a0150e/a0150e12.pdf)；水溫參考 [Minton 等人的養殖研究](https://dx.doi.org/10.1023/A:1020535609516)
- 玳瑁：[NOAA Fisheries](https://www.fisheries.noaa.gov/species/hawksbill-turtle)
- 斑龜：[香港大學爬蟲資料](https://biosch.hku.hk/ecology/hkreptiles/turtle/Ocadia_sinensis.html)、[台灣淡水龜族群研究（Oryx）](https://www.cambridge.org/core/services/aop-cambridge-core/content/view/213EBA0F651DE79008364B154737E3A2/S0030605310000013a.pdf/population-status-and-distribution-of-freshwater-turtles-in-taiwan.pdf)

## 海之守護者

外形、體長與噴氣的樣子參考真實鯨魚：藍鯨 [Live Science](https://livescience.com/64459-blue-whale.html)、座頭鯨 [NOAA Fisheries](https://www.fisheries.noaa.gov/species/humpback-whale)、抹香鯨 [Sea Watch Foundation](https://www.seawatchfoundation.org.uk/wp-content/uploads/2020/07/Sperm-Whale.pdf)。名字、傳說、祝福與折扣是遊戲的虛構設定。
