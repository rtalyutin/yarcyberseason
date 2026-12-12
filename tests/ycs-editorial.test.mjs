import test from 'node:test';
import assert from 'node:assert/strict';
import { sourceMatches, articleFrom, linkedPeople, expense } from '../src/lib/editorial.js';
import { communityRoute } from '../src/lib/community-routes.js';
import { getPageMetadata } from '../src/lib/page-metadata.js';
import { createClient } from '../src/api/ycs/transport.js';

test('EDIT • two sources, distinct event keys, exact profile links and neutral previews', () => {
  const f = {
    id: 'a',
    revision: 'v1',
    teamIds: ['one', 'two'],
    playerIds: [],
    mediaIds: [],
    headline: 'Заголовок',
    summary: 'По итогам',
    condition: 'Реванш',
    sources: [
      { tournamentId: 'a', matchId: 'final' },
      { tournamentId: 'a', matchId: 'group' },
    ],
  };
  const another = { ...f, id: 'b', sources: [{ tournamentId: 'b', matchId: 'final' }, f.sources[0]] };
  assert.equal(sourceMatches([f, another]).length, 3);
  assert.deepEqual(articleFrom([f, another]).teamIds, ['one', 'two']);
  const people = ['a', 'b'].map((id) => ({
    id,
    name: 'Тёзка',
    history: [{ tournamentId: id, matchIds: ['final'] }],
  }));
  assert.deepEqual(linkedPeople([f], people), [people[0]]);
  assert.equal(communityRoute('/stories/story').id, 'story');
  const meta = getPageMetadata('/stories/my-revenge');
  assert.equal(meta.canonicalPath, '/stories');
  assert.equal(meta.noindex, true);
  assert.ok(!JSON.stringify(meta).includes('my-revenge'));
});
test('AI • budget and status use GET, protected operation uses POST only on explicit request', async () => {
  const log = [];
  const client = createClient({
    base: 'https://example.org',
    fetcher: async (url, params) => {
      log.push([new URL(url).pathname, params.method]);
      return new Response('{}');
    },
  });
  const token = 'c'.repeat(64),
    id = 'd'.repeat(32);
  await client.private('draftBudget', { token });
  await client.private('draftStatus', { token, params: { requestId: id } });
  await client.private('generateDraft', { token, body: { requestId: id } });
  assert.deepEqual(log, [
    ['/api/orgs/ycs/v1/drafts/budget', 'GET'],
    ['/api/orgs/ycs/v1/drafts/' + id, 'GET'],
    ['/api/orgs/ycs/v1/drafts', 'POST'],
  ]);
  assert.equal(expense(1234, { currency: 'demo', unitsPerCurrency: 100 }), '12,34 DEMO');
  assert.throws(() => client.public('generateDraft', { body: {} }));
});
