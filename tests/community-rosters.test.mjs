import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { buildCommunityModel, teamForDiscipline } from '../src/lib/community.js';
import { validatePublicRosters } from '../src/lib/rosters.js';

const read = (path) => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'));
const registry = read('src/data/teams.json');
const historicalRosters = read('src/data/team-rosters.json');
const currentRosters = read('src/data/team-rosters-autumn-2026.json');
const rosters = { schemaVersion: 1, sources: [...historicalRosters.sources, ...currentRosters.sources], records: [...historicalRosters.records, ...currentRosters.records] };
const tournaments = readdirSync(new URL('../src/data/tournaments/', import.meta.url)).filter((file) => file.endsWith('.json')).map((file) => read(`src/data/tournaments/${file}`));
const model = buildCommunityModel(tournaments, registry, rosters);
const rosterAt = (id, tournamentId) => model.getTeam(id).entries.find((entry) => entry.tournament.id === tournamentId)?.roster;

test('public archive has provenance and keeps each roster within its source tournament', () => {
  assert.deepEqual(validatePublicRosters(tournaments, registry, rosters), []);
  const league = rosters.records.filter(r => r.tournamentId === 'cs2-lce-november-2026');
  const previous = rosters.records.filter(r => !league.includes(r));
  const size = records => records.reduce((total, record) => total + record.members.length, 0);
  assert.deepEqual([previous.length, size(previous)], [41, 217]);
  assert.deepEqual([league.length, size(league)], [5, 28]);
  assert.deepEqual([rosters.records.length, size(rosters.records)], [46, 245]);
  assert.equal(rosters.records.filter((record) => record.tournamentId === 'dota2-qual-2026').length, 14);
  assert.equal(rosters.records.filter((record) => record.tournamentId === 'cs2-february-2026').length, 11);
  for (const team of model.teams.values()) for (const entry of team.entries) {
    const sourceRecord = rosters.records.find((record) => record.teamId === team.id && record.tournamentId === entry.tournament.id);
    assert.deepEqual(entry.roster?.members ?? null, sourceRecord?.members ?? null);
    if (entry.roster) assert.ok(entry.roster.source.url.startsWith('https://'));
  }
});

test('merged team aliases retain historical rosters without inheriting them in later events', () => {
  const team = model.getTeam('dota2-main-2026-mi-ne-pushim');
  assert.equal(model.getTeam('dota2-qual-2026-mi-ne-pushim'), team);
  assert.equal(rosterAt(team.id, 'dota2-qual-2026').members[0].name, 'Кирилл «Ucomion» Олешков');
  assert.equal(rosterAt(team.id, 'dota2-main-2026'), null);
  assert.equal(rosterAt(team.id, 'dota2-autumn-2026').members.filter((member) => member.role === 'Игрок').length, 5);
  assert.equal(rosterAt(team.id, 'dota2-autumn-2026').members.filter((member) => member.role === 'Запасной игрок').length, 2);
  const cipher = model.getTeam('cs2-august-2026-cipher');
  assert.equal(rosterAt(cipher.id, 'cs2-february-2026').members[0].name, 'Евгений «frost1klq»');
  assert.equal(rosterAt(cipher.id, 'cs2-august-2026'), null);
  assert.equal(rosterAt('cs2-february-2026-fist-beer', 'cs2-february-2026'), null);
  assert.equal(rosterAt('cs2-february-2026-fist-beer-960854', 'cs2-february-2026').members[0].name, '[将] ZAN');
  assert.equal(rosterAt('cs2-february-2026-ligachad', 'cs2-february-2026').members[2].role, 'Замена');
});

test('new autumn submissions keep Mi Ne Pushim substitutes and Strela reserve scoped to the autumn tournament', () => {
  const miNe = rosterAt('dota2-main-2026-mi-ne-pushim', 'dota2-autumn-2026');
  assert.deepEqual(miNe.members.filter((member) => member.role === 'Запасной игрок').map((member) => member.name), [
    'Курганович Денис «Perec_amigo»',
    'Корнеев Станислав «Что такое победа?»',
  ]);
  assert.equal(rosterAt('dota2-autumn-2026-strela-team', 'dota2-autumn-2026').members.length, 6);
  assert.equal(rosterAt('dota2-autumn-2026-strela-team', 'dota2-autumn-2026').members.at(-1).role, 'Запасной игрок');
  assert.equal(rosterAt('dota2-main-2026-mi-ne-pushim', 'dota2-main-2026'), null);
});

