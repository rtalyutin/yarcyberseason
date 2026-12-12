import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync, readdirSync } from 'node:fs';
import { buildCommunityModel } from '../src/lib/community.js';
import { createWebMcpTools } from '../src/lib/webmcp.js';
import { attachWebMcp } from '../src/lib/webmcp-registration.js';
import rosters from '../src/data/rosters.js';

const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const tournaments = readdirSync(new URL('../src/data/tournaments/', import.meta.url)).filter((name) => name.endsWith('.json')).map((name) => read('../src/data/tournaments/' + name));
const registry = read('../src/data/teams.json');
const community = buildCommunityModel(tournaments, registry, rosters);
const dataVersion = 'fixture-version';
const buildGeneratedAt = '2026-09-24T10:30:00.000Z';
const tools = createWebMcpTools({ tournaments, community, dataVersion, buildGeneratedAt });
const call = (name, args) => tools.find((tool) => tool.name === name).execute(args);
const tick = () => new Promise((resolve) => setImmediate(resolve));

test('all six tools read the shared snapshot and reject writes/invalid input', async () => {
  assert.equal(tools.length, 6);
  for (const tool of tools) {
    assert.equal(tool.annotations.readOnlyHint, true);
    for (const args of [null, [], 'text', { unknown: 1 }, JSON.parse('{"__proto__":{}}')]) {
      const result = await tool.execute(args);
      assert.equal(result.ok, false, tool.name);
      assert.equal(result.error.code, 'INVALID_ARGUMENT');
      assert.equal(result.dataVersion, dataVersion);
      assert.equal(result.buildGeneratedAt, buildGeneratedAt);
    }
  }
  for (const args of [{ limit: 101 }, { limit: 0 }, { offset: -1 }, { offset: 0.2 }, { query: ' ' }, { discipline: 'CS2' }]) assert.equal((await call('ycs_list_matches', args)).ok, false);
  assert.equal((await call('ycs_get_match', {})).error.code, 'INVALID_ARGUMENT');
  assert.equal((await call('ycs_list_matches', { teamId: 'missing' })).error.code, 'NOT_FOUND');
});

test('every public match is reachable once through pagination and detailed read', async () => {
  const keys = [], list = [];
  let offset = 0;
  do {
    const result = await call('ycs_list_matches', { limit: 17, offset });
    assert.equal(result.ok, true); assert.equal(result.total, community.matches.size);
    list.push(...result.items); keys.push(...result.items.map((match) => match.key));
    offset = result.nextOffset;
  } while (offset !== null);
  assert.equal(new Set(keys).size, community.matches.size);
  assert.deepEqual(keys, [...community.matches.keys()]);
  for (const match of list) assert.deepEqual((await call('ycs_get_match', { tournamentId: match.tournamentId, matchId: match.id })).match, match);
  const beyond = await call('ycs_list_matches', { offset: 100000 });
  assert.deepEqual(beyond.items, []); assert.equal(beyond.nextOffset, null);
});

