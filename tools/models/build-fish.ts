// Made by Claude — 產生所有水族生物的 GLB。只想重做幾種：npm run models:fish -- guppy,neon
import { FISH, wrap } from './fish'; import { CRITTERS } from './critters'; import { OCEAN } from './ocean'; import { CRUSTACEANS } from './crustaceans'; import { CETACEANS } from './cetaceans'; import { POLAR } from './polar'; import { SP } from '../../src/data/species'; import { run } from './run';
const ALL = { ...FISH, ...CRITTERS, ...OCEAN, ...CRUSTACEANS, ...CETACEANS, ...POLAR }, only = process.argv[2]?.split(','), KEYS = Object.keys(ALL).filter(k => !only || only.includes(k)).flatMap(k => SP[k]?.alt || k === 'w-orca' ? [k, k + '-alt'] : [k]);
/** 一群一群游的小魚用較少的面數 */ const SMALL = ['sardine', 'neon', 'medaka', 'zebradanio', 'cherryshrimp', 'mackerel', 'hatchetfish', 'flashfish', 'firefly', 'krill', 'polarcod'];
await run('fish', KEYS, k => { const alt = k.endsWith('-alt'), id = alt ? k.slice(0, -4) : k; return wrap(id, alt, ALL[id], SMALL.includes(id) ? .3 : .34); }, 'fish');
