// Made by Claude — 產生主畫面圖示（自行繪製，與遊戲同一套平塗配色）。node tools/icons.mjs
import sharp from 'sharp'; import fs from 'node:fs';
/* 小丑魚：真實的橘、白、黑，住在一顆大泡泡裡 */
const fish = `<g stroke="#5a2f24" stroke-width="8" stroke-linejoin="round" stroke-linecap="round">
<path d="M380 262 Q428 206 446 214 Q458 262 446 312 Q428 318 380 272 Z" fill="#f08a3c"/><path d="M433 219 Q444 262 433 306" fill="none" stroke="#2f2a30" stroke-width="13"/>
<path d="M190 196 Q236 132 306 158 Q342 172 352 214 Z" fill="#f08a3c"/><path d="M204 188 Q240 144 300 163 Q330 174 344 204" fill="none" stroke="#2f2a30" stroke-width="11"/>
<path d="M236 334 Q262 384 306 372 Q312 346 300 326 Z" fill="#f08a3c"/>
<path d="M96 268 Q124 184 232 178 Q332 176 392 262 Q336 352 232 350 Q126 346 96 268 Z" fill="#f79a45"/>
<path d="M170 192 Q196 264 172 337 Q196 348 218 350 Q236 264 214 179 Q190 182 170 192 Z" fill="#fdf8ef" stroke="#2f2a30" stroke-width="10"/><path d="M276 184 Q312 262 280 344 Q300 340 318 330 Q340 262 312 196 Q296 187 276 184 Z" fill="#fdf8ef" stroke="#2f2a30" stroke-width="10"/>
<path d="M238 262 Q276 236 288 262 Q290 296 262 304 Q240 296 238 262 Z" fill="#f08a3c"/></g>
<circle cx="136" cy="248" r="21" fill="#2f2320"/><circle cx="143" cy="240" r="8" fill="#fff"/><circle cx="130" cy="256" r="4" fill="#fff"/><path d="M106 284 Q118 296 132 290" fill="none" stroke="#5a2f24" stroke-width="7" stroke-linecap="round"/><ellipse cx="146" cy="282" rx="12" ry="7" fill="#f2836b" opacity=".6"/>`;
const svg = (r, k) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="${r}" fill="#4fb0c4"/><path d="M0 372 Q128 338 256 372 T512 372 V512 H0 Z" fill="#3f9bb0"/><g transform="translate(256 256) scale(${k}) translate(-256 -256)"><circle cx="256" cy="258" r="222" fill="#bfe9ef"/><circle cx="256" cy="258" r="222" fill="none" stroke="#f4fdfd" stroke-width="13"/><path d="M92 176 Q124 104 194 78" fill="none" stroke="#ffffff" stroke-width="20" stroke-linecap="round"/><g transform="translate(-14 0)">${fish}</g><circle cx="150" cy="410" r="19" fill="none" stroke="#fff" stroke-width="8"/><circle cx="92" cy="146" r="0"/></g></svg>`;
fs.mkdirSync('public/icons', { recursive: true }); for (const [n, s, r, k] of [['icon-192', 192, 112, .94], ['icon-512', 512, 112, .94], ['icon-maskable', 512, 0, .76], ['apple-touch-icon', 180, 0, .9]]) await sharp(Buffer.from(svg(r, k)), { density: 300 }).resize(s, s).png({ compressionLevel: 9 }).toFile(`public/icons/${n}.png`); console.log('圖示完成');
