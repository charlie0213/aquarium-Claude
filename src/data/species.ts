// Made by Claude — 水族生物圖鑑：真實物種與牠們喜歡的環境。數據來源見 素材來源-Claude.md
export type ZoneId = 'fresh' | 'japan' | 'reef' | 'deep';
export type Water = 'f' | 's';
export type Sub = 'sand' | 'gravel' | 'soil' | 'white' | 'black' | 'mud';
export type Tag = 'plant' | 'float' | 'wood' | 'rock' | 'cave' | 'leaf' | 'moss' | 'grass' | 'coral' | 'anemone' | 'sponge' | 'shell' | 'land' | 'stream' | 'open' | 'dark' | 'vent' | 'ruin' | 'jp';
/** 怎麼移動：游泳方式決定骨幹怎麼擺動 */
export type Mode = 'fish' | 'jelly' | 'ray' | 'upright' | 'mola' | 'crawl' | 'slow' | 'squid' | 'paddle' | 'root';
/** 在缸裡的習性 */
export type Way = 'school' | 'swim' | 'bottom' | 'drift' | 'cruise' | 'root' | 'climb';
export interface Species { id: string; n: string; s: string; z: ZoneId; /** 0 常見 1 特別 2 稀有 3 幻之生物 */ t: 0 | 1 | 2 | 3; /** 遊戲裡的身長 */ len: number; mode: Mode; way: Way; w: Water; /** 建議水溫 */ T: [number, number]; /** 沒有查到專屬數據，為參考值 */ est?: 1; sub: Sub[]; like: Tag[]; /** 一起住幾隻比較安心 */ pal: number; /** 需要的缸寬 */ room: 1 | 2 | 3; real: string; from: string; fact: string; alt: string; act: string; actn: string; acc: string }
type Row = [id: string, n: string, s: string, z: ZoneId, t: 0 | 1 | 2 | 3, len: number, mode: Mode, way: Way, T: [number, number], est: 0 | 1, sub: string, like: string, pal: number, room: 1 | 2 | 3, real: string, from: string, fact: string, alt: string, act: string, actn: string, acc: string];
const R: Row[] = [
  // ── 淡水水草 ──
  ['guppy', '孔雀魚', 'Poecilia reticulata', 'fresh', 0, .2, 'fish', 'swim', [18, 28], 0, 'soil sand', 'plant float', 3, 1, '約 3–6 公分', '南美洲東北部與千里達', '原產南美洲東北部，現在至少已被引入 69 個國家。喜歡安靜、長滿水草的溫暖水域。', '粉彩薰衣草', 'twirl', '開扇轉圈', 'bow'],
  ['neon', '霓虹燈魚', 'Paracheirodon innesi', 'fresh', 0, .15, 'fish', 'school', [20, 26], 0, 'sand soil', 'wood leaf dark', 6, 1, '約 3 公分', '亞馬遜河流域的黑水與清水支流', '住在被落葉染成茶色的微酸森林小溪。到了晚上，身上的藍色光帶會變暗。', '櫻花霓虹', 'flash', '一起閃光', 'lamp'],
  ['panda', '熊貓鼠魚', 'Hoplisoma panda', 'fresh', 0, .19, 'fish', 'bottom', [20, 25], 0, 'sand', 'wood leaf', 3, 1, '約 4 公分', '秘魯的亞馬遜河上游', '會衝到水面吞一口空氣，再用腸子的後段吸收氧氣。喜歡在細沙上翻找食物。', '抹茶熊貓', 'dash', '衝上去吸口氣', 'panda'],
  ['zebradanio', '斑馬魚', 'Danio rerio', 'fresh', 0, .16, 'fish', 'school', [17, 25], 0, 'gravel sand', 'stream plant', 6, 1, '約 4 公分', '印度與孟加拉的池塘與稻田', '在實驗室裡幫助科學家研究生命的小明星，野外常住在水流緩慢的池塘與稻田。', '薄紅條紋', 'zip', '急轉彎衝刺', 'cap'],
  ['tigerbarb', '四間魚', 'Puntigrus tetrazona', 'fresh', 0, .2, 'fish', 'school', [20, 26], 0, 'sand gravel', 'plant wood', 6, 1, '約 5–7 公分', '蘇門答臘等地的沼澤與溪流', '成群的時候最安心，會彼此追來追去玩耍。', '翡翠虎皮', 'chase', '追逐遊戲', 'scarf'],
  ['cherryshrimp', '櫻花蝦', 'Neocaridina davidi', 'fresh', 0, .13, 'crawl', 'climb', [18, 27], 0, 'soil', 'moss plant', 4, 1, '約 3 公分', '東亞', '整天忙著在水草上撿藻類吃，莫絲叢是牠最愛的餐廳。', '寶石藍', 'wave', '搓搓小手', 'leaf'],
  ['nerite', '斑馬螺', 'Neritina natalensis', 'fresh', 0, .13, 'slow', 'bottom', [22, 26], 0, 'gravel soil', 'rock wood', 1, 1, '約 2–3 公分', '非洲東岸的河口與溪流', '刮藻高手。寶寶要到鹹鹹的半淡鹹水裡才能長大，所以在淡水缸裡不會生一大堆。', '紅豆條紋', 'peek', '縮進殼裡', 'cap'],
  ['angel', '神仙魚', 'Pterophyllum scalare', 'fresh', 1, .34, 'fish', 'swim', [24, 30], 0, 'sand soil', 'plant wood', 2, 2, '約 15 公分', '亞馬遜河等南美洲水系', '把卵產在葉子上，爸爸媽媽輪流用鰭搧水、趕走敵人。喜歡長得高高的水草。', '白金月光', 'glide', '展翅滑行', 'halo'],
  ['betta', '泰國鬥魚', 'Betta splendens', 'fresh', 1, .24, 'fish', 'swim', [24, 30], 0, 'soil', 'plant float leaf', 1, 1, '約 6 公分', '泰國的淺水沼澤與稻田', '有能直接呼吸空氣的迷鰓。爸爸會在水面吐泡泡做巢，並守護裡面的卵。', '珍珠粉', 'flare', '張開華麗大鰭', 'crown'],
  ['ram', '荷蘭鳳凰', 'Mikrogeophagus ramirezi', 'fresh', 1, .2, 'fish', 'bottom', [27, 30], 0, 'sand', 'plant wood rock', 2, 1, '約 4–5 公分', '南美洲的奧里諾科河流域', '名字有荷蘭，老家卻在南美洲。喜歡溫度很穩定的暖水。', '電光藍', 'bowdance', '求偶點頭舞', 'crown'],
  ['pleco', '鬍子異型', 'Ancistrus sp.', 'fresh', 1, .27, 'fish', 'climb', [22, 27], 0, 'sand gravel', 'cave wood', 1, 1, '約 12 公分', '南美洲', '公的嘴邊長滿鬍鬚，會住在洞裡照顧卵。愛刮食沉木表面。', '金黃長鬚', 'stick', '吸在玻璃上', 'beard'],
  ['amano', '大和藻蝦', 'Caridina multidentata', 'fresh', 1, .16, 'crawl', 'climb', [18, 26], 0, 'soil gravel', 'moss plant', 3, 1, '約 5 公分', '日本、台灣等地的溪流', '溪流裡的清潔隊。寶寶要漂到鹹水裡才能長大，長大後再回到淡水。', '杏桃', 'snack', '搶到食物就跑', 'leaf'],
  ['axolotl', '六角恐龍', 'Ambystoma mexicanum', 'fresh', 2, .4, 'paddle', 'bottom', [16, 18], 0, 'sand', 'cave plant dark', 1, 2, '約 23 公分', '墨西哥的霍奇米爾科湖', '其實是蠑螈，不是魚。頭上羽毛般的是外鰓。比多數觀賞魚更需要涼涼的水。', '墨夜金眼', 'smilewave', '揮手微笑', 'flower'],
  ['discus', '七彩神仙', 'Symphysodon aequifasciatus', 'fresh', 2, .34, 'fish', 'swim', [26, 30], 0, 'sand', 'wood leaf', 4, 2, '約 14 公分', '亞馬遜河流域', '小魚會貼在爸媽身上，吃牠們皮膚分泌的黏液長大，大約兩個星期。', '土耳其藍', 'parade', '圓盤巡遊', 'halo'],
  ['arowana', '亞洲紅龍', 'Scleropages formosus', 'fresh', 2, .66, 'fish', 'cruise', [24, 30], 0, 'sand gravel', 'wood open', 1, 3, '約 90 公分', '東南亞的黑水溪流', '爸爸會把卵和小魚含在嘴裡保護。野外很多地方已經看不到牠了，國際貿易受到嚴格管制。', '過背金龍', 'leap', '躍出水面', 'dragon'],
  // ── 日式金魚錦鯉 ──
  ['wakin', '和金', 'Carassius auratus', 'japan', 0, .26, 'fish', 'swim', [18, 26], 1, 'gravel sand', 'plant jp', 2, 1, '約 15–20 公分', '由中國傳入日本後培育', '金魚的基本款，體型最接近祖先鯽魚，也是最會游的一種。', '更紗', 'zip', '元氣衝刺', 'hachimaki'],
  ['ryukin', '琉金', 'Carassius auratus', 'japan', 0, .26, 'fish', 'swim', [18, 26], 1, 'gravel sand', 'plant jp', 2, 1, '約 15 公分', '經琉球傳入日本，因此得名', '圓滾滾的身體配上長長的裙襬尾巴。', '純白櫻', 'twirl', '裙襬轉圈', 'bow'],
  ['medaka', '青鱂', 'Oryzias latipes', 'japan', 0, .13, 'fish', 'school', [18, 24], 0, 'soil gravel', 'float plant jp', 5, 1, '約 3–4 公分', '日本的稻田與小河', '1994 年搭太空梭上太空，成為第一種在太空中產卵並孵化的脊椎動物。', '幹之光背', 'space', '無重力翻轉', 'helmet'],
  ['shubunkin', '朱文金', 'Carassius auratus', 'japan', 0, .28, 'fish', 'swim', [18, 26], 1, 'gravel sand', 'plant open', 2, 2, '約 20 公分', '日本培育', '用三色出目金和緋鮒、和金交配出來的品種，身上像潑了藍、紅、黑的顏料。', '柿色斑', 'glide', '長尾滑行', 'hachimaki'],
  ['dojo', '泥鰍', 'Misgurnus anguillicaudatus', 'japan', 0, .32, 'fish', 'bottom', [10, 25], 0, 'mud sand', 'leaf plant', 2, 1, '約 15 公分', '東亞的稻田與泥底溪流', '能用腸子呼吸空氣。據說變天之前會特別躁動，所以又叫天氣魚。', '緋泥鰍', 'burrow', '鑽進沙裡只露頭', 'strawhat'],
  ['sujiebi', '條紋沼蝦', 'Palaemon paucidens', 'japan', 0, .16, 'crawl', 'climb', [15, 25], 1, 'gravel sand', 'plant rock', 3, 1, '約 3–5 公分', '日本的湖泊與河川', '透明的身體配上細細的黑條紋。越往北方住的族群，卵越大、數量越少。', '玻璃橘', 'wave', '舉起小鉗子', 'leaf'],
  ['sawagani', '澤蟹', 'Geothelphusa dehaani', 'japan', 0, .2, 'crawl', 'bottom', [15, 23], 1, 'gravel', 'rock land stream', 1, 1, '約 2–3 公分（殼寬）', '日本特有，本州到屋久島的溪流', '日本唯一一輩子都在淡水生活的蟹。媽媽會把卵和小蟹抱在肚子下保護。', '青澤蟹', 'claws', '左右揮螯', 'strawhat'],
  ['ishigame', '日本石龜', 'Mauremys japonica', 'japan', 1, .3, 'paddle', 'bottom', [18, 26], 1, 'gravel', 'land rock wood', 1, 2, '約 11–20 公分', '日本特有，池塘、溪流與水田', '晴天喜歡爬到石頭或沉木上曬太陽，冬天在水底的落葉堆裡冬眠。現在數量變少，被列為近危。', '蜂蜜殼', 'sunbath', '伸長脖子曬太陽', 'strawhat'],
  ['demekin', '黑出目金', 'Carassius auratus', 'japan', 1, .23, 'fish', 'swim', [18, 26], 1, 'sand', 'plant jp', 2, 1, '約 12 公分', '東亞培育', '眼睛大大凸出來。視力不好，所以要避開尖銳的裝飾，吃飯也慢一點。', '三色出目', 'blink', '眨眨大眼睛', 'glasses'],
  ['oranda', '荷蘭獅子頭', 'Carassius auratus', 'japan', 1, .29, 'fish', 'swim', [18, 26], 1, 'sand', 'plant jp', 2, 2, '約 20 公分', '東亞培育', '頭上像戴了一頂肉瘤小帽，日本人用「荷蘭」形容當時珍奇的舶來品。', '墨丹頂', 'nod', '點頭打招呼', 'crown'],
  ['ayu', '香魚', 'Plecoglossus altivelis', 'japan', 1, .3, 'fish', 'cruise', [13, 23], 0, 'gravel', 'rock stream', 3, 2, '約 20–30 公分', '日本、韓國、中國與台灣的清澈河川', '一生通常只有一年。會霸佔長滿藻類的石頭當地盤，把別的香魚趕走。', '金鱗', 'guard', '巡邏地盤', 'hachimaki'],
  ['ranchu', '蘭鑄', 'Carassius auratus', 'japan', 2, .24, 'fish', 'swim', [18, 26], 1, 'sand', 'jp open', 2, 1, '約 15 公分', '日本培育', '被稱為「金魚之王」，沒有背鰭，傳統上從正上方欣賞牠的背部曲線。', '櫻錦', 'wiggle', '搖屁股游泳', 'crown'],
  ['kohaku', '紅白錦鯉', 'Cyprinus rubrofuscus', 'japan', 2, .62, 'fish', 'cruise', [12, 25], 0, 'gravel', 'jp open stream', 3, 3, '約 60–80 公分', '日本新潟', '十九世紀初在新潟的山村培育出來。水溫低於約 10 度時會變得不太動、也不太吃東西。', '黃金', 'mouth', '張嘴討食', 'crown'],
  ['sansho', '日本大鯢', 'Andrias japonicus', 'japan', 2, .72, 'paddle', 'bottom', [10, 20], 1, 'gravel', 'cave rock stream', 1, 3, '最長約 150 公分', '日本西部的清澈河川', '世界上最大的兩棲類之一，主要靠皮膚呼吸，皮膚的皺褶能增加吸收氧氣的面積。有一隻在荷蘭的動物園活了 52 年。', '黃金大鯢', 'yawn', '打一個大呵欠', 'onsen'],
  // ── 珊瑚礁 ──
  ['clown', '眼斑海葵魚', 'Amphiprion ocellaris', 'reef', 0, .21, 'fish', 'swim', [26, 29], 0, 'white', 'anemone coral', 2, 1, '約 8–11 公分', '印度洋與西太平洋的珊瑚礁', '身上的黏液讓牠不怕海葵的刺。一群裡最大的是媽媽，如果媽媽不在了，最大的公魚會變成媽媽。', '午夜黑', 'snuggle', '鑽進海葵撒嬌', 'bow'],
  ['bluetang', '擬刺尾鯛', 'Paracanthurus hepatus', 'reef', 0, .28, 'fish', 'swim', [25, 29], 0, 'white', 'coral open', 3, 2, '約 25–30 公分', '印度洋與太平洋', '尾巴根部藏著像小刀的尖刺。小時候一有危險，就整群躲進鹿角般的珊瑚枝裡。', '黃金反轉', 'playdead', '側躺裝睡', 'goggle'],
  ['yellowtang', '黃高鰭刺尾鯛', 'Zebrasoma flavescens', 'reef', 0, .26, 'fish', 'swim', [24, 28], 0, 'white', 'coral rock open', 2, 2, '約 20 公分', '夏威夷等太平洋海域', '晚上顏色會變淡，身體中間出現一道白線。白天忙著啃食岩石上的藻類。', '白子檸檬', 'graze', '啃石頭上的藻', 'flower'],
  ['butterfly', '揚旛蝴蝶魚', 'Chaetodon auriga', 'reef', 0, .25, 'fish', 'swim', [25, 29], 0, 'white', 'coral', 2, 2, '約 20 公分', '印度洋與太平洋的礁岩', '背鰭後面拖著一條細絲。黑色眼帶把真正的眼睛藏起來，讓敵人搞不清楚頭在哪邊。', '晚霞', 'pairdance', '成雙游泳', 'bow'],
  ['cleanershrimp', '清潔蝦', 'Lysmata amboinensis', 'reef', 0, .16, 'crawl', 'climb', [23, 28], 0, 'white', 'coral rock cave', 2, 1, '約 5–6 公分', '印度洋與太平洋的珊瑚礁', '在礁石上開「清潔站」，幫大魚清掉寄生蟲和死皮，連嘴巴裡都敢進去。', '紫藤', 'clean', '開張清潔站', 'nurse'],
  ['hermit', '寄居蟹', 'Dardanus sp.', 'reef', 0, .21, 'crawl', 'bottom', [22, 28], 0, 'white sand', 'shell rock', 1, 1, '約 5–10 公分', '溫暖的淺海', '肚子軟軟的，所以借貝殼來住，長大了就換更大的。有些還會把海葵種在殼上當保鑣。', '藍腳', 'peek', '縮進殼裡', 'cap'],
  ['starfish', '藍指海星', 'Linckia laevigata', 'reef', 0, .22, 'slow', 'bottom', [24, 28], 0, 'white', 'coral rock', 1, 1, '約 20–30 公分', '印度洋與太平洋的珊瑚礁', '遇到危險會自己斷掉一隻腳逃走，之後再長回來。對水溫變化很敏感。', '晚霞橘', 'armwave', '舉手說哈囉', 'sunglass'],
  ['seahorse', '庫達海馬', 'Hippocampus kuda', 'reef', 1, .26, 'upright', 'drift', [22, 29], 0, 'white sand', 'grass sponge', 2, 1, '約 17–25 公分', '印度洋與太平洋的海草床', '由爸爸懷孕！媽媽把卵放進爸爸的育兒袋，十天到六週後，由爸爸生出寶寶。', '薄荷', 'hold', '勾住尾巴搖晃', 'scarf'],
  ['puffer', '六斑刺河魨', 'Diodon holocanthus', 'reef', 1, .27, 'fish', 'swim', [22, 27], 0, 'white', 'cave rock', 1, 2, '約 15–30 公分', '全世界的溫暖海域', '遇到危險就大口吞水，把自己脹成一顆刺球，平常刺是平貼在身上的。', '檸檬派', 'puff', '脹成刺球', 'cap'],
  ['mandarin', '花斑連鰭䲗', 'Synchiropus splendidus', 'reef', 1, .18, 'fish', 'bottom', [25, 29], 0, 'white mud', 'coral cave', 2, 1, '約 6 公分', '西太平洋的潟湖與近岸礁石', '常被叫做麒麟魚或青蛙魚。配對時會身體貼著身體，一起慢慢往水面升上去。', '火焰', 'rise', '雙人升空舞', 'fan'],
  ['moorish', '角蝶魚', 'Zanclus cornutus', 'reef', 1, .29, 'fish', 'swim', [24, 28], 0, 'white', 'sponge coral open', 2, 2, '約 18–23 公分', '印度洋到東太平洋', '主要吃海綿，在水族箱裡很難照顧。幼魚會在海上漂很久，所以分布得非常廣。', '夢幻紫', 'glide', '長旗飄揚', 'halo'],
  ['gardeneel', '橫帶園鰻', 'Gorgasia preclara', 'reef', 1, .36, 'root', 'root', [23, 28], 1, 'white sand', 'open', 5, 1, '約 40 公分', '馬爾地夫到巴布亞紐幾內亞', '整群住在沙地裡，每隻有自己的洞，探出上半身吃水流帶來的浮游生物。一有影子就縮回去。', '夜紋', 'hide', '一起縮回沙裡', 'tie'],
  ['mantis', '雀尾螳螂蝦', 'Odontodactylus scyllarus', 'reef', 1, .27, 'crawl', 'bottom', [22, 28], 0, 'white sand', 'cave coral', 1, 1, '約 3–18 公分', '印度洋與太平洋的珊瑚礁', '出拳速度每秒超過 20 公尺。眼睛至少有 12 種感光細胞，人類只有 3 種。', '琥珀', 'punch', '光速出拳', 'champ'],
  ['blueray', '藍點魟', 'Taeniura lymma', 'reef', 1, .5, 'ray', 'bottom', [25, 29], 0, 'white sand', 'cave open', 1, 3, '體盤約 30 公分', '印度洋與西太平洋的珊瑚礁', '漲潮時成群到淺灘找東西吃，退潮後各自躲回洞穴和岩縫裡。', '星月', 'sandbath', '拍沙躲起來', 'goggle'],
  ['lionfish', '魔鬼蓑鮋', 'Pterois volitans', 'reef', 2, .33, 'fish', 'drift', [22, 28], 0, 'white', 'cave rock', 1, 2, '約 30–38 公分', '西太平洋，已入侵大西洋', '背上有 13 根毒刺。白天頭朝下躲著幾乎不動，晚上張開大胸鰭把獵物趕到角落。', '青花瓷', 'flare', '張開全身的旗子', 'fan'],
  ['seaturtle', '綠蠵龜', 'Chelonia mydas', 'reef', 2, .74, 'paddle', 'cruise', [22, 28], 1, 'white', 'grass open', 1, 3, '約 80–120 公分', '全世界的熱帶與亞熱帶海域', '長大後主要吃海草和海藻。沙灘的溫度會決定蛋裡是男生還是女生，越溫暖女生越多。', '翡翠', 'stretch', '伸懶腰翻身', 'flower'],
  // ── 深海大洋 ──
  ['moonjelly', '海月水母', 'Aurelia aurita', 'deep', 0, .27, 'jelly', 'drift', [8, 24], 0, 'black white', 'open dark', 4, 1, '約 25–40 公分', '全世界的沿岸海域', '身體大約 95% 是水，沒有大腦、心臟和骨頭，卻已經在海裡漂了幾億年。', '薰衣草', 'pulse', '發光收放', 'ribbon'],
  ['sardine', '遠東擬沙丁魚', 'Sardinops sagax', 'deep', 0, .17, 'fish', 'school', [10, 23], 0, 'black white', 'open', 8, 2, '約 20 公分', '太平洋等溫帶海域', '成千上萬隻一起游，遇到敵人就聚成閃閃發光的魚球。', '玫瑰銀', 'ball', '組成沙丁魚球', 'cap'],
  ['flyingfish', '燕鰩魚', 'Cheilopogon agoo', 'deep', 0, .26, 'fish', 'school', [21, 26], 0, 'white black', 'open', 3, 3, '約 35 公分', '日本南部到台灣', '張開超大的胸鰭，跳出水面滑翔，躲開追牠的大魚。', '日落', 'leap', '飛出水面', 'goggle'],
  ['squid', '萊氏擬烏賊', 'Sepioteuthis lessoniana', 'deep', 0, .3, 'squid', 'school', [16, 30], 0, 'white', 'grass coral open', 3, 2, '約 20–38 公分', '印度洋與太平洋的淺海', '也就是軟絲。皮膚上的色素細胞能一瞬間變色，用花紋和同伴聊天。', '檸檬', 'color', '全身變色', 'tie'],
  ['snowcrab', '松葉蟹', 'Chionoecetes opilio', 'deep', 0, .44, 'crawl', 'bottom', [1, 5], 0, 'mud sand', 'rock dark', 1, 2, '殼寬約 10–15 公分', '北太平洋與西北大西洋的冷海', '住在接近零度的冰冷泥沙底，溫度和海底的樣子決定牠住在哪裡。', '白雪', 'claws', '橫著跳舞', 'earmuff'],
  ['combjelly', '櫛水母', 'Ctenophora', 'deep', 0, .24, 'jelly', 'drift', [8, 18], 1, 'black', 'dark open', 2, 1, '約 1–15 公分', '全世界的海洋', '八排梳子般的纖毛划水前進，光線照上去會散射成流動的彩虹，那不是牠自己發的光。大多數不會螫人。', '奶油金', 'rainbow', '彩虹跑馬燈', 'ribbon'],
  ['tuna', '黃鰭鮪', 'Thunnus albacares', 'deep', 1, .72, 'fish', 'cruise', [18, 28], 0, 'black white', 'open', 3, 3, '約 150 公分', '全世界的熱帶與亞熱帶海域', '會照著體型大小組隊一起游，常聚集在漂流物底下。', '晚霞', 'zip', '全速巡航', 'hachimaki'],
  ['nautilus', '鸚鵡螺', 'Nautilus pompilius', 'deep', 1, .27, 'squid', 'drift', [17, 21], 0, 'black', 'rock dark', 1, 1, '約 20 公分', '印度洋與西太平洋的深礁坡', '殼裡一格一格的氣室能調整浮力，可以潛到約 700 公尺深。', '琉璃', 'backward', '倒退嚕', 'glasses'],
  ['isopod', '大王具足蟲', 'Bathynomus giganteus', 'deep', 1, .3, 'crawl', 'bottom', [3, 13], 0, 'mud black', 'dark ruin', 1, 1, '約 20–40 公分', '西大西洋的深海底', '深海的清道夫。日本鳥羽水族館有一隻超過 1500 天沒吃東西。', '冰藍', 'curl', '縮起來發呆', 'bib'],
  ['mola', '翻車魨', 'Mola mola', 'deep', 1, .72, 'mola', 'cruise', [12, 22], 0, 'black white', 'open', 1, 3, '約 180–300 公分', '全世界的溫帶與熱帶海域', '看起來只有半截身體。一隻媽媽估計能帶三億顆卵。會側躺在水面上曬太陽。', '櫻餅', 'bask', '側躺曬太陽', 'sunglass'],
  ['hammerhead', '紅肉丫髻鮫', 'Sphyrna lewini', 'deep', 1, .85, 'fish', 'cruise', [19, 29], 0, 'black white', 'open rock', 2, 3, '約 250–360 公分', '全世界的溫暖海域', '小時候會組成很大的群體，夏天往較涼的方向遷徙。', '沙金', 'scan', '左右掃描', 'champ'],
  ['angler', '疏刺角鮟鱇', 'Himantolophus sagamius', 'deep', 1, .3, 'fish', 'drift', [3, 10], 1, 'black mud', 'dark vent', 1, 1, '約 40 公分', '太平洋 600–1200 公尺的深海', '頭上的釣竿會發光，那是和牠共生的發光細菌，用來在黑暗中引誘獵物。', '熔岩', 'lure', '搖晃小燈籠', 'lamp'],
  ['dumbo', '小飛象章魚', 'Grimpoteuthis sp.', 'deep', 2, .33, 'jelly', 'drift', [2, 8], 1, 'mud black', 'dark sponge', 1, 1, '約 20–30 公分', '3000–4000 公尺的深海', '拍動像耳朵一樣的鰭游泳，吃東西時一口吞下，不用咬。', '星塵藍', 'flap', '拍拍耳朵', 'earmuff'],
  ['manta', '鬼蝠魟', 'Mobula birostris', 'deep', 2, .95, 'ray', 'cruise', [23, 29], 0, 'black white', 'open', 1, 3, '體盤寬約 450 公分', '全世界的熱帶海域', '腦在魚類中特別大。肚子上的斑點像指紋，每一隻都不同。用嘴邊的頭鰭把浮游生物撥進嘴裡。', '白雪', 'loop', '後空翻濾食', 'crown'],
  ['spidercrab', '高腳蟹', 'Macrocheira kaempferi', 'deep', 2, .6, 'crawl', 'bottom', [9, 13], 0, 'mud sand', 'dark rock', 1, 3, '腳全部張開約 370 公分', '日本周圍 50–600 公尺的海底', '張開腳是世界上最大的節肢動物。小時候會把東西黏在殼上偽裝，長大就不太需要了。', '櫻色', 'stretch', '伸展長腿', 'earmuff'],
  ['oarfish', '皇帶魚', 'Regalecus glesne', 'deep', 2, 1.35, 'fish', 'drift', [11, 24], 0, 'black', 'dark open', 1, 3, '最長約 800 公分', '全世界的海洋，水深 20–1000 公尺', '金氏世界紀錄中最長的硬骨魚。紅色的背鰭從頭一路延伸到尾巴。', '胭脂', 'ripple', '直立漂舞', 'ribbon'],
  ['whaleshark', '鯨鯊', 'Rhincodon typus', 'deep', 2, 1.25, 'fish', 'cruise', [21, 29], 0, 'black white', 'open', 1, 3, '約 10 公尺以上', '全世界的溫暖海域', '世界上最大的魚，卻是過濾浮游生物來吃。背上的白點排列，每隻都不一樣。', '夜空', 'gulp', '張大嘴濾食', 'crown'],
  // ── 幻之生物（虛構）──
  ['leafdragon', '翠葉龍魚', '虛構物種', 'fresh', 3, .5, 'fish', 'cruise', [18, 28], 0, 'soil sand', 'plant moss', 1, 2, '傳說約一臂長', '傳說中的水草森林深處', '鰭是新生的葉子。牠游過的地方，水草會冒出新芽。', '紅葉龍', 'bloom', '撒下葉光', 'leaf'],
  ['golddragon', '金鱗瑞龍', '虛構物種', 'japan', 3, .66, 'fish', 'cruise', [12, 26], 0, 'gravel', 'jp stream', 1, 2, '傳說約一臂長', '傳說中的瀑布頂端', '鯉魚躍過龍門之後的樣子。看見牠的人，據說整年都有好事。', '白金瑞龍', 'bloom', '灑落金粉', 'dragon'],
  ['coralfairy', '虹彩珊瑚精', '虛構物種', 'reef', 3, .42, 'fish', 'swim', [24, 29], 0, 'white', 'coral anemone', 1, 2, '傳說約手掌大', '傳說中的彩虹珊瑚谷', '珊瑚產卵的那一夜，由月光與粉紅色的海水變成的精靈。', '月虹', 'bloom', '灑落彩虹', 'halo'],
  ['starmanta', '星河蝠魟', '虛構物種', 'deep', 3, .95, 'ray', 'cruise', [4, 28], 0, 'black', 'dark open', 1, 3, '傳說比船還寬', '傳說中海與夜空相連的地方', '背上流動著一整條銀河。牠緩緩拍動翅膀時，周圍會落下流星。', '晨曦', 'bloom', '落下流星', 'crown'],
];
export const SPECIES: Species[] = R.map(r => ({ id: r[0], n: r[1], s: r[2], z: r[3], t: r[4], len: r[5], mode: r[6], way: r[7], w: r[3] === 'fresh' || r[3] === 'japan' ? 'f' : 's', T: r[8], ...(r[9] ? { est: 1 as const } : {}), sub: r[10].split(' ') as Sub[], like: r[11].split(' ') as Tag[], pal: r[12], room: r[13], real: r[14], from: r[15], fact: r[16], alt: r[17], act: r[18], actn: r[19], acc: r[20] }));
export const SP: Record<string, Species> = Object.fromEntries(SPECIES.map(s => [s.id, s]));
export const TIERS = ['常見', '特別', '稀有', '幻之生物'] as const;
export const SUBS: Record<Sub, { n: string; c: string; c2: string }> = { sand: { n: '河沙', c: '#e2cda2', c2: '#c9ad7c' }, gravel: { n: '溪石礫', c: '#b9b2a6', c2: '#8d8579' }, soil: { n: '水草泥', c: '#6b5140', c2: '#4b382d' }, white: { n: '珊瑚砂', c: '#f6ecd9', c2: '#dfccaf' }, black: { n: '火山黑砂', c: '#57566a', c2: '#3c3b4c' }, mud: { n: '軟泥', c: '#a58d76', c2: '#7f6a58' } };
export const TAGS: Record<Tag, string> = { plant: '水草', float: '浮葉植物', wood: '沉木', rock: '岩石', cave: '可以躲的洞', leaf: '落葉', moss: '莫絲', grass: '海草', coral: '珊瑚', anemone: '海葵', sponge: '海綿或海扇', shell: '貝殼', land: '可以上岸的地方', stream: '流水景', open: '寬敞的空間', dark: '昏暗的燈光', vent: '海底熱泉', ruin: '沉船或遺跡', jp: '和風造景' };
export const WAYS: Record<Way, string> = { school: '成群游動', swim: '悠閒散步', bottom: '貼著底部', drift: '隨水漂動', cruise: '繞缸巡游', root: '住在沙洞裡', climb: '到處攀爬' };
