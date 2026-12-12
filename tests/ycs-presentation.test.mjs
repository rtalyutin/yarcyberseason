import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { pageAssets, pageHead } from '../scripts/ycs-page-assets.mjs';
import { standardTextFaces } from '../scripts/ycs-fonts.mjs';
import manifest from '../scripts/ycs-fonts.json' with { type: 'json' };

test('SSG • dependency styles precede theme overrides and private routes are split from home', () => {
  const part = (name, imports = []) => ({
    type: 'chunk',
    fileName: 'assets/' + name + '.js',
    name,
    imports: imports.map((name) => 'assets/' + name + '.js'),
    viteMetadata: { importedCss: new Set(['assets/' + name + '.css']) },
  });
  const pages = pageAssets([
    { type: 'asset', name: 'styles.css', fileName: 'assets/global.css' },
    { ...part('index'), isEntry: true },
    part('shared', ['index']),
    part('App', ['shared']),
    part('OrganizerPage', ['App', 'shared']),
    part('MatchCenterPage', ['App']),
    part('DotaMatchPage', ['App', 'MatchCenterPage']),
    part('TournamentOrder', ['App']),
  ]);
  const home = pageHead(pages, '/');
  assert.doesNotMatch(home, /index|OrganizerPage|TournamentOrder|MatchCenterPage|DotaMatchPage/);
  assert.match(home, /shared\.css[^]*App\.css[^]*global\.css/);
  for (const path of ['/org', '/orgs']) {
    const org = pageHead(pages, path);
    assert.equal(org.split('shared.css').length, 2);
    assert.match(org, /OrganizerPage\.css/);
    assert.match(org, /OrganizerPage\.js/);
  }
  assert.match(pageHead(pages, '/corporate'), /TournamentOrder\.css/);
  assert.match(
    pageHead(pages, '/tournaments/a/matches/m', () => ({ discipline: 'Dota 2' })),
    /MatchCenterPage\.css[^]*DotaMatchPage\.js/,
  );
  assert.doesNotMatch(
    pageHead(pages, '/tournaments/a/matches/m', () => ({ discipline: 'Counter-Strike 2' })),
    /DotaMatchPage/,
  );
  assert.throws(() => pageHead({ App: { scripts: ['https://example.org/a.js'] } }, '/'));
});

test('UX • both the original and the reduced first-use fonts are checked against the source inventory', async () => {
  assert.equal(standardTextFaces().postcssPlugin, 'ycs-standard-text-faces');
  const read = (path) => readFile(new URL('../public/assets/fonts/' + path, import.meta.url));
  for (const [file, info] of Object.entries(manifest.files)) {
    const small = await read('text/' + file);
    assert.equal(small.subarray(0, 4).toString(), 'wOF2');
    assert.ok(small.length < (await read(file)).length);
    assert.ok(info.characters > 150);
  }
  for (const license of ['LICENSE-DejaVu.txt', 'RobotoCondensed-OFL.txt'])
    assert.match(String(await read(license)), /Copyright/);
});
