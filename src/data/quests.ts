// 站長貓的委託（主線）與每日小心願
import type { Save } from '../engine/state';
import { comfort, heartOf, stageOf } from '../engine/state';
import { TANKS } from './world'; import { RESCUES } from './species';
export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export interface Quest { n: string; d: string; goal: number; p: (s: Save) => number; coins: number; mats: number; tix?: number; get?: Record<string, number> }
const built = (s: Save) => s.tanks.filter(t => t.got >= t.need), five = (s: Save, n: number) => s.fish.filter(f => comfort(s, f, s.tanks.find(t => t.k === f.tank)).n >= n).length;
export const QUESTS: Quest[] = [
  { n: '第一次專注', d: '完成一次 15 分鐘以上的專注，拿到開館資金。', goal: 1, p: s => +(s.stats.best >= 15), coins: 80, mats: 20 },
  { n: '小小造景師', d: '在魚缸裡放 6 件以上的造景。', goal: 6, p: s => Math.max(0, ...s.tanks.map(t => t.dec.length)), coins: 60, mats: 10, get: { anubias: 2 } },
  { n: '第二個家', d: '再蓋好一個魚缸。', goal: 2, p: s => built(s).length, coins: 100, mats: 25 },
  { n: '熱鬧起來了', d: '館裡住進 4 隻生物。', goal: 4, p: s => s.fish.filter(f => f.tank).length, coins: 100, mats: 20 },
  { n: '舒服的家', d: '讓一隻生物的家達到四顆星。', goal: 1, p: s => five(s, 4), coins: 100, mats: 20 },
  { n: '擴島計畫', d: '把島往海上擴建一塊新的地。', goal: 1, p: s => s.halls.filter(h => h.k !== 1 && h.got >= h.need).length, coins: 120, mats: 40 },
  { n: '下一片海', d: '累積專注 150 分鐘，海港鎮就會送來一張展區券。', goal: 150, p: s => s.stats.min, coins: 100, mats: 30, tix: 1 },
  { n: '會打招呼的魚', d: '和一隻生物培養到三顆愛心。', goal: 3, p: s => Math.max(0, ...s.fish.map(f => heartOf(f.love))), coins: 120, mats: 20 },
  { n: '長大了！', d: '陪一隻生物長成大人。', goal: 1, p: s => s.fish.filter(f => stageOf(f.min) === 2).length, coins: 120, mats: 30 },
  { n: '圖鑑收藏家', d: '認識 10 種生物。', goal: 10, p: s => Object.keys(s.dex).length, coins: 160, mats: 30, get: { diver: 1 } },
  { n: '大一點的缸', d: '蓋好長型缸、圓柱缸或和風水池。', goal: 1, p: s => built(s).filter(t => TANKS[t.kind].room >= 2).length, coins: 160, mats: 50 },
  { n: '兩座展區', d: '開放兩個不同的展區。', goal: 2, p: s => s.zones.length, coins: 150, mats: 40 },
  { n: '五星級的家', d: '讓三隻生物的家達到五顆星。', goal: 3, p: s => five(s, 5), coins: 200, mats: 40 },
  { n: '寬闊的海', d: '累積專注 500 分鐘，再拿一張展區券。', goal: 500, p: s => s.stats.min, coins: 200, mats: 60, tix: 1 },
  { n: '全景水槽', d: '蓋好全景大水槽、通天圓塔、海底隧道或更大的水槽。', goal: 1, p: s => built(s).filter(t => ['pano', 'tower', 'tunnel', 'giant', 'mega', 'kuro'].includes(t.kind)).length, coins: 300, mats: 80 },
  { n: '海洋博士', d: '認識 25 種生物。', goal: 25, p: s => Object.keys(s.dex).length, coins: 300, mats: 80, get: { submarine: 1 } },
  { n: '更遠的海', d: '累積專注 1000 分鐘，再拿一張展區券。', goal: 1000, p: s => s.stats.min, coins: 300, mats: 100, tix: 1 },
  { n: '泡泡水族館', d: '認識 45 種生物，成為海港鎮的驕傲。', goal: 45, p: s => Object.keys(s.dex).length, coins: 600, mats: 150, get: { kittystatue: 2 } },
  { n: '流冰來了', d: '累積專注 1500 分鐘，再拿一張展區券。', goal: 1500, p: s => s.stats.min, coins: 400, mats: 120, tix: 1 },
  { n: '山澗與大河', d: '累積專注 2000 分鐘，再拿一張展區券。', goal: 2000, p: s => s.stats.min, coins: 400, mats: 120, tix: 1 },
  { n: '每一片水', d: '累積專注 2600 分鐘，拿到最後一張展區券。', goal: 2600, p: s => s.stats.min, coins: 500, mats: 150, tix: 1 },
  { n: '救援中心', d: '認識 5 種從救援任務來的夥伴。', goal: 5, p: s => RESCUES.filter(r => s.dex[r.id]).length, coins: 500, mats: 150 },
  { n: '生命的圖鑑', d: '認識 100 種生物。', goal: 100, p: s => Object.keys(s.dex).length, coins: 1000, mats: 300, get: { kittystatue: 1 } },
];
export const DAILY: { id: 'feed' | 'wipe' | 'pet' | 'photo' | 'min' | 'draw' | 'decor'; n: string; goal: number; coins: number }[] = [
  { id: 'min', n: '專注 25 分鐘', goal: 25, coins: 30 }, { id: 'min', n: '專注 50 分鐘', goal: 50, coins: 50 }, { id: 'feed', n: '餵 2 個缸吃飯', goal: 2, coins: 20 }, { id: 'wipe', n: '擦亮 1 面玻璃', goal: 1, coins: 20 }, { id: 'pet', n: '摸摸 2 隻生物', goal: 2, coins: 20 }, { id: 'photo', n: '拍 1 張照片', goal: 1, coins: 20 }, { id: 'decor', n: '擺 2 件造景', goal: 2, coins: 20 },
];
/** 每天固定有一個專注心願，加上兩個小事 */
export const dailyOf = (d: number, seed: number) => { const a = (d * 7 + seed) % 2, b = 2 + (d * 3 + seed) % 5, c = 2 + (b - 2 + 1 + (d + seed) % 4) % 5; return [a, b, c]; };
