# 素材來源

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

## 2026 年 12 月新增的魚種與救援動物

### 錦鯉與金魚

- 錦鯉各品種：[Wikipedia：Koi](https://en.wikipedia.org/wiki/Koi)、[Showa](https://en.wikipedia.org/wiki/Showa_(fish))；秋翠 [Champkoi](https://www.champkoi.com/pages/koi-variety/shusui)、[Koisale](https://koisale.com/pages/koi-varieties/shusui.html)；茶鯉 [Koisale](https://koisale.com/pages/koi-varieties/chagoi.html)、[Play It Koi](https://playitkoi.com/products/chagoi)
- 彗星：[Wikipedia](https://en.wikipedia.org/wiki/Comet_(goldfish))；珍珠鱗、水泡眼：[Pearlscale](https://en.wikipedia.org/wiki/Pearlscale)、[金魚品種一覽](https://en.wikipedia.org/wiki/List_of_goldfish_varieties)
- 江戶錦：[All About](https://allabout.co.jp/gm/gc/408465/)；土佐金、地金：[All About](https://allabout.co.jp/gm/gc/406213/)

### 溪流河川

- 粗首鱲：[典藏台灣](https://catalog.digitalarchives.tw/item/00/6d/af/4a.html)；高體鰟鮍：[FishBase](https://www.fishbase.se/summary/Rhodeus-ocellatus.html)、[Wikipedia](https://en.wikipedia.org/wiki/Rosy_bitterling)；明潭吻鰕虎：[Wikipedia](https://en.wikipedia.org/wiki/Rhinogobius_candidianus)
- 日本鰻：[研究論文](https://pmc.ncbi.nlm.nih.gov/articles/PMC3923831)；鯰魚：[Wikipedia](https://en.wikipedia.org/wiki/Amur_catfish)；虹鱒：[FishBase](https://www.fishbase.org/summary/Oncorhynchus_mykiss.html)、[Victorian Fisheries Authority](https://vfa.vic.gov.au/education/fish-species/rainbow-trout)
- 歐亞水獺：[Animal Diversity Web](https://animaldiversity.org/accounts/Lutra_lutra/)、[Trees for Life](https://treesforlife.org.uk/forest/european-otter/)；長江江豚：[Wikipedia](https://en.wikipedia.org/wiki/Yangtze_finless_porpoise)、[新京報](https://m.bjnews.com.cn/detail/161451992015174.html)、[CGTN](https://news.cgtn.com/news/2023-03-01/Yangtze-finless-porpoise-population-exceeds-1-200-in-China-1hOuJ66pdMk/index.html)

### 淡水水草

- 紅蓮燈：[Georgia Aquarium](https://www.georgiaaquarium.org/animal/cardinal-tetra/)、[Animal Diversity Web](https://animaldiversity.org/accounts/Paracheirodon_axelrodi)；三角燈魚：[Seriously Fish](https://seriouslyfish.com/species/trigonostigma-heteromorpha)；劍尾魚：[Wikipedia](https://en.wikipedia.org/wiki/Green_swordtail)；珍珠馬甲：[Seriously Fish](https://www.seriouslyfish.com/species/trichopodus-leerii)；玻璃貓：[Seriously Fish](https://seriouslyfish.com/species/kryptopterus-vitreolus)、[Discover Magazine](https://www.discovermagazine.com/planet-earth/how-the-ghost-catfish-turns-into-a-rainbow)
- 紅腹食人魚：[FishBase](https://www.fishbase.se/summary/Pygocentrus-nattereri)、[史密森國家動物園](https://www.nationalzoo.si.edu/animals/red-bellied-piranha)；珍珠魟：[Animal Diversity Web](https://animaldiversity.org/accounts/Potamotrygon_motoro/)；紅尾鯰：[Seriously Fish](https://seriouslyfish.com/species/phractocephalus-hemioliopterus)；巨骨舌魚：[National Geographic](https://www.nationalgeographic.com/animals/fish/facts/arapaima)、[史密森國家動物園](https://www.nationalzoo.si.edu/animals/arapaima)
- 亞馬遜河豚：[WWF](https://www.worldwildlife.org/species/amazon-river-dolphin)、[National Geographic](https://www.nationalgeographic.com/animals/mammals/facts/amazon-river-dolphin)；亞馬遜海牛：[Animal Diversity Web](https://animaldiversity.org/accounts/Trichechus_inunguis/)、[Wikipedia](https://en.wikipedia.org/wiki/Amazonian_manatee)

### 珊瑚礁

- 藍綠光鰓魚：[FishBase](https://www.fishbase.se/summary/Chromis_viridis.html)；六線龍：[Australian Museum](https://australian.museum/learn/animals/fishes/sixline-wrasse-pseudocheilinus-hexataenia/)；皇帝神仙：[Australian Museum](https://australian.museum/learn/animals/fishes/emperor-angelfish-pomacanthus-imperator/)；火焰神仙：[Reef Life Survey](https://reeflifesurvey.com/species/centropyge-loricula/)；小丑砲彈：[Australian Museum](https://australian.museum/learn/animals/fishes/clown-triggerfish-balistoides-conspicillum-bloch-schneider-1801/)
- 藍環章魚：[Natural History Museum](https://nhm.ac.uk/discover/blue-ringed-octopus-small-vibrant-deadly.html)；葉海龍：[Australian Museum](https://australian.museum/learn/animals/fishes/leafy-seadragon-phycodurus-eques/)、[Wikipedia](https://en.wikipedia.org/wiki/Leafy_seadragon)
- 儒艮：[GBRMPA](https://www.gbrmpa.gov.au/learn/animals/dugong)、[National Geographic](https://www.nationalgeographic.com/animals/mammals/facts/dugong)；赤蠵龜：[NOAA Fisheries](https://www.fisheries.noaa.gov/species/loggerhead-turtle)

### 大洋

- 秋刀魚：[FishBase](https://fishbase.se/summary/Cololabis-saira)；白帶魚：[Australian Museum](https://australian.museum/learn/animals/fishes/largehead-hairtail-trichiurus-lepturus/)；巴拉金梭魚：[Florida Museum](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/great-barracuda)；雨傘旗魚：[Animal Diversity Web](https://animaldiversity.org/accounts/Istiophorus_platypterus)、[Florida Museum](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/sailfish)
- 大白鯊：[NOAA Fisheries](https://fisheries.noaa.gov/species/white-shark)；紫紋海刺水母：[Wikipedia](https://en.wikipedia.org/wiki/Chrysaora_colorata)、[MBARI](https://dsg.mbari.org/dsg/view/concept/Chrysaora%20colorata)；革龜：[NOAA Fisheries](https://fisheries.noaa.gov/species/leatherback-turtle)、[National Park Service](https://www.nps.gov/pais/learn/nature/leatherback.htm)

### 深海

- 尖牙魚：[WHOI](https://www.whoi.edu/ocean-learning-hub/ocean-facts/fangtooth/)、[Australian Museum](https://australian.museum/learn/animals/fishes/fangtooth-anoplogaster-cornuta-valenciennes-1833/)；海豬：[MBARI](https://www.mbari.org/animal/sea-pig/)、[Interactive Oceans](https://interactiveoceans.washington.edu/05/2023/sea-pig/)；軟隱棘杜父魚：[National Geographic](https://www.nationalgeographic.com/animals/fish/facts/blobfish)
- 蝰魚：[Australian Museum](https://australian.museum/learn/animals/fishes/sloanes-viperfish-chauliodus-sloani/)、[WHOI](https://www.whoi.edu/ocean-learning-hub/ocean-facts/sloanes-viperfish)；寬咽魚：[Australian Museum](https://australian.museum/learn/animals/fishes/pelican-eel-eurypharynx-pelecanoides/)；歐氏尖吻鯊：[研究論文](https://pmc.ncbi.nlm.nih.gov/articles/PMC4901258)、[Australian Museum](https://australian.museum/learn/animals/fishes/goblin-shark-mitsukurina-owstoni/)
- 北象鼻海豹：[Marine Mammal Center](https://www.marinemammalcenter.org/animal-care/learn-about-marine-mammals/pinnipeds/northern-elephant-seal)、[National Geographic](https://nationalgeographic.com/animals/article/elephant-seals-sleep-two-hours-california-ocean)；侏儒抹香鯨：[NOAA Fisheries](https://www.fisheries.noaa.gov/species/dwarf-sperm-whale)、[Animal Diversity Web](https://animaldiversity.org/accounts/Kogia_sima)

### 極地冰海

- 太平洋鯡：[FishBase](https://www.fishbase.se/summary/Clupea-pallasii)、[Alaska Department of Fish and Game](https://www.adfg.alaska.gov/index.cfm?adfg=herring.main)；北極紅點鮭：[Yukon](https://yukon.ca/en/arctic-char)；國王企鵝：[Animal Diversity Web](https://animaldiversity.org/accounts/Aptenodytes_patagonicus)；格陵蘭鯊：[National Geographic](https://www.nationalgeographic.com/animals/fish/facts/greenland-shark)、[Live Science](https://www.livescience.com/55736-greenland-sharks-longest-lived-vertebrates.html)

螢火川靈、深淵燈籠龍是虛構的。