test('confirmed final, unknown scores, yearless dates and published Swiss rounds keep their meaning', async () => {
  const final = (await call('ycs_get_match', { tournamentId: 'cs2-august-2026', matchId: 'cs2-aug-grand-final' })).match;
  assert.deepEqual(final.result.series, [2, 3]); assert.deepEqual(final.result.maps, []);
  const unknown = (await call('ycs_get_match', { tournamentId: 'dota2-main-2026', matchId: 'dota-main-group-16' })).match;
  assert.deepEqual(unknown.result.sourceScore, [1, 1]); assert.equal(unknown.result.score, null); assert.equal(unknown.resultConfirmed, false);
  const qual = await call('ycs_list_matches', { tournamentId: 'dota2-qual-2026' });
  assert.ok(qual.items.length);
  assert.ok(qual.items.every((match) => !match.scheduledAt && !match.date));
  const upcoming = await call('ycs_list_matches', { tournamentId: 'dota2-autumn-2026' });
  assert.equal(upcoming.total, 47);
  assert.equal(upcoming.items.filter((match) => match.result.confirmed).length, 47);
  assert.deepEqual(upcoming.items.find((m)=>m.id==='final-1').result.score,[3,0]);
  const opening = upcoming.items.find((match) => match.id === 'dota-autumn-swiss-r1-04');
  assert.deepEqual(opening.result.score, [1, 0]);
  assert.equal(opening.date, '2026-10-09');
  assert.equal(opening.scheduledAt, '2026-10-09T20:30:00+03:00');
  assert.deepEqual(opening.broadcastLinks, { twitch: 'https://www.twitch.tv/yarcyberseason', vk: 'https://vk.com/yarcyberseason' });
  assert.equal(Object.hasOwn(opening, 'broadcastUrl'), false);
  const streamIds = [opening.id, 'dota-autumn-swiss-r2-02', 'dota-autumn-swiss-r2-04', 'dota-autumn-swiss-r4-04',
    'dota-autumn-swiss-r5-03', 'upper-1', 'upper-3', 'upper-4'];
  assert.deepEqual(upcoming.items.filter(m=>Object.keys(m.broadcastLinks).length).map(m=>m.id).sort(),[...streamIds].sort());
  assert.equal(upcoming.items.flatMap(m=>Object.values(m.broadcastLinks)).length,9);
  assert.ok(upcoming.items.filter((match) => !streamIds.includes(match.id)).every((match) => Object.keys(match.broadcastLinks).length === 0));
  assert.equal(upcoming.items.filter((match) => match.status === 'scheduled').length, 0);
  const scheduled = await call('ycs_list_matches', { tournamentId: 'cs2-lce-november-2026' });
  assert.equal(scheduled.items.filter(m=>m.status==='scheduled'&&m.result.score===null).length,13);
  assert.deepEqual(upcoming.items.find((match) => match.id === 'dota-autumn-swiss-r1-03').result.score, [1, 0]);
  assert.deepEqual(upcoming.items.find((match) => match.id === 'dota-autumn-swiss-r1-05').result.score, [0, 1]);
  const psb = upcoming.items.find((match) => match.id === 'dota-autumn-swiss-r1-01');
  assert.equal(psb.scheduledAt, '2026-10-10T17:00:00+03:00');
  assert.equal(psb.time, '17:00');
  assert.deepEqual(psb.result.score, [0, 1]);
  const roundTwo = upcoming.items.filter((match) => match.id.startsWith('dota-autumn-swiss-r2-'));
  assert.equal(roundTwo.length, 8);
  assert.deepEqual(roundTwo[0].result.score, [1, 0]);
  assert.deepEqual([roundTwo[0].team1, roundTwo[0].team2], ['Aegis Guardians', 'strela team']);
  assert.ok(roundTwo.every((match) => match.result.confirmed));
  assert.deepEqual(roundTwo.slice(1, 7).map((match) => [match.team1, match.team2]), [
    ['WAYPROD.', 'Team Leto'], ['TEAM SPERMINT', 'Team Borisogleb'], ['Mi Ne Pushim!', 'Parallax Team'],
    ['psb_bank', 'ARB Esports'], ['Vnext', 'Easy Gaming'], ['liqa sto', 'Fummo'],
  ]);
  assert.equal(roundTwo[1].scheduledAt, '2026-10-11T22:00:00+03:00');
  assert.deepEqual(roundTwo[1].broadcastLinks, { twitch: 'https://www.twitch.tv/YarCyberSeason' });
  assert.equal(roundTwo[2].scheduledAt, '2026-10-11T18:00:00+03:00');
  assert.equal(roundTwo[3].scheduledAt, '2026-10-11T19:00:00+03:00');
  assert.deepEqual(roundTwo[3].broadcastLinks, { twitch: 'https://www.twitch.tv/yourapriltears' });
  assert.equal(roundTwo[4].scheduledAt, '2026-10-11T15:00:00+03:00');
  assert.equal(roundTwo[4].date, '2026-10-11');
  assert.equal(roundTwo[4].time, '15:00');
  assert.deepEqual(roundTwo[4].broadcastLinks, {});
  assert.ok(roundTwo.slice(5, 7).every((match) => !match.scheduledAt));
  const technical = roundTwo.find((match) => match.id === 'dota-autumn-swiss-r2-08');
  assert.deepEqual([technical.team1, technical.team2], ['Tech Titans', 'PIVNAYA KEGA']);
  assert.deepEqual(technical.result.score, [1, 0]);
  assert.equal(technical.result.technical, true);
  assert.deepEqual(technical.result.maps, []);
  assert.ok(!technical.scheduledAt);
  const fourth = upcoming.items.filter((match) => match.id.startsWith('dota-autumn-swiss-r4-'));
  assert.equal(fourth.length, 6);
  assert.ok(fourth.every((match) => match.status === 'completed' && match.result.confirmed && match.result.score));
  assert.deepEqual(fourth.map(m=>m.scheduledAt??null), [null,null,null,'2026-10-13T23:00:00+03:00',null,'2026-10-13T17:30:00+03:00']);
  assert.ok(fourth.filter(m=>!m.scheduledAt).every(m=>!m.time&&m.date==='13–14 октября'));
  assert.deepEqual(fourth.find((match) => match.id === 'dota-autumn-swiss-r4-04').broadcastLinks, { twitch: 'https://www.twitch.tv/YarCyberSeason' });
  const autumn = (await call('ycs_get_tournament', { tournamentId: 'dota2-autumn-2026' })).tournament;
  assert.equal(autumn.registration.status, 'closed'); assert.equal(autumn.participants.length, 16);
});

