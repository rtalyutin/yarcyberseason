import { useEffect, useRef, useState } from 'react';
import './egg.css';

export function RuneEgg() {
  const trigger = useRef(null);
  const [Game, setGame] = useState(null);
  const [status, setStatus] = useState('idle');

  useEffect(() => {
    if (status !== 'error') return;
    const timer = setTimeout(() => setStatus('idle'), 4500);
    return () => clearTimeout(timer);
  }, [status]);

  async function launch() {
    if (status === 'loading') return;
    setStatus('loading');
    try {
      const { default: RiverRunes } = await import('./RiverRunes.jsx');
      setGame(() => RiverRunes);
      setStatus('idle');
    } catch {
      setStatus('error');
    }
  }

  return <div className="rune-egg">
    <button ref={trigger} type="button" className="rune-egg-trigger" onClick={launch}
      title="Подобрать руну" aria-label="Подобрать руну — открыть игру «Руны Волги»"
      aria-haspopup="dialog" aria-expanded={Boolean(Game)} aria-busy={status === 'loading'}>
      <img src="/assets/river-rune.svg" alt="" width="40" height="48" draggable="false" />
    </button>
    {status !== 'idle' && <span role="status">{status === 'loading' ? 'Зажигаем руну…' : 'Не загрузилось. Нажми ещё раз.'}</span>}
    {Game && <Game onClose={() => {
      setGame(null);
      trigger.current?.focus({ preventScroll: true });
    }} />}
  </div>;
}
