// Made by Claude — 生物合批：同一種生物不論在哪個缸，都用同一次繪製畫完；游泳的擺動在顯示卡上算
import * as THREE from 'three';
import { FishModel, fishModel, fishReady } from './assets';
import { fishMat, lineMat } from './toon';
/** 每一隻要傳給顯示卡的資料 */
export interface Pose { /** 擺尾的相位、幅度、轉彎彎度、展鰭 */ ph: number; amp: number; bend: number; fl: number; /** 招式強度、發光 */ k: number; glow: number; seed: number }
export const MODE_NO: Record<string, number> = { fish: 0, jelly: 1, ray: 2, upright: 3, crawl: 4, mola: 5, slow: 6, squid: 7, paddle: 8, root: 9, whale: 10 };
class Bat {
  cap = 0; n = 0; m!: THREE.InstancedBufferAttribute; a!: THREE.InstancedBufferAttribute; b!: THREE.InstancedBufferAttribute; q!: THREE.InstancedBufferAttribute; meshes: THREE.InstancedMesh[] = [];
  constructor(private root: THREE.Object3D, private L: FishModel['lods'][0]) { this.grow(8); }
  grow(n: number) { const old = [this.m, this.a, this.b, this.q].map(x => x?.array as Float32Array | undefined); this.cap = n; const mk = (k: number, i: number) => { const x = new THREE.InstancedBufferAttribute(new Float32Array(n * k), k).setUsage(THREE.DynamicDrawUsage); if (old[i]) (x.array as Float32Array).set(old[i]!); return x; }; this.m = mk(16, 0); this.a = mk(4, 1); this.b = mk(4, 2); this.q = mk(4, 3); for (const x of this.meshes) { x.removeFromParent(); x.geometry.dispose(); x.dispose(); } this.meshes = [];
    for (const [src, mat, line, glass] of [[this.L.body, fishMat('body'), false, false], [this.L.line, lineMat(false, false, true), true, false], [this.L.glass, fishMat('glass'), false, true]] as [THREE.BufferGeometry | null, THREE.Material, boolean, boolean][]) { if (!src) continue; const g = new THREE.BufferGeometry(); for (const k in src.attributes) g.setAttribute(k, src.attributes[k]); g.setIndex(src.index); g.setAttribute('iA', this.a); g.setAttribute('iB', this.b); g.setAttribute('iAq', this.q); const x = new THREE.InstancedMesh(g, mat, 0); x.instanceMatrix = this.m; x.frustumCulled = false; x.matrixAutoUpdate = false; x.userData.line = line; x.renderOrder = glass ? 6 : line ? 40 : 30; this.root.add(x); this.meshes.push(x); } }
  push(M: THREE.Matrix4, p: Pose, mode: number, aq: ArrayLike<number>) { if (this.n >= this.cap) this.grow(this.cap * 2); const i = this.n * 4; (this.m.array as Float32Array).set(M.elements, this.n * 16); const a = this.a.array as Float32Array, b = this.b.array as Float32Array, q = this.q.array as Float32Array; a[i] = p.ph; a[i + 1] = p.amp; a[i + 2] = p.bend; a[i + 3] = p.fl; b[i] = mode; b[i + 1] = p.k; b[i + 2] = p.glow; b[i + 3] = p.seed; for (let k = 0; k < 4; k++) q[i + k] = aq[k]; this.n++; }
  end(lines: boolean) { if (this.n) for (const [x, k] of [[this.m, 16], [this.a, 4], [this.b, 4], [this.q, 4]] as [THREE.InstancedBufferAttribute, number][]) { x.clearUpdateRanges(); x.addUpdateRange(0, this.n * k); x.needsUpdate = true; } for (const m of this.meshes) { m.count = this.n; m.visible = this.n > 0 && (lines || !m.userData.line); } }
}
export class FishDraw {
  root = new THREE.Group(); private bats = new Map<string, Bat>(); tris = 0; lines = true; /** 模型的精細度只要「每個三角形不到一個像素」就夠了，再細也看不出來；越大越省 */ save = 1;
  constructor() { this.root.matrixAutoUpdate = false; }
  begin() { for (const b of this.bats.values()) b.n = 0; this.tris = 0; }
  /** px：在畫面上大約多長（像素） */
  push(id: string, M: THREE.Matrix4, p: Pose, mode: number, aq: ArrayLike<number>, px: number) { const m = fishReady.get(id); if (!m) { fishModel(id).catch(() => { }); return; } const w = px * px * .3 / this.save; let l = m.lods.length - 1; while (l > 0 && m.lods[l].tris < w) l--; while (l > 0 && m.lods[l - 1] === m.lods[l]) l--; const k = id + '/' + l; let b = this.bats.get(k); if (!b) this.bats.set(k, b = new Bat(this.root, m.lods[l])); b.push(M, p, mode, aq); this.tris += m.lods[l].tris; }
  end() { for (const b of this.bats.values()) b.end(this.lines); }
}
/** 配件掛在頭上哪裡：依模型實際的形狀量出來 */
const spots = new Map<string, { top: number; mid: number; bot: number; w: number; z: number; fz: number; ey: number; ez: number; ew: number }>();
export function headSpot(m: FishModel, up: boolean) { let o = spots.get(m.id); if (o) return o; const g = m.lods[0].body, P = g.attributes.position, F = g.attributes.aF; const at = (lo: number, hi: number, skip = true) => { let a = -9, b = 9, w = 0; for (let i = 0; i < P.count; i++) { const s = up ? (m.box.max.y - P.getY(i)) / (m.box.max.y - m.box.min.y) : F.getX(i); if (s < lo || s > hi || skip && F.getY(i) !== 0 && !up) continue; a = Math.max(a, P.getY(i)); b = Math.min(b, P.getY(i)); w = Math.max(w, Math.abs(P.getX(i))); } return [a, b, w]; }; let n = 0, ey = 0, ez = 0, ew = 0; for (let i = 0; i < P.count; i++) if (F.getZ(i) > .89 && F.getZ(i) < .91 && F.getY(i) === 0) { n++; ey += P.getY(i); ez = Math.max(ez, P.getZ(i)); ew = Math.max(ew, Math.abs(P.getX(i))); }
  const z1 = m.box.max.z, z = up ? (m.box.min.z + z1) / 2 : z1 - m.len * .2, q = up ? at(0, .16) : at(.15, .25), r = up ? at(.3, .4) : at(.3, .38); o = { top: up ? m.box.max.y : q[0] < -8 ? m.box.max.y * .6 : q[0], mid: (r[0] + r[1]) / 2, bot: r[1], w: r[2], z, fz: up ? z1 : z1 - m.len * .05, ey: n ? ey / n : (q[0] + q[1]) / 2, ez: n ? ez : z1 - m.len * .1, ew: Math.max(.06, ew) }; if (o.bot < -8 || o.bot > 8) { o.bot = m.box.min.y; o.mid = (m.box.min.y + m.box.max.y) / 2; o.w = .15; } spots.set(m.id, o); return o; }
