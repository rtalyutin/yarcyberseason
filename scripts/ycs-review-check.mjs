import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { startApp } from './server.mjs';
import { catalogInput } from './ycs-catalog.mjs';

const root = resolve(process.argv[2] || '../Tg-mcp');
const output = resolve(process.argv[3] || 'dist/review');
const version = process.argv[4] || 'after';
const directory = resolve(process.argv[5] || 'dist/client');
const themes = (process.argv[6] || 'cs2,dota2,corporate').split(',');
const widths = (process.argv[7] || '1440,360').split(',').map(Number);
const load = (path) => import(pathToFileURL(join(root, path)).href);
const { database, demoConfig, server, pilot, time, isolatedMedia } = await load('test/ycs-fixture.ts');
const { importCatalog } = await load('src/ycs/catalog.ts');
const { features } = await load('test/ycs-demo-config.ts');
const origin = 'http://127.0.0.1:4173',
  api = 'http://127.0.0.1:4174';
const input = catalogInput(1);
const air = (await pilot(1, true)).events[1];
const game = air.tournament.stages[0].matches[0];
const date = new Date(time).toISOString();
Object.assign(air.tournament, {
  status: 'active',
  statusLabel: 'Турнир идёт',
  dates: { start: '2026-12-12', end: '2026-12-14', display: '12–14 декабря 2026' },
  title: 'Учебный кубок · проверка эфира',
});
Object.assign(game, { status: 'live', liveConfirmedAt: date, scheduledAt: date });
delete air.tournament.primaryAction;
const db = await database();
const ids = input.events.map((e) => e.tournament.id).concat(air.tournament.id);
const cfg = { ...demoConfig(ids), origin, ...features() };
const first = await importCatalog(db, input, cfg, { activate: true, expected: null, now: time });
const backend = await server(db, cfg, { port: 4174, compiled: true, mediaStore: isolatedMedia() });
const web = await startApp({ directory, host: '127.0.0.1', port: 4173 });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox'],
});
await mkdir(output, { recursive: true });
const errors = [],
  checks = [],
  tested = [];
const thumb = version === 'after';
const summary = () => ({
  version,
  fixedTime: date,
  tool: browser.version(),
  contentHash: createHash('sha256')
    .update(JSON.stringify([input, air]))
    .digest('hex'),
  checks,
  errors,
  tested,
});
const save = () =>
  writeFile(join(output, 'review-' + version + '.json'), JSON.stringify(summary(), null, 2) + '\n');
