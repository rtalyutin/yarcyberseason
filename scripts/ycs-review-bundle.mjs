import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

const base = resolve(process.argv[2] || '../work');
const destination = resolve(process.argv[3] || 'docs/ycs/ux');
const pair = [];
const reports = [];
for (const state of ['before', 'after']) {
  const source = join(base, 'ux-' + state);
  const report = 'review-' + state + '.json';
  const data = JSON.parse(await readFile(join(source, report), 'utf8'));
  assert.equal(data.version, state);
  assert.equal(data.checks.length, 42);
  assert.equal(data.errors.length, 0);
  const unique = new Set();
  const directory = join(destination, state);
  await mkdir(directory, { recursive: true });
  for (const item of data.checks) {
    assert.match(
      item.key,
      /^(?:home|live|directory|calendar|match|dota|stats)-(?:cs2|dota2|corporate)-(?:1440|360)$/,
    );
    assert(!unique.has(item.key));
    unique.add(item.key);
    const bytes = await readFile(join(source, item.key + '.jpg'));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), item.sha256);
    if (state === 'after') {
      const other = pair.find((x) => x.key === item.key);
      assert.deepEqual(
        [item.form, item.score, item.rows, item.units],
        [other.form, other.score, other.rows, other.units],
      );
      assert.deepEqual(item.scoreObstructions, []);
      if (['match', 'dota'].includes(item.scene)) {
        const selected = item.selected.match(/\d+\s*:\s*\d+/)?.[0];
        assert.ok(selected && other.selected.includes(selected), item.key);
      }
    } else pair.push(item);
    await writeFile(join(directory, item.key + '.jpg'), bytes);
  }
  if (state === 'after') {
    assert.equal(data.contentHash, reports[0].contentHash);
    assert.equal(data.fixedTime, reports[0].fixedTime);
    assert.equal(data.tool, reports[0].tool);
    for (const theme of ['cs2', 'corporate', 'dota2'])
      for (const width of [1440, 360]) {
        assert.ok(data.tested.filter((t) => t[0] === theme && t[1] === width).length >= 7);
      }
  }
  await writeFile(join(destination, report), JSON.stringify(data, null, 2) + '\n');
  reports.push(data);
}
console.log(
  'Verified 42 pairs for the same catalog, window, browser and date. Interactions:',
  reports[1].tested.length,
);
