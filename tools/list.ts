// 重新產生〈模型清單-Claude.md〉的生物表格：npx tsx tools/list.ts
import fs from 'node:fs'; import { RESCUES, SPECIES } from '../src/data/species'; import { ZONES } from '../src/data/world';
const M = new Map((JSON.parse(fs.readFileSync('public/models/manifest-fish.json', 'utf8')) as any[]).map(x => [x.id, x])), RES = new Set(RESCUES.map(r => r.id)), R = ['常見', '特別', '稀有', '幻之生物'], F = '模型清單-Claude.md', old = fs.readFileSync(F, 'utf8'), alt = SPECIES.filter(s => s.alt).length;
let t = `## 生物（${SPECIES.length} 種，${SPECIES.length + alt} 個模型，含異色款）\n\n「面數」是最近距離的版本；每隻另有三個較簡化的版本，依畫面上的大小自動切換。水溫有 * 的是參考值，沒有查到該物種的專屬數據。\n`;
for (const z of ZONES) { const l = SPECIES.filter(s => s.z === z.id); t += `\n### ${z.n}（${l.length} 種）\n\n| 名稱 | 學名 | 稀有度 | 建議水溫 | 異色款 | 檔案 | 面數 |\n|---|---|---|---|---|---|---|\n` + l.map(s => `| ${s.n} | ${s.t === 3 ? s.s : `*${s.s}*`} | ${RES.has(s.id) ? '救援' : R[s.t]} | ${s.T[0]}–${s.T[1]}°C${s.est ? '*' : ''} | ${s.alt} | ${s.id}-Claude.glb | ${M.get(s.id)?.tris} |`).join('\n') + '\n'; }
const a = old.indexOf('## 生物（'), b = old.indexOf('## 造景、'); fs.writeFileSync(F, old.slice(0, a) + t + '\n' + old.slice(b)); console.log(SPECIES.length, alt);
