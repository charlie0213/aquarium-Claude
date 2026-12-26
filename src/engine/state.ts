// Made by Claude — 存檔的樣子，以及從存檔算出來的事（舒適度、門、收入…），不會改動存檔
import type { WhaleLog } from '../data/whales';
import { DECOR, HALLS, HallKind, LOBBY, PROP, TANKS, TankKind, ZONE, GROW } from '../data/world';
import { RESCUE, SP, Species, Sub, Tag, ZoneId, SPECIES } from '../data/species';

export interface Look { skin: string; hair: string; hairColor: string; outfit: string; suit: number }
export interface Dec { k: number; id: string; x: number; y: number; z: number; r: number; s: number }
export interface Hall { k: number; kind: HallKind; x: number; z: number; r: 0 | 1; zone: ZoneId | null; wall: string; floor: string; need: number; got: number; /** 新價格以後蓋的 */ v?: 2; /** 特價時實際付的泡泡幣 */ pd?: number }
export interface Tank { k: number; kind: TankKind; x: number; z: number; r: 0 | 1 | 2 | 3; w: 'f' | 's'; T: number; sub: Sub; dim: boolean; name: string; sand: string; dec: Dec[]; need: number; got: number; /** 造景成熟的分鐘數 */ sc: number; feed: number; wipe: number; water: number; chest: number; /** 新價格以後蓋的 */ v?: 2; /** 特價時實際付的泡泡幣 */ pd?: number }
export interface Fish { k: number; sp: string; alt: 0 | 1; size: -1 | 0 | 1; tank: number | null; min: number; love: number; name: string; born: number; acc: 0 | 1; done: string[]; n: { pet: number; photo: number; feed: number; foc: number }; at: { pet: number; photo: number }; good: number; twin?: 1 }
export interface Egg { k: number; z: ZoneId; t: 0 | 1 | 2 | 3; sp: string; got: number; need: number }
export interface Goal { t: 'hall' | 'tank' | 'scape' | 'egg' | 'fish' | 'rescue' | 'free'; k: number }
export interface Report { min: number; coins: number; mats: number; exp: number; goal: Goal; done: boolean; lv: number; full: boolean; tix: number }
export interface Opt { tz: number; visit: boolean; season: 'month' | 'spring' | 'summer' | 'autumn' | 'winter'; theme: 'auto' | 'day' | 'night' }
export interface DayLog { d: number; feed: number; wipe: number; pet: number; photo: number; min: number; draw: number; decor: number; claimed: number[] }
export interface Template { n: string; kind: TankKind; w: 'f' | 's'; sub: Sub; sand: string; dec: Omit<Dec, 'k'>[] }
export interface Save { /** 海之守護者的活動紀錄 */ wh?: WhaleLog; v: 1; seed: number; name: string; look: Look; intro: boolean; coins: number; mats: number; exp: number; tix: number; zones: ZoneId[]; tut: number; hints: string[]; k: number; halls: Hall[]; tanks: Tank[]; props: { k: number; id: string; x: number; z: number; r: number }[]; lobby: { wall: string; floor: string }; bag: Record<string, number>; eggs: Egg[]; fish: Fish[]; dex: Record<string, { n: number; alt: 0 | 1; big: 0 | 1; mini: 0 | 1; t: number }>; pity: { s: number; r: number; h: number }; focus: { id: string; start: number; dur: number; /** 新手教學的 10 秒體驗，算 1 分鐘 */ try?: 1; goal: Goal; subject: string } | null; report: Report | null; stats: { min: number; sessions: number; draws: number; hatch: number; best: number; photo: number; clean: number; dive: number; decor: number }; hist: Record<string, number>; streak: { d: number; n: number }; subjects: Record<string, number>; tpl: Template[]; jar: { at: number }; quest: number; day: DayLog; opt: Opt; recent: { a: string; r: any }[]; /** 正在照顧的救援動物；舊進度沒有這一項 */ res?: { k: number; sp: string; got: number; need: number } | null }

