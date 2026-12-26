// Made by Claude — 規則引擎：所有會改變存檔的動作都經過這裡；訪客模式在本機執行，登入後由雲端執行同一份程式
import { ACCS, DECOR, FLOORS, GROW, HALLS, HATCH, GACHA, HallKind, OLD_PRICE, PROP, TANKS, TankKind, WALLS, ZONE, decMax } from '../data/world';
import { RESCUE, SP, SPECIES, SUBS, Sub, ZoneId } from '../data/species';
import { HAIRS, HAIR_COLORS, OUTFITS, SKINS } from '../data/people';
import { DAILY, QUESTS, dailyOf } from '../data/quests';
import { EVENTS, WHALE, bigCost, decCost, eggCost, holdFor, whaleNow } from '../data/whales';
import { draw, hatch, pool } from './gacha';
import { Dec, Fish, Goal, Hall, Opt, Report, Save, Tank, autoSpot, comfort, dayKey, dayOf, doors, fishIn, goalNeed, hallFit, hallGone, hallRect, heartOf, homeFit, inside, jarOf, levelOf, lanes, newTank, propRect, tidy, rescueWhy, roomAt, rooms, sandOk, spotFit, stageOf, tankRect, today, wishes, hit } from './state';

export interface Ctx { now: number; rng: () => number; up?: boolean }
type DP = { x: number; y: number; z: number; r: number; s: number };
export type Act =
  | { t: 'profile'; name?: string; look?: Partial<Save['look']>; intro?: boolean } | { t: 'tut'; step: number } | { t: 'hint'; id: string }
  | { t: 'zone'; id: ZoneId }
  | { t: 'hall'; kind: HallKind; x: number; z: number; r: number; zone: ZoneId } | { t: 'hallMove'; k: number; x: number; z: number; r: number } | { t: 'hallStyle'; k: number; wall?: string; floor?: string; zone?: ZoneId } | { t: 'hallSell'; k: number }
  | { t: 'tank'; kind: TankKind; x: number; z: number; r: number } | { t: 'tankMove'; k: number; x: number; z: number; r: number } | { t: 'tankSell'; k: number } | { t: 'tankSet'; k: number; T?: number; sub?: Sub; dim?: boolean; name?: string; w?: 'f' | 's' } | { t: 'sand'; k: number; sand: string }
  | { t: 'buy'; id: string; n: number } | { t: 'dec'; k: number; id: string; p: DP } | { t: 'decMove'; k: number; d: number; p: DP } | { t: 'decOff'; k: number; d: number } | { t: 'decAll'; k: number }
  | { t: 'prop'; id: string; x: number; z: number; r: number } | { t: 'propMove'; k: number; x: number; z: number; r: number } | { t: 'propOff'; k: number }
  | { t: 'tplSave'; k: number; name: string } | { t: 'tplUse'; k: number; i: number } | { t: 'tplDel'; i: number }
  | { t: 'focus'; id: string; min: number; goal: Goal; subject: string } | { t: 'focusEnd'; id: string } | { t: 'ackReport' }
  | { t: 'gacha' } | { t: 'rescue'; id: string } | { t: 'rescued' } | { t: 'hatch'; k: number } | { t: 'home'; k: number; tank: number | null } | { t: 'fishName'; k: number; name: string } | { t: 'fishAcc'; k: number; on: boolean }
  | { t: 'care'; k: number; what: 'feed' | 'wipe' | 'water' } | { t: 'pet'; k: number } | { t: 'photo'; k: number | null } | { t: 'dive' } | { t: 'chest'; k: number } | { t: 'wish'; k: number; id: string }
  | { t: 'whale'; n: number; e: string } | { t: 'collect' } | { t: 'quest' } | { t: 'daily'; i: number } | { t: 'opt'; o: Partial<Opt> };
