import test from 'node:test';
import assert from 'node:assert/strict';
import { matchPhaseLabel, getTournamentModel } from '../src/lib/tournament.js';
import { flattenMatches, matchKey } from '../src/lib/community.js';
import { getMatchdayModel } from '../src/lib/matchday.js';
import { getNavigationTournament, getSiteNavigation } from '../src/lib/site-navigation.js';
import { calendarFilters, calendarModel, outcomeText } from '../src/lib/season-calendar.js';
import { homeSeason, registrationLink, timeRemaining } from '../src/lib/home-season.js';
import { datedFallback } from '../src/lib/legacy-season.js';
import { readFilters, writeFilters } from '../src/lib/public-search.js';
import { tournaments } from '../src/data/tournaments/index.js';
test('CAL • preserve the tour and group on flat stages, including match cards and matchday', () => {
  const fixtures = new Map(flattenMatches(tournaments).map((m) => [matchKey(m.tournamentId, m.id), m]));
  assert.equal(fixtures.size, 180);
  for (const t of tournaments) {
    for (const game of getTournamentModel(t).matches) {
      const fixture = fixtures.get(matchKey(t.id, game.id));
      for (const field of ['stageId', 'stageTitle', 'roundId', 'roundTitle'])
        assert.equal(fixture[field], game[field], t.id + '/' + game.id + '.' + field);
    }
    for (const game of getMatchdayModel(t).matches) {
      const fixture = fixtures.get(matchKey(t.id, game.id));
      assert.equal(game.roundId, fixture.roundId);
      if (game.stage && game.stageId === 'group-matches') assert.equal(game.roundTitle, game.stage);
    }
  }
  const first = fixtures.get('dota2-main-2026/dota-main-group-01');
  assert.equal(first.roundTitle, 'Тур 1 · Группа A');
  const same = { stageTitle: 'Группа', roundTitle: 'Группа ', bestOf: 'BO3' };
  assert.equal(matchPhaseLabel(same), 'Группа');
  assert.equal(matchPhaseLabel(same, true), 'Группа · BO3');
});
const now = Date.parse('2026-12-12T23:59:00+03:00');
const demo = [
  { id: 'one', disciplineId: 'dota2' },
  { id: 'two', disciplineId: 'cs2' },
];
const match = (tournamentId, id, scheduledAt, state = 'scheduled') => ({
  tournamentId,
  id,
  status: state,
  scheduledAt,
  team1: 'КиберЯр',
  team2: 'Бета',
  result: { confirmed: state === 'completed' },
});
const fixtures = [
  match('one', 'm', '2026-12-12T21:40:00Z'),
  match('two', 'm', '2026-12-12T21:40:00Z'),
  match('one', 'n', '2026-12-12T21:20:00Z'),
  match('one', 'missing', null),
  match('one', 'p', '2026-12-12T20:00:00Z', 'postponed'),
  match('one', 'c', null, 'cancelled'),
  match('one', 'a', '2026-12-12T20:30:00Z', 'completed'),
  match('two', 'b', '2026-12-12T20:45:00Z', 'completed'),
];
test('Q02 • Moscow boundary, duplicate local ID, chronology, no synthetic midnight, all five filters', () => {
  const model = calendarModel(demo, [...fixtures, fixtures[0]], {}, now);
  assert.equal(model.total, 8);
  assert.equal(model.today, '2026-12-12');
  assert.equal(model.future, '2026-12-13');
  const keys = (id) => model.rows.find((s) => s.id === id).rows.map((r) => r.key);
  assert.deepEqual(keys('next'), ['one/n', 'one/m', 'two/m']);
  assert.deepEqual(keys('finished'), ['two/b', 'one/a']);
  assert.deepEqual(keys('pending'), ['one/missing']);
  assert.deepEqual(keys('changes'), ['one/p', 'one/c']);
  assert.equal(model.rows.find((s) => s.id === 'pending').rows[0].at, null);
  const filters = { date: '2026-12-13', game: 'cs2', tournament: 'two', status: 'scheduled', team: 'БЕРя' };
  const clean = writeFilters(calendarFilters, { ...filters, contact: 'not in url' });
  assert.equal(clean.includes('contact'), false);
  assert.deepEqual(readFilters(clean, calendarFilters), filters);
  assert.equal(calendarModel(demo, fixtures, filters, now).total, 1);
  assert.equal(calendarModel(demo, fixtures, { ...filters, team: 'не найдётся' }, now).total, 0);
  assert.equal(calendarModel(demo, fixtures, {}, now + 60000).today, '2026-12-13');
  assert.equal(outcomeText({ status: 'bye' }), 'Проход без игры');
  assert.equal(outcomeText({ outcome: 'double_no_show' }), 'Обоюдная неявка');
});
test('Q02 • global calendar and scoped matchday links, closed stale event, timed registration', () => {
  assert.equal(getSiteNavigation('/about').find((item) => item.label === 'Матчи').href, '/matches');
  assert.equal(getNavigationTournament('/broadcasts'), null);
  for (const t of tournaments)
    assert.ok(
      getSiteNavigation('/tournaments/' + t.slug)
        .find((x) => x.label === 'Матчи')
        .href.startsWith('/tournaments/' + t.slug),
    );
  const lce = tournaments.find((t) => t.id === 'cs2-lce-november-2026');
  const t = tournaments.find((t) => t.id === 'mir-tankov-3x3-2026');
  const after = datedFallback(lce, now);
  assert.equal(after.status, 'archive');
  assert.match(after.statusLabel, /итоги пока недоступны/);
  assert.equal(lce.status, 'upcoming');
  assert.match(registrationLink(t), /^https:\/\/forms.yandex.ru/);
  assert.ok(registrationLink(datedFallback(t, '2027-01-21T23:59:00+03:00')));
  assert.equal(registrationLink(datedFallback(t, '2027-01-22T00:00:00+03:00')), null);
  assert.equal(timeRemaining(null, now), null);
  assert.equal(timeRemaining('2026-12-13T00:01:00+03:00', now), '2 мин');
  const selection = homeSeason(tournaments, null, t, tournaments[1]);
  assert.equal(selection.final.id, 'dota2-autumn-2026');
  assert.equal(selection.intro, t);
});

