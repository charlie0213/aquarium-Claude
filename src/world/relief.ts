// 造景的立體形狀：哪裡是實心的、表面多高。生物用它繞開、爬上去，不會穿進石頭裡
import { RELIEF } from '../data/relief';
import { REACH } from '../data/reach';
export const A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', Y0 = -.1, YR = 1.5;
/** 一件造景：每格的實心段（下、上、下、上…），以模型原本的大小為準 */
export interface Shape3 { nx: number; nz: number; c: number; x0: number; z0: number; at: Uint16Array; seg: Float32Array; stem: Uint8Array; /** 爬得上去的表面，尖刺和細枝不算 */ top: Float32Array; high: number; reach: number }
const made = new Map<string, Shape3 | null>();
export function shapeOf(id: string): Shape3 | null {
  let r = made.get(id); if (r !== undefined) return r; const q = RELIEF[id]; if (!q) { made.set(id, null); return null; } const [nx, nz, c] = q, s = q[3].replace(/-(.)/g, (_, k) => 'A'.repeat(A64.indexOf(k))), n = nx * nz, at = new Uint16Array(n + 1), stem = new Uint8Array(n), seg: number[] = []; let p = 0; const num = () => { const v = A64.indexOf(s[p]) * 64 + A64.indexOf(s[p + 1]); p += 2; return Y0 + v / 4095 * YR; };
  for (let i = 0; i < n; i++) { const k = A64.indexOf(s[p++]); at[i] = seg.length; stem[i] = k >> 3; for (let j = 0; j < (k & 7); j++) seg.push(num(), num()); } at[n] = seg.length;
  /* 從沙面連上來的那一段的頂端，再把一格寬的尖刺磨掉 */ const f = Float32Array.from({ length: n }, (_, i) => at[i + 1] > at[i] && seg[at[i]] < .05 ? Math.max(0, seg[at[i] + 1]) : 0), pass = (a: Float32Array, g: (...v: number[]) => number) => a.map((_, i) => { const x = i % nx, z = Math.floor(i / nx); let v = a[i]; for (const [u, w] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + u, Z = z + w; v = g(v, X < 0 || Z < 0 || X >= nx || Z >= nz ? 0 : a[Z * nx + X]); } return v; }), top = pass(pass(f, Math.min), Math.max), R = REACH[id];
  r = { nx, nz, c, x0: R[0], z0: R[2], at, seg: new Float32Array(seg), stem, top, high: seg.reduce((a, v) => Math.max(a, v), 0), reach: Math.hypot(Math.max(-R[0], R[1]), Math.max(-R[2], R[3])) }; made.set(id, r); return r;
}
/** 擺進缸裡的一件造景 */
export interface Put { S: Shape3; x: number; y: number; z: number; c: number; n: number; s: number; R: number }
/** 缸裡所有造景的實心部分；用格子先找附近的，造景再多也不會變慢 */
export class Relief {
  private box: Put[][] = []; private nx = 1; private nz = 1; private C = .5; count = 0; constructor(private w: number, private d: number) { }
  set(l: { id: string; x: number; y: number; z: number; r: number; s: number }[]) {
    this.nx = Math.ceil(this.w / this.C) + 1; this.nz = Math.ceil(this.d / this.C) + 1; this.box = Array.from({ length: this.nx * this.nz }, () => []); this.count = 0;
    for (const d of l) { const S = shapeOf(d.id); if (!S) continue; const a = d.r * Math.PI / 180, p: Put = { S, x: d.x, y: d.y, z: d.z, c: Math.cos(a), n: Math.sin(a), s: d.s, R: S.reach * d.s }; this.count++; const [i0, j0] = this.ij(d.x - p.R, d.z - p.R), [i1, j1] = this.ij(d.x + p.R, d.z + p.R); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) this.box[j * this.nx + i].push(p); }
  }
  private ij(x: number, z: number): [number, number] { return [Math.max(0, Math.min(this.nx - 1, Math.floor((x + this.w / 2) / this.C))), Math.max(0, Math.min(this.nz - 1, Math.floor((z + this.d / 2) / this.C)))]; }
  private near(x: number, z: number) { if (!this.count) return NONE; const [i, j] = this.ij(x, z); return this.box[j * this.nx + i]; }
  /** 站在這裡的表面高度；高 h 的身體塞不進去、或有尖刺與草莖擋著時是 NaN */
  tread(x: number, z: number, g: number, h: number, climb: boolean): number {
    let top = g; const L = this.near(x, z); for (const p of L) { const X = (x - p.x) / p.s, Z = (z - p.z) / p.s, S = p.S, u = (X * p.c - Z * p.n - S.x0) / S.c - .5, v = (X * p.n + Z * p.c - S.z0) / S.c - .5; if (u < -.5 || v < -.5 || u > S.nx - .5 || v > S.nz - .5) continue; const i = Math.max(0, Math.min(S.nx - 2, Math.floor(u))), j = Math.max(0, Math.min(S.nz - 2, Math.floor(v))), a = Math.max(0, Math.min(1, u - i)), b = Math.max(0, Math.min(1, v - j)), k = j * S.nx + i, T = S.top, t = (T[k] * (1 - a) + T[k + 1] * a) * (1 - b) + (T[k + S.nx] * (1 - a) + T[k + S.nx + 1] * a) * b; if (t > 0) top = Math.max(top, p.y + t * p.s); }
    for (const p of L) { const k = cell(p, x, z); if (k < 0) continue; const S = p.S; if (!climb && S.stem[k]) return NaN; for (let q = S.at[k]; q < S.at[k + 1]; q += 2) { const lo = p.y + S.seg[q] * p.s, hi = p.y + S.seg[q + 1] * p.s; if (hi > top + .012 + h * .16 && lo < top + h) return NaN; } }
    return top;
  }
  /** 這一點是不是在石頭裡；ry 是身體的半高。回傳最近的出路：往上、往下各要移多少（不行就是無限大） */
  hit(x: number, y: number, z: number, ry: number): [number, number] | null { let up = 0, dn = 0; for (const p of this.near(x, z)) { const k = cell(p, x, z); if (k < 0) continue; const S = p.S; for (let q = S.at[k]; q < S.at[k + 1]; q += 2) { const lo = p.y + S.seg[q] * p.s, hi = p.y + S.seg[q + 1] * p.s; if (hi <= y - ry || lo >= y + ry) continue; up = Math.max(up, hi + ry - y); dn = Math.max(dn, y + ry - lo); } } return up || dn ? [up, dn] : null; }
  /** 這一點上面最高的表面：飼料會落在石頭上 */
  roof(x: number, z: number, g: number) { for (const p of this.near(x, z)) { const k = cell(p, x, z); if (k >= 0 && p.S.at[k + 1] > p.S.at[k]) g = Math.max(g, p.y + p.S.seg[p.S.at[k + 1] - 1] * p.s); } return g; }
}
const NONE: Put[] = [], cell = (p: Put, x: number, z: number) => { const X = (x - p.x) / p.s, Z = (z - p.z) / p.s, S = p.S, i = Math.floor((X * p.c - Z * p.n - S.x0) / S.c), j = Math.floor((X * p.n + Z * p.c - S.z0) / S.c); return i < 0 || j < 0 || i >= S.nx || j >= S.nz ? -1 : j * S.nx + i; };
