import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { startApp } from './server.mjs';

// Compare equivalent local builds, alternating the order. The server serves uncompressed
// assets. Medians describe this machine, they do not represent a production SLA.
const variants = [process.argv[2], process.argv[3]];
if (variants.some((v) => !v)) throw Error('Provide BEFORE and AFTER client directories');
const count = Number(process.argv[5] || 3);
assert.ok(Number.isInteger(count) && count > 0 && count <= 10);
const output = resolve(process.argv[4] || 'dist/performance');
await mkdir(output, { recursive: true });
const servers = await Promise.all(
  variants.map((directory) => startApp({ directory: resolve(directory), host: '127.0.0.1', port: 0 })),
);
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox'],
});
const result = { browser: browser.version(), count, samples: [], medians: [] };
const errors = [];
const profiles = [
  { width: 360, height: 820 },
  { width: 1440, height: 960 },
];
const sha = (body) => createHash('sha256').update(body).digest('hex');
const fields = [
  'fcp',
  'lcp',
  'shift',
  'scriptBytes',
  'styleBytes',
  'imageBytes',
  'fontBytes',
  'scripts',
  'styles',
];
async function sample(index, theme, viewport, run) {
  const origin = 'http://127.0.0.1:' + servers[index].server.address().port;
  const context = await browser.newContext({
    viewport,
    locale: 'ru-RU',
    timezoneId: 'Europe/Moscow',
    reducedMotion: 'reduce',
    deviceScaleFactor: 1,
  });
  try {
    await context.route('**/*', (r) =>
      new URL(r.request().url()).origin === origin ? r.continue() : r.abort(),
    );
    const page = await context.newPage();
    // Keep Chromium's native performance timeline. Playwright's clock replaces it.
    await page.addInitScript(() => {
      const now = Date.parse('2026-12-12T09:00:00Z');
      window.Date = new Proxy(Date, {
        get: (target, key) => (key === 'now' ? () => now : target[key]),
        construct: (target, args) => new target(...(args.length ? args : [now])),
        apply: (target) => new target(now).toString(),
      });
    });
    page.on('pageerror', (e) => errors.push(e.message.slice(0, 120)));
    page.on('console', (m) => {
      if (/Minified React error/.test(m.text())) errors.push('hydration');
    });
    await page.addInitScript((theme) => {
      localStorage.setItem('ycs-theme', theme);
      const points = (window.observed = { lcp: 0, shift: 0 });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) points.lcp = entry.startTime;
      }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) if (!entry.hadRecentInput) points.shift += entry.value;
      }).observe({ type: 'layout-shift', buffered: true });
    }, theme);
    await page.goto(origin + (theme === 'corporate' ? '/corporate' : '/'), { waitUntil: 'load' });
    await page
      .locator('.site-shell[data-theme="' + theme + '"] h1')
      .first()
      .waitFor({ timeout: 8000 });
    await page.waitForLoadState('networkidle', { timeout: 8000 });
    const sample = await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.images]
          .filter(
            (el) => el.getBoundingClientRect().top < innerHeight && el.getBoundingClientRect().width > 0,
          )
          .map((img) => img.decode()),
      );
      // Allow buffered paint and layout-shift events to reach the observers.
      await new Promise((resolve) => {
        let i = 0;
        const frame = () => (++i === 12 ? resolve() : requestAnimationFrame(frame));
        frame();
      });
      const resources = performance
        .getEntriesByType('resource')
        .filter((e) => e.name.startsWith(location.origin + '/'));
      const by = (re) => resources.filter((e) => re.test(new URL(e.name).pathname));
      const total = (re) => by(re).reduce((sum, r) => sum + r.encodedBodySize, 0);
      const styleOrder = [...document.styleSheets]
        .filter((s) => s.href)
        .map((s) =>
          new URL(s.href).pathname
            .split('/')
            .pop()
            .replace(/-[a-zA-Z0-9_-]{8}\.css$/, ''),
        );
      return {
        fcp: Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime || 0),
        lcp: Math.round(window.observed.lcp),
        shift: Number(window.observed.shift.toFixed(5)),
        scriptBytes: total(/\.js$/),
        styleBytes: total(/\.css$/),
        imageBytes: total(/\.(png|webp|jpg|gif|svg|avif)$/i),
        fontBytes: total(/\.woff2?$/),
        scripts: by(/\.js$/).length,
        styles: by(/\.css$/).length,
        loaded: by(/\.js$/).map((e) =>
          new URL(e.name).pathname
            .split('/')
            .pop()
            .replace(/-[a-zA-Z0-9_-]{8}\.js$/, ''),
        ),
        styleOrder,
        heading: document.querySelector('h1')?.innerText.trim(),
        bodyText: document.body.innerText.trim(),
        overflow: document.documentElement.scrollWidth - innerWidth,
      };
    });
    const { bodyText, ...numbers } = sample;
    const record = {
      theme,
      ...viewport,
      run,
      variant: index ? 'after' : 'before',
      // Chromium may leave a trailing ASCII space where the inline icon was.
      // Keep the original digest too. Text, internal spaces and line order must
      // still match exactly, including digits and non-breaking spaces.
      rawContent: sha(bodyText),
      content: sha(bodyText.replace(/ +$/gm, '')),
      ...numbers,
    };
    result.samples.push(record);
    if (!record.fcp || !record.lcp || record.overflow > 1 || !record.scriptBytes || !record.styleBytes)
      errors.push([record.variant, theme, viewport.width, 'incomplete']);
    if (
      record.loaded.some((name) =>
        /^Organizer(Stories|People|Hall|Library)|^DeskLayout|^PlayerEditor/.test(name),
      )
    )
      errors.push('editor loaded on visit');
    console.log(
      record.variant,
      theme,
      viewport.width,
      record.fcp,
      record.lcp,
      record.shift,
      record.scriptBytes,
      record.styleBytes,
      record.styleOrder.join(' '),
    );
  } finally {
    await context.close();
  }
}
try {
  for (const viewport of profiles)
    for (const theme of ['cs2', 'dota2', 'corporate']) {
      for (let i = 0; i < count; i++)
        for (const idx of i % 2 ? [1, 0] : [0, 1]) await sample(idx, theme, viewport, i + 1);
      const group = result.samples.filter((row) => row.theme === theme && row.width === viewport.width);
      if (new Set(group.map((row) => row.content)).size !== 1)
        errors.push([theme, viewport.width, 'different page text']);
      for (const variant of ['before', 'after']) {
        const values = group.filter((row) => row.variant === variant);
        const summary = Object.fromEntries(
          fields.map((key) => [key, values.map((v) => v[key]).sort((a, b) => a - b)[Math.floor(count / 2)]]),
        );
        result.medians.push({ theme, ...viewport, variant, ...summary });
      }
    }
  assert.deepEqual(errors, []);
} finally {
  await writeFile(join(output, 'performance.json'), JSON.stringify({ ...result, errors }, null, 2) + '\n');
  await browser.close();
  await Promise.all(servers.map((s) => s.stop()));
}
