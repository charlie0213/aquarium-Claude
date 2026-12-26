// Made by Claude — 啟動：載入進度、登入狀態、標題、開場與遊戲迴圈
import './ui/style.css';
import { Save, levelOf } from './engine/state';
import type { VisitView } from './engine/rules';
import { Game } from './game/game';
import { Input } from './game/input';
import { cloud } from './game/cloud';
import { tzNow } from './game/store';
import { demoSave } from './game/demo';
import { intro, openCreator, titleScreen } from './game/title';
import { enterVisit, frame, readLink } from './game/visit';
import { installGuide, ios, needGuide } from './game/install';
import { h, hours } from './ui/dom';
import { initFit } from './ui/fit';

const load = document.querySelector('.load') as HTMLElement, prog = load.querySelector('.pbar i') as HTMLElement, step = (v: number) => { prog.style.width = v * 100 + '%'; };
const g = new Game(document.getElementById('game') as HTMLCanvasElement);
/** 兩邊都有進度時，由玩家決定，不默默覆蓋 */
const choose = async (a: Save, b: Save): Promise<'guest' | 'cloud'> => { const row = (t: string, s: Save) => h('div.box', { style: { textAlign: 'left' } }, h('h4', null, t), h('p', null, `${s.name || '館長'}・${levelOf(s.exp)} 級・${s.fish.length} 位住戶・${s.tanks.filter(x => x.got >= x.need).length} 個魚缸・專注 ${hours(s.stats.min)}`)); if (await g.ui.ask('有兩份進度，要用哪一份？', [row('雲端的水族館', b), row('這台裝置的水族館', a), h('p.mut', { style: { marginTop: '10px', fontSize: '.92em' } }, '沒選到的那份會留一份備份在這台裝置。')], '用雲端的', '用這台裝置的')) return 'cloud'; return await g.ui.ask('確定嗎？', '雲端的水族館會換成這台裝置的進度。', '確定', '改用雲端的') ? 'guest' : 'cloud'; };
let inGame = false;
/** 登入狀態改變時，讀取或離開雲端進度 */
async function account() {
  const u = cloud.user; if (u && g.st.uid !== u.id) { try { await g.st.login(u.id, choose); g.ui.toast('登入好了，進度會自動存到雲端', 'cloud'); } catch (e) { if (g.st.cached(u.id)) g.ui.toast('暫時連不上雲端，先顯示上次的水族館', 'cloud', 'warn'); else g.ui.error(e); } g.ui.close(true); if (inGame) { if (!g.st.s.intro) { location.reload(); return; } g.visiting = null; g.w.rig.leave(); g.flushWorld(); g.begin(); await resume(); } }
  else if (!u && g.st.mode === 'cloud') { const old = cloud.expired; g.st.logout(old); if (old) await g.ui.ask('請重新登入', '這台裝置的登入已經失效。水族館的進度還在雲端，重新登入就會回來。', '好', null); location.reload(); }
}
/** 領取尚未看過的成果；專注還在跑就回到專注畫面 */
async function resume() { if (g.st.s.opt.tz !== tzNow()) await g.do({ t: 'opt', o: { tz: tzNow() } }, true); const s = g.st.s; if (s.report && !s.focus) await g.held(() => g.focus.report(g.st.s.report!, true)); if (g.st.s.focus) { g.focus.tick(); const f = g.st.s.focus; if (f && g.now < f.start + f.dur * 60000) { g.focus.notify(); await g.focus.show(); } } g.tut.start(); }
async function boot() {
  step(.12); let guest: VisitView | null = null, bad = false; if (/visit=/.test(location.hash)) { try { guest = await readLink(location.hash); } catch { bad = true; } } cloud.init(); const me = cloud.user; if (me) { try { await g.st.login(me.id, choose); } catch { if (cloud.user) g.st.cached(me.id); /* 登入已失效時回到訪客模式 */ } }
  /* 開始玩之前，先教怎麼放到主畫面。iPhone 主畫面版要重新下載，所以等選好才載入，不浪費流量 */ const teach = needGuide(g.st.s.intro || g.st.mode === 'cloud') && !guest && !bad ? installGuide(true) : null; if (ios) await teach;
  step(.3); const s = g.st.s; g.applyOpt(); let t = .3; const iv = setInterval(() => { t += (.95 - t) * .05; step(t); }, 120); await g.w.init(s.intro ? s : demoSave(s.look)); clearInterval(iv); g.season(); addEventListener('resize', () => { g.w.stale = true; }); new ResizeObserver(() => { g.w.stale = true; }).observe(g.w.canvas); g.w.stale = true; initFit(g); g.input = new Input(g); g.loop(); step(1); await new Promise(r => setTimeout(r, 500)); load.classList.add('out'); setTimeout(() => load.remove(), 700); cloud.on.push(() => { void account(); });
  await teach; await titleScreen(g, guest ? guest.name || '朋友' : ''); inGame = true; const w = g.w; if (bad) g.ui.toast('這個參觀連結打不開，可能複製得不完整', 'link', 'warn');
  if (guest) { /* 從朋友的連結進來：先參觀，回自己的館時再補上開場 */ const v = guest; w.env.hold = null; g.begin(); await enterVisit(g, v, v.name || '朋友', null); await new Promise<void>(r => { const f = () => { if (!g.visiting && !g.lock) r(); else setTimeout(f, 300); }; f(); }); }
  if (!g.st.s.intro) { await g.ui.wipe(async () => { w.sync(g.st.s); frame(g); await new Promise(r => setTimeout(r, 600)); }); document.body.classList.add('quiet'); g.mode = 'play'; await intro(g); await openCreator(g, true); } else if (w.save !== g.st.s) w.sync(g.st.s);
  w.env.hold = null; frame(g); g.begin(); await resume();
}
const live = () => document.visibilityState === 'visible'; addEventListener('visibilitychange', () => { if (!live()) { void g.st.flush(); g.au.setDuck(0); } else { g.au.setDuck(1); g.last = performance.now(); void g.st.refresh(); g.focus.tick(); } });
/* 手機和平板同時開著時，定時看另一台有沒有新的變化 */ setInterval(() => { if (live() && navigator.onLine && !g.hold && !g.lock && !g.edit && !g.fitting) void g.st.refresh(); }, 10000);
addEventListener('online', () => void g.st.flush().then(() => g.st.refresh())); addEventListener('offline', () => { if (g.st.mode === 'cloud') g.ui.toast('目前離線，恢復後會自動同步', 'cloud'); });
addEventListener('storage', e => { if (g.st.mode === 'guest' && e.key === 'aquarium-claude/guest' && e.newValue) { try { g.st.s = JSON.parse(e.newValue); for (const f of g.st.on) f(); } catch { /* 忽略 */ } } }); addEventListener('keydown', e => { if (e.key === 'Tab') document.body.classList.add('kb'); });
addEventListener('hashchange', () => { if (/visit=/.test(location.hash) && inGame && !g.lock) readLink(location.hash).then(v => v && enterVisit(g, v, v.name || '朋友', null)).catch(() => g.ui.toast('這個參觀連結打不開，可能複製得不完整', 'link', 'warn')); });
boot().catch(e => { console.error(e); load.replaceChildren(h('div.in', null, h('p', { style: { textAlign: 'center', lineHeight: '1.8', padding: '0 24px' } }, /webgl/i.test(String(e)) ? '這個瀏覽器無法顯示 3D 畫面。請更新瀏覽器，或開啟硬體加速後再試一次。' : '載入時遇到問題，請確認網路後重新整理。'), h('button.btn.main', { onclick: () => location.reload() }, '重新整理'))); });
if (import.meta.env.PROD && 'serviceWorker' in navigator) import('./game/update').then(m => m.autoUpdate(g)).catch(() => { }); if (import.meta.env.DEV) (window as any).G = g;