export class RuleError extends Error { }
const no = (m: string): never => { throw new RuleError(m); };
const need = <T>(v: T | undefined | null | false, m: string): T => v ? v as T : no(m);
const int = (v: unknown, lo: number, hi: number) => { const n = Math.floor(Number(v)); if (!(n >= lo && n <= hi)) no('數值不正確'); return n; };
const num = (v: unknown, lo: number, hi: number) => { const n = Number(v); if (!Number.isFinite(n)) no('數值不正確'); return Math.round(Math.max(lo, Math.min(hi, n)) * 1000) / 1000; };
const clean = (v: unknown, n: number) => [...String(v ?? '').replace(/[\u0000-\u001f<>]/g, '').trim()].slice(0, n).join('');
const has = <T extends object>(o: T, k: unknown): k is keyof T => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
const bag = (s: Save, id: string, n: number) => { s.bag[id] = (s.bag[id] ?? 0) + n; if (s.bag[id] <= 0) delete s.bag[id]; };
const pay = (s: Save, coins: number, mats = 0) => { if (s.coins < coins) no(`泡泡幣還差 ${coins - s.coins}`); if (s.mats < mats) no(`建材還差 ${mats - s.mats}`); s.coins -= coins; s.mats -= mats; };
const refund = <K extends string>(s: Save, l: Record<K, { coins: number; mats: number }>, o: { kind: K; v?: 2; pd?: number }) => { const [c, m] = o.v === 2 ? [l[o.kind].coins, l[o.kind].mats] : OLD_PRICE[o.kind]; s.coins += o.pd ?? c; s.mats += m; };
const tankOf = (s: Save, k: number): Tank => need(s.tanks.find(t => t.k === k), '找不到這個魚缸');
const doneTank = (s: Save, k: number): Tank => { const t = tankOf(s, k); if (t.got < t.need) no('這個缸還沒完工'); return t; };
const fishOf = (s: Save, k: number): Fish => need(s.fish.find(f => f.k === k), '找不到這隻生物');
const place = (t: Tank, id: string, p: DP) => { const a = TANKS[t.kind]; let x = num(p?.x, -a.iw / 2, a.iw / 2), z = num(p?.z, -a.id / 2, a.id / 2); if (a.round) { const l = Math.hypot(x / (a.iw / 2), z / (a.id / 2)); if (l > .94) { x = num(x / l * .94, -9, 9); z = num(z / l * .94, -9, 9); } } return { id, x, y: num(p?.y, 0, a.ih), z, r: num(p?.r, -360, 360), s: num(p?.s, .6, decMax(t.kind)) }; };
const useDec = (t: Tank, id: string) => { const d = need(has(DECOR, id) && DECOR[id], '沒有這個造景'); if (d.w !== 'b' && d.w !== t.w) no(d.w === 'f' ? '這是淡水用的造景' : '這是海水用的造景'); };
const allBeing = (s: Save) => SPECIES.length + s.fish.length;
function touchDay(s: Save, now: number) { s.day = today(s, now); return s.day; }
const love = (s: Save, f: Fish, n: number) => { const c = comfort(s, f, s.tanks.find(t => t.k === f.tank)); f.love += n * (c.n >= 5 ? 2 : c.n >= 3 ? 1.5 : 1); };
/** 專注的分鐘數變成進度；舒適的家讓魚長得更快 */
export const growRate = (s: Save, f: Fish) => 1 + .1 * comfort(s, f, s.tanks.find(t => t.k === f.tank)).n;
function giveFish(s: Save, sp: string, now: number, o: { alt: boolean; size: -1 | 0 | 1; twin?: boolean }): Fish {
  const f: Fish = { k: s.k++, sp, alt: o.alt ? 1 : 0, size: o.size, tank: null, min: 0, love: 0, name: '', born: now, acc: 0, done: [], n: { pet: 0, photo: 0, feed: 0, foc: 0 }, at: { pet: 0, photo: 0 }, good: 0, ...(o.twin ? { twin: 1 as const } : {}) };
  const d = s.dex[sp] ??= { n: 0, alt: 0, big: 0, mini: 0, t: now }; d.n++; if (o.alt) d.alt = 1; if (o.size > 0) d.big = 1; if (o.size < 0) d.mini = 1; s.fish.push(f); return f;
}
/** 替新來的生物挑最適合的缸 */
export function bestHome(s: Save, sp: string): Tank | null { let b: Tank | null = null, bn = -1; for (const t of s.tanks) if (!homeFit(s, SP[sp], t)) { const n = comfort(s, { sp }, t).n + fishIn(s, t.k).filter(f => f.sp === sp).length * .5; if (n > bn) { bn = n; b = t; } } return b; }

