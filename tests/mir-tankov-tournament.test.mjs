import assert from 'node:assert/strict';
import test from 'node:test';
import { existsSync, readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { getTournament, nextTournament } from '../src/data/tournaments/index.js';
import { regulationsByTournament } from '../src/data/regulations.js';
import { filterTournamentDirectory } from '../src/lib/site-navigation.js';
import { groupExample } from '../src/lib/tanks-format.js';
import { regulationReady, fileName } from '../scripts/tanks-regulation.mjs';
import { getTournamentModel, resolveTournamentView } from '../src/lib/tournament.js';

test('the tank tournament has a public registration route, its own regulation and all five sections', () => {
  const tournament = getTournament('mir-tankov-3x3-2026');
  assert.equal(nextTournament.id, tournament.id);
  assert.equal(tournament.primaryAction.target, 'https://forms.yandex.ru/u/6b1005b04a052d2db47d06bf/');
  assert.equal(filterTournamentDirectory([tournament], {status: 'active', discipline: 'Мир танков'}).length, 1);
  const model = getTournamentModel(tournament, {includeEmptyMatches: true});
  assert.deepEqual(model.sections.map(section => section.id).sort(), ['info','matches','participants','playoffs','table']);
  const file = new URL('../public/' + fileName, import.meta.url);
  assert.equal(regulationsByTournament[tournament.id].label, 'Регламент PDF · проект');
  if (existsSync(file)) {
    assert.ok(regulationReady('public', true));
    assert.equal(readFileSync(file).subarray(0, 5).toString(), '%PDF-');
  } else {
    assert.throws(() => regulationReady('public', true), /ENOENT/);
    assert.equal(regulationsByTournament[tournament.id].url, null);
  }
});

test('each home keeps its cover and embeds registration in the native announcement slot', async (t) => {
  const vite = await createServer({
    configFile: false, esbuild: { jsx: 'automatic' }, appType: 'custom',
    server: { middlewareMode: true, hmr: false }, optimizeDeps: { noDiscovery: true },
  });
  t.after(() => vite.close());
  const { AtlasHome } = await vite.ssrLoadModule('/src/components/AtlasHome.jsx');
  const tournament = getTournament('mir-tankov-3x3-2026');
  const placements = [
    ['corporate', 'operator-hero', /class="operator-announcements mt-announcement">(.*?)<section class="operator-cases"/s],
    ['dota2', 'atlas-home-intro', /class="atlas-home-tournaments"><article[^>]*class="[^"]*mt-atlas-card"[^>]*>(.*?)<\/article>/s],
    ['cs2', 'cs2-cover', /class="cs2-index"[^>]*>.*?<ul><li class="mt-index-row">(.*?)<\/li>/s],
  ];
  const info = `/tournaments/${tournament.slug}?section=info`;
  for (const [theme, cover, placement] of placements) {
    const html = renderToStaticMarkup(createElement(AtlasHome, { theme }));
    const hero = html.match(/<main\b[^>]*><section class="([^"]+)"[^>]*>(.*?)<\/section>/s);
    assert.equal(hero?.[1], cover, theme);
    assert.ok(hero[2].includes(info), theme);
    const feature = html.match(placement)?.[1];
    assert.ok(feature, theme);
    assert.equal(html.split(tournament.primaryAction.target).length - 1, 1, theme);
    for (const value of [tournament.dates.display, tournament.statusLabel, tournament.primaryAction.target, info, 'Бесплатно']) {
      assert.ok(feature.includes(value), `${theme}: ${value}`);
    }
    assert.doesNotMatch(html, /Новые даты ещё не объявлены/);
  }
});

test('draft group thresholds describe only the published quotas and do not generate fixtures', () => {
  const tanks = getTournament('mir-tankov-3x3-2026');
  for (const [n, rounds, meetings, places] of [
    [8,2,14,4], [9,2,16,6], [10,2,18,6], [11,1,10,6],
    [12,1,11,6], [13,1,12,8], [16,1,15,8],
  ]) assert.deepEqual(groupExample(n), { rounds, meetings, places });
  assert.equal(groupExample(17),null);
  assert.equal(groupExample('10'),null);
  assert.equal(tanks.stages[1].type, 'double_elimination');
  assert.equal(tanks.participants.length + getTournamentModel(tanks).matches.length,0);
  assert.doesNotMatch(JSON.stringify(tanks),/14\+|по одному матчу|полуфинал|выйдут четыре/iu);
  assert.match(tanks.stages[0].notice,/До 10 команд включительно.*два круга.*от 11.*один круг/u);
  assert.match(tanks.stages[1].notice,/До 8 .* 4 .*9–12 — 6.*13–16 — 8/u);
});

test('registration opens on conditions, explicit empty matches and legacy anchors remain addressable', () => {
  const tanks = getTournament('mir-tankov-3x3-2026');
  for (const includeEmptyMatches of [true,false]) {
    const model = getTournamentModel(tanks,{includeEmptyMatches});
    assert.equal(resolveTournamentView(model).section,'info');
    assert.equal(resolveTournamentView(model,'?section=matches&phase=all').section,'matches');
    assert.deepEqual(resolveTournamentView(model,'?section=bogus&phase=bad&q=Ярославль'),{section:'info',phase:'all',query:'Ярославль'});
    for (const hash of ['#format','#rewards','#schedule']) assert.equal(resolveTournamentView(model,'',hash).section,'info');
  }
  assert.equal(getTournamentModel(getTournament('dota2-autumn-2026')).defaultSection,'results');
  assert.equal(getTournamentModel({...tanks,status:'active',stages:[{id:'one',matches:[{id:'a',team1:'A'}]}]}).defaultSection,'matches');
});
