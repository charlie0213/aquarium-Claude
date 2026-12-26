// 扭蛋機玻璃球裡的蛋：平常安靜躺著，轉動時一起翻滾
import * as THREE from 'three';
import type { Thing, Town } from '../gfx/batch';
import { ZONES } from '../data/world';
import type { ZoneId } from '../data/species';
import type { Frame } from './frame';
const C = new THREE.Vector3(2, 1.1, 1.32), R = .3, FLOOR = .83, r = .066, _q = new THREE.Quaternion(), _d = new THREE.Vector3();
interface Ball { t: Thing; p: THREE.Vector3; v: THREE.Vector3; w: THREE.Vector3 }
export class Globe {
  l: Ball[] = []; private awake = 3; private stir = 0; private key = '';
  /** 玻璃罩：越靠邊緣越亮，表面有兩道弧形反光 */ readonly glass: THREE.Mesh;
  constructor(private town: Town) {
    const g = new THREE.LatheGeometry([[.33, .795], [.352, .85], [.374, .95], [.382, 1.08], [.376, 1.2], [.358, 1.32], [.335, 1.425]].map(q => new THREE.Vector2(q[0], q[1])), 56), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec3 vN, vV; varying vec2 vU; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); vN = normalize(normalMatrix * normal); vV = normalize(-p.xyz); vU = uv; gl_Position = projectionMatrix * p; }', fragmentShader: 'varying vec3 vN, vV; varying vec2 vU; void main(){ vec3 n = normalize(vN); float f = pow(1. - abs(dot(n, normalize(vV))), 2.4); if (!gl_FrontFacing) { gl_FragColor = vec4(.8, .93, .97, .08 + f * .2); } else { float a = smoothstep(.0, .03, n.x + .62) * smoothstep(.0, .03, -.46 - n.x) * smoothstep(.12, .2, vU.y) * smoothstep(.9, .82, vU.y), b = smoothstep(.0, .02, n.x + .4) * smoothstep(.0, .02, -.34 - n.x) * smoothstep(.3, .36, vU.y) * smoothstep(.9, .82, vU.y); gl_FragColor = vec4(mix(vec3(.86, .96, .99), vec3(1.), max(a, b)), .07 + f * .62 + a * .4 + b * .28); }\n#include <colorspace_fragment>\n}' });
    this.glass = new THREE.Mesh(g, m); this.glass.position.set(C.x, 0, C.z); this.glass.renderOrder = 46; this.glass.matrixAutoUpdate = false; this.glass.updateMatrix(); town.root.add(this.glass);
  }
  private at: Frame | null = null;
  /** 扭蛋機搬到哪裡，玻璃罩和蛋就跟到哪裡 */
  place(f: Frame) { const d = f.ry - (this.at?.ry ?? 0); this.at = f; this.glass.position.copy(f.v(C.x, 0, C.z)); this.glass.updateMatrix(); if (d) { _q.setFromAxisAngle(_d.set(0, 1, 0), d); for (const b of this.l) b.t.q!.premultiply(_q); } this.show(); }
  private show() { for (const b of this.l) if (this.at) b.t.p.copy(this.at.v(b.p.x, b.p.y, b.p.z)); else b.t.p.copy(b.p); }
  /** 有開放的展區才放進那個花色的蛋；還沒選展區時全部都放 */
  sync(zones: ZoneId[]) { const z = zones.length ? zones : ZONES.map(q => q.id), k = z.join(); if (k === this.key) return; this.key = k; for (const b of this.l) this.town.remove(b.t); this.l = Array.from({ length: 15 }, (_, i) => { const a = i * 2.4, q = .05 + (i % 5) * .035, p = new THREE.Vector3(C.x + Math.cos(a) * q, FLOOR + .08 + Math.floor(i / 5) * .12, C.z + Math.sin(a) * q); return { t: this.town.add('egg-' + z[i % z.length], p.x, p.y, p.z, { indoor: 1, lit: 1, s: .4, q: new THREE.Quaternion().setFromEuler(new THREE.Euler(a, a * 2, a * 3)) }), p, v: new THREE.Vector3(), w: new THREE.Vector3() }; }); this.awake = 3; this.show(); }
  /** 攪動多久 */
  spin(s: number) { this.stir = s; this.awake = s + 2.5; }
  update(dt: number) {
    if (this.awake <= 0) return; this.awake -= dt; this.stir = Math.max(0, this.stir - dt); const n = 2, h = Math.min(dt, .04) / n;
    for (let s = 0; s < n; s++) {
      for (const b of this.l) { b.v.y -= 4.2 * h; if (this.stir > 0) { const x = b.p.x - C.x, z = b.p.z - C.z; b.v.x += (-z * 26 + (Math.random() - .5) * 16) * h; b.v.z += (x * 26 + (Math.random() - .5) * 16) * h; if (b.p.y < FLOOR + .14) b.v.y += (5 + Math.random() * 16) * h * 2; } b.v.multiplyScalar(1 - h * (this.stir > 0 ? 1.4 : 3.2)); b.p.addScaledVector(b.v, h); }
      for (let i = 0; i < this.l.length; i++) for (let j = i + 1; j < this.l.length; j++) { const a = this.l[i], b = this.l[j]; _d.copy(b.p).sub(a.p); const d = _d.length() || .001, m = r * 2 - d; if (m > 0) { _d.multiplyScalar(1 / d); a.p.addScaledVector(_d, -m / 2); b.p.addScaledVector(_d, m / 2); const k = b.v.dot(_d) - a.v.dot(_d); if (k < 0) { a.v.addScaledVector(_d, k * .75); b.v.addScaledVector(_d, -k * .75); a.w.set(_d.z, 0, -_d.x).multiplyScalar(k * 9); } } }
      for (const b of this.l) { _d.copy(b.p).sub(C); const d = _d.length(), m = R - r; if (d > m) { _d.multiplyScalar(1 / d); b.p.copy(C).addScaledVector(_d, m); const k = b.v.dot(_d); if (k > 0) b.v.addScaledVector(_d, -1.4 * k); } if (b.p.y < FLOOR + r) { b.p.y = FLOOR + r; if (b.v.y < 0) b.v.y *= -.3; b.v.x *= .97; b.v.z *= .97; b.w.set(b.v.z / r, 0, -b.v.x / r); } }
    }
    for (const b of this.l) { const w = b.w.length(); if (w > .01) b.t.q!.premultiply(_q.setFromAxisAngle(this.at ? this.at.d(b.w.x / w, 0, b.w.z / w) : _d.copy(b.w).multiplyScalar(1 / w), Math.min(.5, w * dt))); b.w.multiplyScalar(1 - dt * 2); } this.show();
  }
}
