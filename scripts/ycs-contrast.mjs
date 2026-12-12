import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { startApp } from './server.mjs';
import { getTournament } from '../src/data/tournaments/index.js';

// Diagnostic measurements at DPR 1. Do not infer CFG-QA approval from these numbers.
// Compare the rendered page with the same page with invisible glyphs. Sample the
// actual composited background (including the cover) only where the glyph painted.
// Compute WCAG relative luminance using the CSS ink, not antialiased edge pixels.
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
    const ink = [];
    const tree = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    while (tree.nextNode()) {
      const current = tree.currentNode;
      if (!current.textContent.trim()) continue;
      const element = current.parentElement;
      if (element.closest('svg,option,[aria-hidden=true]')) continue;
      const style = getComputedStyle(element);
      if (style.visibility !== 'visible') continue;
      const selection = document.createRange();
      selection.selectNodeContents(current);
      const rects = [...selection.getClientRects()]
        .filter((r) => r.width > 0 && r.height > 0)
        .map((r) => [r.x, r.y, r.right, r.bottom]);
      if (!rects.length) continue;
      const tone = (style.webkitTextFillColor || style.color).match(/[\d.]+/g).map(Number);
      let opacity = tone[3] ?? 1;
      for (let el = element; el; el = el.parentElement) opacity *= Number(getComputedStyle(el).opacity);
      const size = parseFloat(style.fontSize);
      const large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700);
      const part = roles.find(([, selector]) => element.closest(selector))[0];
      ink.push({ part, rects, tone, opacity, size, large, text: current.textContent.trim().slice(0, 35) });
    }
    const selected = node.querySelector('.mt-tabs [aria-current=page]');
    const clip = selected.closest('.mt-tabs').getBoundingClientRect();
    const box = selected.getBoundingClientRect();
    return {
      ink,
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
  const { ink, actions, labels: titles, documents, pending, ...brief } = result;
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
  const options = { fullPage: true, animations: 'disabled', caret: 'hide', scale: 'css' };
  const rendered = await page.screenshot({ ...options, path: join(output, key + '.png') });
  const plain = await page.screenshot({
    ...options,
    style:
      '.mt-tournament,.mt-tournament *{-webkit-text-fill-color:transparent!important;text-shadow:none!important;text-decoration-color:transparent!important}',
  });
  const report = await page.evaluate(
    async ({ ink, rendered, plain }) => {
      const luminance = (rgb) =>
        rgb
          .slice(0, 3)
          .map((c) => c / 255)
          .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
          .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
      async function pixels(value) {
        const array = Uint8Array.from(atob(value), (v) => v.charCodeAt(0));
        const bitmap = await createImageBitmap(new Blob([array], { type: 'image/png' }));
        const { width, height } = bitmap;
        const c = new OffscreenCanvas(width, height).getContext('2d', { willReadFrequently: true });
        c.drawImage(bitmap, 0, 0);
        bitmap.close();
        return c.getImageData(0, 0, width, height);
      }
      const a = await pixels(rendered),
        b = await pixels(plain);
      if (a.width !== b.width || a.height !== b.height) throw Error('Different render dimensions');
      const rows = [];
      for (const { part, rects, tone, opacity, large, text } of ink) {
        let min = 22,
          light = 0,
          dark = 1,
          total = 0;
        let background;
        for (const [x, y, r, d] of rects) {
          for (let top = Math.max(0, Math.floor(y)); top < Math.min(a.height, Math.ceil(d)); top++)
            for (let left = Math.max(0, Math.floor(x)); left < Math.min(a.width, Math.ceil(r)); left++) {
              const start = (top * a.width + left) * 4;
              if (![0, 1, 2].some((i) => Math.abs(a.data[start + i] - b.data[start + i]) >= 12)) continue;
              const rgb = [b.data[start], b.data[start + 1], b.data[start + 2]];
              const bg = luminance(rgb),
                fg = luminance(rgb.map((v, i) => tone[i] * opacity + v * (1 - opacity)));
              const score = (Math.max(bg, fg) + 0.05) / (Math.min(bg, fg) + 0.05);
              if (score < min) {
                min = score;
                background = rgb;
              }
              light = Math.max(light, bg);
              dark = Math.min(dark, bg);
              total++;
            }
        }
        if (total >= 5)
          rows.push({
            part,
            large,
            contrast: Number(min.toFixed(2)),
            dark: Number(dark.toFixed(4)),
            light: Number(light.toFixed(4)),
            tone,
            background,
            total,
            text,
          });
      }
      const least = (items) => items.slice().sort((x, y) => x.contrast - y.contrast)[0];
      const byPart = Object.fromEntries(
        [...new Set(rows.map((r) => r.part))].map((part) => [
          part,
          least(rows.filter((r) => r.part === part)).contrast,
        ]),
      );
      return {
        runs: rows.length,
        pixels: rows.reduce((n, r) => n + r.total, 0),
        small: least(rows.filter((r) => !r.large)),
        large: least(rows.filter((r) => r.large)),
        byPart,
      };
    },
    { ink, rendered: rendered.toString('base64'), plain: plain.toString('base64') },
  );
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
