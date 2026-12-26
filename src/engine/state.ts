// 存檔的樣子，以及從存檔算出來的事（舒適度、門、收入…），不會改動存檔
import type { WhaleLog } from '../data/whales';
import { DECOR, HOME, HallKind, PROP, Plot, TANKS, TankKind, ZONE, GROW, inPlot, plotOf } from '../data/world';
import { TAGS, RESCUE, SP, Species, Sub, Tag, ZoneId, SPECIES } from '../data/species';

export interface Look { skin: string; hair: string; hairColor: string; outfit: string; suit: number }
export interface Dec { k: number; id: string; x: number; y: number; z: number; r: number; s: number }
export interface Hall { k: number; kind: HallKind; /** 自訂大小的地：寬、深、圓形 */ w?: number; d?: number; o?: 1; x: number; z: number; r: 0 | 1; zone: ZoneId | null; wall: string; floor: string; need: number; got: number; /** 新價格以後蓋的 */ v?: 2; /** 特價時實際付的泡泡幣 */ pd?: number }
export interface Tank { k: number; kind: TankKind; x: number; z: number; r: 0 | 1 | 2 | 3; w: 'f' | 's'; T: number; sub: Sub; dim: boolean; name: string; sand: string; dec: Dec[]; need: number; got: number; /** 造景成熟的分鐘數 */ sc: number; feed: number; wipe: number; water: number; chest: number; /** 展區主題：光線與水色 */ zone?: ZoneId; /** 新價格以後蓋的 */ v?: 2; /** 特價時實際付的泡泡幣 */ pd?: number }
export interface Fish { k: number; sp: string; alt: 0 | 1; size: -1 | 0 | 1; tank: number | null; min: number; love: number; name: string; born: number; acc: 0 | 1; done: string[]; n: { pet: number; photo: number; feed: number; foc: number }; at: { pet: number; photo: number }; good: number; twin?: 1 }
export interface Egg { k: number; z: ZoneId; t: 0 | 1 | 2 | 3; sp: string; got: number; need: number }
export interface Goal { t: 'hall' | 'tank' | 'scape' | 'egg' | 'fish' | 'rescue' | 'free'; k: number }
export interface Report { min: number; coins: number; mats: number; exp: number; goal: Goal; done: boolean; lv: number; full: boolean; tix: number }
export interface Opt { tz: number; visit: boolean; season: 'month' | 'spring' | 'summer' | 'autumn' | 'winter'; theme: 'auto' | 'day' | 'night' }
export interface DayLog { d: number; feed: number; wipe: number; pet: number; photo: number; min: number; draw: number; decor: number; claimed: number[] }
export interface Template { n: string; kind: TankKind; w: 'f' | 's'; sub: Sub; sand: string; dec: Omit<Dec, 'k'>[] }
export interface Save { /** 搬過的設備在哪裡 */ fix?: Partial<Record<FixId, Spot>>; /** 已經整理過「溪流河川」分區 */ rv?: 1; /** 海之守護者的活動紀錄 */ wh?: WhaleLog; v: 1; seed: number; name: string; look: Look; intro: boolean; coins: number; mats: number; exp: number; tix: number; zones: ZoneId[]; tut: number; hints: string[]; k: number; halls: Hall[]; tanks: Tank[]; props: { k: number; id: string; x: number; z: number; r: number }[]; lobby: { wall: string; floor: string; /** 整座島的地面，沒有就是草地 */ g?: string }; bag: Record<string, number>; eggs: Egg[]; fish: Fish[]; dex: Record<string, { n: number; alt: 0 | 1; big: 0 | 1; mini: 0 | 1; t: number }>; pity: { s: number; r: number; h: number }; focus: { id: string; start: number; dur: number; /** 新手教學的 10 秒體驗，算 1 分鐘 */ try?: 1; goal: Goal; subject: string } | null; report: Report | null; stats: { min: number; sessions: number; draws: number; hatch: number; best: number; photo: number; clean: number; dive: number; decor: number; /** 放回大自然的生物 */ free?: number }; hist: Record<string, number>; streak: { d: number; n: number }; subjects: Record<string, number>; tpl: Template[]; jar: { at: number }; quest: number; day: DayLog; opt: Opt; recent: { a: string; r: any }[]; /** 正在照顧的救援動物；舊進度沒有這一項 */ res?: { k: number; sp: string; got: number; need: number } | null }

