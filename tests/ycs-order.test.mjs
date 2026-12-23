import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  games,
  gameLabel,
  estimate,
  initialOrder,
  selection,
  brief,
  outgoing,
  permittedQuote,
  priceLabel,
  orderHref,
  readOrder,
} from '../src/lib/tournament-order.js';
import { projectContent } from '../src/data/project-content.js';

test('BIZ • 156 independent volume rows, 468 combinations with venue modes', () => {
  const rows = readFileSync(new URL('./fixtures/ycs-volumes.csv', import.meta.url), 'utf8')
    .trim()
    .split('\n')
    .slice(1);
  assert.equal(rows.length, 156);
  const tested = new Set();
  for (const row of rows) {
    const [game, count, broadcast, people, platform, matches, days, playoffs, streamed] = row.split(',');
    for (const [mode, onsiteDays] of [
      ['online', 0],
      ['playoffs', +playoffs],
      ['onsite', +days],
    ]) {
      const choice = selection({ ...initialOrder, game, count, broadcast, mode });
      tested.add(JSON.stringify(choice));
      assert.deepEqual(estimate(choice), {
        people: +people,
        platform,
        matches: +matches,
        days: +days,
        onsiteDays,
        streamed: +streamed,
        preliminary: count === '32',
      });
    }
  }
  assert.equal(tested.size, 468);
  assert.deepEqual(estimate(selection(initialOrder)), {
    people: 40,
    platform: 'ПК',
    matches: 23,
    days: 8,
    onsiteDays: 0,
    streamed: 8,
    preliminary: false,
  });
  assert.equal(estimate(selection({ ...initialOrder, count: '5' })), null);
  assert.equal(estimate(selection({ ...initialOrder, count: '24' })), null);
});
test('BIZ • the query contains public selectors only, no client message, recipient, contact or price', () => {
  const wishes = 'Два дня + студия\nКазань & #выходные';
  const address = new URL(
    orderHref({ ...initialOrder, note: wishes, secret: '@demo' }),
    'https://example.org',
  );
  assert.equal(address.hash, '#order');
  assert.doesNotMatch(address.href, /demo|note|secret/);
  assert.deepEqual(readOrder(address.search), initialOrder);
  assert.deepEqual(
    readOrder('?service=__proto__&count=-1&game=toString&broadcast=bad&mode=no&example=private'),
    { ...initialOrder, game: '', count: '' },
  );
  const message = brief(initialOrder, wishes);
  assert.ok(message.includes(wishes));
  const links = outgoing(message);
  assert.equal(new URL(links.telegram).searchParams.get('text'), message);
  assert.equal(new URL(links.mail).searchParams.get('body'), message);
  assert.equal(new URL(links.mail).pathname, projectContent.contactEmail);
  assert.equal(new URL(links.telegram).pathname, new URL(projectContent.contactTelegramUrl).pathname);
  assert.ok(outgoing(message.repeat(100)).copy);
  assert.equal(outgoing(message.repeat(100)).telegram, projectContent.contactTelegramUrl);
  const custom = brief({ ...initialOrder, count: '24' });
  assert.match(custom, /24/);
  assert.doesNotMatch(custom, /Матчей —|₽/);
  assert.match(brief({ ...initialOrder, game: 'fc' }), /Участников/);
  assert.doesNotMatch(brief({ ...initialOrder, service: 'expo' }), /ПК|площадке —|₽/);
});
test('PRICE • exact formatting, no zero, expired or inverted estimate in the preview', () => {
  const price = {
    status: 'amount',
    amount: '1200400.01',
    currency: 'RUB',
    terms: 'Пробный набор.',
    version: 'test-book',
    preliminary: true,
    validUntil: '2026-12-13T00:00:00Z',
  };
  const now = Date.parse('2026-12-12T00:00:00Z');
  assert.equal(priceLabel(price).replace(/\s/g, ''), '1200400,01₽');
  assert.ok(brief(initialOrder, '', price, null, now).includes(priceLabel(price)));
  assert.doesNotMatch(brief(initialOrder, '', price, null, Date.parse(price.validUntil)), /₽/);
  assert.doesNotMatch(brief({ ...initialOrder, count: '24' }, '', price, null, now), /₽/);
  for (const patch of [
    { amount: '0.00' },
    { amount: 'Infinity' },
    { terms: [] },
    { terms: ' ' },
    { version: {} },
    { version: 'a/b' },
    { internalCost: '5' },
    { lower: '0.2', upper: '2' },
    { currency: 'USD' },
    { preliminary: false },
    { status: 'range', lower: '50', upper: '2' },
  ])
    assert.equal(permittedQuote({ ...price, ...patch }, now), null);
  const { amount, ...terms } = price;
  assert.equal(permittedQuote({ ...terms, status: 'range', lower: '1.01', upper: '1' }, now), null);
  assert.ok(permittedQuote({ ...terms, status: 'range', lower: '1.1', upper: '2' }, now));
});

