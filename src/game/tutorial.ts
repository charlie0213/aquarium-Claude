// 新手教學：站長貓一次只教一件事，做到了才換下一件；可以跳過，也能從中斷的地方繼續
import type { Game } from './game';
import type { Hit } from '../world/world';
import type { Save } from '../engine/state';
import { btn, h, ico, thumb } from '../ui/dom';
import * as panels from './panels';
import type { Src } from './hud';
interface Step {
  id: string; n: string; /** 進入這一步時，把鏡頭帶到對的地方 */ enter?: (g: Game) => void; /** 依目前狀況要說的話 */ say: (g: Game, c: Record<string, number>) => string;
  /** 小目標：文字與是否完成 */ goals: (g: Game, c: Record<string, number>) => [string, boolean][]; /** 要發亮的按鈕 */ hot?: (g: Game, c: Record<string, number>) => string; bub?: (g: Game) => Src[]; /** 直接放在說明卡上的按鈕，不管鏡頭在哪裡都按得到 */ act?: (g: Game) => { l: string; i: string; f: () => void } | null; /** 早就做過了，直接往下 */ did?: (s: Save) => boolean; end: string;
}
const at = (g: Game, k: number) => { const v = g.w.tanks.get(k); return v ? { x: v.cx, y: v.base + v.sh.h + .4, z: v.cz } : { x: 5, y: 1.5, z: 4 }; };
const pos = (p: { x: number; y: number; z: number }) => ({ x: p.x, y: p.y, z: p.z });
const inTank = (g: Game) => g.w.rig.tank >= 0, first = (g: Game) => g.s.tanks.find(t => t.got >= t.need && g.s.fish.some(f => f.tank === t.k))?.k ?? 2;
/** 把鏡頭帶到第一個魚缸；直拿手機時往上偏一點，不被說明擋住 */
const toTank = (g: Game, d: number) => { const v = g.w.tanks.get(2); if (v) g.look(v.cx, v.cz - (innerWidth < innerHeight ? .5 : 0), d); };
/** 看向島上的某樣東西；直拿手機時讓它落在說明卡下面 */
const spot = (g: Game, x: number, z: number, d: number) => g.look(x, innerWidth < innerHeight ? z - 2.1 : z, d);
const LOOK: Step = { id: 'look', n: '看看四周', enter: g => g.look(4.5, 6, 13), say: g => g.touch ? '歡迎來到水族館。一根手指拖曳移動，兩根手指縮放和轉動，也可以按右下角的按鈕。' : '歡迎來到水族館。按住滑鼠拖曳移動畫面，滾輪縮放，按住右鍵可以轉動，也可以用右下角的按鈕。', goals: (_g, c) => [['移動畫面', (c.pan ?? 0) > 12], ['拉近或拉遠', (c.zoom ?? 0) > 2], ['轉動畫面', (c.turn ?? 0) > 3]], end: '就是這樣！' };
const DECO: Step = { id: 'deco', n: '佈置魚缸', enter: g => { if (!inTank(g) && !g.edit) g.openTank(first(g)); }, say: (g, c) => !g.deco.on ? (c.dec ?? 0) >= 2 && c.sand ? '好漂亮。' : '缸裡空空的，來佈置吧。點下面的「造景」。' : (c.dec ?? 0) < 2 ? '放兩樣喜歡的東西，拖著它搬動。拖空的地方可以轉視角。' : !c.sand ? `換到「堆沙」，${g.touch ? '用手指' : '按住滑鼠'}在砂子上畫一畫。` : '砂子也有高低了。按左上角的「完成」。', goals: (g, c) => [['放 2 樣造景', (c.dec ?? 0) >= 2], ['堆一堆砂子', !!c.sand], ['按「完成」', (c.dec ?? 0) >= 2 && !!c.sand && !g.deco.on]], hot: (g, c) => !g.deco.on ? 'deco' : (c.dec ?? 0) < 2 ? 'dec-vallis' : !c.sand ? 'tab-sand' : 'done', end: '魚兒一定會喜歡的。' };
const FEED: Step = { id: 'feed', n: '餵餵牠', enter: g => { if (!inTank(g) && !g.w.me.tank) g.openTank(first(g)); }, say: () => '新朋友肚子餓了。點「餵食」，看看牠們怎麼吃飯。', goals: (_g, c) => [['餵一次飯', !!c.feed]], hot: () => 'feed', end: '餵食、擦玻璃、換水都會讓牠們更喜歡你。忘記了也沒關係，牠們不會生病。' };
const DIVE: Step = { id: 'dive', n: '潛水', enter: g => { if (!inTank(g) && !g.w.me.tank) g.openTank(first(g)); }, say: (g, c) => !g.w.me.tank ? c.pet ? '歡迎回到岸上。' : '換上潛水裝，去缸裡和牠打招呼吧。點「潛水」。' : !c.pet ? g.touch ? '左半邊按住拖曳來游泳，右半邊拖曳轉視角，看哪裡就往哪裡游。靠近牠，點「摸摸」。' : 'WASD 游泳，空白鍵上浮、Shift 下潛。靠近牠，按 E 摸摸。' : '牠好開心！玩夠了就按左上角的「上岸」。', goals: (g, c) => [['跳進魚缸', !!c.dive || !!g.w.me.tank], ['摸摸牠', !!c.pet], ['上岸', !!c.surface && !g.w.me.tank]], hot: (g, c) => !g.w.me.tank ? 'dive' : c.pet ? 'surface' : 'pet', end: '以後每個缸都可以潛進去玩。' };
const STEPS: Step[] = [LOOK,
  { id: 'focus', n: '第一次專注', did: s => s.tanks[0]?.got >= s.tanks[0]?.need, enter: g => toTank(g, 8.5), say: g => g.st.s.focus ? '這 10 秒什麼都不用做，深呼吸就好。' : g.ui.sheet?.id === 'focus' ? '平常可以選 15、25、50 分鐘，這次先試 10 秒就好。' : '這裡的一切，都是靠專注長出來的。點那個還沒完工的魚缸。', goals: g => [['開始 10 秒的專注', !!g.st.s.focus || g.st.s.tanks[0].got >= g.st.s.tanks[0].need], ['第一個魚缸完工', g.st.s.tanks[0].got >= g.st.s.tanks[0].need]], hot: g => g.ui.sheet?.id === 'focus' ? 'go' : 'focus', bub: g => g.st.s.focus || g.st.s.tanks[0].got >= g.st.s.tanks[0].need ? [] : [{ id: 'tut', ...at(g, 2), icon: 'shovel', text: '點這裡', c: 'q', on: () => panels.openFocus(g, { t: 'tank', k: 2 }) }], end: '燈亮了！時間會自己累積，關掉網頁也不會中斷。' },
  DECO,
  { id: 'gacha', n: '海洋扭蛋', did: s => s.stats.draws > 0, enter: g => spot(g, ...g.w.gear('gacha').xz(2, 2.2), 8.5), act: g => g.st.s.stats.draws ? null : { l: '轉一顆免費的蛋', i: 'capsule', f: () => void g.gacha() }, say: () => '該迎接第一位住戶了。去轉轉扭蛋機，第一顆免費。', goals: g => [['轉一顆蛋', g.st.s.stats.draws > 0]], bub: g => [{ id: 'tut', ...pos(g.w.gear('gacha').v(2, 1.75, 1.3)), icon: 'capsule', text: '轉轉看', c: 'q', on: () => void g.gacha() }], end: '平常的蛋要陪牠專注一段時間才會孵化，這顆已經準備好了。' },
  { id: 'hatch', n: '孵化', did: s => s.stats.hatch > 0, enter: g => spot(g, ...g.w.gear('incubator').xz(5, 2.2), 8), act: g => g.st.s.eggs.length ? { l: '孵化這顆蛋', i: 'egg', f: () => void g.hatch() } : null, say: () => '蛋在孵化台上輕輕晃。點一下，看看是誰。', goals: g => [['孵化第一顆蛋', g.st.s.stats.hatch > 0]], bub: g => [{ id: 'tut', ...pos(g.w.gear('incubator').v(5, 1.55, 1.4)), icon: 'egg', text: '孵化', c: 'q', on: () => void g.hatch() }], end: '孵化時偶爾會有驚喜：更稀有、雙胞胎，或是特別的色型。' },
  FEED, DIVE,
  { id: 'zone', n: '選一個展區', did: s => s.zones.length > 0, enter: g => { if (inTank(g)) g.leaveTank(); g.look(5, 5, 14); if (g.st.s.tut < 99) void g.do({ t: 'tut', step: 99 }, true); }, say: g => g.build.on ? '每個展區都可以，順序隨你喜歡。挑一個最想看的海。' : '最後一件事。這張展區券送給你，點「建造」選第一個展區。', goals: g => [['開放第一個展區', g.st.s.zones.length > 0]], hot: () => 'build', end: '從今天起，這裡就是你的水族館了。' }];
