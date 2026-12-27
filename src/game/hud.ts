// 畫面上的按鈕、頭上泡泡與走近時的互動
import { views } from './view';
import type { Game } from './game';
import { Tank, comfort, expFor, fishIn, goalNeed, homeFit, jarOf, levelOf, tankName, tankRect, today, wishes, STAGE, stageOf } from '../engine/state';
import { HALLS, TANKS, ZONE } from '../data/world';
import { DAILY, QUESTS, dailyOf } from '../data/quests';
import { SP } from '../data/species';
import { Bub } from '../ui/ui';
import { bar, btn, h, ico, mmss } from '../ui/dom';
import * as panels from './panels';
import * as social from './social';
import { openPhoto, photoHud } from './title';
import { openWhale, whaleHere, whaleLeft } from './whale';
import { leaveVisit, openStamp, shareVisit } from './visit';

export type Src = Bub & { /** 跟著走動的位置 */ at?: () => { x: number; y: number; z: number } };
const H = 3600000, WAIT = { feed: H, wipe: 4 * H, water: 8 * H };
/** 還要等多久；空字串代表現在就能做 */
export const cool = (g: Game, t: Tank, w: 'feed' | 'wipe' | 'water') => { const l = t[w] + WAIT[w] - g.now; if (l <= 0) return ''; const m = Math.ceil(l / 60000); return m < 60 ? `${m} 分鐘` : `${Math.ceil(m / 60)} 小時`; };
export const dailies = (g: Game) => { const s = g.st.s, d = today(s, g.now); return dailyOf(d.d, s.seed).map((k, i) => ({ i, q: DAILY[k], now: Math.min(DAILY[k].goal, d[DAILY[k].id]), done: d[DAILY[k].id] >= DAILY[k].goal, got: d.claimed.includes(i) })); };
export const readyWish = (g: Game, k: number) => { const s = g.st.s, f = s.fish.find(x => x.k === k); return f ? wishes(s, f).filter(w => !f.done.includes(w.id) && w.now >= w.goal) : []; };