export function run(s: Save, a: Act, c: Ctx): any {
  const now = c.now;
  switch (a.t) {
    case 'profile': {
      if (a.name !== undefined) s.name = need(clean(a.name, 10), '請輸入名字'); const l = a.look ?? {};
      if (l.skin !== undefined) s.look.skin = SKINS.includes(l.skin) ? l.skin : no('沒有這個膚色'); if (l.hair !== undefined) s.look.hair = HAIRS.some(h => h.id === l.hair) ? l.hair : no('沒有這個髮型'); if (l.hairColor !== undefined) s.look.hairColor = HAIR_COLORS.includes(l.hairColor) ? l.hairColor : no('沒有這個髮色'); if (l.outfit !== undefined) s.look.outfit = OUTFITS.some(o => o.id === l.outfit) ? l.outfit : no('沒有這套衣服'); if (l.suit !== undefined) s.look.suit = int(l.suit, 0, 4);
      if (a.intro) s.intro = true; return null;
    }
    case 'tut': { const n = int(a.step, 0, 99); if (n > s.tut) s.tut = n; if (n >= 99 && !s.zones.length && !s.tix) s.tix = 1; if (n >= 99 && !s.fish.length && !s.eggs.length) { const f = giveFish(s, 'guppy', now, { alt: false, size: 0 }); const t = s.tanks[0]; if (t) { t.got = t.need; f.tank = t.k; } } return null; }
    case 'hint': { const id = clean(a.id, 24); if (id && !s.hints.includes(id) && s.hints.length < 60) s.hints.push(id); return null; }
    case 'zone': { if (!has(ZONE, a.id)) no('這個展區還在準備中'); if (s.zones.includes(a.id)) no('這個展區已經開放了'); if (s.tix < 1) no('需要一張展區券'); s.tix--; s.zones.push(a.id); const h = s.halls.find(x => x.k === 1); if (h && !h.zone && s.zones.length === 1) { h.zone = a.id; h.wall = ZONE[a.id].wall; h.floor = ZONE[a.id].floor; } s.mats += 30; s.coins += 60; return { coins: 60, mats: 30 }; }
    // ── 展廳 ──
    case 'hall': { if (!has(HALLS, a.kind)) no('沒有這種展廳'); if (!s.zones.includes(a.zone)) no('這個展區還沒有開放'); if (s.halls.length >= 40) no('館區已經很大了'); const h: Hall = { k: s.k, kind: a.kind, x: int(a.x, -99, 99), z: int(a.z, -99, 99), r: a.r % 2 ? 1 : 0, zone: a.zone, wall: ZONE[a.zone].wall, floor: ZONE[a.zone].floor, need: HALLS[a.kind].min, got: 0, v: 2 }; const m = hallFit(s, h); if (m) no(m); h.pd = bigCost(s, a.kind, now); pay(s, h.pd, HALLS[a.kind].mats); s.k++; s.halls.push(h); return h.k; }
    case 'hallMove': { const h = need(s.halls.find(x => x.k === a.k), '找不到這間展廳'), b = { ...h, x: int(a.x, -99, 99), z: int(a.z, -99, 99), r: (a.r % 2 ? 1 : 0) as 0 | 1 }; const o = hallRect(h), n = hallRect(b), ins = (r: { x: number; z: number; w: number; d: number }) => inside(r, o); const ts = s.tanks.filter(t => ins(tankRect(t))), ps = s.props.filter(p => ins(propRect(p))); if (b.r !== h.r && (ts.length || ps.length)) no('裡面有東西時不能轉向'); const dx = n.x - o.x, dz = n.z - o.z; Object.assign(h, b); for (const t of [...ts, ...ps]) { t.x += dx; t.z += dz; } const m = hallFit(s, h, h.k); if (m) no(m); return null; }
    case 'hallStyle': { const w = a.k === 0 ? s.lobby : need(s.halls.find(x => x.k === a.k), '找不到這間展廳'); if (a.wall !== undefined) w.wall = has(WALLS, a.wall) ? a.wall : no('沒有這種牆面'); if (a.floor !== undefined) w.floor = has(FLOORS, a.floor) ? a.floor : no('沒有這種地板'); if (a.zone !== undefined && 'zone' in w) w.zone = s.zones.includes(a.zone) ? a.zone : no('這個展區還沒有開放'); return null; }
    case 'hallSell': { const h = need(s.halls.find(x => x.k === a.k), '找不到這間展廳'); if (h.k === 1) no('這是最開始的展間，留著當紀念吧'); const m = hallGone(s, h.k); if (m) no(m); if (s.focus?.goal.t === 'hall' && s.focus.goal.k === h.k) no('正在專注蓋這間展廳'); s.halls = s.halls.filter(x => x !== h); refund(s, HALLS, h); return null; }
    // ── 魚缸 ──
    case 'tank': { if (!has(TANKS, a.kind)) no('沒有這種魚缸'); const d = TANKS[a.kind]; if (levelOf(s.exp) < d.lv) no(`館長等級 ${d.lv} 才能蓋`); if (s.tanks.length >= 40) no('魚缸已經很多了'); const x = int(a.x, -99, 99), z = int(a.z, -99, 99), r = int(a.r, 0, 3) as 0; const rc = tankRect({ kind: a.kind, x, z, r }), m = spotFit(s, rc); if (m) no(m); const pd = bigCost(s, a.kind, now); pay(s, pd, d.mats); const zone = roomAt(s, rc.x + .5, rc.z + .5)?.zone ?? s.zones[0] ?? 'fresh'; s.tanks.push({ ...newTank(s.k, a.kind, x, z, r, zone), v: 2, pd }); return s.k++; }
    case 'tankMove': { const t = tankOf(s, a.k), b = { kind: t.kind, x: int(a.x, -99, 99), z: int(a.z, -99, 99), r: int(a.r, 0, 3) as 0 }; const m = spotFit(s, tankRect(b), t.k); if (m) no(m); Object.assign(t, b); return null; }
    case 'tankSell': { const t = tankOf(s, a.k); if (t.k === 2) no('這是最開始的魚缸，留著當紀念吧'); if (fishIn(s, t.k).length) no('請先幫裡面的生物搬家'); if (s.focus && ['tank', 'scape'].includes(s.focus.goal.t) && s.focus.goal.k === t.k) no('正在專注照顧這個缸'); for (const d of t.dec) bag(s, d.id, 1); s.tanks = s.tanks.filter(x => x !== t); refund(s, TANKS, t); return null; }
    case 'tankSet': { const t = tankOf(s, a.k); if (a.T !== undefined) t.T = int(a.T, 1, 32); if (a.sub !== undefined) t.sub = has(SUBS, a.sub) ? a.sub : no('沒有這種底砂'); if (a.dim !== undefined) t.dim = !!a.dim; if (a.name !== undefined) t.name = clean(a.name, 12); if (a.w !== undefined && a.w !== t.w) { if (fishIn(s, t.k).length) no('請先幫裡面的生物搬家，再更換水質'); t.w = a.w === 's' ? 's' : 'f'; const off = t.dec.filter(d => { const q = DECOR[d.id].w; return q !== 'b' && q !== t.w; }); for (const d of off) bag(s, d.id, 1); t.dec = t.dec.filter(d => !off.includes(d)); } return null; }
    case 'sand': { const t = doneTank(s, a.k); if (!sandOk(a.sand)) no('沙的資料不正確'); t.sand = a.sand; return null; }
    case 'buy': { const d = need(has(DECOR, a.id) ? DECOR[a.id] : has(PROP, a.id) ? PROP[a.id] : null, '沒有這個東西'), n = int(a.n, 1, 20); pay(s, decCost(s, a.id, now) * n); bag(s, a.id, n); return null; }
    case 'dec': { const t = doneTank(s, a.k); useDec(t, a.id); if (!s.bag[a.id]) pay(s, decCost(s, a.id, now)); else bag(s, a.id, -1); if (t.dec.length >= TANKS[t.kind].dec) no('這個缸已經擺滿了'); const d: Dec = { k: s.k++, ...place(t, a.id, a.p) }; t.dec.push(d); touchDay(s, now).decor++; s.stats.decor++; return d.k; }
    case 'decMove': { const t = tankOf(s, a.k), d = need(t.dec.find(x => x.k === a.d), '找不到這件造景'); Object.assign(d, place(t, d.id, a.p)); return null; }
    case 'decOff': { const t = tankOf(s, a.k), d = need(t.dec.find(x => x.k === a.d), '找不到這件造景'); t.dec = t.dec.filter(x => x !== d); bag(s, d.id, 1); return null; }
    case 'decAll': { const t = tankOf(s, a.k); for (const d of t.dec) bag(s, d.id, 1); t.dec = []; return null; }
    case 'prop': { if (!has(PROP, a.id)) no('沒有這個家具'); const p = { k: s.k, id: a.id, x: int(a.x, -99, 99), z: int(a.z, -99, 99), r: int(a.r, 0, 3) }, m = spotFit(s, propRect(p)); if (m) no(m); if (s.props.length >= 120) no('家具已經很多了'); if (!s.bag[a.id]) pay(s, decCost(s, a.id, now)); else bag(s, a.id, -1); s.k++; s.props.push(p); return p.k; }
    case 'propMove': { const p = need(s.props.find(x => x.k === a.k), '找不到這件家具'), b = { id: p.id, x: int(a.x, -99, 99), z: int(a.z, -99, 99), r: int(a.r, 0, 3) }, m = spotFit(s, propRect(b), p.k); if (m) no(m); Object.assign(p, b); return null; }
    case 'propOff': { const p = need(s.props.find(x => x.k === a.k), '找不到這件家具'); s.props = s.props.filter(x => x !== p); bag(s, p.id, 1); return null; }
    case 'tplSave': { const t = doneTank(s, a.k); if (!t.dec.length) no('先擺一些造景再存成範本'); if (s.tpl.length >= 12) no('最多存 12 個範本'); s.tpl.push({ n: clean(a.name, 12) || '我的造景', kind: t.kind, w: t.w, sub: t.sub, sand: t.sand, dec: t.dec.map(({ k: _k, ...d }) => d) }); return null; }
    case 'tplUse': { const t = doneTank(s, a.k), p = need(s.tpl[int(a.i, 0, 99)], '找不到這個範本'); if (p.w !== t.w) no(p.w === 'f' ? '這是淡水造景' : '這是海水造景'); for (const d of t.dec) bag(s, d.id, 1); t.dec = []; t.sub = p.sub; t.sand = p.sand; const miss: Record<string, number> = {}, f = TANKS[p.kind], g = TANKS[t.kind]; for (const d of p.dec.slice(0, g.dec)) { if (!s.bag[d.id]) { miss[d.id] = (miss[d.id] ?? 0) + 1; continue; } bag(s, d.id, -1); t.dec.push({ k: s.k++, ...place(t, d.id, { ...d, x: d.x * g.iw / f.iw, z: d.z * g.id / f.id }) }); } return { miss }; }
    case 'tplDel': { const i = int(a.i, 0, 99); need(s.tpl[i], '找不到這個範本'); s.tpl.splice(i, 1); return null; }
    // ── 專注 ──
    case 'focus': { if (s.focus) no('已經在專注中了'); const min = int(a.min, 1, 120); if (min < 5 && s.stats.sessions > 0 && s.tut >= 99) no('最少 5 分鐘'); const g: Goal = { t: a.goal?.t ?? 'free', k: int(a.goal?.k ?? 0, 0, 1e9) }; need(goalNeed(s, g), '找不到這個目標'); const h = goalNeed(s, g)!; if (g.t !== 'free' && h.got >= h.need) no('這個目標已經完成了'); const tryIt = min === 1 && s.tut < 99 && !s.stats.sessions; s.focus = { id: clean(a.id, 64), start: now, dur: tryIt ? TRY : min, ...(tryIt ? { try: 1 as const } : {}), goal: g, subject: clean(a.subject, 10) || '專注' }; s.report = null; return null; }
    case 'focusEnd': return endFocus(s, a.id, now);
    case 'ackReport': s.report = null; return null;
    // ── 蛋 ──
    case 'gacha': { const free = s.stats.draws === 0; if (!free && !s.zones.length) no('先開放一個展區吧'); if (s.eggs.length >= 12) no('孵化台放滿了，先孵化幾顆吧'); if (!free) pay(s, eggCost(s, GACHA.cost, now)); s.stats.draws++; touchDay(s, now).draw++; const r = free ? { t: 0 as const, sp: SP.guppy, sure: false } : draw(s, c.rng); s.eggs.push({ k: s.k++, z: r.sp.z, t: r.t, sp: r.sp.id, got: free ? HATCH.min[0] : 0, need: HATCH.min[r.t] }); return { k: s.k - 1, z: r.sp.z, t: r.t, sure: r.sure }; }
    case 'hatch': { const e = need(s.eggs.find(x => x.k === a.k), '找不到這顆蛋'); if (e.got < e.need) no(`還要 ${Math.ceil(e.need - e.got)} 分鐘的陪伴`); if (allBeing(s) > 600) no('館裡住滿了'); const first = s.stats.hatch === 0, h = first ? { sp: e.sp, from: e.t, up: false, alt: false, twin: false, size: 0 as const, sure: false } : hatch(s, e, c.rng), isNew = !s.dex[h.sp]; s.eggs = s.eggs.filter(x => x !== e); s.stats.hatch++; const out = [giveFish(s, h.sp, now, h)]; if (h.twin) out.push(giveFish(s, h.sp, now, h)); for (const f of out) f.tank = bestHome(s, f.sp)?.k ?? null; s.exp += 5 + SP[h.sp].t * 10; return { ...h, isNew, ks: out.map(f => f.k), tank: out[0].tank }; }
    // ── 救援 ──
    case 'rescue': { const m = rescueWhy(s, a.id); if (m) no(m); s.res = { k: s.k++, sp: a.id, got: 0, need: RESCUE[a.id].min }; return s.res.k; }
    case 'rescued': { const r = need(s.res, '現在沒有救援任務'); if (r.got < r.need) no(`還要 ${Math.ceil(r.need - r.got)} 分鐘的陪伴`); const isNew = !s.dex[r.sp], f = giveFish(s, r.sp, now, { alt: false, size: 0 }); f.tank = bestHome(s, r.sp)?.k ?? null; s.res = null; s.exp += 40; return { sp: r.sp, from: 2, up: false, alt: false, twin: false, size: 0, sure: false, isNew, ks: [f.k], tank: f.tank }; }
    case 'home': { const f = fishOf(s, a.k); if (a.tank === null) { f.tank = null; return null; } const t = tankOf(s, a.tank), m = homeFit(s, SP[f.sp], t, f.k); if (m) no(m); f.tank = t.k; return null; }
    case 'fishName': { fishOf(s, a.k).name = clean(a.name, 10); return null; }
    case 'fishAcc': { const f = fishOf(s, a.k); if (!f.done.includes('bond') || !ACCS[SP[f.sp].acc]) no('完成牠的心願後才能戴'); f.acc = a.on ? 1 : 0; return null; }
    // ── 照顧：全部都只有好處 ──
    case 'care': { const t = doneTank(s, a.k), d = touchDay(s, now), H = 3600000; if (a.what === 'feed') { if (now - t.feed < H) no('牠們剛吃飽，等一下再餵吧'); t.feed = now; d.feed++; for (const f of fishIn(s, t.k)) { f.n.feed++; love(s, f, 1); } s.coins += 3; return { coins: 3 }; } if (a.what === 'wipe') { if (now - t.wipe < 4 * H) no('玻璃還亮晶晶的'); t.wipe = now; d.wipe++; } else { if (now - t.water < 8 * H) no('水還很清澈'); t.water = now; for (const f of fishIn(s, t.k)) love(s, f, 1); } s.stats.clean++; s.coins += 6; return { coins: 6 }; }
    case 'pet': { const f = fishOf(s, a.k); if (!f.tank) no('先幫牠找個家吧'); if (now - f.at.pet < 600000) return { ok: false }; f.at.pet = now; f.n.pet++; touchDay(s, now).pet++; const b = heartOf(f.love); love(s, f, 1); return { ok: true, up: heartOf(f.love) > b }; }
    case 'photo': { touchDay(s, now).photo++; s.stats.photo++; if (a.k !== null) { const f = s.fish.find(x => x.k === a.k); if (f && now - f.at.photo > 60000) { f.at.photo = now; f.n.photo++; love(s, f, 1); } } return null; }
    case 'dive': s.stats.dive++; return null;
    case 'chest': { const t = doneTank(s, a.k), d = dayOf(now, s.opt.tz); if (t.chest >= d) return { coins: 0 }; t.chest = d; const n = 6 + Math.floor(c.rng() * 10); s.coins += n; let got: string | null = null; if (c.rng() < .12) { const l = Object.values(DECOR).filter(x => x.w !== (t.w === 'f' ? 's' : 'f') && x.p <= 26); got = l[Math.floor(c.rng() * l.length)].id; bag(s, got, 1); } return { coins: n, got }; }
    case 'wish': { const f = fishOf(s, a.k), w = need(wishes(s, f).find(x => x.id === a.id), '沒有這個心願'); if (f.done.includes(w.id)) no('已經完成了'); if (w.now < w.goal) no('還差一點點'); f.done.push(w.id); if (w.id === 'bond') f.acc = 1; s.coins += w.coins; s.exp += 5; love(s, f, 2); return { coins: w.coins, get: w.get }; }
    case 'whale': {
      const v = need(whaleNow(s, now) ?? whaleNow(s, now - 180000), '守護者已經游回深海了，下次再一起玩吧'); if (v.n !== a.n) no('守護者已經游回深海了，下次再一起玩吧'); const i = (EVENTS as readonly string[]).indexOf(a.e); if (i < 0) no('沒有這個活動');
      const R = (s.wh ??= { n: 0, ev: [], got: {} }); if (R.n !== v.n) { R.n = v.n; R.ev = []; } if (R.ev.includes(a.e)) no('這次已經完成了'); if (EVENTS.slice(0, i).some(x => !R.ev.includes(x))) no('先完成前面的活動吧'); R.ev.push(a.e); s.exp += 5; if (a.e !== 'song') { const coins = a.e === 'hello' ? 10 : 20; s.coins += coins; return { coins }; }
      const n = R.got[v.id] = (R.got[v.id] ?? 0) + 1, sum = Object.values(R.got).reduce((x, y) => x + y, 0), out: any = { coins: 40, mats: 20, tix: 0, get: {} }; s.coins += 40; s.mats += 20; if (n === 1) { const [id, k] = WHALE[v.id].gift; bag(s, id, k); out.get = { [id]: k }; } if (sum % 5 === 0 && s.tix < 8) { s.tix++; out.tix = 1; } return out;
    }
    case 'collect': { const n = jarOf(s, now); if (n < 1) no('訪客還沒有投幣'); s.coins += n; s.jar.at = now; return { coins: n }; }
    case 'quest': { const q = need(QUESTS[s.quest], '委託全部完成了'); if (q.p(s) < q.goal) no('還沒有完成'); s.quest++; s.coins += q.coins; s.mats += q.mats; s.tix += q.tix ?? 0; s.exp += 10; for (const [k, n] of Object.entries(q.get ?? {})) bag(s, k, n); return { coins: q.coins, mats: q.mats, tix: q.tix ?? 0, get: q.get ?? {} }; }
    case 'daily': { const d = touchDay(s, now), i = int(a.i, 0, 2), q = DAILY[dailyOf(d.d, s.seed)[i]]; if (d.claimed.includes(i)) no('今天已經領過了'); if (d[q.id] < q.goal) no('還沒有完成'); d.claimed.push(i); s.coins += q.coins; return { coins: q.coins }; }
    case 'opt': { const o = a.o ?? {}; if (o.visit !== undefined) s.opt.visit = !!o.visit; if (o.tz !== undefined) s.opt.tz = int(o.tz, -840, 840); if (o.season !== undefined) s.opt.season = ['month', 'spring', 'summer', 'autumn', 'winter'].includes(o.season) ? o.season : no('沒有這個季節'); if (o.theme !== undefined) s.opt.theme = ['auto', 'day', 'night'].includes(o.theme) ? o.theme : no('沒有這個選項'); return null; }
    default: return no('沒有這個動作');
  }
}
/** 新手教學只要體驗 10 秒 */
const TRY = 10 / 60;
function endFocus(s: Save, id: string, now: number): Report {
  const f = need(s.focus, '現在沒有在專注'); if (f.id !== id) no('這次專注已經結束了'); const el = Math.max(0, now - f.start) / 60000, m = f.try ? +(el >= f.dur - .02) : Math.min(f.dur, Math.floor(el + .02)), full = f.try ? m > 0 : m >= f.dur; s.focus = null; if (s.tut >= 99) { const hold = holdFor(f.start, now, s.opt.tz); if (hold) s.wh = { ...(s.wh ?? { n: 0, ev: [], got: {} }), hold }; } const lv0 = levelOf(s.exp); let done = false;
  const g = f.goal, cap = (o: { got: number; need: number }) => { const b = o.got < o.need; o.got = Math.min(o.need, o.got + m); return b && o.got >= o.need; };
  if (m > 0) {
    if (g.t === 'hall') { const h = s.halls.find(x => x.k === g.k); if (h) done = cap(h); } else if (g.t === 'tank') { const t = s.tanks.find(x => x.k === g.k); if (t) done = cap(t); } else if (g.t === 'scape') { const t = s.tanks.find(x => x.k === g.k); if (t) { done = t.sc < 20 && t.sc + m >= 20; t.sc = Math.min(60, t.sc + m); } } else if (g.t === 'egg') { const e = s.eggs.find(x => x.k === g.k); if (e) done = cap(e); } else if (g.t === 'rescue' && s.res?.k === g.k) done = cap(s.res);
    for (const x of s.fish) { const me = g.t === 'fish' && x.k === g.k, home = comfort(s, x, s.tanks.find(t => t.k === x.tank)).n; const b = stageOf(x.min); if (me) { x.min += m * growRate(s, x); x.n.foc += m; love(s, x, m / 10); done = stageOf(x.min) > b; } /* 住得舒服的生物，平常也會慢慢長大 */ else if (home >= 3) x.min += m * .08 * home; }
    for (const t of s.tanks) if (t.got >= t.need && t.dec.length > 2 && !(g.t === 'scape' && g.k === t.k)) t.sc = Math.min(60, t.sc + m * .25);
  }
  const coins = m * 2 + (full && m >= 15 ? 5 : 0), mats = m; s.coins += coins; s.mats += mats; s.exp += m; s.stats.min += m; if (m > 0) s.stats.sessions++; s.stats.best = Math.max(s.stats.best, m); const d = touchDay(s, now); d.min += m;
  if (m > 0) { s.hist[dayKey(d.d)] = (s.hist[dayKey(d.d)] ?? 0) + m; const ks = Object.keys(s.hist).sort(); while (ks.length > 400) delete s.hist[ks.shift()!]; if (s.subjects[f.subject] !== undefined || Object.keys(s.subjects).length < 30) s.subjects[f.subject] = (s.subjects[f.subject] ?? 0) + m; if (s.streak.d !== d.d) { s.streak.n = s.streak.d === d.d - 1 ? s.streak.n + 1 : 1; s.streak.d = d.d; } }
  return s.report = { min: m, coins, mats, exp: m, goal: g, done, lv: levelOf(s.exp) > lv0 ? levelOf(s.exp) : 0, full, tix: 0 };
}
export function applyAction(s0: Save, a: Act, c: Ctx): { s: Save; r: any } { const s: Save = structuredClone(s0); const r = run(s, a, c) ?? null; return { s, r }; }
/** 同一個動作編號只會生效一次，避免重送造成重複 */
export function applyOnce(s0: Save, aid: string, a: Act, c: Ctx): { s: Save; r: any; dup?: boolean } { const old = s0.recent.find(x => x.a === aid); if (old) return { s: s0, r: old.r, dup: true }; const o = applyAction(s0, a, c); o.s.recent.push({ a: aid, r: o.r }); if (o.s.recent.length > 40) o.s.recent.shift(); return o; }

