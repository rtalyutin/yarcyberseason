import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { startApp } from './server.mjs';
import { catalogInput } from './ycs-catalog.mjs';

const root = resolve(process.argv[2] || '../Tg-mcp');
const output = resolve(process.argv[3] || 'dist/bounds');
const directory = resolve(process.argv[4] || 'dist/client');
const load = (path) => import(pathToFileURL(join(root, path)).href);
const { database, demoConfig, server, pilot, time, isolatedMedia } = await load('test/ycs-fixture.ts');
const { importCatalog } = await load('src/ycs/catalog.ts');
const { features } = await load('test/ycs-demo-config.ts');
const origin = 'http://127.0.0.1:4173',
  api = 'http://127.0.0.1:4174';
const input = catalogInput(3);
const event = (await pilot(3, true)).events[1],
  t = event.tournament;
const long = 'ЯрославскаяКомандаСОченьДлиннымНазваниемБезПробеловДляПроверкиПереноса';
t.participants[0].displayName = long;
t.teamLogos = { [long]: '/assets/teams/missing-fixture.svg' };
Object.assign(t.stages[0].matches[0], {
  team1: long,
  status: 'completed',
  resultConfirmed: true,
  score1: 2,
  score2: 1,
  scoreKind: 'series',
  winnerTeamId: 'alpha',
});
Object.assign(t, {
  status: 'completed',
  statusLabel: 'Турнир завершён',
  dates: { start: '2026-12-10', end: '2026-12-11', display: '10–11 декабря 2026' },
});
delete t.primaryAction;
input.events.push(event);
const db = await database();
const ids = input.events.map((e) => e.tournament.id);
const cfg = { ...demoConfig(ids), origin, ...features() };
await importCatalog(db, input, cfg, { activate: true, expected: null, now: time });
const backend = await server(db, cfg, { port: 4174, compiled: true, mediaStore: isolatedMedia() });
const web = await startApp({ directory, host: '127.0.0.1', port: 4173 });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox'],
});
await mkdir(output, { recursive: true });
const errors = [],
  checks = [];
const widths = [320, 360, 390, 540, 700, 701, 768, 960, 1024, 1199, 1200, 1280, 1380, 1440, 1920];
try {
  for (const theme of ['cs2', 'dota2', 'corporate']) {
    const context = await browser.newContext({
      reducedMotion: 'reduce',
      locale: 'ru-RU',
      timezoneId: 'Europe/Moscow',
    });
    const page = await context.newPage();
    page.setDefaultTimeout(7500);
    page.on('pageerror', (e) => errors.push([theme, e.message.slice(0, 120)]));
    await page.clock.setFixedTime(new Date(time));
    await context.addInitScript((value) => localStorage.setItem('ycs-theme', value), theme);
    await context.route('**/*', (route) => {
      const url = new URL(route.request().url());
      if (![origin, api].includes(url.origin) || /\/(missing-fixture|_default)\.svg$/.test(url.pathname))
        return route.abort();
      return route.continue();
    });
    for (const [scene, path, wait] of [
      ['home', theme === 'corporate' ? '/corporate' : '/', 'main a[href^="https://forms.yandex.ru/"]'],
      ['match', '/tournaments/pilot/matches/upper-1', '.mc-team .team-logo-text'],
      ['table', '/tournaments/dota2-autumn-2026?section=swiss', '.ds-table-frame'],
      ['calendar', '/matches', '.calendar-game'],
      ['directory', '/tournaments', '.directory-count'],
    ]) {
      await page.goto(origin + path);
      await page.locator('.site-shell[data-ycs-theme="' + theme + '"]').waitFor();
      await page.locator(wait).first().waitFor();
      await page.locator('.catalog-notice').waitFor({ state: 'hidden' });
      if (scene === 'match') {
        assert.ok((await page.locator('.mc-team--1').innerText()).includes(long));
        assert.match(await page.locator('.mc-score').innerText(), /2\s*:\s*1/);
      }
      await page.evaluate(() => document.fonts.ready);
      for (const width of widths) {
        await page.setViewportSize({ width, height: width >= 1200 ? 950 : 820 });
        const issues = await page.evaluate(async () => {
          await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          const issues = [];
          const bounds = (el) => el.getBoundingClientRect();
          const active = (selector) =>
            [...document.querySelectorAll(selector)].filter((el) => bounds(el).height && bounds(el).width);
          const overlap = (a, b) =>
            a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1;
          if (document.documentElement.scrollWidth > innerWidth + 1)
            issues.push('page +' + (document.documentElement.scrollWidth - innerWidth));
          const score = document.querySelector('.mc-score');
          if (
            score &&
            active('.mc-date,.mc-round,.mc-team,.mc-score-label,.mc-status').some((n) =>
              overlap(bounds(score), bounds(n)),
            )
          )
            issues.push('score overlap');
          const controls = active(
            '.ycs-header-row .ycs-header-brand,.ycs-header-row .ycs-search-button,.ycs-header-row .ycs-header-toggle,.ycs-header-row .ycs-header-order,.ycs-header-desktop .ycs-header-link,.ycs-header-theme select,.ycs-header-theme button',
          );
          controls.forEach((c, i) => {
            const a = bounds(c);
            if (controls.slice(i + 1).some((n) => overlap(a, bounds(n))))
              issues.push('header ' + c.className);
          });
          for (const e of [
            ...controls,
            ...active(
              '.mc-team span,.mc-title,.mc-score,.mc-map-caption,.mc-map-tile,.directory-card,.ds-team div,.calendar-game,.ceramic-cover h1,.ceramic-turn,.cs2-cover-copy,.operator-copy',
            ),
          ]) {
            const box = bounds(e);
            if (
              box.x < -1 ||
              box.right > innerWidth + 1 ||
              (e.clientWidth > 0 && e.scrollWidth - e.clientWidth > 3)
            )
              issues.push([
                e.className,
                'size',
                Math.round(box.left),
                Math.round(box.right),
                e.scrollWidth - e.clientWidth,
              ]);
          }
          return issues;
        });
        checks.push({ scene, theme, width, issues });
        if (issues.length) {
          errors.push({ scene, theme, width, issues: issues.slice(0, 4) });
          await page.screenshot({
            path: join(output, [scene, theme, width].join('-') + '.jpg'),
            quality: 83,
          });
        }
      }
      console.log(scene, theme, widths.length, errors.length);
    }
    await context.close();
  }
  assert.equal(errors.length, 0);
  console.log('Passed', checks.length, 'viewports including missing logos and unbroken names.');
} finally {
  await writeFile(join(output, 'bounds.json'), JSON.stringify({ checks, errors }, null, 2) + '\n');
  await browser.close();
  await web.stop();
  await backend.close();
}
