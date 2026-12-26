// Made by Claude — 海之守護者：超大型的鯨魚定期上來換氣，這段時間有折扣與活動（網頁與後端共用同一份）
import { DECOR, HALLS, HallKind, PROP, TANKS, TankKind } from './world';
import type { Tag } from './species';
export type WhaleId = 'blue' | 'hump' | 'sperm';
export interface WhaleDef { id: WhaleId; n: string; t: string; show: 'bigblue' | 'bighump' | 'bigsperm'; len: string; tint: string; /** 半價的造景標籤 */ hot: Tag[]; hotName: string; gift: [string, number]; hello: string; say: string; fact: string; play: { n: string; d: string; b: string; ok: string }; song: string }
export const WHALES: WhaleDef[] = [
  { id: 'blue', n: '藍鯨', t: '蒼海', show: 'bigblue', len: '最長約 30 公尺', tint: '#8fb9cf', hot: [], hotName: '魚缸與展廳', gift: ['kelp', 3], hello: '海面突然安靜下來。蒼海浮上來，噴出一道好高好高的水霧。', say: '傳說牠每次換氣，海就會重新呼吸一次。', fact: '地球上最大的動物，主要吃小小的磷蝦。噴出的水霧可以高達約 9 公尺。', play: { n: '送上磷蝦雲', d: '蒼海游了好遠的路，肚子餓了。把磷蝦雲送到牠身邊吧。', b: '開始送', ok: '蒼海一口氣全部吃掉了！' }, song: '蒼海的大換氣' },
  { id: 'hump', n: '座頭鯨', t: '月歌', show: 'bighump', len: '最長約 18 公尺', tint: '#c3b8e0', hot: ['plant', 'moss', 'coral', 'grass', 'anemone'], hotName: '水草與珊瑚', gift: ['softcoral', 2], hello: '遠遠傳來一段旋律。月歌浮上來了，正在找一起唱歌的人。', say: '傳說聽過月歌唱歌的珊瑚，會長得特別漂亮。', fact: '雄鯨會唱複雜的歌，一首可以長達 20 分鐘。喜歡把整個身體躍出海面。', play: { n: '和月歌合唱', d: '仔細聽，再照著順序把旋律唱回去。唱錯可以再聽一次。', b: '開始唱', ok: '唱得真好，月歌開心得翻了個身！' }, song: '月歌的海上演唱會' },
  { id: 'sperm', n: '抹香鯨', t: '深淵', show: 'bigsperm', len: '雄性最長約 18 公尺', tint: '#9aa3b5', hot: ['rock', 'cave', 'wood', 'vent', 'sponge', 'ruin', 'ice'], hotName: '岩石、沉木與深海造景', gift: ['whalebone', 1], hello: '深淵從很深很深的地方回來，慢慢吐出一口氣。', say: '傳說牠記得每一艘沉船、每一塊石頭的位置。', fact: '最大的齒鯨，靠喀喀聲的回音認路和找食物。噴氣孔偏在頭的左前方，所以水霧會斜斜地噴。', play: { n: '用回聲找寶物', d: '深淵在海底掉了三顆珍珠。點一下發出聲音，回聲越強就越近。', b: '開始找', ok: '三顆都找到了！深淵輕輕點了點頭。' }, song: '深淵的祝福' },
];
export const WHALE = Object.fromEntries(WHALES.map(w => [w.id, w])) as Record<WhaleId, WhaleDef>;
/** 每週兩次（當地時間）：週二晚上 8 點、週日下午 3 點，各停留 2 小時；和貓咪小鎮的列車錯開。[從週一算起第幾天, 幾點] */
const RUNS = [[1, 20], [6, 15]] as const, DAY = 86400000, MON = 4;
export const STAY = 2 * 3600000, /** 專注結束後多等這麼久 */ WAIT = 15 * 60000;
export interface Visit { /** 第幾次來訪 */ n: number; id: WhaleId; at: number; end: number }
export interface WhaleLog { /** 正在參加的來訪與做完的活動 */ n: number; ev: string[]; /** 收到每位守護者幾次祝福 */ got: Partial<Record<WhaleId, number>>; /** 為了等你專心而延後離開 */ hold?: { n: number; end: number } }
type S = { opt: { tz: number }; tut: number; wh?: WhaleLog };
const visit = (n: number, tz: number): Visit => { const w = Math.floor(n / 2), [d, h] = RUNS[n - w * 2], at = (MON + w * 7 + d) * DAY + h * 3600000 - tz * 60000; return { n, id: WHALES[n % 3].id, at, end: at + STAY }; };
/** 從這個時間點往後的 k 次來訪（含正在的） */
export function calendar(now: number, tz: number, k = 4): Visit[] { const o: Visit[] = []; for (let n = Math.floor(((now + tz * 60000) / DAY - MON) / 7) * 2 - 1; o.length < k; n++) { const v = visit(n, tz); if (v.end > now) o.push(v); } return o; }
export function whaleNow(s: S, now: number): Visit | null { if (s.tut < 99) return null; const v = calendar(now, s.opt.tz, 1)[0]; if (v.at <= now) return v; const h = s.wh?.hold; return h && h.end > now ? { ...visit(h.n, s.opt.tz), end: h.end } : null; }
/** 專注到一半守護者來過又走了，結束後會再等一下 */
export function holdFor(from: number, now: number, tz: number): WhaleLog['hold'] { const v = calendar(from, tz, 1)[0]; return v.at < now && v.end < now + WAIT ? { n: v.n, end: now + WAIT } : undefined; }
/** 折扣：主打半價、其餘八折；魚缸與展廳九折，蒼海來的時候七五折 */
export function saleOf(v: Visit | null, kind: 'dec' | 'big' | 'egg', id = ''): number { if (!v) return 1; const w = WHALE[v.id]; if (kind === 'big') return w.id === 'blue' ? .75 : .9; if (kind === 'egg') return .8; return DECOR[id]?.tags.some(t => w.hot.includes(t)) ? .5 : .8; }
const cut = (p: number, k: number) => k === 1 ? p : Math.max(1, Math.round(p * k));
export const decCost = (s: S, id: string, now: number) => cut((DECOR[id] ?? PROP[id]).p, saleOf(whaleNow(s, now), 'dec', id));
export const bigCost = (s: S, k: TankKind | HallKind, now: number) => cut((TANKS[k as TankKind] ?? HALLS[k as HallKind]).coins, saleOf(whaleNow(s, now), 'big'));
export const eggCost = (s: S, base: number, now: number) => cut(base, saleOf(whaleNow(s, now), 'egg'));
export const EVENTS = ['hello', 'play', 'song'] as const;
