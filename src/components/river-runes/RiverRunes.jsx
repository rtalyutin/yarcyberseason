import { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowClockwise, ArrowCounterClockwise, ArrowRight, ArrowUUpLeft, Check, Lightbulb, Trophy, X } from '@phosphor-icons/react';
import { levels, loadGame, neighbour, play, saveGame } from '../../lib/river-runes.js';
// Keep styles in the lazy chunk so a failed download can be retried as a unit.
import gameCss from './game.css?inline';

const arrows = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'];
const sides = ['вверх', 'вправо', 'вниз', 'влево'];

function Track({ tile }) {
  const path = tile.fixed ? 'M50 0V50'
    : tile.ports.length === 3 ? 'M50 0V100M50 50H100'
    : tile.period === 2 ? 'M50 0V100' : 'M50 0V17A33 33 0 0 0 83 50H100';
  return <svg className="rr-track" viewBox="0 0 100 100" aria-hidden="true"
    style={{ transform: `rotate(${tile.rotation * 90}deg)` }}>
    <path d={path} className="rr-rim" strokeWidth="24" />
    <path d={path} stroke="#0a1215" strokeWidth="21" />
    <path d={path} className="rr-channel" strokeWidth="14" />
    <path d={path} className="rr-light" strokeWidth="5" />
    {tile.ports.length === 3 && <path className="rr-junction" d="M50 36 64 50 50 64 36 50Z" />}
  </svg>;
}