export const dayOf = (now: number, tz: number) => Math.floor((now + tz * 60000) / 86400000);
export const dayKey = (d: number) => new Date(d * 86400000).toISOString().slice(0, 10);
const newDay = (d: number): DayLog => ({ d, feed: 0, wipe: 0, pet: 0, photo: 0, min: 0, draw: 0, decor: 0, claimed: [] });
/** 今天的紀錄；換日就重新開始 */
export const today = (s: Save, now: number): DayLog => { const d = dayOf(now, s.opt.tz); return d > s.day.d ? newDay(d) : s.day; };
export const newTank = (k: number, kind: TankKind, x: number, z: number, r: 0 | 1 | 2 | 3, zone: ZoneId): Tank => ({ k, kind, x, z, r, w: ZONE[zone].w, T: ZONE[zone].temp, sub: ZONE[zone].sub, dim: zone === 'deep', name: '', sand: '', dec: [], need: TANKS[kind].min, got: 0, sc: 0, feed: 0, wipe: 0, water: 0, chest: 0 });
export const newSave = (now: number, seed: number, tz = 480): Save => ({ v: 1, rv: 1, seed, name: '', look: { skin: '#f8dcc4', hair: 'bob', hairColor: '#5a4038', outfit: 'samue', suit: 0 }, intro: false, coins: 0, mats: 0, exp: 0, tix: 0, zones: [], tut: 0, hints: [], k: 3, halls: [], tanks: [{ ...newTank(2, 'cube', 4, 9, 0, 'fresh'), need: 1 }], props: [], lobby: { wall: 'wave', floor: 'stone' }, bag: { sword: 2, vallis: 2, dragonstone: 1, pebbles: 1, drift: 1 }, eggs: [], fish: [], dex: {}, pity: { s: 0, r: 0, h: 0 }, focus: null, report: null, stats: { min: 0, sessions: 0, draws: 0, hatch: 0, best: 0, photo: 0, clean: 0, dive: 0, decor: 0 }, hist: {}, streak: { d: 0, n: 0 }, subjects: {}, tpl: [], jar: { at: now }, quest: 0, day: newDay(dayOf(now, tz)), opt: { tz, visit: true, season: 'month', theme: 'auto' }, recent: [] });

export const expFor = (l: number) => Math.round(15 * (l - 1) * l);
export function levelOf(exp: number) { let l = 1; while (expFor(l + 1) <= exp) l++; return l; }

