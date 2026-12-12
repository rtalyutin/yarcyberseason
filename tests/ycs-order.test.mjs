import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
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

test('BIZ • 84 fixed rows transcribed from §7 independently of the shipped calculator, 252 modes', () => {
  const rows = readFileSync(new URL('./fixtures/ycs-volumes.csv', import.meta.url), 'utf8')
    .trim()
    .split('\n')
    .slice(1);
  assert.equal(rows.length, 84);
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
  assert.equal(tested.size, 252);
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
    initialOrder,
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
