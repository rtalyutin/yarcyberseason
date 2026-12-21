import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { rules } from '../scripts/explain/report.mjs';
import { parseOptions } from '../scripts/explain/options.mjs';
import { explain } from '../scripts/explain/report.mjs';

const root = new URL('../', import.meta.url);
const read = (file) => readFileSync(new URL(file, root), 'utf8');

test('diagnostic guide is reachable, Markdown fences are paired and internal links resolve', () => {
  assert.match(read('README.md'), /\]\(docs\/ycs\/explain\.md\)/);
  for (const path of [
    'README.md',
    'docs/ycs/explain.md',
    'docs/ycs/integration.md',
    'docs/design/match-detail/IMPLEMENTATION.md',
  ]) {
    const body = read(path);
    assert.match(body, /^# .+/);
    const fences = body.match(/^```/gm) || [];
    assert.equal(fences.length % 2, 0, path);
    for (const [, target] of body.matchAll(/\]\(([^)]+)\)/g)) {
      if (/^https?:/.test(target)) continue;
      const link = new URL(target, new URL(path, root));
      assert.ok(link.href.startsWith(root.href), target);
      assert.ok(statSync(link).isFile(), target);
    }
  }
  for (const [file, rule, testPath] of Object.values(rules)) {
    if (file.startsWith('Tg-mcp/')) continue;
    assert.ok(read(file).includes(rule + '('), file + ' / ' + rule);
    assert.ok(statSync(new URL(testPath, root)).isFile(), testPath);
  }
});

test('executable examples use the actual parser and reporting code offline', async () => {
  const examples = [...read('docs/ycs/explain.md').matchAll(/^npm run --silent ycs:explain -- (.+)$/gm)];
  assert.equal(examples.length, 6);
  for (const [, line] of examples) {
    const options = parseOptions(line.split(' '));
    assert.equal(options.json, true);
    assert.ok(!options.api && !options.published && !options.results && !options.mvp);
    const result = await explain(options, { fetcher: () => assert.fail('unexpected request') });
    assert.equal(result.status, 'ok', line);
    assert.equal(result.schemaVersion, 1);
    assert.equal(result.command, options.command);
    assert.equal(result.firstDifference, null);
  }
});