// ── 位置 ──
export interface Rect { x: number; z: number; w: number; d: number }
export const hallRect = (h: Plot & { x: number; z: number; r: number }): Rect => { const a = plotOf(h); return h.r ? { x: h.x, z: h.z, w: a.d, d: a.w } : { x: h.x, z: h.z, w: a.w, d: a.d }; };
export const tankRect = (t: { kind: TankKind; x: number; z: number; r: number }): Rect => { const a = TANKS[t.kind]; return t.r % 2 ? { x: t.x, z: t.z, w: a.d, d: a.w } : { x: t.x, z: t.z, w: a.w, d: a.d }; };
export const propRect = (p: { id: string; x: number; z: number; r: number }): Rect => { const a = PROP[p.id]; return p.r % 2 ? { x: p.x, z: p.z, w: a.d, d: a.w } : { x: p.x, z: p.z, w: a.w, d: a.d }; };
export const hit = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.z < b.z + b.d && b.z < a.z + a.d;
export const inside = (a: Rect, b: Rect) => a.x >= b.x && a.z >= b.z && a.x + a.w <= b.x + b.w && a.z + a.d <= b.z + b.d;
/** 島上的設備：不能拆，但可以搬到任何地方。每一座都是 2×1，位置沒有存就在原本的地方 */
export type FixId = 'gacha' | 'incubator' | 'booth' | 'desk'; export interface Spot { x: number; z: number; r: 0 | 1 | 2 | 3 }
export const FIXES: { id: FixId; n: string; at: Spot }[] = [{ id: 'gacha', n: '扭蛋機', at: { x: 1, z: 1, r: 0 } }, { id: 'incubator', n: '孵化台', at: { x: 4, z: 1, r: 0 } }, { id: 'booth', n: '更衣間', at: { x: 7, z: 1, r: 0 } }, { id: 'desk', n: '售票亭', at: { x: 1, z: 4, r: 0 } }];
export const FIX = Object.fromEntries(FIXES.map(f => [f.id, f])) as Record<FixId, typeof FIXES[0]>;
type Fixed = Pick<Save, 'fix'>;
export const fixAt = (s: Fixed, id: FixId): Spot => s.fix?.[id] ?? FIX[id].at;
export const fixRect = (p: Spot): Rect => p.r % 2 ? { x: p.x, z: p.z, w: 1, d: 2 } : { x: p.x, z: p.z, w: 2, d: 1 };
/** 連同要留給人站的走道：正面一格 */
export const fixZone = (id: FixId, p: Spot): Rect => { void id; const q = fixRect(p), f = p.r < 2, k = p.r > 1; return p.r % 2 ? { ...q, x: q.x - +k, w: q.w + +f + +k } : { ...q, z: q.z - +k, d: q.d + +f + +k }; };
const fixZones = (s: Fixed, but = '') => FIXES.filter(f => f.id !== but).map(f => fixZone(f.id, fixAt(s, f.id)));
export interface Room extends Rect { k: number; zone: ZoneId | null; ready: boolean; o?: 1 }
type Isle = Pick<Save, 'halls'>;
/** 整塊都在主島裡的舊展廳：主島變大之後就只是主島的一部分 */
export const inHome = (h: Plot & { x: number; z: number; r: number }) => inside(hallRect(h), HOME);
/** 組成島的每一塊地：主島在最前面，後來蓋的疊在上面 */
export const rooms = (s: Isle): Room[] => [{ ...HOME, k: 0, zone: null, ready: true }, ...s.halls.filter(h => !inHome(h)).map(h => ({ ...hallRect(h), k: h.k, zone: h.zone, ready: h.got >= h.need, ...(h.o ? { o: 1 as const } : {}) }))];
export const inRoom = (r: Room, x: number, z: number) => inPlot(r.w, r.d, r.o, Math.floor(x) - r.x, Math.floor(z) - r.z);
// ── 島的格子：0 是海，1 是還在蓋的地，2 是可以用的地 ──
const EDGE = 70, LN = 220, LO = 110;
export class Land { g = new Uint8Array(LN * LN); at(x: number, z: number) { return x < -LO || z < -LO || x >= LO || z >= LO ? 0 : this.g[(z + LO) * LN + x + LO]; }
  constructor(rs: Room[]) { for (const r of rs) for (let j = 0; j < r.d; j++) for (let i = 0; i < r.w; i++) if (inPlot(r.w, r.d, r.o, i, j)) { const x = r.x + i + LO, z = r.z + j + LO; if (x >= 0 && z >= 0 && x < LN && z < LN) { const q = z * LN + x; this.g[q] = Math.max(this.g[q], r.ready ? 2 : 1); } } }
  /** 整塊島是不是連在一起 */
  whole() { const g = this.g, seen = new Uint8Array(g.length), at0 = (HOME.z + LO) * LN + HOME.x + LO, st = [at0]; seen[at0] = 1; while (st.length) { const q = st.pop()!; for (const n of [q - 1, q + 1, q - LN, q + LN]) if (g[n] && !seen[n]) { seen[n] = 1; st.push(n); } } for (let i = 0; i < g.length; i++) if (g[i] && !seen[i]) return false; return true; } }
