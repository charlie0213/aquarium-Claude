// Made by Claude — 畫面上的視角按鈕：按住就一直轉或一直縮放，不用兩根手指也能操作
import { h, ico } from '../ui/dom';
import type { Game } from './game';
/** 每秒轉多少（與手指拖曳同單位）、縮放多少倍 */
const TURN = 300, ZOOM = 1.1;
const DO = [['turn', 1, 'rotate', 'flip', '向左轉'], ['turn', -1, 'rotate', '', '向右轉'], ['zoom', 1, 'minus', '', '拉遠'], ['zoom', -1, 'plus', '', '拉近']] as const;
export function views(g: Game) {
  const step = (k: 'turn' | 'zoom', d: number, dt: number) => { const R = g.w.rig; if (k === 'turn') R.rotate(d * TURN * dt, 0); else R.zoom(Math.exp(d * ZOOM * dt)); g.tut.ev(k); };
  return h('div.views', { role: 'group', 'aria-label': '視角' }, DO.map(([k, d, i, c, t]) => {
    let on = false; const b = h('button.btn.x', { class: c, 'aria-label': t, title: t, oncontextmenu: (e: Event) => e.preventDefault(), onpointerdown: (e: PointerEvent) => {
      if (e.button || on) return; e.preventDefault(); g.au.start(); g.au.play('tap', .5); on = true; const id = e.pointerId, end = (q: PointerEvent) => { if (q.pointerId === id) stop(); }, stop = () => { on = false; for (const n of ['pointerup', 'pointercancel'] as const) removeEventListener(n, end); removeEventListener('blur', stop); }; for (const n of ['pointerup', 'pointercancel'] as const) addEventListener(n, end); addEventListener('blur', stop);
      let last = performance.now(), used = 0; const run = (now: number) => { if (on && !b.isConnected) stop(); /* 輕點一下也至少動一小段 */ if (!on && used >= .12) return; const dt = Math.min(.05, Math.max(0, now - last) / 1000); last = now; used += dt; step(k, d, dt); requestAnimationFrame(run); }; requestAnimationFrame(run);
    }, onclick: (e: MouseEvent) => { if (!e.detail) step(k, d, .15); } }, ico(i)) as HTMLElement; return b;
  }));
}
