import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { startApp } from './server.mjs';
import { catalogInput } from './ycs-catalog.mjs';

const apiRoot = resolve(process.argv[2] || '../Tg-mcp');
const output = resolve(process.argv[3] || 'dist/ui-features');
const groups = process.argv.slice(4);
const enabled = (key) => groups.length === 0 || groups.includes(key);
await mkdir(output, { recursive: true });
const load = (path) => import(pathToFileURL(join(apiRoot, path)).href);
const { demonstration } = await load('test/ycs-stand.ts');
const { features } = await load('test/ycs-demo-config.ts');
const origin = 'http://127.0.0.1:4173',
  api = 'http://127.0.0.1:4174';
const stand = await demonstration(catalogInput(1), {
  origin,
  port: 4174,
  settings: features(),
  compiled: true,
});
const backend = await stand.start();
const web = await startApp({ directory: resolve('dist/client'), host: '127.0.0.1', port: 4173 });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox'],
});
const context = await browser.newContext({
  viewport: { width: 1440, height: 940 },
  reducedMotion: 'reduce',
  locale: 'ru-RU',
  timezoneId: 'Europe/Moscow',
});
context.setDefaultTimeout(7500);
const guest = await context.newPage(),
  org = await context.newPage();
const errors = [],
  checks = [];
let lost = false;
const ids = [],
  external = [];
