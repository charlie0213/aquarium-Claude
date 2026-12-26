// Made by Claude — 水族生物圖鑑：真實物種與牠們喜歡的環境。數據來源見 素材來源-Claude.md
export type ZoneId = 'fresh' | 'japan' | 'reef' | 'ocean' | 'deep' | 'polar';
export type Water = 'f' | 's';
export type Sub = 'sand' | 'gravel' | 'soil' | 'white' | 'black' | 'mud';
export type Tag = 'plant' | 'float' | 'wood' | 'rock' | 'cave' | 'leaf' | 'moss' | 'grass' | 'coral' | 'anemone' | 'sponge' | 'shell' | 'land' | 'stream' | 'open' | 'dark' | 'vent' | 'ruin' | 'jp' | 'ice';
/** 怎麼移動：游泳方式決定骨幹怎麼擺動 */
export type Mode = 'fish' | 'jelly' | 'ray' | 'upright' | 'mola' | 'crawl' | 'slow' | 'squid' | 'paddle' | 'root' | 'whale';
/** 在缸裡的習性 */
export type Way = 'school' | 'swim' | 'bottom' | 'drift' | 'cruise' | 'root' | 'climb';
export interface Species { id: string; n: string; s: string; z: ZoneId; /** 0 常見 1 特別 2 稀有 3 幻之生物 */ t: 0 | 1 | 2 | 3; /** 遊戲裡的身長 */ len: number; mode: Mode; way: Way; w: Water; /** 建議水溫 */ T: [number, number]; /** 沒有查到專屬數據，為參考值 */ est?: 1; sub: Sub[]; like: Tag[]; /** 一起住幾隻比較安心 */ pal: number; /** 需要的缸寬 */ room: 1 | 2 | 3; real: string; from: string; fact: string; /** 真實存在的品系或色型；空白表示沒有查到紀錄，不做異色款 */ alt: string; act: string; actn: string; acc: string }
type Row = [id: string, n: string, s: string, z: ZoneId, t: 0 | 1 | 2 | 3, len: number, mode: Mode, way: Way, T: [number, number], est: 0 | 1, sub: string, like: string, pal: number, room: 1 | 2 | 3, real: string, from: string, fact: string, alt: string, act: string, actn: string, acc: string];
const R: Row[] = [
  // ── 淡水水草 ──
  ['guppy', '孔雀魚', 'Poecilia reticulata', 'fresh', 0, .2, 'fish', 'swim', [18, 28], 0, 'soil sand', 'plant float', 3, 1, '約 3–6 公分', '南美洲東北部與千里達', '原產南美洲東北部，現在至少已被引入 69 個國家。喜歡安靜、長滿水草的溫暖水域。', '全紅', 'twirl', '開扇轉圈', 'bow'],
  ['neon', '霓虹燈魚', 'Paracheirodon innesi', 'fresh', 0, .15, 'fish', 'school', [20, 26], 0, 'sand soil', 'wood leaf dark', 6, 1, '約 3 公分', '亞馬遜河流域的黑水與清水支流', '住在被落葉染成茶色的微酸森林小溪。到了晚上，身上的藍色光帶會變暗。', '鑽石頭', 'flash', '一起閃光', 'lamp'],
  ['panda', '熊貓鼠魚', 'Hoplisoma panda', 'fresh', 0, .19, 'fish', 'bottom', [20, 25], 0, 'sand', 'wood leaf', 3, 1, '約 4 公分', '秘魯的亞馬遜河上游', '會衝到水面吞一口空氣，再用腸子的後段吸收氧氣。喜歡在細沙上翻找食物。', '', 'dash', '衝上去吸口氣', 'panda'],
  ['zebradanio', '斑馬魚', 'Danio rerio', 'fresh', 0, .16, 'fish', 'school', [17, 25], 0, 'gravel sand', 'stream plant', 6, 1, '約 4 公分', '印度與孟加拉的池塘與稻田', '在實驗室裡幫助科學家研究生命的小明星，野外常住在水流緩慢的池塘與稻田。', '豹紋斑馬', 'zip', '急轉彎衝刺', 'cap'],
  ['tigerbarb', '四間魚', 'Puntigrus tetrazona', 'fresh', 0, .2, 'fish', 'school', [20, 26], 0, 'sand gravel', 'plant wood', 6, 1, '約 5–7 公分', '蘇門答臘等地的沼澤與溪流', '成群的時候最安心，會彼此追來追去玩耍。', '綠四間', 'chase', '追逐遊戲', 'scarf'],
  ['cherryshrimp', '櫻花蝦', 'Neocaridina davidi', 'fresh', 0, .13, 'crawl', 'climb', [18, 27], 0, 'soil', 'moss plant', 4, 1, '約 3 公分', '東亞', '整天忙著在水草上撿藻類吃，莫絲叢是牠最愛的餐廳。', '藍絲絨', 'wave', '搓搓小手', 'leaf'],
  ['nerite', '斑馬螺', 'Neritina natalensis', 'fresh', 0, .13, 'slow', 'bottom', [22, 26], 0, 'gravel soil', 'rock wood', 1, 1, '約 2–3 公分', '非洲東岸的河口與溪流', '刮藻高手。寶寶要到鹹鹹的半淡鹹水裡才能長大，所以在淡水缸裡不會生一大堆。', '', 'peek', '縮進殼裡', 'cap'],
  ['angel', '神仙魚', 'Pterophyllum scalare', 'fresh', 1, .34, 'fish', 'swim', [24, 30], 0, 'sand soil', 'plant wood', 2, 2, '約 15 公分', '亞馬遜河等南美洲水系', '把卵產在葉子上，爸爸媽媽輪流用鰭搧水、趕走敵人。喜歡長得高高的水草。', '白金', 'glide', '展翅滑行', 'halo'],
  ['betta', '泰國鬥魚', 'Betta splendens', 'fresh', 1, .24, 'fish', 'swim', [24, 30], 0, 'soil', 'plant float leaf', 1, 1, '約 6 公分', '泰國的淺水沼澤與稻田', '有能直接呼吸空氣的迷鰓。爸爸會在水面吐泡泡做巢，並守護裡面的卵。', '純白', 'flare', '張開華麗大鰭', 'crown'],
  ['ram', '荷蘭鳳凰', 'Mikrogeophagus ramirezi', 'fresh', 1, .2, 'fish', 'bottom', [27, 30], 0, 'sand', 'plant wood rock', 2, 1, '約 4–5 公分', '南美洲的奧里諾科河流域', '名字有荷蘭，老家卻在南美洲。喜歡溫度很穩定的暖水。', '電光藍', 'bowdance', '求偶點頭舞', 'crown'],
  ['pleco', '鬍子異型', 'Ancistrus sp.', 'fresh', 1, .27, 'fish', 'climb', [22, 27], 0, 'sand gravel', 'cave wood', 1, 1, '約 12 公分', '南美洲', '公的嘴邊長滿鬍鬚，會住在洞裡照顧卵。愛刮食沉木表面。', '黃金鬍子', 'stick', '吸在玻璃上', 'beard'],
  ['amano', '大和藻蝦', 'Caridina multidentata', 'fresh', 1, .16, 'crawl', 'climb', [18, 26], 0, 'soil gravel', 'moss plant', 3, 1, '約 5 公分', '日本、台灣等地的溪流', '溪流裡的清潔隊。寶寶要漂到鹹水裡才能長大，長大後再回到淡水。', '', 'snack', '搶到食物就跑', 'leaf'],
  ['axolotl', '六角恐龍', 'Ambystoma mexicanum', 'fresh', 2, .4, 'paddle', 'bottom', [16, 18], 0, 'sand', 'cave plant dark', 1, 2, '約 23 公分', '墨西哥的霍奇米爾科湖', '其實是蠑螈，不是魚。頭上羽毛般的是外鰓。比多數觀賞魚更需要涼涼的水。', '野生色', 'smilewave', '揮手微笑', 'flower'],
  ['discus', '七彩神仙', 'Symphysodon aequifasciatus', 'fresh', 2, .34, 'fish', 'swim', [26, 30], 0, 'sand', 'wood leaf', 4, 2, '約 14 公分', '亞馬遜河流域', '小魚會貼在爸媽身上，吃牠們皮膚分泌的黏液長大，大約兩個星期。', '藍松石', 'parade', '圓盤巡遊', 'halo'],
  ['arowana', '亞洲紅龍', 'Scleropages formosus', 'fresh', 2, .66, 'fish', 'cruise', [24, 30], 0, 'sand gravel', 'wood open', 1, 3, '約 90 公分', '東南亞的黑水溪流', '爸爸會把卵和小魚含在嘴裡保護。野外很多地方已經看不到牠了，國際貿易受到嚴格管制。', '過背金龍', 'leap', '躍出水面', 'dragon'],
  ['stripeturtle', '斑龜', 'Mauremys sinensis', 'fresh', 1, .32, 'paddle', 'bottom', [18, 28], 1, 'gravel sand', 'land plant wood', 1, 2, '背甲平均約 20 公分', '台灣、中國南部等地的低地河流與池塘', '台灣數量最多、分布最廣的原生淡水龜。頭和脖子上有許多細細的黃色條紋，水草和水裡的小蟲都吃。', '', 'sunbath', '伸長脖子曬太陽', 'strawhat'],
  // ── 日式金魚錦鯉 ──
  ['wakin', '和金', 'Carassius auratus', 'japan', 0, .26, 'fish', 'swim', [18, 26], 1, 'gravel sand', 'plant jp', 2, 1, '約 15–20 公分', '由中國傳入日本後培育', '金魚的基本款，體型最接近祖先鯽魚，也是最會游的一種。', '更紗和金', 'zip', '元氣衝刺', 'hachimaki'],
  ['ryukin', '琉金', 'Carassius auratus', 'japan', 0, .26, 'fish', 'swim', [18, 26], 1, 'gravel sand', 'plant jp', 2, 1, '約 15 公分', '經琉球傳入日本，因此得名', '圓滾滾的身體配上長長的裙襬尾巴。', '三色琉金', 'twirl', '裙襬轉圈', 'bow'],
  ['medaka', '青鱂', 'Oryzias latipes', 'japan', 0, .13, 'fish', 'school', [18, 24], 0, 'soil gravel', 'float plant jp', 5, 1, '約 3–4 公分', '日本的稻田與小河', '1994 年搭太空梭上太空，成為第一種在太空中產卵並孵化的脊椎動物。', '幹之', 'space', '無重力翻轉', 'helmet'],
  ['shubunkin', '朱文金', 'Carassius auratus', 'japan', 0, .28, 'fish', 'swim', [18, 26], 1, 'gravel sand', 'plant open', 2, 2, '約 20 公分', '日本培育', '用三色出目金和緋鮒、和金交配出來的品種，身上像潑了藍、紅、黑的顏料。', '', 'glide', '長尾滑行', 'hachimaki'],
  ['dojo', '泥鰍', 'Misgurnus anguillicaudatus', 'japan', 0, .32, 'fish', 'bottom', [10, 25], 0, 'mud sand', 'leaf plant', 2, 1, '約 15 公分', '東亞的稻田與泥底溪流', '能用腸子呼吸空氣。據說變天之前會特別躁動，所以又叫天氣魚。', '緋泥鰍', 'burrow', '鑽進沙裡只露頭', 'strawhat'],
  ['sujiebi', '條紋沼蝦', 'Palaemon paucidens', 'japan', 0, .16, 'crawl', 'climb', [15, 25], 1, 'gravel sand', 'plant rock', 3, 1, '約 3–5 公分', '日本的湖泊與河川', '透明的身體配上細細的黑條紋。越往北方住的族群，卵越大、數量越少。', '', 'wave', '舉起小鉗子', 'leaf'],
  ['sawagani', '澤蟹', 'Geothelphusa dehaani', 'japan', 0, .2, 'crawl', 'bottom', [15, 23], 1, 'gravel', 'rock land stream', 1, 1, '約 2–3 公分（殼寬）', '日本特有，本州到屋久島的溪流', '日本唯一一輩子都在淡水生活的蟹。媽媽會把卵和小蟹抱在肚子下保護。', '藍色型', 'claws', '左右揮螯', 'strawhat'],
  ['ishigame', '日本石龜', 'Mauremys japonica', 'japan', 1, .3, 'paddle', 'bottom', [18, 26], 1, 'gravel', 'land rock wood', 1, 2, '約 11–20 公分', '日本特有，池塘、溪流與水田', '晴天喜歡爬到石頭或沉木上曬太陽，冬天在水底的落葉堆裡冬眠。現在數量變少，被列為近危。', '', 'sunbath', '伸長脖子曬太陽', 'strawhat'],
  ['demekin', '黑出目金', 'Carassius auratus', 'japan', 1, .23, 'fish', 'swim', [18, 26], 1, 'sand', 'plant jp', 2, 1, '約 12 公分', '東亞培育', '眼睛大大凸出來。視力不好，所以要避開尖銳的裝飾，吃飯也慢一點。', '三色出目金', 'blink', '眨眨大眼睛', 'glasses'],
  ['oranda', '荷蘭獅子頭', 'Carassius auratus', 'japan', 1, .29, 'fish', 'swim', [18, 26], 1, 'sand', 'plant jp', 2, 2, '約 20 公分', '東亞培育', '頭上像戴了一頂肉瘤小帽，日本人用「荷蘭」形容當時珍奇的舶來品。', '東錦', 'nod', '點頭打招呼', 'crown'],
  ['ayu', '香魚', 'Plecoglossus altivelis', 'japan', 1, .3, 'fish', 'cruise', [13, 23], 0, 'gravel', 'rock stream', 3, 2, '約 20–30 公分', '日本、韓國、中國與台灣的清澈河川', '一生通常只有一年。會霸佔長滿藻類的石頭當地盤，把別的香魚趕走。', '', 'guard', '巡邏地盤', 'hachimaki'],
  ['ranchu', '蘭鑄', 'Carassius auratus', 'japan', 2, .24, 'fish', 'swim', [18, 26], 1, 'sand', 'jp open', 2, 1, '約 15 公分', '日本培育', '被稱為「金魚之王」，沒有背鰭，傳統上從正上方欣賞牠的背部曲線。', '櫻錦', 'wiggle', '搖屁股游泳', 'crown'],
  ['kohaku', '紅白錦鯉', 'Cyprinus rubrofuscus', 'japan', 2, .62, 'fish', 'cruise', [12, 25], 0, 'gravel', 'jp open stream', 3, 3, '約 60–80 公分', '日本新潟', '十九世紀初在新潟的山村培育出來。水溫低於約 10 度時會變得不太動、也不太吃東西。', '山吹黃金', 'mouth', '張嘴討食', 'crown'],
  ['sansho', '日本大鯢', 'Andrias japonicus', 'japan', 2, .72, 'paddle', 'bottom', [10, 20], 1, 'gravel', 'cave rock stream', 1, 3, '最長約 150 公分', '日本西部的清澈河川', '世界上最大的兩棲類之一，主要靠皮膚呼吸，皮膚的皺褶能增加吸收氧氣的面積。有一隻在荷蘭的動物園活了 52 年。', '', 'yawn', '打一個大呵欠', 'onsen'],
  // ── 珊瑚礁 ──
  ['clown', '眼斑海葵魚', 'Amphiprion ocellaris', 'reef', 0, .21, 'fish', 'swim', [26, 29], 0, 'white', 'anemone coral', 2, 1, '約 8–11 公分', '印度洋與西太平洋的珊瑚礁', '身上的黏液讓牠不怕海葵的刺。一群裡最大的是媽媽，如果媽媽不在了，最大的公魚會變成媽媽。', '黑色型', 'snuggle', '鑽進海葵撒嬌', 'bow'],
  ['bluetang', '擬刺尾鯛', 'Paracanthurus hepatus', 'reef', 0, .28, 'fish', 'swim', [25, 29], 0, 'white', 'coral open', 3, 2, '約 25–30 公分', '印度洋與太平洋', '尾巴根部藏著像小刀的尖刺。小時候一有危險，就整群躲進鹿角般的珊瑚枝裡。', '', 'playdead', '側躺裝睡', 'goggle'],
  ['yellowtang', '黃高鰭刺尾鯛', 'Zebrasoma flavescens', 'reef', 0, .26, 'fish', 'swim', [24, 28], 0, 'white', 'coral rock open', 2, 2, '約 20 公分', '夏威夷等太平洋海域', '晚上顏色會變淡，身體中間出現一道白線。白天忙著啃食岩石上的藻類。', '', 'graze', '啃石頭上的藻', 'flower'],
  ['butterfly', '揚旛蝴蝶魚', 'Chaetodon auriga', 'reef', 0, .25, 'fish', 'swim', [25, 29], 0, 'white', 'coral', 2, 2, '約 20 公分', '印度洋與太平洋的礁岩', '背鰭後面拖著一條細絲。黑色眼帶把真正的眼睛藏起來，讓敵人搞不清楚頭在哪邊。', '', 'pairdance', '成雙游泳', 'bow'],
  ['cleanershrimp', '清潔蝦', 'Lysmata amboinensis', 'reef', 0, .16, 'crawl', 'climb', [23, 28], 0, 'white', 'coral rock cave', 2, 1, '約 5–6 公分', '印度洋與太平洋的珊瑚礁', '在礁石上開「清潔站」，幫大魚清掉寄生蟲和死皮，連嘴巴裡都敢進去。', '', 'clean', '開張清潔站', 'nurse'],
  ['hermit', '寄居蟹', 'Dardanus sp.', 'reef', 0, .21, 'crawl', 'bottom', [22, 28], 0, 'white sand', 'shell rock', 1, 1, '約 5–10 公分', '溫暖的淺海', '肚子軟軟的，所以借貝殼來住，長大了就換更大的。有些還會把海葵種在殼上當保鑣。', '', 'peek', '縮進殼裡', 'cap'],
  ['starfish', '藍指海星', 'Linckia laevigata', 'reef', 0, .22, 'slow', 'bottom', [24, 28], 0, 'white', 'coral rock', 1, 1, '約 20–30 公分', '印度洋與太平洋的珊瑚礁', '遇到危險會自己斷掉一隻腳逃走，之後再長回來。對水溫變化很敏感。', '橘色型', 'armwave', '舉手說哈囉', 'sunglass'],
  ['seahorse', '庫達海馬', 'Hippocampus kuda', 'reef', 1, .26, 'upright', 'drift', [22, 29], 0, 'white sand', 'grass sponge', 2, 1, '約 17–25 公分', '印度洋與太平洋的海草床', '由爸爸懷孕！媽媽把卵放進爸爸的育兒袋，十天到六週後，由爸爸生出寶寶。', '黑色型', 'hold', '勾住尾巴搖晃', 'scarf'],
  ['puffer', '六斑刺河魨', 'Diodon holocanthus', 'reef', 1, .27, 'fish', 'swim', [22, 27], 0, 'white', 'cave rock', 1, 2, '約 15–30 公分', '全世界的溫暖海域', '遇到危險就大口吞水，把自己脹成一顆刺球，平常刺是平貼在身上的。', '', 'puff', '脹成刺球', 'cap'],
  ['mandarin', '花斑連鰭䲗', 'Synchiropus splendidus', 'reef', 1, .18, 'fish', 'bottom', [25, 29], 0, 'white mud', 'coral cave', 2, 1, '約 6 公分', '西太平洋的潟湖與近岸礁石', '常被叫做麒麟魚或青蛙魚。配對時會身體貼著身體，一起慢慢往水面升上去。', '紅麒麟', 'rise', '雙人升空舞', 'fan'],
  ['moorish', '角蝶魚', 'Zanclus cornutus', 'reef', 1, .29, 'fish', 'swim', [24, 28], 0, 'white', 'sponge coral open', 2, 2, '約 18–23 公分', '印度洋到東太平洋', '主要吃海綿，在水族箱裡很難照顧。幼魚會在海上漂很久，所以分布得非常廣。', '', 'glide', '長旗飄揚', 'halo'],
  ['spoteel', '花園鰻', 'Heteroconger hassi', 'reef', 0, .36, 'root', 'root', [23, 28], 1, 'white sand', 'open', 5, 1, '約 40 公分', '印度洋到太平洋，包括琉球群島', '白色身體上滿是小黑點。幾百隻一起住在沙坡上，從洞裡探出上半身吃浮游動物，有人靠近就倒退著縮回洞裡。', '', 'hide', '一起縮回沙裡', 'bow'],
  ['gardeneel', '橫帶園鰻', 'Gorgasia preclara', 'reef', 1, .36, 'root', 'root', [23, 28], 1, 'white sand', 'open', 5, 1, '約 40 公分', '馬爾地夫到巴布亞紐幾內亞', '整群住在沙地裡，每隻有自己的洞，探出上半身吃水流帶來的浮游生物。一有影子就縮回去。', '', 'hide', '一起縮回沙裡', 'tie'],
  ['mantis', '雀尾螳螂蝦', 'Odontodactylus scyllarus', 'reef', 1, .27, 'crawl', 'bottom', [22, 28], 0, 'white sand', 'cave coral', 1, 1, '約 3–18 公分', '印度洋與太平洋的珊瑚礁', '出拳速度每秒超過 20 公尺。眼睛至少有 12 種感光細胞，人類只有 3 種。', '', 'punch', '光速出拳', 'champ'],
  ['blueray', '藍點魟', 'Taeniura lymma', 'reef', 1, .5, 'ray', 'bottom', [25, 29], 0, 'white sand', 'cave open', 1, 3, '體盤約 30 公分', '印度洋與西太平洋的珊瑚礁', '漲潮時成群到淺灘找東西吃，退潮後各自躲回洞穴和岩縫裡。', '', 'sandbath', '拍沙躲起來', 'goggle'],
  ['lionfish', '魔鬼蓑鮋', 'Pterois volitans', 'reef', 2, .33, 'fish', 'drift', [22, 28], 0, 'white', 'cave rock', 1, 2, '約 30–38 公分', '西太平洋，已入侵大西洋', '背上有 13 根毒刺。白天頭朝下躲著幾乎不動，晚上張開大胸鰭把獵物趕到角落。', '', 'flare', '張開全身的旗子', 'fan'],
  ['seaturtle', '綠蠵龜', 'Chelonia mydas', 'reef', 2, .74, 'paddle', 'cruise', [22, 28], 1, 'white', 'grass open', 1, 3, '約 80–120 公分', '全世界的熱帶與亞熱帶海域', '長大後主要吃海草和海藻。沙灘的溫度會決定蛋裡是男生還是女生，越溫暖女生越多。', '', 'stretch', '伸懶腰翻身', 'flower'],
  ['hawksbill', '玳瑁', 'Eretmochelys imbricata', 'reef', 2, .66, 'paddle', 'cruise', [22, 30], 1, 'white', 'coral sponge open', 1, 3, '背甲約 60–90 公分', '全世界熱帶海域的珊瑚礁', '又尖又窄的嘴可以伸進礁石縫裡，找最愛吃的海綿。因為美麗的背甲被大量捕捉，現在面臨絕種危機。', '', 'stretch', '伸懶腰翻身', 'flower'],
  ['cuttlefish', '虎斑烏賊', 'Sepia pharaonis', 'reef', 1, .4, 'squid', 'cruise', [23, 28], 0, 'white', 'open grass', 1, 2, '外套膜最長約 42 公分', '紅海到日本、澳洲的溫暖淺海', '背上有像老虎一樣的條紋。身體旁邊繞著一圈波浪般的鰭，可以慢慢前進，也能停在原地。', '', 'color', '全身變色', 'tie'],
  // ── 大洋 ──
  ['moonjelly', '海月水母', 'Aurelia aurita', 'ocean', 0, .27, 'jelly', 'drift', [8, 24], 0, 'black white', 'open dark', 4, 1, '約 25–40 公分', '全世界的沿岸海域', '身體大約 95% 是水，沒有大腦、心臟和骨頭，卻已經在海裡漂了幾億年。', '粉紅型', 'pulse', '發光收放', 'ribbon'],
  ['sardine', '遠東擬沙丁魚', 'Sardinops sagax', 'ocean', 0, .17, 'fish', 'school', [10, 23], 0, 'black white', 'open', 8, 2, '約 20 公分', '太平洋等溫帶海域', '成千上萬隻一起游，遇到敵人就聚成閃閃發光的魚球。', '', 'ball', '組成沙丁魚球', 'cap'],
  ['flyingfish', '燕鰩魚', 'Cheilopogon agoo', 'ocean', 0, .26, 'fish', 'school', [21, 26], 0, 'white black', 'open', 3, 3, '約 35 公分', '日本南部到台灣', '張開超大的胸鰭，跳出水面滑翔，躲開追牠的大魚。', '', 'leap', '飛出水面', 'goggle'],
  ['squid', '萊氏擬烏賊', 'Sepioteuthis lessoniana', 'ocean', 0, .3, 'squid', 'school', [16, 30], 0, 'white', 'grass coral open', 3, 2, '約 20–38 公分', '印度洋與太平洋的淺海', '也就是軟絲。皮膚上的色素細胞能一瞬間變色，用花紋和同伴聊天。', '', 'color', '全身變色', 'tie'],
  ['octopus', '真蛸', 'Octopus vulgaris', 'ocean', 1, .5, 'slow', 'bottom', [15, 24], 1, 'white', 'cave rock shell', 1, 2, '外套膜約 25 公分，腕長可達 1 公尺', '地中海、東大西洋與日本等地的岩岸', '也就是常見的章魚。能改變皮膚的顏色、花紋和觸感融入環境，還會撿石頭和貝殼把家門口圍起來。', '', 'color', '變色融入環境', 'glasses'],
  ['tuna', '黃鰭鮪', 'Thunnus albacares', 'ocean', 1, .72, 'fish', 'cruise', [18, 28], 0, 'black white', 'open', 3, 3, '約 150 公分', '全世界的熱帶與亞熱帶海域', '會照著體型大小組隊一起游，常聚集在漂流物底下。', '', 'zip', '全速巡航', 'hachimaki'],
  ['mola', '翻車魨', 'Mola mola', 'ocean', 1, .8, 'mola', 'cruise', [12, 22], 0, 'black white', 'open', 1, 3, '約 180–300 公分', '全世界的溫帶與熱帶海域', '看起來只有半截身體。一隻媽媽估計能帶三億顆卵。會側躺在水面上曬太陽。', '', 'bask', '側躺曬太陽', 'sunglass'],
  ['hammerhead', '紅肉丫髻鮫', 'Sphyrna lewini', 'ocean', 1, 1.4, 'fish', 'cruise', [19, 29], 0, 'black white', 'open rock', 2, 3, '約 250–360 公分', '全世界的溫暖海域', '小時候會組成很大的群體，夏天往較涼的方向遷徙。', '', 'scan', '左右掃描', 'champ'],
  ['manta', '鬼蝠魟', 'Mobula birostris', 'ocean', 2, 1.9, 'ray', 'cruise', [23, 29], 0, 'black white', 'open', 1, 3, '體盤寬約 450 公分', '全世界的熱帶海域', '腦在魚類中特別大。肚子上的斑點像指紋，每一隻都不同。用嘴邊的頭鰭把浮游生物撥進嘴裡。', '黑化型', 'loop', '後空翻濾食', 'crown'],
  ['whaleshark', '鯨鯊', 'Rhincodon typus', 'ocean', 2, 3.4, 'fish', 'cruise', [21, 29], 0, 'black white', 'open', 1, 3, '約 10 公尺以上', '全世界的溫暖海域', '世界上最大的魚，卻是過濾浮游生物來吃。背上的白點排列，每隻都不一樣。', '', 'gulp', '張大嘴濾食', 'crown'],
  ['mackerel', '白腹鯖', 'Scomber japonicus', 'ocean', 0, .24, 'fish', 'school', [14, 22], 1, 'black white', 'open', 8, 2, '約 30–50 公分', '太平洋的溫帶與亞熱帶海域', '背上是青綠底配黑色波浪紋，肚子銀白。總是一大群一起繞圈游，春天北上、秋天南下。', '', 'ball', '繞成鯖魚風暴', 'hachimaki'],
  ['cownose', '牛鼻魟', 'Rhinoptera bonasus', 'ocean', 0, .5, 'ray', 'cruise', [18, 28], 1, 'white sand', 'open', 3, 3, '體盤寬約 90 公分', '大西洋西部沿岸', '頭前面有兩個圓瓣，看起來像牛鼻子。會組成大群一起遷徙。', '', 'glide', '列隊滑翔', 'bow'],
  ['mahi', '鬼頭刀', 'Coryphaena hippurus', 'ocean', 1, .66, 'fish', 'cruise', [21, 29], 0, 'black white', 'open', 3, 3, '約 100–200 公分', '全世界的熱帶與亞熱帶海域', '公魚的額頭又高又直。活著的時候是金黃與藍綠色，情緒一變顏色也跟著變。', '', 'leap', '追逐躍出水面', 'sunglass'],
  ['trevally', '浪人鰺', 'Caranx ignobilis', 'ocean', 1, .62, 'fish', 'cruise', [21, 28], 0, 'white', 'open rock', 2, 3, '約 85–170 公分', '印度洋與太平洋', '年輕時是銀灰色，成熟的公魚會變得很深，甚至接近黑色。', '成熟雄魚黑', 'zip', '全力衝刺', 'champ'],
  ['remora', '長印魚', 'Echeneis naucrates', 'ocean', 1, .4, 'fish', 'swim', [22, 29], 1, 'white black', 'open', 1, 2, '約 60–100 公分', '全世界的溫暖海域', '頭頂的吸盤是背鰭變成的。吸在鯊魚、海龜身上搭便車，順便吃寄生蟲和剩菜。', '', 'stick', '吸在玻璃上搭便車', 'cap'],
  ['blacktip', '黑鰭礁鯊', 'Carcharhinus melanopterus', 'ocean', 1, .82, 'fish', 'cruise', [24, 29], 1, 'white', 'open rock', 2, 3, '約 140–180 公分', '印度洋與太平洋的淺礁', '每片鰭的尖端都像沾了墨水。會跟著潮水進出淺淺的珊瑚礁灘。', '', 'guard', '巡邏淺灘', 'scarf'],
  ['zebrashark', '豹紋鯊', 'Stegostoma tigrinum', 'ocean', 1, .8, 'fish', 'bottom', [22, 29], 1, 'white sand', 'open rock', 1, 3, '約 200–250 公分', '印度洋與西太平洋的沙地與礁石', '小時候是深色配白條紋，長大變成黃褐色配豹斑，所以同時有「斑馬」和「豹紋」兩種名字。尾巴幾乎佔了身長的一半。', '沙色型', 'playdead', '趴在沙上打盹', 'ribbon'],
  ['eagleray', '白斑鷂鱝', 'Aetobatus ocellatus', 'ocean', 2, .8, 'ray', 'cruise', [22, 29], 1, 'white', 'open', 2, 3, '體盤寬可達約 300 公分', '印度洋與西太平洋', '深色的背上灑滿白點，尾巴細長像鞭子。偶爾會整隻躍出水面。', '', 'loop', '展翅翻身', 'halo'],
  ['sandtiger', '沙虎鯊', 'Carcharias taurus', 'ocean', 2, 1.0, 'fish', 'cruise', [18, 26], 1, 'white black', 'rock cave', 1, 3, '約 200–320 公分', '全世界的溫暖沿岸（東太平洋除外）', '牙齒看起來很兇，其實動作慢又溫和。會到水面吞空氣存在胃裡，讓自己靜靜懸浮在水中。', '', 'gulp', '吞口氣停在水中', 'beard'],
  ['grouper', '龍膽石斑', 'Epinephelus lanceolatus', 'ocean', 2, .86, 'fish', 'bottom', [22, 28], 1, 'white sand', 'cave rock', 1, 3, '最長約 270 公分', '印度洋與太平洋的礁岩', '珊瑚礁裡體型最大的硬骨魚之一。小時候是黃底黑斑，長大後變成橄欖灰。', '', 'yawn', '打個大呵欠', 'glasses'],
  // ── 深海 ──
  ['snowcrab', '松葉蟹', 'Chionoecetes opilio', 'deep', 0, .44, 'crawl', 'bottom', [1, 5], 0, 'mud sand', 'rock dark', 1, 2, '殼寬約 10–15 公分', '北太平洋與西北大西洋的冷海', '住在接近零度的冰冷泥沙底，溫度和海底的樣子決定牠住在哪裡。', '', 'claws', '橫著跳舞', 'earmuff'],
  ['combjelly', '櫛水母', 'Ctenophora', 'deep', 0, .24, 'jelly', 'drift', [8, 18], 1, 'black', 'dark open', 2, 1, '約 1–15 公分', '全世界的海洋', '八排梳子般的纖毛划水前進，光線照上去會散射成流動的彩虹，那不是牠自己發的光。大多數不會螫人。', '', 'rainbow', '彩虹跑馬燈', 'ribbon'],
  ['nautilus', '鸚鵡螺', 'Nautilus pompilius', 'deep', 1, .27, 'squid', 'drift', [17, 21], 0, 'black', 'rock dark', 1, 1, '約 20 公分', '印度洋與西太平洋的深礁坡', '殼裡一格一格的氣室能調整浮力，可以潛到約 700 公尺深。', '', 'backward', '倒退嚕', 'glasses'],
  ['isopod', '大王具足蟲', 'Bathynomus giganteus', 'deep', 1, .3, 'crawl', 'bottom', [3, 13], 0, 'mud black', 'dark ruin', 1, 1, '約 20–40 公分', '西大西洋的深海底', '深海的清道夫。日本鳥羽水族館有一隻超過 1500 天沒吃東西。', '', 'curl', '縮起來發呆', 'bib'],
  ['angler', '疏刺角鮟鱇', 'Himantolophus sagamius', 'deep', 1, .3, 'fish', 'drift', [3, 10], 1, 'black mud', 'dark vent', 1, 1, '約 40 公分', '太平洋 600–1200 公尺的深海', '頭上的釣竿會發光，那是和牠共生的發光細菌，用來在黑暗中引誘獵物。', '', 'lure', '搖晃小燈籠', 'lamp'],
  ['dumbo', '小飛象章魚', 'Grimpoteuthis sp.', 'deep', 2, .33, 'jelly', 'drift', [2, 8], 1, 'mud black', 'dark sponge', 1, 1, '約 20–30 公分', '3000–4000 公尺的深海', '拍動像耳朵一樣的鰭游泳，吃東西時一口吞下，不用咬。', '', 'flap', '拍拍耳朵', 'earmuff'],
  ['spidercrab', '高腳蟹', 'Macrocheira kaempferi', 'deep', 2, .6, 'crawl', 'bottom', [9, 13], 0, 'mud sand', 'dark rock', 1, 3, '腳全部張開約 370 公分', '日本周圍 50–600 公尺的海底', '張開腳是世界上最大的節肢動物。小時候會把東西黏在殼上偽裝，長大就不太需要了。', '', 'stretch', '伸展長腿', 'earmuff'],
  ['oarfish', '皇帶魚', 'Regalecus glesne', 'deep', 2, 1.35, 'fish', 'drift', [11, 24], 0, 'black', 'dark open', 1, 3, '最長約 800 公分', '全世界的海洋，水深 20–1000 公尺', '金氏世界紀錄中最長的硬骨魚。紅色的背鰭從頭一路延伸到尾巴。', '', 'ripple', '直立漂舞', 'ribbon'],
  ['flashfish', '燈眼魚', 'Anomalops katoptron', 'deep', 0, .2, 'fish', 'school', [18, 28], 0, 'black', 'dark cave', 6, 1, '約 20–35 公分', '印度洋與太平洋的暗礁', '眼睛下面有一個豆子形狀的燈，光來自住在裡面的共生細菌。把燈轉進去就關燈，所以看起來一閃一閃。', '', 'flash', '一起眨眼燈', 'lamp'],
  ['hatchetfish', '棘銀斧魚', 'Argyropelecus aculeatus', 'deep', 0, .16, 'fish', 'school', [5, 14], 0, 'black', 'dark open', 6, 1, '約 8 公分', '全世界 200–600 公尺的海中', '身體薄得像一片銀斧頭。肚子上的燈往下照，剛好蓋掉自己的影子，下面的敵人就看不到牠。', '', 'pulse', '肚皮燈亮起來', 'tie'],
  ['firefly', '螢火魷', 'Watasenia scintillans', 'deep', 0, .19, 'squid', 'school', [5, 15], 1, 'black', 'dark open', 6, 1, '約 5–7 公分', '日本近海 200–400 公尺', '全身有上百個藍色小光點。春天會大批游到富山灣岸邊產卵，把海面染成藍色。', '', 'pulse', '點亮滿身藍光', 'ribbon'],
  ['ratfish', '太平洋銀鮫', 'Hydrolagus colliei', 'deep', 1, .5, 'fish', 'bottom', [7, 9], 0, 'mud sand', 'rock dark', 1, 2, '約 60 公分', '北美洲西岸，常見於 50–400 公尺', '不靠尾巴，而是像划船一樣拍動大大的胸鰭前進。有一雙綠色的大眼睛。', '', 'flap', '划槳前進', 'earmuff'],
  ['barreleye', '管眼魚', 'Macropinna microstoma', 'deep', 1, .26, 'fish', 'drift', [1, 7], 0, 'black', 'dark open', 1, 1, '約 15 公分', '北太平洋 460–800 公尺', '頭是透明的！綠色管子才是眼睛，嘴巴上方兩個黑點其實是鼻孔。眼睛能在頭罩裡往上或往前轉。', '', 'scan', '轉動管狀眼', 'helmet'],
  ['vampire', '幽靈蛸', 'Vampyroteuthis infernalis', 'deep', 2, .32, 'jelly', 'drift', [2, 6], 1, 'black', 'dark open', 1, 1, '最長約 28 公分', '全世界 600–900 公尺的低氧層', '名字叫吸血鬼烏賊，其實只吃飄下來的「海雪」。會用黏黏的細絲收集食物。', '', 'pulse', '撐開斗篷', 'halo'],
  ['frilledshark', '皺鰓鯊', 'Chlamydoselachus anguineus', 'deep', 2, 1.05, 'fish', 'cruise', [8, 14], 1, 'black mud', 'dark open', 1, 3, '最長約 200 公分', '大西洋與太平洋的深海', '身體細長像鰻魚，有六道帶著皺邊的鰓裂，像圍了一圈蕾絲領。', '', 'ripple', '蛇行漂舞', 'scarf'],
  ['coelacanth', '腔棘魚', 'Latimeria chalumnae', 'deep', 2, .85, 'fish', 'drift', [16, 22], 0, 'black sand', 'cave dark rock', 1, 3, '約 150–200 公分', '科摩羅群島等西印度洋', '活化石。白天躲在岩洞裡，晚上慢慢漂著找東西吃。身上的白斑每隻都不同，可以用來認人。', '', 'glide', '擺動四肢般的鰭', 'crown'],
  // ── 幻之生物（虛構）──
  ['leafdragon', '翠葉龍魚', '虛構物種', 'fresh', 3, .5, 'fish', 'cruise', [18, 28], 0, 'soil sand', 'plant moss', 1, 2, '傳說約一臂長', '傳說中的水草森林深處', '鰭是新生的葉子。牠游過的地方，水草會冒出新芽。', '紅葉龍', 'bloom', '撒下葉光', 'leaf'],
  ['golddragon', '金鱗瑞龍', '虛構物種', 'japan', 3, .66, 'fish', 'cruise', [12, 26], 0, 'gravel', 'jp stream', 1, 2, '傳說約一臂長', '傳說中的瀑布頂端', '鯉魚躍過龍門之後的樣子。看見牠的人，據說整年都有好事。', '白金瑞龍', 'bloom', '灑落金粉', 'dragon'],
  ['coralfairy', '虹彩珊瑚精', '虛構物種', 'reef', 3, .42, 'fish', 'swim', [24, 29], 0, 'white', 'coral anemone', 1, 2, '傳說約手掌大', '傳說中的彩虹珊瑚谷', '珊瑚產卵的那一夜，由月光與粉紅色的海水變成的精靈。', '月虹', 'bloom', '灑落彩虹', 'halo'],
  ['starmanta', '星河蝠魟', '虛構物種', 'ocean', 3, .95, 'ray', 'cruise', [4, 28], 0, 'black', 'dark open', 1, 3, '傳說比船還寬', '傳說中海與夜空相連的地方', '背上流動著一整條銀河。牠緩緩拍動翅膀時，周圍會落下流星。', '晨曦', 'bloom', '落下流星', 'crown'],
  /* 蝦蟹大集合 */
  ['browncrab', '麵包蟹', 'Cancer pagurus', 'ocean', 0, .4, 'crawl', 'bottom', [9, 15], 1, 'sand gravel', 'rock cave', 1, 2, '殼寬約 15 公分', '北海與大西洋東北部', '殼的邊緣像派皮一樣一瓣一瓣的，英文就有「派皮」這個說法。鉗子前端黑黑的。', '', 'claws', '左右揮鉗', 'strawhat'],
  ['bluecrab', '遠海梭子蟹', 'Portunus pelagicus', 'ocean', 0, .38, 'crawl', 'bottom', [20, 28], 1, 'sand mud', 'grass open', 1, 2, '殼寬最大約 20 公分', '印度洋與西太平洋的沙泥海底', '公的是亮藍色加白斑，母的偏綠褐色。最後一對腳扁扁的像船槳，是游泳高手。', '', 'claws', '亮出藍鉗', 'goggle'],
  ['frogcrab', '旭蟹', 'Ranina ranina', 'ocean', 1, .34, 'crawl', 'bottom', [20, 27], 1, 'sand', 'open', 1, 2, '殼長約 15 公分', '印度洋與太平洋 1–200 公尺的沙地', '白天倒退著把自己埋進沙裡，只露出眼睛，晚上才出來找吃的。活著的時候就是紅色的。', '', 'burrow', '倒退埋沙', 'cap'],
  ['fiddler', '弧邊招潮蟹', 'Tubuca arcuata', 'reef', 0, .22, 'crawl', 'bottom', [20, 30], 1, 'mud sand', 'land', 3, 1, '殼寬約 4 公分', '台灣、中國到越南北部的河口泥灘', '公蟹的大螯將近體重的一半，揮來揮去是在求偶和示威，吃飯全靠另一隻小螯。', '', 'armwave', '揮舞大螯', 'fan'],
  ['boxcrab', '饅頭蟹', 'Calappa calappa', 'reef', 0, .28, 'crawl', 'bottom', [22, 28], 1, 'white sand', 'open shell', 1, 1, '殼寬約 15 公分', '印度洋與太平洋的淺海沙地', '把一雙扁扁的大螯收起來，剛好遮住整張臉，像害羞的饅頭。晚上出來吃貝類。', '', 'hide', '害羞遮臉', 'scarf'],
  ['boxercrab', '拳擊蟹', 'Lybia tessellata', 'reef', 1, .19, 'crawl', 'bottom', [23, 27], 0, 'white', 'rock coral cave', 1, 1, '約 2.5 公分', '印度洋與太平洋的珊瑚礁', '兩手各抓一朵小海葵當拳擊手套，有人靠近就揮拳，也用海葵來沾食物吃。', '', 'claws', '海葵拳擊', 'hachimaki'],
  ['arrowcrab', '箭蟹', 'Stenorhynchus seticornis', 'reef', 1, .36, 'crawl', 'climb', [24, 28], 0, 'white', 'rock sponge coral', 1, 1, '身體約 3–6 公分', '大西洋西部與加勒比海的礁石', '尖尖的頭像一支箭，腳又細又長，螯尖是紫色的。會幫忙抓討厭的剛毛蟲。', '', 'stretch', '伸長細腿', 'tie'],
  ['porcelaincrab', '海葵瓷蟹', 'Neopetrolisthes maculatus', 'reef', 0, .19, 'crawl', 'climb', [24, 28], 0, 'white', 'anemone', 2, 1, '身體約 2.5 公分', '印度洋與太平洋的海葵上', '一對瓷蟹守著一朵海葵。嘴邊有一雙羽毛扇，張開來撈水裡的浮游生物吃。', '', 'wave', '揮羽毛扇', 'bow'],
  ['vampirecrab', '吸血鬼蟹', 'Geosesarma dennerle', 'fresh', 1, .19, 'crawl', 'bottom', [22, 28], 0, 'soil gravel', 'land leaf moss', 3, 1, '殼寬約 1.5–2.5 公分', '印尼爪哇', '名字很嚇人，其實是因為黃澄澄的眼睛。需要陸地也需要淡水，平常多半待在岸上。', '', 'peek', '夜裡探頭', 'beard'],
  ['mittencrab', '中華絨螯蟹', 'Eriocheir sinensis', 'fresh', 0, .32, 'crawl', 'bottom', [15, 25], 1, 'mud gravel', 'rock land plant', 1, 1, '殼長約 5–8 公分', '中國到韓國的河川與河口', '就是大閘蟹。鉗子上毛茸茸的，像戴了手套。在淡水長大，要回到河口才生寶寶。', '', 'claws', '秀出毛手套', 'scarf'],
  ['kingcrab', '帝王蟹', 'Paralithodes camtschaticus', 'deep', 2, .58, 'crawl', 'bottom', [3, 6], 0, 'mud sand', 'rock dark', 1, 3, '殼寬最大約 28 公分、腳展開可達 1.8 公尺', '北太平洋的冷海', '其實不是真正的螃蟹，和寄居蟹比較親。看起來只有三對走路的腳，全身都是尖刺。', '', 'stretch', '帝王巡視', 'crown'],
  ['hairycrab', '北海道毛蟹', 'Erimacrus isenbeckii', 'deep', 1, .36, 'crawl', 'bottom', [2, 12], 1, 'sand mud', 'open dark', 1, 2, '殼長最大約 15 公分', '北太平洋，北海道沿岸最有名', '全身長滿短短硬硬的毛。住在 150 公尺以內、水溫 15 度以下的沙泥海底。', '', 'claws', '搔搔毛毛', 'earmuff'],
  ['yeticrab', '雪人蟹', 'Kiwa hirsuta', 'deep', 2, .36, 'crawl', 'bottom', [3, 12], 1, 'black mud', 'vent dark', 1, 2, '約 15 公分', '南太平洋 2200 公尺深的海底熱泉', '2005 年才被發現，住在漆黑的熱泉旁，螯上長滿絲綢般的金色長毛，眼睛幾乎退化了。', '', 'armwave', '揮舞毛毛手', 'earmuff'],
  ['coralbanded', '拳師蝦', 'Stenopus hispidus', 'reef', 0, .2, 'crawl', 'climb', [23, 28], 0, 'white', 'coral cave rock', 1, 1, '約 6 公分', '全世界溫暖的珊瑚礁', '也叫美人蝦。搖著又長又白的觸角招攬客人，幫魚清掉身上的寄生蟲。', '', 'clean', '搖觸角招客', 'ribbon'],
  ['fireshrimp', '火焰蝦', 'Lysmata debelius', 'reef', 1, .17, 'crawl', 'climb', [23, 26], 0, 'white', 'cave coral', 2, 1, '約 3–6 公分', '印度洋與太平洋的珊瑚礁', '血紅色的身體點綴著白點，腳和觸角像穿了白襪子。也是會幫魚做清潔的蝦。', '', 'clean', '白襪清潔工', 'nurse'],
  ['harlequinshrimp', '小丑蝦', 'Hymenocera picta', 'reef', 2, .18, 'crawl', 'climb', [23, 26], 0, 'white', 'coral cave', 2, 1, '約 2.5–5 公分', '印度洋與太平洋的珊瑚礁', '全身像畫了大圓點，一雙扁扁的大螯像船槳。只愛吃海星，非常挑食。', '', 'wave', '搖搖彩色槳', 'fan'],
  ['sexyshrimp', '性感蝦', 'Thor amboinensis', 'reef', 0, .12, 'crawl', 'climb', [22, 28], 0, 'white', 'anemone coral', 3, 1, '約 1.3–2 公分', '溫暖海域的海葵與珊瑚上', '翹著尾巴左搖右擺，像在跳舞。小小一隻，喜歡一群住在海葵上。', '', 'wiggle', '扭扭舞', 'bow'],
  ['pistolshrimp', '槍蝦', 'Alpheus randalli', 'reef', 1, .18, 'crawl', 'bottom', [23, 27], 0, 'white sand', 'cave open', 1, 1, '約 3–5 公分', '印度洋與太平洋的沙地', '大螯一彈就射出水流。視力不好，和鰕虎共用一個洞，鰕虎站崗，牠負責挖土。', '', 'punch', '彈指氣泡彈', 'sunglass'],
  ['zebramantis', '斑馬螳螂蝦', 'Lysiosquillina maculata', 'reef', 2, .46, 'crawl', 'bottom', [22, 28], 1, 'sand white', 'cave open', 1, 2, '最大約 40 公分', '東非到夏威夷的沙地', '世界上最大的螳螂蝦。不出拳，用帶刺的長矛埋伏在洞口。一對夫妻會長久住在一起。', '', 'punch', '長矛突刺', 'hachimaki'],
  ['ornatelobster', '錦繡龍蝦', 'Panulirus ornatus', 'reef', 1, .48, 'crawl', 'bottom', [23, 28], 1, 'white sand', 'cave coral rock', 1, 2, '約 35 公分，最大 50 公分', '印度洋與西太平洋 1–50 公尺的礁石', '藍綠色的盔甲配上一節一節的花腳。沒有大鉗子，靠又粗又長的帶刺觸角保護自己。', '', 'wave', '揮動長觸角', 'dragon'],
  ['iseebi', '日本龍蝦', 'Panulirus japonicus', 'ocean', 1, .46, 'crawl', 'bottom', [15, 25], 1, 'sand gravel', 'rock cave', 1, 2, '約 20–30 公分', '日本千葉以西到九州的岩礁', '日文叫「伊勢海老」。白天躲在岩縫裡，只露出一對長長的觸角。', '', 'peek', '岩縫探頭', 'hachimaki'],
  ['lobster', '美國螯龍蝦', 'Homarus americanus', 'ocean', 1, .5, 'crawl', 'bottom', [8, 18], 1, 'gravel sand', 'rock cave', 1, 2, '約 20–60 公分', '北美洲大西洋沿岸', '兩隻大螯不一樣：厚的那隻負責壓碎，細的那隻負責切開。平常是藍綠到褐色的。', '藍色龍蝦', 'claws', '舉起雙螯', 'beard'],
  ['tigerprawn', '草蝦', 'Penaeus monodon', 'ocean', 0, .3, 'crawl', 'bottom', [20, 30], 0, 'mud sand', 'grass', 2, 1, '最大約 33 公分', '印度洋與西太平洋的沿海', '身上一圈一圈的虎紋。白天鑽進沙裡睡覺，晚上才出來吃東西。', '', 'snack', '搶到就跑', 'cap'],
  ['sakuraebi', '正櫻蝦', 'Lucensosergia lucens', 'deep', 1, .16, 'squid', 'school', [8, 18], 1, 'mud', 'open dark', 6, 1, '約 4–5 公分', '日本駿河灣與台灣東港外海', '身上有上百個小小的發光器。白天待在 200–300 公尺深，晚上成群浮上來。', '', 'flash', '點亮小燈', 'lamp'],
  ['crystalred', '紅水晶蝦', 'Caridina sp.', 'fresh', 1, .13, 'crawl', 'climb', [22, 25], 0, 'soil', 'moss leaf plant', 4, 1, '約 2.5–3 公分', '人工培育（祖先是蜜蜂蝦）', '日本玩家從黑白的蜜蜂蝦裡發現紅色的個體，一代一代選育出來的。', '黑水晶蝦', 'wave', '搓搓小手', 'bow'],
  ['bluecrayfish', '佛州螯蝦', 'Procambarus alleni', 'fresh', 0, .3, 'crawl', 'bottom', [18, 24], 0, 'gravel sand', 'cave wood rock', 1, 1, '約 10–15 公分', '美國佛羅里達', '野外大多是褐色的，水族館常見的寶藍色是選育出來的品系。喜歡有自己的洞穴。', '藍螯蝦', 'claws', '舉螯示威', 'champ'],
  ['riverprawn', '羅氏沼蝦', 'Macrobrachium rosenbergii', 'fresh', 1, .36, 'crawl', 'bottom', [24, 30], 1, 'gravel sand', 'wood rock cave', 1, 2, '公蝦最大約 33 公分', '東南亞的河川與河口', '就是泰國蝦，也是體型最大的沼蝦。公蝦長大後會變成一雙又長又藍的大手。', '', 'armwave', '伸長藍手臂', 'strawhat'],
  // ── 極地冰海 ──
  ['clione', '裸海蝶', 'Clione limacina', 'polar', 0, .14, 'jelly', 'drift', [0, 5], 1, 'black white', 'open ice', 3, 1, '約 2–3 公分', '北大西洋與北冰洋的冷水', '沒有殼的海螺，拍著一對小翅膀游泳，所以也叫海天使。只吃有殼的親戚：蟠虎螺。', '', 'flap', '天使拍翅', 'halo'],
  ['krill', '南極磷蝦', 'Euphausia superba', 'polar', 0, .16, 'squid', 'school', [-1, 3], 1, 'black white', 'open ice', 6, 1, '約 6 公分', '環繞南極的南冰洋', '一立方公尺的海水裡可以擠進上萬隻，是企鵝、海豹和鯨魚的主食。身上有會發光的小點。', '', 'flash', '集體亮燈', 'lamp'],
  ['polarcod', '北極鱈', 'Boreogadus saida', 'polar', 0, .28, 'fish', 'school', [0, 4], 0, 'black gravel', 'ice open', 4, 1, '約 25 公分，最大 40 公分', '北冰洋與周邊的冷海', '血液裡有天然的抗凍蛋白，在快要結冰的水裡也不會凍僵。常躲在海冰底下。', '', 'hide', '躲進冰影', 'earmuff'],
  ['lumpsucker', '圓腹魚', 'Aptocyclus ventricosus', 'polar', 1, .3, 'fish', 'bottom', [0, 10], 0, 'gravel black', 'rock ice', 1, 1, '最大約 40 公分', '北太平洋的冷海', '圓滾滾的身體底下有一個吸盤，可以牢牢黏在石頭上。', '', 'yawn', '吸住打哈欠', 'scarf'],
  ['icefish', '鱷冰魚', 'Chaenocephalus aceratus', 'polar', 1, .46, 'fish', 'bottom', [-1, 2], 0, 'gravel black', 'rock ice dark', 1, 2, '約 50 公分，最大 72 公分', '南極半島周圍的南冰洋', '血液幾乎是透明的，因為沒有運送氧氣的血紅素。冰冷的海水含氧量高，牠才能這樣生活。', '', 'glide', '冰上滑行', 'glasses'],
  ['wolffish', '東方狼魚', 'Anarhichas orientalis', 'polar', 2, .7, 'fish', 'bottom', [1, 8], 1, 'gravel black', 'cave rock', 1, 2, '最長約 112 公分', '北海道、鄂霍次克海到阿拉斯加', '有一口咬得碎螃蟹和貝殼的牙齒，看起來很兇，其實只是愛吃硬殼的東西。', '', 'mouth', '大口打招呼', 'beard'],
  ['gentoo', '巴布亞企鵝', 'Pygoscelis papua', 'polar', 2, .6, 'paddle', 'cruise', [1, 14], 1, 'gravel white', 'ice land', 3, 3, '身高約 70–90 公分', '南極半島與亞南極的島嶼', '游得最快的企鵝，時速可以到 36 公里左右。公企鵝會叼來漂亮的小石頭送給伴侶。', '', 'leap', '衝出水面', 'fan'],
  ['aurorajelly', '極光水母', '虛構物種', 'polar', 3, .42, 'jelly', 'drift', [0, 5], 1, 'black', 'dark open ice', 1, 2, '夢裡大約和你一樣高', '只在極夜的海面下', '傘裡飄著一整片極光。傳說牠每收縮一次，天空就換一種顏色。', '晚霞極光', 'rainbow', '放映極光', 'crown'],
  // ── 救援來的哺乳動物：不會出現在扭蛋裡 ──
  ['spottedseal', '斑海豹', 'Phoca largha', 'polar', 2, .88, 'fish', 'cruise', [1, 14], 1, 'gravel black', 'ice land open', 1, 3, '約 160 公分', '白令海、鄂霍次克海到日本海', '銀灰色的毛上灑滿深色斑點。小海豹在浮冰上出生，喝三到六週的奶就要學著自己抓魚。', '', 'twirl', '轉圈圈', 'bow'],
  ['seaotter', '海獺', 'Enhydra lutris', 'polar', 2, .8, 'paddle', 'cruise', [1, 15], 1, 'gravel sand', 'grass rock open', 1, 3, '約 100–150 公分', '北太平洋沿岸', '全世界毛最密的動物。會拿石頭敲開貝殼，還會把食物收在腋下鬆鬆的皮膚裡。', '', 'stretch', '翻身洗臉', 'bib'],
  ['beluga', '白鯨', 'Delphinapterus leucas', 'polar', 2, 2.1, 'whale', 'cruise', [0, 14], 1, 'black white', 'open ice', 2, 3, '最長約 550 公分', '北冰洋與周邊的冷海', '愛唱歌，外號「海中金絲雀」。脖子可以轉動；背上沒有背鰭，方便在冰底下游。', '', 'smilewave', '點頭唱歌', 'ribbon'],
  ['bottlenose', '瓶鼻海豚', 'Tursiops truncatus', 'ocean', 2, 1.75, 'whale', 'cruise', [14, 29], 1, 'white black', 'open', 2, 3, '約 170–390 公分', '全世界的溫帶與熱帶海域', '每一隻都有自己專屬的哨音，像名字一樣，用來和同伴保持聯絡。', '', 'leap', '跳出水面', 'champ'],
];
export const SPECIES: Species[] = R.map(r => ({ id: r[0], n: r[1], s: r[2], z: r[3], t: r[4], len: r[5], mode: r[6], way: r[7], w: r[3] === 'fresh' || r[3] === 'japan' ? 'f' : 's', T: r[8], ...(r[9] ? { est: 1 as const } : {}), sub: r[10].split(' ') as Sub[], like: r[11].split(' ') as Tag[], pal: r[12], room: r[13], real: r[14], from: r[15], fact: r[16], alt: r[17], act: r[18], actn: r[19], acc: r[20] }));
export const SP: Record<string, Species> = Object.fromEntries(SPECIES.map(s => [s.id, s]));
export const TIERS = ['常見', '特別', '稀有', '幻之生物'] as const;
export const SUBS: Record<Sub, { n: string; c: string; c2: string }> = { sand: { n: '河沙', c: '#e2cda2', c2: '#c9ad7c' }, gravel: { n: '溪石礫', c: '#b9b2a6', c2: '#8d8579' }, soil: { n: '水草泥', c: '#6b5140', c2: '#4b382d' }, white: { n: '珊瑚砂', c: '#f6ecd9', c2: '#dfccaf' }, black: { n: '火山黑砂', c: '#57566a', c2: '#3c3b4c' }, mud: { n: '軟泥', c: '#a58d76', c2: '#7f6a58' } };
export const TAGS: Record<Tag, string> = { plant: '水草', float: '浮葉植物', wood: '沉木', rock: '岩石', cave: '可以躲的洞', leaf: '落葉', moss: '莫絲', grass: '海草', coral: '珊瑚', anemone: '海葵', sponge: '海綿或海扇', shell: '貝殼', land: '可以上岸的地方', stream: '流水景', open: '寬敞的空間', dark: '昏暗的燈光', vent: '海底熱泉', ruin: '沉船或遺跡', jp: '和風造景', ice: '海冰' };
/** 不會從蛋裡孵出來的哺乳動物：由救援任務帶回來照顧。lv 館長等級、min 陪伴分鐘數、say 委託內容（遊戲裡的故事） */
export const RESCUES: { id: string; lv: number; min: number; say: string }[] = [
  { id: 'spottedseal', lv: 4, min: 60, say: '一隻瘦瘦的斑海豹在防波堤上睡著了，需要人陪牠慢慢恢復體力。' },
  { id: 'seaotter', lv: 4, min: 60, say: '一隻小海獺和家人走散了，毛亂糟糟的，要先學會自己理毛。' },
  { id: 'bottlenose', lv: 8, min: 120, say: '一隻瓶鼻海豚被漁網纏住，網子解開了，傷口還要休養。' },
  { id: 'beluga', lv: 8, min: 120, say: '一隻白鯨游錯方向，闖進港灣裡，累得游不動了。' },
];
export const RESCUE = Object.fromEntries(RESCUES.map(r => [r.id, r]));
export const WAYS: Record<Way, string> = { school: '成群游動', swim: '悠閒散步', bottom: '貼著底部', drift: '隨水漂動', cruise: '繞缸巡游', root: '住在沙洞裡', climb: '到處攀爬' };
