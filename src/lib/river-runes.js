// Each plan shows the connected board. Single ends are fixed: one source,
// the rest portals. The numbers are clockwise turns missing at the start.
const shapes = [
  { glyphs: '╵╶╷╴', ports: [0] },
  { glyphs: '│─', ports: [0, 2] },
  { glyphs: '└┌┐┘', ports: [0, 1] },
  { glyphs: '├┬┤┴', ports: [0, 1, 2] },
];

function level(name, plan, source, turns) {
  const tiles = Array.from(plan.join(''), (glyph, index) => {
    const { glyphs, ports } = shapes.find(shape => shape.glyphs.includes(glyph));
    const target = glyphs.indexOf(glyph);
    return {
      ports, target, initial: target - (turns[index] || 0),
      fixed: ports.length === 1,
      period: glyphs.length,
    };
  });
  const portals = tiles.flatMap((tile, i) => tile.fixed && i !== source ? [i] : []);
  const minimum = Object.values(turns).reduce((total, count) => total + count, 0);
  return { name, size: plan.length, tiles, source, portals, minimum };
}

export const levels = [
  level('Лёгкая линия', [
    '┌──┐',
    '│┌┐╵',
    '└┘└┐',
    '╶──┘',
  ], 12, { 1: 1, 3: 1, 5: 1, 8: 1, 10: 1 }),
  level('Развилка', [
    '┌─┐╷',
    '├┐└┘',
    '││┌┐',
    '╵└┘╵',
  ], 12, { 1: 1, 4: 1, 6: 2, 7: 1, 9: 1, 11: 2, 14: 1 }),
  level('Тайная лавка', [
    '╷┌┐┌╴',
    '└┘│└┐',
    '┌─┤┌┘',
    '└┐│└┐',
    '╶┘└─┘',
  ], 20, { 1: 1, 2: 2, 6: 2, 8: 2, 9: 1, 12: 1, 15: 2, 19: 1, 22: 1, 23: 1 }),
  level('Сложная линия', [
    '╶┐┌─╴',
    '┌┘└┬┐',
    '│┌┬┘│',
    '└┘└┐│',
    '╶──┘╵',
  ], 20, { 1: 2, 2: 1, 3: 1, 5: 3, 8: 2, 9: 2, 10: 1, 11: 3, 13: 1, 16: 1, 17: 3, 18: 1, 22: 1 }),
  level('Хайграунд', [
    '╶─┬┐╷',
    '┌─┘││',
    '│┌╴││',
    '│├─┴┘',
    '╵└──╴',
  ], 12, { 1: 1, 2: 3, 3: 2, 5: 1, 6: 1, 7: 3, 8: 1, 9: 1, 10: 1, 13: 1, 15: 1, 16: 3, 17: 1, 18: 2, 19: 3, 21: 2, 22: 1, 23: 1 }),
];

// Sides run clockwise from north. Both light and keyboard movement stop at edges.
export function neighbour(index, side, size) {
  const col = index % size;
  if ((side === 1 && col === size - 1) || (side === 3 && col === 0)) return -1;
  const next = index + [-size, 1, size, -1][side];
  return next >= 0 && next < size * size ? next : -1;
}

export function traceLight(level, moves) {
  const tiles = level.tiles.map(tile => ({ ...tile, rotation: tile.initial }));
  for (const index of moves) tiles[index].rotation++;
  for (const tile of tiles) {
    tile.sides = tile.ports.map(side => (side + tile.rotation + 4) % 4);
    tile.remaining = ((tile.target - tile.rotation) % tile.period + tile.period) % tile.period;
  }

  const lit = new Set([level.source]);
  // Follow only reciprocal connections. A hint repairs the first broken
  // connection from the source, including a bent or misdirected fork.
  let hint = null;
  for (const index of lit) {
    const tile = tiles[index];
    if (hint === null && tile.remaining) hint = index;
    for (const side of tile.sides) {
      const next = neighbour(index, side, level.size);
      if (next === -1) continue;
      if (tiles[next].sides.includes((side + 2) % 4)) lit.add(next);
      else if (hint === null && !tiles[next].fixed) hint = next;
    }
  }
  const opened = level.portals.filter(index => lit.has(index)).length;
  return { tiles, lit, opened, won: opened === level.portals.length, hint };
}

function position(stage, moves, best) {
  const board = traceLight(levels[stage], moves);
  if (board.won && moves.length < (best[stage] ?? Infinity)) {
    best = [...best];
    best[stage] = moves.length;
  }
  return { ...board, stage, moves, best };
}

export function play(game, action) {
  const { stage, moves, best } = game;
  switch (action.type) {
    case 'turn':
      if (game.won || !Number.isInteger(action.index) || game.tiles[action.index]?.fixed !== false) return game;
      return position(stage, [...moves, action.index], best);
    case 'undo':
      return moves.length && !game.won ? position(stage, moves.slice(0, -1), best) : game;
    case 'restart':
      return position(stage, [], best);
    case 'next':
      return game.won ? position((stage + 1) % levels.length, [], best) : game;
    default:
      return game;
  }
}

const storageKey = 'ycs-river-runes-v1';

export function loadGame(storage) {
  try {
    const saved = JSON.parse(storage?.getItem(storageKey) ?? 'null');
    const level = Number.isInteger(saved?.stage) && levels[saved.stage];
    if (level && Array.isArray(saved.moves) && Array.isArray(saved.best)
      && saved.moves.every(i => Number.isInteger(i) && level.tiles[i]?.fixed === false)
      && saved.best.every(n => n === null || (Number.isSafeInteger(n) && n > 0))) {
      return position(saved.stage, saved.moves, saved.best);
    }
  } catch { /* Missing or private storage must not block the puzzle. */ }
  return position(0, [], []);
}

export function saveGame(storage, { stage, moves, best }) {
  try {
    storage?.setItem(storageKey, JSON.stringify({ stage, moves, best }));
  } catch { /* Play can continue without persistence. */ }
}
