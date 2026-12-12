import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { buildCommunityModel, exactStart, validateCommunity, teamForDiscipline, teamSummary, upcomingMatches } from '../src/lib/community.js';
import { getTournamentModel, resolveTournamentView, participantCount } from '../src/lib/tournament.js';
const read = (path) => JSON.parse(fs.readFileSync(new URL(path, import.meta.url), 'utf8'));
const registry = read('../src/data/teams.json');
// This suite checks the entry list at the announcement of R4, before the six results.
const tournaments = fs.readdirSync(new URL('../src/data/tournaments/', import.meta.url)).filter((p) => p.endsWith('.json'))
  .map((p) => read(p === 'dota2-autumn-2026.json' ? './fixtures/season/dota-swiss-4.json' : `../src/data/tournaments/${p}`));
const dota = tournaments.find((t) => t.id === 'dota2-autumn-2026');
const model = buildCommunityModel(tournaments, registry);

test('replacement keeps sixteen current participants and the first Swiss round', () => {
  assert.deepEqual(dota.participants.map((p) => p.displayName), ['Vnext', 'Aegis Guardians', 'Mi Ne Pushim!', 'strela team', 'WAYPROD.', 'Fummo', 'TEAM SPERMINT', 'ARB Esports', 'PIVNAYA KEGA', 'Tech Titans', 'Easy Gaming', 'Team Borisogleb', 'Parallax Team', 'liqa sto', 'psb_bank', 'Team Leto']);
  assert.equal(registry.bindings.some((item) => item.tournamentId === dota.id && item.teamId === 'dota2-autumn-2026-leto-jr'), false);
  assert.ok(registry.teams.some((item) => item.id === 'dota2-autumn-2026-leto-jr'));
  assert.equal(participantCount(dota), 16);
  assert.equal(dota.registration.status, 'closed');
  assert.equal(dota.status, 'upcoming');
  assert.equal(getTournamentModel(dota).matches.length, 30);
  assert.ok(dota.participants.every((p) => !('seed' in p)));
  assert.deepEqual(validateCommunity(tournaments, registry), []);
  const view = getTournamentModel(dota);
  assert.equal(resolveTournamentView(view, '?section=participants').section, 'participants');
  assert.equal(resolveTournamentView(view, '', '#participants').section, 'participants');
});

