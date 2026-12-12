import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { archiveSnapshot, verifyContract } from '../scripts/ycs-contract.mjs';
import { createClient } from '../src/api/ycs/transport.js';
import { archiveOf, readOrganizer, readSnapshot } from '../src/api/ycs/client.js';
import { projectSnapshot, selectionOf } from '../src/api/ycs/projection.js';
import { getMatchBroadcastLinks } from '../src/lib/broadcast-links.js';
import { getTournamentModel } from '../src/lib/tournament.js';
import examples from '../contracts/ycs/v1/examples.json' with { type: 'json' };
import { tournaments } from '../src/data/tournaments/index.js';

const route = '/tournaments/pilot/matches/upper-1';
const reply = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } });
function mock(snapshot = examples.full, override = () => undefined) {
  const calls = [];
  const { events, matches, selection, ...meta } = snapshot;
  const client = createClient({
    base: 'https://demo.example.org',
    fetcher: async (url, params) => {
      const { pathname } = new URL(url);
      calls.push({ url, params });
      const result = await override(pathname, calls.length);
      if (result) return result;
      if (pathname.endsWith('/events')) return reply({ ...meta, events, selection, nextCursor: null });
      if (pathname.endsWith('/orgs/matches')) return reply({ ...meta, rows: [], tournaments: [] });
      if (pathname.endsWith('/matches')) return reply({ ...meta, matches, nextCursor: null });
      if (pathname.endsWith('/matches/upper-1')) return reply({ ...meta, match: matches[0] });
      throw Error('Unexpected ' + url);
    },
  });
  return { client, calls };
}
test('ARCH-04–05 • reproducible OpenAPI declarations, examples and private boundary', async () => {
  const lock = await verifyContract();
  assert.equal(lock.version, '1.2.0');
  const { client, calls } = mock();
  const token = 'e'.repeat(64);
  await client.public('catalog', { token });
  assert.equal(calls[0].params.headers.Authorization, undefined);
  assert.equal(calls[0].params.credentials, 'omit');
  assert.equal(calls[0].params.redirect, 'error');
  assert.throws(() => client.public('organizerMatches', { token }), /invalid_route/);
  assert.throws(() => client.private('catalog', { token }), /invalid_route/);
  assert.throws(() => client.legacy('../other', { token }), /invalid_route/);
  assert.throws(
    () => client.public('match', { params: { tournamentId: '../orgs', matchId: 'abc' } }),
    /invalid_identifier/,
  );
  const closed = await readOrganizer({ token }, client, true);
  assert.equal(calls[1].params.headers.Authorization, 'Bearer ' + token);
  assert.equal(calls[2].params.headers.Authorization, undefined);
  assert.equal(closed.tournaments[0].id, 'pilot');
  const empty = await readOrganizer({ token }, mock(examples.empty).client, true);
  assert.equal(empty.tournaments[0].empty, true);
});
test('Q13 • new event needs no new local template, support zero fixtures and a second channel', async () => {
  const empty = await readSnapshot(route, undefined, mock(examples.empty).client);
  const upcoming = projectSnapshot(empty, tournaments);
  assert.equal(upcoming.length, 1);
  assert.equal(getTournamentModel(upcoming[0]).matches.length, 0);
  assert.equal(selectionOf(upcoming, empty.selection).next, upcoming[0]);
  const { client, calls } = mock();
  const full = await readSnapshot(route, undefined, client);
  assert.equal(calls.length, 3);
  assert.deepEqual(full, examples.full);
  const [pilot] = projectSnapshot(full, tournaments);
  const games = getTournamentModel(pilot).matches;
  assert.equal(games.length, 1);
  assert.deepEqual(
    getMatchBroadcastLinks(games[0]).map((l) => [l.platform, l.href]),
    [
      ['twitch', 'https://example.org/twitch'],
      ['vk', 'https://example.org/vk'],
    ],
  );
  assert.equal(games[0].id, 'upper-1');
  const fallback = archiveOf(full);
  assert.equal(fallback.matches[0].broadcast.links.length, 0);
  const rendered = projectSnapshot(fallback, [pilot]);
  assert.deepEqual(getMatchBroadcastLinks(getTournamentModel(rendered[0]).matches[0]), []);
  assert.equal(fallback.events[0].registration.url, null);
});
test('ARCH-05 • one consistent retry, abort stale replies and never retry writes', async () => {
  const { client, calls } = mock(examples.full, (_, n) =>
    n === 2 ? reply({ error: 'source_changed' }, 409) : undefined,
  );
  const fresh = await readSnapshot(route, undefined, client);
  assert.deepEqual(fresh, examples.full);
  assert.equal(calls.length, 5);
  const changed = mock(examples.full, (path) =>
    path.endsWith('upper-1')
      ? reply({ ...examples.full, match: { ...examples.full.matches[0], team1: 'Другие участники' } })
      : undefined,
  );
  await assert.rejects(readSnapshot(route, undefined, changed.client), /source_changed/);
  assert.equal(changed.calls.length, 6);
  const abort = new AbortController();
  const slow = mock(examples.full, () => {
    abort.abort();
  });
  await assert.rejects(readSnapshot(route, abort.signal, slow.client), { name: 'AbortError' });
  assert.equal(slow.calls.length, 1);
  const failed = mock(examples.full, () => reply(examples.error, 503));
  await assert.rejects(failed.client.legacy('login', { body: {} }), /service_unavailable/);
  assert.equal(failed.calls.length, 1);
  const unsafe = structuredClone(examples.full);
  unsafe.matches[0].broadcast.links[0].href = 'https://user:password@example.org';
  await assert.rejects(readSnapshot(route, undefined, mock(unsafe).client), /invalid_response/);
});
test('Q11–14 • the public build refuses forbidden fields, missing keys, changed URL rights and current actions', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'ycs-snapshot-'));
  const target = join(dir, 'archive.json');
  const archive = archiveOf(examples.full);
  await writeFile(target, JSON.stringify(archive));
  assert.deepEqual(archiveSnapshot(target), archive);
  for (const change of [
    (s) => {
      s.events[0].contact = 'private';
    },
    (s) => {
      delete s.matches[0].score;
    },
    (s) => s.matches.push(s.matches[0]),
    (s) => {
      s.events[0].matchCount = 5;
    },
    (s) => {
      s.matches[0].broadcast.live = true;
    },
    (s) => {
      s.matches[0].replayUrl = 'https://example.org/replay';
    },
    (s) => {
      s.matches[0].broadcast.links = examples.full.matches[0].broadcast.links;
    },
    (s) => {
      s.events[0].registration.url = 'https://forms.yandex.ru/';
    },
  ]) {
    const value = structuredClone(archive);
    change(value);
    await writeFile(target, JSON.stringify(value));
    assert.throws(() => archiveSnapshot(target));
  }
});