const pathCs = '/tournaments/cs2-august-2026/matches/cs2-aug-upper-sf-1';
const pathDota = '/tournaments/dota2-autumn-2026/matches/final-1';
const pathTanks = '/tournaments/mir-tankov-3x3-2026';
const pathDays = '/tournaments/dota2-autumn-2026/matchday';
let live = false;
const capture = async (page, theme, width, scene) => {
  const key = [scene, theme, width].join('-');
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images]
        .filter((el) => el.getBoundingClientRect().top < innerHeight * 1.6)
        .map((el) => el.decode().catch(() => {})),
    );
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
  const result = await page.evaluate(() => {
    const bounds = (el) => el.getBoundingClientRect();
    const elements = (selector) =>
      [...document.querySelectorAll(selector)].filter((n) => bounds(n).width && bounds(n).height);
    const clipped = elements(
      'main h1,main h2,main .mc-score,main .mc-map-caption,header.ycs-header .ycs-header-row,main button,main a',
    )
      .filter((el) => {
        if (el.closest('[hidden],.md2-days,.tn-section-nav, .mc-table-scroll, [aria-hidden=true]'))
          return false;
        const strip = el.closest('.mc-map-picker');
        if (strip && getComputedStyle(strip).overflowX === 'auto') return false;
        const rect = bounds(el);
        return (
          rect.right > innerWidth + 2 ||
          rect.left < -2 ||
          (el.clientWidth &&
            el.scrollWidth > el.clientWidth + 5 &&
            getComputedStyle(el).overflowX === 'hidden')
        );
      })
      .map((e) => [e.className, e.innerText?.slice(0, 40)]);
    return {
      overflow: document.documentElement.scrollWidth - innerWidth,
      clipped,
      scoreObstructions: elements('.mc-score').flatMap((el) => {
        const score = bounds(el);
        return elements('.mc-date,.mc-round,.mc-status,.mc-team')
          .filter((s) => {
            const b = bounds(s);
            return (
              score.right > b.left + 1 &&
              score.left < b.right - 1 &&
              score.top < b.bottom - 1 &&
              score.bottom > b.top + 1
            );
          })
          .map((s) => s.className);
      }),
      rows: elements('.ds-table tbody tr').length,
      heading: document.querySelector('main h1')?.innerText,
      score: document.querySelector('.mc-score')?.innerText,
      selected: document.querySelector('.mc-map-tile.is-selected')?.innerText,
      units: document.querySelector('.mc-map-numbers dt')?.innerText,
      ceramic: document.querySelector('.site-shell')?.getAttribute('data-ceramic'),
      missing: elements('img')
        .filter((i) => i.complete && !i.naturalWidth)
        .map((i) => i.getAttribute('src')),
      form: elements('main a[href^="https://forms.yandex.ru/"]').length,
      channels: elements('main a[href^="https://example.org/"]').map((a) => a.href),
    };
  });
  const shot = await page.screenshot({
    path: join(output, key + '.jpg'),
    quality: 90,
    animations: 'disabled',
    type: 'jpeg',
  });
  checks.push({
    key,
    theme,
    width,
    scene,
    ...result,
    sha256: createHash('sha256').update(shot).digest('hex'),
  });
  if (result.overflow > 1 || result.clipped.length || result.missing.length)
    errors.push([key, result.overflow, result.clipped, result.missing]);
  if (thumb && result.scoreObstructions.length) errors.push([key, 'score', result.scoreObstructions]);
  if (scene === 'stats') assert.ok(result.rows > 0, key);
  if (
    thumb &&
    theme === 'dota2' &&
    ['home', 'live', 'calendar', 'match', 'dota', 'directory', 'stats'].includes(scene)
  )
    assert.equal(result.ceramic, 'true', key);
  if (scene === 'home' || scene === 'live') assert.equal(result.form, 1, key);
  if (scene === 'live' && thumb) assert.equal(new Set(result.channels).size, 2, key);
  if (scene === 'dota') {
    assert.match(result.score, /3\s*:\s*0/);
    assert.match(result.selected, /Убийства/);
    assert.match(result.selected, /34\s*:\s*49/);
    assert.match(result.selected, /Победа Team Leto/);
  }
  if (scene === 'match') {
    assert.match(result.units, /Раунды/i);
    if (thumb) assert.match(result.selected, /Раунды/i);
  }
};
async function visit(theme, width) {
  const context = await browser.newContext({
    viewport: { width, height: width >= 1200 ? 1000 : width > 500 ? 1024 : 816 },
    hasTouch: width < 800,
    reducedMotion: 'reduce',
    locale: 'ru-RU',
    timezoneId: 'Europe/Moscow',
  });
  const page = await context.newPage();
  page.setDefaultTimeout(7500);
  page.on('pageerror', (e) => errors.push([theme, width, e.message.slice(0, 135)]));
  page.on('console', (m) => {
    if (/Minified React error/.test(m.text())) errors.push([theme, width, m.text().slice(0, 130)]);
  });
  await page.clock.setFixedTime(new Date(time));
  await context.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (![origin, api].includes(url.origin)) return route.abort();
    return route.continue();
  });
  await context.addInitScript((value) => {
    if (!localStorage.getItem('ycs-theme')) localStorage.setItem('ycs-theme', value);
  }, theme);
  const open = async (path, ready) => {
    const response = page.waitForResponse(
      (r) => r.url().startsWith(api + '/api/ycs/v1/matches?') && r.status() === 200,
    );
    await page.goto(origin + path, { waitUntil: 'domcontentloaded' });
    await response;
    await page.locator('.site-shell[data-ycs-theme="' + theme + '"]').waitFor();
    await page.locator('.catalog-notice').waitFor({ state: 'hidden' });
    if (ready) await page.locator(ready).first().waitFor();
  };
  const shot = (scene) => capture(page, theme, width, scene);
  try {
    await open(theme === 'corporate' ? '/corporate' : '/', 'main a[href^="https://forms.yandex.ru/"]');
    if (live && theme === 'corporate')
      await page
        .locator('.operator-announcements')
        .first()
        .evaluate((el) => el.scrollIntoView({ block: 'start' }));
    await shot(live ? 'live' : 'home');
    if (!live) {
      await open('/tournaments', '.directory-card');
      await page.locator('.directory-count').evaluate((el) => el.scrollIntoView({ block: 'start' }));
      await shot('directory');
      await open(pathCs + '?map=2', '.mc-map-tile');
      await page.locator('.mc-map-tile').nth(1).click();
      await page.locator('.mc-scoreboard').evaluate((el) => el.scrollIntoView({ block: 'start' }));
      await shot('match');
      await open(pathDota + '?map=3', '.mc-map-tile');
      await page.locator('.mc-map-tile').nth(2).click();
      await page.locator('.mc-scoreboard').evaluate((el) => el.scrollIntoView({ block: 'start' }));
      await shot('dota');
      await open('/tournaments/dota2-autumn-2026?section=swiss', '.ds-table tbody tr');
      await page
        .locator('.ds-table-frame')
        .first()
        .evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().top - (innerWidth > 760 ? 15 : 78)));
      await shot('stats');
      await open('/matches?game=dota2&tournament=dota2-autumn-2026&status=completed', '.calendar-game');
      await page.waitForFunction(
        () => document.querySelector('[aria-label="Турнир"]')?.value === 'dota2-autumn-2026',
      );
      await shot('calendar');
      if (thumb && process.env.YCS_REVIEW_INTERACTIONS === '1')
        await interactions({ page, open, theme, width, shot });
    }
    console.log(version, live ? 'live' : 'regular', theme, width, 'captured');
  } catch (e) {
    await page.screenshot({ path: join(output, 'failure.png') }).catch(() => {});
    console.error('Failed', theme, width, page.url(), errors.slice(-3));
    throw e;
  } finally {
    await context.close();
    await save();
  }
}
async function interactions({ page, open, theme, width }) {
  const mobile = width < 1200;
  const record = (check) => tested.push([theme, width, check]);
  const visible = (selector) => page.locator(selector).first().waitFor();
  const focus = (selector) => page.waitForFunction((sel) => document.activeElement?.matches(sel), selector);
  const key = (button) => page.keyboard.press(button);
  const other = theme === 'cs2' ? 'dota2' : 'cs2';
  const switchTo = async (from, to) => {
    const label = { cs2: 'CS2', dota2: 'Dota 2', corporate: 'Корпоративная' }[to];
    const toggle = page.locator('.ycs-header-toggle');
    if (mobile) {
      await toggle.tap();
      await visible('.ycs-header-panel .ycs-theme-switcher');
      await page
        .locator('.ycs-header-panel')
        .getByRole('button', { name: label, exact: true })
        .press('Enter');
      await page.locator('.ycs-header-panel').waitFor({ state: 'hidden' });
      await focus('.ycs-header-toggle');
    } else if (from === 'cs2') {
      await page.locator('.cs2-theme-choice select').press(to === 'corporate' ? 'End' : 'ArrowDown');
    } else {
      await page
        .locator('.ycs-header-theme')
        .getByRole('button', { name: label, exact: true })
        .press('Space');
    }
    await visible('.site-shell[data-ycs-theme="' + to + '"]');
    assert.equal(await page.evaluate(() => localStorage.getItem('ycs-theme')), to);
    if (!mobile) await focus('.ycs-header-theme select,.ycs-header-theme [aria-pressed=true]');
  };
  const checkAfter = async (validate) => {
    const before = page.url();
    await switchTo(theme, other);
    assert.equal(page.url(), before);
    await validate();
    await switchTo(other, theme);
    assert.equal(page.url(), before);
    await validate();
  };
  const dialog = async (trigger, modal, count = 1) => {
    const button = page.locator(trigger).first();
    await button.scrollIntoViewIfNeeded();
    await button.focus();
    for (let i = 0; i < count; i++) await key('Enter');
    await visible(modal + '[open]');
    await key('Escape');
    await page.locator(modal).waitFor({ state: 'hidden' });
    await focus(trigger);
    record(trigger + ' open ESC focus');
  };
  const calendar = page.url();
  const filters = () =>
    page.locator('.calendar-filters select').evaluateAll((elements) => elements.map((e) => e.value));
  const selected = await filters();
  assert.ok(selected.includes('dota2-autumn-2026'));
  await checkAfter(async () => assert.deepEqual(await filters(), selected));
  await page.reload();
  await visible('.calendar-game');
  await page.waitForFunction(
    () => document.querySelector('[aria-label="Турнир"]')?.value === 'dota2-autumn-2026',
  );
  assert.deepEqual(await filters(), selected);
  record('theme and calendar on reload');
  const start = page.locator('.calendar-links a').first();
  await start.focus();
  await key('Control+k');
  await focus('.ycs-search input');
  await page.locator('.ycs-search input').fill('PIVNAYA KEGA');
  await visible('.ycs-search a[href="' + pathCs + '"]');
  assert.equal(page.url(), calendar);
  await key('ArrowDown');
  await focus('.ycs-search li a');
  await key('Escape');
  await focus('.calendar-links a');
  await page.locator('.ycs-search-button').click();
  await focus('.ycs-search input');
  assert.equal(await page.locator('.ycs-search input').inputValue(), '');
  await page.locator('.ycs-search input').fill('Несуществующаякоманда-проверка');
  assert.match(await page.locator('.ycs-search [role=status]').innerText(), /Совпадений нет/);
  await page.locator('.ycs-search input').fill('bobr1ki PIVNAYA KEGA');
  await page.locator('.ycs-search a[href="' + pathCs + '"]').press('Enter');
  await visible('.mc-score');
  await focus('#page-content');
  assert.equal(new URL(page.url()).pathname, pathCs);
  await page.goBack();
  await visible('.calendar-game');
  await page.waitForFunction(
    () => document.querySelector('[aria-label="Турнир"]')?.value === 'dota2-autumn-2026',
  );
  assert.equal(page.url(), calendar);
  assert.deepEqual(await filters(), selected);
  record('search focus, empty, result and Back');
  await open(pathCs + '?map=2', '.mc-map-tile.is-selected');
  const activeMap = () => page.locator('.mc-map-tile.is-selected .mc-map-name').innerText();
  await page.locator('.mc-map-tile').nth(1).locator('.mc-map-name').waitFor();
  await page.waitForFunction(
    () => document.querySelector('.mc-map-tile.is-selected .mc-map-name')?.textContent === 'Anubis',
  );
  const map3 = await page.locator('.mc-map-tile .mc-map-name').nth(2).innerText();
  await page.locator('.mc-map-tile').nth(2).press('Enter');
  assert.equal(new URL(page.url()).search, '?map=3');
  assert.equal(await activeMap(), map3);
  await checkAfter(async () => assert.equal(await activeMap(), map3));
  await page.goBack();
  await page.waitForFunction(
    () => document.querySelector('.mc-map-tile.is-selected .mc-map-name')?.textContent === 'Anubis',
  );
  await page.goForward();
  await page.waitForFunction(
    (n) => document.querySelector('.mc-map-tile.is-selected .mc-map-name')?.innerText === n,
    map3,
  );
  await page.reload();
  await visible('.mc-map-tile.is-selected');
  await page.waitForFunction(
    (n) => document.querySelector('.mc-map-tile.is-selected .mc-map-name')?.innerText === n,
    map3,
  );
  assert.match(await page.locator('.mc-map-numbers').innerText(), /Раунды/i);
  record('map keys, theme, Back, Forward, reload');
  await open(pathDays, '.md2-days [role=tab][aria-selected=true]');
  const activeDate = () => page.locator('.md2-days [aria-selected=true]').getAttribute('id');
  const before = await activeDate();
  await page.locator('.md2-days [aria-selected=true]').press('ArrowRight');
  const target = await page.evaluate(() => document.activeElement.id);
  assert.notEqual(before, target);
  assert.equal(before, await activeDate());
  await key('Space');
  assert.equal(await activeDate(), target);
  assert.equal(new URL(page.url()).searchParams.get('date'), target.replace('md-tab-', ''));
  await checkAfter(async () => assert.equal(await activeDate(), target));
  await page.locator('.md2-days [aria-selected=true]').press('ArrowLeft');
  await key('Enter');
  assert.equal(await activeDate(), before);
  await page.goBack();
  await page.waitForFunction(
    (id) => document.getElementById(id)?.getAttribute('aria-selected') === 'true',
    target,
  );
  record('day roving focus, Space, Enter, theme, Back');
  await open('/tournaments/dota2-autumn-2026?section=swiss', '.rune-egg-trigger');
  await dialog('.rune-egg-trigger', '.rr-dialog');
  await open('/about', '.org-screw');
  await dialog('.org-screw', '.org-room', 3);
  if (theme !== 'corporate') {
    await open('/', theme === 'dota2' ? '.techies-egg-trigger' : '.click-highlight-trigger');
    if (theme === 'dota2') await dialog('.techies-egg-trigger', '.techies-dialog');
    if (theme === 'cs2') await dialog('.click-highlight-trigger', '.click-highlight-film');
  }
  await page.goto(origin + '/corporate');
  await visible('.site-shell[data-ycs-theme=corporate]');
  assert.equal(await page.evaluate(() => localStorage.getItem('ycs-theme')), theme);
  await open(pathTanks + '?section=info', '.mt-tournament[data-section=info]');
  await visible('.site-shell[data-event-cover=mir-tankov]:not([data-ceramic])');
  const forms = await page
    .locator('main a[href^="https://forms.yandex.ru/"]')
    .evaluateAll((links) => links.map((a) => [a.href, a.target, a.relList.contains('noopener')]));
  assert.ok(
    forms.length > 0 &&
      forms.every(
        ([address, target, secure]) =>
          address === 'https://forms.yandex.ru/u/6b1005b04a052d2db47d06bf/' && target === '_blank' && secure,
      ),
    'all registration buttons point to the official form',
  );
  await open('/player/profile?Dis=cs', '.player-page--league .player-discipline');
  assert.equal(
    await page
      .locator('.player-discipline')
      .first()
      .innerText()
      .then((s) => s.trim()),
    'CS2',
  );
  record('preference, local palette and league discipline');
}

try {
  for (const theme of themes) for (const width of widths) await visit(theme, width);
  live = true;
  await importCatalog(db, { ...input, version: 2, events: [...input.events, air] }, cfg, {
    activate: true,
    expected: first.revision,
    now: time,
  });
  assert.equal((await backend.catalog.read()).selection.live.length, 1);
  for (const theme of themes) for (const width of widths) await visit(theme, width);
  if (thumb) assert.deepEqual(errors, []);
  else console.log('Recorded baseline issues', errors.length);
  console.log('Verified', checks.length, 'states and', tested.length, 'interaction groups');
} finally {
  await save();
  await browser.close();
  await web.stop();
  await backend.close();
}
