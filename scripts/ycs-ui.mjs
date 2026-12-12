import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { startApp } from './server.mjs';
import { getTournament } from '../src/data/tournaments/index.js';

const output = resolve(process.argv[2] || 'dist/ui-checks');
await mkdir(output, { recursive: true });
const web = await startApp({ host: '127.0.0.1', port: 0 });
const base = 'http://127.0.0.1:' + web.server.address().port;
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox'],
});
const errors = [],
  checks = [];
const tank = getTournament('mir-tankov-3x3-2026');
const root = '/tournaments/' + tank.slug;
async function audit(page, label, theme, width, image = true) {
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  const result = await page.evaluate(() => ({
    heading: document.querySelector('h1')?.innerText,
    overflow: document.documentElement.scrollWidth - innerWidth,
    title: document.title,
    missingImage: [...document.images]
      .filter((el) => el.complete && !el.naturalWidth && el.getBoundingClientRect().width > 0)
      .map((e) => e.getAttribute('src')),
    canonical: document.querySelector('[rel=canonical]')?.getAttribute('href'),
    horizontal: [...document.querySelectorAll('main h1,main h2,main input,main button,main select')]
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width && (r.left < -2 || r.right > innerWidth + 2);
      })
      .map((el) => el.id || el.tagName),
  }));
  checks.push({ width, theme, label, ...result });
  if (result.overflow > 1) errors.push([label, theme, width, 'overflow', result.overflow]);
  if (!result.heading) errors.push([label, theme, width, 'heading']);
  if (image)
    await page.screenshot({
      path: join(output, label + '-' + theme + '-' + width + '.png'),
      animations: 'disabled',
    });
}
async function staticContent() {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 360, height: 820 },
  });
  const page = await context.newPage();
  await context.route('**/*', (r) => (new URL(r.request().url()).origin === base ? r.continue() : r.abort()));
  for (const path of ['/', '/corporate', root, '/matches', '/orgs', '/webmcp']) {
    await page.goto(base + path);
    const theme = path === '/corporate' ? 'corporate' : 'cs2';
    assert.equal(await page.locator('.site-shell').count(), 1);
    assert.ok((await page.locator('head link[rel=stylesheet]').count()) >= 3);
    if (path === '/orgs') {
      await page.getByLabel('Логин').waitFor();
      assert.equal(await page.locator('tbody').count(), 0);
    }
    if (path === root) await page.locator('.mt-register').first().waitFor();
    if (path === '/') {
      assert.equal(await page.locator('main').count(), 1);
      assert.equal(
        await page.locator('head link[href*="OrganizerPage"],head link[href*="TournamentOrder"]').count(),
        0,
      );
    }
    if (path === '/corporate') await page.locator('#order').waitFor();
    await audit(page, 'static-' + (path.slice(1).replaceAll('/', '-') || 'home'), theme, 360, false);
  }
  await context.close();
}
async function independentLoads() {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 940 },
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  context.setDefaultTimeout(7500);
  await page.clock.setFixedTime(new Date('2026-12-12T09:00:00Z'));
  let dropped = false;
  await context.route('**/*', (r) => {
    const url = new URL(r.request().url());
    if (url.origin !== base) return r.abort();
    if (/\/TournamentOrder-[\w-]+\.js$/.test(url.pathname)) {
      dropped = true;
      return r.abort();
    }
    return r.continue();
  });
  await page.goto(base + '/');
  await page.getByRole('heading', { level: 1 }).first().waitFor();
  const fonts = await page.evaluate(async () => {
    const load = async (text) =>
      (await document.fonts.load('16px "YCS Sans"', text)).map((f) => f.unicodeRange);
    return { normal: await load('Кубок ЯКС'), extra: await load('α') };
  });
  assert.ok(fonts.normal.length > 0 && fonts.extra.length > 0);
  assert.notDeepEqual(fonts.normal, fonts.extra);
  assert.equal(dropped, false);
  await page.goto(base + '/corporate');
  await page
    .locator('.ycs-loading-section[role=alert]')
    .getByRole('link', { name: 'Написать организатору' })
    .waitFor();
  assert.ok(dropped);
  await page.locator('.operator-hero h1').waitFor();
  await page.locator('.operator-hero a[href^="https://t.me/"]').first().waitFor();
  assert.equal(await page.locator('input[type=password]').count(), 0);
  await audit(page, 'service-unavailable', 'corporate', 1440, false);
  await context.close();
}
try {
  await staticContent();
  await independentLoads();
  for (const width of [360, 768, 1440]) {
    const context = await browser.newContext({
      viewport: { width, height: width === 360 ? 820 : 1000 },
      locale: 'ru-RU',
      timezoneId: 'Europe/Moscow',
      reducedMotion: 'reduce',
    });
    context.setDefaultTimeout(7500);
    await context.route('**/*', (r) =>
      new URL(r.request().url()).origin === base ? r.continue() : r.abort(),
    );
    const page = await context.newPage();
    page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
    page.on('console', (m) => {
      if (/Minified React error/.test(m.text())) errors.push(m.text().slice(0, 145));
    });
    await page.clock.setFixedTime(new Date('2026-12-12T09:00:00Z'));
    await page.goto(base + '/');
    for (const theme of ['cs2', 'dota2', 'corporate']) {
      await page.evaluate((t) => localStorage.setItem('ycs-theme', t), theme);
      const open = async (path) => {
        await page.goto(base + path, { waitUntil: 'domcontentloaded' });
        await page.locator('.site-shell[data-theme="' + theme + '"]').waitFor();
        await page.waitForLoadState('load');
      };
      await open(theme === 'corporate' ? '/corporate' : '/');
      await audit(page, 'home', theme, width);
      if (theme === 'dota2')
        assert.equal(await page.locator('#root').getAttribute('data-initial-theme'), 'dota2');
      const official = page.locator('a[href="' + tank.primaryAction.target + '"]');
      await official.first().waitFor();
      assert.equal(await official.first().getAttribute('target'), '_blank');
      await page
        .locator('a[href="' + root + '?section=info"]')
        .first()
        .click();
      await page.locator('.mt-tournament[data-section="info"]').waitFor();
      await audit(page, 'registration', theme, width);
      const tabs = page.locator('.mt-tabs a');
      assert.equal(await tabs.count(), 5);
      await page.evaluate(() => document.fonts.ready);
      assert.ok(
        await tabs.evaluateAll((items) =>
          items.every((link) => {
            const { left, right, height } = link.getBoundingClientRect();
            return left >= 0 && right <= innerWidth + 1 && height >= 44;
          }),
        ),
        'Each registration tab must be reachable and visible.',
      );
      for (const i of [1, 2, 3, 4, 0]) {
        const to = new URL(await tabs.nth(i).getAttribute('href'), base);
        const section = to.searchParams.get('section');
        await tabs.nth(i).click();
        await page.locator('.mt-tournament[data-section="' + section + '"]').waitFor();
        assert.equal(await page.locator('.mt-tabs [aria-current=page]').count(), 1);
        assert.equal(
          await page.locator('.mt-register').first().getAttribute('href'),
          tank.primaryAction.target,
        );
        await audit(page, 'tank-' + section, theme, width, false);
      }
      await open(root + '/');
      await page.locator('.mt-tournament[data-section=info]').waitFor();
      await open('/matches/');
      await audit(page, 'calendar', theme, width);
      const date = page.getByLabel('Дата МСК', { exact: true });
      const field = page.locator('.calendar-date-display');
      assert.equal((await field.innerText()).trim(), 'Все даты');
      await date.focus();
      assert.ok(await field.isHidden());
      await date.fill('2026-12-24');
      await page.keyboard.press('Tab');
      assert.equal((await field.innerText()).trim(), '24.12.2026');
      assert.equal(new URL(page.url()).searchParams.get('date'), '2026-12-24');
      await date.fill('');
      await page.getByRole('combobox', { name: 'Дисциплина', exact: true }).selectOption('dota2');
      await page.getByRole('combobox', { name: 'Турнир', exact: true }).selectOption('dota2-autumn-2026');
      await page.getByLabel('Команда', { exact: true }).fill('лЕТо');
      await page.getByRole('combobox', { name: 'Статус', exact: true }).selectOption('completed');
      const series = page.locator('.calendar-game');
      if (!(await series.count())) await page.getByLabel('Команда', { exact: true }).fill('LETO');
      const count = await series.count();
      assert.ok(count > 0);
      const link = page.url();
      assert.ok(link.includes('team=') && link.includes('tournament='));
      await series.first().getByText('К матчу').click();
      await page.locator('.mc-scoreboard').waitFor();
      await page.goBack();
      await page.locator('.calendar-page').waitFor();
      assert.equal(page.url(), link);
      assert.equal(await series.count(), count);
      await page.reload();
      await page.waitForFunction(
        (count) => document.querySelectorAll('.calendar-game').length === count,
        count,
      );
      assert.ok(!(await page.title()).includes('LETO'));
      if (theme === 'cs2') {
        // An external URL may contain arbitrary query parameters. Neither
        // sharing nor copy recovery may include any of them.
        await page.evaluate(() => {
          history.replaceState({}, '', location.href + '&token=fixture-only#private-fragment');
          Object.defineProperty(navigator, 'clipboard', {
            value: {
              writeText: async () => {
                throw Error('denied');
              },
            },
            configurable: true,
          });
        });
        await page.getByRole('button', { name: 'Скопировать ссылку', exact: true }).click();
        const fallback = page.getByLabel('Ссылка для копирования', { exact: true });
        const provided = await fallback.inputValue();
        assert.equal(provided, link);
        const clean = await browser.newContext({ locale: 'ru-RU', timezoneId: 'Europe/Moscow' });
        try {
          await clean.route('**/*', (r) =>
            new URL(r.request().url()).origin === base ? r.continue() : r.abort(),
          );
          const other = await clean.newPage();
          await other.clock.setFixedTime(new Date('2026-12-12T09:00:00Z'));
          await other.goto(provided);
          await other.waitForFunction(
            (count) => document.querySelectorAll('.calendar-game').length === count,
            count,
          );
          assert.equal(
            await other.getByLabel('Команда', { exact: true }).inputValue(),
            new URL(link).searchParams.get('team'),
          );
        } finally {
          await clean.close();
        }
        await page.getByLabel('Команда', { exact: true }).fill('Ищу соперника');
        await fallback.waitFor({ state: 'detached' });
      }
      await page.getByLabel('Команда', { exact: true }).fill('Несуществующая команда');
      await page.getByText('Матчи не найдены').waitFor();
      await page.getByText('Сбросить фильтры').click();
      assert.equal(new URL(page.url()).search, '');
    }
    await context.close();
  }
  assert.deepEqual(errors, []);
  console.log('YCS UI', checks.length, 'verified states');
} finally {
  await writeFile(join(output, 'checks.json'), JSON.stringify({ errors, checks }, null, 2) + '\n');
  await browser.close();
  await web.stop();
}
