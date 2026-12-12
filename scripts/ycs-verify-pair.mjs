import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { catalogInput } from './ycs-catalog.mjs';

const web = fileURLToPath(new URL('../', import.meta.url));
const api = resolve(process.argv[2] || '../Tg-mcp');
const report = resolve(process.argv[3] || 'docs/ycs/release');
const bytes = (name) => readFileSync(join(report, name + '.json'));
const json = (name) => JSON.parse(bytes(name));
const receipt = json('receipt');
const sha = (value) => createHash('sha256').update(value).digest('hex');
assert.equal(receipt.dirty, false);
for (const id of [...Object.values(receipt.revisions), ...Object.values(receipt.original)])
  assert.match(id, /^[a-f0-9]{40}$/);
for (const [root, revision] of [
  [web, receipt.revisions.web],
  [api, receipt.revisions.api],
]) {
  // Read only recorded files from the exact commits, even when later documentation was added.
  const source = (name) =>
    execFileSync('git', ['show', revision + ':' + name], { cwd: root, maxBuffer: 16000000 });
  for (const name of ['openapi', 'examples']) {
    const file = source('contracts/ycs/v1/' + name + '.json');
    assert.equal(sha(file), name === 'openapi' ? receipt.contract : receipt.examples);
    if (name === 'openapi') assert.equal(JSON.parse(file).info.version, receipt.version);
  }
  if (root === api) {
    assert.equal(sha(source('ycs-dota/captain-manifest.json')), receipt.manifest);
    assert.equal(sha(source('ycs-dota/manifest.json')), receipt.collector);
  } else if (execFileSync('git', ['rev-parse', 'HEAD'], { cwd: web, encoding: 'utf8' }).trim() === revision)
    assert.equal(sha(JSON.stringify(catalogInput(1))), receipt.source);
}
for (const name of ['matrix', 'features', 'privacy', 'contrast', 'price', 'import', 'accessibility'])
  assert.equal(
    sha(bytes(name)),
    receipt[name === 'import' ? 'migration' : name],
    'Incorrect hash for ' + name,
  );
assert.match(receipt.snapshot, /^[a-f0-9]{64}$/);
assert.equal(receipt.dataset.freshness, 'archive');
assert.equal(receipt.dataset.format, 1);
const migration = json('import');
assert.equal(migration.duplicate, false);
assert.equal(migration.counts.length, receipt.dataset.events);
assert.equal(
  migration.counts.reduce((n, x) => n + x.accepted, 0),
  receipt.dataset.matches,
);
for (const row of migration.counts) {
  for (const [object, expected] of [
    ['events', 1],
    ['matches', row.accepted],
    ['channels', row.links],
  ]) {
    const stats = row.objects[object];
    assert.deepEqual(
      [stats.read, stats.accepted, stats.skipped, stats.duplicates, stats.conflicts],
      [expected, expected, 0, 0, 0],
      row.tournamentId + '/' + object,
    );
  }
  assert.equal(row.read, row.accepted);
  assert.deepEqual([row.skipped, row.duplicates, row.conflicts], [0, 0, 0]);
}
for (const id of ['pilot', 'mir-tankov-3x3-2026'])
  assert.equal(migration.counts.find((x) => x.tournamentId === id).reason, 'awaiting_draw');
