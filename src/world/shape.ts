// 一個缸的形狀：沙的高低、造景的位置，提供給生物避開或攀爬
import * as THREE from 'three';
import { DECOR, TANKS, TankKind } from '../data/world';
import { REACH } from '../data/reach';
import { Relief } from './relief';
import { SX, SZ, unsand } from '../engine/state';
import type { Dec } from '../engine/state';
export { TANKS };
export interface Rock { x: number; z: number; r: number; top: number; y: number }
const SOFT = new Set(['plant', 'float', 'moss', 'grass', 'anemone', 'leaf']);
const HARD = (id: string) => !DECOR[id].tags.some(t => t === 'float' || t === 'plant' && !['mosslog', 'mossball', 'mudflat'].includes(id) || t === 'grass') && !['leaves', 'pebbles', 'shells', 'carpet', 'anemone'].includes(id);
/** 葉子柔軟的水草：碰到玻璃和水面會彎，不會穿出去 */
export const BENDY = (id: string) => DECOR[id].tags.some(t => t === 'plant' || t === 'grass') && !DECOR[id].tags.some(t => t === 'float' || t === 'moss' || t === 'land');
/** 沙最高有多厚 */
export const sandMax = (kind: TankKind) => Math.max(Math.min(.42, TANKS[kind].ih * .36), TANKS[kind].ih * .1);
export class Tank_ {
  w: number; h: number; d: number; round: boolean; tube: boolean; sand = new Float32Array(SX * SZ); max: number; sandTop = 0; solid: Rock[] = []; perch: Rock[] = []; /** 柔軟的草與海葵：小蝦直接攀在葉子之間 */ private soft: Rock[] = []; /** 造景真正的形狀 */ rel: Relief; ver = 0;
  constructor(public kind: TankKind) { const a = TANKS[kind]; this.w = a.iw; this.h = Math.max(a.ih * .94, a.ih - .14); this.d = a.id; this.round = !!a.round; this.tube = kind === 'tunnel'; this.max = sandMax(kind); this.rel = new Relief(this.w, this.d); }
  setSand(t: string) { const a = unsand(t); for (let i = 0; i < a.length; i++) this.sand[i] = a[i] * this.max; let s = 0; for (const v of this.sand) s += v; this.sandTop = s / this.sand.length; }
  setDecor(l: Dec[]) { this.ver++; this.rel.set(l); this.solid = []; this.perch = []; this.soft = []; for (const d of l) { const D = DECOR[d.id]; if (!D) continue; const q = { x: d.x, z: d.z, r: D.r * d.s, top: d.y + D.h * d.s, y: d.y }; if (HARD(d.id)) this.solid.push(q); if (!D.tags.includes('float')) this.perch.push(q); if (D.tags.some(t => SOFT.has(t)) && !D.tags.some(t => t === 'float' || t === 'land')) this.soft.push(q); } }
  /** 沙面高度 */
  ground(x: number, z: number) { const u = Math.max(0, Math.min(SX - 1.001, (x / this.w + .5) * (SX - 1))), v = Math.max(0, Math.min(SZ - 1.001, (z / this.d + .5) * (SZ - 1))), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, S = this.sand, k = j * SX + i; return (S[k] * (1 - a) + S[k + 1] * a) * (1 - b) + (S[k + SX] * (1 - a) + S[k + SX + 1] * a) * b; }
  /** 可以爬上造景的高度：中間高、外圍順著滑下來 */
  climb(x: number, z: number) { let g = this.ground(x, z); for (const p of this.perch) { const e = Math.hypot(x - p.x, z - p.z) / (p.r * 1.05); if (e < 1) g = Math.max(g, p.y + (p.top - p.y) * .82 * (1 - e * e)); } return Math.min(g, this.h * .85); }
  /** 走路的動物站在這裡的高度；太窄、有東西擋住時是 NaN */
  tread(x: number, z: number, h: number, climb: boolean) { let g = this.rel.tread(x, z, this.ground(x, z), h, climb); if (climb && g === g) { for (const p of this.soft) { const e = Math.hypot(x - p.x, z - p.z) / (p.r * 1.05); if (e < 1) g = Math.max(g, p.y + (p.top - p.y) * .82 * (1 - e * e)); } if (g > this.h * .85) return NaN; } return g; }
  clamp(p: THREE.Vector3, m: number) { if (this.round) { const R = Math.max(.05, this.w / 2 - m), l = Math.hypot(p.x, p.z); if (l > R) { p.x *= R / l; p.z *= R / l; } } else { const a = Math.max(.04, this.w / 2 - m), b = Math.max(.04, this.d / 2 - Math.min(m, this.d * .4)); p.x = Math.max(-a, Math.min(a, p.x)); p.z = Math.max(-b, Math.min(b, p.z)); } if (this.tube && Math.abs(p.z) < .74 + m * .5 && p.y < 1.25) { p.z = (p.z < 0 ? -1 : 1) * Math.min(this.d / 2 - .1, .74 + m * .5); } }
  /** 依模型真正的大小，把造景留在玻璃裡面；水草的葉子會彎，所以可以靠近一點 */
  fit(d: Pick<Dec, 'id' | 'x' | 'z' | 'r' | 's'>): [number, number] {
    const q = REACH[d.id] ?? [-.1, .1, -.1, .1], k = d.s * (BENDY(d.id) ? .4 : 1), c = Math.cos(d.r * Math.PI / 180), s = Math.sin(d.r * Math.PI / 180), E = .02; let x0 = 9, x1 = -9, z0 = 9, z1 = -9, R = 0;
    for (const a of [q[0], q[1]]) for (const b of [q[2], q[3]]) { const x = (a * c + b * s) * k, z = (-a * s + b * c) * k; x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); R = Math.max(R, Math.abs(a), Math.abs(b)); }
    if (this.round) { const m = Math.max(0, this.w / 2 - R * k * 1.08 - E), l = Math.hypot(d.x, d.z); return l > m ? [d.x * m / l, d.z * m / l] : [d.x, d.z]; }
    const to = (v: number, lo: number, hi: number) => lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, v)); const x = to(d.x, -this.w / 2 + E - x0, this.w / 2 - E - x1); let z = to(d.z, -this.d / 2 + E - z0, this.d / 2 - E - z1);
    if (this.tube) { const h = Math.max(-z0, z1); if (Math.abs(z) < .74 + h) z = (z < 0 ? -1 : 1) * Math.min(this.d / 2 - E - h, .74 + h); } return [x, z];
  }
  rnd(m: number): [number, number] { const p = new THREE.Vector3((Math.random() - .5) * this.w, 0, (Math.random() - .5) * this.d); this.clamp(p, m); return [p.x, p.z]; }
  oval(a: number, m: number, k: number): [number, number] { return [Math.cos(a) * Math.max(.05, this.w / 2 - m) * k, Math.sin(a) * Math.max(.05, this.d / 2 - Math.min(m, this.d * .36)) * k]; }
  mid([a, b]: [number, number]) { return a + (b - a) * (.2 + Math.random() * .6); }
}