test('organizer-confirmed WAYPROD. lineup reuses only the archived players and existing logo', () => {
  const teamId = 'dota2-main-2026-way-prod';
  const previous = rosterAt(teamId, 'dota2-qual-2026');
  const autumn = rosterAt(teamId, 'dota2-autumn-2026');
  assert.deepEqual(autumn.members, previous.members);
  assert.equal(autumn.sourceId, 'wayprod-dota2-autumn-2026-confirmed');
  assert.equal(rosterAt(teamId, 'dota2-main-2026'), null);
  const tournament = tournaments.find((item) => item.id === 'dota2-autumn-2026');
  assert.equal(tournament.teamLogos['WAYPROD.'], registry.teams.find((item) => item.id === teamId).logo);
});

test('autumn applications keep the replacement, roles, logo links and missing Tech Titans nickname honest', () => {
  const tournament = tournaments.find((item) => item.id === 'dota2-autumn-2026');
  assert.equal(rosterAt('dota2-autumn-2026-leto-jr', tournament.id), undefined);
  for (const [id, name, length] of [
    ['dota2-autumn-2026-aegis-guardians', 'Aegis Guardians', 5],
    ['dota2-autumn-2026-parallax-team', 'Parallax Team', 7],
    ['dota2-autumn-2026-easy-gaming', 'Easy Gaming', 7],
    ['dota2-autumn-2026-vnext', 'Vnext', 5],
    ['dota2-autumn-2026-team-leto', 'Team Leto', 5],
    ['dota2-main-2026-tech-titans', 'Tech Titans', 5],
  ]) {
    assert.equal(rosterAt(id, tournament.id).members.length, length);
    assert.equal(tournament.teamLogos[name], registry.teams.find((team) => team.id === id).logo);
  }
  assert.equal(rosterAt('dota2-autumn-2026-parallax-team', tournament.id).members.filter((m) => m.role.startsWith('Запасной')).length, 2);
  assert.equal(tournament.participants.some((p) => p.displayName === 'РГАТУ'), false);
  assert.equal(model.getTeam('cs2-august-2026-bobr1ki').entries.some((e) => e.tournament.id === tournament.id), false);
  const leto = rosterAt('dota2-autumn-2026-team-leto', tournament.id);
  assert.deepEqual(leto.members.map((m) => m.name), [
    'Рожнов Антон «cotsu»', 'Гусев Павел «Alisa»', 'Попов Глеб «popi»',
    'Рощин Дмитрий «darklight»', 'Черных Владислав «Akama»',
  ]);
  assert.equal(leto.members[0].role, 'Позиция 1, капитан');
  assert.ok(leto.members.every((m) => !m.name.includes('Каплан')));
  assert.equal(rosterAt('dota2-autumn-2026-easy-gaming', tournament.id).members.filter((m) => m.role === 'Запасной игрок').length, 2);
  const tech = rosterAt('dota2-main-2026-tech-titans', tournament.id);
  assert.equal(tech.members[0].name, 'Мушенко Алексей «Ryūketsu | 竜血»');
  assert.equal(tech.members[2].name, 'Павлов Арсений');
  assert.notDeepEqual(tech.members, rosterAt('dota2-main-2026-tech-titans', 'dota2-qual-2026').members);
  assert.ok(rosters.records.every((r) => r.members.every((m) => !/\d{2}\.\d{2}\.\d{4}/.test(m.name))));
});

test('one public CS2 lineup cannot populate a shared team’s Dota history', () => {
  const teamId = 'cs2-august-2026-pivnaya-kega';
  const fixture = structuredClone(rosters);
  fixture.records = [{ ...fixture.records.find((record) => record.tournamentId === 'cs2-february-2026'), teamId, tournamentId: 'cs2-august-2026' }];
  const team = buildCommunityModel(tournaments, registry, fixture).getTeam(teamId);
  assert.equal(teamForDiscipline(team, 'Counter-Strike 2').entries.filter((entry) => entry.roster).length, 1);
  assert.ok(teamForDiscipline(team, 'Dota 2').entries.every((entry) => entry.roster === null));
});

test('invalid identities, duplicate snapshots and unapproved fields block the archive', () => {
  const check = (edit) => { const broken = structuredClone(rosters); edit(broken); return validatePublicRosters(tournaments, registry, broken); };
  for (const edit of [
    (data) => { data.records[0].teamId = 'missing'; },
    (data) => { data.records[0].tournamentId = 'cs2-february-2026'; },
    (data) => { data.records.push(structuredClone(data.records[0])); },
    (data) => { data.records[0].sourceId = 'missing'; },
    (data) => { data.records[0].members = []; },
    (data) => { data.records[0].members.push(structuredClone(data.records[0].members[0])); },
    (data) => { data.records[0].members[0].email = 'not-publishable@example.test'; },
    (data) => { data.records[0].members[0].steamId = 'private-registration-field'; },
    (data) => { data.records[0].phone = 'private-registration-field'; },
    (data) => { data.sources[0].url = 'javascript:alert(1)'; },
    (data) => { data.sources[0].retrievedAt = '2026-02-31'; },
  ]) assert.ok(check(edit).length > 0);
});
