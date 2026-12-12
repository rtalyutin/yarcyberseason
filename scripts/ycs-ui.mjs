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
try {
  for (const width of [360, 768, 1440]) {
    const context = await browser.newContext({
      viewport: { width, height: width === 360 ? 820 : 1000 },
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
