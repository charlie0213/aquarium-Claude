// 設備搬到別處或轉向後，原本寫好的位置、鏡頭與演出一起跟著走
import * as THREE from 'three';
import { FIX, FixId, Rect, Spot, fixRect } from '../engine/state';
export class Frame {
  ry: number; private c: number; private s: number; private o: [number, number]; private p: [number, number]; rect: Rect;
  constructor(public id: FixId, public at: Spot) { const m = (r: Rect): [number, number] => [r.x + r.w / 2, r.z + r.d / 2]; this.o = m(fixRect(FIX[id].at)); this.rect = fixRect(at); this.p = m(this.rect); this.ry = at.r * Math.PI / 2; this.c = Math.round(Math.cos(this.ry)); this.s = Math.round(Math.sin(this.ry)); }
  /** 以設備在原本位置時的座標，換算成現在的位置 */
  xz(x: number, z: number): [number, number] { const a = x - this.o[0], b = z - this.o[1]; return [this.p[0] + a * this.c + b * this.s, this.p[1] - a * this.s + b * this.c]; }
  v(x: number, y: number, z: number) { const [a, b] = this.xz(x, z); return new THREE.Vector3(a, y, b); }
  /** 只換方向，不換位置 */
  d(x: number, y: number, z: number) { return new THREE.Vector3(x * this.c + z * this.s, y, -x * this.s + z * this.c); }
  /** 鏡頭：位置與方向一起換 */
  cam<T extends { x?: number; z?: number; yaw?: number }>(q: T): T { const o = { ...q }; if (q.x !== undefined && q.z !== undefined) [o.x, o.z] = this.xz(q.x, q.z); if (q.yaw !== undefined) o.yaw = q.yaw + this.ry; return o; }
  get key() { return `${this.at.x},${this.at.z},${this.at.r}`; }
}
