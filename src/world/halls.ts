// 島面：一整片自然的地，邊緣是草地與沙灘；還在擴建的地圍上木樁與繩子
import * as THREE from 'three';
import { hallMat, isleMat } from '../gfx/toon';
import { floorTex } from './paper';
import { Isle } from './isle';
import { GROUNDS } from '../data/world';
import type { Room, Save } from '../engine/state';
type P2 = [number, number];
/** 一塊地的輪廓，往內縮 k；圓角方形或橢圓 */
const outline = (r: { x: number; z: number; w: number; d: number; o?: 1 }, k: number): P2[] => { const o: P2[] = [], cx = r.x + r.w / 2, cz = r.z + r.d / 2, a = r.w / 2 - k, b = r.d / 2 - k; if (r.o) { const n = 56; for (let i = 0; i < n; i++) { const t = -i / n * Math.PI * 2; o.push([cx + Math.cos(t) * a, cz + Math.sin(t) * b]); } return o; } const R = Math.max(.06, .42 - k); for (const [sx, sz, t0] of [[1, 1, Math.PI / 2], [1, -1, 0], [-1, -1, -Math.PI / 2], [-1, 1, Math.PI]] as [number, number, number][]) for (let i = 0; i <= 5; i++) { const t = t0 - i / 5 * Math.PI / 2; o.push([cx + sx * (a - R) + Math.cos(t) * R, cz + sz * (b - R) + Math.sin(t) * R]); } return o; };
class Geo { p: number[] = []; n: number[] = []; u: number[] = []; c: number[] = []; i: number[] = [];
  at(x: number, y: number, z: number, nx: number, ny: number, nz: number, q: THREE.Color) { this.p.push(x, y, z); this.n.push(nx, ny, nz); this.u.push(x * .5, -z * .5); this.c.push(q.r, q.g, q.b, 1); return this.p.length / 3 - 1; }
  box(x: number, y: number, z: number, w: number, h: number, d: number, ry: number, q: THREE.Color) { const c = Math.cos(ry), s = Math.sin(ry), V = (a: number, b: number, e: number): [number, number, number] => [x + a * w / 2 * c + e * d / 2 * s, y + b * h / 2, z - a * w / 2 * s + e * d / 2 * c]; for (const [nx, ny, nz] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, -1]]) { const t = nx ? [[0, 0, 1], [0, 1, 0]] : ny ? [[1, 0, 0], [0, 0, 1]] : [[1, 0, 0], [0, 1, 0]], sg = nx ? -nx : ny ? -1 : nz, k = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([m, n]) => this.at(...V(nx + t[0][0] * m * sg + t[1][0] * n, ny + t[0][1] * m * sg + t[1][1] * n, nz + t[0][2] * m * sg + t[1][2] * n), nx * c + nz * s, ny, -nx * s + nz * c, q)); this.i.push(k[0], k[1], k[2], k[0], k[2], k[3]); } }
  make() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 4)); g.setIndex(this.i); return g; } }
const C = (h: string) => new THREE.Color(h), SAND = ['#f3e2bf', '#c8ab7c'];
export class Halls {
  root = new THREE.Group(); isle = new Isle(); private trash: (() => void)[] = []; private land: THREE.Mesh | null = null; private gr = { k: { value: 0 }, map: { value: null as THREE.Texture | null }, sand: { value: C(SAND[0]) }, sand2: { value: C(SAND[1]) } }; private at: unknown = null;
  constructor() { this.root.matrixAutoUpdate = false; }
  get rs(): Room[] { return this.isle.rs; } get bounds() { return this.isle.b; }
  /** 版面有變才重建 */
  sync(s: Pick<Save, 'halls' | 'lobby'>) {
    this.style(s.lobby.g ?? 'lawn'); if (!this.isle.sync(s)) return false; for (const f of this.trash) f(); this.trash = []; if (this.at !== this.isle.D) { this.at = this.isle.D; const g = this.isle.mesh(); if (this.land) { this.land.geometry.dispose(); this.land.geometry = g; } else { this.land = new THREE.Mesh(g, isleMat(this.isle.tex, this.isle.q, this.gr)); this.land.receiveShadow = true; this.land.matrixAutoUpdate = false; this.root.add(this.land); } this.land.geometry.computeBoundingSphere(); }
    const K = new Geo(), wood = C('#b58a60'), rope = C('#efe2c4'); for (const r of this.rs) { if (r.ready) continue;
      const o = outline(r, .22), L: number[] = [0]; for (let i = 0; i < o.length; i++) L.push(L[i] + Math.hypot(o[(i + 1) % o.length][0] - o[i][0], o[(i + 1) % o.length][1] - o[i][1])); const len = L[o.length], n = Math.max(4, Math.round(len / 1.5)), pt = (t: number): P2 => { t = (t % n) / n * len; let i = 0; while (i < o.length - 1 && L[i + 1] < t) i++; const u = (t - L[i]) / (L[i + 1] - L[i] || 1), a = o[i], b = o[(i + 1) % o.length]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; }; for (let i = 0; i < n; i++) { const a = pt(i), b = pt(i + 1), ry = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), l = Math.hypot(b[0] - a[0], b[1] - a[1]); K.box(a[0], .19, a[1], .08, .4, .08, ry, wood); for (const [u, y] of [[.17, .29], [.5, .25], [.83, .29]] as P2[]) K.box(a[0] + (b[0] - a[0]) * u, y, a[1] + (b[1] - a[1]) * u, l / 3 + .02, .025, .025, ry, rope); }
    } if (K.i.length) this.add(K, hallMat({})); return true;
  }
  /** 整座島換地面：同一片材質，邊緣自然融進草地 */
  private style(id: string) { const t = GROUNDS[id] ?? GROUNDS.lawn, q = t.sand ?? SAND; this.gr.k.value = t.g; this.gr.sand.value.set(q[0]); this.gr.sand2.value.set(q[1]); if (t.g === 1) this.gr.map.value = floorTex(id); }
  private add(g: Geo, m: THREE.Material) { const q = new THREE.Mesh(g.make(), m); q.receiveShadow = true; q.matrixAutoUpdate = false; this.root.add(q); this.trash.push(() => { this.root.remove(q); q.geometry.dispose(); m.dispose(); }); }
}
