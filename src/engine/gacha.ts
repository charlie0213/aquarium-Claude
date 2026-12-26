// Made by Claude — 扭蛋與孵化的機率；遊戲中顯示的數字都從這裡算
import { GACHA, HATCH } from '../data/world';
import { RESCUE, SP, SPECIES, Species, ZoneId } from '../data/species';
import { TANKS } from '../data/world';
import { homesOf, levelOf, type Egg, type Save } from './state';
export const pool = (zones: ZoneId[], t: number): Species[] => SPECIES.filter(x => zones.includes(x.z) && x.t === t && !RESCUE[x.id]);
const pick = <T>(a: T[], r: number) => a[Math.min(a.length - 1, Math.floor(r * a.length))];
/** 蓋得出牠的家的最低館長等級 */
export const homeLv = (p: Species) => Math.min(...homesOf(p).map(k => TANKS[k].lv));
/** 同一個稀有度裡：還沒認識的生物比較容易出現（三倍）；等級還差兩級以上才蓋得出家的大魚先少出現（十分之一） */
const choose = (s: Save, l: Species[], rng: () => number) => { const lv = levelOf(s.exp), w = l.map(x => s.dex[x.id] || s.eggs.some(e => e.sp === x.id) ? 1 : 3).map((v, i) => homeLv(l[i]) > lv + 1 ? v * .1 : v), n = w.reduce((a, b) => a + b, 0); let r = rng() * n; for (let i = 0; i < l.length; i++) if ((r -= w[i]) < 0) return l[i]; return l[l.length - 1]; };
export function draw(s: Save, rng: () => number): { t: 0 | 1 | 2 | 3; sp: Species; sure: boolean } {
  let r = rng(), t = 3 as 0 | 1 | 2 | 3, sure = false; const q = GACHA.rates; for (let i = 0; i < 4; i++) if ((r -= q[i]) < 0) { t = i as 0; break; }
  if (t < 2 && s.pity.r >= GACHA.pityRare - 1) { t = 2; sure = true; } else if (t < 1 && s.pity.s >= GACHA.pitySpecial - 1) { t = 1; sure = true; }
  if (!pool(s.zones, t).length) t = 2;
  s.pity.r = t >= 2 ? 0 : s.pity.r + 1; s.pity.s = t >= 1 ? 0 : s.pity.s + 1; return { t, sp: choose(s, pool(s.zones, t), rng), sure };
}
export interface Hatched { sp: string; from: number; up: boolean; alt: boolean; twin: boolean; size: -1 | 0 | 1; sure: boolean }
export function hatch(s: Save, e: Egg, rng: () => number): Hatched {
  const o: Hatched = { sp: e.sp, from: e.t, up: false, alt: false, twin: false, size: 0, sure: false };
  if (e.t < 3 && rng() < HATCH.up[e.t]) { const l = pool([e.z], e.t + 1); if (l.length) { o.up = true; o.sp = choose(s, l, rng).id; } }
  /* 只有真的存在別種色型的生物才會出現異色 */ const can = !!SP[o.sp].alt; if (rng() < HATCH.alt && can) o.alt = true; if (rng() < HATCH.twin) o.twin = true; if (rng() < HATCH.size) o.size = rng() < .5 ? 1 : -1;
  if (o.up || o.alt || o.twin || o.size) s.pity.h = 0; else if (s.pity.h >= HATCH.pity - 1) { o.sure = true; const k = pick(can ? ['alt', 'twin', 'big', 'mini'] : ['twin', 'big', 'mini'], rng()); if (k === 'alt') o.alt = true; else if (k === 'twin') o.twin = true; else o.size = k === 'big' ? 1 : -1; s.pity.h = 0; } else s.pity.h++;
  return o;
}
/** 一次扭蛋最後得到幻之生物的機率（含孵化升級，不計保底） */
export const phantomRate = () => GACHA.rates[3] + GACHA.rates[2] * HATCH.up[2];