test('aliases, historical names and disciplines resolve without duplicate teams', async () => {
  const found = await call('ycs_list_teams', { query: 'rsatU' });
  assert.equal(found.items.length, 1); assert.equal(found.items[0].name, 'bobr1ki');
  const byName = await call('ycs_list_matches', { query: 'RSATU' });
  assert.ok(byName.items.length); assert.ok(byName.items.every((match) => [match.team1Id, match.team2Id].includes(found.items[0].id)));
  for (const alias of registry.aliases) {
    const legacy = await call('ycs_get_team', { teamId: alias.id });
    const canonical = await call('ycs_get_team', { teamId: alias.teamId });
    assert.deepEqual(legacy, canonical);
  }
  const cs2 = await call('ycs_list_teams', { discipline: 'Counter-Strike 2', limit: 100 });
  assert.ok(cs2.items.every((team) => team.disciplines.includes('Counter-Strike 2')));
  assert.equal(new Set(cs2.items.map((team) => team.id)).size, cs2.total);
});

test('team rosters stay attached to their published tournament and URLs use the main domain', async () => {
  const result = await call('ycs_get_team', { teamId: 'cs2-august-2026-pivnaya-kega' });
  assert.equal(result.ok, true);
  assert.equal(result.buildGeneratedAt, buildGeneratedAt);
  assert.equal(result.team.url, '/teams/cs2-august-2026-pivnaya-kega');
  assert.equal(result.team.absoluteUrl, 'https://xn--90aiaibl0ahlel5n.xn--p1ai/teams/cs2-august-2026-pivnaya-kega');
  assert.equal(Object.hasOwn(result.team, 'rosterStatus'), false);

  const autumn = result.team.entries.find((entry) => entry.tournament.id === 'dota2-autumn-2026');
  assert.equal(autumn.rosterStatus, 'published');
  assert.equal(autumn.roster.members.length, 5);
  assert.ok(autumn.roster.members.every((member) => Object.keys(member).sort().join(',') === 'name,role'));
  assert.equal(autumn.roster.pageUrl, result.team.absoluteUrl);
  assert.equal(Object.hasOwn(autumn.roster, 'sourceUrl'), false);

  const cs2 = result.team.entries.find((entry) => entry.tournament.discipline === 'Counter-Strike 2');
  assert.ok(cs2);
  assert.equal(cs2.rosterStatus, 'unknown');
  assert.equal(Object.hasOwn(cs2, 'roster'), false);

  const tournament = (await call('ycs_get_tournament', { tournamentId: 'dota2-autumn-2026' })).tournament;
  assert.equal(tournament.url, '/tournaments/dota2-autumn-2026');
  assert.equal(tournament.absoluteUrl, 'https://xn--90aiaibl0ahlel5n.xn--p1ai/tournaments/dota2-autumn-2026');
  const match = (await call('ycs_get_match', { tournamentId: 'cs2-august-2026', matchId: 'cs2-aug-grand-final' })).match;
  assert.equal(match.url, '/tournaments/cs2-august-2026/matches/cs2-aug-grand-final');
  assert.equal(match.absoluteUrl, `https://xn--90aiaibl0ahlel5n.xn--p1ai${match.url}`);
  assert.doesNotMatch(JSON.stringify(result), /dateOfBirth|birthDate|email|phone|steamId|telegramId/i);
});

