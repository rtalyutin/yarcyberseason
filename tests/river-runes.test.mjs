import test from 'node:test';
import assert from 'node:assert/strict';
import { levels, loadGame, neighbour, play, saveGame, traceLight } from '../src/lib/river-runes.js';

const turn = (game, index) => play(game, { type: 'turn', index });
const firstSolution = [10, 5, 8, 1, 3];

test('light only crosses matching sides, never a row or column boundary', () => {
  assert.deepEqual([0, 1, 2, 3].map(side => neighbour(0, side, 4)), [-1, 1, 4, -1]);
  assert.deepEqual([0, 1, 2, 3].map(side => neighbour(24, side, 5)), [19, -1, -1, 23]);
  const game = loadGame();
  assert.deepEqual([...game.lit], [12, 13, 14, 15, 11]);
  const next = turn(game, 13);
  assert.deepEqual([...next.lit], [12]);
  assert.deepEqual(turn(next, 13).lit, game.lit);
  assert.equal(next.moves.length, 1);
  assert.equal(game.moves.length, 0);
});

test('the source and portals stay fixed, undo and restart restore the board', () => {
  const start = loadGame();
  const level = levels[start.stage];
  for (const index of [-1, 0.5, 16, level.source, ...level.portals]) {
    assert.equal(turn(start, index), start);
  }
  assert.equal(play(start, { type: 'next' }), start);
  assert.equal(play(start, { type: 'undo' }), start);
  const changed = turn(start, 10);
  assert.ok(changed.lit.size > start.lit.size);
  assert.deepEqual(play(changed, { type: 'undo' }), start);
  assert.deepEqual(play(turn(changed, 5), { type: 'restart' }), start);
});

test('a win freezes the board and only fewer turns improve the record', () => {
  const win = firstSolution.reduce(turn, loadGame());
  assert.equal(win.won, true);
  assert.deepEqual(win.best, [5]);
  assert.equal(turn(win, 0), win);
  assert.equal(play(win, { type: 'undo' }), win);
  const slower = [13, 13, ...firstSolution].reduce(turn, play(win, { type: 'restart' }));
  assert.equal(slower.won, true);
  assert.equal(slower.moves.length, 7);
  assert.deepEqual(slower.best, [5]);
  assert.deepEqual(play(slower, { type: 'next' }).best, [5]);
});

test('each level is solvable from the start and after arbitrary turns, with all exits powered', () => {
  const original = structuredClone(levels);
  let game = loadGame();
  for (const [stage, level] of levels.entries()) {
    assert.equal(game.stage, stage);
    assert.equal(game.tiles.length, level.size ** 2);
    assert.equal(game.opened, 0);
    for (let seed = 0; seed <= 30; seed++) {
      const moves = [];
      let n = seed;
      for (let i = 0; i < seed * 2; i++) {
        n = (1664525 * n + 1013904223) >>> 0;
        const index = n % level.tiles.length;
        if (!level.tiles[index].fixed) moves.push(index);
      }
      let board = traceLight(level, moves);
      const remaining = board.tiles.reduce((sum, tile) => sum + tile.remaining, 0);
      for (let i = 0; i < remaining; i++) {
        assert.ok(!board.won && board.tiles[board.hint]?.remaining > 0);
        moves.push(board.hint);
        board = traceLight(level, moves);
      }
      assert.equal(board.won, true);
      assert.equal(board.opened, level.portals.length);
      assert.equal(board.lit.size, level.tiles.length);
      if (seed === 0) {
        assert.equal(moves.length, level.minimum);
        game = moves.reduce(turn, game);
      }
    }
    game = play(game, { type: 'next' });
  }
  assert.equal(game.stage, 0);
  assert.deepEqual(game.moves, []);
  assert.deepEqual(game.best, [5, 9, 14, 22, 29]);
  assert.deepEqual(levels, original);
});

test('resume the current puzzle with undo history and records, tolerate blocked or corrupt storage', () => {
  const data = new Map();
  const storage = { getItem: key => data.get(key), setItem: (key, value) => data.set(key, value) };
  const win = firstSolution.reduce(turn, loadGame(storage));
  const next = play(win, { type: 'next' });
  const paused = turn(next, 4);
  saveGame(storage, paused);
  const restored = loadGame(storage);
  assert.deepEqual(restored, paused);
  assert.deepEqual(play(restored, { type: 'undo' }), next);
  assert.equal(data.size, 1);

  const blocked = { getItem() { throw Error('private'); }, setItem() { throw Error('quota'); } };
  assert.doesNotThrow(() => saveGame(blocked, paused));
  assert.deepEqual(loadGame(blocked), loadGame());
  for (const raw of ['{', 'null', '{"stage":99}', '{"stage":0,"moves":[12],"best":[]}',
    '{"stage":0,"moves":[-1],"best":[]}', '{"stage":0,"moves":[],"best":[-2]}']) {
    assert.deepEqual(loadGame({ getItem: () => raw }), loadGame());
  }
});
