// Made by Claude — 海面上的浪花：一圈圈散開的水紋、落水後的白沫、游過的尾流，以及噴氣與濺起的水霧；全部用一次繪製畫完
import * as THREE from 'three';
import { U } from './toon';
const MAX = 260;
interface One { x: number; z: number; r: number; g: number; t: number; life: number; k: number; ry: number; sx: number; a: number; y?: number; vx?: number; vy?: number; vz?: number }
export class Foam {
  m: THREE.InstancedMesh; private l: One[] = []; private f: THREE.InstancedBufferAttribute;
  constructor(root: THREE.Object3D, private y: number) {
    const g = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2); this.f = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute('iF', this.f);
    this.m = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uN3: U.uN3, cHor: U.uSkyH, cSky: U.uSkyU }, vertexShader: 'attribute vec4 iF; varying vec4 vF; varying vec2 vP; varying vec2 vW; void main(){ vF = iF; vP = position.xz; vec4 w = instanceMatrix * vec4(position, 1.); vW = w.xz; if (iF.z > 1.5) { /* 水霧永遠面向鏡頭 */ vec3 c = (instanceMatrix * vec4(0., 0., 0., 1.)).xyz; float r = length(instanceMatrix[0].xyz); vec3 R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), Q = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]); w = vec4(c + (R * position.x - Q * position.z) * r, 1.); vW = position.xz * r + iF.y * 9.; } gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `uniform highp sampler3D uN3; uniform vec3 cHor, cSky; varying vec4 vF; varying vec2 vP; varying vec2 vW;
void main(){ float t = vF.x, r = length(vP), n = texture(uN3, vec3(vW * .42 + vF.y, vF.y + t * .4)).b, m = texture(uN3, vec3(vW * 1.3 - vF.y, vF.y * 2. + t * .6)).b, a;
 if (vF.z > 1.5) { a = smoothstep(1., .1, r + (n - .5) * .9) * (.35 + .9 * m); a *= vF.w * smoothstep(0., .08, t) * pow(1. - t, 1.3); if (a < .008) discard; gl_FragColor = vec4(cHor * .22 + .8, min(.85, a)); } else {
 if (vF.z < .5) { float w = mix(.2, .1, t), q = abs(r + (n - .5) * .22 + (m - .5) * .08 - .82); a = smoothstep(w, 0., q) * smoothstep(.22 + t * .3, .62 + t * .2, n * .5 + m * .55) * 1.1 + smoothstep(.75, .1, r) * smoothstep(.36 + t * .5, .62 + t * .4, n * .55 + m * .55) * 1.2; }
 else a = smoothstep(1., .35, abs(vP.x) + (n - .5) * .5) * smoothstep(1., .5, abs(vP.y)) * smoothstep(.3 + t * .5, .6 + t * .4, n * .5 + m * .55);
 a *= vF.w * smoothstep(0., .06, t) * smoothstep(1., .45, t); if (a < .01) discard; gl_FragColor = vec4((cHor * .3 + .7) * mix(1., .4, 1. - cSky.b), min(.92, a)); }
#include <colorspace_fragment>
}` }), MAX); this.m.frustumCulled = false; this.m.count = 0; this.m.visible = false; this.m.renderOrder = 1; root.add(this.m);
  }
  /** 水紋：r 起始大小、g 每秒變大多少 */
  ring(x: number, z: number, r: number, g: number, life = 2.4, a = .8) { this.put({ x, z, r, g, t: 0, life, k: 0, ry: Math.random() * 6, sx: 1, a }); }
  /** 尾流：沿著前進方向的一小段白沫 */
  wake(x: number, z: number, w: number, l: number, ry: number, life = 1.8, a = .55) { this.put({ x, z, r: l, g: w * .3, t: 0, life, k: 1, ry, sx: w / l, a }); }
  /** 水霧：往上噴、慢慢散開 */
  mist(x: number, y: number, z: number, r: number, g: number, vy: number, life = 1.6, a = .7, vx = 0, vz = 0) { this.put({ x, z, y, r, g, t: 0, life, k: 2, ry: Math.random() * 6, sx: 1, a, vx, vy, vz }); }
  private put(o: One) { if (this.l.length >= MAX) this.l.shift(); this.l.push(o); }
  update(dt: number) { const L = this.l; if (!L.length) { if (this.m.visible) this.m.visible = false; return; } let n = 0; const e = this.m.instanceMatrix.array as Float32Array, f = this.f.array as Float32Array; for (let i = L.length - 1; i >= 0; i--) { const o = L[i]; o.t += dt; if (o.t >= o.life) { L.splice(i, 1); continue; } if (o.k === 2) { const q = Math.pow(.22, dt); o.vy = o.vy! * q - dt * .25; o.vx! *= q; o.vz! *= q; o.x += o.vx! * dt; o.z += o.vz! * dt; o.y = Math.max(this.y + .02, o.y! + o.vy * dt); } o.r += o.g * dt * (1 - o.t / o.life * .6); const c = Math.cos(o.ry), s = Math.sin(o.ry), a = o.r * o.sx, k = n * 16; e.fill(0, k, k + 16); e[k] = c * a; e[k + 2] = -s * a; e[k + 5] = 1; e[k + 8] = s * o.r; e[k + 10] = c * o.r; e[k + 12] = o.x; e[k + 13] = o.k === 2 ? o.y! : this.y + .02 + n * .0004; e[k + 14] = o.z; e[k + 15] = 1; f.set([o.t / o.life, o.ry * .37, o.k, o.a], n * 4); n++; } this.m.count = n; this.m.visible = n > 0; for (const [q, k] of [[this.m.instanceMatrix, 16], [this.f, 4]] as [THREE.InstancedBufferAttribute, number][]) { q.clearUpdateRanges(); q.addUpdateRange(0, n * k); q.needsUpdate = true; } }
}
