import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

test('Dota historical inputs remain pinned independently of the current published draw', () => {
  const sums = {
    'dota-bracket': '5420d19176bebb82096fccaf454c99e8f414dd3c3f9520b763967475e5a800d2',
    'dota-swiss-4': '08e705bda4d567bd89d0fa7499ad426af624b6a67d6f94639dcb0dd8d7854b80',
    'dota-swiss-5-first-results': '3bd43ee8468dfa1f61f6b4a74527ecc0368f0453e7d5d2a5158b606fa44b0d48',
  };
  for (const [file, hash] of Object.entries(sums)) {
    const input = readFileSync(new URL('./fixtures/season/' + file + '.json', import.meta.url));
    assert.equal(createHash('sha256').update(input).digest('hex'), hash, file);
  }
});
