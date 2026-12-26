// Made by Claude — 海之守護者來的時候：面板、折扣說明與三種小活動
import type { Game } from './game';
import { WHALE, WHALES, WhaleId, calendar, whaleNow } from '../data/whales';
import { DECOR } from '../data/world';
import { bar, btn, h } from '../ui/dom';
import { sec } from './panels';
const sleep = (n: number) => new Promise<void>(r => setTimeout(r, n));
export const whaleHere = (g: Game) => g.visiting ? null : whaleNow(g.st.s, g.now);
const log = (g: Game, n: number) => { const w = g.st.s.wh; return w?.n === n ? w.ev : []; };
export const whaleLeft = (g: Game) => { const v = whaleHere(g); return v ? 3 - log(g, v.n).length : 0; };
/** 標價：特價時把原價劃掉 */
export const price = (p: number, now: number) => now < p ? [h('s.was', null, p), h('b.sale', null, now)] : p;
let told = -1, was = -1;
/** 每秒看一次守護者來了沒 */
export function tickWhale(g: Game) {
  const v = whaleHere(g), n = v?.n ?? -1; g.w.sea.guard = v ? WHALE[v.id].show : null; if (n !== was) { if (v) g.w.sea.call(); was = n; if (!g.lock && !g.edit) g.drawHud(); }
  if (v && told !== n && g.mode === 'play' && !g.lock && !g.edit && !g.ui.busy && !g.st.s.focus) { told = n; g.au.play('gong', .6); const w = WHALE[v.id]; g.ui.toast(`${w.n}「${w.t}」來到外海了！現在有特價`, 'wave'); }
}
const day = (at: number, now: number, tz: number) => { const D = 86400000, a = Math.floor((at + tz * 60000) / D), d = a - Math.floor((now + tz * 60000) / D); return d === 0 ? '今天' : d === 1 ? '明天' : '週' + '日一二三四五六'[((a + 4) % 7 + 7) % 7]; };
const clock = (at: number, tz: number) => { const d = new Date(at + tz * 60000); return `${d.getUTCMonth() + 1}/${d.getUTCDate()} ${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`; };
export function openWhale(g: Game) {
  g.ui.open('whale', '海之守護者', () => {
    const s = g.st.s, v = whaleHere(g), tz = s.opt.tz, ev = v ? log(g, v.n) : [], got = s.wh?.got ?? {}, tot = Object.values(got).reduce((a, b) => a + b, 0); const w = v ? WHALE[v.id] : null;
    const step = (i: number, e: string, t: string, d: string, b: string, f: () => void) => { const fin = ev.includes(e), ok = ev.length === i; return h('div.box', { class: fin ? 'fin' : '' }, h('div.pg', { style: { marginTop: 0 } }, h('b', null, `${i + 1}．${t}`), h('span', null, fin ? '完成' : '')), fin ? null : [h('p', { style: { margin: '6px 0', lineHeight: '1.65' } }, d), ok ? btn(b, f, { c: 'main wide', i: ['hand', 'star', 'gift'][i] }) : h('small.mut', null, '先完成前面的活動')]); };
    return [
      w && v ? [h('div.whale', { style: { '--a': w.tint } }, h('b.fn', null, `${w.n}「${w.t}」`), h('small', null, `停留到 ${clock(v.end, tz).split(' ')[1]}・${w.len}`), h('p', null, w.hello), h('p', null, w.fact)),
        sec('coin', '現在特價'), h('div.box', null, w.id === 'blue' ? '魚缸與展廳七五折，造景、家具和扭蛋八折。' : `${w.hotName}半價，其他造景、家具和扭蛋八折，魚缸與展廳九折。`),
        sec('star', '一起玩', `${ev.length}／3`), step(0, 'hello', '打招呼', w.say, '跟牠揮揮手', () => void hello(g, v.n)), step(1, 'play', w.play.n, w.play.d, w.play.b, () => void play(g, v.id, v.n)), step(2, 'song', w.song, `收下祝福：40 泡泡幣、20 建材${got[v.id] ? '' : `，第一次還會送${DECOR[w.gift[0]].n}`}。`, '收下祝福', () => void song(g, v.id, v.n))]
        : h('p', { style: { lineHeight: '1.75' } }, '每週兩次，超級大的鯨魚會游到外海換氣。大家說牠們是守護這片海的神明。牠們在的時候，全館都有特價，還可以一起玩。'),
      sec('clock', '下次來訪', '每次停留 2 小時'), h('div.box', null, calendar(g.now, tz, 5).filter(x => x.n !== v?.n).slice(0, 4).map(x => h('div.pg', null, h('span', null, `${day(x.at, g.now, tz)}　${clock(x.at, tz)}`), h('b', null, `${WHALE[x.id].n}「${WHALE[x.id].t}」`)))), h('p.mut', { style: { margin: '8px 0', fontSize: '.92em' } }, '正在專注也沒關係，牠會等你結束後再多待 15 分鐘。'),
      sec('heart', '收到的祝福', `${tot} 次`), h('div.box', null, WHALES.map(x => h('div.pg', null, h('span', null, `${x.n}「${x.t}」`), h('b', null, `${got[x.id] ?? 0} 次`))), bar((tot % 5) / 5), h('small.mut', null, `再 ${5 - tot % 5} 次會得到一張展區券`)),
    ];
  }, { c: 'tall' });
}
/** 鏡頭帶到館後面的海邊，看守護者浮上來噴氣；點一下可以跳過 */
export async function whaleScene(g: Game, id: WhaleId, ms: number) {
  const R = g.w.rig; g.lock++; g.drawHud(); let skip: () => void = () => { }; const tap = new Promise<void>(r => { skip = r; }); try { const s = await g.w.sea.scene(WHALE[id].show, innerWidth < innerHeight); R.cut({ ...s, dist: s.dist + 5, pitch: s.pitch + .05 }); R.play(s, .5); setTimeout(() => addEventListener('pointerdown', skip, { once: true }), 600); await Promise.race([sleep(ms), tap]); } catch { /* 模型沒載到就不演 */ } finally { removeEventListener('pointerdown', skip); if (R.cine) { Object.assign(R.cur, R.god); R.release(); } g.lock--; g.drawHud(); }
}
async function hello(g: Game, n: number) { const r = await g.do({ t: 'whale', n, e: 'hello' }); if (!r) return; g.ui.close(true); const v = whaleHere(g); if (v) await whaleScene(g, v.id, 9500); g.ui.toast(`牠也向你點點頭，收到 ${r.coins} 泡泡幣`, 'coin'); openWhale(g); }
async function song(g: Game, id: WhaleId, n: number) {
  const r = await g.do({ t: 'whale', n, e: 'song' }); if (!r) return; g.ui.close(true); const el = h('div.wsong', { style: { '--a': WHALE[id].tint } }, h('b', null, WHALE[id].song)); for (let i = 0; i < 26; i++) el.append(h('i', { style: { left: Math.random() * 100 + '%', animationDelay: Math.random() * 1.8 + 's', '--s': 6 + Math.random() * 20 + 'px' } })); g.ui.over.append(el);
  const film = whaleScene(g, id, 9500); g.au.play('gong', .7); for (const c of ['chime0', 'chime1', 'chime2', 'shine']) { await sleep(620); g.au.play(c); } await film; el.remove(); await g.ui.reward(`${WHALE[id].t}的祝福`, r, r.tix ? '收集了五次祝福，得到一張展區券。' : WHALE[id].say);
}
/** 三種活動：送磷蝦、合唱、回聲尋寶。沒有失敗，慢慢玩就好 */
async function play(g: Game, id: WhaleId, n: number) {
  g.ui.close(true); const w = WHALE[id], off = g.ui.hold(); let quit = false, done: () => void = () => { }; const end = new Promise<void>(r => { done = r; }); const tip = h('p', null, w.play.d), area = h('div.warea'); const el = h('div.wplay', { style: { '--a': w.tint } }, h('div.wtop', null, h('b', null, w.play.n), btn(null, () => { quit = true; done(); }, { i: 'close', c: 'x', title: '離開' })), tip, area); g.ui.over.append(el);
  if (id === 'blue') { let k = 0; const N = 8; tip.textContent = `點一點磷蝦雲，送到蒼海身邊（0／${N}）`; for (let i = 0; i < N; i++) { const b = h('button.krill', { 'aria-label': '磷蝦雲', style: { left: 6 + (i % 4) * 23 + Math.random() * 5 + '%', top: 8 + Math.floor(i / 4) * 44 + Math.random() * 12 + '%', animationDelay: -i * .7 + 's' }, onclick: () => { if (b.classList.contains('go')) return; b.classList.add('go'); g.au.play('eat'); tip.textContent = `點一點磷蝦雲，送到蒼海身邊（${++k}／${N}）`; if (k >= N) setTimeout(done, 700); } }, ...Array.from({ length: 7 }, (_, j) => h('i', { style: { left: 12 + (j * 37) % 70 + '%', top: 14 + (j * 53) % 64 + '%' } }))); area.append(b); } }
  else if (id === 'hump') { const C = ['#e59aa8', '#f0c97a', '#8fcfb8', '#93b6e6'], snd = ['chime0', 'chime1', 'chime2', 'shine'], pad = C.map((c, i) => h('button.note', { 'aria-label': `音符 ${i + 1}`, style: { '--c': c }, onclick: () => tap(i) })), seq: number[] = []; let at = 0, mine = false; const hit = (i: number) => { g.au.play(snd[i]); pad[i].classList.add('on'); setTimeout(() => pad[i].classList.remove('on'), 300); };
    const show = async () => { mine = false; at = 0; tip.textContent = '仔細聽月歌唱…'; await sleep(700); for (const i of seq) { if (quit) return; hit(i); await sleep(560); } mine = true; tip.textContent = `換你唱（第 ${seq.length - 2}／3 段）`; }; const more = (c: number) => { while (seq.length < c) { const i = Math.floor(Math.random() * 4); if (i !== seq[seq.length - 1]) seq.push(i); } void show(); };
    const tap = (i: number) => { if (!mine) return; hit(i); if (i !== seq[at]) { mine = false; tip.textContent = '差一點點，再聽一次'; setTimeout(() => void show(), 900); return; } if (++at < seq.length) return; mine = false; if (seq.length >= 5) { tip.textContent = '太好聽了！'; setTimeout(done, 900); } else { tip.textContent = '唱得真好！'; setTimeout(() => more(seq.length + 1), 900); } }; area.classList.add('sing'); area.append(...pad); more(3); }
  else { let k = 0, x = 0, y = 0; const put = () => { x = .12 + Math.random() * .76; y = .12 + Math.random() * .76; }; put(); tip.textContent = '點海面發出聲音，回聲越大越近（0／3）'; area.classList.add('sonar'); area.addEventListener('pointerdown', e => { if (k >= 3) return; const r = area.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, d = Math.hypot(px - x * r.width, py - y * r.height) / Math.min(r.width, r.height), hit = d < .13, p = Math.max(0, 1 - d); const o = h('i.echo', { style: { left: px + 'px', top: py + 'px', '--s': 30 + p * p * 150 + 'px', '--o': .35 + p * .6 } }); area.append(o); setTimeout(() => o.remove(), 1300); g.au.play('clack', .4 + p * .6); if (!hit) { tip.textContent = `${d < .28 ? '非常近了！' : d < .5 ? '有點近' : '還很遠'}（${k}／3）`; return; } area.append(h('i.pearl', { style: { left: x * 100 + '%', top: y * 100 + '%' } })); g.au.play('get'); k++; tip.textContent = `找到珍珠了！（${k}／3）`; if (k >= 3) setTimeout(done, 1000); else put(); }); }
  await end; el.remove(); off(); if (quit) { openWhale(g); return; } const r = await g.do({ t: 'whale', n, e: 'play' }); if (!r) return; g.au.play('quest'); g.ui.toast(`${w.play.ok} 收到 ${r.coins} 泡泡幣`, 'coin'); openWhale(g);
}
