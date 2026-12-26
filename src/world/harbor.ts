// Made by Claude — 館外的海港鎮：海、碼頭、街屋、燈塔與遠方的島；展廳長大，碼頭也跟著往外退
import * as THREE from 'three';
import { U, hallMat } from '../gfx/toon';
import type { Thing, Town } from '../gfx/batch';
import { ORDER } from '../gfx/batch';
import { quayTex } from './paper';
import type { Rect } from '../engine/state';
import type { Season } from '../data/quests';
const SEA = -.75;
const SEA_F = `uniform highp sampler3D uN3; uniform float uT, uWet; uniform vec4 uQ; uniform vec3 cSky, cHor, cSun, uSun, cA, cB; varying vec3 vW;
float n(vec2 p, float z){ return texture(uN3, vec3(p, z)).b; }
void main(){ vec3 V = normalize(cameraPosition - vW); float D = length(cameraPosition - vW); vec2 p = vW.xz; float fd = exp(-D * .012);
 float a = n(p * .075 + uT * vec2(.006, .004), uT * .012), b = n(p * .21 - uT * vec2(.011, .007), uT * .02 + .4), c = n(p * .62 + uT * vec2(.016, -.013), uT * .03 + .7); vec3 N = normalize(vec3((a - .5) * .5 + (b - .5) * .5 * fd + (c - .5) * .35 * fd, 1., (n(p.yx * .075, uT * .013 + .3) - .5) * .5 + (n(p.yx * .24, uT * .02 + .1) - .5) * .5 * fd));
 float F = .04 + .96 * pow(1. - max(dot(N, V), 0.), 5.); vec2 q = abs(p - uQ.xy) - uQ.zw; float e = length(max(q, 0.)) + min(max(q.x, q.y), 0.); vec3 col = mix(cA, cB, smoothstep(0., 9., e + (a - .5) * 8.)); col *= .82 + b * .36;
 vec3 R = reflect(-V, N); vec3 sk = mix(cHor, cSky, smoothstep(0., .5, abs(R.y))); col = mix(col, sk, clamp(F * .85, 0., .8)); float sp = pow(max(dot(R, uSun), 0.), 180.); col += cSun * sp * 1.6 * (1. - uWet); col += cSun * smoothstep(.71, .76, c * .55 + b * .45) * .16 * fd;
 float w = abs(e - .28 - (a - .5) * .5 - .16 * sin(uT * .7 + p.x * .3 + p.y * .4)); float foam = smoothstep(.17, .02, w - (c - .5) * .22) * step(0., e); col = mix(col, vec3(1.) * (cHor * .3 + .7) * mix(1., .4, 1. - cSky.b), foam * .75);
 col = mix(col, cHor, 1. - exp(-max(0., D - 30.) * .0085)); gl_FragColor = vec4(col, 1.);
#include <colorspace_fragment>
}`;
const ISLE_F = 'varying vec3 vW; varying float vH; uniform vec3 cHor, cSky; uniform float uK; void main(){ vec3 c = mix(cHor, cSky * .62, uK * (.45 + .55 * smoothstep(0., 9., vH))); gl_FragColor = vec4(c, 1.);\n#include <colorspace_fragment>\n}';
type Put = [string, number, number, number, number?];
export class Harbor {
  root = new THREE.Group(); private things: Thing[] = []; private sea: THREE.Mesh; private su: any; private quay: THREE.Mesh | null = null; private key = ''; private seas: Season = 'spring'; r: Rect = { x: -9, z: -1.4, w: 24, d: 20 }; lamps: [number, number, number][] = [];
  constructor(private town: Town) {
    this.su = { uN3: U.uN3, uT: U.uTime, uWet: U.uWet, uQ: { value: new THREE.Vector4() }, cSky: U.uSkyU, cHor: U.uSkyH, cSun: { value: new THREE.Color() }, uSun: U.uSunD, cA: { value: new THREE.Color() }, cB: { value: new THREE.Color() } }; this.sea = new THREE.Mesh(new THREE.PlaneGeometry(700, 700).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: this.su, vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: SEA_F, fog: false })); this.sea.position.set(6, SEA, 0); this.sea.renderOrder = ORDER.land; this.root.add(this.sea);
    const rnd = (s: number) => { const v = Math.sin(s * 91.7) * 4375.5; return v - Math.floor(v); }; [[-70, -165, 46, 17, .5], [-6, -205, 60, 25, .34], [62, -180, 38, 13, .42], [118, -150, 50, 20, .5], [-150, -90, 56, 22, .42], [-190, 10, 60, 18, .32], [150, 90, 70, 26, .4], [30, 185, 90, 24, .4], [-60, 170, 70, 20, .42]].forEach(([x, z, w, h, k], q) => { const g = new THREE.SphereGeometry(1, 40, 12, 0, Math.PI * 2, 0, Math.PI / 2), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const X = P.getX(i), Y = P.getY(i), Z = P.getZ(i), n = .62 + .38 * Math.sin(X * 5 + q * 3) * Math.cos(Z * 4 + q) + rnd(Math.round(X * 9) + q) * .06; P.setXYZ(i, X * w, Math.pow(Y, 1.5) * h * n, Z * w * .4); } const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { cHor: U.uSkyH, cSky: U.uSkyU, uK: { value: k } }, vertexShader: 'varying vec3 vW; varying float vH; void main(){ vH = position.y; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: ISLE_F, fog: false })); m.position.set(x, SEA - .2, z); m.rotation.y = Math.atan2(x, z); m.renderOrder = ORDER.vista; this.root.add(m); }); this.root.updateMatrixWorld(true);
  }
  /** 依館的大小重排碼頭與街景 */
  sync(b: Rect, season: Season) {
    const key = [b.x, b.z, b.w, b.d, season].join(); if (key === this.key) return; this.key = key; this.seas = season; const W = 8, S = 6.2, E = 5, N = 1.5; const r = this.r = { x: b.x - W, z: b.z - N, w: b.w + W + E, d: b.d + N + S }; this.su.uQ.value.set(r.x + r.w / 2, r.z + r.d / 2, r.w / 2, r.d / 2);
    { const R = .9, sh = new THREE.Shape(), w = r.w / 2, d = r.d / 2; sh.moveTo(-w + R, -d); sh.lineTo(w - R, -d); sh.quadraticCurveTo(w, -d, w, -d + R); sh.lineTo(w, d - R); sh.quadraticCurveTo(w, d, w - R, d); sh.lineTo(-w + R, d); sh.quadraticCurveTo(-w, d, -w, d - R); sh.lineTo(-w, -d + R); sh.quadraticCurveTo(-w, -d, -w + R, -d); const g = new THREE.ExtrudeGeometry(sh, { depth: 1.4, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 2, curveSegments: 6 }).rotateX(Math.PI / 2); g.translate(r.x + w, -.075, r.z + d); const P = g.attributes.position, Q = g.attributes.normal, uv = new Float32Array(P.count * 2), C = new Float32Array(P.count * 4); for (let i = 0; i < P.count; i++) { const up = Math.abs(Q.getY(i)) > .5, x = P.getX(i), y = P.getY(i), z = P.getZ(i); uv[i * 2] = (up ? x : Math.abs(Q.getX(i)) > .5 ? z : x) * .3; uv[i * 2 + 1] = (up ? -z : y) * .3; const v = up ? 1 : .74 + .2 * Math.min(1, (y + 1.4) / 1.3); C.set([v, v, v * (up ? 1 : .98), 1], i * 4); } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(C, 4)); if (this.quay) { this.quay.geometry.dispose(); this.quay.geometry = g; } else { this.quay = new THREE.Mesh(g, hallMat({ map: quayTex() })); this.quay.receiveShadow = true; this.root.add(this.quay); this.quay.updateMatrixWorld(true); } }
    for (const t of this.things) this.town.remove(t); this.things = []; this.lamps = []; const x0 = r.x, z0 = r.z, x1 = r.x + r.w, z1 = r.z + r.d, L: Put[] = []; const tree = season === 'spring' ? 'sakura' : season === 'autumn' ? 'tree-maple-b' : 'sakura';
    // 正門前的廣場：路燈、長椅與樹；往海邊伸出的碼頭
    for (const z of [1.1, 4.9]) { L.push(['gas-lamp', b.x - 1.3, z, 0]); L.push(['gas-lamp', b.x - 5.2, z, 0]); } L.push([tree, b.x - 3.2, .3, .4, 1.35], [season === 'autumn' ? 'tree-ginkgo' : tree, b.x - 3.4, 6.5, 2.2, 1.5], ['bench', b.x - 3.3, 5.35, Math.PI], ['bench', b.x - 3.1, 1.15, 0], ['bush', b.x - .7, 5.6, .5], ['bush', b.x - .7, .6, 2], ['bush', b.x - 4.4, .5, 1], ['pier-l2', x0 - .9, 3, -Math.PI / 2, 1.1], ['barrels', x0 + .9, z0 + 1, .6], ['box', x0 + 1.9, z0 + .8, .2], ['box', x0 + .8, 6.4, 1.2]);
    // 南邊的街屋：一路排到館的盡頭
    const H = ['machiya-l3', 'fishstall-l1', 'teahouse-l2', 'taiyaki-l1', 'machiya-l3']; let i = 0; for (let x = x0 + 2.2; x < x1 - 1.4; x += H[i % 5] === 'teahouse-l2' ? 3.6 : 3, i++) { L.push([H[i % 5], x, z1 - 1.75, Math.PI]); if (i % 2) L.push(['gas-lamp', x - 1.5, z1 - 3.4, 0]); else L.push(['bush', x - 1.5, z1 - 1, x]); } for (let x = x0 + 5; x < x1 - 3; x += 7) L.push(['lantern-string', x, z1 - 3.9, 0]);
    // 東邊的小樹林
    for (let z = z0 + 2, k = 0; z < z1 - 4; z += 2.3, k++) { L.push([k % 3 === 1 ? tree : 'pine', x1 - 1.6 - (k % 2) * 1.2, z, k * 1.7, 1.25 + (k % 3) * .16]); if (k % 2) L.push(['bush', x1 - 3.4, z + .8, k]); }
    // 海裡的礁石、燈塔與小島
    L.push(['lighthouse-l1', x0 - 9, z0 - 9, .8, 1.6], ['rock-a', x0 - 8, z0 - 6.6, 1, 2.6], ['rock-a', x0 - 11, z0 - 9.6, 3, 3.4], ['rock-a', x0 - 8.6, z0 - 10.8, 5, 3], ['rock-b', x0 - 3.4, z0 - 2.4, 1, 2.4], ['rock-a', x1 + 2.2, z0 - 2, 2, 1.8], ['rock-b', x1 - 5, z0 - 3.4, 0, 2.6], ['torii', b.x + 13, z0 - 9, .12, 1.7]);
    if (season === 'winter') for (let k = 0; k < 6; k++) L.push(['snow-pile', x0 + 2 + k * 4.3, z1 - 3.7 + (k % 2) * .5, k, 1.1]);
    for (const [id, x, z, ry, s = 1] of L) { const wet = x < x0 - .5 || z < z0 - .5 || x > x1 + .5; const t = this.town.add('x-' + id, x, id.startsWith('pier') ? 0 : wet ? id.startsWith('rock') ? SEA - .02 : id.startsWith('light') ? SEA + .55 : SEA - .1 : 0, z, { ry, s, lit: 1 }); this.things.push(t); if (id === 'gas-lamp') this.lamps.push([x, 1.4, z]); if (id === 'lantern-string') this.lamps.push([x, 1.5, z]); }
  }
  update(night: number, sun: THREE.Color) { const s = this.seas; this.su.cA.value.set(s === 'winter' ? '#79b3c6' : '#74c6cb').multiplyScalar(1 - night * .72); this.su.cB.value.set(s === 'winter' ? '#3b7ea2' : s === 'autumn' ? '#3a86a4' : '#3390b4').multiplyScalar(1 - night * .74); this.su.cSun.value.copy(sun).multiplyScalar(1 - night * .55); }
}