const lands = new Map<string, Land>();
export function landOf(s: Isle, but = -1): Land { const rs = rooms(s).filter(r => r.k !== but), k = rs.map(r => [r.x, r.z, r.w, r.d, +r.ready, r.o ?? 0].join()).join(';'); let l = lands.get(k); if (!l) { if (lands.size > 6) lands.clear(); lands.set(k, l = new Land(rs)); } return l; }
type Put = Plot & { x: number; z: number; r: number };
const cellsOf = (r: Rect, o?: 1) => { const c: [number, number][] = []; for (let j = 0; j < r.d; j++) for (let i = 0; i < r.w; i++) if (inPlot(r.w, r.d, o, i, j)) c.push([r.x + i, r.z + j]); return c; };
/** 設備能不能放在這裡 */
export function fixFit(s: Save, id: FixId, p: Spot): string { const r = fixRect(p), z = fixZone(id, p), L = landOf(s), T = things(s, -1), bad = (q: Rect) => cellsOf(q).some(([x, y]) => L.at(x, y) < 2); if (bad(r)) return '要整個放在島上'; if (bad(z)) return '前面要留一格走道'; if (T.some(t => hit(t, r)) || FIXES.some(f => f.id !== id && hit(fixRect(fixAt(s, f.id)), r))) return '和其他東西重疊了'; return T.some(t => hit(t, z)) || FIXES.some(f => f.id !== id && (hit(fixRect(fixAt(s, f.id)), z) || hit(fixZone(f.id, fixAt(s, f.id)), r))) ? '前面要留一格走道' : ''; }
const things = (s: Save, but: number) => [...s.tanks.filter(t => t.k !== but).map(tankRect), ...s.props.filter(p => p.k !== but).map(propRect)];
/** 這塊地能不能接在這裡；可以就回傳空字串 */
export function hallFit(s: Isle, h: Put, but = -1, L = landOf(s, but)): string {
  const r = hallRect(h); if (r.x < -EDGE || r.z < -EDGE || r.x + r.w > EDGE || r.z + r.d > EDGE) return '離主島太遠了'; let n = 0; const c = cellsOf(r, h.o); for (const [x, z] of c) if (L.at(x, z)) return '和島重疊了，往海的方向拉'; for (const [x, z] of c) { if (L.at(x - 1, z)) n++; if (L.at(x + 1, z)) n++; if (L.at(x, z - 1)) n++; if (L.at(x, z + 1)) n++; } return n >= 2 ? '' : '要接在島的邊上';
}
/** 這塊地上、而且不在別塊地上的東西；except 為 true 時回傳跨在邊界上的數量 */
export function onPlot(s: Save, k: number) { const r = rooms(s).find(q => q.k === k)!, L = landOf(s, k), own = (x: number, z: number) => inRoom(r, x + .5, z + .5) && !L.at(x, z); const test = (q: Rect) => { let a = 0; for (const [x, z] of cellsOf(q)) a += +own(x, z); return a ? a === q.w * q.d ? 2 : 1 : 0; }; const tanks = s.tanks.map(t => [t, test(tankRect(t))] as const).filter(x => x[1]), props = s.props.map(p => [p, test(propRect(p))] as const).filter(x => x[1]), fix = FIXES.map(f => [f.id, test(fixZone(f.id, fixAt(s, f.id)))] as const).filter(x => x[1]); return { tanks: tanks.map(x => x[0]), props: props.map(x => x[0]), fix: fix.map(x => x[0]), cross: [...tanks, ...props, ...fix].some(x => x[1] === 1) }; }
export function hallGone(s: Save, k: number): string { const o = onPlot(s, k); if (o.tanks.length || o.props.length || o.fix.length) return '請先把上面的東西搬走'; return landOf(s, k).whole() ? '' : '拆掉的話，島會斷成兩半'; }
export function spotFit(s: Save, r: Rect, but = -1, L = landOf(s), T = things(s, but), Z = fixZones(s)): string { let wip = false; for (let z = r.z; z < r.z + r.d; z++) for (let x = r.x; x < r.x + r.w; x++) { const v = L.at(x, z); if (!v) return '要整個放在島上'; if (v < 2) wip = true; } if (wip) return '這塊地還沒完工'; if (Z.some(f => hit(f, r))) return '要留走道給旁邊的設備'; return T.some(t => hit(t, r)) ? '和其他東西重疊了' : ''; }
/** 最上面的那一塊地 */
export const roomAt = (s: Isle, x: number, z: number) => rooms(s).filter(r => inRoom(r, x, z)).pop();
export const zoneOfTank = (s: Isle, t: Tank): ZoneId => { if (t.zone) return t.zone; const r = tankRect(t); return roomAt(s, r.x + r.w / 2, r.z + r.d / 2)?.zone ?? (t.w === 'f' ? 'fresh' : 'reef'); };
/** 幫忙找一個放得下的位置：離想要的地方最近，沒有指定就從廣場前面開始 */
export function autoSpot(s: Save, w: number, d: number, want?: { x: number; z: number }): { x: number; z: number; r: 0 | 1 } | null { const L = landOf(s), T = things(s, -1), Z = fixZones(s), at = want ?? { x: 5, z: 9 }; let best: { x: number; z: number; r: 0 | 1 } | null = null, bd = 1e9; for (const r of [0, 1] as const) { if (r && w === d) continue; const [a, b] = r ? [d, w] : [w, d]; for (let z = -EDGE; z < EDGE; z++) for (let x = -EDGE; x < EDGE; x++) { if (L.at(x, z) < 2) continue; const dd = Math.hypot(x + a / 2 - at.x, z + b / 2 - at.z) + r * .5; if (dd < bd && !spotFit(s, { x, z, w: a, d: b }, -1, L, T, Z)) { bd = dd; best = { x, z, r }; } } } return best; }
/** 幫忙找一個接得上島的位置 */
export function autoLand(s: Isle, p: Plot, want: { x: number; z: number }): { x: number; z: number; r: 0 | 1 } | null { const L = landOf(s), a = plotOf(p); let best: { x: number; z: number; r: 0 | 1 } | null = null, bd = 1e9; for (const r of [0, 1] as const) { if (r && a.w === a.d) continue; const [w, d] = r ? [a.d, a.w] : [a.w, a.d]; for (let z = -EDGE; z + d <= EDGE; z++) for (let x = -EDGE; x + w <= EDGE; x++) { const dd = Math.hypot(x + w / 2 - want.x, z + d / 2 - want.z) + r * .5; if (dd < bd && !hallFit(s, { ...p, x, z, r }, -1, L)) { bd = dd; best = { x, z, r }; } } } return best; }

