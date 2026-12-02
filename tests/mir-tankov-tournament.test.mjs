import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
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
