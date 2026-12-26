// 館長（走路與潛水）、訪客和售票員
import * as THREE from 'three';
import { HumanActor } from '../gfx/actor';
import { CLERK, VISITORS } from '../data/people';
import { Mover, Nav } from './nav';
import type { TankView } from './tanks';
import type { Look } from '../engine/state';
const cl = THREE.MathUtils.clamp, wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
export class Keeper extends Mover {
  a = new HumanActor(); ready = false; ix = 0; iz = 0; run = false; busy = false; look!: Look; /** 潛水中的魚缸 */ tank: TankView | null = null; p = new THREE.Vector3(); vel = new THREE.Vector3(); sc = 1; up = 0; /** 順著視線上浮或下潛 */ lift = 0; private tilt = 0; private bub = 0; private act = 0; act3 = 0; hide = false;
  constructor(nav: Nav, private scene: THREE.Object3D) { super(nav); }
  async load(look: Look) { this.look = look; await this.a.load(look); this.scene.add(this.a.root); this.ready = true; }
  /** 演出或摸魚：播完後自動回到待機 */
  do(clip: string, o: { speed?: number; fade?: number } = {}): Promise<void> { return new Promise(r => { this.busy = true; const d = this.a.once(clip, () => { this.busy = false; r(); }, o); this.act = d + .2; const n = ++this.act3; setTimeout(() => { if (this.act3 === n && this.busy) { this.busy = false; r(); } }, d * 1000 + 900); }); }
  /** 進到缸裡：身體照水深縮小 */
  dive(t: TankView) { this.tank = t; this.sc = diveScale(t); this.p.set(0, t.sh.h * .6, 0); this.vel.set(0, 0, 0); this.stop(); this.tilt = 0; for (const v of t.decs.values()) v.t.fade = .002; } leave() { if (this.tank) for (const v of this.tank.decs.values()) v.t.fade = 0; this.tank = null; this.sc = 1; this.a.root.scale.setScalar(1); this.a.root.rotation.set(0, this.ry, 0); }
  world(out = new THREE.Vector3()) { return this.tank ? this.tank.world(this.p.x, this.p.y, this.p.z, out) : out.set(this.x, this.y, this.z); }
  update(dt: number, cam: THREE.Camera) {
    if (!this.ready) return; const a = this.a, R = a.root; if (this.act > 0) { this.act -= dt; } if (this.tank) this.swim(dt); else if (!this.hide) { if (!this.busy) { if (Math.hypot(this.ix, this.iz) > .06) this.steer(this.ix, this.iz, dt, this.run ? 2.5 : 1.55); else this.follow(dt, this.path.length && Math.hypot(this.path[this.path.length - 1][0] - this.x, this.path[this.path.length - 1][1] - this.z) > 5 ? 2.4 : 1.5); if (this.v > .08) a.move(this.v > 1.9 ? 'run' : 'walk', this.v); else a.play('idle'); } R.position.set(this.x, this.y, this.z); R.rotation.set(0, this.ry, 0); } R.visible = !this.hide; const d = cam.position.distanceTo(R.position); a.setFar(d > 9 && !this.tank); a.update(dt);
  }
  private swim(dt: number) {
    const T = this.tank!, sc = this.sc, a = this.a, R = a.root, sp = .95 * Math.pow(sc, .55) * cl(T.sh.w / 8, 1, 2) * (this.run ? 1.5 : 1), v = this.vel; let ix = this.ix, iz = this.iz, iy = cl(this.up + this.lift, -1, 1); if (this.path.length) { const [x, z] = this.path[0], q = T.local(new THREE.Vector3(x, this.goY, z), new THREE.Vector3()).sub(this.p), d = q.length(); if (d < .05 + .15 * sc || Math.hypot(ix, iz) > .1 || Math.abs(this.up) > .1) { this.path = []; const f = this.onEnd; this.onEnd = null; if (d < .06 + .16 * sc) f?.(); } else { const w = T.world(this.p.x + q.x, this.p.y, this.p.z + q.z, new THREE.Vector3()).sub(T.world(this.p.x, this.p.y, this.p.z, new THREE.Vector3())); const k = Math.min(1, d / (.3 * sc) + .2) / d; ix = w.x * k; iz = w.z * k; iy = q.y * k; } }
    if (this.busy) ix = iz = iy = 0; const e = 1 - Math.exp(-dt * (Math.hypot(ix, iy, iz) > .05 ? 5 : 3.6)); const c = Math.cos(T.ry), s = Math.sin(T.ry), lx = ix * c - iz * s, lz = ix * s + iz * c; v.x += (lx * sp - v.x) * e; v.z += (lz * sp - v.z) * e; v.y += (iy * sp * .75 - v.y) * e; this.p.addScaledVector(v, dt); const m = .3 * sc; T.sh.clamp(this.p, m); const lo = T.sh.climb(this.p.x, this.p.z) + .06 * sc, hi = T.sh.h - .55 * sc; this.p.y = cl(this.p.y, Math.min(lo, hi), Math.max(lo, hi)); if (T.sh.tube) { const e2 = Math.hypot(this.p.z / .82, this.p.y / 1.34); if (e2 < 1) { const k = 1 / Math.max(.2, e2); this.p.z *= k; this.p.y = Math.max(this.p.y * k, lo); } }
    this.v = v.length(); const h = Math.hypot(v.x, v.z); if (h > .05 * sc && !this.busy) { const yaw = Math.atan2(v.x, v.z) + T.ry; this.ry += wrap(yaw - this.ry) * (1 - Math.exp(-dt * 6)); } else if (this.face !== null) this.ry += wrap(this.face - this.ry) * (1 - Math.exp(-dt * 6)); const go = this.v > .12 * sp; this.tilt += ((go ? cl(-v.y / (h + .02) * .6, -.8, .8) : 0) - this.tilt) * (1 - Math.exp(-dt * 4)); if (!this.busy) a.play(go ? this.v > sp * .9 ? 'swim' : 'glideswim' : 'tread', { fade: .45 });
    T.world(this.p.x, this.p.y, this.p.z, R.position); R.position.y += Math.sin(performance.now() * .0013) * .012 * sc - .16 * sc; R.scale.setScalar(sc); R.rotation.set(this.tilt, this.ry, 0, 'YXZ'); this.bub -= dt; if (this.bub < 0) { this.bub = .7 + Math.random() * 1.6; this.onBubble?.(a.worldOf('head'), sc); }
  }
  goY = 0; onBubble: ((p: THREE.Vector3, sc: number) => void) | null = null;
}
export const diveScale = (t: TankView) => cl(t.sh.h * .24 / .86, .16, .62);
/** 會逛展的客人：先排隊買票，再走到魚缸前看一會兒，然後去下一個 */
export class Guest extends Mover {
  a: HumanActor; t = 0; mood: 'walk' | 'look' | 'rest' = 'look'; at: THREE.Vector3 | null = null; ready = false; talk = 0; gone = false; name: string; lines: string[];
  constructor(nav: Nav, public id: string, scene: THREE.Object3D) {
    super(nav); const v = VISITORS.find(q => q.id === id)!; this.name = v.name; this.lines = v.lines; this.a = new HumanActor(v.look ? 'curator' : id, false); this.a.load(v.look && { ...v.look, suit: 0 }).then(() => { if (this.gone) { this.a.dispose(); return; } scene.add(this.a.root); this.ready = true; }).catch(() => { }); [this.x, this.z] = nav.rnd(); this.t = Math.random() * 4; this.ry = Math.random() * 6;
  }
  dispose() { this.gone = true; if (this.ready) this.a.dispose(); }
  /** 排隊中：走到位置後面向售票亭 */ line: { x: number; z: number; ry: number; here: boolean } | null = null;
  queue(x: number, z: number, ry: number, look: THREE.Vector3) { const o = this.line; if (o && Math.hypot(o.x - x, o.z - z) < .01) return true; const l: NonNullable<Guest['line']> = { x, z, ry, here: false }; this.line = l; if (this.go(x, z, () => { l.here = true; this.face = ry; this.at = look; })) return true; this.line = null; return false; }
  /** 買好票，去看魚 */
  off() { this.line = null; this.stop(); this.at = null; this.mood = 'look'; this.t = 0; }
  /** 播一次動作，這段時間不會走動 */
  act(clip: string) { this.stop(); this.talk = this.a.once(clip, () => this.a.play('idle')) + .1; }
  update(dt: number, cam: THREE.Camera, spots: { x: number; z: number; p: THREE.Vector3 }[]) {
    if (!this.ready) return; const a = this.a; this.t -= dt; if (this.talk > 0) { this.talk -= dt; if (!this.line) this.stop(); } else if (!this.line && this.t < 0 && !this.path.length) { if (this.mood !== 'walk' || !spots.length) { const s = spots.length && Math.random() < .8 ? spots[Math.floor(Math.random() * spots.length)] : null, [x, z] = s ? [s.x + (Math.random() - .5) * .9, s.z + (Math.random() - .5) * .5] : this.nav.rnd(); this.mood = 'walk'; this.at = s?.p ?? null; if (!this.go(x, z, () => { this.mood = this.at ? 'look' : 'rest'; this.t = 5 + Math.random() * 12; if (this.at) this.face = Math.atan2(this.at.x - this.x, this.at.z - this.z); })) this.t = 2; else this.t = 30; } else this.mood = 'rest'; }
    this.follow(dt, .85); a.look = this.line?.here || this.mood === 'look' ? this.at : null; if (this.talk <= 0) { if (this.v > .05) a.move('walk', this.v); else a.play('idle'); } a.root.position.set(this.x, 0, this.z); a.root.rotation.y = this.ry; pace(a, cam); a.update(dt);
  }
}
/** 遠的人用簡化模型，動作也隔幾格才算 */
const pace = (a: HumanActor, cam: THREE.Camera) => { const d = cam.position.distanceTo(a.root.position); a.setFar(d > 7); a.every = d > 16 ? 3 : d > 9 ? 2 : 1; };
/** 售票亭裡的售票員：站在窗口後面，跟著售票亭一起搬家 */
export class Clerk {
  a = new HumanActor('curator', false); ready = false; look: THREE.Vector3 | null = null; private busy = 0;
  constructor(scene: THREE.Object3D) { this.a.load({ ...CLERK.look, suit: 0 }).then(() => { scene.add(this.a.root); /* 屋簷下光線暗，不再疊上陰影，臉才看得清楚 */ this.a.root.traverse(o => { o.receiveShadow = false; }); this.ready = true; }).catch(() => { }); }
  act(clip: string) { if (this.ready) this.busy = this.a.once(clip, () => this.a.play('idle')); }
  update(dt: number, cam: THREE.Camera, p: THREE.Vector3, ry: number, hide: boolean) { if (!this.ready) return; const a = this.a; this.busy -= dt; a.root.position.copy(p); a.root.rotation.y = ry; a.root.visible = !hide; if (hide) return; if (this.busy <= 0) a.play('idle'); a.look = this.look; pace(a, cam); a.update(dt); }
}
