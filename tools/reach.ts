// 量每件造景模型真正的寬度，寫進 src/data/reach.ts，擺放時才不會穿出魚缸。用法：npx tsx tools/reach.ts
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { getBounds } from '@gltf-transform/functions'; import { MeshoptDecoder } from 'meshoptimizer'; import fs from 'node:fs'; import { DECOR } from '../src/data/world';
await MeshoptDecoder.ready; const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder }), out: string[] = [];
for (const id of Object.keys(DECOR)) { const b = getBounds((await io.read(`public/models/scene/d-${id}-Claude.glb`)).getRoot().listScenes()[0]); out.push(`  ${id}: [${[b.min[0], b.max[0], b.min[2], b.max[2]].map(v => +v.toFixed(3)).join(', ')}],`); }
fs.writeFileSync('src/data/reach.ts', `// 造景模型的真實範圍 [左, 右, 後, 前]。由 tools/reach.ts 量出來，模型改了要重跑\nexport const REACH: Record<string, [number, number, number, number]> = {\n${out.join('\n')}\n};\n`);
