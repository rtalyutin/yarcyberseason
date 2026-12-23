// PRICE is independently releasable. Do not initialize a catalog, database,
// message worker or external rate service for this matrix.
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { legacyServer, previousAuth } from './ycs-legacy.mjs';
import { startApp } from './server.mjs';

const [apiRoot, oldApi, oldWeb, out, dir] = process.argv.slice(2).map((p) => resolve(p));
assert.ok(
  out,
  'Specify API root, previous compiled API and WEB client, results directory and optionally current WEB client.',
);
const load = (path) => import(pathToFileURL(join(apiRoot, path)).href);
const { demoConfig, time } = await load('test/ycs-fixture.ts');
const { priceFixture } = await load('test/ycs-price-fixture.ts');
const { sha } = await load('dist/ycs/common.js');
const { approved, api, version } = demoConfig(['unused']);
const model = priceFixture();
const origin = 'http://127.0.0.1:4173',
  backend = 'http://127.0.0.1:4174';
const price = { approvedForDirectCustomers: true, version: model.version, checksum: sha(model) };
const root = await mkdtemp(join(tmpdir(), 'ycs-price-lab-'));
const input = join(root, 'fixture.json');
const results = [];
const quotePath = '/api/ycs/v1/quote';
const marker = 'private-note-example';
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox'],
});
async function pair(current, mode) {
  const legacy = mode === 'previous',
    ok = mode === 'approved';
  const env = legacy
    ? {}
    : {
        YCS_MODULE_ENABLED: 'true',
        YCS_MODULE_MODE: 'quote',
        YCS_PRICE_MODEL_FILE: input,
        YCS_MODULE_CONFIG: JSON.stringify({ origin, version, approved, api, ...(ok ? { price } : {}) }),
      };
  const website = await startApp({
    directory: current ? dir || resolve('dist/client') : oldWeb,
    host: '127.0.0.1',
    port: 4173,
  });
  const server = await legacyServer(legacy ? oldApi : apiRoot, origin, env, () => time);
  const context = await browser.newContext({
    viewport: { width: 375, height: 820 },
    reducedMotion: 'reduce',
    locale: 'ru-RU',
  });
  const errors = [],
    quotes = [];
  context.setDefaultTimeout(10000);
  try {
    const page = await context.newPage();
    await page.clock.setFixedTime(new Date(time));
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (message) => {
      if (/Minified React error/.test(message.text())) errors.push(message.text());
    });
    await context.route('**/*', (route) => {
      const req = route.request(),
        url = new URL(req.url());
      if ((req.postData() || '').includes(marker) || req.url().includes(marker))
        errors.push('private note transmitted');
      if (url.origin === backend && url.pathname.startsWith('/api/ycs/')) {
        if (url.pathname !== quotePath || req.headers().authorization)
          errors.push('sports or private data in price request');
        if (req.method() === 'POST') quotes.push(req.postDataJSON());
      }
      if (![origin, backend].includes(url.origin)) return route.abort();
      return route.continue();
    });
    await page.goto(origin + '/corporate#order');
    await page.locator('.site-shell').waitFor();
    if (current) {
      const shown = page.locator('#order .order-price strong');
      const price = shown.filter({ hasText: '₽' });
      const unavailable = shown.filter({ hasText: 'Расчёт временно недоступен' });
      const note = page.locator('#order-note');
      const preview = page.getByLabel('Текст обращения', { exact: true });
      await (ok ? price : unavailable).waitFor();
      await note.fill(marker);
      assert.equal((await preview.inputValue()).includes('₽'), ok);
      assert.ok((await preview.inputValue()).includes(marker));
      if (ok) {
        const suspend = async (key) => {
          await page.evaluate(
            (k) =>
              window.dispatchEvent(
                k.startsWith('page') ? new PageTransitionEvent(k, { persisted: true }) : new Event(k),
              ),
            key,
          );
          await unavailable.waitFor();
          assert.doesNotMatch(await preview.inputValue(), /₽/);
        };
        for (const [off, on] of [
          ['offline', 'online'],
          ['pagehide', 'pageshow'],
        ]) {
          await suspend(off);
          await page.evaluate(
            (k) =>
              window.dispatchEvent(
                k.startsWith('page') ? new PageTransitionEvent(k, { persisted: true }) : new Event(k),
              ),
            on,
          );
          await price.waitFor();
          assert.equal(await note.inputValue(), marker);
          assert.ok((await preview.inputValue()).includes(await price.innerText()));
        }
        // Delay one response while choosing a different mode. A late value cannot overwrite the custom request.
        const delayed = Promise.withResolvers(),
          release = Promise.withResolvers(),
          done = Promise.withResolvers();
        await page.route(
          backend + quotePath,
          async (route) => {
            try {
              const reply = await route.fetch();
              delayed.resolve();
              await release.promise;
              await route.fulfill({ response: reply });
            } finally {
              done.resolve();
            }
          },
          { times: 1 },
        );
        await page.locator('#order-count').fill('16');
        const timeout = AbortSignal.timeout(6000);
        await Promise.race([
          delayed.promise,
          new Promise((_, reject) =>
            timeout.addEventListener('abort', () => reject(Error('Late quotation was not requested')), {
              once: true,
            }),
          ),
        ]);
        await page.locator('#order-count').fill('24');
        release.resolve();
        await done.promise;
        assert.doesNotMatch(await preview.inputValue(), /₽/);
        await page.locator('#order-count').fill('8');
        await price.waitFor();
        await page.clock.setFixedTime(new Date(model.validUntil));
        await page.evaluate(() => window.dispatchEvent(new Event('focus')));
        await unavailable.waitFor();
        assert.doesNotMatch(await preview.inputValue(), /₽/);
        assert.equal(await note.inputValue(), marker);
        assert.ok(
          !(
            await page.getByRole('link', { name: 'Написать на почту', exact: true }).getAttribute('href')
          ).includes('%E2%82%BD'),
        );
      }
      if (!legacy) {
        // The expiry check above deliberately moved the browser past the price book's end.
        await page.clock.setFixedTime(new Date(time));
        const game = page.getByLabel('Игра и формат', { exact: true });
        const individual = shown.filter({ hasText: 'Нужен индивидуальный расчёт' });
        const start = quotes.length;
        await page.goto(origin + '/corporate?service=staff&game=nhl-xbox&count=8#order');
        await individual.waitFor();
        assert.deepEqual(quotes.slice(start).map((q) => q.game), ['nhl-xbox']);
        assert.equal(await game.locator('option').count(), 13);
        assert.match(await preview.inputValue(), /NHL · Xbox · Участников — 8/);
        await note.fill(marker);
        await game.selectOption('fc');
        await (ok ? price : unavailable).waitFor();
        assert.match(await preview.inputValue(), /EA SPORTS FC · PlayStation/);
        await game.selectOption('fc-xbox');
        await individual.waitFor();
        assert.equal(await note.inputValue(), marker);
        assert.equal(new URL(page.url()).searchParams.get('game'), 'fc-xbox');
        assert.equal(quotes.at(-1).game, 'fc-xbox');
        assert.match(await preview.inputValue(), /EA SPORTS FC · Xbox · Участников — 8/);
        assert.doesNotMatch(await preview.inputValue(), /PlayStation|₽/);
        const beforeInvalid = quotes.length;
        await page.goto(origin + '/corporate?game=fc&game=nhl-ps&count=0#order');
        await page.locator('#order-game-hint').waitFor();
        await page.locator('#order-count-error').waitFor();
        assert.equal(quotes.length, beforeInvalid);
        assert.doesNotMatch(await preview.inputValue(), /CS2|Участников —|Команд —|₽/);
      }
      assert.ok(quotes.length > 0);
      for (const body of quotes)
        assert.deepEqual(Object.keys(body).sort(), ['broadcast', 'count', 'game', 'mode', 'version']);
    } else assert.equal(quotes.length, 0);
    await page.clock.setFixedTime(new Date(time));
    await page.goto(origin + '/orgs');
    await page.getByLabel('Логин').fill(previousAuth.login);
    await page.getByLabel('Пароль').fill(previousAuth.password);
    await page.getByRole('button', { name: 'Войти' }).click();
    await page.locator('tbody a[href*="/matches/"]').first().waitFor();
    await page.locator('.orgs-filters select').first().selectOption('dota2-autumn-2026');
    assert.equal(await page.locator('.orgs-table tbody tr').count(), 47);
    assert.equal(await page.locator('tbody a.orgs-air').count(), legacy ? 0 : 9);
    if (current && !legacy && !ok)
      await page.locator('.orgs-notice').filter({ hasText: 'CFG-PRICE' }).waitFor();
    assert.deepEqual(errors, []);
    const check = {
      web: current ? 'price' : 'previous',
      api: mode,
      dotaRows: 47,
      links: legacy ? 0 : 9,
      estimate: current && ok,
      errors: errors.length,
    };
    results.push(check);
    console.log('PRICE', check.web, mode, 'passed');
  } finally {
    await context.close();
    await server.close();
    await website.stop();
  }
}
try {
  await mkdir(out, { recursive: true });
  await writeFile(input, JSON.stringify(model), { mode: 0o600 });
  for (const [current, mode] of [
    [false, 'previous'],
    [false, 'approved'],
    [true, 'previous'],
    [true, 'unapproved'],
    [true, 'approved'],
  ])
    await pair(current, mode);
  await writeFile(join(out, 'price.json'), JSON.stringify(results, null, 2) + '\n');
} finally {
  await browser.close();
  await rm(root, { recursive: true, force: true });
}
