// 地面花樣：用畫布畫出可無縫拼接的貼圖
import * as THREE from 'three';
import { GROUNDS } from '../data/world';
const N = 1024, cache = new Map<string, THREE.Texture>(); type C2 = CanvasRenderingContext2D;
const mix = (a: string, b: string, t: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
const rng = (s: number) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
/** 往上下左右各補一份，邊緣才接得起來 */
const wrap = (g: C2, x: number, y: number, r: number, f: () => void) => { for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) { if (x + ox < -r || x + ox > N + r || y + oy < -r || y + oy > N + r) continue; g.save(); g.translate(x + ox, y + oy); f(); g.restore(); } };
const disc = (g: C2, x: number, y: number, r: number) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const FLOOR: Record<string, (g: C2, a: string, b: string) => void> = {
  deck(g, a, b) { const r = rng(31); for (let i = 0; i < 8; i++) { const c = mix(a, b, r() * .7); g.fillStyle = c; g.fillRect(0, i * 128, N, 128); for (let k = 0; k < 7; k++) { g.strokeStyle = mix(c, '#7d5636', .2); g.lineWidth = 2; const y = i * 128 + 14 + r() * 100, p = r() * 7; g.beginPath(); for (let x = 0; x <= N; x += 32) g.lineTo(x, y + Math.sin(x / N * Math.PI * 4 + p) * 4); g.stroke(); } g.fillStyle = 'rgba(70,44,24,.6)'; g.fillRect(0, i * 128, N, 7); const j = i % 2 ? 0 : 512; g.fillRect(j, i * 128, 5, 128); g.fillStyle = 'rgba(80,60,45,.55)'; for (const x of [j + 26, (j + N - 22) % N]) for (const y of [34, 100]) disc(g, x, i * 128 + y, 5); } },
  stone(g, a, b) { const r = rng(21); g.fillStyle = mix(b, '#7f776c', .35); g.fillRect(0, 0, N, N); for (let j = 0; j < 4; j++) { let x = 0; const o = r() * 200; while (x < N) { const w = Math.min(N - x, 200 + r() * 170), W = N - x - w < 130 ? N - x : w, c = mix(a, b, r() * .8); wrap(g, (x + o) % N + W / 2, j * 256 + 128, 260, () => { g.fillStyle = c; g.beginPath(); g.roundRect(-W / 2 + 5, -122, W - 10, 244, 20); g.fill(); g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.roundRect(-W / 2 + 12, -116, W - 24, 40, 16); g.fill(); }); x += W; } } },
  /** 碼頭石磚 */ quay(g, a, b) { FLOOR.stone(g, a, b); },
};
function make(k: string, f: (g: C2, a: string, b: string) => void, a: string, b: string) { const old = cache.get(k); if (old) return old; const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d')!; g.fillStyle = a; g.fillRect(0, 0, N, N); f(g, a, b); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; cache.set(k, t); return t; }
export const floorTex = (id: string) => { const w = GROUNDS[id]; return make('f' + id, FLOOR[id], w.a, w.b); };
export const quayTex = () => make('quay', FLOOR.quay, '#ddd3c4', '#c2b6a6');