const synthetic = '@synthetic_demo';
const button = (page, name) => page.getByRole('button', { name, exact: true });
const screenshot = async (page, key) => {
  await page.evaluate(() => document.fonts.ready);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  checks.push({ key, overflow });
  if (overflow > 1) errors.push([key, overflow]);
  await page.screenshot({ path: join(output, key + '.png'), animations: 'disabled' });
};
async function login() {
  await org.goto(origin + '/orgs');
  await org.getByLabel('Логин').fill(backend.auth.login);
  await org.getByLabel('Пароль').fill(backend.auth.password);
  await button(org, 'Войти').click();
  await org.locator('tbody a[href*="/matches/"]').first().waitFor();
}
const logout = async () => {
  await button(org, 'Выйти').click();
  await button(org, 'Войти').waitFor();
  assert.ok(!(await org.content()).includes(synthetic));
};
const noLeak = async (page) => {
  assert.ok(!page.url().includes('synthetic_demo'));
  assert.ok(
    !JSON.stringify(await page.evaluate(() => [localStorage, sessionStorage, history.state])).includes(
      'synthetic_demo',
    ),
  );
};
async function testRequests() {
  const url = '/tournaments/mir-tankov-3x3-2026';
  await guest.goto(origin + '/tournaments');
  await guest
    .locator('a[href="' + url + '?section=info&lfg=player#team-request"]')
    .first()
    .click();
  const section = guest.locator('#team-request');
  await section.locator('form').waitFor();
  const send = button(guest, 'Отправить организатору');
  await send.click();
  await section.getByText('Проверьте поля', { exact: true }).waitFor();
  assert.equal(await guest.evaluate(() => document.activeElement.id), 'request-nick');
  assert.equal(await guest.locator('#request-consent').isChecked(), false);
  await screenshot(guest, 'request-errors');
  const fill = async (captain) => {
    if (captain) {
      await guest.locator('#request-team').fill('Ледокол');
      await guest.locator('#request-places').fill('1');
    }
    await guest.locator('#request-nick').fill(captain ? 'Лоцман' : 'Игрок Лис');
    await guest.locator('#request-contact').fill(synthetic);
    await guest.locator('#request-role').fill('Поддержка');
    await guest.locator('#request-availability').fill('После 18 часов');
    await guest.locator('#request-termsAccepted').check();
    await guest.locator('#request-consent').check();
  };
  await fill(false);
  await noLeak(guest);
  lost = true;
  await send.click();
  await button(guest, 'Повторить отправку').waitFor();
  assert.equal(await guest.locator('#request-contact').inputValue(), synthetic);
  await button(guest, 'Повторить отправку').focus();
  await guest.keyboard.press('Enter');
  await section.locator('.req-receipt').waitFor();
  assert.ok(ids[0] && ids[0] === ids[1]);
  await noLeak(guest);
  assert.ok(!(await guest.content()).includes(synthetic));
  await button(guest, 'Вернуться к условиям').click();
  await guest.setViewportSize({ width: 360, height: 800 });
  await button(guest, 'Ищем игрока').evaluate((el) =>
    el.scrollIntoView({ behavior: 'instant', block: 'center' }),
  );
  await button(guest, 'Ищем игрока').click();
  await fill(true);
  await guest
    .locator('#request-team')
    .evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'center' }));
  await screenshot(guest, 'captain-360');
  await send.click();
  await section.locator('.req-receipt').waitFor();
  assert.equal(await section.locator('a[href*="forms.yandex.ru"]').count(), 1);
  await guest.setViewportSize({ width: 1440, height: 940 });
  assert.ok(!external.some((u) => u.includes('forms.yandex.ru')));
  await login();
  await button(org, 'Подбор').click();
  await org.getByLabel('Турнир для подбора').selectOption('mir-tankov-3x3-2026');
  const list = org.locator('.desk-list');
  const captain = list.getByText('Ледокол', { exact: false });
  await captain.waitFor();
  assert.ok(!(await list.innerText()).includes(synthetic));
  await org.getByLabel('Ник, команда или номер').fill('лЕДоко');
  assert.equal(await list.locator('li').count(), 1);
  await org.getByLabel('Ник, команда или номер').clear();
  await captain.click();
  await org.getByText(synthetic, { exact: true }).waitFor();
  await button(org, 'Отметить кандидата').click();
  await org.getByLabel('Проверенный код участника').fill('verified-synthetic');
  await org.getByLabel('Личность проверена', { exact: false }).check();
  await button(org, 'Подтвердить место').click();
  await org.getByText('Напомните капитану', { exact: false }).waitFor();
  await screenshot(org, 'queue-confirmed');
  await org.getByLabel('Основание отмены').selectOption('changed_plans');
  await button(org, 'Отменить связь').click();
  await button(org, 'Отметить кандидата').waitFor();
  await list.getByText('Игрок Лис').click();
  await org.getByText('Исправить после проверки').click();
  await org.locator('#request-nick').fill('Игрок Лис 2');
  await org.getByLabel('Обращение проверено', { exact: false }).check();
  await button(org, 'Сохранить исправление').click();
  await list.getByText('Игрок Лис 2').waitFor();
  await org.getByText('Оформить отзыв').click();
  await org.getByLabel('Проверил заявителя', { exact: false }).check();
  await button(org, 'Отозвать обращение').click();
  await list.getByText('Обращение отозвано').waitFor();
  await noLeak(org);
  assert.ok(!(await org.content()).includes(synthetic));
  await org.setViewportSize({ width: 360, height: 800 });
  await screenshot(org, 'queue-360');
  await org.setViewportSize({ width: 1440, height: 940 });
  await logout();
  console.log(
    'LFG confirmed: lost reply, one receipt, no leak, proposal, confirmation, cancellation, correction, erasure and logout.',
  );
}
try {
  await context.route('**/*', async (route) => {
    const req = route.request(),
      url = new URL(req.url());
    if (![origin, api].includes(url.origin)) {
      external.push(url.href);
      return route.abort();
    }
    if (url.href.includes('synthetic_demo')) errors.push('request contact leaked');
    if (url.pathname.startsWith('/api/ycs/') && req.headers().authorization)
      errors.push('private header in public request');
    if (url.pathname === '/api/ycs/v1/requests' && req.method() === 'POST') {
      ids.push(req.postDataJSON().requestId);
      if (lost) {
        lost = false;
        const response = await route.fetch({ timeout: 5000 });
        if (response.status() !== 200) errors.push(['save', response.status()]);
        return route.abort();
      }
    }
    return route.continue();
  });
  for (const page of [guest, org]) {
    page.on('response', (r) => {
      if (r.url().endsWith('/requests')) console.log('intake', r.status());
    });
    page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
    page.on('console', (m) => {
      if (/Minified React error/.test(m.text())) errors.push(m.text().slice(0, 150));
    });
    await page.clock.setFixedTime(new Date('2026-12-12T09:00:00Z'));
  }
  if (enabled('lfg')) await testRequests();
  assert.deepEqual(errors, []);
} catch (error) {
  console.log('Runtime errors', errors, ids.length, error.message.slice(0, 800));
  for (const [key, page] of Object.entries({ guest, org }))
    await screenshot(page, 'failure-' + key).catch(() => {});
  throw error;
} finally {
  await writeFile(join(output, 'features.json'), JSON.stringify({ checks, errors }, null, 2) + '\n');
  await browser.close();
  await web.stop();
  await backend.close();
}
