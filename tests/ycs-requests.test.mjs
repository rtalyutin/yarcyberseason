import test from 'node:test';
import assert from 'node:assert/strict';
import { blankRequest, checkRequest, checkedSubmission } from '../src/lib/team-request.js';
import { createClient } from '../src/api/ycs/transport.js';
const terms = { capacity: 3, revision: 'demo', contacts: ['email', 'telegram'] };
const input = {
  ...blankRequest(),
  nick: 'Игрок',
  team: 'Лёд',
  availability: 'По вечерам',
  role: 'Ведущий',
  termsAccepted: true,
  consent: true,
  contact: 'player@example.org',
  places: '2',
};
test('LFG • explicit agreement, no unrelated fields and no claim for a whole roster', () => {
  const empty = checkRequest(blankRequest(), 'player', terms);
  assert.ok(
    empty.termsAccepted && empty.consent && empty.nick && empty.role && empty.availability && empty.contact,
  );
  assert.deepEqual(checkRequest(input, 'player', terms), {});
  assert.deepEqual(checkRequest(input, 'captain', terms), {});
  assert.ok(checkRequest({ ...input, places: '3' }, 'captain', terms).places);
  assert.ok(checkRequest({ ...input, team: '@private' }, 'captain', terms).team);
  assert.ok(checkRequest({ ...input, channel: 'telegram' }, 'captain', terms).contact);
  assert.deepEqual(
    checkRequest({ ...input, channel: 'telegram', contact: '@example' }, 'captain', terms),
    {},
  );
  const body = checkedSubmission(
    { ...input, status: 'completed', extra: 'private' },
    'player',
    'pilot',
    terms,
  );
  assert.deepEqual(
    Object.keys(body).sort(),
    'availability consent contact kind nick role termsAccepted termsRevision tournamentId'.split(' ').sort(),
  );
});
test('LFG • POST-only guest without bearer, identifier lookups belong to the private client', async () => {
  const requests = [];
  const api = createClient({
    base: 'https://example.org',
    fetcher: async (url, params) => {
      requests.push([url, params]);
      return new Response('{}');
    },
  });
  const body = checkedSubmission(input, 'captain', 'pilot', terms);
  await api.public('applyForTeam', { body });
  assert.equal(requests[0][0], 'https://example.org/api/ycs/v1/requests');
  assert.equal(requests[0][1].headers.Authorization, undefined);
  assert.equal(requests[0][1].method, 'POST');
  assert.equal(requests[0][1].referrerPolicy, 'no-referrer');
  assert.throws(() => api.public('requestDetail', { params: { id: 'hidden' } }));
  assert.throws(() => api.public('requestQueue'));
  assert.equal(requests.length, 1);
});
