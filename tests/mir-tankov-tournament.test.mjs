import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { getTournament, nextTournament } from '../src/data/tournaments/index.js';
import { regulationsByTournament } from '../src/data/regulations.js';
import { filterTournamentDirectory } from '../src/lib/site-navigation.js';
import { getTournamentModel } from '../src/lib/tournament.js';

test('the tank tournament has a public registration route, its own regulation and all five sections', () => {
  const tournament = getTournament('mir-tankov-3x3-2026');
  assert.equal(nextTournament.id, tournament.id);
  assert.equal(tournament.primaryAction.target, 'https://forms.yandex.ru/u/6b1005b04a052d2db47d06bf/');
  assert.equal(filterTournamentDirectory([tournament], {status: 'active', discipline: 'Мир танков'}).length, 1);
  const model = getTournamentModel(tournament, {includeEmptyMatches: true});
  assert.deepEqual(model.sections.map(section => section.id).sort(), ['info','matches','participants','playoffs','table']);
  const file = new URL('../public' + regulationsByTournament[tournament.id].url, import.meta.url);
  assert.equal(readFileSync(file).subarray(0, 5).toString(), '%PDF-');
});

test('each home theme leads with the registration and links directly to the tournament information', async (t) => {
  const vite = await createServer({
    configFile: false, esbuild: { jsx: 'automatic' }, appType: 'custom',
    server: { middlewareMode: true, hmr: false }, optimizeDeps: { noDiscovery: true },
  });
  t.after(() => vite.close());
  const { AtlasHome } = await vite.ssrLoadModule('/src/components/AtlasHome.jsx');
  const tournament = getTournament('mir-tankov-3x3-2026');
  for (const theme of ['corporate', 'dota2', 'cs2']) {
    const html = renderToStaticMarkup(createElement(AtlasHome, { theme }));
    const feature = html.match(/<main\b[^>]*><section class="mt-home-feature"[^>]*>(.*?)<\/section>/s)?.[1];
    assert.ok(feature, theme);
    assert.equal(html.split('class="mt-home-feature"').length - 1, 1, theme);
    for (const value of [tournament.dates.display, tournament.statusLabel, tournament.primaryAction.target,
      `/tournaments/${tournament.slug}?section=info`, tournament.disciplineLogo, 'Бесплатно']) {
      assert.ok(feature.includes(value), `${theme}: ${value}`);
    }
    assert.doesNotMatch(html, /Новые даты ещё не объявлены/);
  }
});