test('first round pairs every registered team once, with Borisogleb–ARB on October 9', () => {
  const matches = dota.stages.find((stage) => stage.id === 'swiss').rounds[0].matches;
  assert.deepEqual(matches.map((match) => [match.team1, match.team2]), [
    ['psb_bank', 'Parallax Team'], ['Easy Gaming', 'Team Leto'],
    ['Aegis Guardians', 'Tech Titans'], ['Team Borisogleb', 'ARB Esports'],
    ['liqa sto', 'strela team'], ['TEAM SPERMINT', 'PIVNAYA KEGA'],
    ['Mi Ne Pushim!', 'Vnext'], ['WAYPROD.', 'Fummo'],
  ]);
  assert.deepEqual(matches.map((match) => [match.seed1, match.seed2]), Array.from({ length: 8 }, (_, i) => [i + 1, i + 9]));
  assert.deepEqual(new Set(matches.flatMap((match) => [match.team1Id, match.team2Id])), new Set(dota.participants.map((participant) => participant.teamId)));
  assert.ok(matches.filter((match) => match.id !== 'dota-autumn-swiss-r1-04').every((match) => match.date === '2026-10-10'));
  for (const match of matches) {
    if (match.time || match.scheduledAt) {
      assert.ok(exactStart(match.scheduledAt), `${match.id}: published start must include a valid timezone`);
      const start = new Date(match.scheduledAt);
      assert.equal(new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Moscow' }).format(start), match.date);
      assert.equal(new Intl.DateTimeFormat('ru-RU', { timeZone: 'Europe/Moscow', hour: '2-digit', minute: '2-digit' }).format(start), match.time);
    }
  }
  assert.equal(matches.find((match) => match.id === 'dota-autumn-swiss-r1-01').time, '17:00');
  assert.equal(matches[3].date, '2026-10-09');
  assert.equal(matches[3].scheduledAt, '2026-10-09T20:30:00+03:00');
  assert.ok(matches.every((match) => match.bestOf === 'BO1' && match.resultConfirmed && ['completed', 'walkover'].includes(match.status)));
  assert.deepEqual(matches[3].broadcastLinks, { twitch: 'https://www.twitch.tv/yarcyberseason', vk: 'https://vk.com/yarcyberseason' });
  assert.deepEqual(matches[3].casters.map((caster) => caster.name), ['@queleez']);
  assert.ok(matches.filter((match) => match.id !== 'dota-autumn-swiss-r1-04').every((match) => !match.broadcastLinks));
});

test('Dota entries reuse CS identities without inheriting CS results', () => {
  for (const [name, id] of [['PIVNAYA KEGA', 'pivnaya-kega'], ['psb_bank', 'psb-bank']]) {
    const team = model.resolveTeam(dota.id, name);
    assert.equal(team.id, `cs2-august-2026-${id}`);
    const section = teamForDiscipline(team, 'Dota 2');
    assert.equal(section.entries.length, 1);
    assert.equal(section.entries[0].status, 'registered');
    assert.equal(section.matches.length, name === 'PIVNAYA KEGA' ? 3 : 4);
    assert.equal(teamSummary(section).wins, 0);
    assert.equal(teamSummary(section).technical, name === 'PIVNAYA KEGA' ? 2 : 1);
    assert.deepEqual(upcomingMatches(section).map((match) => match.id),
      name === 'PIVNAYA KEGA' ? [] : ['dota-autumn-swiss-r4-05']);
  }
  assert.equal(model.resolveTeam(dota.id, 'РГАТУ'), null);
  assert.equal(model.getTeam('cs2-august-2026-bobr1ki').entries.some((e) => e.tournament.id === dota.id), false);
  const kega = teamForDiscipline(model.getTeam('cs2-august-2026-pivnaya-kega'), 'Counter-Strike 2');
  const { opponents, ...score } = teamSummary(kega);
  assert.deepEqual(score, { wins: 7, losses: 2, draws: 0, technical: 1 });
  assert.equal(kega.entries[0].placement, 1);
});

test('fourth round pairs every remaining team once within its record on October13, without rematches or invented times', () => {
  const rounds = dota.stages.find((stage) => stage.id === 'swiss').rounds;
  const prior = rounds.slice(0, 3).flatMap((round) => round.matches);
  assert.equal(prior.length, 24);
  assert.ok(prior.every((match) => match.resultConfirmed === true && ['completed', 'walkover'].includes(match.status)));
  const records = new Map(dota.participants.map((participant) => [participant.teamId, { won: 0, lost: 0 }]));
  const pairKey = (match) => [match.team1Id, match.team2Id].sort().join('/');
  for (const match of prior) {
    assert.notEqual(match.score1, match.score2);
    records.get(match.score1 > match.score2 ? match.team1Id : match.team2Id).won++;
    records.get(match.score1 > match.score2 ? match.team2Id : match.team1Id).lost++;
  }
  const active = [...records].filter(([, record]) => record.won < 3 && record.lost < 3).map(([teamId]) => teamId);
  assert.equal(active.length, 12);
  const fourth = rounds.find((round) => round.id === 'round-4').matches;
  assert.deepEqual(fourth.map((match) => [match.team1, match.team2, match.bestOf]), [
    ['Mi Ne Pushim!', 'Easy Gaming', 'BO1'], ['ARB Esports', 'Fummo', 'BO1'],
    ['Team Borisogleb', 'WAYPROD.', 'BO1'], ['Vnext', 'strela team', 'BO3'],
    ['TEAM SPERMINT', 'psb_bank', 'BO3'], ['Tech Titans', 'Parallax Team', 'BO3'],
  ]);
  const assigned = fourth.flatMap((match) => [match.team1Id, match.team2Id]);
  assert.equal(assigned.length, 12);
  assert.deepEqual(new Set(assigned), new Set(active));
  const priorPairs = new Set(prior.map(pairKey));
  for (const match of fourth) {
    const first = records.get(match.team1Id), second = records.get(match.team2Id);
    assert.equal(first.lost, second.lost);
    assert.equal(match.bestOf, first.lost === 2 ? 'BO3' : 'BO1');
    assert.equal(priorPairs.has(pairKey(match)), false);
    assert.equal(match.status, 'scheduled');
    assert.equal(match.date, '2026-10-13');
    assert.equal(match.note, 'Время начала матча уточняется.');
    for (const key of ['dateDisplay', 'scheduledAt', 'time', 'resultConfirmed', 'score1', 'score2', 'maps']) {
      assert.equal(Object.hasOwn(match, key), false, `${match.id}.${key}`);
    }
  }
});

test('discipline filter separates both played and upcoming games against a shared opponent', () => {
  const result = { confirmed: true, known: true, score: [1, 0], winnerSide: 1 };
  const team = { id: 'a', entries: [], matches: [
    { id: 'cs', discipline: 'Counter-Strike 2', status: 'completed', team1Id: 'a', team2Id: 'b', result },
    { id: 'dota', discipline: 'Dota 2', status: 'completed', team1Id: 'b', team2Id: 'a', result },
    { id: 'next-cs', discipline: 'Counter-Strike 2', status: 'scheduled', result: {} },
    { id: 'next-dota', discipline: 'Dota 2', status: 'scheduled', result: {} },
  ] };
  const d = teamForDiscipline(team, 'Dota 2');
  assert.equal(teamSummary(d).wins, 0);
  assert.equal(teamSummary(d).losses, 1);
  assert.equal(teamSummary(d).opponents[0].matches.length, 1);
  assert.deepEqual(upcomingMatches(d).map((m) => m.id), ['next-dota']);
});

test('invalid participation and disciplines block the build; aliases do not duplicate entries', () => {
  for (const mutate of [
    (t) => t.participants.push(t.participants[0]),
    (t) => { t.participants[0].teamId = 'missing'; },
    (t) => { t.participants[0].displayName = 'unbound'; },
    (t) => { t.registration.capacity = 17; },
  ]) {
    const next = structuredClone(tournaments); mutate(next.find((t) => t.id === dota.id));
    assert.ok(validateCommunity(next, registry).length);
  }
  const bad = structuredClone(registry);
  bad.teams.find((t) => t.id === 'cs2-august-2026-pivnaya-kega').disciplines = ['Counter-Strike 2'];
  assert.ok(validateCommunity(tournaments, bad).some((e) => e.includes('Invalid binding')));
  const aliases = structuredClone(registry);
  aliases.bindings.push({ tournamentId: dota.id, sourceName: 'KEGA', teamId: 'cs2-august-2026-pivnaya-kega' });
  const team = buildCommunityModel(tournaments, aliases).getTeam('cs2-august-2026-pivnaya-kega');
  assert.equal(team.entries.length, 2);
  assert.equal(participantCount(dota), 16);
});
