import test from 'node:test';
import assert from 'node:assert/strict';
import {
  videoTime,
  asTime,
  visibleVideos,
  facets,
  videoPath,
  videoQuery,
  broadcasts,
} from '../src/lib/video-library.js';
import { readFilters } from '../src/lib/public-search.js';

test('VID • zero and empty ends, interval ceiling, compatible links and unambiguous people', () => {
  assert.equal(videoTime('01:02:03'), 3723);
  assert.equal(videoTime('3723'), 3723);
  assert.equal(asTime(3723), '01:02:03');
  assert.equal(asTime(0), '00:00');
  assert.equal(asTime(null), '');
  assert.equal(videoTime('168:00:00'), 604800);
  for (const illegal of ['', '01:60:03', '-1', '1.2', '168:00:01', '604801', 'NaN'])
    assert.equal(videoTime(illegal), null);
  const clip = {
    id: 'a',
    kind: 'fragment',
    title: 'Заняли базу',
    tournamentId: 'one',
    tournament: 'Кубок',
    disciplineId: 'dota2',
    discipline: 'Dota 2',
    matchId: 'last',
    teams: [{ id: 'home', name: 'Дом' }],
    players: [
      { id: 'xx', name: 'Феникс' },
      { id: 'yy', name: 'Феникс' },
    ],
    casters: [{ name: 'Диктор' }],
  };
  const items = [clip, { ...clip, id: 'b', kind: 'clip', teams: [], players: [], casters: [] }];
  const url = new URL(
    videoPath({ caster: 'Диктор', teamId: 'home', search: 'занЯЛи', unknown: 'internal' }),
    'https://example.org/',
  );
  assert.ok(!url.href.includes('internal'));
  assert.equal(url.hash, '#records');
  assert.equal(visibleVideos(items, readFilters(url.search, videoQuery)).length, 1);
  assert.equal(visibleVideos(items, { playerId: 'xx', teamId: 'home' })[0], clip);
  assert.equal(visibleVideos(items, { playerId: 'yy' }).length, 1);
  assert.equal(visibleVideos(items, { playerId: 'yy', kind: 'clip' }).length, 0);
  assert.equal(visibleVideos(items, { matchId: 'other' }).length, 0);
  assert.deepEqual(facets(items, { teamId: 'home' }).playerId, [
    ['xx', 'Феникс · xx'],
    ['yy', 'Феникс · yy'],
  ]);
});
test('VID • two links are one game, old or undated channels never imply an upcoming broadcast', () => {
  const game = {
    status: 'live',
    broadcast: { live: true, links: [{ href: 'https://vk.com/one' }, { href: 'https://www.twitch.tv/two' }] },
  };
  const scheduled = { ...game, status: 'scheduled', scheduledAt: '2026-03-22T13:00:00Z' };
  const snap = {
    matches: [
      game,
      scheduled,
      { ...scheduled, scheduledAt: null },
      { ...game, status: 'completed' },
      { ...game, broadcast: { ...game.broadcast, live: false } },
    ],
  };
  const active = broadcasts(snap, Date.UTC(2026, 1, 1));
  assert.equal(active.live.length, 1);
  assert.equal(active.live[0].broadcast.links.length, 2);
  assert.deepEqual(active.next, [scheduled]);
  assert.deepEqual(broadcasts(snap, Date.UTC(2026, 11, 1)).next, []);
  assert.deepEqual(broadcasts(null), { live: [], next: [] });
});
