import test from 'node:test';
import assert from 'node:assert/strict';
import { showcase, hallPath, hallQuery } from '../src/lib/hall.js';
import { readFilters } from '../src/lib/public-search.js';
import { communityRoute } from '../src/lib/community-routes.js';

test('HOF • curated lead, timeline independent of display order, scoped sections and unavailable direct URL', () => {
  const first = {
    id: 'a',
    kind: 'champion',
    date: '2026-03-22',
    disciplineId: 'dota2',
    seasonId: 'winter',
    position: 0,
  };
  const second = { ...first, id: 'b', kind: 'story', date: '2026-05-22', position: 1 };
  const third = { ...first, id: 'c', kind: 'quote', disciplineId: 'cs2', position: 2 };
  const all = [first, second, third];
  const view = showcase(all, hallQuery);
  assert.equal(view.featured, first);
  assert.deepEqual(view.timeline, [second, first, third]);
  assert.deepEqual(
    view.options.map(([id]) => id),
    ['champions', 'voices'],
  );
  const url = new URL(
    hallPath(second.id, { section: 'voices', season: 'winter', discipline: 'dota2', private: 'x' }),
    'https://example.org/',
  );
  assert.equal(communityRoute(url.pathname).path, '/hall-of-fame');
  assert.ok(!url.href.includes('private'));
  assert.equal(showcase(all, readFilters(url.search, hallQuery)).featured, second);
  assert.equal(showcase([first, third], { story: 'b' }).featured, undefined);
  assert.equal(showcase([], { story: 'unavailable' }).options.length, 0);
  assert.deepEqual(all, [first, second, third]);
});
