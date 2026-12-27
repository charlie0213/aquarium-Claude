// 遊戲主控：把規則、3D 世界、介面、聲音與輸入接在一起
import { sampled } from '../ui/fit';
import { tickWhale } from './whale';
import type { Act } from '../engine/rules';
import { Fish, Save, Tank, jarOf, levelOf, rooms, seasonOf, tankName } from '../engine/state';
import { SP } from '../data/species';
import { QUESTS } from '../data/quests';
import { World, Hit } from '../world/world';
import type { Guest } from '../world/people';
import { V } from './cine';
import { UI } from '../ui/ui';
import { mmss } from '../ui/dom';
import { AudioBox } from '../audio/audio';
import { Store } from './store';
import { cloud } from './cloud';
import { prefs } from './prefs';
import type { Input } from './input';
import { Deco } from './deco';
import { Build } from './build';
import { FocusUI } from './focus';
import { Tutorial } from './tutorial';
import * as hud from './hud';
import * as panels from './panels';
import { diveScene, gachaScene, hatchScene, rescueScene, surfaceScene } from './stage';

export const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms));
export interface Visit { /** 登入好友才有，連結參觀沒有 */ id: string | null; name: string; at: number; view: Save }
export class Game {
  st = new Store(); ui = new UI(); au = new AudioBox(); w: World; input!: Input; deco = new Deco(this); build = new Build(this); focus = new FocusUI(this); tut = new Tutorial(this);
  lock = 0; mode: 'title' | 'play' | 'photo' = 'title'; hold = false; /** 正在挑外型或換裝，先不要換掉身上的衣服 */ fitting = false; after: (() => void)[] = []; visiting: Visit | null = null; onFrame: ((dt: number) => void) | null = null; dim = false; rest = 0; last = 0; raf = 0; invites = 0; timeHold: number | null = null; /** 貼近魚缸前是不是在散步 */ private walked = false;
  private slow = 0; private bt = 0; private srcs: hud.Src[] = []; private stepD = 0; private lx = 0; private lz = 0; private palT = 3; private birdT = 4; private wt = 60; private jar = -1;
  /** 這次已經提示過的外海動物 */ private met = new Set<string>();
  constructor(canvas: HTMLCanvasElement) { this.w = new World(canvas); this.ui.snd = n => this.au.play(n); this.w.booth.onCoin = p => { const d = this.w.cam.position.distanceTo(p); if (!this.lock && !this.visiting && d < 11) this.au.play('coin', .5 * (1 - d / 11)); }; const sea = this.w.sea; /* 外海的動物：離得越遠聲音越小；每次開遊戲第一次看到某種動物時提示一下 */ sea.onSound = (n, v, x, z) => { if (this.mode === 'title') return; const p = this.w.toScreen(x, 0, z), c = this.w.cam.position, d = Math.hypot(x - c.x, z - c.z); this.au.play(n, v * Math.min(1, 26 / (d + 6)), Math.max(-.8, Math.min(.8, p[0] / innerWidth * 2 - 1))); }; sea.onShow = (k, n) => { if (this.mode !== 'play' || this.lock || this.edit || this.met.has(k)) return; this.met.add(k); this.ui.toast('看，外海有' + n + '！', 'wave'); }; this.st.on.push(() => this.changed()); this.st.onStatus = () => this.drawHud(); this.st.onDropped = m => this.ui.toast('有個動作沒有同步：' + m, 'cloud', 'warn'); }
  get s(): Save { return this.visiting?.view ?? this.st.s; } get now() { return this.st.now(); } get edit() { return this.deco.on || this.build.on; } get cloudOn() { return cloud.enabled; }
  // ── 動作 ──
  /** 送出動作；失敗時顯示訊息並回傳 undefined */
  async do(t: Act, quiet = false): Promise<any> { try { const lv = levelOf(this.st.s.exp), r = await this.st.act(t), n = levelOf(this.st.s.exp); if (n > lv && t.t !== 'focusEnd') setTimeout(() => { this.au.play('level'); this.ui.toast(`館長升到 ${n} 級了！`, 'star'); }, 700); return r; } catch (e) { if (!quiet) this.ui.error(e); return undefined; } }
  private changed() { this.applyOpt(); if (!this.hold && this.mode !== 'title' && !this.visiting) this.flushWorld(); this.bt = 0; this.jar = -1; this.drawHud(); this.ui.draw(); this.tut.poke(); }
  flushWorld() { const s = this.st.s; this.w.sync(s); if (!this.fitting && !this.w.me.tank && !this.w.me.busy && this.w.me.ready) this.w.me.a.dress(s.look).catch(() => { }); this.season(); }
  /** 演出期間暫緩世界更新，結束後一次套用 */
  async held<T>(f: () => Promise<T>): Promise<T> { const was = this.hold; this.hold = true; try { return await f(); } finally { this.hold = was; if (!was) this.changed(); } }
  async scene<T>(f: () => Promise<T>): Promise<T> { const R = this.w.rig, stroll = !this.lock && R.mode === 'walk'; this.lock++; document.body.classList.add('quiet'); this.ui.close(true); try { return await f(); } finally { this.lock--; if (!this.lock) { document.body.classList.remove('quiet'); /* 演出結束一定把鏡頭還給玩家；本來在散步的就繼續散步 */ R.release(); const me = this.w.me; me.busy = false; if (stroll && !me.tank && R.tank < 0 && R.mode === 'god') R.setMode('walk', me.ry); } this.bt = 0; if (!this.lock) setTimeout(() => { for (const x of this.after.splice(0)) x(); this.drawHud(); }, 0); this.drawHud(); } }
  applyOpt() { for (const k of ['music', 'sfx', 'amb'] as const) if (this.au.vol[k] !== prefs[k]) this.au.set(k, prefs[k]); this.ui.reduce = prefs.reduce; document.body.classList.toggle('rm', prefs.reduce); const q = prefs.quality; this.w.auto = q === 'auto'; this.w.half = prefs.half; if (q !== 'auto' && this.w.q !== q) this.w.setQuality(q); }
  /** 館外的時間跟著現實走；設定裡可以固定成白天或夜晚 */
  clock() { const o = this.s.opt; if (o.theme === 'day') return .3; if (o.theme === 'night') return .82; const h = ((this.now / 3600000 + o.tz / 60) % 24 + 24) % 24; const P: [number, number][] = [[0, .84], [4.6, .95], [5.6, 1.03], [7.2, 1.12], [12, 1.3], [16.4, 1.58], [18, 1.66], [19.2, 1.76], [24, 1.84]]; for (let i = 1; i < P.length; i++) if (h <= P[i][0]) { const [a, x] = P[i - 1], [b, y] = P[i]; return (x + (y - x) * (h - a) / (b - a)) % 1; } return .84; }
  season(now = this.mode === 'title') { const S = seasonOf(this.s, this.now); this.w.setSeason(S, now); return S; }
  // ── 啟動 ──
  begin() { this.mode = 'play'; this.w.rig.release(); this.changed(); this.drawHud(); }
  /** 最後一次操作的時間 */ private handAt = 0;
  loop() { const on = () => { this.handAt = performance.now(); }; for (const e of ['pointerdown', 'pointermove', 'wheel', 'keydown'] as const) window.addEventListener(e, on, { passive: true, capture: true }); this.last = performance.now(); const f = (t: number) => { this.raf = requestAnimationFrame(f); const el = (t - this.last) / 1000; if (this.dim && el < .5) return; /* 高更新率螢幕（120／144Hz）：沒有在操作時每秒 60 張就好，手一碰就回到全速 */ if (prefs.half && el < .029) return; if (el < .0125 && t - this.handAt > 1500 && !this.w.rig.cine && !this.lock) return; const dt = Math.min(.05, el); this.last = t; this.frame(dt); sampled(this.w.canvas); }; this.raf = requestAnimationFrame(f); }
  private frame(dt: number) {
    this.input?.tick(dt); this.onFrame?.(dt); if (!this.lock || this.w.env.hold === null) this.w.env.hold = this.timeHold ?? this.clock(); this.deco.tick(dt); this.w.frame(dt); if (this.mode === 'title') return;
    this.slow -= dt; if (this.slow <= 0) { this.slow = .5; this.second(); } this.bt -= dt; if (this.bt <= 0) { this.bt = .25; const R = this.w.rig, o = this.deco.band(); R.off = [o[0] / innerHeight, o[1] / innerHeight]; document.body.classList.toggle('afar', R.mode === 'god' && !R.photo && !R.cine && R.god.dist > 34); this.srcs = this.lock || this.edit || this.mode === 'photo' ? [] : hud.sources(this); hud.todo(this); this.pads = [...document.querySelectorAll<HTMLElement>('.coach:not(.off)'), ...this.ui.hud.querySelectorAll<HTMLElement>('.qcard, .who, .chipbar, .hop, .vbtn > *, .dock > *, .ibtn > *')].map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom, e.closest('.vbtn, .dock, .ibtn') ? 0 : 1]; }); }
    const put: number[][] = []; this.ui.bubbles(this.srcs, (x, y, z, b) => { const s = b as hud.Src; if (s.at) { const p = s.at(); x = p.x; y = p.y; z = p.z; } const p = this.w.toScreen(x, y, z); if (!p[2]) return p; p[0] = Math.max(30, Math.min(innerWidth - 40, p[0])); p[1] = Math.max(p[1], 122); /* 不和固定的按鈕疊在一起：上方卡片往下讓，其他的先收起來 */ for (const r of this.pads) if (p[0] > r[0] - 24 && p[0] < r[2] + 24 && p[1] > r[1] - 4 && p[1] < r[3] + 48) { if (r[4]) p[1] = r[3] + 50; else return [p[0], p[1], false]; } if (b.c === 'paw' && put.some(q => Math.abs(q[0] - p[0]) < 38 && Math.abs(q[1] - p[1]) < 40)) return [p[0], p[1], false]; put.push([p[0], p[1]]); return p; });
    this.tut.frame(dt); this.ambient(dt); const m = this.w.me, d = Math.hypot(m.x - this.lx, m.z - this.lz); this.lx = m.x; this.lz = m.z; if (d < .3 && m.v > .2 && !m.tank && !this.lock) { this.stepD += d; if (this.stepD > (m.v > 1.8 ? .6 : .38)) { this.stepD = 0; this.au.play('step', this.w.rig.mode === 'walk' ? .8 : .25); } }
  }
  private second() { this.w.stale = true; tickWhale(this); this.palT -= .5; if (this.palT <= 0) { this.palT = 60; this.pals(); } this.focus.tick(); const f = this.st.s.focus; if (!this.focus.full && f) { const c = this.ui.hud.querySelector('.fchip span'); if (c) c.textContent = mmss(Math.max(0, f.start + f.dur * 60000 - this.now)); } if (!this.visiting && !this.lock) { const j = jarOf(this.st.s, this.now); if ((j >= 5) !== (this.jar >= 5)) this.bt = 0; this.jar = j; } if (this.rest && Date.now() > this.rest) { this.rest = 0; this.au.play('bell'); this.ui.toast('五分鐘到了。喝口水，再慢慢來。', 'cup'); } }
  private pals() { if (this.st.mode !== 'cloud') return this.setInvites(0); if (document.visibilityState !== 'visible' || !navigator.onLine || this.lock || this.visiting) return; cloud.call('friends').then(d => this.setInvites(d.incoming.length)).catch(() => { /* 下次再看 */ }); }
  setInvites(n: number) { if (n === this.invites) return; const more = n > this.invites; this.invites = n; if (this.mode === 'play' && !this.lock) { if (more && this.ui.sheet?.id !== 'friends') this.ui.toast('有人想和你當朋友', 'friend'); this.drawHud(); } }
  private ambient(dt: number) {
    const e = this.w.env, S = e.season, n = e.isNight, R = this.w.rig, dive = !!this.w.me.tank && R.mode === 'dive'; this.wt -= dt; if (this.wt < 0) { this.wt = 160 + Math.random() * 200; const rain = S !== 'winter' && e.weather === 'clear' && Math.random() < .25; e.weather = rain ? 'rain' : 'clear'; if (rain) this.wt = 80; } const wet = e.weather === 'rain', close = R.tank >= 0 ? 1 : R.mode === 'walk' ? .55 : Math.max(.2, Math.min(.6, 7 / R.cur.dist));
    this.au.amb({ wind: dive || R.mode !== 'god' ? 0 : .22, water: dive ? 1 : close * .7, rain: wet && !dive ? .45 : 0, cicada: S === 'summer' && !n && !wet && !dive ? .16 : 0, cricket: n && S !== 'winter' && !wet && !dive ? .16 : 0 }); this.birdT -= dt; if (this.birdT < 0) { this.birdT = 6 + Math.random() * 14; if (!n && !wet && S !== 'winter' && !dive && R.mode === 'god' && R.tank < 0) this.au.bird(); } this.au.setSong(this.focus.full ? 'focus' : n ? 'night' : S);
  }
  // ── 視角 ──
  setView(m: 'god' | 'walk') { const R = this.w.rig; if (this.lock || this.w.me.tank) return; if (R.tank >= 0) this.leaveTank(false); if (m === R.mode) return; if (m === 'god') { Object.assign(R.god, { x: this.w.me.x, z: this.w.me.z, y: 0 }); R.god.yaw = R.cur.yaw; } R.setMode(m, this.w.me.ry); this.au.play('swish', .6); this.drawHud(); this.tut.ev(m); if (m === 'walk') this.tip('walk', this.touch ? '左下搖桿走路，在畫面上滑動可以轉頭看' : 'WASD 走路，拖曳滑鼠轉頭，按 E 互動'); }
  /** 固定按鈕的位置，泡泡會避開 */ private pads: number[][] = [];
  tilt() { const R = this.w.rig; if (R.tank >= 0 && R.mode === 'god') return; R.setLevel((R.level + 1) % 3); this.au.play('tap'); this.drawHud(); }
  get touch() { return matchMedia('(pointer: coarse)').matches; }
  openTank(k: number) { const v = this.w.tanks.get(k), R = this.w.rig; if (!v || this.lock) return; if (this.w.me.tank) return; if (!v.done) { panels.openFocus(this, { t: 'tank', k }); return; } this.ui.close(true); if (R.mode === 'walk') { this.walked = true; Object.assign(R.god, { ...R.cur }); R.setMode('god'); } this.w.view(k); this.au.play('open'); this.drawHud(); this.tut.ev('tank'); this.tip('tank', '點一隻生物看牠的資料；拖曳可以繞著魚缸看'); }
  leaveTank(back = true) { const R = this.w.rig; if (R.tank < 0) return; R.leave(); if (this.walked && back) R.setMode('walk', this.w.me.ry); this.walked = false; this.au.play('close'); this.drawHud(); }
  nextTank(d: number) { const l = this.s.tanks.filter(t => t.got >= t.need), i = l.findIndex(t => t.k === this.w.rig.tank); if (l.length < 2 || i < 0) return; this.w.view(l[(i + d + l.length) % l.length].k); this.au.play('swish', .6); this.drawHud(); }
  // ── 點擊 ──
  /** thumb：點在搖桿那一側，只當作點到東西，不會自己游過去 */ tap(cx: number, cy: number, thumb = false) {
    if (this.lock) return; const w = this.w, h = w.pick(cx, cy); if (!h) return; if (w.me.tank) return thumb && h.kind !== 'fish' ? undefined : this.tapDive(h, cx, cy); if (this.tut.block(h)) return;
    if (h.kind === 'fish') { this.au.play('pop'); w.fry(h.k)?.start(); panels.openFish(this, h.k); return; } if (w.rig.tank >= 0) { if (h.kind === 'tank' && h.k === w.rig.tank) this.knock(cx, cy); else this.leaveTank(); return; }
    if (h.kind === 'tank') { if (this.visiting || w.tanks.get(h.k)?.done) this.openTank(h.k); else panels.openFocus(this, { t: 'tank', k: h.k }); return; } if (h.kind === 'fix') { /* 點到準備好的蛋：直接孵化 */ if (h.id === 'incubator' && !this.visiting) { const k = this.ripeAt(cx, cy); if (k) { this.au.play('tap'); void this.hatch(k); return; } } return this.fix(h.id); } if (h.kind === 'guest') return void this.chat(h.g); if (h.kind === 'me') { if (!w.me.busy) { this.au.play('pop'); void w.me.do('wave'); } return; }
    if (h.kind === 'prop') return this.useProp(h.k); if (h.kind === 'floor') { const u = this.visiting ? null : this.s.halls.find(x => x.got < x.need && h.x > x.x && h.z > x.z && w.halls.rs.some(r => r.k === x.k && h.x < r.x + r.w && h.z < r.z + r.d)); if (u) { panels.openFocus(this, { t: 'hall', k: u.k }); return; } if (w.me.go(h.x, h.z)) { const g = V(h.x, .03, h.z); w.fx.emit('bubble', g.x, g.y, g.z, { n: 4, up: .2, v: .1, s: .4, life: .6 }); this.tut.ev('go'); } }
  }
  /** 手指點到哪顆準備好的蛋；蛋全都準備好時，點孵化台的哪裡都算 */
  private ripeAt(cx: number, cy: number): number[] | null { const l = this.st.s.eggs, ripe = l.filter(e => e.got >= e.need); if (!ripe.length) return null; if (ripe.length === l.length) return ripe.map(e => e.k); const b = this.w.canvas.getBoundingClientRect(), near = l.map((e, i) => { const p = this.w.egg(i), q = this.w.toScreen(p.x, p.y + .15, p.z); return { e, d: Math.hypot(q[0] - cx + b.left, q[1] - cy + b.top) }; }).sort((x, y) => x.d - y.d)[0]; return near.e.got >= near.e.need ? [near.e.k] : null; }
  /** 輕敲玻璃：附近的生物會游過來看 */
  private knock(cx: number, cy: number) { const k = this.w.rig.tank, v = this.w.tanks.get(k), p = this.w.inTank(k, cx, cy, -1, false); if (!v || !p) return; this.au.play('tick'); const q = v.world(p.x, p.y + .15, p.z); this.w.fx.emit('bubble', q.x, q.y, q.z, { n: 5, up: .22, v: .04, s: .35, life: 1.2, spread: .05 }); for (const f of [...v.fry].sort((a, b) => Math.hypot(a.p.x - p.x, a.p.z - p.z) - Math.hypot(b.p.x - p.x, b.p.z - p.z)).slice(0, 3)) if (!f.walk) { const to = V(p.x + (Math.random() - .5) * .3, Math.max(p.y + .15, f.p.y * .5 + v.sh.h * .25), v.sh.d * .3); v.sh.clamp(to, f.len * .5); f.pick(v.sh, to); } }
  fix(id: string) { this.au.play('tap'); if (this.visiting) return; if (id === 'gacha') panels.openGacha(this); else if (id === 'incubator') panels.openEggs(this); else if (id === 'booth') panels.openDive(this); else if (id === 'desk') panels.openDesk(this); else if (id === 'jar') this.collect(); }
  private useProp(k: number) { const p = this.s.props.find(x => x.k === k), t = p && this.w.save.props.find(x => x.k === k); if (!p || !t || this.w.me.busy) return; const r = { bench: 'look', beanbag: 'sit', telescope: 'look', catbed: 'crouch', plushies: 'cheer' }[p.id] ?? 'look', me = this.w.me, [x, z] = this.w.nav.near(p.x + .5, p.z + 1.4); me.go(x, z, () => { me.face = Math.atan2(p.x + .5 - me.x, p.z + .5 - me.z); void me.do(r); }); }
  // ── 訪客 ──
  async chat(g: Guest) { const me = this.w.me; const act = () => { me.face = Math.atan2(g.x - me.x, g.z - me.z); g.talk = 4.5; g.face = Math.atan2(me.x - g.x, me.z - g.z); this.au.play('pop'); g.a.play('wave', { fade: .2 }); this.say(() => V(g.x, 1.02, g.z), g.lines[Math.floor(Math.random() * g.lines.length)]); }; if (g.line) g.off(); if (Math.hypot(g.x - me.x, g.z - me.z) < .75) return act(); g.talk = 6; const a = Math.atan2(me.x - g.x, me.z - g.z), [x, z] = this.w.nav.near(g.x + Math.sin(a) * .5, g.z + Math.cos(a) * .5); if (!me.go(x, z, act)) act(); }
  says: hud.Src[] = []; say(at: () => { x: number; y: number; z: number }, text: string, ms = 1800 + text.length * 130) { const b: hud.Src = { id: 'say' + Math.random(), x: 0, y: 0, z: 0, at, text }; this.says.push(b); this.bt = 0; setTimeout(() => { this.says = this.says.filter(x => x !== b); this.bt = 0; }, ms); }
  // ── 照顧 ──
  async collect() { const n = jarOf(this.st.s, this.now); if (n < 1) { this.ui.toast('訪客還沒有投幣，晚點再來看看', 'jar'); return; } const r = await this.do({ t: 'collect' }); if (!r) return; this.au.play('cash'); const J = this.w.gear('desk').v(2.56, 1.15, 4.66); this.w.fx.emit('star', J.x, J.y, J.z, { n: 14, c: ['#ffd76a', '#fff3c4'], up: 1.1, v: .5, s: .7, life: 1, g: 2 }); this.ui.toast(`訪客投了 ${r.coins} 泡泡幣`, 'coin'); }
  async care(k: number, what: 'feed' | 'wipe' | 'water') {
    const v = this.w.tanks.get(k), t = this.st.s.tanks.find(x => x.k === k); if (!v || !t || this.lock) return; const cd = hud.cool(this, t, what); if (cd) { this.tut.ev(what); this.ui.toast(what === 'feed' ? `牠們剛吃飽，${cd}後再餵` : what === 'wipe' ? `玻璃還亮晶晶的，${cd}後再擦` : `水還很清澈，${cd}後再換`, what === 'feed' ? 'fish' : 'check'); this.au.play('no', .6); return; }
    if (what === 'wipe') { const m = await import('./wipe'); if (!await m.wipe(this, k)) return; } const r = await this.do({ t: 'care', k, what }); if (!r) return; const c = v.world(0, v.sh.h, 0);
    if (what === 'feed') { v.feed(16 + Math.min(20, v.fry.length * 2)); this.au.play('eat'); const f = v.fry.length; for (let i = 0; i < 3; i++) setTimeout(() => this.au.play('pop', .4), 600 + i * 500); this.ui.toast(f ? '大家都游過來吃飯了' : '缸裡還沒有住戶呢', 'heart'); }
    else if (what === 'water') { this.au.play('splash'); let n = 0; const iv = setInterval(() => { for (let i = 0; i < 6; i++) { const [x, z] = v.sh.rnd(.1), p = v.world(x, v.sh.ground(x, z), z); this.w.fx.emit('bubble', p.x, p.y, p.z, { n: 2, up: .45, v: .04, s: .5, life: Math.min(3, v.sh.h / .45 * .9), spread: .06 }); } if (++n > 16) clearInterval(iv); }, 90); this.w.fx.sparkle(c, 16, ['#dff8ff', '#ffffff']); this.ui.toast('換好水了，清清涼涼', 'drop'); } else this.ui.toast('玻璃亮晶晶，看得更清楚了', 'sponge');
    this.au.play('coin'); this.tut.ev(what);
  }
  async claimQuest() { const q = QUESTS[this.st.s.quest]; if (!q || this.lock || q.p(this.st.s) < q.goal) return; const r = await this.do({ t: 'quest' }); if (!r) return; this.au.play('quest'); await this.ui.reward(q.n, r, r.tix ? '海港鎮送來了一張展區券。打開「建造」就能開放新的展區。' : ''); }
  async gacha() { if (this.lock) return; const s = this.st.s; if (s.stats.draws && !s.zones.length) { this.ui.toast('先開放一個展區吧', 'ticket'); return; } if (s.eggs.length >= 12) { this.ui.toast('孵化台放滿了，先孵化幾顆吧', 'egg'); return; } const r = await gachaScene(this); if (r) { this.tut.ev('gacha'); if (!this.tut.on) this.after.push(() => this.tip('egg', '打開「專注」，選這顆蛋當目標，陪牠一會兒就會孵化')); } return r; }
  /** 接牠回館：救援任務完成的動畫 */
  async rescued() { if (this.lock || !this.st.s.res) return; await rescueScene(this); }
  async hatch(ks?: number[]) { if (this.lock) return; const l = ks ?? this.st.s.eggs.filter(e => e.got >= e.need).map(e => e.k); if (!l.length) return; const r = await hatchScene(this, l); if (r.length) this.tut.ev('hatch'); return r; }
  // ── 潛水 ──
  async dive(k: number) { if (this.lock || this.w.me.tank) return; if (this.w.rig.tank >= 0) { this.walked = false; } if (await diveScene(this, k)) { this.drawHud(); this.tut.ev('dive'); this.tip('dive', this.touch ? '左半邊拖曳游泳，右半邊拖曳轉視角，看哪裡就往哪裡游；靠近生物就能摸摸牠' : 'WASD 游泳，空白鍵上浮、Shift 下潛，按 E 摸摸生物'); } }
  async surface() { if (this.lock || !this.w.me.tank) return; const k = this.w.me.tank.t.k; this.w.feeding = false; await surfaceScene(this); this.tut.ev('surface'); if (this.w.rig.tank < 0 && !this.w.me.tank) { this.w.rig.setMode('god'); this.openTank(k); } }
  private tapDive(h: Hit, cx: number, cy: number) { const t = this.w.me.tank!, me = this.w.me; if (h.kind === 'fish') { void this.petFish(h.k); return; } const p = this.w.inTank(t.t.k, cx, cy, -1, false); if (p && !me.busy) { const q = t.world(p.x, p.y, p.z); me.goY = Math.min(t.sh.h * .8, p.y + .3 * me.sc); me.path = [[q.x, q.z]]; } }
  /** 游過去摸摸牠 */
  async petFish(k: number) {
    const w = this.w, me = w.me, T = me.tank, f = w.fry(k); if (!T || !f || me.busy) return; const sc = me.sc, R = f.len * .45 + .36 * sc; f.held = true; me.busy = false; const t0 = performance.now(); await new Promise<void>(r => { const step = () => { const d = f.p.clone().sub(me.p); d.y = 0; if (!me.tank || performance.now() - t0 > 6000 || d.length() < R + .06 * sc && Math.abs(f.p.y - me.p.y - .2 * sc) < .35 * sc + .1) { w.onFrame.splice(w.onFrame.indexOf(step), 1); me.path = []; r(); return; } const l = Math.max(.001, d.length()), to = T.world(f.p.x - d.x / l * R, 0, f.p.z - d.z / l * R); me.goY = Math.max(.02, f.p.y - .2 * sc); me.path = [[to.x, to.z]]; }; w.onFrame.push(step); }); if (!me.tank) { f.held = false; return; }
    const fp = T.world(f.p.x, f.p.y, f.p.z), mp = me.world(); me.face = Math.atan2(fp.x - mp.x, fp.z - mp.z); await sleep(180); const act = me.do('swimpet'); await sleep(420); const q = f.sp, view = !!this.visiting; const r = view ? { ok: true } : await this.do({ t: 'pet', k }, true); this.au.play('pop'); w.fx.sz = Math.min(1, sc * 1.1); w.fx.hearts(T.world(f.p.x, f.p.y + f.len * .3 + .05, f.p.z), r?.ok ? 6 : 3); w.fx.sz = 1; f.start(f.f.done.includes('home') ? undefined : 'nod'); if (r?.up) { this.au.play('get'); this.ui.toast(`${this.fishName(k)}更喜歡你了`, 'heart'); } else this.ui.toast(r?.ok ? `${this.fishName(k)}瞇起眼睛，靠過來蹭了蹭` : `${this.fishName(k)}很開心地轉了一圈`, 'heart'); await act; f.held = false; void q; this.tut.ev('pet');
  }
  async chest() { const t = this.w.me.tank; if (!t) return; await this.w.me.do('swimpet'); const r = await this.do({ t: 'chest', k: t.t.k }); if (!r) return; const p = this.w.me.world(); if (!r.coins) { this.ui.toast('今天的寶藏找過了，明天再來', 'chest'); return; } this.au.play('get'); this.w.fx.sparkle(p, 16, ['#ffd76a', '#ffffff']); this.w.fx.confetti(p, 16); this.ui.toast(`在砂子裡找到 ${r.coins} 泡泡幣${r.got ? '，還有一件造景！' : ''}`, 'chest'); }
  async feedDive() { const t = this.w.me.tank; if (!t || this.w.me.busy) return; this.w.feeding = true; const act = this.w.me.do('swimfeed'); setTimeout(() => t.feed(8), 500); this.au.play('eat'); if (!this.visiting && !hud.cool(this, t.t, 'feed')) await this.do({ t: 'care', k: t.t.k, what: 'feed' }, true); await act; setTimeout(() => { this.w.feeding = false; }, 5000); this.tut.ev('feed'); }
  fishName(k: number) { const f = this.s.fish.find(x => x.k === k) as Fish | undefined; return f ? f.name || SP[f.sp].n : '牠'; }
  // ── 走近互動 ──
  interact(n = 0) { hud.act(this, n); }
  /** 第一次用到某個功能時的一句提示 */
  tip(id: string, text: string) { const s = this.st.s; if (this.visiting || this.tut.on || s.hints.includes(id)) return; void this.do({ t: 'hint', id }, true); setTimeout(() => this.ui.toast(text, 'info', 'tip'), 500); }
  drawHud() { hud.draw(this); }
  look(x: number, z: number, dist?: number) { const R = this.w.rig; if (R.tank >= 0) { R.leave(); this.drawHud(); } if (R.mode === 'walk') R.setMode('god'); R.god.x = x; R.god.z = z; if (dist) R.god.dist = dist; R.boost = 1; }
  tankOf(k: number): Tank | undefined { return this.s.tanks.find(t => t.k === k); }
}
void rooms; void tankName; void mmss;
