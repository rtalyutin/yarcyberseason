import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import React from 'react';
import { act, create } from 'react-test-renderer';
import { createServer } from 'vite';
import { projectContent } from '../src/data/project-content.js';
import { getCasterFinals, casterSchoolPath, casterSchoolCover } from '../src/lib/caster-school.js';
import { getSiteNavigation } from '../src/lib/site-navigation.js';
import { createAssetBinding } from '../scripts/server.mjs';
import worker from '../worker/index.js';

const client = new URL('../dist/client/', import.meta.url);

test('the school has a public canonical page, menu entry, broadcast link and both organizer contacts', async () => {
  const { getPageMetadata } = await vite.ssrLoadModule('/src/lib/page-metadata.js');
  const { listPublicRoutes, PUBLIC_ORIGIN } = await vite.ssrLoadModule('/src/lib/public-routes.js');
  const metadata = getPageMetadata(casterSchoolPath + '/');
  assert.equal(metadata.canonicalPath, casterSchoolPath);
  assert.equal(metadata.image, PUBLIC_ORIGIN + casterSchoolCover);
  assert.ok(!metadata.noindex);
  assert.ok(listPublicRoutes().some(route => route.pathname === casterSchoolPath && route.includeInSitemap));
  assert.equal(getSiteNavigation('/').find(item => item.label === 'Школа кастеров').href, casterSchoolPath);
  const assets = { ASSETS: createAssetBinding(client) };
  const page = await worker.fetch(new Request(PUBLIC_ORIGIN + casterSchoolPath), assets);
  assert.equal(page.status, 200);
  const html = await page.text();
  assert.ok(html.includes(`<link rel="canonical" href="${PUBLIC_ORIGIN}${casterSchoolPath}"`));
  assert.match(html, /<h1[^>]*>Школа <span>кастеров<\/span><\/h1>/);
  assert.ok(!html.includes('Загружаем школу'));
  const contents = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
  for (const id of ['join', 'practice']) {
    assert.ok(contents.includes(`href="#${id}"`));
    assert.ok(contents.includes(`id="${id}"`));
  }
  assert.ok(contents.includes(`href="${projectContent.contactTelegramUrl}?text=`));
  assert.ok(contents.includes(`href="mailto:${projectContent.contactEmail}?`));
  assert.doesNotMatch(contents, /₽|регистрация открыта|набор открыт|<form/i);
  const broadcasts = await readFile(new URL('broadcasts/index.html', client), 'utf8');
  assert.ok(broadcasts.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1].includes(`href="${casterSchoolPath}"`));
  assert.ok((await readFile(new URL('sitemap.xml', client), 'utf8')).includes(`<loc>${PUBLIC_ORIGIN}${casterSchoolPath}</loc>`));
});

test('exercises use the actual published archive finals and link to their matches', async () => {
  const finals = getCasterFinals();
  assert.deepEqual(finals.map(item => item.game), ['CS2', 'Dota 2']);
  for (const { tournament, final } of finals) {
    assert.equal(final.id, tournament.results.finalMatchId);
    assert.ok(Number.isFinite(final.score1) && Number.isFinite(final.score2));
    const file = new URL(`tournaments/${tournament.slug}/matches/${final.id}/index.html`, client);
    const html = await readFile(file, 'utf8');
    assert.ok(html.includes(final.team1) && html.includes(final.team2));
    assert.ok(html.includes(`${final.score1} : ${final.score2}`));
  }
});

let vite, CasterPractice;
before(async () => {
  vite = await createServer({ configFile: false, esbuild: { jsx: 'automatic' },
    optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  ({ CasterPractice } = await vite.ssrLoadModule('/src/components/CasterPractice.jsx'));
});
after(async () => vite?.close());

async function renderPractice(t, getUserMedia) {
  const globals = { IS_REACT_ACT_ENVIRONMENT: true, window: new EventTarget(), document: new EventTarget(),
    navigator: { mediaDevices: { getUserMedia } }, MediaRecorder: class {} };
  for (const [key, value] of Object.entries(globals)) {
    const original = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, value });
    t.after(() => {
      if (original) Object.defineProperty(globalThis, key, original);
      else delete globalThis[key];
    });
  }
  let view;
  await act(async () => { view = create(React.createElement(CasterPractice)); });
  const button = name => view.root.findAllByType('button').find(item => item.children.includes(name));
  const click = name => act(async () => { button(name).props.onClick(); });
  return { view, button, click, unmount: () => act(async () => view.unmount()) };
}

test('timer and game changes do not request the microphone, denied permission leaves practice usable', async t => {
  let requests = 0;
  const ui = await renderPractice(t, async () => { requests++; throw new Error('denied'); });
  try {
    await ui.click('Dota 2');
    assert.equal(ui.button('Dota 2').props['aria-pressed'], true);
    assert.equal(ui.view.root.findByType('a').props.href, '/tournaments/dota2-autumn-2026/matches/final-1');
    await ui.click('Только таймер');
    assert.equal(ui.button('CS2').props.disabled, true);
    await ui.click('Остановить');
    assert.equal(requests, 0);
    await ui.click('Начать запись');
    assert.equal(requests, 1);
    assert.ok(ui.view.root.findByProps({ role: 'alert' }));
    await ui.click('Только таймер');
    assert.ok(ui.button('Остановить'));
    assert.equal(requests, 1);
  } finally { await ui.unmount(); }
});

test('leaving during the permission prompt releases a late microphone stream', async t => {
  let allow;
  const ui = await renderPractice(t, () => new Promise(resolve => { allow = resolve; }));
  await ui.click('Начать запись');
  assert.ok(ui.button('Отменить'));
  await ui.unmount();
  let stopped = 0;
  await act(async () => { allow({ getTracks: () => [{ stop: () => { stopped++; } }] }); });
  assert.equal(stopped, 1);
});