function Board({ game, level, hint, cells, turn }) {
  const [cursor, setCursor] = useState(() => neighbour(level.source, game.tiles[level.source].sides[0], level.size));
  function moveFocus(event, index) {
    const side = arrows.indexOf(event.key);
    if (side < 0 || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    const next = neighbour(index, side, level.size);
    cells.current[next]?.focus();
  }

  return <div className="rr-board" role="group" aria-label={`Поле ${level.size} на ${level.size}. Стрелки выбирают плиту, Enter или пробел поворачивает её.`}
    style={{ '--size': level.size }}>
    {game.tiles.map((tile, i) => {
      const source = i === level.source;
      const lit = game.lit.has(i);
      const kind = source ? 'Руна' : tile.fixed ? 'Портал' : 'Плита';
      const connections = tile.sides.map(side => sides[side]).join(', ');
      const label = `Строка ${Math.floor(i / level.size) + 1}, столбец ${i % level.size + 1}. ${kind}, ${connections}. ${lit ? 'Есть свет' : 'Без света'}`;
      return <button key={i} type="button" className="rr-tile" ref={el => { cells.current[i] = el; }}
        style={{ '--stone': `${i % level.size * 25}% ${Math.floor(i / level.size) * 25}%` }}
        tabIndex={i === cursor && !game.won ? 0 : -1}
        aria-label={label} aria-disabled={game.won || tile.fixed}
        data-lit={lit} data-fixed={tile.fixed} data-hint={hint === i}
        onFocus={() => setCursor(i)} onKeyDown={event => moveFocus(event, i)}
        onClick={() => { if (!tile.fixed && !game.won) turn(i); }}>
        <Track tile={tile} />
        {source && <img className="rr-source" src="/assets/river-rune.svg" alt="" draggable="false" />}
        {tile.fixed && !source && <>
          <img className="rr-portal" src="/assets/swiss/violet-portal.webp" alt="" draggable="false" />
          {lit && <Check className="rr-check" weight="bold" aria-hidden="true" />}
        </>}
        {hint === i && <span className="rr-turns" aria-hidden="true"><ArrowClockwise weight="bold" />{tile.remaining}</span>}
      </button>;
    })}
  </div>;
}

export default function RiverRunes({ onClose }) {
  const [storage] = useState(() => {
    try { return window.localStorage; } catch { return null; }
  });
  const [game, dispatch] = useReducer(play, storage, loadGame);
  const [hint, setHint] = useState(null);
  const dialog = useRef(null);
  const cells = useRef([]);
  const next = useRef(null);
  const level = levels[game.stage];
  const last = game.stage === levels.length - 1;
  const single = level.portals.length === 1;

  useLayoutEffect(() => {
    const element = dialog.current;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    element.showModal();
    return () => {
      element.close();
      document.body.style.overflow = overflow;
    };
  }, []);
  useEffect(() => { saveGame(storage, game); }, [storage, game]);
  useLayoutEffect(() => {
    const target = game.won ? next.current : cells.current.find(cell => cell?.tabIndex === 0);
    target?.focus({ preventScroll: true });
  }, [game.stage, game.won]);

  function close() {
    dialog.current.close();
    onClose();
  }

  function act(type, index) {
    if (type === 'undo' && game.moves.length === 1) cells.current[game.moves[0]]?.focus();
    if (index !== hint || game.tiles[index]?.remaining === 1) setHint(null);
    dispatch({ type, index });
  }

  function reveal() {
    setHint(game.hint);
    cells.current[game.hint]?.focus();
  }

  const title = game.won ? (last ? 'Волга сияет!' : single ? 'Портал открыт!' : 'Порталы открыты!') : level.name;
  let instruction = `Поворачивай плиты, чтобы провести свет от руны ${single ? 'к порталу' : 'ко всем порталам'}.`;
  if (game.won) {
    const perfect = game.moves.length === level.minimum;
    instruction = last ? 'GG WP! Все пять уровней пройдены. Сыграем ещё раз?'
      : `${perfect ? 'Ни одного лишнего хода!' : 'Свет дошёл до цели.'} Дальше — «${levels[game.stage + 1].name}».`;
  } else if (hint !== null) {
    const count = game.tiles[hint].remaining;
    instruction = `Нажми на выделенную плиту ${count} ${count === 1 ? 'раз' : 'раза'}. Она повернётся по часовой стрелке.`;
  }

  return createPortal(<dialog className="rr-dialog" ref={dialog} aria-labelledby="rr-name" aria-describedby="rr-instruction"
    onCancel={event => { event.preventDefault(); close(); }}
    onClick={event => { if (event.target === dialog.current) close(); }}>
    <style>{gameCss}</style>
    <div className="rr-game" data-won={game.won}>
      <button type="button" className="rr-close" aria-label="Закрыть игру" onClick={close}><X aria-hidden="true" /></button>
      <header className="rr-scene">
        <h2 id="rr-name">Руны Волги</h2>
      </header>
      <div className="rr-chapter" role="status" aria-atomic="true">
        <div className="rr-progress">
          Уровень {game.stage + 1} из {levels.length}
          <span aria-hidden="true">{levels.map((item, index) =>
            <i key={item.name} data-current={game.stage === index} data-done={index < game.stage || (game.stage === index && game.won)} />
          )}</span>
        </div>
        <h3>{title}</h3>
        <p id="rr-instruction">{instruction}</p>
      </div>
      <dl className="rr-stats">
        <div><dt>Ходы</dt><dd>{game.moves.length}</dd></div>
        <div><dt>Порталы</dt><dd>{game.opened}/{level.portals.length}</dd></div>
        <div><dt><Trophy aria-hidden="true" /> Рекорд</dt><dd>{game.best[game.stage] ?? '—'}</dd></div>
      </dl>
      <div className="rr-field">
        <Board key={game.stage} {...{ game, level, cells, hint }} turn={i => act('turn', i)} />
      </div>
      <div className="rr-tools">
        {game.won
          ? <button className="rr-next" type="button" ref={next} onClick={() => act('next')}>
            {last ? 'Играть снова' : 'Дальше'} <ArrowRight aria-hidden="true" />
          </button>
          : <>
            <button type="button" onClick={reveal}><Lightbulb aria-hidden="true" />Подсказка</button>
            <button type="button" aria-label="Отменить ход" title="Отменить ход" disabled={!game.moves.length} onClick={() => act('undo')}><ArrowUUpLeft aria-hidden="true" /></button>
          </>}
        <button type="button" aria-label="Начать уровень заново" title="Начать уровень заново" onClick={() => act('restart')}><ArrowCounterClockwise aria-hidden="true" /></button>
      </div>
    </div>
  </dialog>, document.body);
}
