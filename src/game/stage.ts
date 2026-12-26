// Made by Claude — 三段完整動畫：換上潛水裝跳進魚缸、轉扭蛋、孵化
import * as THREE from 'three';
import type { Game } from './game';
import { Cine, TIER, TIERN, V, back, clamp, ease, halo, inn, lerp, out, rays } from './cine';
import { prefs, short } from './prefs';
import { fishModel, gltf, prop, townModel } from '../gfx/assets';
import { MODE_NO } from '../gfx/shoal';
import { bubbleMat } from '../gfx/fx';
import { EGG, Show } from '../world/world';
import { diveScale } from '../world/people';
import type { TankView } from '../world/tanks';
import { TANKS, ZONE } from '../data/world';
import { SP, Species, ZoneId } from '../data/species';
import type { Hatched } from '../engine/gacha';
import { comfort, tankName } from '../engine/state';
import { btn, h, ico, thumb } from '../ui/dom';

const tall = () => innerWidth < innerHeight, face = (ax: number, az: number, bx: number, bz: number) => Math.atan2(bx - ax, bz - az);
type P2 = [number, number];
/** 沿著路線移動；時間固定，路遠就跑快一點 */
async function along(c: Cine, g: Game, path: P2[], max: number, clip = 'run') {
  const me = g.w.me, P: P2[] = [[me.x, me.z], ...path], L = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])), all = L.reduce((a, b) => a + b, 0); if (all < .06) return; const d = Math.min(max, all / (clip === 'run' ? 2.6 : 1.3)); let st = 0;
  await c.run(d, (u, dt) => { let s = all * (u < .15 ? u * u / .15 * .5 + u * .5 : u), i = 0; while (i < L.length - 1 && s > L[i]) s -= L[i++]; const t = L[i] ? Math.min(1, s / L[i]) : 1; me.x = lerp(P[i][0], P[i + 1][0], t); me.z = lerp(P[i][1], P[i + 1][1], t); if (L[i] > .02) me.turn(face(...P[i], ...P[i + 1]), Math.max(dt, c.skip ? 9 : 0), 14); me.a.move(clip, Math.min(3.4, all / d)); st += dt; if (st > (clip === 'run' ? .24 : .36)) { st = 0; g.au.play('step', .6); } });
}
/** 包住館長的大泡泡 */
function bigBubble(c: Cine) { const m = c.add(new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), bubbleMat())); m.renderOrder = 7600; m.visible = false; return m; }
/** 缸邊最適合站的一側 */
function side(g: Game, v: TankView) {
  const a = TANKS[v.t.kind], me = g.w.me; let b: { x: number; z: number; nx: number; nz: number; d: number } | null = null;
  for (const [lx, lz, e] of [[0, 1, a.id / 2 + .11], [0, -1, a.id / 2 + .11], [1, 0, a.iw / 2 + .11], [-1, 0, a.iw / 2 + .11]] as const) {
    const p = v.world(lx * e, 0, lz * e, V()), q = v.world(lx * (e + 1), 0, lz * (e + 1), V()), nx = q.x - p.x, nz = q.z - p.z, sx = p.x + nx * .95, sz = p.z + nz * .95; if (!g.w.nav.free(sx, sz, .1)) continue; const d = Math.hypot(sx - me.x, sz - me.z) + (lz === 1 ? 0 : .6); if (!b || d < b.d) b = { x: p.x, z: p.z, nx, nz, d };
  } return b;
}
const drops = (g: Game, p: THREE.Vector3, k = 1) => { g.w.fx.emit('drop', p.x, p.y, p.z, { n: 16, c: ['#dff5fb', '#a9ddea', '#ffffff'], v: .75 * k, up: 1.35 * k, s: .9 * k, life: .9, g: 3.4, spread: .1 * k }); g.w.fx.emit('bubble', p.x, p.y, p.z, { n: 12, v: .3 * k, up: .25, s: .5 * k, life: .8, spread: .14 * k }); };