export const dayOf = (now: number, tz: number) => Math.floor((now + tz * 60000) / 86400000);
export const dayKey = (d: number) => new Date(d * 86400000).toISOString().slice(0, 10);
const newDay = (d: number): DayLog => ({ d, feed: 0, wipe: 0, pet: 0, photo: 0, min: 0, draw: 0, decor: 0, claimed: [] });
/** 今天的紀錄；換日就重新開始 */
export const today = (s: Save, now: number): DayLog => { const d = dayOf(now, s.opt.tz); return d > s.day.d ? newDay(d) : s.day; };
export const newTank = (k: number, kind: TankKind, x: number, z: number, r: 0 | 1 | 2 | 3, zone: ZoneId): Tank => ({ k, kind, x, z, r, w: ZONE[zone].w, T: ZONE[zone].temp, sub: ZONE[zone].sub, dim: zone === 'deep', name: '', sand: '', dec: [], need: TANKS[kind].min, got: 0, sc: 0, feed: 0, wipe: 0, water: 0, chest: 0 });
export const newSave = (now: number, seed: number, tz = 480): Save => ({ v: 1, seed, name: '', look: { skin: '#f8dcc4', hair: 'bob', hairColor: '#5a4038', outfit: 'samue', suit: 0 }, intro: false, coins: 0, mats: 0, exp: 0, tix: 0, zones: [], tut: 0, hints: [], k: 3, halls: [{ k: 1, kind: 'S', x: 2, z: 7, r: 0, zone: null, wall: 'bubble', floor: 'mint', need: 0, got: 0 }], tanks: [{ ...newTank(2, 'cube', 4, 9, 0, 'fresh'), need: 1 }], props: [], lobby: { wall: 'wave', floor: 'check' }, bag: { sword: 2, vallis: 2, dragonstone: 1, pebbles: 1, drift: 1 }, eggs: [], fish: [], dex: {}, pity: { s: 0, r: 0, h: 0 }, focus: null, report: null, stats: { min: 0, sessions: 0, draws: 0, hatch: 0, best: 0, photo: 0, clean: 0, dive: 0, decor: 0 }, hist: {}, streak: { d: 0, n: 0 }, subjects: {}, tpl: [], jar: { at: now }, quest: 0, day: newDay(dayOf(now, tz)), opt: { tz, visit: true, season: 'month', theme: 'auto' }, recent: [] });

export const expFor = (l: number) => Math.round(15 * (l - 1) * l);
export function levelOf(exp: number) { let l = 1; while (expFor(l + 1) <= exp) l++; return l; }