// ── 沙：17×9 格高度，一格一個字 ──
export const SX = 17, SZ = 9; const CH = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const sandOk = (t: unknown): t is string => typeof t === 'string' && (t === '' || t.length === SX * SZ && /^[0-9A-Z]+$/.test(t));
export const unsand = (t: string): Float32Array => { const o = new Float32Array(SX * SZ); if (!t) { for (let j = 0; j < SZ; j++) for (let i = 0; i < SX; i++) o[j * SX + i] = .16 + .16 * (1 - j / (SZ - 1)) + .03 * Math.sin(i * .9 + j * .5); return o; } for (let i = 0; i < o.length; i++) o[i] = CH.indexOf(t[i]) / 35; return o; };
export const packSand = (a: ArrayLike<number>): string => { let o = ''; for (let i = 0; i < SX * SZ; i++) o += CH[Math.max(0, Math.min(35, Math.round(a[i] * 35)))]; return o; };

// ── 魚 ──
export const fishScale = (f: Pick<Fish, 'min' | 'size'>) => (f.min >= GROW[1] ? 1 : f.min >= GROW[0] ? .78 + .22 * (f.min - GROW[0]) / (GROW[1] - GROW[0]) : .52 + .26 * f.min / GROW[0]) * (f.size > 0 ? 1.4 : f.size < 0 ? .62 : 1);
export const stageOf = (min: number) => min >= GROW[1] ? 2 : min >= GROW[0] ? 1 : 0;
export const STAGE = ['魚寶寶', '少年', '大人'];
export const HEARTS = [0, 4, 10, 20, 35, 55];
export const heartOf = (love: number) => { let h = 0; while (h < 5 && love >= HEARTS[h + 1]) h++; return h; };
export const weight = (sp: Species) => Math.max(1, Math.round(sp.len * 5));
export const fishIn = (s: Pick<Save, 'fish'>, k: number) => s.fish.filter(f => f.tank === k);
export const loadOf = (s: Pick<Save, 'fish'>, k: number) => fishIn(s, k).reduce((n, f) => n + weight(SP[f.sp]), 0);
/** 大洋裡一直游、需要特別多空間的生物；數字是空間的倍數 */
const ROAM: Record<string, number> = { whaleshark: 1.1, manta: 1.2, hammerhead: 1.5, tuna: 1.5, mahi: 1.5, trevally: 1.5, eagleray: 1.5, mola: 1.5, mackerel: 1.5, sardine: 1.5, yellowtail: 1.5, barracuda: 1.3 };
/** 身體比較高、或直立著游的生物：身高是身長的幾倍 */
const TALL: Record<string, number> = { angel: 2, discus: 1.27, moorish: 1.67, mola: 1.85, seahorse: 1.38, oarfish: 1.4, combjelly: 1.24, moonjelly: 1, seanettle: 1.5, comet: 1.12, emperorangel: 1.03, pearlscale: 1.16, tosakin: 1.03, edonishiki: .93, pearlgourami: .93, jikin: .9, celestial: .88, bubbleeye: .88, leafyseadragon: .92, firespirit: .96, flameangel: .83, chromis: .8, anthias: .86 };
/** 這種生物要能自由游動，水至少要多寬、多深（前後）、多高 */
export const swimRoom = (p: Species): { w: number; d: number; h: number } => { const L = p.len, k = ROAM[p.id] ?? 1, [w, d] = p.way === 'cruise' || p.way === 'school' ? [5.5, 2.8] : p.way === 'swim' ? [4.2, 2] : p.way === 'drift' ? [3, 2] : p.way === 'root' ? [2.5, 1.6] : L >= .7 ? [4.8, 2.4] : [3.2, 1.8]; return { w: L * w * k, d: L * d * k, h: L * (TALL[p.id] ?? .5) * 1.4 }; };
/** 缸的大小配不配得上牠的體型 */
export const roomy = (p: Species, k: TankKind) => { const t = TANKS[k], n = swimRoom(p); /* 玻璃罐只給小蝦、小蟹和小螺 */ if (k === 'nano' && !['crawl', 'slow', 'paddle'].includes(p.mode)) return false; /* 淺水池：海水的只適合貼著底的生物，和能摸摸的牛鼻魟 */ if (k === 'pond' && p.w === 's' && p.way !== 'bottom' && p.way !== 'climb' && p.id !== 'cownose') return false;
  return t.room >= p.room && t.iw >= n.w - 1e-6 && t.id * (k === 'tunnel' ? .72 : 1) >= n.d - 1e-6 && t.ih >= n.h - 1e-6; };