const MORE = [['clock', '專注的時間可以用來蓋魚缸、孵蛋，或陪生物長大'], ['leaf', '點一隻生物，就能看到牠喜歡的水溫、底砂和佈置'], ['walk', '右下角的「散步」可以自己在島上走走'], ['build', '整座島都能放魚缸和家具，島不夠大就往海上擴建，拆掉會全額退還'], ['friend', '「更多」裡可以分享參觀連結，朋友不用登入就能來玩']];
export class Tutorial {
  /** 重看教學時，只走一遍操作，不動到進度 */ private re: Step[] | null = null; private i = 0; private live = false; private c: Record<string, number> = {}; private el: HTMLElement | null = null; private sig = ''; private wait = 0; private enterT = 0; private ending = false;
  constructor(private g: Game) { }
  private get list() { return this.re ?? STEPS; } private get step(): Step | undefined { return this.list[this.i]; }
  get on() { return this.live && !this.g.visiting; }
  /** 專注面板在第一次教學時固定成 10 秒 */
  get trial() { return this.on && !this.re && this.step?.id === 'focus'; }
  /** 進入遊戲後呼叫：沒有完成教學就從上次的地方繼續 */
  start() { const s = this.g.st.s; if (s.tut >= 99) return; this.re = null; this.live = true; this.go(Math.min(s.tut, STEPS.length - 1)); }
  replay() { const g = this.g; if (this.live || g.visiting) return; this.re = g.st.s.fish.some(f => f.tank) ? [LOOK, DECO, FEED, DIVE] : [LOOK]; this.live = true; this.go(0); }
  private go(i: number) { this.i = i; this.c = {}; this.ending = false; this.sig = ''; this.enterT = .5; const g = this.g; if (!this.step) { this.finish(); return; } if (!this.re && this.step.did?.(g.st.s)) { this.go(i + 1); return; } if (!this.re && i > g.st.s.tut && i < STEPS.length) void g.do({ t: 'tut', step: i }, true); g.drawHud(); }
  private finish() { const g = this.g, re = !!this.re; this.live = false; this.re = null; this.el?.remove(); this.el = null; document.body.classList.remove('coaching'); if (g.st.s.tut < 99) void g.do({ t: 'tut', step: 99 }, true); g.drawHud(); if (g.build.on) g.build.leave(); g.au.play('done'); g.ui.open('tutend', re ? '還可以做這些事' : '開館囉！', () => [h('p', { style: { lineHeight: '1.7', marginBottom: '10px' } }, re ? '想再看一次，隨時可以從設定打開。' : '之後想做什麼都可以。先記得這幾件事就好：'), h('div.box', null, MORE.map(([i, t]) => h('div.cf.ok', null, ico(i), h('span', null, t)))), h('div.row', { style: { marginTop: '14px' } }, btn('知道了', () => g.ui.close(), { c: 'main wide', i: 'check' }))]); }
  private async skip() { const g = this.g; if (!await g.ui.ask('跳過教學？', this.re ? '可以隨時從設定再看一次。' : '會直接給你第一位住戶和一張展區券。想看的時候，可以從設定重看教學。', '跳過', '繼續教學')) return; if (g.deco.on) await g.deco.leave(); this.finish(); }
  // ── 遊戲傳來的訊號 ──
  ev(id: string) { if (!this.on || this.ending) return; this.c[id] = (this.c[id] ?? 0) + 1; this.check(); if (id !== 'pan' && id !== 'go' && id !== 'turn') this.draw(); }
  poke() { if (this.on) { this.check(); this.draw(); } }
  private check() { const s = this.step; if (!s || this.ending || !s.goals(this.g, this.c).every(x => x[1])) return; this.ending = true; this.wait = 2.6; this.sig = ''; }
  frame(dt: number) {
    const g = this.g; if (!this.on) { if (this.el) { document.body.classList.remove('coaching'); this.el.remove(); this.el = null; this.sig = ''; } return; } if (this.enterT > 0 && !g.lock && !g.ui.sheet && !g.ui.busy) { this.enterT -= dt; if (this.enterT <= 0) { this.step?.enter?.(g); this.sig = ''; this.draw(); } }
    if (!this.ending && !g.lock) this.check();
    if (this.ending && !g.lock && !g.ui.busy) { if (this.wait > 2.55) { g.au.play('chime'); this.sig = ''; } this.wait -= dt; if (this.wait <= 0) { this.go(this.i + 1); return; } } this.draw();
  }
  // ── 畫面 ──
  private draw() {
    const g = this.g, s = this.step; if (!this.on || !s) return; const show = !g.lock && g.mode === 'play' && !g.ui.busy || g.focus.full, gs = s.goals(g, this.c), t = this.ending ? s.end : s.say(g, this.c), k = [show, t, gs.map(x => +x[1]).join(''), g.ui.sheet?.id, !!s.act?.(g)].join('|'); if (k === this.sig) return; const fresh = !this.sig.includes(t); this.sig = k;
    if (!this.el) { this.el = h('div.coach'); g.ui.root.append(this.el); } this.el.classList.toggle('off', !show); this.el.classList.toggle('ok', this.ending); document.body.classList.toggle('coaching', show); (this.el as any).replaceChildren(...[h('div.ch', null, thumb('cat-stationmaster'), h('div.grow', null, h('div.cn', null, h('b', null, s.n), h('small', null, `${this.i + 1}／${this.list.length}`), g.focus.full ? null : h('button.cskip', { onclick: () => void this.skip() }, '跳過教學')), h('p', null, t))), this.ending ? null : h('div.cg', null, gs.map(([l, ok]) => h('span', { class: ok ? 'ok' : '' }, ico(ok ? 'check' : 'more'), l))), !this.ending && s.act?.(g) ? h('div.ca', null, btn(s.act(g)!.l, s.act(g)!.f, { c: 'main', i: s.act(g)!.i })) : null].filter(Boolean)); if (fresh) { this.el.classList.remove('pop'); void this.el.offsetWidth; this.el.classList.add('pop'); } document.documentElement.style.setProperty('--coach', this.el.offsetTop + this.el.offsetHeight + 'px'); this.mark();
  }
  /** 讓現在該按的按鈕發亮 */
  mark() { for (const e of document.querySelectorAll('.tgt')) e.classList.remove('tgt'); const s = this.step; if (!this.on || !s || this.ending || this.enterT > 0) return; const id = s.hot?.(this.g, this.c); if (!id) return; const e = document.querySelector(`[data-id="${id}"]`) ?? (id === 'dec-vallis' ? document.querySelector('.tray .cell') : null); (id === 'pet' ? e?.querySelector('button') : e)?.classList.add('tgt'); }
  bubs(): Src[] { const s = this.step; return this.on && s && !this.ending && this.enterT <= 0 && !inTank(this.g) ? s.bub?.(this.g) ?? [] : []; }
  /** 教學中只先露出學過的按鈕 */
  lets(id: string): boolean { if (!this.on || this.re && id !== 'more' && id !== 'build') return true; const at: Record<string, string> = { focus: 'focus', deco: 'deco', feed: 'feed', dive: 'dive', build: 'zone' }, k = at[id]; if (!k) return false; const i = this.list.findIndex(x => x.id === k); return i >= 0 && this.i >= i; }
  /** 教學中先不打開別的東西；回傳 true 表示這次點擊略過 */
  block(q: Hit): boolean { if (!this.on || this.re) return false; const id = this.step?.id; if (q.kind === 'fix') { if (id === 'gacha' && q.id === 'gacha') { void this.g.gacha(); return true; } if (id === 'hatch' && q.id === 'incubator') { void this.g.hatch(); return true; } if (id === 'dive' && q.id === 'booth') return false; return true; } if (q.kind === 'tank') return id === 'look' || id === 'gacha' || id === 'hatch' || id === 'zone'; return q.kind === 'prop'; }
}