// ── 位置 ──
export interface Rect { x: number; z: number; w: number; d: number }
export const hallRect = (h: { kind: HallKind; x: number; z: number; r: number }): Rect => { const a = HALLS[h.kind]; return h.r ? { x: h.x, z: h.z, w: a.d, d: a.w } : { x: h.x, z: h.z, w: a.w, d: a.d }; };
export const tankRect = (t: { kind: TankKind; x: number; z: number; r: number }): Rect => { const a = TANKS[t.kind]; return t.r % 2 ? { x: t.x, z: t.z, w: a.d, d: a.w } : { x: t.x, z: t.z, w: a.w, d: a.d }; };
export const propRect = (p: { id: string; x: number; z: number; r: number }): Rect => { const a = PROP[p.id]; return p.r % 2 ? { x: p.x, z: p.z, w: a.d, d: a.w } : { x: p.x, z: p.z, w: a.w, d: a.d }; };
export const hit = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.z < b.z + b.d && b.z < a.z + a.d;
export const inside = (a: Rect, b: Rect) => a.x >= b.x && a.z >= b.z && a.x + a.w <= b.x + b.w && a.z + a.d <= b.z + b.d;
/** 大廳裡固定的設備 */
export const FIXED: (Rect & { id: string })[] = [{ id: 'gacha', x: 1, z: 1, w: 2, d: 1 }, { id: 'incubator', x: 4, z: 1, w: 2, d: 1 }, { id: 'booth', x: 7, z: 1, w: 2, d: 1 }, { id: 'desk', x: 1, z: 4, w: 2, d: 1 }];
export interface Room extends Rect { k: number; zone: ZoneId | null; wall: string; floor: string; ready: boolean }
export const rooms = (s: Pick<Save, 'halls' | 'lobby'>): Room[] => [{ ...LOBBY, k: 0, zone: null, wall: s.lobby.wall, floor: s.lobby.floor, ready: true }, ...s.halls.map(h => ({ ...hallRect(h), k: h.k, zone: h.zone, wall: h.wall, floor: h.floor, ready: h.got >= h.need }))];
/** 兩間相鄰的展廳共用的邊；門開在中間兩格 */
export interface Door { a: number; b: number; /** 牆的方向：x＝牆沿著 x 延伸 */ ax: 'x' | 'z'; /** 牆所在的座標 */ at: number; from: number; len: number }
export function touch(a: Rect, b: Rect): Omit<Door, 'a' | 'b'> | null {
  for (const ax of ['x', 'z'] as const) { const [p, l, q, m] = ax === 'x' ? ['x', 'w', 'z', 'd'] as const : ['z', 'd', 'x', 'w'] as const; const at = a[q] + a[m] === b[q] ? b[q] : b[q] + b[m] === a[q] ? a[q] : null; if (at === null) continue; const lo = Math.max(a[p], b[p]), hi = Math.min(a[p] + a[l], b[p] + b[l]); if (hi - lo >= 2) return { ax, at, from: Math.floor((lo + hi) / 2) - 1, len: 2 }; } return null;
}
export function doors(rs: (Rect & { k: number })[]): Door[] { const o: Door[] = []; for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) { const t = touch(rs[i], rs[j]); if (t) o.push({ a: rs[i].k, b: rs[j].k, ...t }); } return o; }
/** 門前要留的通道；大廳正面還有出入口 */
export const lanes = (rs: (Rect & { k: number })[]): Rect[] => [...doors(rs).map(d => d.ax === 'x' ? { x: d.from, z: d.at - 1, w: d.len, d: 2 } : { x: d.at - 1, z: d.from, w: 2, d: d.len })];
const joined = (rs: (Rect & { k: number })[]) => { const seen = new Set([0]), ds = doors(rs); for (let n = 0; n !== seen.size;) { n = seen.size; for (const d of ds) if (seen.has(d.a) || seen.has(d.b)) { seen.add(d.a); seen.add(d.b); } } return seen.size === rs.length; };
const EDGE = 48;
const things = (s: Save, but: number) => [...s.tanks.filter(t => t.k !== but).map(tankRect), ...s.props.filter(p => p.k !== but).map(propRect)];
/** 能不能蓋在這裡；可以就回傳空字串 */
export function hallFit(s: Save, h: { kind: HallKind; x: number; z: number; r: number }, but = -1): string {
  const r = hallRect(h); if (Math.abs(r.x) > EDGE || Math.abs(r.z) > EDGE) return '離大廳太遠了'; const rs = rooms(s).filter(q => q.k !== but); if (rs.some(q => hit(q, r))) return '和其他展廳重疊了';
  const all = [...rs, { ...r, k: but < 0 ? 999999 : but }]; if (!joined(all)) return '要和館內其他地方連在一起'; if (r.x < 6 && r.x + r.w > 4 && r.z + r.d === 0) return '大廳後面是海港景觀窗，這裡要留空'; const ln = lanes(all); if (things(s, -1).some(t => ln.some(l => hit(l, t)))) return '新的門口會被魚缸或家具擋住'; return '';
}
export function hallGone(s: Save, k: number): string { const h = s.halls.find(x => x.k === k)!; const r = hallRect(h); if (things(s, -1).some(t => hit(r, t))) return '請先把裡面的魚缸和家具搬走'; return joined(rooms(s).filter(q => q.k !== k)) ? '' : '拆掉的話，其他展廳會走不到'; }
export function spotFit(s: Save, r: Rect, but = -1): string { const rs = rooms(s), room = rs.find(q => inside(r, q)); if (!room) return '要放在同一間展廳裡'; if (!room.ready) return '這間展廳還沒完工'; if (room.k === 0 && FIXED.some(f => hit({ ...f, d: f.d + 1 }, r))) return '這裡要留給大廳的設備'; if (things(s, but).some(t => hit(t, r))) return '和其他東西重疊了'; if (lanes(rs).some(l => hit(l, r))) return '門口要留通道'; return ''; }
export const roomAt = (s: Pick<Save, 'halls' | 'lobby'>, x: number, z: number) => rooms(s).find(r => x >= r.x && z >= r.z && x < r.x + r.w && z < r.z + r.d);
export const zoneOfTank = (s: Pick<Save, 'halls' | 'lobby'>, t: Tank): ZoneId => { const r = tankRect(t); return roomAt(s, r.x + r.w / 2, r.z + r.d / 2)?.zone ?? (t.w === 'f' ? 'fresh' : 'reef'); };
/** 幫忙找一個放得下的位置 */
export function autoSpot(s: Save, w: number, d: number, want?: { x: number; z: number }): { x: number; z: number; r: 0 | 1 } | null { let best: { x: number; z: number; r: 0 | 1 } | null = null, bd = 1e9; for (const q of rooms(s)) if (q.ready) for (const r of [0, 1] as const) { const [a, b] = r ? [d, w] : [w, d]; for (let x = q.x; x + a <= q.x + q.w; x++) for (let z = q.z; z + b <= q.z + q.d; z++) { const dd = want ? Math.hypot(x + a / 2 - want.x, z + b / 2 - want.z) : (q.k ? 0 : 100) + (z - q.z) + r * 3 + Math.abs(x + a / 2 - q.x - q.w / 2) * .1; if (dd < bd && !spotFit(s, { x, z, w: a, d: b })) { bd = dd; best = { x, z, r }; } } } return best; }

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
const ROAM: Record<string, number> = { whaleshark: 1.1, manta: 1.2, hammerhead: 1.5, tuna: 1.5, mahi: 1.5, trevally: 1.5, eagleray: 1.5, mola: 1.5, mackerel: 1.5, sardine: 1.5 };
/** 身體比較高、或直立著游的生物：身高是身長的幾倍 */
const TALL: Record<string, number> = { angel: 2, discus: 1.27, moorish: 1.67, mola: 1.85, seahorse: 1.38, oarfish: 1.4, combjelly: 1.24, moonjelly: 1 };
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
export const goalNeed = (s: Save, g: Goal): { got: number; need: number; n: string } | null => { if (g.t === 'hall') { const h = s.halls.find(x => x.k === g.k); return h ? { got: h.got, need: h.need, n: `蓋${HALLS[h.kind].n}` } : null; } if (g.t === 'tank' || g.t === 'scape') { const t = s.tanks.find(x => x.k === g.k); return !t ? null : g.t === 'tank' ? { got: t.got, need: t.need, n: `建造${TANKS[t.kind].n}` } : { got: t.sc, need: 20, n: `讓${tankName(t)}的造景長好` }; } if (g.t === 'egg') { const e = s.eggs.find(x => x.k === g.k); return e ? { got: e.got, need: e.need, n: `孵化${ZONE[e.z].n.replace('展區', '')}的蛋` } : null; } if (g.t === 'fish') { const f = s.fish.find(x => x.k === g.k); return f ? { got: f.min, need: GROW[1], n: `陪${f.name || SP[f.sp].n}長大` } : null; } if (g.t === 'rescue') { const r = s.res; return r && r.k === g.k ? { got: r.got, need: r.need, n: `照顧${SP[r.sp].n}` } : null; } return { got: 0, need: 0, n: '自由專注' }; };
/** 哺乳動物最多照顧兩隻同種的 */
export const RESCUE_MAX = 2;
/** 現在能不能接這個救援任務；空字串表示可以 */
export function rescueWhy(s: Save, id: string): string { const r = RESCUE[id]; if (!r) return '沒有這個救援任務'; const p = SP[id]; if (s.res) return '正在照顧另一位夥伴'; if (!s.zones.includes(p.z)) return `開放${ZONE[p.z].n}之後就能接`; if (levelOf(s.exp) < r.lv) return `館長等級 ${r.lv} 就能接`; if (s.fish.filter(f => f.sp === id).length >= RESCUE_MAX) return '館裡已經照顧兩隻了'; return ''; }
export const tankName = (t: Pick<Tank, 'name' | 'kind'>) => t.name || TANKS[t.kind].n;
export function goals(s: Save): Goal[] { return [...s.tanks.filter(t => t.got < t.need).map(t => ({ t: 'tank' as const, k: t.k })), ...s.halls.filter(h => h.got < h.need).map(h => ({ t: 'hall' as const, k: h.k })), ...s.eggs.filter(e => e.got < e.need).map(e => ({ t: 'egg' as const, k: e.k })), ...(s.res && s.res.got < s.res.need ? [{ t: 'rescue' as const, k: s.res.k }] : []), ...s.tanks.filter(t => t.got >= t.need && t.dec.length > 2 && t.sc < 20).map(t => ({ t: 'scape' as const, k: t.k })), ...s.fish.filter(f => f.min < GROW[1]).map(f => ({ t: 'fish' as const, k: f.k })), { t: 'free' as const, k: 0 }]; }
export function seasonOf(s: Pick<Save, 'opt'>, now: number): 'spring' | 'summer' | 'autumn' | 'winter' { const o = s.opt.season; if (o !== 'month') return o; const m = new Date(now + s.opt.tz * 60000).getUTCMonth(); return m >= 2 && m <= 4 ? 'spring' : m >= 5 && m <= 7 ? 'summer' : m >= 8 && m <= 10 ? 'autumn' : 'winter'; }
