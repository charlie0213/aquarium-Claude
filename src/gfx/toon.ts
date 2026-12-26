// 插畫風材質：柔和明暗交界、暖光冷影、透光樹葉、瓦片與水面反光、燈籠照亮周圍、四季與夜燈
import * as THREE from 'three';
import { ver } from './ver'; import { TURF_M } from './turf';
const T = (1 / TURF_M).toFixed(4);

const black = (() => { const t = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); t.needsUpdate = true; return t; })();
export const U = {
  uTime: { value: 0 }, /** 臉部寫進 alpha 的值：後製用來避開環境遮蔽，直接輸出圖片時設 1 */ uFaceA: { value: .1 }, uNight: { value: 0 }, uSnow: { value: 0 }, /** 潛水時鏡頭離館長多遠 */ uDvD: { value: 0 }, uWind: { value: 1 }, uLine: { value: 1 },
  /** 立體雜訊與細節強度（未產生雜訊時為 0，外觀退回單色） */
  uN3: { value: null as THREE.Texture | null }, uDet: { value: 0 }, /** 草地筆觸貼圖 */ uTurf: { value: black as THREE.Texture },
  /** 日光方向、天頂與地平線顏色、地面反光：供反射與輪廓光使用 */
  uSunD: { value: new THREE.Vector3(.4, .8, .5) }, uSkyU: { value: new THREE.Color('#a9c4e6') }, uSkyH: { value: new THREE.Color('#fbe0e6') }, uGndC: { value: new THREE.Color('#b9a58f') },
  /** 雲影：位移 xy、尺度、深淺 */
  uClS: { value: new THREE.Vector4(0, 0, .02, 0) }, /** 春、夏、秋、冬各佔多少 */ uSeas: { value: new THREE.Vector4(1, 0, 0, 0) }, uWet: { value: 0 },
  /** 燈光圖：由上往下看的燈火方向與強度 */
  uLampT: { value: black as THREE.Texture }, uLampB: { value: new THREE.Vector4(0, 0, 1, 1) }, uLampK: { value: 0 }, /** 燈光顏色；室內白天會混入窗光 */ uLampC: { value: new THREE.Color(1, .6, .28) }, /** 紙窗透進來的日光 */ uPane: { value: new THREE.Color(0, 0, 0) }, /** 屋裡牆面與地板互相反射的柔光 */ uFill: { value: new THREE.Color(0, 0, 0) }, /** 潛水時照在館長身上的水光；w 為身體比例 */ uDive: { value: new THREE.Vector4(0, 0, 0, 0) },
  /** 依類別換色：0 無、1 樹葉、2 草地、3 櫻花、4 楓葉、5 水 */
  uCls: { value: [new THREE.Color(1, 1, 1), new THREE.Color('#93a96b'), new THREE.Color('#a9b87c'), new THREE.Color('#f0b9c0'), new THREE.Color('#93a96b'), new THREE.Color('#9cc7cf'), new THREE.Color('#a9bd6a')] },
};
export const BASES = ['#ffffff', '#93a96b', '#a9b87c', '#f0b9c0', '#c9713f', '#9cc7cf', '#e8c14a'].map(c => new THREE.Color(c));
export const CLASS_OF: Record<string, number> = { foliage: 1, grass: 2, sakura: 3, maple: 4, water: 5, ginkgo: 6 };
/** 表面種類，寫在頂點顏色的透明值裡（255 代表一般表面） */
export const SURF = { wood: 1, plaster: 2, stone: 3, roof: 4, ground: 5, gold: 6, cloth: 7, skin: 8, hair: 9, fur: 10, silk: 11, /** 榻榻米：草紋沿 x 或沿 z */ matx: 12, matz: 13, /** 鐵鍋、水槽等金屬 */ metal: 14 } as const;

