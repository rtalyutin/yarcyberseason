import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { searchPublic } from '../src/lib/site-search.js';
import { ceramicPage } from '../src/lib/design-review.js';

test('UX / keyboard search is limited to the public season, with separate scopes even for duplicate IDs', () => {
  const tournaments = ['winter', 'summer'].map((slug, i) => ({
    id: slug,
    slug,
    title: i ? 'Кубок лета' : 'Ледовый кубок',
    discipline: 'Dota 2',
    season: '2026',
  }));
  const matches = new Map(
    tournaments.map((t) => [
      t.id,
      {
        tournamentId: t.id,
        team1: 'Ёлки',
        team2: 'Медведи',
        id: 'final',
        tournamentTitle: t.title,
        roundTitle: 'Финал',
        discipline: t.discipline,
      },
    ]),
  );
  const teams = new Map([
    ['old', { id: 'old', name: 'Не виден', entries: [], matches: [] }],
    [
      'elki',
      {
        id: 'elki',
        name: 'Ёлки',
        entries: [{ displayName: 'Ранее ели', tournament: tournaments[0] }],
        matches: [],
      },
    ],
  ]);
  const find = (text, limit) => searchPublic(text, tournaments, { matches, teams }, limit);
  assert.equal(find('').items.length, 2);
  assert.equal(find('ЕЛКИ').items[0].href, '/teams/elki');
  assert.equal(find('ранее ели').items[0].href, '/teams/elki');
  assert.deepEqual(
    find('медведи ёлки').items.map((s) => s.href),
    ['/tournaments/winter/matches/final', '/tournaments/summer/matches/final'],
  );
  assert.deepEqual(
    find('ЕЛКИ кубок-лета').items.map((s) => s.href),
    ['/tournaments/summer/matches/final'],
  );
  assert.equal(find('не виден').count, 0);
  assert.equal(find('Медведи', 1).items.length, 1);
  assert.equal(find('Медведи', 1).count, 2);
  assert.ok(find('Медведи').items.every((s) => !/[?#]/.test(s.href)));
  assert.equal(ceramicPage('dota2', '/'), false);
});
test('UX / comparison receipts remain tied to the same inputs and actual screenshot bytes', async () => {
  const get = (path) => readFile(new URL('../docs/ycs/ux/' + path, import.meta.url));
  const [before, after] = await Promise.all(
    ['before', 'after'].map(async (name) => JSON.parse(await get('review-' + name + '.json'))),
  );
  assert.equal(before.fixedTime, after.fixedTime);
  assert.equal(before.contentHash, after.contentHash);
  assert.equal(before.tool, after.tool);
  for (const report of [before, after]) {
    assert.equal(new Set(report.checks.map((c) => c.key)).size, 42);
    assert.deepEqual(report.errors, []);
    for (const sample of report.checks) {
      assert.match(
        sample.key,
        /^(?:home|live|directory|calendar|match|dota|stats)-(?:cs2|dota2|corporate)-(?:1440|360)$/,
      );
      assert.equal(
        createHash('sha256')
          .update(await get(report.version + '/' + sample.key + '.jpg'))
          .digest('hex'),
        sample.sha256,
      );
      if (report === after) assert.deepEqual(sample.scoreObstructions, []);
    }
  }
  assert.equal(after.tested.filter((t) => t[2].includes('ESC focus')).length, 16);
});