// ── 一、換上潛水裝，跳進魚缸 ──
/** 布簾後面的剪影：把館長畫成一片影子，貼在布簾前 */
function shade(c: Cine, g: Game) {
  const w = g.w, rt = new THREE.WebGLRenderTarget(180, 330), cam = new THREE.OrthographicCamera(-.36, .36, 1.3, -.02, .1, 4), black = new THREE.MeshBasicMaterial({ color: '#000' }); cam.position.set(8, 0, 3.4); cam.layers.set(5); cam.updateMatrixWorld();
  const m = c.add(new THREE.Mesh(new THREE.PlaneGeometry(.72, 1.32), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: rt.texture }, k: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 u; uniform sampler2D t; uniform float k; void main(){ float a = 0.; for (int i = 0; i < 9; i++) a += texture2D(t, u + vec2(float(i % 3) - 1., float(i / 3) - 1.) * vec2(.014, .008)).a; gl_FragColor = vec4(.05, .16, .24, a / 9. * k); }' }))); m.position.set(8, .8, 2.0); m.renderOrder = 7100;
  const off = c.loop(() => { if (m.material.uniforms.k.value < .01) return; w.me.a.root.traverse(o => { o.layers.enable(5); }); const r = w.r, old = r.getRenderTarget(), a = r.getClearAlpha(), col = r.getClearColor(new THREE.Color()), o = w.scene.overrideMaterial, bg = w.scene.background, sh = r.shadowMap.needsUpdate, fog = w.scene.fog; r.shadowMap.needsUpdate = false; w.scene.overrideMaterial = black; w.scene.background = null; w.scene.fog = null; r.setRenderTarget(rt); r.setClearColor(0, 0); r.clear(); r.render(w.scene, cam); r.setRenderTarget(old); r.setClearColor(col, a); w.scene.overrideMaterial = o; w.scene.background = bg; w.scene.fog = fog; r.shadowMap.needsUpdate = sh; });
  c.onEnd(() => { off(); rt.dispose(); black.dispose(); m.material.dispose(); m.geometry.dispose(); }); return (v: number) => { m.material.uniforms.k.value = v; };
}
export async function diveScene(g: Game, k: number): Promise<boolean> {
  const w = g.w, v = w.tanks.get(k), me = w.me; if (!v || !v.done || me.tank) return false; const sd = side(g, v); if (!sd) { g.ui.toast('魚缸旁邊沒有地方站，先挪出一點空間吧', 'tank', 'warn'); return false; }
  const look = { ...g.s.look }, suit = { ...look, outfit: 'wetsuit' }, gear = { ...look, outfit: 'wetsuit2' }, load = Promise.all(['humans/outfit-wetsuit', 'humans/outfit-wetsuit2'].map(gltf)); load.catch(() => { }); void townModel('e-platform').catch(() => { });
  return await g.scene(async () => {
    const fast = short('dive'), c = new Cine(g, fast); g.fitting = true; const [L, R] = await Promise.all([prop('e-curtain'), prop('e-curtain')]); w.rig.leave(); me.stop(); me.busy = true; c.add(L); c.add(R); const curt = (u: number) => { const s = lerp(.3, 1.04, u); for (const [q, d] of [[L, -1], [R, 1]] as const) { q.scale.set(s, 1, lerp(1.7, 1, u)); q.position.set(8 + d * (.74 - .37 * s), 1.5, 1.92); } }; curt(0); const sil = shade(c, g);
    // 走進更衣間：鏡頭滑過去，館長已經站在門口
    c.cam({ x: 8, y: .74, z: 1.8, yaw: .3, pitch: .13, dist: tall() ? 4.3 : 3.3, fov: 36 }, 2.8); if (Math.hypot(me.x - 8, me.z - 2.9) > 1.4) { me.x = 7.7; me.z = 3.3; me.ry = Math.PI; } g.au.play('open'); await along(c, g, [[8, 2.7], [8, 1.42]], 1.5, 'walk'); me.y = .06;
    g.au.play('swish'); me.a.play('idle'); await c.run(.5, u => { curt(ease(u)); me.ry = lerp(Math.PI, Math.PI * 2, ease(u)); }); me.ry = 0;
    // 拉上布簾換裝：看得到剪影，布簾跟著晃
    me.a.play('zipup', { fade: .1 }); await c.run(.25, u => sil(u * .5)); const wob = c.loop((_d, t) => { L.rotation.z = Math.sin(t * 17) * .018; R.rotation.z = Math.sin(t * 15 + 1) * .018; }); for (let i = 0; i < (fast ? 2 : 3); i++) { g.au.play('brush'); w.fx.emit('star', 8 + (i % 2 ? .4 : -.4), 1.52, 2, { n: 3, c: ['#bfeaf2', '#fff2c4'], up: .5, v: .25, s: .5, life: .9 }); await c.run(.42); if (i === 1) me.a.play('cheer', { fade: .15 }); }
    await load.catch(() => { }); await me.a.dress(suit).catch(() => { }); await c.run(.2, u => sil((1 - u) * .5)); wob(); L.rotation.z = R.rotation.z = 0;
    // 布簾打開：拉好拉鍊、戴上面鏡
    g.au.play('swish'); me.a.play('zipup', { fade: .05 }); await c.run(.42, u => curt(1 - ease(u))); w.fx.sparkle(V(8, .8, 1.9), 14, ['#bfeaf2', '#ffffff', '#ffe9a8']); g.au.play('shine', .7); c.cam({ x: 8, y: .7, z: 1.6, yaw: -.16, pitch: .06, dist: tall() ? 2.5 : 2, fov: 34 }, 3); await along(c, g, [[8, 2.06]], .7, 'walk'); me.y = 0;
    me.a.play('maskon', { fade: .15 }); await c.run(.55); await me.a.dress(gear).catch(() => { }); g.au.play('pop'); w.fx.sparkle(V(me.x, .82, me.z + .1), 8); await c.run(.55); if (!fast) { me.a.play('peace', { fade: .2 }); await c.run(.6); }
    // 跑到魚缸旁
    const hi = v.base + v.sh.h, need = hi > .85, S: P2 = [sd.x + sd.nx * .78, sd.z + sd.nz * .78], P = V(sd.x + sd.nx * .28, 0, sd.z + sd.nz * .28), yaw = Math.atan2(sd.nx, sd.nz), path = w.nav.path(me.x, me.z, ...S) ?? [S]; if (!path.length || Math.hypot(path[path.length - 1][0] - S[0], path[path.length - 1][1] - S[1]) > .05) path.push(S);
    const far = Math.max(2.8, hi * 1.5 + 1) * (tall() ? 1.5 : 1); if (Math.hypot(S[0] - me.x, S[1] - me.z) > .5) { const off = c.loop(() => { const r = w.rig.cine; if (r) { r.x = me.x; r.z = me.z; r.y = .55; } }); c.cam({ x: me.x, y: .55, z: me.z, yaw: w.rig.cur.yaw + Math.atan2(Math.sin(yaw + .5 - w.rig.cur.yaw), Math.cos(yaw + .5 - w.rig.cur.yaw)), pitch: .3, dist: tall() ? 4.6 : 3.6, fov: 38 }, 3.4); await along(c, g, path, 2.2); off(); }
    me.a.play('idle', { fade: .15 }); c.cam({ x: (v.cx + P.x * 2) / 3, y: hi * .62, z: (v.cz + P.z * 2) / 3, yaw: yaw + .55, pitch: .24, dist: far + 1.1, fov: 38 }, 2.6);
    const scl = me.a.root.scale, sc = diveScale(v), bub = bigBubble(c); me.ry = yaw + Math.PI;
    if (need) { // 梯台冒出來，爬上去
      const pf = c.add(await prop('e-platform')); pf.position.copy(P); pf.rotation.y = yaw; g.au.play('pop'); w.fx.dust(V(P.x, 0, P.z), 10, 1.4); await c.run(.35, u => pf.scale.setScalar(Math.max(.01, back(u)))); me.a.play('climb', { fade: .12 }); const st = V(me.x, 0, me.z); let q = 0; await c.run(1.0, (u, dt) => { me.y = .98 * clamp(u / .86, 0, 1); const t = u < .7 ? u * .5 : .35 + (u - .7) / .3 * .65; me.x = lerp(st.x, P.x, t); me.z = lerp(st.z, P.z, t); q += dt; if (q > .24) { q = 0; g.au.play('step', .7); } }); me.y = 1; c.onEnd(() => { w.fx.dust(V(P.x, .2, P.z), 8, 1.2); });
    }
    // 大泡泡包住館長，邊縮小邊飄過缸緣
    me.a.play('crouch', { fade: .12 }); await c.run(.28); bub.visible = true; g.au.play('lift'); const wrap = (r: number) => { const s = scl.x; bub.position.set(me.x, me.y + .43 * s, me.z); bub.scale.setScalar(Math.max(.01, r * .56 * s)); bub.rotation.y += .02; }; me.a.play('tread', { fade: .3 }); await c.run(.36, u => { wrap(back(u)); });
    const A = V(me.x, me.y, me.z), E = v.world(0, 0, 0, V()).lerp(V(sd.x, 0, sd.z), v.sh.tube ? .62 : .42), top = v.base + v.sh.h; E.y = top + .34 * sc + .1; const mid = A.clone().lerp(E, .45); mid.y = Math.max(A.y, E.y) + .55; c.cam({ x: E.x, y: top - v.sh.h * .15, z: E.z, yaw: yaw + .3, pitch: .3, dist: far * .82, fov: 36 }, 1.9);
    let fz = 0; await c.run(1.55, (u, dt) => { const t = ease(u), a = (1 - t) * (1 - t), b = 2 * t * (1 - t), d = t * t; me.x = A.x * a + mid.x * b + E.x * d; me.y = A.y * a + mid.y * b + E.y * d; me.z = A.z * a + mid.z * b + E.z * d; scl.setScalar(lerp(1, sc, ease(clamp(u * 1.15 - .1, 0, 1)))); wrap(1); if ((fz += dt) > .12) { fz = 0; w.fx.emit('bubble', me.x, me.y, me.z, { n: 2, up: .1, v: .1, s: .4 * scl.x, spread: .25, life: .9 }); } });
    // 噗通！穿過水面
    const y0 = me.y; me.a.play('glideswim', { fade: .15 }); await c.run(.3, u => { me.y = lerp(y0, top - .3 * sc, inn(u)); wrap(1); }); g.au.play('splash'); drops(g, V(me.x, top + .02, me.z), .55 + sc * .7); bub.visible = false; const lp = v.local(V(me.x, me.y, me.z), V()); me.dive(v); me.p.set(lp.x, v.sh.h - .62 * sc, lp.z); me.vel.set(0, -.75 * sc - .3, 0); me.ry = yaw + Math.PI; me.busy = false; me.y = 0;
    const hp = v.world(me.p.x, me.p.y, me.p.z, V()); w.fx.emit('bubble', hp.x, hp.y, hp.z, { n: 26, up: .3 * Math.sqrt(sc), v: .12 * sc, s: .45 * sc, life: 1.7, spread: .32 * sc, delay: .3 }); w.rig.setMode('dive', me.ry); w.rig.walk.pitch = .1; w.rig.walk.dist = 2.3; w.rig.release(); await c.run(.8); c.end(); g.fitting = false; await g.do({ t: 'dive' }, true); return true;
  });
}
/** 游回水面，泡泡把館長送回地上，甩甩水換回原本的衣服 */
export async function surfaceScene(g: Game) {
  const w = g.w, me = w.me, v = me.tank; if (!v) return; await g.scene(async () => {
    const c = new Cine(g, short('surface')), sc = me.sc, sd = side(g, v) ?? { x: v.cx, z: v.cz, nx: 0, nz: 1, d: 0 }, top = v.base + v.sh.h, S = w.nav.near(sd.x + sd.nx * .8, sd.z + sd.nz * .8), yaw = Math.atan2(sd.nx, sd.nz), a = me.a, scl = a.root.scale; me.path = []; g.fitting = true; const p0 = me.p.clone(), bub = bigBubble(c); me.busy = true; a.play('swim', { fade: .25 }); g.au.play('swish');
    await c.run(.55, u => { me.p.y = lerp(p0.y, v.sh.h - .5 * sc, ease(u)); }); const o = a.root.position.clone(); me.leave(); me.x = o.x; me.y = o.y; me.z = o.z; scl.setScalar(sc); g.au.play('splash', .7); drops(g, V(o.x, top, o.z), .5 + sc * .6); bub.visible = true; a.play('tread', { fade: .2 }); w.rig.setMode('god'); /* 破水而出的瞬間用水花遮一下，鏡頭直接換到缸外 */ const fl = h('div.splash'); g.ui.over.append(fl); setTimeout(() => fl.remove(), 700); w.rig.cut({ x: (o.x + S[0]) / 2, y: Math.max(.7, top * .55), z: (o.z + S[1]) / 2, yaw: yaw + .4, pitch: .2, dist: Math.max(3, top * 1.7 + 1) * (tall() ? 1.45 : 1), fov: 38 });
    const wrap = (r: number) => { const s = scl.x; bub.position.set(me.x, me.y + .43 * s, me.z); bub.scale.setScalar(Math.max(.01, r * .56 * s)); }; const m = V((o.x * 2 + S[0]) / 3, Math.max(top, 1) + .75, (o.z * 2 + S[1]) / 3); await c.run(1.35, u => { const t = ease(u), q = 1 - t; me.x = o.x * q * q + m.x * 2 * t * q + S[0] * t * t; me.y = o.y * q * q + m.y * 2 * t * q; me.z = o.z * q * q + m.z * 2 * t * q + S[1] * t * t; scl.setScalar(lerp(sc, 1, ease(clamp(u * 1.2, 0, 1)))); me.ry = yaw; wrap(clamp(u * 5, 0, 1)); });
    me.y = 0; scl.setScalar(1); bub.visible = false; g.au.play('pop'); drops(g, V(me.x, .5, me.z), .8); c.cam({ x: me.x, y: .6, z: me.z, yaw: yaw + .25, pitch: .14, dist: tall() ? 3.6 : 2.8, fov: 36 }, 3); a.play('shake', { fade: .15 }); const dr = c.loop(() => { if (Math.random() < .5) w.fx.emit('drop', me.x, .4 + Math.random() * .5, me.z, { n: 1, c: '#cfeef5', v: .7, up: .5, s: .6, life: .6, g: 3 }); }); await c.run(.9); dr(); g.au.play('magic', .7); w.fx.emit('puff', me.x, .45, me.z, { n: 14, c: ['#eaf7fa', '#ffffff'], v: .5, up: .3, s: 1, life: .7, grow: .8, spread: .2 }); w.fx.sparkle(V(me.x, .6, me.z), 12); await me.a.dress(g.s.look).catch(() => { }); a.play('idle', { fade: .2 }); await c.run(.35); c.end(); me.busy = false; g.fitting = false; w.rig.release();
  });
}

// ── 二、扭蛋 ──
export async function gachaScene(g: Game): Promise<{ k: number; z: ZoneId; t: 0 | 1 | 2 | 3; sure: boolean } | null> {
  const w = g.w, me = w.me; return await g.held(async () => {
    const r = await g.do({ t: 'gacha' }); if (!r) return null; w.hidden.add(r.k); await g.scene(async () => {
      const c = new Cine(g, short('gacha')); w.stow.add('desk'); c.onEnd(() => { w.hidden.delete(r.k); w.stow.delete('desk'); }); w.rig.leave(); w.rig.setMode('god'); me.stop(); me.busy = true; const T = TIER[r.t], egg = c.add(await prop('egg-' + (r.t === 3 ? 'gold' : r.z))), coin = c.add(await prop('e-coin')); egg.visible = coin.visible = false; const hx = 2, hz = 1.32;
      if (Math.hypot(me.x - 2.55, me.z - 2.25) > .9) { me.x = 3.1; me.z = 2.9; me.ry = -2.4; } c.cam({ x: 2.05, y: .92, z: 1.5, yaw: .2, pitch: .1, dist: tall() ? 4.4 : 3.2, fov: 34 }, 3); await along(c, g, [[2.52, 2.14]], .8, 'walk'); me.ry = -2.55; me.a.play('coin', { fade: .15 });
      // 投幣
      await c.run(.35); coin.visible = true; const h0 = me.a.worldOf('handR').clone(), sl = V(hx + .26, .58, hz + .34); g.au.play('coin'); await c.run(.38, u => { coin.position.lerpVectors(h0, sl, ease(u)); coin.position.y += Math.sin(u * Math.PI) * .16; coin.rotation.y = u * 14; coin.scale.setScalar(1.15); }); await c.run(.12, u => { coin.position.z = sl.z - u * .06; coin.scale.setScalar(1.15 * (1 - u)); }); coin.visible = false; g.au.play('clack');
      // 轉動把手，蛋在玻璃球裡翻滾
      me.a.play('crank', { fade: .15 }); w.knob.q = new THREE.Quaternion(); const ax = V(0, 0, 1); c.onEnd(() => { w.knob.q = undefined; }); w.rig.shake = .5; w.globe.spin(1.7); for (let i = 0; i < 2; i++) { g.au.play('crank'); g.au.play('rattle', .8); await c.run(.72, u => { w.knob.q!.setFromAxisAngle(ax, -(i + ease(u)) * Math.PI); w.fixed.get('gacha')!.sq = Math.sin(u * 20) * .008; }); } w.fixed.get('gacha')!.sq = 0;
      // 蛋滾出來，掉進水盤，再慢慢浮起
      me.a.play('look', { fade: .3 }); egg.visible = true; const o = V(hx + .02, .27, hz + .3), tr = V(hx + .02, .2, hz + .47); c.cam({ x: 2.02, y: .42, z: 1.8, yaw: .1, pitch: .16, dist: tall() ? 2.7 : 2.1, fov: 34 }, 3.4); g.au.play('thud', .5); await c.run(.4, u => { egg.position.lerpVectors(o, tr, u); egg.position.y = lerp(o.y, tr.y, inn(u)) + Math.abs(Math.sin(u * 7)) * .03 * (1 - u); egg.scale.setScalar(.42); egg.rotation.set(u * 6, 0, u * 3); }); g.au.play('splash', .7); drops(g, tr, .42); await c.run(.34, u => { egg.position.y = tr.y - Math.sin(u * Math.PI) * .05; egg.rotation.x = lerp(6, Math.PI * 2, u); egg.rotation.z = 3 * (1 - u); });
      const bub = bigBubble(c), gl = c.add(halo('#ffffff', .1, 0)), ry = c.add(rays(T, .1, 0)); bub.visible = true; const up = V(2.02, 1.12, 2.35), lit = new THREE.Color('#ffffff'); g.au.play('rise', .8); let e = 0; c.cam({ x: 2.02, y: 1.08, z: 2.2, yaw: 0, pitch: .05, dist: tall() ? 3 : 2.3, fov: 34 }, 1.8); const steps = Array.from({ length: r.t + 1 }, (_, i) => i);
      const float = c.loop((dt, t) => { egg.rotation.set(Math.sin(t * 1.7) * .12, egg.rotation.y + dt * .9, Math.sin(t * 1.3) * .1); bub.position.copy(egg.position); gl.position.copy(egg.position).add(V(0, 0, -.1)); ry.position.copy(egg.position).add(V(0, 0, -.2)); ry.material.rotation += dt * .3; if ((e += dt) > .1 && egg.scale.x > .5) { e = 0; w.fx.emit(r.t > 1 ? 'star' : 'bubble', egg.position.x, egg.position.y, egg.position.z, { n: 1, c: '#' + lit.getHexString(), v: .4, up: .2, s: .45, life: .9, spread: .3 }); } });
      await c.run(1.5, u => { const t = ease(u); egg.position.lerpVectors(tr, up, t); egg.position.x += Math.sin(u * 9) * .05 * (1 - u); egg.scale.setScalar(lerp(.42, 1.15, t)); bub.scale.setScalar(.36 * t + .02); gl.scale.setScalar(1.7 * t); gl.material.opacity = .35 * t; });
      /* 光的顏色一階一階往上，停在最後的稀有度 */ for (const i of steps) { g.au.play(i === r.t ? (i > 1 ? 'shine' : 'chime1') : 'chime0'); const a = lit.clone(), b = new THREE.Color(TIER[i]); await c.run(i === r.t ? .5 : .42, u => { lit.lerpColors(a, b, ease(u)); gl.material.color.copy(lit); ry.material.color.copy(lit); gl.material.opacity = .35 + .4 * Math.sin(u * Math.PI) + .2 * u; ry.material.opacity = (.12 + i * .13) * (i === r.t ? u : .5); ry.scale.setScalar(1.6 + i * .5); }); if (i === r.t && i > 1) { w.fx.confetti(egg.position, 34); w.fx.sparkle(egg.position, 22, [TIER[i], '#fff']); } }
      const label = h('div.gname', { style: { '--c': T } }, h('span.tier', { style: { background: T, color: '#3f3a46' } }, TIERN[r.t] + (r.sure ? '・保底' : '')), h('b.sm', null, ZONE[r.z as ZoneId].n.replace('展區', '') + '的蛋')); c.el.append(label); await c.tap('點一下戳破泡泡', 6);
      // 戳破泡泡，抱去孵化台
      g.au.play('pop'); drops(g, egg.position, .6); bub.visible = false; label.classList.add('out'); setTimeout(() => label.remove(), 260); float(); gl.visible = ry.visible = false; const i = Math.max(0, g.st.s.eggs.findIndex(x => x.k === r.k)), nest = EGG(Math.min(i, 5)), P: P2 = [clamp(nest.x, 4.3, 5.7), 2.25]; me.a.play('holdwalk', { fade: .25 }); const s = egg.position.clone(), carry = () => { const l = me.a.worldOf('handL'), q = me.a.worldOf('handR'); return l.clone().add(q).multiplyScalar(.5).add(V(Math.sin(me.ry) * .03, .06, Math.cos(me.ry) * .03)); }; await c.run(.45, u => { egg.position.lerpVectors(s, carry(), ease(u)); egg.position.y += Math.sin(u * Math.PI) * .12; egg.scale.setScalar(lerp(1.15, .72, u)); egg.rotation.y *= .9; });
      const hold = c.loop(() => { egg.position.copy(carry()); egg.rotation.set(0, me.ry, 0); }); c.cam({ x: nest.x, y: .62, z: 1.7, yaw: .24, pitch: .2, dist: tall() ? 4 : 3, fov: 34 }, 2.2); await along(c, g, [P], 1.7, 'holdwalk'); await c.run(.2, u => { me.ry = lerp(me.ry, Math.PI, u); }); me.ry = Math.PI; hold(); const f = egg.position.clone(), to = nest.clone().add(V(0, .144, 0)); me.a.play('push', { fade: .2 }); await c.run(.4, u => { egg.position.lerpVectors(f, to, ease(u)); egg.position.y += Math.sin(u * Math.PI) * .12; }); g.au.play('pop', .6); w.fx.sparkle(to, 8); me.a.play('cheer', { fade: .2 }); await c.run(.55); c.end(); me.busy = false;
    }); return r;
  });
}

// ── 三、孵化 ──
export interface Born extends Hatched { /** 救援來的哺乳動物，沒有蛋 */ resc?: 1; k: number; isNew: boolean; ks: number[]; tank: number | null }
const KIND: Record<string, string> = { crawl: 'crab', jelly: 'jelly', ray: 'ray', slow: 'shell', squid: 'jelly', paddle: 'axo', root: 'eel', upright: 'horse', mola: 'round', whale: 'fish', fish: 'fish' };
const PATHS: Record<string, string> = { fish: 'M20 64C44 34 86 34 108 60L128 38C124 56 124 74 128 92L108 70C86 96 44 94 20 64Z', round: 'M24 64C30 30 90 26 100 40L108 16L110 60L108 112L100 88C90 102 30 98 24 64Z', crab: 'M34 72C34 48 100 48 100 72C100 92 34 92 34 72ZM34 58L16 42L28 32L40 52ZM100 58L118 42L106 32L94 52ZM30 78L12 92M104 78L122 92', jelly: 'M30 62C30 20 104 20 104 62ZM40 62L36 106L44 66ZM58 62L56 116L64 66ZM78 62L82 112L84 66ZM96 62L102 102L100 64Z', ray: 'M14 60C40 28 94 28 120 60C100 70 82 82 70 90L68 124L64 90C52 82 34 70 14 60Z', shell: 'M30 84C26 40 96 32 102 70C104 88 80 92 30 84Z', axo: 'M24 60C30 44 58 50 80 56L124 62L80 74C58 82 28 80 24 60ZM30 48L22 32L38 46Z', eel: 'M60 124C48 96 80 80 64 56C56 40 70 24 82 34C92 44 80 56 80 70C82 92 66 100 72 124Z', horse: 'M56 26L38 40L56 44C44 62 58 78 62 92C64 108 46 108 48 98L40 98C40 120 76 120 74 92C74 76 84 70 80 48C80 30 68 20 56 26Z' };
function shadow(mode: string) { const cv = document.createElement('canvas'); cv.width = cv.height = 144; const x = cv.getContext('2d')!; x.filter = 'blur(2px)'; x.fillStyle = x.strokeStyle = '#1d2f45'; x.lineWidth = 6; const p = new Path2D(PATHS[KIND[mode] ?? 'fish']); x.fill(p); if (mode === 'crawl') x.stroke(p); const t = new THREE.CanvasTexture(cv), m = new THREE.Mesh(new THREE.PlaneGeometry(.24, .24), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: .4, depthWrite: false, fog: false })); m.renderOrder = 7000; return m; }
/** 展示中的生物 */
class Star {
  p = V(); yaw = 0; pitch = 0; roll = 0; s = 1; q: Show; constructor(g: Game, public id: string, public sp: Species, sync = 0) { this.q = { id, M: new THREE.Matrix4(), pose: { ph: sync, amp: .8, bend: 0, fl: 0, k: 0, glow: .1, seed: sync }, mode: MODE_NO[sp.mode], aq: new Float32Array([.98, 1.02, 1.05, 3]), px: 900 }; g.w.show.push(this.q); }
  put(dt: number, v = 1) { const o = this.q.pose; o.ph += dt * (this.sp.mode === 'jelly' ? 2.4 : 5 + v * 7); this.q.aq[3] = this.p.y + .7; this.q.M.compose(this.p, new THREE.Quaternion().setFromEuler(new THREE.Euler(-this.pitch, this.yaw, this.roll, 'YXZ')), V(1, 1, 1).multiplyScalar(Math.max(.001, this.s))); }
}
/** 依序孵化；最後一顆才飛去魚缸 */
export async function hatchScene(g: Game, ks: number[]): Promise<Born[]> {
  const w = g.w, me = w.me, all: Born[] = []; const fast0 = short('hatch');
  await g.held(async () => g.scene(async () => {
    w.rig.leave(); w.rig.setMode('god'); me.stop(); me.busy = true; me.x = 3.95; me.z = 2.35; me.ry = 1.2; me.a.play('look', { fade: .2 }); const quiet = w.crowd;
    for (let n = 0; n < ks.length; n++) {
      const e = g.st.s.eggs.find(x => x.k === ks[n]); if (!e) continue; const idx = g.st.s.eggs.indexOf(e), th = w.eggs.get(e.k), r = await g.do({ t: 'hatch', k: e.k }) as Omit<Born, 'k'> | undefined; if (!r) break; const b: Born = { ...r, k: e.k }; all.push(b); const sp = SP[b.sp]; await one(g, new Cine(g, fast0 || n > 0), b, sp, e.z, idx, th, n, ks.length);
    } w.crowd = quiet; me.a.play('idle', { fade: .2 }); me.busy = false; w.env.darkTo = 0;
  })); return all;
}
/** 救援任務完成：泡泡載著康復的動物從海上飄回來 */
export async function rescueScene(g: Game): Promise<Born | null> {
  const w = g.w, me = w.me; let out: Born | null = null; await g.held(async () => g.scene(async () => {
    const r = await g.do({ t: 'rescued' }) as Omit<Born, 'k'> | undefined; if (!r) return; const b: Born = out = { ...r, k: r.ks[0], resc: 1 }, quiet = w.crowd; w.rig.leave(); w.rig.setMode('god'); me.stop(); me.busy = true; me.x = 3.95; me.z = 2.35; me.ry = 1.2; me.a.play('look', { fade: .2 }); await one(g, new Cine(g), b, SP[b.sp], SP[b.sp].z, 0, undefined, 0, 1); w.crowd = quiet; me.a.play('idle', { fade: .2 }); me.busy = false; w.env.darkTo = 0;
  })); return out;
}
/** 專注結束時，看看正在休養的牠 */
export async function rescuePeek(g: Game, sp: string, done: boolean) {
  const w = g.w, md = await fishModel(sp), c = new Cine(g), O = V(5, 1.3, 2.2), st = new Star(g, sp, SP[sp]), water = bigBubble(c), S = .8 / Math.max(1, md.box.max.y - md.box.min.y); water.visible = true; c.onEnd(() => { w.show = []; }); c.cam({ x: O.x, y: O.y, z: O.z, yaw: .1, pitch: .08, dist: tall() ? 3.9 : 2.9, fov: 34 }, 2.6); g.au.play('swish');
  const live = c.loop((dt, t) => { const k = out(clamp(t / .8, 0, 1)); st.p.set(O.x + Math.sin(t * .9) * .05, O.y + Math.sin(t * 1.5) * .04, O.z); st.yaw = 1.15 + Math.sin(t * .7) * .35; st.s = S * k; st.q.pose.k = clamp(Math.sin(t * 1.4), 0, 1) * .5; st.put(dt, .5); water.position.copy(st.p); water.scale.setScalar(Math.max(.01, .66 * k)); }); await c.run(1.1); w.fx.hearts(O, 7); g.au.play('pop'); if (done) { g.au.play('done'); w.fx.confetti(O, 40); g.ui.banner(`${SP[sp].n}恢復精神了！`, '可以接牠回館裡了'); } await c.run(done ? 2.4 : 1.3); live(); c.end();
}
async function one(g: Game, c: Cine, b: Born, sp: Species, z: ZoneId, idx: number, th: { hide: boolean } | undefined, n: number, of: number) {
  const w = g.w, me = w.me, id = b.sp + (b.alt ? '-alt' : ''), gold = b.from === 3, kind = gold ? 'gold' : z, [egg, cr, md] = await Promise.all([prop('egg-' + kind), prop('eggc-' + kind), fishModel(id)]); c.add(egg); c.add(cr); cr.visible = false; if (th) th.hide = true; w.hidden.add(b.k); c.onEnd(() => { w.hidden.delete(b.k); w.show = []; });
  const nest = EGG(Math.min(idx, 5)).add(V(0, .144, 0)), O = V(5, 1.24, 2.0), T0 = TIER[b.from], T1 = TIER[sp.t], gl = c.add(halo(T0, 1.2, 0)), ry = c.add(rays(T0, 2, 0)), sh = c.add(shadow(sp.mode)); sh.visible = false; egg.position.copy(nest); egg.scale.setScalar(.72); w.env.darkTo = .45; const D = tall() ? 3.7 : 2.7;
  let amb = () => { }; const lid = cr.parts.lid, ly = lid.position.y;
  if (b.resc) { // 沒有蛋：大泡泡從海面上慢慢飄下來
    egg.visible = false; gl.material.color.set(T1); ry.material.color.set(T1); const q = bigBubble(c), a = O.clone().add(V(1.5, 2.6, 1.1)); q.visible = true; const who = new Star(g, id, sp); let z0 = 0; c.cam({ x: 5, y: O.y + .3, z: O.z, yaw: .06, pitch: .1, dist: D * 1.25, fov: 34 }, 3); g.au.play('fly', .7); amb = c.loop(dt => { gl.position.copy(O).add(V(0, 0, -.3)); ry.position.copy(O).add(V(0, 0, -.45)); ry.material.rotation += dt * .25; });
    await c.run(2.3, (u, dt) => { const t = ease(u); q.position.lerpVectors(a, O, t); q.position.x += Math.sin(u * 9) * .16 * (1 - u); q.position.y += Math.sin(u * 7) * .06 * (1 - u); q.scale.setScalar(.3 + .02 * Math.sin(u * 22)); who.p.copy(q.position); who.yaw = 1.1 + Math.sin(u * 6) * .3; who.s = .34 / Math.max(1, md.box.max.y - md.box.min.y); who.put(dt, .5); gl.material.opacity = .4 * u; ry.material.opacity = .2 * u; if ((z0 += dt) > .06) { z0 = 0; w.fx.emit('bubble', q.position.x, q.position.y - .2, q.position.z, { n: 1, v: .08, up: .1, s: .35, life: 1, spread: .15 }); } }); c.cam({ x: 5, y: O.y - .03, z: O.z, dist: D }, 3); g.au.play('chime0'); await c.run(.45, (u, dt) => { q.scale.setScalar(.3 * (1 + .25 * inn(u))); who.put(dt, .5); }); q.visible = false; w.show = [];
  } else {
  // 蛋浮到眼前
  c.cam({ x: 5, y: O.y - .03, z: O.z, yaw: .06, pitch: .06, dist: D, fov: 34 }, 3); g.au.play('lift'); await c.run(.8, u => { egg.position.lerpVectors(nest, O, ease(u)); egg.position.y += Math.sin(u * Math.PI) * .1; egg.scale.setScalar(lerp(.72, 1.75, ease(u))); egg.rotation.y = u * Math.PI * 2; });
  sh.visible = true; amb = c.loop((dt, t) => { gl.position.copy(O).add(V(0, 0, -.3)); ry.position.copy(O).add(V(0, 0, -.45)); ry.material.rotation += dt * .25; sh.position.copy(egg.visible ? egg.position : cr.position).add(V(Math.sin(t * 2.2) * .035, Math.sin(t * 3.1) * .03, .31)); sh.rotation.set(0, Math.sin(t * 2.2) > 0 ? 0 : Math.PI, Math.sin(t * 5) * .16); (sh.material as THREE.MeshBasicMaterial).opacity = .22 + .16 * Math.sin(t * 4) ** 2; sh.scale.setScalar(1 + Math.sin(t * 6) * .06); }); (sh.material as THREE.MeshBasicMaterial).side = THREE.DoubleSide;
  // 搖晃：越來越用力
  const wob = async (a: number, d: number, m: THREE.Object3D) => { g.au.play('thud', a * 2); await c.run(d, u => { const q = Math.sin(u * Math.PI * 5) * a * (1 - u); m.rotation.z = q; m.position.set(O.x - q * .16, O.y + Math.abs(q) * .06, O.z); gl.material.opacity = a * 1.1 * Math.sin(u * Math.PI); }); m.rotation.z = 0; };
  await wob(.16, .5, egg); await c.run(.18); await wob(.26, .55, egg); await c.run(.12);
  // 裂開一條縫，光透出來
  egg.visible = false; cr.visible = true; cr.position.copy(O); cr.scale.setScalar(1.75); cr.rotation.y = egg.rotation.y; g.au.play('clack'); g.au.play('chime0'); await c.run(.3, u => { lid.position.y = ly + .012 * back(u); gl.material.opacity = .5 * u; ry.material.opacity = .22 * u; }); await wob(.2, .4, cr);
  if (b.up) { // 升級：光的顏色整個換掉
    g.au.play('rise', .7); const t0 = new THREE.Color(T0), t1 = new THREE.Color(T1), s0 = O.clone(); await c.run(.75, u => { cr.position.copy(s0).add(V((Math.random() - .5) * .02 * u, (Math.random() - .5) * .02 * u, 0)); cr.scale.setScalar(1.75 * (1 + .12 * u)); gl.material.color.lerpColors(t0, t1, inn(u)); ry.material.color.copy(gl.material.color); gl.material.opacity = .5 + .5 * u; gl.scale.setScalar(1.2 + 1.4 * u); }); const f = h('div.upg', { style: { '--c': T1 } }, '升級！'); c.el.append(f); setTimeout(() => f.remove(), 1500); g.au.play('level'); w.fx.sparkle(O, 26, [T1, '#ffffff']); w.rig.shake = .5; await c.run(.5, u => { cr.scale.setScalar(lerp(1.96, 1.75, back(u))); });
  } else { gl.material.color.set(T1); ry.material.color.set(T1); }
  }
  // 蛋殼打開
  sh.visible = false; g.au.play('burst'); if (sp.t > 1 || b.alt) g.au.play('shine'); w.rig.shake = .4; if (!prefs.reduce) { const f = h('div.gflash.on'); c.el.append(f); setTimeout(() => f.remove(), 700); } w.fx.emit('bubble', O.x, O.y, O.z, { n: 30, v: .9, up: .5, s: .7, life: 1.3, spread: .15 }); w.fx.sparkle(O, 20, [T1, '#ffffff', '#ffe9a8']); const water = bigBubble(c); water.visible = true; water.position.copy(O); const R = .66;
  const S = (.86 / Math.max(1, (md.box.max.y - md.box.min.y) * 1.05, (md.box.max.x - md.box.min.x) * .72)), st = new Star(g, id, sp), tw = b.twin ? new Star(g, id, sp, 3) : null, stars = tw ? [st, tw] : [st], big = b.size > 0 ? 1.32 : b.size < 0 ? .56 : 1; let show = S * big * (tw ? .74 : 1); const C = V(O.x, O.y + (tall() ? .04 : .02), O.z);
  void c.run(.7, u => { lid.position.y = ly + out(u) * .75; lid.rotation.set(-u * 2.4, 0, u * 1.2); const q = Math.max(.001, 1 - inn(clamp(u * 1.4 - .4, 0, 1))); cr.scale.setScalar(1.75 * q); cr.position.y = O.y - inn(u) * .35; if (u >= 1) cr.visible = false; });
  // 繞著光游一圈，再游進中間的水球
  g.au.play('swish'); me.a.play('cheer', { fade: .2 }); let tr = 0; const walk = ['crawl', 'slow', 'root'].includes(sp.mode), giant = b.size > 0; const spin = tw ? 2.2 : giant ? 1.35 : 1.6; await c.run(tw ? 1.9 : 1.6, (u, dt) => {
    const a = u * Math.PI * 2 * (walk ? .5 : spin * .7), rr = walk ? .1 : lerp(.12, .72, Math.sin(Math.min(1, u * 1.25) * Math.PI)); stars.forEach((s, i) => { const q = a + i * Math.PI, y = Math.sin(a * .9 + i * 2) * .16 * (1 - u); s.p.set(C.x + Math.sin(q) * rr, C.y + y, C.z + Math.cos(q) * rr * .8); s.yaw = q + Math.PI / 2; s.roll = -.25 * (1 - u); s.s = show * clamp(giant ? ease(u) * .75 + .1 : ease(clamp(u * 2.6, 0, 1)), 0, 1); s.q.pose.amp = 1.2; s.put(dt, 1.6); });
    water.scale.setScalar(Math.max(.01, R * back(clamp(u * 1.3, 0, 1)))); water.scale.y *= 1 + Math.sin(u * 14) * .03 * (1 - u); if ((tr += dt) > .035) { tr = 0; for (const s of stars) w.fx.emit(sp.t > 1 || b.alt ? 'star' : 'bubble', s.p.x, s.p.y, s.p.z, { n: 1, c: b.alt ? ['#ff9fb0', '#ffd48a', '#a6e0b4', '#9ecbff', '#d3b0ff'] : [T1, '#ffffff'], v: .06, up: .12, s: .5, life: .9, spread: .06 }); } });
  const base = stars.map(s => ({ p: s.p.clone(), yaw: s.yaw })), want = (i: number) => tw ? (i ? -1.15 : 1.15) : 1.12, spot = (i: number) => tw ? V(C.x + (i ? .23 : -.23), C.y + (i ? -.1 : .1), C.z) : C;
  // 特別的登場
  if (giant) { g.au.play('gong', .6); w.rig.shake = .7; c.cam({ dist: D * 1.18 }, 2.4); } if (b.size < 0) { g.au.play('mew', .5); c.cam({ dist: D * .74 }, 2.6); }
  await c.run(giant ? .95 : .6, (u, dt) => stars.forEach((s, i) => { const t = ease(u); s.p.lerpVectors(base[i].p, spot(i), t); const d = Math.atan2(Math.sin(want(i) - base[i].yaw), Math.cos(want(i) - base[i].yaw)); s.yaw = base[i].yaw + d * t; s.roll = 0; s.s = giant ? show * lerp(.85, 1, back(u)) : show; if (giant) water.scale.setScalar(R * lerp(1, 1.2, t)); s.put(dt, 1); }));
  if (b.alt) { const ring = c.add(new THREE.Mesh(new THREE.TorusGeometry(1, .035, 10, 60), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }))); ring.position.copy(C); g.au.play('magic'); void c.run(1, u => { ring.scale.setScalar(.2 + u * 1.1); ring.material.opacity = 1 - u; ring.material.color.setHSL(u, .8, .72); }); }
  if (sp.t === 3) { w.env.darkTo = .8; w.fx.confetti(C, 60); g.au.play('done'); } else if (sp.t === 2 || b.alt || b.twin || b.size) { w.fx.confetti(C, 34); g.au.play('quest'); } else g.au.play('get');
  gl.scale.setScalar(2.2 + sp.t * .4); void c.run(.5, u => { gl.material.opacity = lerp(.5, .3 + sp.t * .07, u); ry.material.opacity = (.1 + sp.t * .14) * u; ry.scale.setScalar(2.4 + sp.t * .6); }); const idle = c.loop((dt, t) => stars.forEach((s, i) => { const q = spot(i); s.p.set(q.x + Math.sin(t * .9 + i) * .03, q.y + Math.sin(t * 1.4 + i * 2) * .03, q.z); s.yaw = want(i) + Math.sin(t * .7) * .28; s.q.pose.k = clamp(Math.sin(t * .8 - 1), 0, 1) * .6; s.q.pose.amp = .7; s.put(dt, .4); water.rotation.y = t * .3; }));
  const tags = [b.isNew ? '新夥伴' : '', b.alt ? `異色・${sp.alt}` : '', b.twin ? '雙胞胎' : '', b.size > 0 ? '巨大' : b.size < 0 ? '迷你' : '', b.sure ? '保底驚喜' : ''].filter(Boolean);
  const name = h('div.gname', { style: { '--c': T1 } }, h('span.tier', { style: { background: T1, color: '#3f3a46' } }, b.resc ? '救援夥伴' : TIERN[sp.t]), h('b', null, [...sp.n].map((x, i) => h('i', { style: { animationDelay: i * 60 + 'ms' } }, x))), h('div.gtags', null, tags.map((x, i) => h('span', { style: { animationDelay: .3 + i * .12 + 's' } }, x)))); c.el.append(name); c.hold();
  // 資訊卡
  const home = b.tank === null ? null : g.st.s.tanks.find(t => t.k === b.tank) ?? null, cf = home ? comfort(g.st.s, { sp: b.sp }, home) : null; await new Promise<void>(res => { const last = n === of - 1, card = h('div.res', null, h('div.card', null, h('p', { style: { lineHeight: '1.6' } }, sp.fact), h('p.mut', { style: { margin: '8px 0 12px', fontSize: '.92em' } }, home ? `會住進「${tankName(home)}」・舒適度 ${'★'.repeat(cf!.n)}${'☆'.repeat(5 - cf!.n)}` : `還沒有適合的缸，先在保育區休息。牠需要${sp.w === 'f' ? '淡水' : '海水'}的${sp.room === 3 ? '大型水槽或水池' : sp.room === 2 ? '長型缸以上的大小' : '缸，而且要有空位'}。`), h('div.row', null, btn(last ? home ? '送牠回家' : '歡迎你' : `下一顆（${n + 2}／${of}）`, () => { card.remove(); g.au.play('tap'); res(); }, { c: 'main wide', i: last ? 'fish' : 'next' })))); c.el.append(card); (card.querySelector('.main') as HTMLElement).focus(); });
  name.remove(); idle(); amb(); gl.visible = ry.visible = false; w.env.darkTo = 0;
  // 泡泡帶牠游進魚缸
  const tv = b.tank === null || n < of - 1 ? null : w.tanks.get(b.tank); if (tv) { const top = tv.base + tv.sh.h, E = tv.world(0, 0, 0, V()); E.y = top + .25; const s0 = show, s1 = sp.len * .55, r0 = water.scale.x, mid = C.clone().lerp(E, .5); mid.y = Math.max(C.y, E.y) + .9; const dst = C.distanceTo(E), d = clamp(dst * .22, 1.1, 2.2); g.au.play('fly', .7); const fol = c.loop(() => { const q = w.rig.cine; if (q) { q.x = st.p.x; q.y = st.p.y - .1; q.z = st.p.z; } }); c.cam({ dist: Math.max(D * 1.15, top * 1.6 + 1), pitch: .3 }, 4); let bz = 0; await c.run(d, (u, dt) => { const t = ease(u), q = 1 - t, a = q * q, m2 = 2 * t * q, e2 = t * t; const px = st.p.x, pz = st.p.z; stars.forEach((s, i) => { s.p.set(C.x * a + mid.x * m2 + E.x * e2, C.y * a + mid.y * m2 + E.y * e2, C.z * a + mid.z * m2 + E.z * e2); if (i) s.p.x += .12 * q; s.s = lerp(s0, s1, t); s.pitch = 0; }); const y = Math.atan2(st.p.x - px, st.p.z - pz); if (dt) stars.forEach(s => { s.yaw += Math.atan2(Math.sin(y - s.yaw), Math.cos(y - s.yaw)) * Math.min(1, dt * 7); s.put(dt, 1.4); }); water.position.copy(st.p); water.scale.setScalar(lerp(r0, Math.max(.14, s1 * .85), t)); if ((bz += dt) > .05) { bz = 0; w.fx.emit('bubble', st.p.x, st.p.y, st.p.z, { n: 2, v: .12, up: .1, s: .35, life: 1, spread: .2 }); } }); fol(); await c.run(.25, (u, dt) => { stars.forEach(s => { s.p.y = lerp(E.y, top - .1, inn(u)); s.pitch = -.8 * u; s.put(dt, 1.5); }); water.position.copy(st.p); }); water.visible = false; g.au.play('splash'); drops(g, V(E.x, top + .02, E.z), .6); }
  else { g.au.play('pop'); w.fx.emit('bubble', C.x, C.y, C.z, { n: 18, v: .6, up: .4, s: .6, life: 1 }); }
  c.end(); w.show = []; if (tv) { w.hidden.delete(b.k); const v = tv; g.after.push(() => { v.fry.filter(f => b.ks.includes(f.f.k)).forEach((f, i) => { f.p.set((i - .5) * .1, v.sh.h * .82, 0); f.v = .4; }); g.openTank(v.t.k); }); }
}
export const eggThumb = (z: string, t: number) => thumb('egg-' + (t === 3 ? 'gold' : z)); void ico;