test('SEA • active fixtures retain confirmed units, omit scores on byes and order exact games before undated slots', async () => {
  const { homeFixtures, publicResult } = await import('../src/lib/home-season.js');
  const bo1 = {
    id: 'decided',
    status: 'completed',
    resultConfirmed: true,
    scoreKind: 'rounds',
    bestOf: 'BO1',
    team1: 'North',
    team2: 'South',
    score1: 13,
    score2: 7,
  };
  const tournament = {
    id: 'cs2',
    discipline: 'Counter-Strike 2',
    stages: [
      {
        id: 'one',
        title: 'Группа',
        matches: [
          { ...bo1, status: 'scheduled', resultConfirmed: false, id: 'missing', date: '2026-12-13' },
          { ...bo1, status: 'postponed', resultConfirmed: false, id: 'change' },
          {
            ...bo1,
            status: 'scheduled',
            resultConfirmed: false,
            id: 'late',
            scheduledAt: '2026-12-13T23:59:00+03:00',
          },
          {
            ...bo1,
            status: 'scheduled',
            resultConfirmed: false,
            id: 'early',
            scheduledAt: '2026-12-13T11:00:00+03:00',
          },
          { ...bo1, status: 'live', resultConfirmed: false, id: 'playing', broadcast: { live: false } },
          { ...bo1, status: 'live', resultConfirmed: false, id: 'broadcast', broadcast: { live: true } },
          bo1,
        ],
      },
    ],
  };
  const selected = homeFixtures(tournament, now);
  assert.deepEqual(
    selected.games.map((m) => m.id),
    ['playing', 'early'],
  );
  assert.equal(selected.last.id, 'decided');
  assert.deepEqual(selected.result, { label: 'Раунды', score: [13, 7] });
  assert.equal(publicResult({ ...bo1, status: 'scheduled', resultConfirmed: false }), null);
  assert.deepEqual(publicResult({ ...bo1, status: 'bye' }), { label: 'Проход без игры', score: null });
  assert.deepEqual(publicResult({ ...bo1, outcome: 'double_no_show' }), {
    label: 'Обоюдная неявка',
    score: null,
  });
  assert.deepEqual(publicResult({ ...bo1, scoreKind: 'series', score1: 2, score2: 0 }), {
    label: 'Счёт серии',
    score: [2, 0],
  });
});

test('SEA • without a priority rule, multiple registration or live options never select an unrelated tournament', async () => {
  const { selectionOf } = await import('../src/api/ycs/projection.js');
  const events = ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map((id) => ({ id, stages: [] }));
  const choices = {
    automatic: false,
    playing: ['c', 'd'],
    registration: ['b', 'a'],
    upcoming: ['e'],
    recent: [],
    completed: ['f', 'g'],
    live: [],
  };
  const result = selectionOf(events, choices);
  assert.equal(result.next, null);
  assert.equal(result.current, null);
  const home = homeSeason(events, result, result.next, result.current);
  assert.equal(home.final, null);
  assert.equal(home.intro, null);
  assert.deepEqual(
    home.notices.map((t) => t.id),
    ['b', 'a', 'c', 'd', 'e'],
  );
  const confirmed = selectionOf(events, { ...choices, automatic: true });
  assert.equal(confirmed.next.id, 'b');
  assert.equal(confirmed.current.id, 'c');
});

test('Q02 • a shared date must represent a real calendar day', () => {
  for (const date of ['2026-02-29', '2026-13-01', '2026-11-31', '2026-2-2', '0000-01-01', 'not-a-date']) {
    const filters = readFilters('?team=Leto&date=' + date, calendarFilters);
    assert.equal(filters.date, '');
    assert.equal(writeFilters(calendarFilters, filters), '?team=Leto');
  }
  assert.equal(readFilters('?date=2028-02-29', calendarFilters).date, '2028-02-29');
});
