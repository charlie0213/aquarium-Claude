// 島的形狀：把每塊地的輪廓融在一起，往外長出草地邊緣與沙灘。地形、海浪、走路範圍與鯨魚的路線都看這裡
import * as THREE from 'three';
import { Rect, Room, rooms } from '../engine/state';
import type { Save } from '../engine/state';
/** 離地塊邊緣多遠還是草地、多遠是水邊 */
export const GRASS = 1.9, SHORE = 3.5, WALK = 1.7; const M = 14, SEA = -.75;
const ss = (a: number, b: number, v: number) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const dist = (r: Room, x: number, z: number) => { const a = r.w / 2, b = r.d / 2, X = Math.abs(x - r.x - a), Z = Math.abs(z - r.z - b); if (r.o) { const p = Math.hypot(X / a, Z / b), q = Math.hypot(X / a / a, Z / b / b); return q < 1e-6 ? -Math.min(a, b) : p * (p - 1) / q; } const u = X - a, v = Z - b; return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0); };
/** 沙灘的坡：草地是平的，過了草地慢慢滑進海裡 */
export const slope = (d: number) => d < 1.6 ? 0 : d < SHORE ? SEA * Math.pow((d - 1.6) / (SHORE - 1.6), 1.45) : SEA - (d - SHORE) * .42;
export class Isle {
  rs: Room[] = []; /** 地塊的範圍（不含沙灘） */ b: Rect = { x: 0, z: 0, w: 1, d: 1 }; /** 含沙灘的範圍 */ r: Rect = { x: 0, z: 0, w: 1, d: 1 }; x0 = 0; z0 = 0; nx = 2; nz = 2; st = .5; D = new Float32Array(4); ver = 0; private key = '';
  tex = { value: null as THREE.DataTexture | null }; /** 左上角與一公尺等於貼圖的多少 */ q = { value: new THREE.Vector4(0, 0, 1, 1) };
  sync(s: Pick<Save, 'halls'>) {
    const rs = rooms(s), key = JSON.stringify(rs); if (key === this.key) return false; const same = JSON.stringify(rs.map(r => [r.x, r.z, r.w, r.d, r.o])) === JSON.stringify(this.rs.map(r => [r.x, r.z, r.w, r.d, r.o])); this.key = key; this.rs = rs; this.ver++; if (same) return true;
    let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (const r of rs) { x0 = Math.min(x0, r.x); z0 = Math.min(z0, r.z); x1 = Math.max(x1, r.x + r.w); z1 = Math.max(z1, r.z + r.d); } this.b = { x: x0, z: z0, w: x1 - x0, d: z1 - z0 }; this.r = { x: x0 - SHORE, z: z0 - SHORE, w: x1 - x0 + SHORE * 2, d: z1 - z0 + SHORE * 2 };
    const W = x1 - x0 + M * 2, H = z1 - z0 + M * 2, st = this.st = Math.max(.4, Math.sqrt(W * H / 62000)); const nx = this.nx = Math.ceil(W / st) + 1, nz = this.nz = Math.ceil(H / st) + 1; this.x0 = x0 - M; this.z0 = z0 - M; const D = this.D = new Float32Array(nx * nz), T = new Uint16Array(nx * nz); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const v = this.raw(this.x0 + i * st, this.z0 + j * st); D[j * nx + i] = v; T[j * nx + i] = THREE.DataUtils.toHalfFloat(Math.max(-30, Math.min(30, v))); }
    this.tex.value?.dispose(); const t = this.tex.value = new THREE.DataTexture(T, nx, nz, THREE.RedFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; this.q.value.set(this.x0 - st / 2, this.z0 - st / 2, 1 / (nx * st), 1 / (nz * st)); return true;
  }
  /** 離地塊邊緣的距離；轉角處融合，外圍帶一點不規則的海岸線 */
  private raw(x: number, z: number) { let d = 1e9; const k = 1.6; for (const r of this.rs) { const e = dist(r, x, z), h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.min(d, e) - h * h * k * .25; } return d + (Math.sin(x * .62 + z * .27 + 1.3) * .5 + Math.sin(z * .83 - x * .35) * .42 + Math.sin(x * 1.7 + z * 1.4) * .16) * .42 * ss(.6, 2.6, d); }
  at(x: number, z: number) { const u = (x - this.x0) / this.st, v = (z - this.z0) / this.st, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= this.nx - 1 || j >= this.nz - 1) return 30; const a = u - i, b = v - j, q = j * this.nx + i, D = this.D; return (D[q] * (1 - a) + D[q + 1] * a) * (1 - b) + (D[q + this.nx] * (1 - a) + D[q + this.nx + 1] * a) * b; }
  /** 往外的方向 */
  out(x: number, z: number): [number, number] { const e = .4, a = this.at(x + e, z) - this.at(x - e, z), b = this.at(x, z + e) - this.at(x, z - e), l = Math.hypot(a, b) || 1; return [a / l, b / l]; }
  y(x: number, z: number) { return slope(this.at(x, z)); }
  /** 整座島的地形；沉在海底看不到的地方不畫 */
  mesh() {
    const { nx, nz, st, D } = this, id = new Int32Array(nx * nz).fill(-1), P: number[] = [], N: number[] = [], C: number[] = [], I: number[] = []; const h = (i: number, j: number) => slope(D[Math.max(0, Math.min(nz - 1, j)) * nx + Math.max(0, Math.min(nx - 1, i))]); const v = (i: number, j: number) => { const q = j * nx + i; if (id[q] >= 0) return id[q]; const dx = (h(i + 1, j) - h(i - 1, j)) / (2 * st), dz = (h(i, j + 1) - h(i, j - 1)) / (2 * st), l = Math.hypot(dx, 1, dz); P.push(this.x0 + i * st, h(i, j) - .014, this.z0 + j * st); N.push(-dx / l, 1 / l, -dz / l); C.push(1, 1, 1, 1); return id[q] = P.length / 3 - 1; };
    for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const q = j * nx + i; if (Math.min(D[q], D[q + 1], D[q + nx], D[q + nx + 1]) > 5.6) continue; const a = v(i, j), b = v(i + 1, j), c = v(i, j + 1), d = v(i + 1, j + 1); I.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.setIndex(I); return g;
  }
}
