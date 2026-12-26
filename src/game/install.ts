// Made by Claude — 一開始先教怎麼把遊戲放到主畫面：依裝置與瀏覽器給不同步驟，旁邊的小手機會跟著示範
// iPhone／iPad 的主畫面版和瀏覽器各存各的進度（WebKit 181849），所以要在開始玩之前教，免得玩到一半才搬家
import { btn, h, ico, type Kid } from '../ui/dom';
import { prefs, setPref } from './prefs';

const ua = navigator.userAgent, pad = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
export const ios = pad || /iPhone|iPod/.test(ua);
const droid = /Android/.test(ua);
type Kind = 'inapp' | 'safari' | 'crios' | 'iosx' | 'chrome' | 'samsung' | 'droidx' | 'pc';
const kind: Kind = /\bLine\/|FBAN|FBAV|Instagram|Barcelona|MicroMessenger|; wv\)/.test(ua) ? 'inapp' : ios ? /CriOS/.test(ua) ? 'crios' : /FxiOS|EdgiOS|OPiOS|OPT\/|DuckDuckGo|GSA\//.test(ua) ? 'iosx' : 'safari' : droid ? /SamsungBrowser/.test(ua) ? 'samsung' : /Firefox|EdgA|OPR\//.test(ua) ? 'droidx' : 'chrome' : 'pc';
/** 已經是從主畫面（或安裝後的視窗）打開 */
export const isApp = () => (navigator as Navigator & { standalone?: boolean }).standalone === true || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
export const phone = ios || droid;

interface Ask extends Event { prompt(): Promise<unknown>; userChoice: Promise<{ outcome: string }> }
let ask: Ask | null = null, redraw: (() => void) | null = null, put = false;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e as Ask; redraw?.(); });
addEventListener('appinstalled', () => { put = true; ask = null; redraw?.(); });

type Scene = 'bar' | 'top' | 'low' | 'list' | 'add' | 'home' | 'out';
interface Step { t: Kid; s?: string; v: Scene }
const k = (t: string, i = '') => h('b.key', null, i ? ico(i) : null, t), I = (i: string) => h('b.key.i', null, ico(i));
const HOME: Step = { t: '回到主畫面，點「泡泡水族館」開始玩', v: 'home' };
const STEPS: Record<Kind, Step[]> = {
  safari: [{ t: ['按網址列旁邊的', I('dots'), '再按', k('分享', 'share')], s: '沒有看到 ⋯，就直接按分享圖示', v: 'bar' }, { t: ['清單往下滑，按', k('加入主畫面', 'addbox')], v: 'list' }, { t: ['按右上角的', k('加入')], s: '有「打開為網頁 App」的話，讓它開著', v: 'add' }, HOME],
  crios: [{ t: ['按網址列上的', I('share'), '分享圖示'], v: 'top' }, { t: ['清單往下滑，按', k('加入主畫面', 'addbox')], s: '找不到的話，改用 Safari 打開這個網址', v: 'list' }, { t: ['按', k('加入')], v: 'add' }, HOME],
  iosx: [{ t: ['按', k('複製網址', 'link'), '改用 Safari 打開'], s: '這個瀏覽器不一定能加到主畫面', v: 'out' }, { t: ['在 Safari 按', I('dots'), '再按', k('分享', 'share')], v: 'bar' }, { t: ['往下滑，按', k('加入主畫面', 'addbox')], v: 'list' }, HOME],
  inapp: [{ t: ['現在是在別的 App 裡面看網頁，先按', k('複製網址', 'link')], v: 'out' }, { t: ['打開', k(ios ? 'Safari' : 'Chrome'), '貼上網址'], s: '有「用瀏覽器開啟」的選項也可以直接按', v: ios ? 'bar' : 'top' }, { t: '打開以後，會再教你怎麼加到主畫面', v: 'list' }],
  chrome: [{ t: ['按右上角的', I('vdots')], v: 'top' }, { t: ['選', k('新增至主畫面', 'addbox')], s: '有些手機寫的是「安裝應用程式」', v: 'list' }, { t: ['按', k('安裝'), '或', k('新增')], v: 'add' }, HOME],
  samsung: [{ t: ['按右下角的', I('menu')], v: 'low' }, { t: ['選', k('新增頁面至', 'plus')], v: 'list' }, { t: ['選', k('主螢幕'), '再按', k('新增')], v: 'add' }, HOME],
  droidx: [{ t: ['打開瀏覽器的選單'], v: 'top' }, { t: ['選', k('新增至主畫面', 'addbox')], s: '找不到的話，改用 Chrome 打開這個網址', v: 'list' }, { t: ['按', k('新增')], v: 'add' }, HOME],
  pc: [{ t: '用 Chrome 或 Edge 打開，網址列右邊有安裝圖示的話，按下去就能裝成獨立視窗', v: 'top' }],
};
const base = (import.meta as any).env?.BASE_URL ?? '/', icon = () => h('img', { src: base + 'icons/icon-192.png', alt: '', draggable: 'false' });
/** 小手機裡的示範畫面；手指會停在要按的地方 */
const demo = (v: Scene): Kid => { const and = droid && kind !== 'pc', menu = kind === 'samsung' ? 'menu' : and ? 'vdots' : 'share', page = h('div.pg0', null, icon()), row = (t: string, i: string, on = false) => h('div.ir', { class: on ? 'on' : '' }, h('span', null, t), ico(i)), tap = h('i.tap');
  const add = kind === 'samsung' ? '新增頁面至' : and ? '新增至主畫面' : '加入主畫面';
  if (v === 'bar') return [page, h('div.adr.lo', null, h('span', null, '泡泡水族館'), h('b', null, ico('dots'), tap))]; if (v === 'top') return [h('div.adr', null, h('span', null, '泡泡水族館'), h('b', null, ico(menu), tap)), page]; if (v === 'low') return [page, h('div.adr.lo', null, h('span', null, '泡泡水族館'), h('b', null, ico('menu'), tap))];
  if (v === 'list') return [page, h('div.lst', null, row(and ? '分頁' : '拷貝', 'quest'), row(and ? '書籤' : '加入書籤', 'book'), h('div.ir.on', null, h('span', null, add), ico('addbox'), tap))];
  if (v === 'add') return [page, h('div.dlg', null, h('div.ir', null, h('span', null, kind === 'samsung' ? '主螢幕' : ios ? '' : add), h('b.go', null, and && kind === 'chrome' ? '安裝' : and ? '新增' : '加入', tap)), h('div.nm', null, icon(), h('span', null, '泡泡水族館')), ios ? h('div.ir', null, h('span', null, '打開為網頁 App'), h('i.sw1')) : null)];
  if (v === 'out') return [h('div.adr', null, h('span', null, '別的 App')), page, h('div.lst', null, h('div.ir.on', null, h('span', null, '複製網址'), ico('link'), tap))];
  return h('div.scr', null, Array.from({ length: 12 }, (_, i) => i === 4 ? h('div.app0', null, icon(), h('small', null, '泡泡水族館'), tap) : h('i'))); };