const VERT_HEAD = `
attribute vec4 aFx; attribute vec4 iFx; attribute vec4 iAq; attribute vec4 iBx; varying vec4 vAq; varying vec4 vFx; varying vec4 vI; varying vec3 vLP; varying vec3 vLN; uniform float uTime; uniform float uWind;
/* 靠近界線時慢慢貼上去，永遠不超過 */
float lean(float a, float lim) { float k = min(.13, lim * .4), e = a - lim + k; return e <= 0. ? a : lim - k * exp(-e / k); }
`;
const VERT_BODY = `
#ifdef TOWN
  vFx = aFx; vI = iFx; vAq = iAq; vLP = position; vLN = OBJN; vec4 wp0 = modelMatrix *
  #ifdef USE_INSTANCING
    instanceMatrix *
  #endif
    vec4(transformed, 1.0);
  float sw = aFx.y; if (sw > 0.0 && iAq.x > 0.0) { float ph = wp0.x * 2.6 + wp0.z * 1.9; transformed.x += (sin(uTime * 1.05 + ph) * .13 + sin(uTime * 2.3 + ph * 1.7 + transformed.y * 9.) * .03) * sw; transformed.z += (cos(uTime * .8 + ph * 1.3) * .09 + sin(uTime * 1.9 + ph + transformed.y * 7.) * .025) * sw; } else if (sw > 0.0) { float ph = wp0.x * 1.7 + wp0.z * 1.3; transformed.x += sin(uTime * 1.6 + ph) * .035 * sw * uWind; transformed.z += sin(uTime * 2.1 + ph * 1.4 + transformed.y * 3.0) * .05 * sw * uWind; }
  transformed.x += aFx.z * iFx.y;
  #ifdef USE_INSTANCING
  if (iBx.z > 0.) { /* 缸裡的水草：葉子碰到玻璃就順著往上彎，碰到水面就貼著水面漂 */
    mat4 M4 = modelMatrix * instanceMatrix; vec3 w0 = (M4 * vec4(transformed, 1.)).xyz, w1 = w0; vec2 q = w0.xz - iBx.xy;
    if (iBx.w < 0.) { float l = max(length(q), 1e-4); q *= lean(l, iBx.z) / l; } else q = sign(q) * vec2(lean(abs(q.x), iBx.z), lean(abs(q.y), iBx.w));
    w1.xz = iBx.xy + q; w1.y += length(w1.xz - w0.xz) * .4 * smoothstep(.02, .2, transformed.y); float top = iAq.w - .012; w1.y = top - w1.y < .1 ? top - .1 * exp((w1.y - top + .1) / -.1) : w1.y;
    mat3 m3 = mat3(M4); vec3 dw = (w1 - w0) * m3; transformed += dw / vec3(dot(m3[0], m3[0]), dot(m3[1], m3[1]), dot(m3[2], m3[2]));
  }
  #endif
#endif
`;
const VERT_WP = `
#ifdef USE_INSTANCING
  vWP = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
#else
  vWP = (modelMatrix * vec4(transformed, 1.0)).xyz;
#endif
`;
const FRAG_COMMON = `
varying vec3 vWP; uniform vec4 uSeas; uniform float uNight, uSnow, uDet, uTime, uWet, uLampK; uniform highp sampler3D uN3; uniform vec3 uSunD, uSkyU, uSkyH, uGndC, uFill; uniform vec4 uDive; uniform float uDvD; uniform vec4 uClS, uLampB; uniform sampler2D uLampT, uTurf; uniform vec3 uLampC;
float gGloss = 0., gPow = 24., gTrans = 0., gCloud = 1.; int gS = 0; vec3 gB = vec3(0.); vec3 gSpec = vec3(0.), gF0 = vec3(0.); float gFres = 0.;
`;
const LITTER = `float hs(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
/** 散在地上的花瓣或落葉：固定在世界位置，遠看時化成平均的顏色 */
vec4 litter(vec2 g, float k, float den, float sz){ vec2 q = g * k, id = floor(q), f = fract(q) - .5; float px = max(fwidth(q.x), fwidth(q.y)), r = hs(id), on = step(r, den); vec2 o = vec2(hs(id + 7.3), hs(id + 19.1)) * .5 - .25; float a = hs(id + 41.7) * 6.283; vec2 p = mat2(cos(a), sin(a), -sin(a), cos(a)) * (f - o); float d = length(p * vec2(1., 1.75)) - sz, fd = smoothstep(.22, .6, px); return vec4(mix(on * (1. - smoothstep(-px, px, d)), den * sz * sz * 1.8, fd), hs(id + 3.7), r, fd); }
`;
const FRAG_HEAD = `
varying vec4 vFx; varying vec4 vAq; varying vec4 vI; varying vec3 vLP; varying vec3 vLN; uniform vec3 uCls[7]; uniform vec3 uBases[7]; uniform vec3 uPane;
#ifdef LIT
vec3 grd(vec3 s, float f0, int ch, float amp){ vec3 p = vWP * s; const float e = .012; vec4 a = texture(uN3, p + vec3(e, 0., 0.)), b = texture(uN3, p + vec3(0., e, 0.)), c = texture(uN3, p + vec3(0., 0., e)); vec3 v = ch == 3 ? vec3(a.a, b.a, c.a) : vec3(a.g, b.g, c.g); return (v - f0) / e * s * amp; }
#endif
${LITTER}float bayer(vec2 p){ vec2 q = floor(mod(p, 4.0)); float a = mod(q.x * 2.0 + q.y * 3.0, 4.0) + 4.0 * mod(q.x + q.y * 2.0, 4.0); return (a + .5) / 16.0; }
`;
/** 水裡的光：焦散光紋、從上往下漸暗、帶一點水色。vAq＝光色與水面高度，沒有泡水時 vAq.x 為 0 */
export const WET = `
vec3 wetLight(vec4 q, vec3 wp, vec3 wn, vec3 base, float time, float night){
  float dep = max(0., q.w - wp.y); vec3 L = q.rgb; vec2 u = wp.xz * 1.9 + dep * .22; float a = texture(uN3, vec3(u * .62 + time * vec2(.021, .013), time * .055)).b, b = texture(uN3, vec3(u.yx * .83 - time * vec2(.017, .024), time * .047 + .5)).b;
  float w = 1. - abs(a - b) * 9.; float cau = pow(clamp(w, 0., 1.), 3.) * exp(-dep * .55); float up = clamp(wn.y * .62 + .42, 0., 1.);
  vec3 lit = L * (.26 + .5 * up) * mix(1., .55, smoothstep(0., 2.2, dep)); return base * (lit * mix(.55, .95, night) + L * cau * up * 1.15);
}`;
/** 顏色：四季、積雪與材質細節 */
const FRAG_COLOR = `
#ifdef TOWN
  #ifdef FADE
  float fo = vI.z; if (uDive.w > 0. && vAq.x > 0.) { /* 潛水時，貼到鏡頭前、或擋在館長前面的水草讓開 */ vec3 vd = vWP - cameraPosition, fw = -vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]); float vz = dot(vd, fw), la = length(vd - fw * vz) / max(vz, .001); fo = max(fo, max(1. - smoothstep(uDive.w * .5, uDive.w * 1.05, length(vd)), .82 * (1. - smoothstep(uDvD - uDive.w * .4, uDvD - uDive.w * .1, vz)) * (1. - smoothstep(.3, .5, la)))); }
  if (fo > .003 && bayer(gl_FragCoord.xy) < fo) discard;
  #endif
  int cls = int(vFx.w * 12.7 + .5); if (cls > 0) diffuseColor.rgb = diffuseColor.rgb / uBases[cls] * uCls[cls];
  #ifdef LIT
    gS = vColor.a > .5 ? 0 : int(vColor.a * 255. + .5); float px = max(length(dFdx(vLP)), length(dFdy(vLP))), near = uDet * (1. - smoothstep(.012, .06, px)), midd = uDet * (1. - smoothstep(.05, .3, px)); vec3 aln = abs(vLN);
    if (gS == 1) { vec3 q = aln.y > .7 ? vec3(vLP.x * .9, vLP.y * 5., vLP.z * 7.) : vec3(vLP.x * 6., vLP.y * .8, vLP.z * 6.); vec4 a = texture(uN3, q * .42), b = texture(uN3, q * 1.7 + .3); float g = a.b * .65 + b.a * .35; diffuseColor.rgb *= 1. + (g - .5) * .55 * midd; if (near > .02) { vec3 s = aln.y > .7 ? vec3(1.1, 1., 9.) : vec3(8., .9, 8.); gB = grd(s, texture(uN3, vWP * s).a, 3, .0045 * near); } gGloss = .06; gPow = 18.; }
    else if (gS == 2) { vec4 a = texture(uN3, vLP * .55), b = texture(uN3, vLP * 3.1); diffuseColor.rgb *= 1. + ((a.b - .5) * .16 + (b.a - .5) * .06) * midd; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.86, .8, .74), smoothstep(.35, .0, vLP.y) * .35 * uDet); if (near > .02) gB = grd(vec3(2.7), texture(uN3, vWP * 2.7).a, 3, .006 * near * (1. - .7 * vI.w)); }
    else if (gS == 3) { vec4 a = texture(uN3, vLP * 1.1), b = texture(uN3, vLP * 4.7 + .2); float m = a.b * .6 + a.g * .4; diffuseColor.rgb *= 1. + ((m - .5) * .4 + (b.a - .5) * .2) * midd; float moss = smoothstep(.55, .8, a.b) * smoothstep(.2, .8, vLN.y) * .4 * midd; diffuseColor.rgb = mix(diffuseColor.rgb, uCls[1] * .55, moss); if (near > .02) gB = grd(vec3(2.1), texture(uN3, vWP * 2.1).g, 1, .018 * near) + grd(vec3(5.3), texture(uN3, vWP * 5.3).a, 3, .004 * near); gGloss = .05; }
    else if (gS == 4) { vec4 a = texture(uN3, vLP * 1.6), b = texture(uN3, vLP * vec3(2.2, 6., 2.2) + .4); diffuseColor.rgb *= 1. + ((a.b - .5) * .26 + (b.a - .5) * .14) * midd; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.02, 1.06, .9), smoothstep(.56, .78, a.b) * .35); gGloss = .26 * (.6 + a.g * .6); gPow = 30.; gFres = .26; }
    else if (gS == 5) { } // 地面沒有細紋，只有下面的大片深淺
    else if (gS == 6) { gGloss = 1.1; gPow = 34.; gFres = .7; gF0 = diffuseColor.rgb; }
    else if (gS == 7) { float wv = sin(vLP.y * 520.) * sin((vLP.x + vLP.z) * 520.); diffuseColor.rgb *= 1. + (wv * .05 + (texture(uN3, vLP * 2.).b - .5) * .12) * near; gTrans = .35; }
    else if (gS == 14) { gGloss = .55; gPow = 40.; gFres = .22; diffuseColor.rgb *= 1. + (texture(uN3, vLP * vec3(1.2, 9., 1.2)).a - .5) * .1 * midd; }
    else if (gS == 12 || gS == 13) { float q = gS == 12 ? vLP.z : vLP.x, l = gS == 12 ? vLP.x : vLP.z, pw = max(fwidth(q), 1e-5), d = abs(fract(q / .026) - .5) * .026, ln = (1. - smoothstep(.0014, .0014 + pw, .013 - d)) * min(1., .0042 / pw); float st = texture(uN3, vec3(l * .9, q * 34., .4)).a * .6 + texture(uN3, vec3(l * 3.1, q * 13., .7)).b * .4, wv = sin(q * 1450.) * (1. - smoothstep(.0005, .0022, pw)); diffuseColor.rgb *= 1. + (st - .5) * .26 * midd + wv * .05 - ln * .2 * step(.5, vLN.y); gGloss = .1; gPow = 14.; }
    if (cls == 2 || gS == 5) { vec2 g = vWP.xz; vec4 a = texture(uN3, vec3(g * .035, .2)), b = texture(uN3, vec3(mat2(.8, .6, -.6, .8) * g * .083, .7)); float m = a.b * .65 + b.b * .35; diffuseColor.rgb *= mix(vec3(1.), cls == 2 ? mix(vec3(.74, .85, .76), vec3(1.08, 1.04, .9), smoothstep(.3, .7, m)) : vec3(mix(.86, 1.07, smoothstep(.3, .7, m))), uDet * (1. - uSnow * .7));
      /* 草的筆觸：依世界位置貼在地面，兩份錯開混合，看不出重複 */
      if (cls == 2 && vLN.y > .5) { float t = mix(texture(uTurf, g * ${T}).r, texture(uTurf, mat2(.985, .174, -.174, .985) * g * ${T} * .87 + .37).r, smoothstep(.42, .58, b.b)) - .5; diffuseColor.rgb *= 1. + t * uDet * (1. - uSnow) * vec3(.92, .74, .6); }
      if (cls == 2 && vLN.y > .5 && uDet > .1) { float pt = smoothstep(.46, .74, texture(uN3, vec3(g * .055, .85)).b); vec3 q = diffuseColor.rgb;
        if (uSeas.x > .02) { vec4 l = litter(g, 7., .02 + .38 * pt, .27), l2 = litter(g + 3.7, 11., .015 + .3 * pt, .27); q = mix(q, mix(vec3(.93, .5, .6), vec3(1., .76, .82), l.y), max(l.x, l2.x) * uSeas.x * .9); }
        if (uSeas.y > .02) { vec4 l = litter(g, 5., .06 + .2 * pt, .2); q = mix(q, l.y > .55 ? vec3(1., .97, .9) : l.y > .25 ? vec3(1., .8, .22) : vec3(.62, .66, 1.), l.x * uSeas.y); }
        if (uSeas.z > .02) { vec4 l = litter(g, 5.4, .06 + .62 * pt, .34), l2 = litter(g + 5.1, 8.3, .04 + .5 * pt, .32); float h = l.x > l2.x ? l.y : l2.y; q = mix(q, h > .66 ? vec3(.86, .5, .07) : h > .33 ? vec3(.7, .15, .05) : vec3(.78, .28, .06), max(l.x, l2.x) * uSeas.z * .92); }
        diffuseColor.rgb = q; }
      gTrans = cls == 2 ? .12 : 0.; }
    if (cls == 5 && abs(vLN.y) < .55) { float u = vWP.x * .8 + vWP.z * .8, a = texture(uN3, vec3(u * .9, vWP.y * .1 + uTime * .16, .3)).a, b = texture(uN3, vec3(u * 2.3, vWP.y * .22 + uTime * .3, .7)).a; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86, .95, .98), smoothstep(.5, .62, a * .55 + b * .45) * .8); }
    if (cls == 1 || cls == 3 || cls == 4 || cls == 6) { gTrans = .85; float v = texture(uN3, vWP * .55).b; diffuseColor.rgb *= 1. + (v - .5) * .5 * uDet; gGloss = .06; gPow = 14.; }
  #endif
  float snow = uSnow * smoothstep(.45, .75, vLN.y) * (cls == 5 ? 0.0 : 1.0) * step(vFx.x, .01) * (1. - vI.w); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.93, .95, .99), snow * .92);
  #ifdef LIT
    if (snow > .3) { gS = 0; gGloss = .12; gPow = 40.; gTrans = 0.; }
  #endif
#elif defined(FISH)
  gGloss = .12 + vF.z * (vF.y < .5 ? .55 : .1); gPow = 26.; gFres = .1 + (vF.y < .5 ? vF.z * .3 : 0.); if (vF.y > .5) gTrans = .55;
  #ifdef LIT
  { float sh = vF.y < .5 ? vF.z : 0.; vec3 V = normalize(vViewPosition); float ir = dot(normalize(vNormal), V); diffuseColor.rgb *= 1. + sh * .12 * vec3(sin(ir * 9. + 1.), sin(ir * 9. + 3.), sin(ir * 9. + 5.)); }
  #endif
#elif defined(LIT)
  gS = vColor.a > .5 ? 0 : int(vColor.a * 255. + .5); if (gS > 0) diffuseColor.a /= vColor.a;
  if (gS == 8) { gGloss = .1; gPow = 22.; gFres = .05; } else if (gS == 9) { gGloss = .5; gPow = 46.; } else if (gS == 10) { float f = texture(uN3, vWP * 9.).a; diffuseColor.rgb *= 1. + (f - .5) * .1 * uDet; } else if (gS == 11) { gGloss = .16; gPow = 12.; gFres = .06; } else if (gS == 6) { gGloss = 1.; gPow = 36.; gFres = .6; gF0 = diffuseColor.rgb; }
#endif
`;
/** 法線：依細節高低做出凹凸；水面有細波 */
const FRAG_NORMAL = `
#if defined(TOWN)
  if (cls == 5) { vec2 w = vWP.xz; float t = uTime; vec4 a = texture(uN3, vec3(w * .55 + t * vec2(.03, .02), t * .045)), b = texture(uN3, vec3(w * 1.35 - t * vec2(.04, .015), t * .07 + .5)); vec3 wn = normalize(vec3((a.b - .5) * .5 + (b.b - .5) * .35, 1., (a.g - .62) * .35 + (b.a - .5) * .16)); if (vLN.y > .6) normal = normalize((viewMatrix * vec4(wn, 0.)).xyz); gGloss = 1.6; gPow = 160.; gFres = .75; gF0 = vec3(.03); }
  if (uWet > .02 && vI.w < .5 && vLN.y > .8 && cls != 5) { float pd = smoothstep(.5, .62, texture(uN3, vec3(vWP.xz * .16, .4)).b) * uWet; diffuseColor.rgb *= mix(1., .62, uWet * .7); gGloss = mix(gGloss, 1.1, pd); gPow = mix(gPow, 120., pd); gFres = mix(gFres + uWet * .12, .7, pd); normal = normalize(mix(normal, (viewMatrix * vec4(0., 1., 0., 0.)).xyz, pd)); }
  if (dot(gB, gB) > 0.) { vec3 g = (viewMatrix * vec4(gB, 0.)).xyz; g -= normal * dot(g, normal); g *= min(1., .8 / (length(g) + 1e-4)); normal = normalize(normal - g); }
#endif
  gCloud = uClS.w > .001 ? 1. - uClS.w * smoothstep(.44, .62, texture(uN3, vec3((vWP.xz + uSunD.xz / max(uSunD.y, .3) * (24. - vWP.y)) * uClS.z + uClS.xy, .11)).b) : 1.;
`;
const FRAG_EMIS = `
#if defined(TOWN) || defined(FISH)
  if (vAq.x > 0.) { vec3 wn = normalize((vec4(normal, 0.) * viewMatrix).xyz); totalEmissiveRadiance += wetLight(vAq, vWP, wn, diffuseColor.rgb, uTime, uNight); diffuseColor.rgb *= mix(vec3(1.), vAq.rgb, .3); }
#endif
#ifdef FISH
  totalEmissiveRadiance += diffuseColor.rgb * (vF.w * (1.3 + .5 * sin(uTime * 2.2 + vF.x * 9.)) + vB.z * smoothstep(.25, .75, max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b))));
#endif
#ifdef TOWN
  if (vI.w > .5) totalEmissiveRadiance += diffuseColor.rgb * vFx.x * uPane * (1. - vI.x);
  float hi = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)), sat = (hi - min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b))) / max(hi, .01); totalEmissiveRadiance += diffuseColor.rgb * vFx.x * uNight * vI.x * mix(vec3(1.75, .98, .42), vec3(2.3, 2.5, 1.25), smoothstep(.25, .6, sat)) * (vFx.x > 0. ? .82 + .36 * clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0., 1.) : 1.);
#endif
`;
/** 日光：柔和交界帶一點暖色，樹葉與布會透光，光滑表面有亮點 */
const LIGHTS = `
varying vec3 vViewPosition; struct ToonMaterial { vec3 diffuseColor; };
void RE_Direct_Toon(const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight) {
  vec3 L = directLight.direction, V = geometryViewDir, C = directLight.color * gCloud; float nl = dot(geometryNormal, L); vec3 r;
  if (gS == 8) r = pow(vec3(mix(smoothstep(-.3, .8, nl), smoothstep(-.06, .3, nl), .35)), vec3(.6, 1.02, 1.22)); else { float v = mix(smoothstep(-.1, .85, nl), smoothstep(.0, .24, nl), .4); r = pow(vec3(v), vec3(.8, 1., 1.1)); }
  reflectedLight.directDiffuse += r * C * BRDF_Lambert(material.diffuseColor);
  if (gTrans > 0.) reflectedLight.directDiffuse += C * BRDF_Lambert(material.diffuseColor) * vec3(1.15, 1.05, .62) * gTrans * (max(-nl, 0.) * .55 + pow(max(dot(-V, L), 0.), 3.) * .8);
  vec3 H = normalize(L + V);
  if (gS == 9) { vec3 dn = (viewMatrix * vec4(0., -1., 0., 0.)).xyz, T = normalize(dn - geometryNormal * dot(dn, geometryNormal) + 1e-4); float th = dot(T, normalize(H + geometryNormal * .25)), a = pow(sqrt(max(0., 1. - th * th)), 70.), b = pow(sqrt(max(0., 1. - pow(th + .12, 2.))), 24.); vec3 hc = material.diffuseColor; gSpec += C * (a * .1 * (hc * 2.6 + .12) + b * .09 * hc * 2.2) * smoothstep(-.1, .4, nl); }
  else if (gGloss > 0.) gSpec += C * pow(max(dot(geometryNormal, H), 0.), gPow) * (gPow + 8.) * .0133 * gGloss * smoothstep(0., .2, nl) * mix(vec3(1.), gF0 * 3., step(.3, gF0.r));
}
void RE_IndirectDiffuse_Toon(const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight) { reflectedLight.indirectDiffuse += irradiance * (gS == 8 ? vec3(1.2, 1.03, .96) : vec3(1.)) * BRDF_Lambert(material.diffuseColor); }
#define RE_Direct RE_Direct_Toon
#define RE_IndirectDiffuse RE_IndirectDiffuse_Toon
`;
/** 環境光之後：燈籠照明、天空反射、輪廓光 */
const AFTER = `
  { vec3 wN = normalize((vec4(normal, 0.) * viewMatrix).xyz), wV = normalize((vec4(normalize(vViewPosition), 0.) * viewMatrix).xyz); float nv = max(dot(wN, wV), 0.), fr = pow(1. - nv, 4.);
    if (uLampK > .01) { vec4 l = texture2D(uLampT, (vWP.xz - uLampB.xy) * uLampB.zw); if (l.a > .002) { vec3 d = vec3(l.r / l.a, l.b / l.a - vWP.y, l.g / l.a); float dd = length(d) + .05, nl = clamp(dot(wN, d / dd) * .72 + .28, 0., 1.); if (gTrans > .5) nl = max(nl, .45); vec3 lc = uLampC * l.a * nl * uLampK / (1. + d.y * d.y * .22); reflectedLight.indirectDiffuse += lc * diffuseColor.rgb; if (gGloss > .2) totalEmissiveRadiance += lc * pow(max(dot(reflect(-wV, wN), d / dd), 0.), 24.) * min(gGloss, 1.) * .5; } }
    #ifdef TOWN
      reflectedLight.indirectDiffuse += uFill * vI.w * diffuseColor.rgb * (1. - .14 * wN.y + .1 * wN.x);
    #else
      reflectedLight.indirectDiffuse += uFill * diffuseColor.rgb * (.86 + .2 * wN.y);
      #ifdef CHAR
        if (uDive.w > 0.) { vec2 cu = vWP.xz * 4. / uDive.w; float ca = texture(uN3, vec3(cu + uTime * .03, uTime * .06)).b, cb = texture(uN3, vec3(cu.yx * 1.3 - uTime * .03, uTime * .05 + .5)).b; totalEmissiveRadiance += uDive.rgb * diffuseColor.rgb * (.5 + .34 * wN.y + pow(clamp(1. - abs(ca - cb) * 9., 0., 1.), 3.) * max(0., wN.y + .3) * .5); }
      #endif
    #endif
    if (gFres > 0.) { vec3 R = reflect(-wV, wN); vec3 sk = R.y > 0. ? mix(uSkyH, uSkyU, smoothstep(0., .6, R.y)) : mix(uSkyH, uGndC, smoothstep(0., -.3, R.y)) * .7; float F = clamp(max(gF0.r, .04) + fr, 0., 1.); totalEmissiveRadiance += sk * F * gFres * (gF0.r > .1 ? gF0 * 1.4 : vec3(1.));
      #if defined(TOWN) && !defined(OPAQUE)
        diffuseColor.a = mix(diffuseColor.a, 1., fr * .8);
      #endif
    }
    #ifndef TOWN
      totalEmissiveRadiance += mix(uGndC * .4, uSkyU, clamp(wN.y * .6 + .5, 0., 1.)) * diffuseColor.rgb * fr * (gS == 8 ? .5 : 1.1);
    #endif
    totalEmissiveRadiance += gSpec; }
`;

