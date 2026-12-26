// 展區、島、魚缸、裝飾、扭蛋與孵化的數值
import type { Sub, Tag, Water, ZoneId } from './species';
export interface Zone { id: ZoneId; n: string; en: string; d: string; w: Water; sub: Sub; temp: number; tint: string; deep: string; wall: string; floor: string; col: string; light: number }
export const ZONES: Zone[] = [
  { id: 'fresh', n: '淡水水草展區', en: '水草之森', d: '沉木、莫絲與穿過葉隙的光。', w: 'f', sub: 'soil', temp: 25, tint: '#a9dcc4', deep: '#3f8f7f', wall: 'leaf', floor: 'wood', col: '#6fae7c', light: 1 },
  { id: 'river', n: '溪流河川展區', en: '山澗之歌', d: '從高山溪流到大河，香魚逆流、水獺翻身。', w: 'f', sub: 'gravel', temp: 18, tint: '#bfe3dc', deep: '#4c9a94', wall: 'leaf', floor: 'stone', col: '#5fa39a', light: 1.02 },
  { id: 'japan', n: '日式金魚錦鯉展區', en: '金魚之庭', d: '石燈籠、太鼓橋與慢慢轉身的金魚。', w: 'f', sub: 'gravel', temp: 21, tint: '#c4e2d6', deep: '#6fa59b', wall: 'shoji', floor: 'tatami', col: '#d96a52', light: 1 },
  { id: 'reef', n: '珊瑚礁展區', en: '暖洋珊瑚', d: '海葵輕輕搖，滿眼都是顏色。', w: 's', sub: 'white', temp: 26, tint: '#8fdcec', deep: '#2f8fc4', wall: 'wave', floor: 'shell', col: '#f0907c', light: 1.05 },
  { id: 'ocean', n: '大洋展區', en: '黑潮大水槽', d: '鯨鯊從頭頂滑過，鯖魚群捲成一圈銀色。大魚要大缸，適合慢慢養。', w: 's', sub: 'white', temp: 24, tint: '#86c4e6', deep: '#235f9c', wall: 'tide', floor: 'check', col: '#3f7fb8', light: .95 },
  { id: 'deep', n: '深海展區', en: '微光深海', d: '燈一關，海底的小燈籠就亮了。', w: 's', sub: 'black', temp: 9, tint: '#4b78b4', deep: '#14264c', wall: 'night', floor: 'star', col: '#4f6fc0', light: .55 },
  { id: 'polar', n: '極地冰海展區', en: '流冰之海', d: '海冰底下的藍光，還有衝出水面的企鵝。', w: 's', sub: 'black', temp: 2, tint: '#a9dcec', deep: '#2c6f9e', wall: 'aurora', floor: 'ice', col: '#5fa9c9', light: .95 },
];
export const ZONE = Object.fromEntries(ZONES.map(z => [z.id, z])) as Record<ZoneId, Zone>;
/** 下一版的展區：先告訴玩家，不能開 */
export const SOON = ['紅樹林雨林河', '沉船海底遺跡', '海貝海獺灣'];