/** 場景裡的泡泡 */
export function sources(g: Game): Src[] {
  const o: Src[] = [...g.says], w = g.w, s = g.st.s, R = w.rig; if (g.visiting || w.me.tank) return o; o.push(...g.tut.bubs()); if (g.tut.on || R.tank >= 0) return o;
  const ripe = s.eggs.filter(e => e.got >= e.need); const [ix, iz] = w.gear('incubator').xz(5, 1.4); if (ripe.length) o.push({ id: 'ripe', x: ix, y: 1.55, z: iz, icon: 'egg', text: ripe.length > 1 ? `孵化 ×${ripe.length}` : '孵化', c: 'q', on: () => g.hatch() }); else { const lost = s.fish.filter(f => f.tank === null && s.tanks.some(t => !homeFit(s, SP[f.sp], t, f.k))); if (lost.length) o.push({ id: 'lost', x: ix, y: 1.55, z: iz, icon: 'home', text: '等著搬家', on: () => panels.openAll(g, 'lost') }); }
  if (s.res && s.res.got >= s.res.need) o.push({ id: 'res', x: ix, y: 2.35, z: iz, icon: 'heart', text: `接${SP[s.res.sp].n}回館`, c: 'q', on: () => g.rescued() });
  const j = jarOf(s, g.now), [jx, jz] = w.gear('desk').xz(2.56, 4.66); if (j >= 5) o.push({ id: 'jar', x: jx, y: 1.3, z: jz, icon: 'coin', text: '+' + j, c: 'coin', on: () => g.collect() });
  for (const t of s.tanks) { const v = w.tanks.get(t.k); if (!v) continue; const y = v.base + v.sh.h + .35; if (!v.done) { o.push({ id: 'b' + t.k, x: v.cx, y, z: v.cz, icon: 'shovel', bar: t.got / t.need, c: 'q', on: () => panels.openFocus(g, { t: 'tank', k: t.k }) }); continue; } const f = fishIn(s, t.k); if (!f.length) continue; if (f.some(x => readyWish(g, x.k).length)) o.push({ id: 'w' + t.k, x: v.cx, y, z: v.cz, icon: 'heart', c: 'paw', on: () => { const x = f.find(q => readyWish(g, q.k).length)!; g.openTank(t.k); panels.openFish(g, x.k); } }); else if (g.now - t.feed > 5 * H) o.push({ id: 'f' + t.k, x: v.cx, y, z: v.cz, icon: 'fish', on: () => { g.openTank(t.k); void g.care(t.k, 'feed'); } }); }
  for (const q of s.halls) if (q.got < q.need) { const r = w.halls.rs.find(x => x.k === q.k); if (r) o.push({ id: 'h' + q.k, x: r.x + r.w / 2, y: 1.2, z: r.z + r.d / 2, icon: 'shovel', bar: q.got / q.need, c: 'q', on: () => panels.openFocus(g, { t: 'hall', k: q.k }) }); } return o;
}
interface Todo { l: string; i: string; f: () => void }
let cur: Todo[] = [], sig = '';
/** 散步或潛水時，最近的東西可以做什麼 */
export function todo(g: Game) {
  const w = g.w, me = w.me, L: (Todo & { d: number })[] = []; if (!g.lock && !g.edit && g.mode === 'play' && w.rig.tank < 0 && w.rig.mode === 'walk' && !me.tank) {
    const d = (r: { x: number; z: number; w: number; d: number }) => Math.hypot(Math.max(r.x - me.x, 0, me.x - r.x - r.w), Math.max(r.z - me.z, 0, me.z - r.z - r.d));
    for (const t of g.s.tanks) { const e = d(tankRect(t)); if (e < .8) { const ok = t.got >= t.need; L.push({ d: e, l: ok ? `看看${tankName(t)}` : '繼續建造', i: ok ? 'eye' : 'shovel', f: () => g.openTank(t.k) }); if (ok) L.push({ d: e + .01, l: '換裝潛水', i: 'mask', f: () => g.dive(t.k) }); } }
    if (!g.visiting) for (const [id, x, z, l, i] of [['gacha', 2, 1.6, '轉扭蛋', 'capsule'], ['incubator', 5, 1.6, '看看孵化台', 'egg'], ['booth', 8, 1.6, '換潛水裝', 'mask'], ['desk', 2, 4.6, '看看售票亭', 'ticket']] as const) { const [a, b] = w.gear(id).xz(x, z), e = Math.hypot(a - me.x, b - me.z) - .7; if (e < .6) { const n = id === 'incubator' ? g.st.s.eggs.filter(x => x.got >= x.need).length : 0; L.push({ d: Math.max(0, e) - .1, l: n ? n > 1 ? `孵化 ${n} 顆蛋` : '孵化這顆蛋' : l, i, f: () => n ? void g.hatch() : g.fix(id) }); } } for (const q of w.guests) { const e = Math.hypot(q.x - me.x, q.z - me.z); if (e < .8) L.push({ d: e + .1, l: '打招呼', i: 'hand', f: () => g.chat(q) }); }
  } else if (!g.lock && me.tank && w.rig.mode === 'dive') { let b: { k: number; d: number } | null = null; for (const f of me.tank.fry) { const e = f.p.distanceTo(me.p) - f.len * .4; if (e < 2.6 * me.sc + .35 && (!b || e < b.d)) b = { k: f.f.k, d: e }; } if (b) { const k = b.k; L.push({ d: 0, l: `摸摸${g.fishName(k)}`, i: 'hand', f: () => g.petFish(k) }); } const c = me.tank.t.dec.find(x => x.id === 'chest' && Math.hypot(x.x - me.p.x, x.z - me.p.z) < .5 + me.sc * .5); if (!g.visiting && (c || (me.p.y < me.tank.sh.climb(me.p.x, me.p.z) + .25 * me.sc && me.tank.t.chest < today(g.st.s, g.now).d))) L.push({ d: 1, l: c ? '打開寶箱' : '翻找砂子', i: 'chest', f: () => g.chest() }); }
  L.sort((a, b) => a.d - b.d); cur = L.slice(0, 2); const q = cur.map(x => x.l).join(); if (q !== sig) { sig = q; const e = g.ui.hud.querySelector('.ibtn'); if (e) paint(e as HTMLElement); }
}
const paint = (e: HTMLElement) => { const k = matchMedia('(hover: hover) and (pointer: fine)').matches; e.replaceChildren(...cur.slice().reverse().map((t, j) => { const n = cur.length - 1 - j; return btn([t.l, k ? h('kbd', null, n ? 'Q' : 'E') : null], t.f, { c: n ? 'second' : 'main', i: t.i }); })); e.parentElement?.classList.toggle('two', cur.length > 1); };
export const act = (_g: Game, n: number) => { cur[n]?.f(); };

