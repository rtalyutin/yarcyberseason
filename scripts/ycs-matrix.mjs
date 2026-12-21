import { execFileSync } from 'node:child_process';
import { mkdtemp, mkdtempDisposable, mkdir, readFile, symlink, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { catalogInput } from './ycs-catalog.mjs';
import { verifyContract } from './ycs-contract.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const api = resolve(process.argv[2] || '../Tg-mcp');
// Only the report is durable. Release the old sources, temporary snapshot and
// screenshots of synthetic protected forms even if a subprocess fails.
await using temporary = await mkdtempDisposable(join(tmpdir(), 'ycs-matrix-'));
const scratch = temporary.path;
const out = process.argv[3] ? resolve(process.argv[3]) : await mkdtemp(join(tmpdir(), 'ycs-report-'));
await mkdir(out, { recursive: true });
const original = {
  web: '81c27b0955ed53b1e25b5ffe14d5c2372fdcb003',
  api: '527718d5030b4fa78fc7b15969a9730ad115edb1',
};
const sha = (value) => createHash('sha256').update(value).digest('hex');
const run = (cwd, command, args, extra = {}) =>
  execFileSync(command, args, {
    cwd,
    stdio: 'inherit',
    env: {
      ...process.env,
      VITE_YCS_V1: '0',
      VITE_YCS_QUOTE: '0',
      YCS_DESIGN_REVIEW: '0',
      VITE_YCS_ORGS_API_URL: 'http://127.0.0.1:4174',
      YCS_PUBLIC_SNAPSHOT: '',
      ...extra,
    },
  });
const locked = await verifyContract();
const hashOf = async (file) => sha(await readFile(file));
if (
  locked.contract !== (await hashOf(join(api, 'contracts/ycs/v1/openapi.json'))) ||
  locked.examples !== (await hashOf(join(api, 'contracts/ycs/v1/examples.json')))
)
  throw Error('Different contract artifacts.');
const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
const head = (dir) => git(dir, 'rev-parse', 'HEAD');
const revisions = { web: head(root), api: head(api) };
async function checkout(dir, revision, folder) {
  const dest = join(scratch, folder);
  await mkdir(dest);
  const tar = join(scratch, folder + '.tar');
  run(dir, 'git', ['archive', '--format=tar', '-o', tar, revision]);
  run(dest, 'tar', ['-xf', tar]);
  await symlink(join(dir, 'node_modules'), join(dest, 'node_modules'), 'dir');
  return dest;
}
if (
  !process.env.YCS_ALLOW_DIRTY_TEST &&
  (git(root, 'status', '--porcelain') || git(api, 'status', '--porcelain'))
)
  throw Error('Use two clean local code snapshots. YCS_ALLOW_DIRTY_TEST is for development only.');
run(root, 'node', ['scripts/ycs-explain.mjs', 'compare', '--api', api]);
const previousApi = await checkout(api, original.api, 'old-api');
const previousWeb = await checkout(root, original.web, 'old-web');
run(previousApi, 'node_modules/.bin/tsc', ['-p', 'tsconfig.build.json']);
run(previousWeb, 'npm', ['run', 'build']);
run(api, 'node', ['scripts/ycs-baseline.mjs', root]);
run(api, 'npm', ['run', 'ycs:contract']);
run(api, 'npm', ['run', 'check']);
run(api, 'npm', ['run', 'build']);
run(api, 'npm', ['run', 'test:ycs']);
const { demonstration } = await import(pathToFileURL(join(api, 'test/ycs-stand.ts')).href);
const source = catalogInput(1);
const demo = await demonstration(source);
const file = join(scratch, 'snapshot.json');
try {
  await demo.save(file);
  await writeFile(join(out, 'import.json'), JSON.stringify(demo.first, null, 2) + '\n');
} finally {
  await demo.db.close();
}
const build = (vars = {}) => run(root, 'npm', ['run', 'build'], vars);
try {
  build({ VITE_YCS_QUOTE: '1' });
  run(root, 'node', ['scripts/ycs-quote-pair.mjs', api, previousApi, join(previousWeb, 'dist/client'), out]);
  build({ VITE_YCS_V1: '1' });
  build({ VITE_YCS_V1: '1', VITE_YCS_QUOTE: '1', YCS_PUBLIC_SNAPSHOT: file });
  run(root, 'node', ['scripts/ycs-pair.mjs', api, previousApi, join(previousWeb, 'dist/client'), out]);
  // Use a new local database and the compiled API for product QA. Only aggregate
  // checks are retained. Test screenshots never go into the report.
  const features = join(scratch, 'features');
  run(root, 'node', ['scripts/ycs-features.mjs', api, features], { YCS_TEST_ACCESSIBILITY: '1' });
  for (const proof of ['features.json', 'privacy.json'])
    await writeFile(join(out, proof), await readFile(join(features, proof)));
} finally {
  // End the rehearsal with the regular build. Neither localhost nor fixtures go into the release files.
  run(root, 'npm', ['run', 'build'], { VITE_YCS_ORGS_API_URL: '' });
}
run(root, 'npm', ['run', 'test:ycs']);
run(root, 'node', ['scripts/ycs-a11y.mjs', out]);
const contrast = join(scratch, 'contrast');
run(root, 'node', ['scripts/ycs-contrast.mjs', contrast, '360,1440']);
await writeFile(join(out, 'contrast.json'), await readFile(join(contrast, 'contrast.json')));
const snapshotData = JSON.parse(await readFile(file, 'utf8'));
const dirty = Boolean(
  process.env.YCS_ALLOW_DIRTY_TEST ||
  git(root, 'status', '--porcelain') ||
  git(api, 'status', '--porcelain') ||
  head(root) !== revisions.web ||
  head(api) !== revisions.api,
);
if (dirty && !process.env.YCS_ALLOW_DIRTY_TEST) throw Error('A repository changed during the rehearsal.');
const receipt = {
  original,
  revisions,
  checkedAt: new Date().toISOString(),
  environment: { node: process.version, platform: process.platform, arch: process.arch },
  dataset: {
    format: snapshotData.schemaVersion,
    catalogRevision: snapshotData.catalogRevision,
    revision: snapshotData.revision,
    sequence: snapshotData.sequence,
    generatedAt: snapshotData.generatedAt,
    freshness: snapshotData.freshness,
    events: snapshotData.events.length,
    matches: snapshotData.matches.length,
  },
  dirty,
  ...locked,
  source: sha(JSON.stringify(source)),
  snapshot: await hashOf(file),
  matrix: await hashOf(join(out, 'matrix.json')),
  accessibility: await hashOf(join(out, 'accessibility.json')),
  features: await hashOf(join(out, 'features.json')),
  privacy: await hashOf(join(out, 'privacy.json')),
  price: await hashOf(join(out, 'price.json')),
  migration: await hashOf(join(out, 'import.json')),
  contrast: await hashOf(join(out, 'contrast.json')),
  manifest: await hashOf(join(api, 'ycs-dota/captain-manifest.json')),
  collector: await hashOf(join(api, 'ycs-dota/manifest.json')),
};
await writeFile(join(out, 'receipt.json'), JSON.stringify(receipt, null, 2) + '\n');
if (!receipt.dirty) run(root, 'node', ['scripts/ycs-verify-pair.mjs', api, out]);
console.log('YCS matrix', out, receipt);
