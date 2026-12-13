import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { appendFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const read = (file) => readFileSync(file, 'utf8');
const json = (file) => JSON.parse(read(file));
const reference = 'docs/ycs/release';
const sha = /^[a-f0-9]{40}$/;
const successful = 'success';

// Only IDs from the versioned catalogue may appear in the summary, never PR text.
export function taskLinks(body, revision) {
  assert.match(revision, sha);
  const links = new Map();
  const base = 'https://github.com/rtalyutin/yarcyberseason/blob/' + revision + '/' + reference;
  for (const [index, line] of read(reference + '/checks.md').split('\n').entries()) {
    const id = line.match(/^## (Q\d{2}) · /)?.[1];
    if (id) links.set(id, '[' + id + '](' + base + '/checks.md#L' + (index + 1) + ')');
  }
  const tasks = new Map();
  for (const [index, line] of read(reference + '/tasks.md').split('\n').entries()) {
    const id = line.match(/^\| ([A-Z]+-\d{2})\. /)?.[1];
    if (!id) continue;
    const checks = new Set();
    for (const [, from, to = from] of line.matchAll(/\bQ(\d{2})(?:[–-]Q?(\d{2}))?/g)) {
      for (let i = Number(from); i <= Number(to); i++) {
        const key = 'Q' + String(i).padStart(2, '0');
        assert.ok(links.has(key), 'Нет описания ' + key);
        checks.add(links.get(key));
      }
    }
    assert.ok(checks.size && !tasks.has(id), 'Проверьте связи ' + id);
    tasks.set(id, '[' + id + '](' + base + '/tasks.md#L' + (index + 1) + ') → ' + [...checks].join(' '));
  }
  assert.ok(tasks.size && links.size, 'Нет каталога задач или сценариев');
  const requested = new Set();
  for (const [, line] of body.matchAll(/^Задачи ЯКС:[ \t]*([^\r\n]*)/gm)) {
    for (const token of line.split(/[,;\s]+/)) if (token) requested.add(token);
  }
  const result = ['[Задачи ТЗ 1.1](' + base + '/tasks.md) · ' + tasks.size +
    ' задач, ' + links.size + ' сценариев. Ссылки указывают область ручной проверки.'];
  if (!requested.size) result.push('Коды в описании PR не указаны. Сверьте критерии задачи вручную.');
  for (const id of requested) if (tasks.has(id)) result.push('- ' + tasks.get(id));
  if ([...requested].some(id => !tasks.has(id))) {
    result.push('Есть неизвестные коды. Проверьте строку «Задачи ЯКС» в описании PR.');
  }
  return result.join('\n');
}

export function checkPair(receipt, web, api) {
  assert.match(web, sha);
  assert.match(api, sha);
  assert.equal(receipt.dirty, false, 'Рабочее дерево изменилось');
  assert.equal(receipt.revisions.web, web, 'Квитанция относится к другой версии сайта');
  assert.equal(receipt.revisions.api, api, 'Квитанция относится к другой версии API');
}

export function checkScreens(ui, expected) {
  assert.deepEqual(ui.errors, [], 'Браузер сообщил об ошибках');
  const key = (row) => JSON.stringify([row.theme, row.width, row.label]);
  const actual = new Set(ui.checks.map(key));
  assert.ok(expected.length && ui.checks.length === actual.size, 'Пустой эталон или повтор проверки');
  for (const row of expected) assert.ok(actual.has(key(row)), 'Не хватает контрольного состояния сайта');
  for (const row of ui.checks) {
    assert.ok(row.heading?.trim() && row.overflow <= 1, 'Заголовок или ширина страницы');
    assert.deepEqual(row.missingImage, [], 'Изображение не загрузилось');
    assert.deepEqual(row.horizontal, [], 'Элемент вышел за край экрана');
  }
}

function report(directory, uiPath, env) {
  const { GITHUB_SHA: web, YCS_API_SHA: api, GITHUB_EVENT_PATH: event } = env;
  const lines = ['## ЯКС · совместная проверка', ''];
  const stages = [
    ['Совместимость и доступность', env.MATRIX_RESULT],
    ['Публичные страницы', env.UI_RESULT],
    ['Учебный расчёт и вход', env.DEMO_RESULT],
  ];
  try {
    assert.match(web, sha);
    assert.match(api, sha);
    lines.push('Сайт `' + web + '` · API `' + api + '`', '');
    for (const [name, status] of stages) {
      const result = status === successful ? 'пройден' : status === 'failure' ? 'ошибка' : 'не завершён';
      lines.push('- ' + name + ' · ' + result);
    }
    const body = event ? json(event).pull_request?.body ?? '' : '';
    lines.push('', taskLinks(body, web), '');
    assert.ok(stages.every(([, status]) => status === successful), 'Один из этапов не прошёл');
    const proof = (name) => json(join(directory, name + '.json'));
    const receipt = proof('receipt');
    checkPair(receipt, web, api);
    // Reuse the full verifier, including per-file digests. Never fall back to a checked-in receipt.
    execFileSync(process.execPath, ['scripts/ycs-verify-pair.mjs', '../Tg-mcp', directory], { stdio: 'inherit' });
    const ui = json(uiPath);
    checkScreens(ui, json(reference + '/ui.json').checks);
    lines.push('**Автоматические проверки пройдены.**', '',
      '| Проверено на стенде | Количество |', '|---|---:|',
      '| Сочетания версий сайта и API | ' + proof('matrix').length + ' |',
      '| Варианты расчёта | ' + proof('price').length + ' |',
      '| Матчи в тестовом импорте | ' + receipt.dataset.matches + ' |',
      '| Состояния публичных страниц | ' + ui.checks.length + ' |',
      '| Проверки доступности основной сборки | ' + proof('accessibility').checks.length + ' |',
      '| Утечки, обнаруженные тестом | ' + proof('privacy').leaks + ' |');
  } catch (error) {
    lines.push('', '**Проверка не подтверждена.** См. журнал первого неуспешного шага.');
    throw error;
  } finally {
    lines.push('', 'Изолированный стенд. Ручная приёмка, рабочая инфраструктура и публикация в этот прогон не входят.', '');
    if (env.GITHUB_STEP_SUMMARY) appendFileSync(env.GITHUB_STEP_SUMMARY, lines.join('\n'));
    else console.log(lines.join('\n'));
  }
}

if (import.meta.main) report(process.argv[2], process.argv[3], process.env);
