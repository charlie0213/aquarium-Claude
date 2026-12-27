// 走路：正面撞上設施要繞得過去，站進設施裡要走得出來
import { describe, expect, it } from 'vitest';
import { Mover, type Nav } from '../src/world/nav';
const box = { x: 4, z: 0, w: 2, d: 1 };
const free = (x: number, z: number, r = .2) => !(x > box.x - r && x < box.x + box.w + r && z > box.z - r && z < box.z + box.d + r);
const near = (x: number, z: number): [number, number] => { if (free(x, z)) return [x, z]; for (let R = .15; R < 6; R += .15) for (let a = 0; a < 16; a++) { const p = x + Math.cos(a * Math.PI / 8) * R, q = z + Math.sin(a * Math.PI / 8) * R; if (free(p, q)) return [p, q]; } return [0, 0]; };
const walk = (x: number, z: number, ix: number, iz: number, s: number) => { const m = new Mover({ free, near } as unknown as Nav); m.x = x; m.z = z; for (let i = 0; i < s * 60; i++) { m.steer(ix, iz, 1 / 60, 1.7); } return m; };
describe('走路', () => {
  it('正面撞上設施會從近的那邊繞過去', () => { for (const x of [4.3, 4.7, 5.3, 5.8]) { const m = walk(x, 3, 0, -1, 5); expect(m.z).toBeLessThan(-1); expect(free(m.x, m.z)).toBe(true); } });
  it('站在設施裡面也走得出來', () => { for (const [ix, iz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const m = walk(5, .5, ix, iz, 2); expect(free(m.x, m.z)).toBe(true); expect(Math.hypot(m.x - 5, m.z - .5)).toBeGreaterThan(1); } });
  it('放開搖桿就停下來', () => { const m = walk(5, 3, 0, -1, .3), z = m.z; for (let i = 0; i < 60; i++) m.steer(0, 0, 1 / 60, 1.7); const z1 = m.z; for (let i = 0; i < 60; i++) m.steer(0, 0, 1 / 60, 1.7); expect(m.z).toBeCloseTo(z1, 3); expect(z - z1).toBeLessThan(.3); });
});
