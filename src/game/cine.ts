// Made by Claude — 演出工具：跟著畫面更新的補間、點一下加速、可以跳過
import * as THREE from 'three';
import type { Game } from './game';
import { btn, h } from '../ui/dom';
export const ease = (t: number) => t * t * (3 - 2 * t), out = (t: number) => 1 - (1 - t) ** 3, inn = (t: number) => t * t * t, lerp = (a: number, b: number, t: number) => a + (b - a) * t, back = (t: number) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2, clamp = THREE.MathUtils.clamp;
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
interface Tw { t: number; d: number; f: (u: number, dt: number) => void; end: () => void }
export class Cine {
  rate: number; skip = false; el: HTMLElement; private l: Tw[] = []; private loops: ((dt: number, t: number) => void)[] = []; t = 0; private boost = 0; private bye: (() => void)[] = []; private tapped: (() => void) | null = null;
  constructor(private g: Game, fast = false) {
    this.rate = fast ? 1.55 : 1; const b = btn('跳過', () => { this.skip = true; this.tapped?.(); }, { i: 'next' });
    this.el = h('div.full.cine', { onpointerdown: (e: Event) => { if ((e.target as HTMLElement).closest('button')) return; if (this.tapped) this.tapped(); else this.boost = .7; } }, h('div.skip', null, b)); g.ui.over.append(this.el); g.w.onFrame.push(this.tick);
  }
  /** 每一格畫面推進；點畫面時加速 */
  private tick = (dt: number) => { this.boost = Math.max(0, this.boost - dt); const d = dt * this.rate * (this.boost > 0 ? 3 : 1); this.t += d; for (const f of [...this.loops]) f(d, this.t); for (const w of [...this.l]) { w.t += this.skip ? 99 : d; const u = Math.min(1, w.t / w.d); w.f(u, d); if (u >= 1) { this.l.splice(this.l.indexOf(w), 1); w.end(); } } };
  run(d: number, f: (u: number, dt: number) => void = () => { }): Promise<void> { return new Promise(end => { if (this.skip) { f(1, 0); end(); return; } this.l.push({ t: 0, d, f, end }); }); }
  wait(d: number) { return this.run(d); }
  /** 演出期間一直執行，結束時自動停 */
  loop(f: (dt: number, t: number) => void) { this.loops.push(f); return () => { const i = this.loops.indexOf(f); if (i >= 0) this.loops.splice(i, 1); }; }
  /** 等玩家點一下（跳過時直接繼續）；太久沒點也會自己繼續 */
  tap(hint: string, max = 14): Promise<void> { if (this.skip) return Promise.resolve(); const e = h('div.ghint', null, hint); this.el.append(e); return new Promise(r => { const end = () => { if (!this.tapped) return; this.tapped = null; clearTimeout(t); e.remove(); r(); }; this.tapped = end; const t = setTimeout(end, max * 1000); }); }
  add<T extends THREE.Object3D>(o: T): T { this.g.w.stage.add(o); this.bye.push(() => { o.removeFromParent(); }); return o; }
  onEnd(f: () => void) { this.bye.push(f); }
  cam(s: Parameters<Game['w']['rig']['play']>[0], k = 2.4) { if (this.skip) this.g.w.rig.cut(s); else this.g.w.rig.play(s, k); }
  /** 停在演出畫面，等最後的按鈕；跳過鈕先收起來 */
  hold() { this.skip = false; this.el.querySelector('.skip')?.remove(); }
  end() { const i = this.g.w.onFrame.indexOf(this.tick); if (i >= 0) this.g.w.onFrame.splice(i, 1); for (const w of this.l) { w.f(1, 0); w.end(); } this.l = []; for (const f of this.bye.reverse()) f(); this.el.remove(); }
}
/** 圓形柔光與放射光：扭蛋和孵化時的亮光 */
let dot: THREE.Texture | null = null, star: THREE.Texture | null = null;
const canvas = (f: (c: CanvasRenderingContext2D) => void) => { const c = document.createElement('canvas'); c.width = c.height = 256; f(c.getContext('2d')!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const mk = (t: THREE.Texture, c: string, s: number, o: number) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, fog: false, toneMapped: false })); m.scale.setScalar(s); m.renderOrder = 8000; return m; };
export const halo = (c: string, s = 1, o = .8) => { dot ??= canvas(x => { const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.55)'); g.addColorStop(.6, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }); return mk(dot, c, s, o); };
export const rays = (c: string, s = 2, o = .5) => { star ??= canvas(x => { x.translate(128, 128); for (let i = 0; i < 14; i++) { x.rotate(Math.PI * 2 / 14); const g = x.createLinearGradient(0, 0, 0, -126); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; const w = i % 2 ? 9 : 17; x.beginPath(); x.moveTo(0, 0); x.lineTo(-w, -126); x.lineTo(w, -126); x.fill(); } }); return mk(star, c, s, o); };
export const TIER = ['#8fd3a8', '#7cc0f5', '#c79bf2', '#ffd35c'], TIERN = ['常見', '特別', '稀有', '幻之生物'];
