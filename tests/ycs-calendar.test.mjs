import test from 'node:test';
import assert from 'node:assert/strict';
import { getNavigationTournament, getSiteNavigation } from '../src/lib/site-navigation.js';
import { calendarFilters, calendarModel, outcomeText } from '../src/lib/season-calendar.js';
import { homeSeason, registrationLink, timeRemaining } from '../src/lib/home-season.js';
import { datedFallback } from '../src/lib/legacy-season.js';
import { readFilters, writeFilters } from '../src/lib/public-search.js';
import { tournaments } from '../src/data/tournaments/index.js';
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
  assert.equal(registrationLink(datedFallback(t, '2027-01-11T00:00:00+03:00')), null);
  assert.equal(timeRemaining(null, now), null);
  assert.equal(timeRemaining('2026-12-13T00:01:00+03:00', now), '2 мин');
  const selection = homeSeason(tournaments, null, t, tournaments[1]);
  assert.equal(selection.final.id, 'dota2-autumn-2026');
  assert.equal(selection.intro, t);
});
