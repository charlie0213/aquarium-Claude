// 放回大海：泡泡把生物從魚缸接出來，飄到岸邊，館長揮手道別，牠跳著游向遠方。淡水的生物則乘著泡泡飛回溪流與湖泊
import * as THREE from 'three';
import type { Game } from './game';
import { Cine, V, back, clamp, ease, inn, lerp } from './cine';
import { short } from './prefs';
import { Star, bigBubble, drops } from './stage';
import { fishModel } from '../gfx/assets';
import { SEA_Y } from '../world/sealife';
import { FREE, ZONE } from '../data/world';
import { SP } from '../data/species';
import { Fish, fishScale, stageOf } from '../engine/state';
import { h } from '../ui/dom';
const tall = () => innerWidth < innerHeight, wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** 按鈕上的說法：海水生物回大海，淡水生物回大自然 */
export const freeWord = (l: { sp: string }[]) => l.length && l.every(f => SP[f.sp].w === 's') ? '放回大海' : '放回大自然';
export const shells = (l: { sp: string }[]) => l.reduce((n, f) => n + FREE[SP[f.sp].t], 0);
/** 捨不得的：稀有、異色、特別大小、取過名字、感情很好 */
export const dear = (f: Fish) => SP[f.sp].t > 1 || !!f.alt || f.size !== 0 || !!f.name || f.done.length > 0;
/** 每一種留下最大、最熟的一隻，其他普通的就是重複的 */
export function spare(l: Fish[], busy = -1): number[] { const seen = new Set<string>(); return [...l].sort((a, b) => +dear(b) - +dear(a) || +!!b.tank - +!!a.tank || stageOf(b.min) - stageOf(a.min) || b.love - a.love || a.k - b.k).filter(f => { if (!seen.has(f.sp)) { seen.add(f.sp); return false; } return !dear(f) && f.k !== busy; }).map(f => f.k); }
/** 先確認，再送牠們回去 */
export async function askFree(g: Game, ks: number[]): Promise<boolean> {
  const s = g.st.s, l = s.fish.filter(f => ks.includes(f.k)); if (!l.length || g.lock) return false; if (g.w.me.tank) { g.ui.toast('先上岸，再送牠回去吧', 'mask'); return false; } if (s.focus?.goal.t === 'fish' && ks.includes(s.focus.goal.k)) { g.ui.toast('正在陪牠專注，結束後再說吧', 'clock'); return false; }
  const n = l.length, word = freeWord(l), last = l.filter((f, i) => l.findIndex(x => x.sp === f.sp) === i && !s.fish.some(x => x.sp === f.sp && !ks.includes(x.k))), sp = l.filter(dear), who = n === 1 ? l[0].name || SP[l[0].sp].n : `這 ${n} 隻生物`; const warn = n === 1 ? last.length ? '牠是館裡唯一的一隻。' : sp.length ? '牠是比較特別的一隻。' : '' : [sp.length ? `裡面有 ${sp.length} 隻比較特別的。` : '', last.length ? `${last.slice(0, 2).map(f => SP[f.sp].n).join('、')}${last.length > 2 ? '等' : ''}會一隻都不剩。` : ''].join('');
  if (!await g.ui.ask(`${word}？`, `${warn}${who}會回到${l.every(f => SP[f.sp].w === 's') ? '大海' : '適合的水域'}自由生活，不能再接回來，圖鑑會留著。大海會送來 ${shells(l)} 個貝殼。`, word, '再想想')) return false; return freeScene(g, ks);
}
/** 找一段離得近、外面沒有東西擋住的海岸：站的地方與朝外的方向 */
export function shore(g: Game, fx: number, fz: number) {
  const w = g.w, I = w.halls.isle, B = I.r, now = w.rig.cur.yaw; type S = { x: number; z: number; nx: number; nz: number }; let best = null as S | null, bd = 1e9;
  /* 往鏡頭會看到的幾個方向望出去，被房子、碼頭或樹擋住得越近，扣分越多 */
  const Q = w.harbor.solids.filter(q => q.y1 > .9), seen = (x: number, z: number, a: number, far: number) => { const sx = Math.sin(a), sz = Math.cos(a); for (let t = 1; t < far; t += .7) { const X = x + sx * t, Z = z + sz * t, m = .5 + t * .03; if (t > 2 && I.at(X, Z) < 1.2) return t; for (const q of Q) if (X > q.x0 - m && X < q.x1 + m && Z > q.z0 - m && Z < q.z1 + m) return t; } return far; };
  for (let z = B.z; z <= B.z + B.d; z += .5) for (let x = B.x; x <= B.x + B.w; x += .5) {
    const d = I.at(x, z); if (d < .7 || d > 1.45 || !w.nav.free(x, z, .1)) continue; const [nx, nz] = I.out(x, z), at = (t: number) => I.at(x + nx * t, z + nz * t); if (at(4) < 3.7 || at(7) < 5.8 || at(11) < 7 || at(15) < 8) continue;
    const a = Math.atan2(nx, nz); let s = Math.hypot(x - fx, z - fz) * .5 + Math.abs(wrap(a + Math.PI - now)) * 1.5; for (const [k, v] of [[0, 60], [.2, 30], [.5, 30], [.8, 24], [-.15, 12]]) { const f = seen(x, z, a + k, 34); s += v * (1 - f / 34); } if (s < bd) { bd = s; best = { x, z, nx, nz }; }
  } return best;
}
interface Bud { f: Fish; st: Star; bub: THREE.Mesh; r: number; s: number; L: number; from: THREE.Vector3; side: number; hop: boolean; sea: boolean; up: number; was: number }
export async function freeScene(g: Game, ks: number[]): Promise<boolean> {
  const w = g.w, me = w.me, l = g.st.s.fish.filter(f => ks.includes(f.k)); if (!l.length) return false; let mats = 0;
  /* 一次很多隻時，讓不同種類的代表出場 */ const kinds = l.filter((f, i) => l.findIndex(x => x.sp === f.sp && x.alt === f.alt) === i), cast = [...kinds, ...l.filter(f => !kinds.includes(f))].slice(0, 6), n = cast.length;
  const ok = await g.held(async () => { const r = await g.do({ t: 'free', ks }); if (!r) return false; mats = r.mats; await g.scene(async () => {
    const md = await Promise.all(cast.map(f => fishModel(f.sp + (f.alt ? '-alt' : '')))), fast = short('free'), c = new Cine(g, fast), rn = n === 1 ? .64 : n < 3 ? .46 : n < 4 ? .37 : .34, per = tall() ? 3 : 6, cols = Math.min(n, per), gap = n < 3 ? .98 : n < 4 ? .77 : .72; c.onEnd(() => { w.show = []; w.close = null; }); w.rig.leave(); w.rig.setMode('god'); me.stop(); me.busy = true;
    const T = w.tanks.get(cast.find(f => f.tank !== null && w.tanks.get(f.tank))?.tank ?? -1), S = shore(g, T?.cx ?? me.x, T?.cz ?? me.z), P = S ? V(S.x, 0, S.z) : V(me.x, 0, me.z), N = S ? V(S.nx, 0, S.nz) : V(0, 0, 1), Q = V(N.z, 0, -N.x), out = Math.atan2(N.x, N.z);
    const B: Bud[] = cast.map((f, i) => { const sp = SP[f.sp], bx = md[i].box, bub = bigBubble(c), v = f.tank === null ? undefined : w.tanks.get(f.tank), q = v ? v.sh.rnd(.25) : [0, 0], st = new Star(g, f.sp + (f.alt ? '-alt' : ''), sp, i * 1.3), L = clamp(sp.len * fishScale(f) * 1.15, .42, 2.3); const from = v ? v.world(n > 1 ? q[0] * .8 : 0, v.sh.h - .3, n > 1 ? q[1] * .8 : 0, V()) : P.clone().addScaledVector(N, -2).add(V(0, 1.6, 0)); return { f, st, bub, r: rn, /* 整隻都要裝得進泡泡 */ s: rn * .9 / Math.max(.5, -bx.min.z, bx.max.z, -bx.min.y, bx.max.y, (bx.max.x - bx.min.x) * .5), L, from, /* 直式畫面四隻以上排成上下兩排，橫式排一排 */ side: ((i % per) - ((i < per ? cols : n - per) - 1) / 2) * gap, hop: ['fish', 'whale', 'squid', 'ray', 'mola'].includes(sp.mode), sea: sp.w === 's', up: i >= per ? .76 : per > 3 && n > 3 ? (i % 2) * .16 : n === 3 && i === 1 ? .16 : 0, was: 1 }; }); for (const b of B) b.st.s = .001;
    for (const v of w.tanks.values()) if (v.fry.some(q => ks.includes(q.f.k))) v.setFish(v.fry.map(q => q.f).filter(q => !ks.includes(q.k)));
    let amp = .5; const hold = (b: Bud, k = 1) => { b.bub.visible = true; b.bub.position.copy(b.st.p); b.bub.scale.setScalar(Math.max(.01, b.r * k)); b.bub.rotation.y += .01; }, pop = (b: Bud) => { b.bub.visible = false; w.fx.emit('bubble', b.st.p.x, b.st.p.y, b.st.p.z, { n: 14, v: .5, up: .35, s: .5, life: 1, spread: b.r * .7 }); };
    c.loop(dt => B.forEach(b => b.st.put(dt, amp)));
    // 一、泡泡從水裡把牠接出來
    if (T) {
      const top = T.base + T.sh.h, y0 = [0, Math.PI].map(q => T.ry + q).sort((a, b) => Math.cos(b - w.rig.cur.yaw) - Math.cos(a - w.rig.cur.yaw))[0]; c.cam({ x: B[0].from.x, y: top * .8 + .15, z: B[0].from.z, yaw: y0 + .4, pitch: .22, dist: Math.max(3, T.sh.d / 2 + top * .7 + 2.3) * (tall() ? 1.35 : 1), fov: 36 }, 3); g.au.play('lift'); await c.run(.9, u => B.forEach((b, i) => { const t = ease(clamp(u * 1.25 - i * .05, 0, 1)); b.st.p.copy(b.from); b.st.p.y += (t - 1) * .12; b.st.yaw = y0 + 1.1; b.st.s = b.s * t; hold(b, back(t)); }));
      g.au.play('splash', .8); for (const b of B) drops(g, V(b.from.x, T.base + T.sh.h, b.from.z), .6); await c.run(1.15, u => B.forEach((b, i) => { const t = ease(u); b.st.p.copy(b.from).add(V(Math.sin(u * 5 + i) * .07, t * (1.05 + b.up), 0)); b.st.yaw = y0 + 1.1 - .5 * t; hold(b); }));
    }
    // 二、飄到岸邊，館長在草地上道別
    const beach = { x: P.x + N.x * 1.5, y: tall() ? .72 + (n > 3 ? .2 : 0) : .95, z: P.z + N.z * 1.5, yaw: out + Math.PI + .5, pitch: .14, dist: tall() ? 6.6 : 5, fov: 38 }, hov = (b: Bud, t: number, i: number) => P.clone().addScaledVector(N, 1.55 + b.r * .4).addScaledVector(Q, b.side).add(V(0, 1.02 + b.up + Math.sin(t * 1.6 + i * 1.7) * .05, 0));
    const set = () => { me.x = P.x; me.z = P.z; me.y = 0; me.ry = out; me.a.play('look'); w.close = []; w.rig.cut(beach); B.forEach(b => { b.st.s = b.s; b.st.p.copy(P).addScaledVector(N, -2.2).addScaledVector(Q, b.side - 1).add(V(0, 2.5, 0)); hold(b); }); }; if (c.skip) set(); else await g.ui.wipe(set); g.au.play('fly', .6);
    const st0 = B.map(b => b.st.p.clone()); await c.run(1.7, u => B.forEach((b, i) => { b.st.p.lerpVectors(st0[i], hov(b, c.t, i), ease(clamp(u * 1.12 - i * .024, 0, 1))); b.st.yaw = out + Math.PI + .35 - (1 - u) * 2.2; hold(b); }));
    me.a.play('wave', { fade: .2 }); g.au.play('chime0'); const one = SP[cast[0].sp], sp1 = l.every(f => f.sp === l[0].sp), who = l.length === 1 ? l[0].name || one.n : sp1 ? `${l.length} 隻${one.n}` : `${l.length} 位夥伴`, name = h('div.gname', { style: { '--c': ZONE[one.z].tint } }, h('span.tier', { style: { background: ZONE[one.z].tint, color: '#3f3a46' } }, '謝謝你的陪伴'), h('b.sm', null, `再見，${who}`)); c.el.append(name); for (const b of B) w.fx.hearts(b.st.p, n === 1 ? 5 : 2);
    await c.run(1.5, u => B.forEach((b, i) => { b.st.p.copy(hov(b, c.t, i)); b.st.yaw = out + Math.PI + .35 + Math.sin(u * 7 + i) * .25; b.st.q.pose.k = clamp(Math.sin(u * Math.PI), 0, 1) * .5; hold(b, 1 + Math.sin(u * 12) * .02); }));
    // 三、轉身向外；海水的落到海面，淡水的飛向遠方
    const sea = B.filter(b => b.sea), sky = B.filter(b => !b.sea), a0 = B.map(b => b.st.p.clone()), Y0 = B.map(b => b.st.yaw), W = (b: Bud) => P.clone().addScaledVector(N, 4.9 + b.L * .5).addScaledVector(N, b.up > .5 ? 1.3 : 0).addScaledVector(Q, b.side * 1.35 + (b.up > .5 ? .3 : 0)).setY(SEA_Y + .1 + b.r * .5); c.cam({ x: P.x + N.x * 2.9 - Q.x * .1, y: sea.length ? .1 : 1.5, z: P.z + N.z * 2.9 - Q.z * .1, yaw: beach.yaw - .3, pitch: sea.length ? .2 : .02, dist: beach.dist * (sea.length ? 1.18 : 1.1) }, 1.5); g.au.play('swish'); amp = .8; name.classList.add('out'); setTimeout(() => name.remove(), 300);
    const fly = (b: Bud, i: number, u: number) => { const t = u * u * (2 - u), e = P.clone().addScaledVector(N, 19 + i * 1.2).addScaledVector(Q, b.side * 2.4).add(V(0, 6 + b.up * 2, 0)); b.st.p.lerpVectors(a0[B.indexOf(b)], e, t); b.st.p.y += Math.sin(u * 9 + i) * .1 * (1 - u); b.st.yaw = out + Math.sin(u * 6 + i) * .2; hold(b); if (Math.random() < .3) w.fx.emit('star', b.st.p.x, b.st.p.y - b.r * .5, b.st.p.z, { n: 1, c: ['#dff8ff', '#ffffff', '#c9f0d4'], v: .05, up: -.05, s: .5, life: 1.1, spread: .15 }); };
    await c.run(1.7, u => { B.forEach((b, i) => { const t = ease(u); if (b.sea) { const e = W(b); b.st.p.lerpVectors(a0[i], e, t); b.st.p.y = lerp(a0[i].y, e.y, inn(u)) + Math.sin(u * Math.PI) * .35; b.st.yaw = Y0[i] + wrap(out - Y0[i]) * ease(clamp(u * 2, 0, 1)); hold(b); } else fly(b, i, u * .36); }); });
    if (sea.length) { g.au.play('splash'); for (const b of sea) { w.sea.dip(b.st.p.x, b.st.p.z, .35 + b.L * .45); pop(b); b.was = -1; } if (sea.length > 2) g.au.play('splash', .6); }
    // 四、會跳的跳著游走，慢慢走的沉進海裡，留下一圈漣漪
    const p0 = B.map(b => b.st.p.clone()), HOP = [[.12, .38], [.5, .8]]; let rip = 0; await c.run(sea.some(b => b.hop) ? 3.6 : 2.6, (u, dt) => { rip += dt; const tick = rip > .45; if (tick) rip = 0; B.forEach((b, i) => {
      if (!b.sea) { fly(b, i, .36 + u * .64); return; } const o = clamp(u - (i % 3) * .035, 0, 1), s = b.st; if (!b.hop) { const t = ease(o); s.p.copy(p0[i]).addScaledVector(N, t * 1.4); s.p.y = SEA_Y + .06 - t * (.5 + b.L); s.yaw = out; s.s = lerp(b.s, Math.min(b.L, 1), clamp(u * 3, 0, 1)); if (tick && o < .7) { w.sea.foam.ring(s.p.x, s.p.z, .2 + b.L * .3, .35, 2.2, .5); w.fx.emit('bubble', s.p.x, SEA_Y + .05, s.p.z, { n: 3, v: .1, up: .12, s: .4, life: 1, spread: .2 }); } return; }
      s.p.copy(p0[i]).addScaledVector(N, o * (7.5 + b.L * 2.4)).addScaledVector(Q, Math.sin(o * 3 + i) * .35); let y = -(.3 + b.L * .28), pit = 0; for (const [a, e] of HOP) if (o > a && o < e) { const q = (o - a) / (e - a), H = .5 + b.L * .55; y += Math.sin(q * Math.PI) * (H - y * .9); pit = Math.cos(q * Math.PI) * .85; } s.p.y = SEA_Y + y; s.pitch = pit; s.yaw = out + Math.cos(o * 3 + i) * .06; s.s = lerp(b.s, b.L, ease(clamp(u * 2.4, 0, 1))); s.q.pose.amp = 1.1; const now = y > 0 ? 1 : -1; if (now !== b.was) { b.was = now; w.sea.dip(s.p.x, s.p.z, .3 + b.L * .5, now > 0 ? .8 : 1); g.au.play(now > 0 ? 'swish' : 'splash', clamp(.75 - o * .5, .2, .7)); } });
      if (u > .45 && u - dt / 3.6 <= .45) me.a.play('cheer', { fade: .2 }); });
    // 五、海浪送來一點貝殼
    w.show = []; for (const b of B) b.bub.visible = false; const G = P.clone().addScaledVector(N, 1.5).setY(-.05); w.sea.foam.ring(P.x + N.x * 3.6, P.z + N.z * 3.6, .5, .7, 2, .7); g.au.play('get'); w.fx.sparkle(G, 16, ['#fff3c4', '#ffd9cf', '#ffffff']); me.a.play('wave', { fade: .2 }); await c.run(.7); c.end(); me.busy = false; me.a.play('idle', { fade: .2 }); w.rig.release();
  }); return true; });
  if (ok) g.ui.toast(`大海送來 ${mats} 個貝殼`, 'shell'); return ok;
}
