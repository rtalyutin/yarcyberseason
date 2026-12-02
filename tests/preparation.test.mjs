import test from 'node:test';
import assert from 'node:assert/strict';
import { preparationHref, preparationMessage, programs, readPreparationContext } from '../src/lib/preparation.js';
import { PUBLIC_ORIGIN } from '../src/lib/public-origin.js';

test('public programme links select each programme without requiring an existing match', () => {
  for (const { id } of programs) {
    const url = new URL(preparationHref(id), PUBLIC_ORIGIN);
    const context = readPreparationContext(url.search, url.hash);
    assert.equal(context.program, id);
    assert.equal(context.back, '');
  }
});

test('match link keeps selected map, game, and local return destination', () => {
  const from = '/tournaments/cs2-lce-november-2026/matches/lce-group-01';
  const url = new URL(preparationHref('individual', { discipline: 'Counter-Strike 2', source: from, map: 2 }), PUBLIC_ORIGIN);
  const ctx = readPreparationContext(url.search, url.hash);
  assert.equal(ctx.game, 'CS2');
  assert.equal(ctx.link, PUBLIC_ORIGIN + from + '?map=2#mc-stats-title');
  assert.equal(ctx.back, from + '?map=2#mc-stats-title');
  assert.equal(readPreparationContext('?from=//example.org', '#unknown').back, '');
});

test('external tournament details and editable contact are retained in the Telegram draft', () => {
  const message = preparationMessage({ program: 'team-start', game: 'Dota 2', details: 'Внешняя лига, 15 декабря', link: ' https://example.org/match ', contact: '' });
  assert.match(message, /Сборная к старту/);
  assert.match(message, /Dota 2/);
  assert.match(message, /15 декабря/);
  assert.match(message, /https:\/\/example\.org\/match/);
  assert.doesNotMatch(message, /Для связи:/);
});

test('team and corporate tournament entries preserve their own context', () => {
  for (const source of ['/teams/one', '/tournaments/league?section=info']) {
    const url = new URL(preparationHref('season', { discipline: 'Dota 2', source }), PUBLIC_ORIGIN);
    const ctx = readPreparationContext(url.search, url.hash);
    assert.equal(ctx.back, source);
    assert.equal(ctx.game, 'Dota 2');
  }
});

test('public entry points return to the originating page, section or calendar day', () => {
  const sources = [
    ['/', 'Вернуться на главную'],
    ['/corporate', 'Вернуться на главную'],
    ['/partners#cs2-case', 'Вернуться к кейсу'],
    ['/tournaments/cup?section=participants', 'Вернуться к турниру'],
    ['/tournaments/cup/matchday?date=2026-10-25', 'Вернуться к игровому дню'],
    ['/tournaments/cup/matchday?date=undated', 'Вернуться к игровому дню'],
  ];
  for (const [source, label] of sources) {
    const url = new URL(preparationHref('', { source }), PUBLIC_ORIGIN);
    const context = readPreparationContext(url.search, url.hash);
    assert.equal(context.back, source);
    assert.equal(context.backLabel, label);
    assert.equal(context.link, '');
  }
  for (const source of ['//outside.test', '/partners#other', '/tournaments/cup/matchday?date=tomorrow']) {
    const url = new URL(preparationHref('', { source }), PUBLIC_ORIGIN);
    assert.equal(readPreparationContext(url.search, url.hash).back, '');
  }
});