const wan = (n: number) => n < 10000 ? n : (Math.floor(n / 1000) / 10) + '萬';
const chips = (g: Game) => { const s = g.st.s; return h('div.chipbar', null, h('span', { title: '泡泡幣' }, ico('coin', 'coin'), wan(s.coins)), h('span', { title: '貝殼' }, ico('shell', 'shell'), wan(s.mats)), s.tix ? h('span', { title: '展區券' }, ico('ticket', 'cap'), s.tix) : null); };
/** 同系列的另一個遊戲 */
const hop = (g: Game) => btn(null, async () => { if (await g.ui.ask('去貓咪小鎮玩？', '水族館的進度都存好了，隨時可以回來。', '出發')) location.href = 'https://charlie0213.github.io/cat-town-Claude/'; }, { i: 'cat', c: 'x hop', title: '去貓咪小鎮' });
const gear = (g: Game) => btn(null, () => social.openSettings(g), { i: 'gear', c: 'x gear', title: '設定' });
const dockB = (i: string, t: string, f: () => void, o: { c?: string; n?: number | string; on?: boolean; id?: string } = {}) => h('button.d', { class: (o.c ?? '') + (o.on ? ' on' : ''), 'data-id': o.id ?? i, onclick: f }, ico(i), t, o.n ? h('i.dot', { style: { fontStyle: 'normal' } }, o.n) : null);
/** 依照目前在做的事，畫出對應的按鈕 */
export function draw(g: Game) {
  const u = g.ui, w = g.w, R = w.rig, s = g.st.s, el = u.hud; document.body.classList.toggle('wk', (R.mode === 'walk' || !!w.me.tank) && !g.edit && g.mode === 'play' && R.tank < 0); el.className = 'hud'; if (g.mode === 'title') { el.replaceChildren(); return; } if (g.mode === 'photo') { el.replaceChildren(h('div.keep', null, photoHud(g))); return; } if (g.lock || g.edit) { el.replaceChildren(); return; }
  const T = g.tut, L: (Node | null | false)[] = []; const vb = (l: (Node | null | false)[]) => h('div.vbtn', null, l); const tilt = btn(null, () => g.tilt(), { i: 'tilt', c: 'x', title: '切換鏡頭高低' }), cam = btn(null, () => openPhoto(g), { i: 'camera', c: 'x', title: '拍照' });
  if (w.me.tank) { // 潛水中
    const hold = (v: number) => (e: PointerEvent) => { e.preventDefault(); w.me.up = v; const end = () => { w.me.up = 0; removeEventListener('pointerup', end); removeEventListener('pointercancel', end); }; addEventListener('pointerup', end); addEventListener('pointercancel', end); };
    L.push(h('button.btn.tl', { 'data-id': 'surface', onclick: () => g.surface() }, ico('back'), h('span', null, '上岸')), h('div.updown', null, h('button.btn.x', { 'aria-label': '往上游', onpointerdown: hold(1) }, ico('up')), h('button.btn.x', { 'aria-label': '往下潛', onpointerdown: hold(-1) }, ico('down'))), h('div.vbtn.top', null, cam, btn(null, () => g.feedDive(), { i: 'fish', c: 'x', title: '餵食' })), h('div.ibtn', { 'data-id': 'pet' }));
  } else if (R.tank >= 0) { // 貼近魚缸
    const t = g.tankOf(R.tank); if (!t) { g.leaveTank(); return; } const n = fishIn(g.s, t.k).length, c = (x: 'feed' | 'wipe' | 'water') => g.visiting ? '' : cool(g, t, x) ? 'rest' : 'ripe';
    L.push(h('div.tl.row', null, btn(null, () => g.leaveTank(), { i: 'back', c: 'x', title: '離開' }), h('button.tname', { onclick: () => panels.openTankInfo(g, t.k) }, h('b', null, tankName(t)), h('small', null, `${n ? `${n} 位住戶` : '還沒有住戶'}・${t.T}°C`))), g.s.tanks.filter(x => x.got >= x.need).length > 1 && !T.on ? h('div.sides', null, btn(null, () => g.nextTank(-1), { i: 'back', c: 'x', title: '上一缸' }), btn(null, () => g.nextTank(1), { i: 'next', c: 'x', title: '下一缸' })) : null, vb([T.on ? views(g) : cam]));
    L.push(h('div.dock.tk', null, g.visiting ? null : [T.lets('feed') && dockB('fish', '餵食', () => g.care(t.k, 'feed'), { c: c('feed'), id: 'feed' }), T.lets('wipe') && dockB('sponge', '擦玻璃', () => g.care(t.k, 'wipe'), { c: c('wipe') }), T.lets('water') && dockB('drop', '換水', () => g.care(t.k, 'water'), { c: c('water'), id: 'water' }), T.lets('deco') && dockB('leaf', '造景', () => g.deco.enter(t.k), { id: 'deco' })], T.lets('dive') && dockB('mask', '潛水', () => g.dive(t.k), { id: 'dive' }), dockB('info', '這個缸', () => panels.openTankInfo(g, t.k))));
  } else if (g.visiting) { const v = g.visiting; L.push(h('div.tl.row', null, btn('回我的館', () => leaveVisit(g), { i: 'back' })), h('div.chipbar', null, h('span', null, ico('home'), v.name)), h('div.dock', null, dockB(R.mode === 'walk' ? 'eye' : 'walk', R.mode === 'walk' ? '俯瞰' : '散步', () => g.setView(R.mode === 'walk' ? 'god' : 'walk')), dockB('fish', '住戶', () => panels.openAll(g)), v.id ? dockB('letter', '蓋章', () => openStamp(g)) : null), vb([tilt, cam]), R.mode === 'walk' ? btn(null, () => g.setView('god'), { i: 'eye', c: 'x tl2', title: '俯瞰' }) : null, h('div.ibtn', { 'data-id': 'pet' })); }
  else {
    const lv = levelOf(s.exp), a = expFor(lv), b = expFor(lv + 1), guest = g.st.mode === 'guest', inv = g.invites, walk = R.mode === 'walk';
    L.push(h('button.who', { 'aria-label': '館長資料', onclick: () => social.openMe(g) }, h('span.lv', null, lv), h('div', null, h('b', null, s.name || '館長'), bar((s.exp - a) / (b - a), 'lav'))), chips(g), gear(g)); if (!T.on) L.push(qcard(g), hop(g)); if (s.focus) L.push(btn(h('span', null, mmss(Math.max(0, s.focus.start + s.focus.dur * 60000 - g.now))), () => g.focus.show(), { i: 'clock', c: 'fchip main' }));
    const dd = dailies(g).filter(x => x.done && !x.got).length; if (!walk) L.push(h('div.dock', null, T.lets('deco') && dockB('leaf', '造景', () => panels.pickDeco(g), { id: 'deco' }), T.lets('build') && dockB('build', '建造', () => panels.openBuild(g), { n: s.tix || '', id: 'build' }), T.lets('focus') && dockB('clock', '專注', () => s.focus ? g.focus.show() : panels.openFocus(g), { c: 'go', id: 'focus' }), T.lets('dex') && dockB('book', '圖鑑', () => panels.openDex(g), { id: 'dex' }), T.lets('more') && dockB('more', '更多', () => panels.openMore(g), { n: dd || '' })));
    if (T.on && !walk && !T.lets('walk')) L.push(vb([views(g)]));
    if (T.lets('walk')) L.push(vb([!T.on && whaleHere(g) ? h('div', { style: { position: 'relative' } }, btn(null, () => openWhale(g), { i: 'wave', c: 'x whalebtn', title: '海之守護者' }), whaleLeft(g) ? h('i.dot', { style: { fontStyle: 'normal' } }, whaleLeft(g)) : null) : null, walk ? null : tilt, cam, T.on ? null : h('div', { style: { position: 'relative' } }, btn(null, () => social.openFriends(g), { i: 'friend', c: 'x', title: '朋友' }), inv ? h('i.dot', { style: { fontStyle: 'normal' } }, inv) : null), btn(walk ? '俯瞰' : '散步', () => g.setView(walk ? 'god' : 'walk'), { i: walk ? 'eye' : 'walk', c: 'view' })])); if (walk) L.push(h('div.ibtn', { 'data-id': 'pet' })); if (g.st.mode === 'cloud' && g.st.status === 'offline') L.push(h('div.sync', null, ico('cloud'), '離線中，恢復後會同步')); void guest;
  } el.replaceChildren(...L.filter(Boolean) as Node[]); sig = ''; const e = el.querySelector('.ibtn'); if (e) paint(e as HTMLElement); T.mark();
}
function qcard(g: Game) { const s = g.st.s, q = QUESTS[s.quest]; if (!q) return null; const n = Math.min(q.goal, Math.floor(q.p(s))), ok = n >= q.goal; return h('button.qcard', { class: ok ? 'ping' : '', onclick: () => ok ? g.claimQuest() : panels.openQuests(g) }, h('div.qt', null, ico(ok ? 'gift' : 'quest'), q.n), ok ? h('small', null, '完成了！點這裡領取獎勵') : [h('small', null, q.d), q.goal > 1 ? h('div.pg', null, h('span', null, '進度'), h('b', null, `${n}／${q.goal}`)) : null]); }
void comfort; void goalNeed; void HALLS; void TANKS; void ZONE; void STAGE; void stageOf; void shareVisit;
