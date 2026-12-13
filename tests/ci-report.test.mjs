import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkPair, checkScreens, taskLinks } from '../scripts/ycs-ci-report.mjs';

const web = 'a'.repeat(40);
const api = 'b'.repeat(40);
const sample = { theme: 'cs2', width: 360, label: 'home', heading: 'ЯКС', overflow: 0, missingImage: [], horizontal: [] };
const read = (file) => JSON.parse(readFileSync(new URL('../docs/ycs/release/' + file + '.json', import.meta.url)));

test('CI: trace all YCS tasks, including compact and full Q ranges', () => {
  const links = taskLinks('Задачи ЯКС: ARCH-02, QA-01, ARCH-02\r\n', web);
  assert.match(links, /44 задач, 15 сценариев/);
  const items = links.split('\n').filter((s) => s.startsWith('- '));
  assert.equal(items.length, 2);
  assert.deepEqual(items[0].match(/Q\d{2}/g), ['Q13', 'Q14']);
  assert.equal(new Set(items[1].match(/Q\d{2}/g)).size, 15);
  assert.ok(items[1].includes('/blob/' + web + '/docs/ycs/release/tasks.md#L'));
});

test('CI: never echo PR text, mark unknown and missing codes separately', () => {
  assert.match(taskLinks('Задачи ЯКС:\nQA-01', web), /не указаны/);
  const result = taskLinks('Задачи ЯКС: QA-01, XX-20, <img>\nclosed-123', web);
  assert.match(result, /неизвестные/);
  assert.doesNotMatch(result, /XX-20|<img>|closed-123/);
  assert.throws(() => taskLinks('Задачи ЯКС: QA-01', 'main'));
});

test('CI: reject archived receipts, changed revisions or uncommitted input', () => {
  const clean = { dirty: false, revisions: { web, api } };
  checkPair(clean, web, api);
  assert.throws(() => checkPair(read('receipt'), web, api));
  assert.throws(() => checkPair(clean, web, web));
  assert.throws(() => checkPair(clean, api, api));
  assert.throws(() => checkPair({ ...clean, dirty: true }, web, api));
});

test('CI: require the actual set of pages, detect duplicates, missing images and clipping', () => {
  const result = (checks) => checkScreens({ checks, errors: [] }, [sample]);
  result([sample]);
  assert.throws(() => result([]));
  assert.throws(() => result([sample, sample]));
  for (const patch of [{ width: 400 }, { theme: 'dota2' }, { horizontal: ['H1'] },
    { missingImage: ['image'] }, { overflow: 22 }, { heading: '' }]) {
    assert.throws(() => result([{ ...sample, ...patch }]));
  }
});
