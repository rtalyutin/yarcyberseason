import test from 'node:test';
import assert from 'node:assert/strict';
import { groupPublicReads } from '../src/api/ycs/public.js';
const tick = () => new Promise((resolve) => setImmediate(resolve));

test('Q11 • identical anonymous readers share one pending request and retain no data after settlement', async () => {
  const results = [],
    requests = [];
  const join = groupPublicReads((operation, options, signal) => {
    const call = Promise.withResolvers();
    requests.push({ ...call, operation, options, signal });
    return call.promise;
  });
  const a = join('stories', { list: true }, 'version', (value) => results.push(['closed', value]));
  const b = join('stories', { list: true }, 'version', (value) => results.push(['open', value]));
  const c = join('stories', { list: true }, 'another', (value) => results.push(['different', value]));
  const d = join('stories', { list: true, query: { discipline: 'cs2' } }, 'version', (value) =>
    results.push(['filtered', value]),
  );
  await tick();
  assert.equal(requests.length, 3);
  a();
  assert.equal(requests[0].signal.aborted, false);
  c();
  assert.equal(requests[1].signal.aborted, true);
  requests[1].resolve({ title: 'obsolete' });
  requests[0].resolve({ title: 'current' });
  requests[2].reject({ status: 404 });
  await tick();
  assert.deepEqual(results, [
    ['open', { data: { title: 'current' } }],
    ['filtered', { error: { status: 404 } }],
  ]);
  b();
  d();
  join('stories', { list: true }, 'version', (value) => results.push(['again', value]));
  await tick();
  assert.equal(requests.length, 4);
  requests[3].reject({ status: 404 });
  await tick();
  assert.deepEqual(results.at(-1), ['again', { error: { status: 404 } }]);
});

test('Q11 • a detached read cannot resolve its replacement or coalesce writes, tokens or private requests', async () => {
  const results = [],
    requests = [];
  const join = groupPublicReads((operation, options, signal) => {
    const call = Promise.withResolvers();
    requests.push({ ...call, operation, options, signal });
    return call.promise;
  });
  const start = () => join('mediaLibrary', {}, 'same', (out) => results.push(out));
  start()();
  const close = start();
  await tick();
  assert.equal(requests.length, 1);
  close();
  start();
  await tick();
  assert.equal(requests.length, 2);
  requests[0].resolve('revoked');
  requests[1].resolve('updated');
  await tick();
  assert.deepEqual(results, [{ data: 'updated' }]);
  for (const [operation, settings] of [
    ['quote', {}],
    ['identities', {}],
    ['stories', { body: {} }],
    ['stories', { token: 'closed' }],
    ['__proto__', {}],
  ])
    assert.throws(() => join(operation, settings, 'same', () => {}), { code: 'invalid_route' });
  assert.equal(requests.length, 2);
});
