// Made by Claude — 一個缸的形狀：沙的高低、造景的位置，提供給生物避開或攀爬
import * as THREE from 'three';
import { DECOR, TANKS, TankKind } from '../data/world';
import { SX, SZ, unsand } from '../engine/state';
import type { Dec } from '../engine/state';
export { TANKS };
export interface Rock { x: number; z: number; r: number; top: number; y: number }
const SOFT = new Set(['plant', 'float', 'moss', 'grass', 'anemone', 'leaf']);
const HARD = (id: string) => !DECOR[id].tags.some(t => t === 'float' || t === 'plant' && !['mosslog', 'mossball'].includes(id) || t === 'grass') && !['leaves', 'pebbles', 'shells', 'carpet', 'anemone'].includes(id);
/** 沙最高有多厚 */
export const sandMax = (kind: TankKind) => Math.max(Math.min(.42, TANKS[kind].ih * .36), TANKS[kind].ih * .1);
export class Tank_ {
  w: number; h: number; d: number; round: boolean; tube: boolean; sand = new Float32Array(SX * SZ); max: number; sandTop = 0; solid: Rock[] = []; perch: Rock[] = [];
  constructor(public kind: TankKind) { const a = TANKS[kind]; this.w = a.iw; this.h = Math.max(a.ih * .94, a.ih - .14); this.d = a.id; this.round = !!a.round; this.tube = kind === 'tunnel'; this.max = sandMax(kind); }
  setSand(t: string) { const a = unsand(t); for (let i = 0; i < a.length; i++) this.sand[i] = a[i] * this.max; let s = 0; for (const v of this.sand) s += v; this.sandTop = s / this.sand.length; }
  setDecor(l: Dec[]) { this.solid = []; this.perch = []; for (const d of l) { const D = DECOR[d.id]; if (!D) continue; const q = { x: d.x, z: d.z, r: D.r * d.s, top: d.y + D.h * d.s, y: d.y }; if (HARD(d.id)) this.solid.push(q); if (!D.tags.includes('float')) this.perch.push(q); } }
  /** 沙面高度 */
  ground(x: number, z: number) { const u = Math.max(0, Math.min(SX - 1.001, (x / this.w + .5) * (SX - 1))), v = Math.max(0, Math.min(SZ - 1.001, (z / this.d + .5) * (SZ - 1))), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, S = this.sand, k = j * SX + i; return (S[k] * (1 - a) + S[k + 1] * a) * (1 - b) + (S[k + SX] * (1 - a) + S[k + SX + 1] * a) * b; }
  /** 可以爬上造景的高度：中間高、外圍順著滑下來 */
  climb(x: number, z: number) { let g = this.ground(x, z); for (const p of this.perch) { const e = Math.hypot(x - p.x, z - p.z) / (p.r * 1.05); if (e < 1) g = Math.max(g, p.y + (p.top - p.y) * .82 * (1 - e * e)); } return Math.min(g, this.h * .85); }
  clamp(p: THREE.Vector3, m: number) { if (this.round) { const R = Math.max(.05, this.w / 2 - m), l = Math.hypot(p.x, p.z); if (l > R) { p.x *= R / l; p.z *= R / l; } } else { const a = Math.max(.04, this.w / 2 - m), b = Math.max(.04, this.d / 2 - Math.min(m, this.d * .4)); p.x = Math.max(-a, Math.min(a, p.x)); p.z = Math.max(-b, Math.min(b, p.z)); } if (this.tube && Math.abs(p.z) < .74 + m * .5 && p.y < 1.25) { p.z = (p.z < 0 ? -1 : 1) * Math.min(this.d / 2 - .1, .74 + m * .5); } }
  rnd(m: number): [number, number] { const p = new THREE.Vector3((Math.random() - .5) * this.w, 0, (Math.random() - .5) * this.d); this.clamp(p, m); return [p.x, p.z]; }
  oval(a: number, m: number, k: number): [number, number] { return [Math.cos(a) * Math.max(.05, this.w / 2 - m) * k, Math.sin(a) * Math.max(.05, this.d / 2 - Math.min(m, this.d * .36)) * k]; }
  mid([a, b]: [number, number]) { return a + (b - a) * (.2 + Math.random() * .6); }
}
void SOFT;