test('BIZ • a shared game selects exactly one platform in the form, API and both outgoing drafts', () => {
  const cases = {
    fc: 'EA SPORTS FC · PlayStation',
    'fc-xbox': 'EA SPORTS FC · Xbox',
    'nhl-ps': 'NHL · PlayStation',
    'nhl-xbox': 'NHL · Xbox',
    'mk1-ps': 'Mortal Kombat 1 · PlayStation',
    'mk1-xbox': 'Mortal Kombat 1 · Xbox',
    sc2: 'StarCraft II · ПК',
  };
  assert.deepEqual(Object.keys(games), [
    'cs2-5',
    'cs2-2',
    'dota2-5',
    'dota2-mid',
    'tanks-3',
    ...Object.keys(cases),
    'tekken',
  ]);
  assert.equal(new Set(Object.values(games).map(gameLabel)).size, 13);
  assert.equal(readOrder('?game=fc').game, 'fc');
  const example = { id: 'case-1', title: 'Пример', dates: { display: 'январь' } };
  for (const [game, label] of Object.entries(cases)) {
    assert.equal(gameLabel(games[game]), label);
    const order = { ...initialOrder, game, example: example.id };
    const address = new URL(orderHref(order), 'https://example.org');
    assert.deepEqual(readOrder(address.search, [example]), order);
    assert.deepEqual(selection(order), {
      game,
      count: 8,
      mode: 'online',
      broadcast: 'stream',
      version: 'volumes-v1',
    });
    const text = brief(order, 'Запасной день', null, example);
    assert.ok(text.includes(label + ' · Участников — 8.'));
    assert.match(text, /Матчей — 23, игровых дней — 8, на площадке — 0, матчей в эфире — 8/);
    assert.match(text, /Ориентир — Пример/);
    assert.match(text, /Прошу уточнить стоимость/);
    assert.doesNotMatch(text, /Игроков без запасных|Команд —|₽/);
    const links = outgoing(text);
    assert.equal(new URL(links.telegram).searchParams.get('text'), text);
    assert.equal(new URL(links.mail).searchParams.get('body'), text);
  }
  assert.match(brief(initialOrder), /Команд — 8.\nОнлайн · С эфиром.\nИгроков без запасных — 40/);
});

test('BIZ • explicit link errors never silently become an order for CS2 or eight participants', () => {
  assert.deepEqual(readOrder(''), initialOrder);
  for (const game of ['', 'nhl', 'constructor', 'fc&game=fc', 'fc&game=nhl-xbox']) {
    const order = readOrder('?game=' + game + '&count=16&mode=onsite&broadcast=none');
    assert.deepEqual(order, { ...initialOrder, game: '', count: '16', mode: 'onsite', broadcast: 'none' });
    assert.equal(selection(order), null);
    const url = new URL(orderHref(order), 'https://example.org');
    assert.deepEqual(url.searchParams.getAll('game'), ['']);
    assert.deepEqual(readOrder(url.search), order);
    assert.match(brief(order), /Прошу предложить/);
    assert.doesNotMatch(brief(order), /CS2|PlayStation|Xbox|Матчей —|₽/);
  }
  for (const count of ['', '0', '-1', '08', '1.5', '1e2', '8&count=8', '9007199254740992']) {
    const order = readOrder('?game=mk1-xbox&count=' + count);
    assert.equal(order.count, '');
    assert.equal(selection(order), null);
    const url = new URL(orderHref(order), 'https://example.org');
    assert.deepEqual(url.searchParams.getAll('count'), ['']);
    assert.deepEqual(readOrder(url.search), order);
    assert.match(brief(order), /Mortal Kombat 1 · Xbox/);
    assert.doesNotMatch(brief(order), /Участников —|Матчей —|₽/);
  }
  for (const count of ['1', '9', '9007199254740991']) {
    const order = readOrder('?game=sc2&count=' + count);
    assert.equal(selection(order).count, Number(count));
    assert.equal(estimate(selection(order)), null);
    assert.ok(brief(order).includes('Участников — ' + count + '.'));
  }
});
