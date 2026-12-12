import test from 'node:test';
import assert from 'node:assert/strict';
import { communityRoute, detailHref, personPath, publicLink } from '../src/lib/community-routes.js';
import { getPageMetadata } from '../src/lib/page-metadata.js';
import { cardParagraph } from '../src/lib/result-card.js';
import { fetchPublic } from '../src/api/ycs/public.js';
import { coverage } from '../scripts/ycs-coverage.mjs';
import expected from '../docs/ycs/coverage.json' with { type: 'json' };
import { achievementText, teamOutcome } from '../src/lib/career.js';

test('ID • reviewed aggregate coverage never includes underlying sports source ids or names', () => {
  assert.deepEqual(coverage(), expected);
  assert.equal(expected.length, 7);
  assert.equal(
    expected.reduce((s, e) => s + e.fixtures, 0),
    180,
  );
  assert.doesNotMatch(JSON.stringify(expected), /"(?:nickname|steamId|sourceKey|name|email)"\s*:|@/i);
});
test('PRO • explicit public paths, mobile deep links and generic changeable metadata', () => {
  const id = 'a'.repeat(32);
  assert.equal(personPath('player', id), '/players/' + id);
  assert.equal(communityRoute('/players/' + id + '/').id, id);
  assert.equal(communityRoute('/player/profile'), null);
  for (const invalid of ['/players/a/extra', '/players/../profile', '/players/alice@a', '/rankings/private'])
    assert.equal(communityRoute(invalid), null);
  assert.throws(() => detailHref('players', '../orgs'));
  assert.throws(() => detailHref('orgs', 'a'));
  for (const path of ['/players', '/achievements']) {
    const meta = getPageMetadata(path + '/' + id);
    assert.equal(meta.canonicalPath, path);
    assert.ok(meta.noindex);
    assert.ok(!JSON.stringify(meta).includes(id));
  }
  assert.equal(
    publicLink('/rankings', { discipline: 'dota2', season: '', type: 'player' }),
    '/rankings?discipline=dota2&type=player',
  );
});
test('RANK • all pages from one revision, retry the whole read after concurrent review', async () => {
  const log = [];
  const api = {
    public: async (name, { query: q }) => {
      log.push([name, q.cursor, q.revision]);
      if (log.length === 2) throw Object.assign(new Error(), { status: 409 });
      return {
        items: [q.cursor ? 'second' : log.length === 1 ? 'obsolete' : 'first'],
        revision: log.length === 1 ? 'v1' : 'v2',
        nextCursor: q.cursor ? null : 'next',
      };
    },
  };
  const { items } = await fetchPublic('rankings', { list: true, query: { discipline: 'dota2' } }, null, api);
  assert.deepEqual(items, ['first', 'second']);
  assert.deepEqual(log.at(-1), ['rankings', 'next', 'v2']);
  assert.equal(teamOutcome({ resultConfirmed: true, technical: true, winnerTeamId: 't' }, 't'), 'technical');
  assert.equal(teamOutcome({ resultConfirmed: true, winnerTeamId: 't' }, 't'), 'won');
  assert.equal(teamOutcome({ status: 'cancelled' }, 't'), null);
});
test('ACH • long Cyrillic compounds, emoji sequence and public text do not bleed outside the card', () => {
  const name = 'КомандаИгроковИзЯрославля👩‍💻'.repeat(5);
  const ctx = {
    font: '',
    measureText(value) {
      return { width: Array.from(value).length * Number(this.font.split(' ')[1].replace('px', '')) * 0.65 };
    },
  };
  const block = cardParagraph(ctx, name, 1020, 92);
  assert.equal(block.rows.join(''), name);
  assert.ok(block.rows.every((r) => ctx.measureText(r).width <= 1020 && !r.endsWith('‍')));
  const text = achievementText(
    {
      name,
      title: 'Чемпион',
      date: '2026-10-25',
      tournament: 'Пример',
      discipline: 'Dota 2',
      condition: 'Первое место',
      partial: true,
      privateNotes: 'SECRET',
      sourceKey: 'SECRET',
      contact: 'SECRET',
    },
    'https://example.org/award',
  );
  assert.ok(text.includes(name));
  assert.match(text, /среди учтённых матчей/);
  assert.doesNotMatch(text, /SECRET/);
});