/** 生物的骨幹擺動：aF＝(從鼻尖到尾巴 0–1、部位、權重、發光)；iA＝(相位、擺幅、轉彎、展鰭)；iB＝(方式、招式、亮度、亂數) */
const FISH_V = `
attribute vec4 aF; attribute vec4 iA; attribute vec4 iB; attribute vec4 iAq; varying vec4 vF; varying vec4 vB; varying vec4 vAq; uniform float uTime;
float fwave(float s, float len){ float e = .012 + .035 * s + .105 * s * s; return iA.y * e * len * sin(iA.x - s * 5.2) + iA.z * (s - .28) * abs(s - .28) * .62 * len; }
void swim(inout vec3 p, inout vec3 n){
  float s = aF.x, w = aF.z, ph = iA.x, am = iA.y, t = uTime + iB.w * 40., k = iB.y; int kd = int(aF.y + .5), md = int(iB.x + .5); float sd = kd == 3 ? -1. : 1.;
  if (md == 0 || md == 5) {
    float len = aLen; if (k > 0.) { float e = sin(clamp(s * 1.25, 0., 1.) * 3.1416); if (kd == 0) { p.x *= 1. + k * 1.25 * e; p.y *= 1. + k * .62 * e; } else { p.x *= 1. + k * .8 * e; p.y *= 1. + k * .45 * e; } }
    if (kd == 1) { p.x += w * (.018 + .035 * am) * sin(ph * 1.15 - s * 7. - p.y * 4.); p.y *= 1. + iA.w * .16 * w; p.z -= iA.w * .05 * w; }
    if (kd >= 2) { float f = sin(t * 3.4 + sd) * .5 + sin(ph) * .35; p.y += w * (f * .09 + iA.w * .12); p.x += sd * w * iA.w * .07; p.z += w * cos(t * 3.4 + sd) * .05; }
    if (md == 5) { if (kd == 1) p.x += am * w * .34 * sin(ph); p.x += .02 * am * s * sin(ph); }
    else { float e = .02, a = fwave(s, len), b = fwave(s + e, len); p.x += a; n.z += n.x * (b - a) / (e * len); }
  } else if (md == 1) { /* 水母：傘緣收縮，觸手晚一拍跟上 */
    float dn = max(0., -p.y), c = pow(.5 + .5 * sin(ph - dn * 2.6), 2.2), q = smoothstep(.36, -.06, p.y) * (1. - .45 * smoothstep(0., .7, dn)); if (kd >= 2) { p.y += sin(ph) * w * .26; p.x += sd * cos(ph) * w * .05; } p.xz *= 1. + (.1 - .3 * c) * q; p.y += c * .07 * q; float g = dn * dn * .5 + dn * .1; p.x += sin(t * 1.1 + p.y * 5.) * g; p.z += cos(t * .9 + p.y * 4.) * g;
  } else if (md == 2) { /* 魟魚：翅膀由前往後波動 */
    float a = abs(p.x), g = a * a * 1.5 + a * .1, wv = sin(ph + p.z * 2.4 - a * 1.6); float tl = smoothstep(-.45, -1., p.z); p.y += am * g * .62 * wv; p.x *= 1. - am * .1 * a * (1. - wv * wv); p.x += tl * (sin(t * 1.2 - p.z * 3.) * .05 + iA.z * .25); n.x -= sign(p.x) * am * (3. * a) * .5 * wv * n.y;
  } else if (md == 3) { /* 直立游泳：背鰭快速拍動，尾巴輕輕捲放 */
    float d = max(0., -p.y); if (kd >= 1) p.x += w * .05 * sin(t * 24. - p.y * 16.); p.z += d * d * (.3 * sin(t * .8) + k * .5); p.x += sin(t * .7 + p.y * 2.) * .018 * (p.y + .6);
  } else if (md == 4) { /* 步行：兩側的腳交替抬起 */
    if (kd >= 2) { float g = ph + floor(p.z * 7. + .5) * 1.7 + (kd == 3 ? 3.14 : 0.); p.z += am * w * .085 * sin(g); p.y += am * w * .07 * max(0., cos(g)); if (k > 0. && p.z > .05) { p.y += k * w * (.22 + .1 * sin(t * 9. + sd * 1.5)); p.z += k * w * .1 * sin(t * 9.); } } if (kd == 1) { p.x += w * .06 * sin(t * 1.7 + p.z * 3.); p.y += w * .05 * sin(t * 2.1 + p.x * 4.); }
  } else if (md == 6) { /* 慢慢走：吸盤起伏 */
    if (kd == 1) { p.y += w * (.018 * sin(t * 1.6 + p.x * 7. + p.z * 5.) + k * .3 * w * (.6 + .4 * sin(t * 5. + p.x * 3.))); p.x += w * .012 * sin(t * 1.3); }
  } else if (md == 7) { /* 烏賊、鸚鵡螺：吸水噴水 */
    float c = .5 + .5 * sin(ph); if (kd == 0) p.xy *= 1. + (.09 - .16 * c) * am; else { p.x += w * .05 * sin(t * 2.2 + p.z * 5. + p.y * 9.); p.y += w * (.05 * sin(t * 1.8 + p.z * 4. + p.x * 9.)); p.xy *= 1. + iA.w * w * .6; }
  } else if (md == 8) { /* 划水：前後腳划動，尾巴左右擺 */
    if (kd >= 2) { /* 越後面越晚一拍：鰭尖自然跟上，不會折斷 */ float hf = ph + 1.6 * smoothstep(-.12, .5, -p.z); p.y += am * w * .3 * sin(hf); p.z += am * w * .14 * cos(hf); if (k > 0. && p.z > 0. && kd == 2) p.y += k * w * (.3 + .14 * sin(t * 10.)); } else if (kd == 1) p.x += (am * .2 * sin(ph - s * 4.) + iA.z * .3 + .02 * sin(t)) * w; p.x += iA.z * (s - .4) * abs(s - .4) * .5;
  } else if (md == 9) { /* 花園鰻：身體隨水流搖 */
    float h = clamp(p.y, 0., 1.); p.x += h * h * .13 * sin(t * .9 + h * 1.4) ; p.z += h * h * .09 * sin(t * .7 + 1.);
  } else if (md == 10) { /* 鯨豚：身體與水平的尾鰭上下擺動；轉彎值是弓背的程度，招式值讓胸鰭往外張開 */
    float len = aLen, e = .02, a = fwave(s, len), b = fwave(s + e, len); p.y += a; n.z += n.y * (b - a) / (e * len); if (kd == 1 && s > .9) p.y -= w * abs(p.x) * iA.y * .5 * cos(ph - 5.2);
    if (kd >= 2) { float f = sin(ph * .5 + sd * .3) * .12 * iA.y + k; p.y += w * w * f * .3; p.z += w * k * .06; } }
}
`;
const FISH_HEAD = 'attribute float aLen;\n' + FISH_V;
const FISH_F = 'varying vec4 vF; varying vec4 vB; varying vec4 vAq;\n';
const FISH_B = 'vF = vec4(aF.x, aF.y, aF.z, aF.w); vB = iB; vAq = iAq;';
function patch(m: THREE.Material, town: boolean, fade = false, fish = false) {
  m.defines = { ...(m as any).defines, LIT: 1, ...(town ? { TOWN: 1 } : {}), ...(fade ? { FADE: 1 } : {}), ...(fish ? { FISH: 1 } : {}) };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U, { uBases: { value: BASES } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;\n' + (town ? VERT_HEAD : fish ? FISH_HEAD : '')).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + (fish ? `vec3 fp = position; swim(fp, objectNormal); objectNormal = normalize(objectNormal); ${FISH_B}` : '')).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (town ? VERT_BODY.replace('OBJN', 'objectNormal') : fish ? 'transformed = fp;' : '')).replace('#include <project_vertex>', '#include <project_vertex>\n' + VERT_WP);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uFaceA;\n' + FRAG_COMMON + WET + (town ? FRAG_HEAD : fish ? FISH_F : '')).replace('#include <opaque_fragment>', '#include <opaque_fragment>\n#ifdef FACE\n gl_FragColor.a = uFaceA;\n#endif').replace('#include <color_fragment>', '#include <color_fragment>\n' + FRAG_COLOR).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + FRAG_NORMAL).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + FRAG_EMIS).replace('#include <lights_toon_pars_fragment>', LIGHTS).replace('#include <aomap_fragment>', '#include <aomap_fragment>\n' + AFTER);
  };
  m.customProgramCacheKey = () => 'lit' + (town ? 'T' : fish ? 'F' : 'C') + (fade ? 'f' : ''); return m;
}
/** 生物用材質：身體不透明、水母的傘是透明的 */
export function fishMat(kind: 'body' | 'glass' = 'body'): THREE.Material { const k = 'f:' + kind; let m = mats.get(k); if (m) return m; const o: THREE.MeshToonMaterialParameters = { vertexColors: true, side: THREE.DoubleSide }; if (kind === 'glass') Object.assign(o, { transparent: true, opacity: .46, depthWrite: false }); m = patch(new THREE.MeshToonMaterial(o), false, false, true); mats.set(k, m); return m; }
const mats = new Map<string, THREE.Material>();
/** 人物貼圖：臉、身體、五官、髮絲。皮膚與頭髮是中性色，實際顏色由頂點顏色決定 */
const TEX = ['face', 'body', 'feat', 'hair'] as const; const tex = new Map<string, THREE.Texture>(); let texP: Promise<void> | null = null;
export const charTex = () => texP ??= Promise.all(TEX.map(async n => { const go = (k: number): Promise<THREE.Texture> => new THREE.TextureLoader().loadAsync(((import.meta as any).env?.BASE_URL ?? '/') + ver(`models/humans/tex-${n}-Claude.webp`)).catch(e => k ? new Promise<void>(r => setTimeout(r, 900)).then(() => go(k - 1)) : Promise.reject(e)); const t = await go(3); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; tex.set(n, t); })).then(() => { }, e => { texP = null; throw e; });
/** 貼圖本身的平均亮度，染色時除回去 */
const HAIR_K = .62, SKIN_K = .84;
/** 角色用材質 */
export function charMat(kind = 'cat'): THREE.Material {
  const k = 'c:' + kind; let m = mats.get(k); if (m) return m; const o: THREE.MeshToonMaterialParameters = { vertexColors: true };
  if (kind === 'skinb' || kind === 'skinf') Object.assign(o, { map: tex.get(kind === 'skinf' ? 'face' : 'body'), color: new THREE.Color().setScalar(1 / SKIN_K) }); if (kind === 'hair') Object.assign(o, { map: tex.get('hair'), color: new THREE.Color().setScalar(1 / HAIR_K), alphaTest: .42, side: THREE.FrontSide }); if (kind === 'feat') Object.assign(o, { map: tex.get('feat'), transparent: true, alphaTest: .03 });
  if (kind === 'glass') Object.assign(o, { transparent: true, opacity: .62, depthWrite: true, emissive: new THREE.Color('#6d8fb0'), emissiveIntensity: .35 }); if (kind === 'glow') Object.assign(o, { emissive: new THREE.Color('#ffffff'), emissiveIntensity: .0 }); if (kind === 'gold') Object.assign(o, { emissive: new THREE.Color('#a8660c'), emissiveIntensity: .22 });
  m = kind === 'glow' ? new THREE.MeshBasicMaterial({ vertexColors: true }) : patch(new THREE.MeshToonMaterial(o), false); if (kind !== 'glow') (m as any).defines = { ...(m as any).defines, CHAR: 1, ...(kind === 'skinf' ? { FACE: 1 } : {}) }; mats.set(k, m); return m;
}
/** 小鎮物件用材質（含四季換色、積雪、夜燈、布簾擺動） */
export function townMat(kind: 'solid' | 'water' | 'glass' = 'solid', fade = false): THREE.Material {
  const k = 't:' + kind + (fade ? 'f' : ''); let m = mats.get(k); if (m) return m; const o: THREE.MeshToonMaterialParameters = { vertexColors: true }; if (kind !== 'solid') Object.assign(o, { transparent: true, opacity: kind === 'water' ? .84 : .5, depthWrite: kind === 'water' });
  m = patch(new THREE.MeshToonMaterial(o), true, fade); mats.set(k, m); return m;
}
/** 反向外殼描線：顏色為原色加深，寬度隨距離保持細緻 */
export function lineMat(town = false, fade = false, fish = false): THREE.Material {
  const k = 'line' + town + fade + fish; let m = mats.get(k); if (m) return m; const b = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide }); if (town) b.defines = { TOWN: 1, ...(fade ? { FADE: 1 } : {}) } as any;
  b.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U, { uBases: { value: BASES } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uLine; varying vec3 vWP;\n' + (town ? VERT_HEAD : fish ? FISH_HEAD : '')).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (town ? VERT_BODY.replace('OBJN', 'normal') : fish ? `vec3 fn = normal; swim(transformed, fn); ${FISH_B}` : '')).replace('#include <project_vertex>', `
      vec4 mvPosition = vec4(transformed, 1.0); vWP = (modelMatrix * mvPosition).xyz; vec3 nn = ${fish ? 'fn' : 'normal'};
      #ifdef USE_SKINNING
        nn = (bindMatrixInverse * (skinWeight.x * boneMatX + skinWeight.y * boneMatY + skinWeight.z * boneMatZ + skinWeight.w * boneMatW) * bindMatrix * vec4(nn, 0.0)).xyz;
      #endif
      #ifdef USE_INSTANCING
        mvPosition = instanceMatrix * mvPosition; vWP = (modelMatrix * mvPosition).xyz; nn = mat3(instanceMatrix) * nn;
      #endif
      mvPosition = modelViewMatrix * mvPosition; vec3 vn = normalize((modelViewMatrix * vec4(nn, 0.0)).xyz); mvPosition.xyz += vn * uLine * clamp(-mvPosition.z * projectionMatrix[1][1] * .0009 / max(projectionMatrix[1][1], .001) * 1.05, .0007, .016); gl_Position = projectionMatrix * mvPosition;`);
    if (!sh.vertexShader.includes('#include <skinbase_vertex>')) sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <skinbase_vertex>\n#include <begin_vertex>');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight, uSnow, uDet, uDvD; uniform vec4 uDive; varying vec3 vWP;\n' + (town ? FRAG_HEAD : fish ? FISH_F : '')).replace('#include <color_fragment>', '#include <color_fragment>\n' + FRAG_COLOR + '\ndiffuseColor.rgb = (diffuseColor.rgb * diffuseColor.rgb * .36 + diffuseColor.rgb * vec3(.17, .1, .11)) * mix(1., .5, uNight);');
  }; b.customProgramCacheKey = () => k; mats.set(k, b); return b;
}
export function setLeafColors(c: { leaf: string; grass: string; sakura: string; maple: string; water: string; ginkgo: string }, t = 1) { const v = U.uCls.value; ([c.leaf, c.grass, c.sakura, c.maple, c.water, c.ginkgo]).forEach((h, i) => v[i + 1].lerp(new THREE.Color(h), t)); }
/** 島的地形：依離岸多遠畫出草地、乾沙與濕沙，四季有落花、小花、落葉與積雪 */
export function isleMat(tex: { value: THREE.Texture | null }, q: { value: THREE.Vector4 }, gr: { k: { value: number }; map: { value: THREE.Texture | null }; sand: { value: THREE.Color }; sand2: { value: THREE.Color } }): THREE.Material {
  const m = patch(new THREE.MeshToonMaterial({ vertexColors: true }), false), base = m.onBeforeCompile, c = { uSand: gr.sand, uSand2: gr.sand2 };
  m.onBeforeCompile = (sh, r) => { base.call(m, sh, r); Object.assign(sh.uniforms, c, { uIsle: tex, uIQ: q, uGk: gr.k, uGm: gr.map }); sh.fragmentShader = sh.fragmentShader.replace('void main() {', `uniform sampler2D uIsle, uGm; uniform float uGk; uniform vec4 uIQ; uniform vec3 uSand, uSand2, uCls[7];
${LITTER}
void main() {`).replace('#include <normal_fragment_maps>', `{ vec2 g = vWP.xz; float e = texture(uIsle, (g - uIQ.xy) * uIQ.zw).r; vec4 a = texture(uN3, vec3(g * .035, .2)), b = texture(uN3, vec3(mat2(.8, .6, -.6, .8) * g * .083, .7)), f = texture(uN3, vec3(g * .45, .4)); float m = a.b * .65 + b.b * .35, sf = 1. - smoothstep(.02, .12, fwidth(g.x) + fwidth(g.y));
    float ice = step(2.5, uGk), sn = max(uSnow, ice); float gr = 1. - smoothstep(-.07, .07, e - 1.9 + (b.b - .5) * 1.1 + (f.b - .5) * .45);
    vec3 G = uCls[2] * mix(vec3(.8, .89, .8), vec3(1.07, 1.03, .92), smoothstep(.3, .7, m)) * (1. + (f.b - .5) * .16); float pt = smoothstep(.46, .74, texture(uN3, vec3(g * .055, .85)).b);
    if (uSeas.x > .02) { vec4 l = litter(g, 7., .01 + .16 * pt, .24); G = mix(G, mix(vec3(.93, .5, .6), vec3(1., .76, .82), l.y), l.x * uSeas.x * .85); }
    if (uSeas.y * (1. - ice) > .02) { vec4 l = litter(g, 4.4, .03 + .13 * pt, .18); G = mix(G, l.y > .5 ? vec3(1., .97, .9) : l.y > .2 ? vec3(1., .8, .22) : vec3(.95, .62, .66), l.x * uSeas.y); }
    if (uSeas.z > .02) { vec4 l = litter(g, 5.4, .02 + .3 * pt, .3); G = mix(G, l.y > .66 ? vec3(.86, .5, .07) : l.y > .33 ? vec3(.7, .15, .05) : vec3(.78, .28, .06), l.x * uSeas.z * .9); }
    if (uGk > 1.5 && uGk < 2.5) gr = 0.; else if (uGk > .5 && uGk < 1.5) { float pv = 1. - smoothstep(-.09, .09, e - .75 + (b.b - .5) * .9 + (f.b - .5) * .7); G = mix(G, texture(uGm, vec2(g.x, -g.y) * .32).rgb * (.94 + .12 * m), pv); }
    float wet = smoothstep(2.75, 3.2, e + (a.b - .5) * .4 + .1 * sin(uTime * .7 + g.x * .3 + g.y * .4)); vec3 S = mix(uSand, uSand2, wet * .85) * (1. + (f.a - .5) * .1 * sf + (b.b - .5) * .14); { vec4 l = litter(g + 9., 2.6, .07, .085); S = mix(S, l.y > .6 ? vec3(.98, .93, .86) : l.y > .3 ? vec3(.93, .7, .6) : vec3(.62, .55, .47), l.x * (1. - wet)); }
    if (uGk < 1.5 || uGk > 2.5) S *= 1. - .16 * smoothstep(.45, .0, abs(e - 2.05)); diffuseColor.rgb = mix(mix(S, vec3(.93, .95, .99), sn * mix(.6, .85, ice) * (1. - wet)), mix(G, vec3(.93, .95, .99) * (.97 + .06 * m), sn * mix(.9, .97, ice)), gr); diffuseColor.rgb *= 1. - uWet * .22; gTrans = gr * .1; gGloss = wet * (1. - gr) * .3; gPow = 40.; gFres = wet * (1. - gr) * .12; }
#include <normal_fragment_maps>`); }; m.customProgramCacheKey = () => 'isle'; return m;
}
/** 海港的石磚 */
export function hallMat(o: { map?: THREE.Texture | null; cut?: { value: number }; gloss?: number; side?: THREE.Side; color?: string }): THREE.Material {
  const m = patch(new THREE.MeshToonMaterial({ vertexColors: true, map: o.map ?? null, side: o.side ?? THREE.FrontSide, ...(o.color ? { color: o.color } : {}) }), false), base = m.onBeforeCompile, key = m.customProgramCacheKey(); const cut = o.cut ?? { value: 99 }, gl = { value: o.gloss ?? 0 };
  m.onBeforeCompile = (sh, r) => { base.call(m, sh, r); sh.uniforms.uCut = cut; sh.uniforms.uGl = gl; sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'uniform float uCut, uGl; void main() { if (vWP.y > uCut) discard;').replace('#include <normal_fragment_maps>\n', '#include <normal_fragment_maps>\n if (uGl > 0.) { gGloss = uGl; gPow = 60.; gFres = uGl * .5; }\n'); }; m.customProgramCacheKey = () => key + 'hall' + (o.map ? 'm' : ''); return m;
}