/** 顯示教學；first 是開始玩之前自動出現的那次 */
export function installGuide(first: boolean, moved = false): Promise<void> {
  return new Promise(res => {
    const L = STEPS[kind]; let at = 0, hold = 0, note = ''; const view = h('div.ph'), list = h('ol'), foot = h('div.ft'), card = h('div.card.ins', { role: 'dialog', 'aria-modal': 'true', 'aria-label': '放到主畫面' }), el = h('div.modal.insm', null, card);
    const end = () => { clearInterval(iv); redraw = null; if (first) setPref({ home: true }); el.classList.add('out'); setTimeout(() => el.remove(), 220); res(); };
    const show = (i: number) => { at = i; view.replaceChildren(h('div.sc', { class: 's-' + L[i].v }, demo(L[i].v) as Node[])); [...list.children].forEach((e, j) => e.classList.toggle('on', j === i)); };
    const copy = async () => { try { await navigator.clipboard.writeText(location.href.split('#')[0]); note = '複製好了，到瀏覽器貼上就可以'; } catch { note = location.href.split('#')[0]; } draw(); };
    const draw = () => {
      const skip = btn(first ? '先在瀏覽器玩' : '知道了', end, { c: ask || put || !first ? 'soft wide' : 'wide' });
      if (put) { card.replaceChildren(h('h3', null, '放到主畫面了'), h('div.big0', null, icon()), h('p.mtext', null, '之後從主畫面點「泡泡水族館」就能玩。進度和這裡是同一份。'), h('div.ft', null, btn('繼續在這裡玩', end, { c: 'main wide' }))); return; }
      foot.replaceChildren(...[ask ? btn('加到主畫面', async () => { const a = ask; if (!a) return; ask = null; await a.prompt(); if ((await a.userChoice).outcome === 'accepted') put = true; draw(); }, { c: 'main wide big', i: 'home' }) : null, kind === 'inapp' || kind === 'iosx' ? btn('複製網址', copy, { c: 'main wide', i: 'link' }) : null, note ? h('p.mut.cen', { role: 'status', style: { overflowWrap: 'anywhere' } }, note) : null, skip].filter(Boolean) as Node[]);
      list.replaceChildren(...L.map((s, i) => h('li', { onclick: () => { hold = 3; show(i); } }, h('i.no', null, String(i + 1)), h('div', null, h('span', null, s.t), s.s ? h('small', null, s.s) : null)))); 
      card.replaceChildren(h('h3', null, first ? '先把水族館放到主畫面' : '放到主畫面'), h('p.mtext', null, ios ? moved ? '畫面會變大，也更像一般的遊戲。目前的訪客進度不會跟著過去，主畫面版會從頭開始。' : '畫面會變大，也更像一般的遊戲。主畫面版和瀏覽器的進度是分開存的，所以先放好再開始最剛好。' : '畫面會變大，也更像一般的遊戲，下次一點就能打開。'), h('div.two', null, view, h('div.rt', null, list)), foot); show(Math.min(at, L.length - 1));
    };
    const iv = setInterval(() => { if (put || document.hidden) return; if (hold > 0) { hold--; return; } show((at + 1) % L.length); }, 2800); redraw = draw; draw(); document.body.append(el);
  });
}
/** 第一次用手機或平板打開、還沒放到主畫面時才需要 */
export const needGuide = (played: boolean) => phone && !isApp() && !played && !prefs.home;
