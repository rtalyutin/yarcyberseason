import assert from 'node:assert/strict';
import test from 'node:test';
import { catalogInput } from '../scripts/ycs-catalog.mjs';
import { tournaments } from '../src/data/tournaments/index.js';
import { withParticipants } from '../src/api/ycs/registry.js';
import { buildCommunityModel } from '../src/lib/community.js';
import { createWebMcpTools } from '../src/lib/webmcp.js';

test('legacy qualification includes all reviewed table bindings without inferring identity in future imports', () => {
  const id = 'dota2-qual-2026';
  const original = tournaments.find((t) => t.id === id);
  const external = structuredClone(original);
  const legacy = catalogInput(1).events.find((e) => e.tournament.id === id).tournament;
  const rows = legacy.stages[0].groups[0].rows;
  assert.equal(rows.length, 22);
  assert.ok(rows.every((row) => row.teamId));
  assert.equal(rows.find((row) => row.team === 'ВИФК').teamId, 'dota2-main-2026-team-0d249c62');
  for (const [first, second] of [
    ['YGK', 'ЯГК'],
    ['Синергия', 'Синергия ср'],
  ])
    assert.equal(
      rows.find((row) => row.team === first).teamId,
      rows.find((row) => row.team === second).teamId,
    );
  assert.equal(withParticipants({ teams: [], bindings: [] }, [legacy]).teams.length, 20);
  assert.deepEqual(original, external);
  assert.deepEqual(catalogInput(2, [external]).events[0].tournament.stages, original.stages);
});

const registry = {
  teams: ['a', 'b'].map((id) => ({ id, name: id.toUpperCase(), disciplines: ['Dota 2'] })),
  aliases: [
    { id: 'old-a', teamId: 'a' },
    { id: 'old-b', teamId: 'b' },
  ],
  bindings: [
    { tournamentId: 'shown', teamId: 'a', sourceName: 'Legacy A' },
    { tournamentId: 'shown', teamId: 'b', sourceName: 'Removed' },
    { tournamentId: 'hidden', teamId: 'b', sourceName: 'Never shown' },
  ],
};
const event = {
  id: 'shown',
  slug: 'active-event',
  aliases: ['old-slug'],
  title: 'Кубок',
  discipline: 'Мир танков',
  participants: [{ teamId: 'a', displayName: 'Alpha' }],
  stages: [
    {
      id: 'one',
      groups: [{ rows: [{ team: 'Group', teamId: 'g' }] }],
      rounds: [
        {
          matches: [
            { id: 'one', team1Id: 'a', team2Id: 'c', team1: 'Alpha', team2: 'Charlie', status: 'scheduled' },
          ],
        },
      ],
    },
  ],
  results: { placements: [{ team: 'Final', teamId: 'd', position: 1 }] },
};

test('a participant in another season cannot reappear through a removed event or stale static binding', () => {
  const before = structuredClone(registry);
  const none = withParticipants(registry, []);
  for (const key of ['aliases', 'teams', 'bindings']) assert.deepEqual(none[key], []);
  const result = withParticipants(registry, [event]);
  assert.deepEqual(result.teams.map((t) => t.id).sort(), ['a', 'c', 'd', 'g']);
  assert.deepEqual(result.aliases, [{ id: 'old-a', teamId: 'a' }]);
  assert.ok(result.bindings.some((b) => b.sourceName === 'Legacy A'));
  assert.ok(result.bindings.every((b) => b.teamId !== 'b' && b.tournamentId === 'shown'));
  assert.deepEqual(registry, before);
  const model = buildCommunityModel([event], result);
  assert.equal(model.getTeam('old-a')?.matches.length, 1);
  assert.equal(model.getTeam('d').entries[0].placement, 1);
  assert.equal(model.getTeam('g').entries[0].tournament.id, 'shown');
  assert.equal(model.getTeam('old-b'), null);
});

test('catalog names and logos supersede old static fields, ambiguous text is never a team key', () => {
  const historical = structuredClone(event);
  historical.id = 'earlier';
  historical.dates = { end: '2026-03-01' };
  historical.participants[0].displayName = 'Legacy A';
  historical.participants[0].logo = '/assets/old.png';
  const season = structuredClone(event);
  season.authoritative = true;
  season.dates = { end: '2026-05-01' };
  season.participants = [
    { teamId: 'a', displayName: 'Тёзки' },
    { teamId: 'c', displayName: 'Тёзки' },
  ];
  season.teamLogos = {};
  season.results.placements = [{ position: 1, team: 'Тёзки', teamId: 'c' }];
  season.stages = [
    {
      id: 'final',
      matches: [
        {
          id: 'one',
          team1: 'Тёзки',
          team1Id: 'a',
          team2: 'Тёзки',
          team2Id: 'c',
          authoritative: true,
          status: 'scheduled',
        },
        {
          id: 'two',
          team1: 'Тёзки',
          team1Id: null,
          team2: 'Тёзки',
          team2Id: 'c',
          authoritative: true,
          status: 'scheduled',
        },
      ],
    },
  ];
  for (const events of [
    [historical, season],
    [season, historical],
  ]) {
    const current = withParticipants(registry, events);
    const community = buildCommunityModel(events, current);
    const team = community.getTeam('old-a');
    assert.equal(team.name, 'Тёзки');
    assert.equal(team.logo, undefined);
    assert.deepEqual(team.disciplines, ['Мир танков']);
    assert.equal(community.resolveTeam('shown', 'Тёзки'), null);
    assert.equal(community.matches.get('shown/two').team1Id, null);
    assert.equal(team.entries.find((e) => e.tournament.id === 'shown').placement, null);
    assert.equal(community.getTeam('c').entries.find((e) => e.tournament.id === 'shown').placement, 1);
  }
});

test('the six public tools expose the current revision, discipline and slug, and refuse a detached read', async () => {
  let current = true;
  const tournaments = [event];
  const community = buildCommunityModel(tournaments, withParticipants(registry, tournaments));
  const snapshot = { freshness: 'current', catalogRevision: 3, generatedAt: '2026-12-12T10:00:00Z' };
  const tools = createWebMcpTools({
    tournaments,
    community,
    dataVersion: 'c'.repeat(64),
    snapshot,
    current: () => current,
  });
  const all = await tools
    .find((t) => t.name === 'ycs_list_matches')
    .execute({ tournamentId: 'old-slug', discipline: 'Мир танков' });
  assert.equal(all.ok, true);
  assert.equal(all.total, 1);
  assert.equal(all.catalogRevision, 3);
  assert.equal(all.freshness, 'current');
  assert.equal(all.generatedAt, snapshot.generatedAt);
  current = false;
  for (const tool of tools) {
    const value = await tool.execute({});
    assert.equal(value.ok, false);
    assert.equal(value.error.code, 'SOURCE_CHANGED');
    assert.ok(!JSON.stringify(value).includes('Charlie'));
  }
});
