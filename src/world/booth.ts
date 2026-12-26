// 售票亭：訪客過來排隊買票，硬幣飛進檯面上的零錢罐。收入照原本的算法，這裡只是把它演出來
import * as THREE from 'three';
import type { World } from './world';
import { Clerk, Guest } from './people';
import type { Thing } from '../gfx/batch';
import { perHour } from '../engine/state';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/** 售票員站的高度、零錢罐的開口、排隊的位置（都是售票亭在原本位置時的座標） */
const FLOOR = .42, JAR = [2.56, .98, 4.66], LINE = [[1.92, 5.42], [2.04, 5.98]];
export class Booth {
  clerk: Clerk; /** 有人投幣時（聲音由遊戲決定要不要播） */ onCoin: (p: THREE.Vector3) => void = () => { };
  private line: Guest[] = []; private cur: Guest | null = null; private next = 6; private t = 0; private step = 0; private key = ''; private coin: Thing; private from = V(); private to = V(); private rate = -1; private rateT = 0;
  constructor(private w: World) { this.clerk = new Clerk(w.scene); this.coin = w.town.add('e-coin', 0, 0, 0, { indoor: 1, lit: 1, hide: true }); }
  private get f() { return this.w.gear('desk'); }
  private slot(i: number) { return this.f.xz(LINE[i][0], LINE[i][1]); }
  /** 售票亭搬走了，或訪客要讓路：大家先散開 */
  clear() { for (const g of this.line) g.off(); this.line = []; this.step = 0; this.coin.hide = true; this.next = 5; }
  update(dt: number) {
    const w = this.w, f = this.f, hide = this.w.fixed.get('desk')!.hide; if (this.key !== f.key) { if (this.key) this.clear(); this.key = f.key; } if ((this.rateT -= dt) < 0) { this.rateT = 4; this.rate = perHour(w.save); }
    this.line = this.line.filter(g => { if (!g.gone && g.line) return true; return false; }); const head = this.line[0], F = f.ry, p = f.v(2, FLOOR, 4.47); if (head !== this.cur) { /* 換下一位，或這位客人被叫走了 */ this.cur = head ?? null; this.step = 0; this.coin.hide = true; } this.clerk.look = head?.line?.here ? V(head.x, .74, head.z) : null; this.clerk.update(dt, w.cam, p, F, hide); if (w.paused) return;
    if (head?.line?.here && head.talk <= 0 && this.step === 0) { this.step = 1; this.t = 0; this.clerk.act('bow'); }
    if (this.step && head) { this.t += dt; const at = (s: number) => this.t >= s && this.t - dt < s;
      if (at(.7)) head.act('coin'); if (at(1.35)) { this.from.set(head.x + (f.v(2, 0, 4).x - head.x) * .16, .62, head.z + (f.v(2, 0, 4).z - head.z) * .16); this.to.copy(f.v(JAR[0], JAR[1], JAR[2])); this.coin.hide = hide; }
      const u = (this.t - 1.35) / .55; if (u >= 0 && u < 1) { const c = this.coin; c.p.lerpVectors(this.from, this.to, u); c.p.y += Math.sin(u * Math.PI) * .3; c.ry = u * 9; c.s = 1 - u * .25; } if (at(1.9)) { this.coin.hide = true; if (!hide) { w.fx.sparkle(this.to, 7, ['#ffe9a8', '#ffffff']); this.onCoin(this.to); } this.clerk.act('wave'); }
      if (this.t > 3.1) { this.line.shift(); head.off(); this.step = 0; this.line.forEach((g, i) => g.queue(...this.slot(i), F + Math.PI, V(p.x, 1, p.z))); }
    } else if (!head) this.step = 0;
    if ((this.next -= dt) > 0) return; this.next = 14 + Math.random() * 16; const i = this.line.length; if (!w.crowd || hide || this.rate <= 0 || i > 1 || w.quiet || !w.nav.free(...this.slot(i))) return;
    const s = this.slot(i), g = w.guests.filter(q => q.ready && !q.line && q.talk <= 0).sort((a, b) => Math.hypot(a.x - s[0], a.z - s[1]) - Math.hypot(b.x - s[0], b.z - s[1])); const q = g[Math.random() < .6 ? 0 : g.length - 1]; if (q && q.queue(...s, F + Math.PI, V(p.x, 1, p.z))) this.line.push(q);
  }
}
