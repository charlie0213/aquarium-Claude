// 島上走路：哪裡走得過去、怎麼繞過魚缸與家具
import type { Rect, Room, Save } from '../engine/state';
import { FIXES, fixAt, fixRect, inRoom, propRect, tankRect } from '../engine/state';
import { TANKS } from '../data/world';
import type { Box } from './rig';
import { Isle, WALK } from './isle';
const G = .4;
export class Nav {
  rs: Room[] = []; private isle!: Isle; solid: Rect[] = []; boxes: Box[] = []; x0 = 0; z0 = 0; w = 0; h = 0; private grid = new Uint8Array(0); ver = 0;
  sync(s: Pick<Save, 'tanks' | 'props' | 'fix'>, isle: Isle, posts: Rect[]) {
    this.ver++; this.isle = isle; this.rs = isle.rs.filter(r => r.ready); this.solid = []; this.boxes = []; this.solid.push(...posts); const put = (r: Rect, h: number, y0 = 0) => { this.solid.push(r); this.boxes.push({ x0: r.x, z0: r.z, x1: r.x + r.w, z1: r.z + r.d, y0, y1: h }); };
    for (const t of s.tanks) { const a = TANKS[t.kind], r = tankRect(t), cx = r.x + r.w / 2, cz = r.z + r.d / 2, v = t.r % 2, w = a.iw + .22, d = a.id + .22, H = a.base + a.ih; if (t.kind === 'tunnel') { const e = d / 2 - .68; for (const q of [-1, 1]) { const m = q * (.68 + e / 2); put(v ? { x: cx + m - e / 2, z: cz - w / 2, w: e, d: w } : { x: cx - w / 2, z: cz + m - e / 2, w, d: e }, H); } } else put(v ? { x: cx - d / 2, z: cz - w / 2, w: d, d: w } : { x: cx - w / 2, z: cz - d / 2, w, d }, H); }
    for (const p of s.props) { const r = propRect(p); put({ x: r.x + .14, z: r.z + .14, w: r.w - .28, d: r.d - .28 }, .9); } for (const f of FIXES) { const p = fixAt(s, f.id), r = fixRect(p), v = p.r % 2; put({ x: r.x + (v ? 0 : .1), z: r.z + (v ? .1 : 0), w: r.w - (v ? 0 : .2), d: r.d - (v ? .2 : 0) }, f.id === 'desk' ? 2.1 : 1.7); }
    const B = isle.b, x0 = this.x0 = B.x - WALK, z0 = this.z0 = B.z - WALK, x1 = B.x + B.w + WALK, z1 = B.z + B.d + WALK; this.w = Math.ceil((x1 - x0) / G); this.h = Math.ceil((z1 - z0) / G); this.grid = new Uint8Array(this.w * this.h); for (let j = 0; j < this.h; j++) for (let i = 0; i < this.w; i++) this.grid[j * this.w + i] = +this.free(x0 + (i + .5) * G, z0 + (j + .5) * G);
  }
  /** 站得住的地方：草地的邊緣以內 */
  free(x: number, z: number, r = .2) { if (this.isle.at(x, z) > WALK - r) return false; for (const b of this.solid) if (x > b.x - r && x < b.x + b.w + r && z > b.z - r && z < b.z + b.d + r) return false; return true; }
  /** 找最近能站的地方 */
  near(x: number, z: number): [number, number] { if (this.free(x, z)) return [x, z]; for (let R = .15; R < 6; R += .15) for (let a = 0; a < 16; a++) { const p = x + Math.cos(a * Math.PI / 8) * R, q = z + Math.sin(a * Math.PI / 8) * R; if (this.free(p, q)) return [p, q]; } return [2, 3]; }
  rnd(): [number, number] { for (let i = 0; i < 40; i++) { const r = this.rs[Math.floor(Math.random() * this.rs.length)], x = r.x + Math.random() * r.w, z = r.z + Math.random() * r.d; if (inRoom(r, x, z) && this.free(x, z, .3)) return [x, z]; } return [2, 3.2]; }
  private see(a: [number, number], b: [number, number]) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / .1); for (let i = 1; i < n; i++) if (!this.free(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, .19)) return false; return true; }
  path(ax: number, az: number, bx: number, bz: number): [number, number][] | null {
    [ax, az] = this.near(ax, az); [bx, bz] = this.near(bx, bz); if (this.see([ax, az], [bx, bz])) return [[bx, bz]]; const W = this.w, H = this.h, id = (x: number, z: number) => { const i = Math.floor((x - this.x0) / G), j = Math.floor((z - this.z0) / G); let best = -1, bd = 1e9; for (let q = -2; q <= 2; q++) for (let p = -2; p <= 2; p++) { const a = i + p, b = j + q; if (a < 0 || b < 0 || a >= W || b >= H || !this.grid[b * W + a]) continue; const d = Math.hypot(this.x0 + (a + .5) * G - x, this.z0 + (b + .5) * G - z); if (d < bd) { bd = d; best = b * W + a; } } return best; }; const s = id(ax, az), e = id(bx, bz); if (s < 0 || e < 0) return null;
    const g = new Float32Array(W * H).fill(1e9), from = new Int32Array(W * H).fill(-1), heap: [number, number][] = [[0, s]]; g[s] = 0; const hx = e % W, hz = Math.floor(e / W); const push = (v: [number, number]) => { let i = heap.push(v) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } }, pop = () => { const o = heap[0], l = heap.pop()!; if (heap.length) { heap[0] = l; let i = 0; for (;;) { let m = i; for (const c of [i * 2 + 1, i * 2 + 2]) if (c < heap.length && heap[c][0] < heap[m][0]) m = c; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return o; };
    while (heap.length) { const [, c] = pop(); if (c === e) break; const x = c % W, z = Math.floor(c / W); for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) { if (!p && !q) continue; const a = x + p, b = z + q; if (a < 0 || b < 0 || a >= W || b >= H) continue; const n = b * W + a; if (!this.grid[n] || p && q && (!this.grid[z * W + a] || !this.grid[b * W + x])) continue; const v = g[c] + (p && q ? 1.414 : 1); if (v < g[n] - 1e-4) { g[n] = v; from[n] = c; push([v + Math.hypot(a - hx, b - hz), n]); } } } if (from[e] < 0) return null;
    const P: [number, number][] = [[bx, bz]]; for (let c = e; c >= 0; c = from[c]) P.push([this.x0 + (c % W + .5) * G, this.z0 + (Math.floor(c / W) + .5) * G]); P.push([ax, az]); P.reverse(); const o: [number, number][] = []; let i = 0; while (i < P.length - 1) { let j = P.length - 1; while (j > i + 1 && !this.see(P[i], P[j])) j--; o.push(P[j]); i = j; } return o;
  }
}
/** 會走路的角色共用：沿路線前進、轉身、加減速 */
export class Mover {
  x = 2; y = 0; z = 3; ry = Math.PI / 2; v = 0; path: [number, number][] = []; onEnd: (() => void) | null = null; face: number | null = null;
  constructor(public nav: Nav) { }
  go(x: number, z: number, then?: () => void) { const p = this.nav.path(this.x, this.z, x, z); if (!p) return false; this.path = p; this.onEnd = then ?? null; this.face = null; return true; } stop() { this.path = []; this.onEnd = null; }
  follow(dt: number, sp: number) { let want = 0; if (this.path.length) { const [x, z] = this.path[0], dx = x - this.x, dz = z - this.z, d = Math.hypot(dx, dz), last = this.path.length === 1; if (d < (last ? .05 : .16)) { this.path.shift(); if (!this.path.length) { const f = this.onEnd; this.onEnd = null; f?.(); } } else { const a = Math.atan2(dx, dz); this.turn(a, dt, 9); want = sp * (last ? Math.min(1, d / .35 + .25) : 1) * Math.max(.2, Math.cos(Math.atan2(Math.sin(a - this.ry), Math.cos(a - this.ry)))); this.v += (want - this.v) * (1 - Math.exp(-dt * 9)); const s = Math.min(d, this.v * dt); this.x += dx / d * s; this.z += dz / d * s; return; } } if (this.face !== null) this.turn(this.face, dt, 7); this.v += (0 - this.v) * (1 - Math.exp(-dt * 10)); }
  turn(a: number, dt: number, k: number) { this.ry += Math.atan2(Math.sin(a - this.ry), Math.cos(a - this.ry)) * (1 - Math.exp(-dt * k)); }
  /** 搖桿：碰到東西就沿著邊滑；正對著撞上去時，往比較近的那一邊繞過去 */
  steer(ix: number, iz: number, dt: number, sp: number) {
    const l = Math.min(1, Math.hypot(ix, iz)), N = this.nav; if (l > .06) { this.path = []; this.onEnd = null; this.turn(Math.atan2(ix, iz), dt, 11); } this.v += (l * sp - this.v) * (1 - Math.exp(-dt * 10)); if (this.v < .01) return;
    /* 被新擺的東西壓到、或剛從演出回來站得太近：先滑到走得動的地方 */
    if (!N.free(this.x, this.z)) { const [a, b] = N.near(this.x, this.z), d = Math.hypot(a - this.x, b - this.z), k = Math.min(1, Math.max(this.v, 1) * dt * 1.5 / Math.max(d, 1e-3)); this.x += (a - this.x) * k; this.z += (b - this.z) * k; return; }
    const D = this.v * dt, ux = Math.sin(this.ry), uz = Math.cos(this.ry); if (N.free(this.x + ux * D, this.z + uz * D)) { this.x += ux * D; this.z += uz * D; this.side = 0; return; }
    /* 沿著兩個軸滑：斜斜碰到時很順 */
    const okx = Math.abs(ux) > .3 && N.free(this.x + ux * D, this.z), okz = Math.abs(uz) > .3 && N.free(this.x, this.z + uz * D); if (okx) { this.x += ux * D; return; } if (okz) { this.z += uz * D; return; }
    if (l < .06) { this.v *= .5; return; } if (!this.side) this.side = this.round(ux, uz); if (!this.side) { this.v *= .5; return; }
    /* 正面撞上：順著邊走，過了轉角就能往前 */
    const ax = Math.abs(ux) > Math.abs(uz), sx = ax ? 0 : this.side, sz = ax ? this.side : 0, e = D * .8; if (N.free(this.x + sx * e, this.z + sz * e)) { this.x += sx * e; this.z += sz * e; } else { this.side = 0; this.v *= .5; }
  }
  private side = 0;
  /** 往左或往右 1.3 公尺內，哪一邊先能繼續往前；都不行就停下來 */
  private round(ux: number, uz: number) { const ax = Math.abs(ux) > Math.abs(uz), f = Math.sign(ax ? ux : uz) * .3; const open = [true, true]; for (let k = .1; k <= 1.3; k += .1) for (const i of [0, 1]) { if (!open[i]) continue; const s = (i ? 1 : -1) * k, x = this.x + (ax ? 0 : s), z = this.z + (ax ? s : 0); if (!this.nav.free(x, z)) { open[i] = false; continue; } if (this.nav.free(x + (ax ? f : 0), z + (ax ? 0 : f))) return i ? 1 : -1; } return 0; }
}
