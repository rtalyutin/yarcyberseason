import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import openapiTS, { astToString } from 'openapi-typescript';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { validTechnicalMapNumbers } from '../src/lib/match-center.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const dir = resolve(root, 'contracts/ycs/v1');
const client = resolve(root, 'src/api/ycs');
const read = (name) => readFileSync(resolve(dir, name), 'utf8');
const sha = (value) => createHash('sha256').update(value).digest('hex');
export function validator(contract = JSON.parse(read('openapi.json'))) {
  const ajv = new Ajv2020({ strict: false, allErrors: false });
  addFormats(ajv);
  const compiled = new Map();
  return (name, value) => {
    if (!compiled.has(name)) compiled.set(name, ajv.compile(contract.components.schemas[name]));
    const test = compiled.get(name);
    if (!test(value)) throw new Error(name + ' ' + ajv.errorsText(test.errors));
    return value;
  };
}
export function archiveSnapshot(file = process.env.YCS_PUBLIC_SNAPSHOT) {
  if (!file) return null;
  const snapshot = validator()('Snapshot', JSON.parse(readFileSync(file, 'utf8')));
  if (
    snapshot.freshness !== 'archive' ||
    snapshot.selection.live.length ||
    snapshot.events.some(
      (e) =>
        e.capabilities.lfg ||
        e.registration.url ||
        e.registration.status === 'open' ||
        e.freshness === 'current',
    ) ||
    snapshot.matches.some(
      (m) => m.broadcast.links.length || m.broadcast.live || m.status === 'live' || m.replayUrl,
    )
  )
    throw new Error('Public snapshot contains a live action, revocable address or private data.');
  const ids = new Map(snapshot.events.map((e) => [e.tournamentId, e]));
  const keys = new Set(snapshot.matches.map((m) => m.tournamentId + '/' + m.matchId));
  if (
    keys.size !== snapshot.matches.length ||
    ids.size !== snapshot.events.length ||
    snapshot.matches.some((m) => ids.get(m.tournamentId)?.slug !== m.tournamentSlug || !validTechnicalMapNumbers(m)) ||
    snapshot.events.some(
      (e) => e.matchCount !== snapshot.matches.filter((m) => m.tournamentId === e.tournamentId).length,
    )
  )
    throw new Error('Inconsistent public keys.');
  return snapshot;
}
const auto = '// Generated from contracts/ycs/v1/openapi.json. Run npm run ycs:sync -- PATH_TO_V1.\n';
export async function verifyContract(source) {
  if (source) {
    mkdirSync(dir, { recursive: true });
    mkdirSync(client, { recursive: true });
    for (const file of ['openapi.json', 'examples.json'])
      writeFileSync(resolve(dir, file), readFileSync(resolve(source, file)));
  }
  const doc = JSON.parse(read('openapi.json')),
    examples = JSON.parse(read('examples.json'));
  if (doc.openapi !== '3.1.0' || doc.info.version.split('.')[0] !== '1')
    throw new Error('Unsupported YCS protocol.');
  const validate = validator(doc);
  validate('Snapshot', examples.full);
  validate('Snapshot', examples.empty);
  validate('Error', examples.error);
  const routes = {};
  for (const [path, methods] of Object.entries(doc.paths))
    for (const [method, route] of Object.entries(methods)) {
      const response = route.responses[200].content['application/json'];
      const schema = response.schema.$ref.split('/').pop();
      if (response.example) validate(schema, response.example);
      const input = route.requestBody?.content?.['application/json'];
      if (input?.example) validate(input.schema.$ref.split('/').pop(), input.example);
      if (
        Boolean(route.security.length) !== path.startsWith('/api/orgs/') ||
        Object.hasOwn(routes, route.operationId)
      )
        throw new Error('Invalid operation ' + path);
      routes[route.operationId] = { path, method: method.toUpperCase(), schema };
    }
  const expected = ['catalog', 'matches', 'eventMatches', 'match', 'organizerMatches'];
  for (const key of expected) if (!routes[key]) throw new Error('Missing ' + key);
  const lock = {
    version: doc.info.version,
    contract: sha(read('openapi.json')),
    examples: sha(read('examples.json')),
  };
  const declarations = auto + astToString(await openapiTS(doc));
  for (const [filename, content] of [
    [resolve(dir, 'lock.json'), JSON.stringify(lock, null, 2) + '\n'],
    [resolve(client, 'types.d.ts'), declarations],
    [
      resolve(client, 'volumes.js'),
      auto + 'export const volumeTable = ' + JSON.stringify(doc['x-ycs-volumes'], null, 2) + ';\n',
    ],
    [resolve(client, 'routes.js'), auto + 'export const routes = ' + JSON.stringify(routes, null, 2) + ';\n'],
  ]) {
    if (source) writeFileSync(filename, content);
    else if (readFileSync(filename, 'utf8') !== content) throw new Error('YCS contract drift: ' + filename);
  }
  console.log('YCS', lock.version, lock.contract, 'examples', lock.examples);
  return lock;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv[2] === '--sync' && !process.argv[3])
    throw new Error('Specify the versioned artifact directory.');
  await verifyContract(process.argv[2] === '--sync' ? process.argv[3] : null);
}