// ── 參觀 ──
export function visitView(s: Save) { return { v: 1 as const, seed: s.seed, name: s.name, look: s.look, zones: s.zones, lobby: s.lobby, halls: s.halls.filter(h => h.got >= h.need), tanks: s.tanks.filter(t => t.got >= t.need).map(t => ({ ...t, feed: 0, wipe: 0, water: 0, chest: 0 })), props: s.props, fish: s.fish.filter(f => f.tank).map(f => ({ k: f.k, sp: f.sp, alt: f.alt, size: f.size, tank: f.tank, min: Math.min(GROW[1], Math.round(f.min)), love: Math.round(f.love), name: f.name, acc: f.acc, done: f.done })), level: levelOf(s.exp), dex: Object.keys(s.dex).length, season: s.opt.season, tz: s.opt.tz }; }
export type VisitView = ReturnType<typeof visitView>;
const arr = (x: unknown, n: number): any[] => Array.isArray(x) ? x.slice(0, n) : no('資料不正確');
/** 已經蓋好的就是蓋好了，之後調整建造時間也不會變回施工中 */
const ready = (o: any, need: number) => ({ need, got: Number(o.need) >= 0 && Number(o.got) >= Number(o.need) ? Math.max(need, num(o.got, 0, 999)) : num(o.got, 0, 999) });
const fixTank = (t: any): Tank => { if (!has(TANKS, t?.kind) || !has(SUBS, t.sub)) no('魚缸資料不正確'); const b: Tank = { ...newTank(int(t.k, 1, 1e9), t.kind, int(t.x, -99, 99), int(t.z, -99, 99), int(t.r, 0, 3) as 0, 'fresh'), w: t.w === 's' ? 's' : 'f', T: int(t.T, 1, 32), sub: t.sub, dim: !!t.dim, name: clean(t.name, 12), sand: sandOk(t.sand) ? t.sand : '', ...ready(t, t.k === 2 ? 1 : TANKS[t.kind as TankKind].min), sc: num(t.sc, 0, 60), ...(t.v === 2 ? { v: 2 as const, ...(t.pd !== undefined ? { pd: num(t.pd, 0, TANKS[t.kind as TankKind].coins) } : {}) } : {}) }; b.dec = arr(t.dec, TANKS[b.kind].dec).filter(d => has(DECOR, d?.id)).map(d => ({ k: int(d.k, 1, 1e9), ...place(b, d.id, d) })); return b; };
const fixFish = (f: any): Fish => { if (!has(SP, f?.sp)) no('生物資料不正確'); return { k: int(f.k, 1, 1e9), sp: f.sp, alt: f.alt ? 1 : 0, size: f.size > 0 ? 1 : f.size < 0 ? -1 : 0, tank: f.tank === null ? null : int(f.tank, 1, 1e9), min: num(f.min, 0, 1e6), love: num(f.love, 0, 1e6), name: clean(f.name, 10), born: num(f.born ?? 0, 0, 1e15), acc: f.acc ? 1 : 0, done: arr(f.done ?? [], 3).filter(x => ['home', 'grow', 'bond'].includes(x)), n: { pet: num(f.n?.pet ?? 0, 0, 1e6), photo: num(f.n?.photo ?? 0, 0, 1e6), feed: num(f.n?.feed ?? 0, 0, 1e6), foc: num(f.n?.foc ?? 0, 0, 1e6) }, at: { pet: num(f.at?.pet ?? 0, 0, 1e15), photo: num(f.at?.photo ?? 0, 0, 1e15) }, good: 0, ...(f.twin ? { twin: 1 as const } : {}) }; };
const fixHall = (h: any): Hall => { if (!has(HALLS, h?.kind) || !has(WALLS, h.wall) || !has(FLOORS, h.floor)) no('展廳資料不正確'); return { k: int(h.k, 1, 1e9), kind: h.kind, x: int(h.x, -99, 99), z: int(h.z, -99, 99), r: h.r ? 1 : 0, zone: has(ZONE, h.zone) ? h.zone : null, wall: h.wall, floor: h.floor, ...ready(h, h.k === 1 ? 0 : HALLS[h.kind as HallKind].min), ...(h.v === 2 ? { v: 2 as const, ...(h.pd !== undefined ? { pd: num(h.pd, 0, HALLS[h.kind as HallKind].coins) } : {}) } : {}) }; };
/** 參觀連結是別人給的資料，全部重新檢查過才使用 */
export function readVisit(x: any): VisitView { if (!x || x.v !== 1) no('參觀連結不完整'); const lk = x.look ?? {}, b = newSave0(); const s: Save = { ...b, seed: int(x.seed ?? 1, 0, 1e9), name: clean(x.name, 10) || '水族館', look: { ...b.look, skin: SKINS.includes(lk.skin) ? lk.skin : b.look.skin, hair: HAIRS.some(h => h.id === lk.hair) ? lk.hair : b.look.hair, hairColor: HAIR_COLORS.includes(lk.hairColor) ? lk.hairColor : b.look.hairColor, outfit: OUTFITS.some(o => o.id === lk.outfit) ? lk.outfit : b.look.outfit, suit: int(lk.suit ?? 0, 0, 4) }, zones: arr(x.zones, 8).filter(z => has(ZONE, z)), lobby: { wall: has(WALLS, x.lobby?.wall) ? x.lobby.wall : 'wave', floor: has(FLOORS, x.lobby?.floor) ? x.lobby.floor : 'check' }, halls: arr(x.halls, 40).map(fixHall), tanks: arr(x.tanks, 40).map(fixTank), props: arr(x.props, 120).filter(p => has(PROP, p?.id)).map(p => ({ k: int(p.k, 1, 1e9), id: p.id, x: int(p.x, -99, 99), z: int(p.z, -99, 99), r: int(p.r, 0, 3) })), fish: arr(x.fish, 400).map(fixFish) }; return { ...visitView(s), level: int(x.level ?? 1, 1, 999), dex: int(x.dex ?? 0, 0, 999), season: ['month', 'spring', 'summer', 'autumn', 'winter'].includes(x.season) ? x.season : 'month', tz: int(x.tz ?? 480, -840, 840) }; }
import { newSave } from './state';
const newSave0 = () => newSave(0, 1);
export function importSave(x: any, now: number): Save {
  if (!x || x.v !== 1 || !Array.isArray(x.tanks) || !Array.isArray(x.halls) || !Array.isArray(x.fish)) no('進度格式不正確'); if (JSON.stringify(x).length > 900000) no('進度檔過大'); const b = newSave(now, 1), s: Save = { ...b, ...structuredClone(x), recent: [] };
  for (const k of ['coins', 'mats', 'exp', 'tix', 'quest', 'tut', 'seed', 'k'] as const) s[k] = Math.floor(num(s[k], 0, k === 'seed' || k === 'k' ? 1e9 : k === 'tix' ? 8 : 9999999));
  s.name = clean(s.name, 10); s.zones = arr(s.zones, 8).filter((z, i, a) => has(ZONE, z) && a.indexOf(z) === i); s.halls = arr(s.halls, 40).map(fixHall); s.tanks = arr(s.tanks, 40).map((t, i) => ({ ...fixTank(t), ...Object.fromEntries((['feed', 'wipe', 'water'] as const).map(k => [k, Math.min(now, num(x.tanks[i][k] ?? 0, 0, 1e15))])), chest: Math.min(dayOf(now, 840), num(x.tanks[i].chest ?? 0, 0, 1e7)) })); s.fish = arr(s.fish, 700).map(fixFish); tidy(s);
  s.eggs = arr(s.eggs, 12).filter(e => has(SP, e?.sp)).map(e => ({ k: int(e.k, 1, 1e9), z: SP[e.sp].z, t: SP[e.sp].t, sp: e.sp, got: num(e.got, 0, 999), need: HATCH.min[SP[e.sp].t] })); const R = s.res; s.res = R && has(RESCUE, R.sp) ? { k: int(R.k, 1, 1e9), sp: R.sp, got: num(R.got, 0, RESCUE[R.sp].min), need: RESCUE[R.sp].min } : null; s.bag = Object.fromEntries(Object.entries(s.bag ?? {}).filter(([k, n]) => (has(DECOR, k) || has(PROP, k)) && Number(n) > 0).map(([k, n]) => [k, int(n, 1, 9999)])); s.dex = Object.fromEntries(Object.entries(s.dex ?? {}).filter(([k]) => has(SP, k))); s.look = { ...b.look, ...s.look }; s.stats = { ...b.stats, ...s.stats }; s.opt = { ...b.opt, ...s.opt }; s.pity = { ...b.pity, ...s.pity };
  if (s.wh) { const w = s.wh, H = w.hold; s.wh = { n: int(w.n ?? 0, 0, 1e6), ev: EVENTS.filter(e => arr(w.ev, 9).includes(e)), got: Object.fromEntries(Object.entries(w.got ?? {}).filter(([k]) => has(WHALE, k)).map(([k, n]) => [k, int(n, 0, 9999)])), ...(H && Number(H.end) < now + 900001 ? { hold: { n: int(H.n, 0, 1e6), end: Number(H.end) } } : {}) }; }
  if (s.focus) { s.focus.start = Math.min(s.focus.start, now); if (s.focus.try && !s.stats.sessions) s.focus.dur = TRY; else { delete s.focus.try; s.focus.dur = Math.max(1, Math.min(120, s.focus.dur)); } } s.jar = { at: Math.min(now, Number(s.jar?.at) || now) }; if (!(s.day?.d <= dayOf(now, s.opt.tz))) s.day = b.day; s.k = Math.max(s.k, 1 + Math.max(2, ...s.halls.map(h => h.k), ...s.tanks.map(t => Math.max(t.k, ...t.dec.map(d => d.k))), ...s.fish.map(f => f.k), ...s.eggs.map(e => e.k), s.res?.k ?? 0, ...s.props.map(p => p.k))); return s;
}
export { pool, autoSpot, doors, lanes, rooms, hit };