/** 島是一塊一塊拼起來的。I＝自己決定大小與形狀的新地；其他是以前蓋的展廳，現在都是露天的地 */
export type HallKind = 'S' | 'M' | 'L' | 'XL' | 'G' | 'C' | 'I';
/** 2026-12-27 調整價格以前的原價：那時候蓋的東西，拆掉退當時的價錢 */
export const OLD_PRICE: Record<string, [coins: number, mats: number]> = { nano: [20, 6], cube: [40, 15], bowl: [60, 20], pond: [130, 50], long: [120, 45], column: [140, 50], pano: [320, 120], tower: [420, 160], tunnel: [480, 180], giant: [640, 240], mega: [1500, 560], kuro: [2200, 800], S: [60, 20], M: [140, 45], L: [280, 90], XL: [700, 230], G: [1100, 360], C: [30, 10] };
export const HALLS: Record<Exclude<HallKind, 'I'>, { n: string; w: number; d: number; coins: number; mats: number; min: number }> = { S: { n: '小展示區', w: 6, d: 5, coins: 90, mats: 25, min: 15 }, M: { n: '中展示區', w: 8, d: 6, coins: 260, mats: 60, min: 30 }, L: { n: '大展示區', w: 10, d: 8, coins: 650, mats: 130, min: 60 }, XL: { n: '海洋大展示區', w: 18, d: 12, coins: 1800, mats: 320, min: 120 }, G: { n: '黑潮大展示區', w: 26, d: 19, coins: 3200, mats: 520, min: 180 }, C: { n: '長步道', w: 3, d: 6, coins: 40, mats: 10, min: 10 } };
/** 主島：一開始就有的地 */
export const HOME = { x: -3, z: -1, w: 16, d: 14 };
// ── 擴島：大小與形狀自己決定 ──
export interface Plot { kind: HallKind; /** I 專用：寬與深 */ w?: number; d?: number; /** 圓形 */ o?: 1 }
export const LAND = { min: 3, max: 30 };
/** 圓形的地：格子中心在橢圓裡才算 */
export const inPlot = (w: number, d: number, o: unknown, i: number, j: number) => i >= 0 && j >= 0 && i < w && j < d && (!o || ((i + .5) / w * 2 - 1) ** 2 + ((j + .5) / d * 2 - 1) ** 2 <= 1);
export const landArea = (w: number, d: number, o?: unknown) => { if (!o) return w * d; let n = 0; for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) n += +inPlot(w, d, o, i, j); return n; };
const r5 = (v: number) => Math.round(v / 5) * 5;
export const landCost = (w: number, d: number, o?: unknown) => { const a = landArea(w, d, o); return { coins: r5(2 * Math.pow(a, 1.2)), mats: r5(a * 1.1), min: Math.max(10, Math.min(180, r5(2.2 * Math.pow(a, .71)))) }; };
export const landName = (w: number, d: number, o?: unknown) => o ? '圓形的島' : Math.max(w, d) >= Math.min(w, d) * 1.8 ? '長形的島' : '方形的島';
export const plotOf = (h: Plot) => h.kind === 'I' ? { n: landName(h.w!, h.d!, h.o), w: h.w!, d: h.d!, ...landCost(h.w!, h.d!, h.o) } : HALLS[h.kind];
/** 擴島的現成選項，選了之後都還能再調大小 */
export const SHAPES: { n: string; w: number; d: number; o?: 1 }[] = [{ n: '方形・小', w: 6, d: 6 }, { n: '方形・中', w: 10, d: 9 }, { n: '方形・大', w: 16, d: 12 }, { n: '長形・窄', w: 4, d: 10 }, { n: '長形・寬', w: 6, d: 16 }, { n: '圓形・小', w: 8, d: 8, o: 1 }, { n: '圓形・中', w: 13, d: 13, o: 1 }, { n: '圓形・大', w: 20, d: 18, o: 1 }, { n: '放得下黑潮主水槽', w: 26, d: 19 }];
export type TankKind = 'nano' | 'cube' | 'bowl' | 'pond' | 'long' | 'column' | 'pano' | 'tower' | 'tunnel' | 'giant' | 'mega' | 'kuro';
/** w、d 為佔地；iw、ih、id 為水的尺寸；base 為缸底高度。高度也有層次：淺淺的水池、桌上的小缸，到比屋頂還高的主水槽 */
export const TANKS: Record<TankKind, { n: string; w: number; d: number; iw: number; ih: number; id: number; base: number; round?: 1; open?: 1; coins: number; mats: number; min: number; cap: number; room: 1 | 2 | 3; dec: number; lv: number }> = {
  nano: { n: '迷你玻璃罐', w: 1, d: 1, iw: .58, ih: .5, id: .58, base: .5, round: 1, coins: 30, mats: 6, min: 5, cap: 4, room: 1, dec: 6, lv: 1 },
  cube: { n: '方塊缸', w: 2, d: 2, iw: 1.6, ih: .85, id: 1.2, base: .32, coins: 60, mats: 15, min: 10, cap: 8, room: 1, dec: 18, lv: 1 },
  bowl: { n: '圓形缸', w: 2, d: 2, iw: 1.5, ih: .85, id: 1.5, base: .34, round: 1, coins: 90, mats: 20, min: 15, cap: 7, room: 1, dec: 14, lv: 1 },
  pond: { n: '和風水池', w: 4, d: 3, iw: 3.6, ih: .5, id: 2.6, base: .05, open: 1, coins: 260, mats: 60, min: 30, cap: 12, room: 3, dec: 24, lv: 2 },
  long: { n: '長型缸', w: 4, d: 2, iw: 3.4, ih: 1.1, id: 1.4, base: .28, coins: 240, mats: 55, min: 30, cap: 16, room: 2, dec: 30, lv: 2 },
  column: { n: '圓柱缸', w: 2, d: 2, iw: 1.6, ih: 2.5, id: 1.6, base: .2, round: 1, coins: 320, mats: 70, min: 40, cap: 12, room: 2, dec: 16, lv: 3 },
  pano: { n: '全景大水槽', w: 6, d: 3, iw: 5.6, ih: 2.5, id: 2.5, base: .14, coins: 900, mats: 170, min: 75, cap: 34, room: 3, dec: 44, lv: 4 },
  tower: { n: '通天圓塔', w: 4, d: 4, iw: 3.5, ih: 5.4, id: 3.5, base: .16, round: 1, coins: 1400, mats: 240, min: 100, cap: 34, room: 3, dec: 36, lv: 5 },
  tunnel: { n: '海底隧道', w: 6, d: 4, iw: 5.8, ih: 2.9, id: 3.8, base: .05, coins: 1900, mats: 300, min: 120, cap: 38, room: 3, dec: 40, lv: 6 },
  giant: { n: '巨型大洋槽', w: 8, d: 5, iw: 7.6, ih: 3.7, id: 4.6, base: .06, coins: 2600, mats: 400, min: 150, cap: 56, room: 3, dec: 50, lv: 6 },
  mega: { n: '超巨型海洋槽', w: 14, d: 8, iw: 13.5, ih: 5.8, id: 7.5, base: .06, coins: 5000, mats: 700, min: 260, cap: 140, room: 3, dec: 90, lv: 8 },
  kuro: { n: '黑潮主水槽', w: 22, d: 15, iw: 21.4, ih: 8.4, id: 14.4, base: .06, coins: 7000, mats: 900, min: 360, cap: 280, room: 3, dec: 120, lv: 9 },
};
/** 造景最大能放大幾倍：越高的缸可以放越高大的造景 */
export const decMax = (k: TankKind) => Math.round(Math.max(1.8, TANKS[k].ih * .56) * 10) / 10;
export interface Decor { id: string; n: string; tags: Tag[]; w: Water | 'b'; z: ZoneId | 'any'; p: number; r: number; h: number; max?: number }
type D = [id: string, n: string, tags: string, w: Water | 'b', z: ZoneId | 'any', p: number, r: number, h: number];
const DD: D[] = [
  ['vallis', '水蘭', 'plant', 'f', 'fresh', 12, .1, .7], ['sword', '皇冠草', 'plant', 'f', 'fresh', 14, .16, .42], ['anubias', '小水榕', 'plant', 'f', 'fresh', 14, .13, .2], ['fern', '鐵皇冠', 'plant', 'f', 'fresh', 16, .16, .32], ['rotala', '紅蝴蝶草', 'plant', 'f', 'fresh', 16, .13, .5], ['mossball', '綠藻球', 'moss plant', 'f', 'fresh', 12, .08, .14], ['mosslog', '莫絲沉木', 'moss wood', 'f', 'fresh', 46, .3, .28], ['carpet', '迷你矮草坪', 'plant', 'f', 'fresh', 14, .2, .07],
  ['lily', '睡蓮', 'float plant jp', 'f', 'japan', 30, .2, .6], ['duckweed', '浮萍', 'float', 'f', 'fresh', 8, .18, .02], ['drift', '枝狀沉木', 'wood', 'f', 'fresh', 38, .34, .55], ['stump', '樹洞沉木', 'wood cave', 'f', 'fresh', 50, .26, .34], ['leaves', '落葉堆', 'leaf', 'f', 'fresh', 8, .2, .05], ['dragonstone', '青龍石', 'rock', 'b', 'any', 26, .2, .34], ['pebbles', '鵝卵石', 'rock', 'b', 'any', 8, .16, .08], ['stonearch', '石拱洞', 'rock cave', 'b', 'any', 46, .3, .38], ['potcave', '破陶罐', 'cave', 'b', 'any', 30, .17, .2], ['island', '曬背浮島', 'land wood', 'f', 'river', 50, .3, .2], ['mussel', '河蚌', 'shell rock', 'f', 'river', 16, .13, .08],
  ['lantern', '石燈籠', 'jp rock', 'f', 'japan', 46, .13, .46], ['bridge', '太鼓橋', 'jp cave', 'f', 'japan', 90, .34, .3], ['torii', '小鳥居', 'jp', 'f', 'japan', 78, .24, .5], ['watermill', '水車小屋', 'jp stream', 'f', 'japan', 112, .28, .48], ['cascade', '疊石流瀑', 'stream rock', 'f', 'river', 106, .34, .6], ['bamboo', '竹筒景', 'jp cave', 'f', 'japan', 34, .2, .34], ['momiji', '紅葉枝', 'jp leaf', 'f', 'japan', 30, .2, .42],
  ['staghorn', '軸孔珊瑚', 'coral', 's', 'reef', 34, .22, .36], ['tablecoral', '桌形珊瑚', 'coral cave', 's', 'reef', 46, .3, .26], ['brain', '腦紋珊瑚', 'coral rock', 's', 'reef', 30, .16, .2], ['softcoral', '軟珊瑚', 'coral', 's', 'reef', 34, .16, .34], ['mushroom', '香菇珊瑚', 'coral', 's', 'reef', 26, .15, .12], ['anemone', '大海葵', 'anemone', 's', 'reef', 50, .22, .22], ['gorgonian', '海扇', 'sponge coral', 's', 'reef', 38, .22, .46], ['tubesponge', '管狀海綿', 'sponge', 's', 'reef', 34, .16, .38], ['seagrass', '海草叢', 'grass plant', 's', 'reef', 14, .16, .42], ['kelp', '大海帶', 'grass plant', 's', 'ocean', 26, .14, 1.0], ['liverock', '礁岩拱門', 'rock cave', 's', 'reef', 78, .36, .5], ['conch', '大法螺', 'shell', 's', 'reef', 16, .1, .12], ['mudflat', '紅樹林泥灘', 'land plant', 's', 'reef', 78, .33, .16], ['shells', '貝殼堆', 'shell', 's', 'reef', 12, .14, .05], ['clam', '硨磲貝', 'shell coral', 's', 'reef', 42, .15, .14],
  ['iceberg', '小冰山', 'ice rock', 's', 'polar', 46, .24, .5], ['icearch', '冰拱洞', 'ice cave', 's', 'polar', 78, .34, .36], ['icefloe', '浮冰', 'ice land float', 's', 'polar', 50, .34, .08],
  ['glasssponge', '玻璃海綿', 'sponge', 's', 'deep', 42, .11, .4], ['vent', '海底熱泉', 'vent rock', 's', 'deep', 112, .24, .56], ['tubeworm', '管蟲叢', 'vent sponge', 's', 'deep', 42, .16, .36], ['whalebone', '鯨骨', 'ruin cave', 's', 'deep', 124, .5, .42], ['wreck', '沉船', 'ruin cave', 's', 'ocean', 168, .55, .5], ['anchor', '老船錨', 'ruin', 'b', 'ocean', 34, .17, .42], ['chest', '寶箱', 'ruin', 'b', 'any', 50, .14, .2], ['submarine', '探測潛艇', 'ruin', 's', 'ocean', 134, .28, .3], ['diver', '古董潛水頭盔', 'ruin cave', 'b', 'any', 84, .14, .24], ['castle', '小城堡', 'ruin cave', 'b', 'any', 112, .26, .5], ['duck', '黃色小鴨', 'float', 'b', 'any', 16, .09, .14], ['kittystatue', '海豚石像', 'rock', 'b', 'any', 84, .13, .28],
];
export const DECORS: Decor[] = DD.map(d => ({ id: d[0], n: d[1], tags: d[2].split(' ') as Tag[], w: d[3], z: d[4], p: d[5], r: d[6], h: d[7] }));
export const DECOR: Record<string, Decor> = Object.fromEntries(DECORS.map(d => [d.id, d]));
/** 島上的家具 */
export const PROPS: { id: string; n: string; p: number; w: number; d: number }[] = [
  { id: 'bench', n: '長椅', p: 50, w: 2, d: 1 }, { id: 'plantpot', n: '龜背芋', p: 30, w: 1, d: 1 }, { id: 'signboard', n: '解說立牌', p: 25, w: 1, d: 1 }, { id: 'floorlamp', n: '水母落地燈', p: 60, w: 1, d: 1 }, { id: 'beanbag', n: '懶骨頭', p: 40, w: 1, d: 1 }, { id: 'catbed', n: '貝殼坐墊', p: 45, w: 1, d: 1 }, { id: 'telescope', n: '投幣望遠鏡', p: 55, w: 1, d: 1 }, { id: 'plushies', n: '玩偶展示架', p: 75, w: 2, d: 1 },
];
export const PROP = Object.fromEntries(PROPS.map(p => [p.id, p]));
export const WALLS: Record<string, { n: string; a: string; b: string }> = { cream: { n: '奶油白', a: '#f6ecdf', b: '#e9d9c4' }, leaf: { n: '森林綠', a: '#d3e2c8', b: '#93b48e' }, shoji: { n: '障子窗', a: '#f7f0e2', b: '#9b7250' }, wave: { n: '青海波', a: '#c6e6ea', b: '#7fc0cf' }, tide: { n: '大洋藍', a: '#cfe3ee', b: '#5e98c0' }, night: { n: '深海夜色', a: '#4b639b', b: '#2f4374' }, sakura: { n: '櫻花粉', a: '#f9dfe2', b: '#eab4bd' }, aurora: { n: '極光夜', a: '#2f4a72', b: '#7fd8c4' }, brick: { n: '海港紅磚', a: '#cf9179', b: '#a9654f' }, bubble: { n: '泡泡糖', a: '#e4def5', b: '#bcb0e4' } };
export const FLOORS: Record<string, { n: string; a: string; b: string }> = { ice: { n: '冰面', a: '#e3f1f6', b: '#a9d0e0' }, wood: { n: '橡木地板', a: '#d9b48a', b: '#bf9468' }, tatami: { n: '榻榻米', a: '#d6cf9c', b: '#4d6a55' }, shell: { n: '貝殼磁磚', a: '#f3e8da', b: '#e6c9b4' }, star: { n: '星空地毯', a: '#3d4c80', b: '#f3d98a' }, check: { n: '棋盤磁磚', a: '#f4efe6', b: '#bcd5da' }, stone: { n: '石板', a: '#cfc8bd', b: '#aaa294' }, mint: { n: '薄荷磁磚', a: '#d8efe4', b: '#a9d8c6' } };
/** 島的主題：整片地面、樹、燈與岸邊的點綴一起換。g：0 草地、1 貼圖、2 沙地、3 雪地 */
export interface Theme { n: string; d: string; a: string; b: string; g: 0 | 1 | 2 | 3; sand?: [string, string] }
export const GROUNDS: Record<string, Theme> = {
  lawn: { n: '青草海岸', d: '四季花樹與草地', a: '#b3cf86', b: '#8fb36a', g: 0 }, beach: { n: '熱帶沙灘', d: '椰子樹、火把與陽傘', a: '#f3e4c4', b: '#7fb558', g: 2 }, stone: { n: '日式庭園', d: '石板、松樹與石燈籠', a: '#cfc8bd', b: '#aaa294', g: 1 },
  deck: { n: '木棧港灣', d: '木地板、木桶與船錨', a: '#c99f72', b: '#a87c52', g: 1 }, snow: { n: '冰雪國度', d: '終年白雪與冰晶', a: '#ffffff', b: '#a5d3ee', g: 3 }, coral: { n: '珊瑚樂園', d: '粉色貝殼沙與大珊瑚', a: '#f9ddd2', b: '#ee9f8f', g: 2, sand: ['#f8dfd2', '#d9a998'] },
};
/** 扭蛋與孵化機率：遊戲裡完整公開 */
export const GACHA = { cost: 50, rates: [.6, .28, .115, .005], /** 連續幾次內必得 */ pitySpecial: 10, pityRare: 30 };
/** 放回大自然時，大海回送的貝殼（依稀有度） */
export const FREE = [2, 4, 8, 20];
export const HATCH = { up: [.08, .08, .02], alt: .05, twin: .04, size: .06, pity: 10, min: [10, 20, 35, 50] };
export const GROW = [30, 90];
export const ACCS: Record<string, string> = { bow: '蝴蝶結', lamp: '小夜燈', panda: '熊貓耳朵', cap: '小遠足帽', scarf: '圍巾', leaf: '葉子傘', halo: '天使光環', crown: '王冠', beard: '紳士帽', flower: '扶桑花', dragon: '龍角', hachimaki: '必勝頭帶', helmet: '太空頭盔', strawhat: '草帽', glasses: '圓框眼鏡', onsen: '泡湯毛巾', goggle: '蛙鏡', nurse: '護士帽', sunglass: '太陽眼鏡', fan: '祭典面具', tie: '領結', champ: '冠軍腰帶', ribbon: '長彩帶', earmuff: '毛絨耳罩', bib: '寶寶圍兜' };
