// Made by Claude — 造景不能穿出魚缸
import { expect, it } from 'vitest'; import { DECOR, TANKS, TankKind } from '../src/data/world'; import { REACH } from '../src/data/reach'; import { BENDY, Tank_ } from '../src/world/shape';
it('每件造景都量過真實大小', () => { expect(Object.keys(REACH).sort()).toEqual(Object.keys(DECOR).sort()); });
it('硬的造景不管放哪裡、轉幾度，都留在玻璃裡面', () => {
  const bad: string[] = []; for (const kind of Object.keys(TANKS) as TankKind[]) { const T = new Tank_(kind); for (const id of Object.keys(DECOR)) { if (BENDY(id)) continue; const q = REACH[id]; for (const s of [.6, 1, 1.4]) for (const r of [0, 35, 90, 200]) for (const [u, v] of [[.5, .5], [-.5, .5], [.5, 0], [0, -.5], [-.5, -.5]]) {
    const [x, z] = T.fit({ id, x: u * T.w, z: v * T.d, r, s }), c = Math.cos(r * Math.PI / 180), n = Math.sin(r * Math.PI / 180), P = [q[0], q[1]].flatMap(a => [q[2], q[3]].map(b => [(a * c + b * n) * s, (-a * n + b * c) * s])), w = Math.max(...P.map(p => p[0])) - Math.min(...P.map(p => p[0])), d = Math.max(...P.map(p => p[1])) - Math.min(...P.map(p => p[1]));
    if (T.round) { const R = Math.max(...q.map(Math.abs)) * s; if (R * 1.08 + .02 > T.w / 2) continue; if (Math.hypot(x, z) + R > T.w / 2) bad.push(`${kind} ${id}`); } else { if (w + .04 > T.w || d + .04 > T.d || T.tube) continue; if (P.some(p => Math.abs(x + p[0]) > T.w / 2 + 1e-6 || Math.abs(z + p[1]) > T.d / 2 + 1e-6)) bad.push(`${kind} ${id}`); }
  } } } expect([...new Set(bad)]).toEqual([]);
});