/** 住得下的缸，由小到大 */
export const homesOf = (p: Species): TankKind[] => (Object.keys(TANKS) as TankKind[]).filter(k => roomy(p, k)).sort((a, b) => TANKS[a].iw * TANKS[a].id * TANKS[a].ih - TANKS[b].iw * TANKS[b].id * TANKS[b].ih);
/** 整理舊進度：缸不見了，或體型配不上這個缸的生物，先回保育區等合適的家 */
export const tidy = (s: Save): Save => { for (const f of s.fish) if (f.tank !== null) { const t = s.tanks.find(t => t.k === f.tank); if (!t || !SP[f.sp] || !roomy(SP[f.sp], t.kind)) f.tank = null; } return s; };
/** 能不能住進這個缸：淡水鹹水與缸的大小是必要條件 */
export function homeFit(s: Save, sp: Species, t: Tank, but = -1): string { if (t.got < t.need) return '這個缸還沒完工'; if (sp.w !== t.w) return sp.w === 'f' ? '牠是淡水生物' : '牠是海水生物'; if (!roomy(sp, t.kind)) return `太小了，游不開。牠至少要住「${TANKS[homesOf(sp)[0]].n}」`; const n = fishIn(s, t.k).filter(f => f.k !== but).reduce((a, f) => a + weight(SP[f.sp]), 0); return n + weight(sp) > TANKS[t.kind].cap ? '這個缸住滿了' : ''; }
export const tagsOf = (t: Tank): Set<Tag> => { const o = new Set<Tag>(); for (const d of t.dec) for (const g of DECOR[d.id]?.tags ?? []) o.add(g); if (t.dec.length <= TANKS[t.kind].dec * .45) o.add('open'); if (t.dim) o.add('dark'); return o; };
export interface Comfort { temp: boolean; sub: boolean; like: Tag[]; miss: Tag[]; pal: boolean; mature: boolean; n: number }
/** 舒適度：五顆星。只會帶來好處，沒有滿也不會生病 */
export function comfort(s: Pick<Save, 'fish'>, f: { sp: string; k?: number }, t: Tank | undefined): Comfort { const p = SP[f.sp]; if (!t) return { temp: false, sub: false, like: [], miss: p.like, pal: false, mature: false, n: 0 }; const g = tagsOf(t), like = p.like.filter(x => g.has(x)), miss = p.like.filter(x => !g.has(x)); const same = fishIn(s, t.k).filter(x => x.sp === f.sp && x.k !== f.k).length + 1; const c = { temp: t.T >= p.T[0] && t.T <= p.T[1], sub: p.sub.includes(t.sub), like, miss, pal: same >= p.pal, mature: t.sc >= 20, n: 0 }; c.n = +c.temp + +c.sub + +(miss.length === 0) + +c.pal + +(c.mature && like.length > 0); return c; }
/** 每種魚自己的小任務：住得舒服、長大、還有一件牠特別想和你做的事 */
export interface Wish { id: 'home' | 'grow' | 'bond'; n: string; now: number; goal: number; coins: number; get: string }
const BOND = [['pet', 3, '潛水去摸摸牠 3 次'], ['photo', 2, '幫牠拍 2 張照片'], ['feed', 5, '餵牠吃 5 次飯'], ['foc', 50, '陪牠一起專注 50 分鐘']] as const;
export const bondOf = (sp: string) => BOND[SPECIES.findIndex(x => x.id === sp) % BOND.length];
export function wishes(s: Pick<Save, 'fish' | 'tanks'>, f: Fish): Wish[] { const p = SP[f.sp], c = comfort(s, f, s.tanks.find(t => t.k === f.tank)), b = bondOf(f.sp); return [{ id: 'home', n: '住在四顆星以上的家', now: Math.min(4, c.n), goal: 4, coins: 30, get: `學會「${p.actn}」` }, { id: 'grow', n: '長成大人', now: Math.min(GROW[1], Math.floor(f.min)), goal: GROW[1], coins: 40, get: '圖鑑完整解說' }, { id: 'bond', n: b[2], now: Math.min(b[1], Math.floor(f.n[b[0]])), goal: b[1], coins: 50, get: '專屬小配件' }]; }

