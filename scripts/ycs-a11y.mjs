import { paintedContrast } from './ycs-ink.mjs';
import { chromium } from 'playwright-core';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { startApp } from './server.mjs';
import { inspectPage, checkAudit, auditVersion } from './ycs-audit.mjs';

const output = resolve(process.argv[2] || 'dist/ui-accessibility');
await mkdir(output, { recursive: true });
const web = await startApp({ host: '127.0.0.1', port: 0 });
const origin = 'http://127.0.0.1:' + web.server.address().port;
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox'],
});
const checks = [];
const surfaces = [];
const covers = {
  partners: '.partner-hero',
  training: '.prep-hero',
  dota: '.mc-scoreboard',
  final: '.mc-scoreboard',
  cs2: '.mc-scoreboard',
};
const home = { cs2: '.cs2-cover', corporate: '.operator-hero', dota2: '.atlas-home-intro' };
const pages = {
  home: '/',
  order: '/corporate#order',
  archive: '/tournaments',
  registration: '/tournaments/mir-tankov-3x3-2026',
  rules: '/tournaments/mir-tankov-3x3-2026?section=table',
  quota: '/tournaments/mir-tankov-3x3-2026?section=playoffs',
  final: '/tournaments/dota2-autumn-2026/matches/final-1',
  dota: '/tournaments/dota2-autumn-2026/matches/dota-autumn-swiss-r1-04',
  cs2: '/tournaments/cs2-august-2026/matches/cs2-aug-upper-sf-1',
  calendar: '/matches',
  login: '/orgs',
  partners: '/partners',
  about: '/about',
  training: '/training',
  results: '/results',
  webmcp: '/webmcp',
};
try {
  for (const width of [360, 1440]) {
    for (const theme of ['cs2', 'dota2', 'corporate']) {
      const context = await browser.newContext({
        locale: 'ru-RU',
        timezoneId: 'Europe/Moscow',
        viewport: { width, height: width < 720 ? 820 : 1000 },
        reducedMotion: 'reduce',
      });
      await context.route('**/*', (r) =>
        new URL(r.request().url()).origin === origin ? r.continue() : r.abort(),
      );
      const page = await context.newPage();
      await page.clock.setFixedTime(new Date('2026-12-12T09:00:00Z'));
      await page.addInitScript((t) => localStorage.setItem('ycs-theme', t), theme);
      for (const [key, path] of Object.entries(pages)) {
        if (theme !== 'corporate' && key === 'order') continue;
        const response = await page.goto(origin + path);
        if (!response?.ok() || new URL(response.url()).pathname !== new URL(path, origin).pathname)
          throw Error('Route did not open ' + path);
        await page.waitForLoadState('networkidle');
        await page
          .locator('.site-shell[data-ycs-theme="' + theme + '"] h1')
          .first()
          .waitFor({ state: 'attached' });
        if (key === 'partners') {
          const registry = page.locator('.partner-registry-expand');
          if (await registry.count()) await registry.locator('summary').first().click();
        }
        const screen = theme + '-' + key;
        checks.push(await inspectPage(page, screen));
        const surface = key === 'home' ? home[theme] : covers[key];
        if (surface) {
          const { runs, pixels, small, large } = await paintedContrast(page, surface);
          if (!runs || !pixels) throw Error('Empty image sample ' + screen);
          // Keep the measurements. Names and text do not belong in this diagnostic.
          surfaces.push({
            screen,
            width,
            runs,
            pixels,
            small: small?.contrast ?? null,
            large: large?.contrast ?? null,
          });
        }
      }
      await context.close();
      console.log('Checked', width, theme);
    }
  }
  checkAudit(checks);
  console.log('YCS accessibility', checks.length, 'states. Incomplete checks require manual inspection.');
} finally {
  await writeFile(
    join(output, 'accessibility.json'),
    JSON.stringify({ browser: browser.version(), axe: auditVersion, checks, surfaces }, null, 2) + '\n',
  );
  await browser.close();
  await web.stop();
}