test('callers cannot mutate the source through nested response objects', async () => {
  const before = JSON.stringify({ tournaments, registry, matches: [...community.matches], teams: [...community.teams] });
  const response = await call('ycs_get_tournament', { tournamentId: 'dota2-autumn-2026' });
  response.tournament.participants[0].displayName = 'Changed';
  response.tournament.stages[0].rules.length = 0;
  const detail = await call('ycs_get_team', { teamId: registry.teams[0].id });
  detail.team.disciplines.push('Changed');
  assert.equal(JSON.stringify({ tournaments, registry, matches: [...community.matches], teams: [...community.teams] }), before);
});

test('published context and source attribution remain attached to every match', async () => {
  for (const source of community.matches.values()) {
    const { match } = await call('ycs_get_match', { tournamentId: source.tournamentId, matchId: source.id });
    for (const field of ['note', 'roundRecord', 'sourceLabel', 'seed1', 'seed2']) assert.deepEqual(match[field], source[field], `${source.key}.${field}`);
  }
});

test('unpublished matches are absent from lists, detail, and tournament stage references', async () => {
  const fixture = [{ id: 'fixture', slug: 'fixture', title: 'Fixture', stages: [{ id: 'stage', rounds: [{ label: 'Round', matches: [{ id: 'secret', team1: 'A', team2: 'B', published: false }] }] }] }];
  const readers = createWebMcpTools({ tournaments: fixture, community: buildCommunityModel(fixture, { teams: [], bindings: [] }), dataVersion, buildGeneratedAt });
  const readTool = (name, args) => readers.find((tool) => tool.name === name).execute(args);
  assert.equal((await readTool('ycs_list_matches', {})).total, 0);
  assert.equal((await readTool('ycs_get_match', { tournamentId: 'fixture', matchId: 'secret' })).error.code, 'NOT_FOUND');
  assert.ok(!JSON.stringify(await readTool('ycs_get_tournament', { tournamentId: 'fixture' })).includes('secret'));
});

test('unsupported browser keeps the ordinary page usable', () => {
  const states = [];
  const detach = attachWebMcp(undefined, tools, (state) => states.push(state));
  assert.deepEqual(states, [{ state: 'unsupported', count: 0 }]); detach();
});

test('StrictMode async registration is serialized and unmount removes all tools', async () => {
  const active = new Map();
  let firstResolve;
  let first = true;
  const context = {
    async registerTool(tool, { signal }) {
      if (first) { first = false; await new Promise((resolve) => { firstResolve = resolve; }); }
      signal.throwIfAborted();
      assert.ok(!active.has(tool.name), 'duplicate registration'); active.set(tool.name, tool);
      signal.addEventListener('abort', () => active.delete(tool.name), { once: true });
    },
  };
  const statesA = [], statesB = [];
  const detachA = attachWebMcp(context, tools, (state) => statesA.push(state));
  await tick(); detachA();
  const detachB = attachWebMcp(context, tools, (state) => statesB.push(state));
  firstResolve(); await tick();
  assert.equal(active.size, 6); assert.equal(statesB.at(-1).state, 'ready');
  assert.ok(!statesA.some((state) => state.state === 'ready'));
  detachB(); await tick(); assert.equal(active.size, 0);
});

test('partial registration failure rolls back tools and reports the failure', async () => {
  const active = new Set(), states = [];
  const context = {
    registerTool(tool, { signal }) {
      if (active.size) throw new Error('Unavailable');
      active.add(tool.name);
      signal.addEventListener('abort', () => active.delete(tool.name), { once: true });
    },
  };
  const detach = attachWebMcp(context, tools, (state) => states.push(state));
  await tick(); assert.equal(active.size, 0); assert.equal(states.at(-1).state, 'error');
  detach(); await tick();
});