// ── 收入 ──
export const charmOf = (s: Pick<Save, 'fish' | 'tanks'>, t: Tank) => t.got < t.need ? 0 : fishIn(s, t.k).reduce((n, f) => n + (1 + SP[f.sp].t * 1.5 + f.alt + Math.abs(f.size)) * (1 + comfort(s, f, t).n * .15) * (.6 + .2 * stageOf(f.min)), 0) + Math.min(6, t.dec.length * .25);
/** 訪客投幣每小時的上限：是額外的小收入，主要還是靠專注 */
export const JAR_MAX = 20;
export const perHour = (s: Pick<Save, 'fish' | 'tanks'>) => Math.round(Math.min(JAR_MAX, s.tanks.reduce((n, t) => n + charmOf(s, t), 0) * .28));
export const jarOf = (s: Save, now: number) => Math.floor(perHour(s) * Math.min(8, Math.max(0, now - s.jar.at) / 3600000));
/** 訪客最喜歡哪一缸，以及哪裡再用點心會更受歡迎（依效果大小排序） */
export interface Tip { k: number; why: string; up: number }
export function tipsOf(s: Pick<Save, 'fish' | 'tanks'>): { best: number | null; tips: Tip[] } {
  let best: number | null = null, top = 0; const tips: Tip[] = []; for (const t of s.tanks) {
    if (t.got < t.need) continue; const c = charmOf(s, t), l = fishIn(s, t.k); if (l.length && c > top) { top = c; best = t.k; } if (!l.length) { tips.push({ k: t.k, why: '還沒有住戶，訪客想看看有誰住在裡面', up: 3 }); continue; }
    /* 同一缸裡，同樣的原因合在一起算 */ const by = new Map<string, number>(), add = (w: string, n: number) => by.set(w, (by.get(w) ?? 0) + n); for (const f of l) { const v = (1 + SP[f.sp].t * 1.5 + f.alt + Math.abs(f.size)) * (.6 + .2 * stageOf(f.min)) * .15, q = comfort(s, f, t), n = f.name || SP[f.sp].n; if (!q.temp) add(`水溫不太適合${n}`, v); if (!q.sub) add(`${n}喜歡別種底砂`, v); if (q.miss.length) add(`${n}想要${TAGS[q.miss[0]]}`, v); if (!q.pal) add(`${n}想要同伴`, v); }
    const room = 24 - t.dec.length; if (room > 6 && t.dec.length < TANKS[t.kind].dec) add('多放一些造景會更好看', Math.min(room, TANKS[t.kind].dec - t.dec.length, 8) * .25 * .6); const m = [...by].sort((a, b) => b[1] - a[1])[0]; if (m) tips.push({ k: t.k, why: m[0], up: m[1] });
  } tips.sort((a, b) => b.up - a.up); return { best, tips: tips.slice(0, 3) };
}
export const goalNeed = (s: Save, g: Goal): { got: number; need: number; n: string } | null => { if (g.t === 'hall') { const h = s.halls.find(x => x.k === g.k); return h ? { got: h.got, need: h.need, n: `擴建${plotOf(h).n}` } : null; } if (g.t === 'tank' || g.t === 'scape') { const t = s.tanks.find(x => x.k === g.k); return !t ? null : g.t === 'tank' ? { got: t.got, need: t.need, n: `建造${TANKS[t.kind].n}` } : { got: t.sc, need: 20, n: `讓${tankName(t)}的造景長好` }; } if (g.t === 'egg') { const e = s.eggs.find(x => x.k === g.k); return e ? { got: e.got, need: e.need, n: `孵化${ZONE[e.z].n.replace('展區', '')}的蛋` } : null; } if (g.t === 'fish') { const f = s.fish.find(x => x.k === g.k); return f ? { got: f.min, need: GROW[1], n: `陪${f.name || SP[f.sp].n}長大` } : null; } if (g.t === 'rescue') { const r = s.res; return r && r.k === g.k ? { got: r.got, need: r.need, n: `照顧${SP[r.sp].n}` } : null; } return { got: 0, need: 0, n: '自由專注' }; };
/** 哺乳動物最多照顧兩隻同種的 */
export const RESCUE_MAX = 2;
/** 現在能不能接這個救援任務；空字串表示可以 */
export function rescueWhy(s: Save, id: string): string { const r = RESCUE[id]; if (!r) return '沒有這個救援任務'; const p = SP[id]; if (s.res) return '正在照顧另一位夥伴'; if (!s.zones.includes(p.z)) return `開放${ZONE[p.z].n}之後就能接`; if (levelOf(s.exp) < r.lv) return `館長等級 ${r.lv} 就能接`; if (s.fish.filter(f => f.sp === id).length >= RESCUE_MAX) return '館裡已經照顧兩隻了'; return ''; }
export const tankName = (t: Pick<Tank, 'name' | 'kind'>) => t.name || TANKS[t.kind].n;
export function goals(s: Save): Goal[] { return [...s.tanks.filter(t => t.got < t.need).map(t => ({ t: 'tank' as const, k: t.k })), ...s.halls.filter(h => h.got < h.need).map(h => ({ t: 'hall' as const, k: h.k })), ...s.eggs.filter(e => e.got < e.need).map(e => ({ t: 'egg' as const, k: e.k })), ...(s.res && s.res.got < s.res.need ? [{ t: 'rescue' as const, k: s.res.k }] : []), ...s.tanks.filter(t => t.got >= t.need && t.dec.length > 2 && t.sc < 20).map(t => ({ t: 'scape' as const, k: t.k })), ...s.fish.filter(f => f.min < GROW[1]).map(f => ({ t: 'fish' as const, k: f.k })), { t: 'free' as const, k: 0 }]; }
export function seasonOf(s: Pick<Save, 'opt'>, now: number): 'spring' | 'summer' | 'autumn' | 'winter' { const o = s.opt.season; if (o !== 'month') return o; const m = new Date(now + s.opt.tz * 60000).getUTCMonth(); return m >= 2 && m <= 4 ? 'spring' : m >= 5 && m <= 7 ? 'summer' : m >= 8 && m <= 10 ? 'autumn' : 'winter'; }
