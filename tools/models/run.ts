// Made by Claude — 平行產生獨立 GLB
import { fork } from 'node:child_process'; import os from 'node:os'; import fs from 'node:fs';
import { Model } from './lib/geo'; import { Entry, OUT, saveManifest, writeModel } from './lib/glb';
export async function run(set: string, keys: string[], make: (k: string) => Promise<Model> | Model, dir: string) {
  const arg = process.argv.slice(2).flatMap(a => a.split(','));
  if (process.send) { const out: Entry[] = []; for (const k of arg) try { out.push(await writeModel(await make(k), set, dir)); } catch (e) { console.log('失敗', k, (e as Error).stack?.split('\n').slice(0, 4).join(' | ')); process.exitCode = 1; } process.send(out, undefined, undefined, () => process.exit(process.exitCode ?? 0)); return; }
  const ids = arg.length ? keys.filter(k => arg.some(a => k === a || k.startsWith(a + '-'))) : keys, n = Math.min(os.cpus().length, ids.length), g: string[][] = Array.from({ length: n }, () => []); ids.forEach((x, i) => g[i % n].push(x)); const t0 = Date.now();
  const r = (await Promise.all(g.map(x => new Promise<Entry[]>((ok, no) => { let m: Entry[] = []; const p = fork(process.argv[1], x, { execArgv: process.execArgv }); p.on('message', v => m = v as Entry[]); p.on('exit', c => c ? no(new Error('失敗 ' + x)) : ok(m)); })))).flat(); r.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
  const f = `${OUT}/manifest-${set}.json`; if (!arg.length || !fs.existsSync(f)) saveManifest(set, r); else { const by = new Map((JSON.parse(fs.readFileSync(f, 'utf8')) as Entry[]).map(e => [e.id, e])); for (const e of r) by.set(e.id, e); saveManifest(set, [...by.values()]); }
  console.log(r.map(e => `${e.id} ${e.tris}面 ${Math.round(e.kb)}KB`).join('；'), ((Date.now() - t0) / 1000).toFixed(1) + 's');
}
