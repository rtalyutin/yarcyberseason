import { paintedContrast } from './ycs-ink.mjs';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { startApp } from './server.mjs';
import { getTournament } from '../src/data/tournaments/index.js';

const output = resolve(process.argv[2] || 'dist/contrast');
const widths = process.argv[3] ? process.argv[3].split(',').map(Number) : [360, 768, 1440];
const directory = resolve(process.argv[4] || 'dist/client');
const root = '/tournaments/mir-tankov-3x3-2026';
const captain = getTournament(root.split('/').pop()).primaryAction.target;
await mkdir(output, { recursive: true });
const site = await startApp({ directory, host: '127.0.0.1', port: 0 });
const origin = 'http://127.0.0.1:' + site.server.address().port;
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox'],
});
const states = [],
  errors = [],
  external = new Set();
const labels = { cs2: 'CS2', dota2: 'Dota 2', corporate: 'Корпоративная' };
async function switchTheme(page, from, to) {
  const toggle = page.locator('.ycs-header-toggle');
  if (await toggle.isVisible()) {
    await toggle.press('Enter');
    const panel = page.locator('.ycs-header-panel');
    await panel.getByRole('button', { name: labels[to], exact: true }).press('Enter');
    await panel.waitFor({ state: 'hidden' });
    await page.waitForFunction(() => document.activeElement?.matches('.ycs-header-toggle'));
  } else if (from === 'cs2') {
    await page.locator('.cs2-theme-choice select').press(to === 'corporate' ? 'End' : 'ArrowDown');
  } else {
    await page
      .locator('.ycs-header-theme')
      .getByRole('button', { name: labels[to], exact: true })
      .press('Space');
  }
  await page.locator('.site-shell[data-ycs-theme="' + to + '"]').waitFor();
}
async function capture(page, state) {
  await page.evaluate(async () => {
    document.activeElement?.blur();
    window.scrollTo({ top: 0, behavior: 'instant' });
    await document.fonts.ready;
    await Promise.all(
      [...document.querySelectorAll('.mt-tournament img')].map((img) => {
        img.loading = 'eager';
        return img.decode();
      }),
    );
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
  const result = await page.evaluate(() => {
    const node = document.querySelector('.mt-tournament');
    const selected = node.querySelector('.mt-tabs [aria-current=page]');
    const clip = selected.closest('.mt-tabs').getBoundingClientRect();
    const box = selected.getBoundingClientRect();
    return {
      width: innerWidth,
      theme: node.closest('[data-theme]').dataset.theme,
      section: node.dataset.section,
      overflow: document.documentElement.scrollWidth - innerWidth,
      tabs: node.querySelectorAll('.mt-tabs a').length,
      activeTabInView: box.left >= clip.left - 1 && box.right <= clip.right + 1,
      actions: [...node.querySelectorAll('.mt-register')].map((a) => a.href),
      labels: [...node.querySelectorAll('h2,h3')].map((e) => e.innerText),
      documents: [...document.querySelectorAll('a[href*="reglament-mir-tankov"]')].map(
        (a) => a.href.split('#')[0],
      ),
      pending: !!node.querySelector('.mt-pdf-pending'),
    };
  });
  const { actions, labels: titles, documents, pending, ...brief } = result;
  const key = [brief.width, brief.theme, brief.section, state].join('-');
  assert.equal(brief.tabs, 5);
  assert.ok(actions.length > 0 && actions.every((url) => url === captain));
  if (brief.section === 'info')
    for (const title of ['О турнире', 'Призы турнира', 'Партнёры турнира']) assert.ok(titles.includes(title));
  if (pending) assert.equal(documents.length, 0);
  else {
    assert.ok(documents.length >= 2);
    assert.ok(documents[0].includes('?v=4'));
    assert.equal(new Set(documents).size, 1);
  }
  if (brief.overflow > 1) errors.push([key, 'overflow']);
  if (!brief.activeTabInView) errors.push([key, 'active tab clipped']);
  const roles = [
    ['h1', '.mt-cover h1'],
    ['logo', '.mt-brand'],
    ['registration', '.mt-register'],
    ['PDF', '.mt-actions a:not(.mt-register),.mt-pdf-pending'],
    ['tab', '.mt-tabs a'],
    ['facts', '.mt-facts'],
    ['contact', '.mt-contact'],
    ['prize', '.mt-mvp'],
    ['heading', '.mt-body h2,.mt-body h3'],
    ['hint', '.mt-example'],
    ['link', 'a,button'],
    ['copy', '.mt-tournament'],
  ];
  const report = await paintedContrast(page, '.mt-tournament', roles, join(output, key + '.png'));
  for (const required of ['h1', 'registration', 'PDF', 'tab', 'facts'])
    if (!report.byPart[required]) errors.push([key, 'no pixels for ' + required]);
  const row = { ...brief, state, document: pending ? 'pending' : 'verified-link', ...report };
  states.push(row);
  console.log(
    key,
    report.small?.contrast,
    report.large?.contrast,
    brief.activeTabInView ? '' : 'tab clipped',
  );
}
try {
  for (const width of widths) {
    const context = await browser.newContext({
      viewport: { width, height: width < 600 ? 820 : 1000 },
      reducedMotion: 'reduce',
      timezoneId: 'Europe/Moscow',
      locale: 'ru-RU',
      deviceScaleFactor: 1,
    });
    await context.route('**/*', (r) => {
      const u = new URL(r.request().url());
      if (u.origin === origin) return r.continue();
      external.add(u.host);
      return r.abort();
    });
    context.setDefaultTimeout(7500);
    const page = await context.newPage();
    page.on('pageerror', (e) => errors.push(e.message.slice(0, 100)));
    page.on('console', (m) => {
      if (/Minified React error/.test(m.text())) errors.push('hydration');
    });
    await page.clock.setFixedTime(new Date('2026-12-12T09:00:00Z'));
    await page.goto(origin + root);
    const main = page.locator('.mt-tournament[data-section="info"]');
    await main.waitFor();
    await capture(page, 'default');
    let theme = states.at(-1).theme;
    const themes = theme === 'cs2' ? ['dota2', 'corporate', 'cs2'] : ['cs2', 'corporate', 'dota2'];
    for (const to of themes) {
      if (to !== theme) await switchTheme(page, theme, to);
      theme = to;
      await main.waitFor();
      await capture(page, 'switch');
      await page.reload();
      await page
        .locator('.site-shell[data-theme="' + theme + '"] .mt-tournament[data-section="info"]')
        .waitFor();
      await capture(page, 'reload');
      const tabs = page.locator('.mt-tabs a');
      for (const index of [1, 2, 3, 4, 0]) {
        const tab = tabs.nth(index);
        const section = new URL(await tab.getAttribute('href'), origin).searchParams.get('section');
        await tab.press('Enter');
        await page.locator('.mt-tournament[data-section="' + section + '"]').waitFor();
        if (index !== 0) await capture(page, 'keyboard');
        if (await page.locator('.mt-example').count()) {
          const select = page.locator('.mt-example select');
          for (const [size, rounds, games, places] of [
            [8, 2, 14, 4],
            [9, 2, 16, 6],
            [10, 2, 18, 6],
            [11, 1, 10, 6],
            [12, 1, 11, 6],
            [13, 1, 12, 8],
            [16, 1, 15, 8],
          ]) {
            await select.selectOption(String(size));
            assert.deepEqual((await page.locator('.mt-example dd').allInnerTexts()).map(Number), [
              rounds,
              games,
              places,
            ]);
          }
        }
      }
    }
    await context.close();
  }
  assert.equal(external.has('forms.yandex.ru'), false);
  assert.deepEqual(errors, []);
} finally {
  await writeFile(
    join(output, 'contrast.json'),
    JSON.stringify({ browser: browser.version(), states, errors }, null, 2) + '\n',
  );
  await browser.close();
  await site.stop();
}