assert.equal(
  migration.counts.reduce((n, row) => n + row.objects.channels.accepted, 0),
  9,
);
const matrix = json('matrix');
assert.deepEqual(
  matrix.map((x) => x.pair),
  ['old-old', 'old-new', 'new-old', 'new-new'],
);
for (const row of matrix) {
  assert.ok(row.logout && row.repeatLogin && row.miniAppShell && row.privateOriginRejected);
  assert.equal(row.dotaRows, 47);
  assert.equal(row.links, row.pair.endsWith('-new') ? 9 : 0);
}
assert.deepEqual(matrix.at(-1).public, { keys: 47, linked: 8, channels: 9 });
assert.equal(matrix.at(-1).rendered.cards, receipt.dataset.matches);
assert.equal(matrix.at(-1).rendered.calendar, receipt.dataset.matches);
assert.equal(matrix.at(-1).rendered.matchday, receipt.dataset.matches);
assert.equal(matrix.at(-1).registrationStayedClosed, true);
assert.equal(matrix.at(-1).rollback, 'revocation persisted');
assert.equal(matrix.at(-1).result, 'pilot/upper-1 · 2:1');
const quotes = json('price');
assert.deepEqual(
  quotes.map((x) => x.web + '/' + x.api),
  ['previous/previous', 'previous/approved', 'price/previous', 'price/unapproved', 'price/approved'],
);
for (const row of quotes) {
  assert.equal(row.errors, 0);
  assert.equal(row.dotaRows, 47);
  assert.equal(row.links, row.api === 'previous' ? 0 : 9);
  assert.equal(row.estimate, row.web === 'price' && row.api === 'approved');
}
const privacy = json('privacy');
assert.equal(privacy.leaks, 0);
assert.ok(
  privacy.files > 0 &&
    privacy.login > 0 &&
    privacy.receipts > 0 &&
    privacy.headers > 0 &&
    privacy.publicResponses > 0 &&
    privacy.protectedResponses > 0,
);
const { checks, accessibility, errors } = json('features');
assert.deepEqual(errors, []);
assert.ok(checks.every((c) => c.overflow <= 1));
const keys = checks.map((c) => c.key);
for (const screen of [
  'request-errors',
  'queue-confirmed',
  'order-360',
  'public-profile',
  'ranking-preview',
  'award-mvp',
  'edit-fact',
  'story-desktop',
  'media-preview',
  'videos',
  'hall',
  'hall-panel',
  'webmcp-rollback',
])
  assert.ok(keys.includes(screen), screen);
assert.deepEqual(
  accessibility.map((c) => c.screen),
  keys,
);
assert.ok(accessibility.every((c) => c.pass > 0 && !c.findings.length));
const ordinary = json('accessibility');
assert.ok(ordinary.axe && ordinary.browser);
assert.equal(ordinary.checks.length, 92);
assert.equal(ordinary.surfaces.length, 36);
assert.ok(ordinary.surfaces.every((row) => row.pixels > 0 && row.runs > 0 && (row.small || row.large)));
const screens = new Set(ordinary.checks.map((row) => row.width + '/' + row.screen));
assert.equal(screens.size, ordinary.checks.length);
assert.ok(ordinary.checks.every((row) => row.pass > 0 && !row.findings.length));
for (const width of [360, 1440]) {
  assert.ok(screens.has(width + '/corporate-order'));
  for (const theme of ['cs2', 'dota2', 'corporate'])
    for (const route of [
      'home',
      'archive',
      'registration',
      'rules',
      'quota',
      'final',
      'dota',
      'cs2',
      'calendar',
      'login',
      'partners',
      'about',
      'training',
      'results',
      'webmcp',
    ])
      assert.ok(screens.has(width + '/' + theme + '-' + route));
}
const contrast = json('contrast');
assert.deepEqual(contrast.errors, []);
for (const width of [360, 1440])
  for (const theme of ['cs2', 'dota2', 'corporate']) {
    const rows = contrast.states.filter((x) => x.width === width && x.theme === theme);
    assert.ok(rows.some((x) => x.state === 'switch') && rows.some((x) => x.state === 'reload'));
    assert.ok(
      rows.every((x) => x.tabs === 5 && x.activeTabInView && x.overflow <= 1 && x.runs > 0 && x.pixels > 0),
    );
    assert.deepEqual([...new Set(rows.map((x) => x.section))].sort(), [
      'info',
      'matches',
      'participants',
      'playoffs',
      'table',
    ]);
  }
console.log('Verified paired evidence', receipt.version, receipt.revisions);
