import { useEffect, useRef, useState } from 'react';
import { DownloadSimple, Microphone, Square, Timer, Trash } from '@phosphor-icons/react';
import { getCasterFinals } from '../lib/caster-school.js';
import { MatchLink } from './CommunityLinks.jsx';
import { TeamLogo } from './TeamLogo.jsx';

const duration = 30;

function release(take) {
  clearInterval(take.interval);
  if (take.recorder) {
    take.recorder.ondataavailable = take.recorder.onstop = take.recorder.onerror = null;
    if (take.recorder.state !== 'inactive') take.recorder.stop();
  }
  take.stream?.getTracks().forEach(track => track.stop());
}

function useTake() {
  const active = useRef(null);
  const [phase, setPhase] = useState('idle');
  const [seconds, setSeconds] = useState(duration);
  const [error, setError] = useState('');
  const [recordings, setRecordings] = useState({});

  function reset() {
    if (active.current) release(active.current);
    active.current = null;
    setPhase('idle');
    setSeconds(duration);
    setError('');
  }

  useEffect(() => {
    const cancel = () => {
      if (active.current) reset();
      setRecordings({});
    };
    const onVisibilityChange = () => {
      if (document.hidden && active.current?.recorder?.state === 'recording') finish();
    };
    window.addEventListener('pagehide', cancel);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('pagehide', cancel);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (active.current) release(active.current);
      active.current = null;
    };
  }, []);

  function finish() {
    const take = active.current;
    if (!take) return;
    clearInterval(take.interval);
    if (take.recorder) {
      setPhase('finishing');
      if (take.recorder.state !== 'inactive') take.recorder.stop();
      take.stream.getTracks().forEach(track => track.stop());
    } else {
      active.current = null;
      setPhase('done');
    }
  }

  async function start(game, withMic) {
    if (active.current) return;
    reset();
    const take = {};
    active.current = take;

    function fail() {
      if (active.current !== take) return;
      reset();
      setError('Не удалось записать голос. Проверь доступ к микрофону или выбери «Только таймер».');
    }

    if (withMic) {
      setPhase('requesting');
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') return fail();
      try {
        take.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        // The visitor may have cancelled the prompt or left this page.
        if (active.current !== take) return release(take);
        if (document.hidden) return reset();
        const recorder = new MediaRecorder(take.stream);
        take.recorder = recorder;
        const chunks = [];
        recorder.ondataavailable = ({ data }) => { if (data.size) chunks.push(data); };
        recorder.onerror = fail;
        recorder.onstop = () => {
          if (!chunks.length) return fail();
          const blob = new Blob(chunks, { type: chunks[0].type || recorder.mimeType });
          setRecordings(previous => ({ ...previous, [game]: blob }));
          reset();
        };
        recorder.start();
      } catch {
        return fail();
      }
    }

    setPhase(withMic ? 'recording' : 'timing');
    const end = performance.now() + duration * 1000;
    take.interval = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((end - performance.now()) / 1000));
      setSeconds(remaining);
      if (remaining === 0) finish();
    }, 200);
  }

  return { phase, seconds, error, start, finish, reset, recordings,
    remove: (game) => setRecordings(previous => ({ ...previous, [game]: null })) };
}

function Playback({ game, blob, onRemove }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    const src = URL.createObjectURL(blob);
    setUrl(src);
    return () => URL.revokeObjectURL(src);
  }, [blob]);
  const extension = blob.type.includes('mp4') ? 'm4a' : blob.type.includes('ogg') ? 'ogg' : 'webm';
  return <div className="caster-playback">
    <strong role="status">Твой каст · {game}</strong>
    <audio aria-label="Прослушать пробный каст" controls src={url || undefined} />
    <div className="caster-actions">
      <a className="caster-button" download={`ycs-${game.replace(' ', '').toLowerCase()}.${extension}`} href={url || undefined}>
        <DownloadSimple size={20} aria-hidden="true" />Скачать
      </a>
      <button className="caster-button caster-secondary" type="button" onClick={onRemove}><Trash size={20} aria-hidden="true" />Удалить</button>
    </div>
    <p className="caster-hint">Послушай, как звучат названия команд и счёт. Скачай запись перед уходом со страницы или удали её, чтобы сделать новый дубль.</p>
  </div>;
}

export function CasterPractice() {
  const finals = getCasterFinals();
  const [selection, setSelection] = useState('');
  const take = useTake();
  const example = finals.find(item => item.game === selection) || finals[0];
  const { game = 'ЯКС', tournament, final } = example || {};
  const busy = take.phase !== 'idle' && take.phase !== 'done';
  const audio = take.recordings[game];

  return <section id="practice" className="caster-practice" aria-labelledby="caster-practice-title">
    <div>
      <h2 id="caster-practice-title">Пробный каст</h2>
      <p className="caster-task">{example
        ? 'Представь, что финал только что закончился. За 30 секунд назови команды, объяви счёт серии и поздравь победителя.'
        : 'Представь, что открываешь трансляцию. За 30 секунд поприветствуй зрителей, назови игру и расскажи, за чем следить в матче.'}</p>
      {example && <>
        <div className="caster-games" role="group" aria-label="Выбери дисциплину">
          {finals.map(item => <button key={item.game} type="button" aria-pressed={game === item.game} disabled={busy}
            onClick={() => { take.reset(); setSelection(item.game); }}>{item.game}</button>)}
        </div>
        <div className="caster-final" aria-live="polite">
          <div className="caster-result">
            <span><TeamLogo logo={tournament.teamLogos?.[final.team1]} />{final.team1}</span>
            <strong>{final.score1} : {final.score2}</strong>
            <span><TeamLogo logo={tournament.teamLogos?.[final.team2]} />{final.team2}</span>
          </div>
          <MatchLink tournamentId={tournament.id} matchId={final.id}>Финал {tournament.title} в архиве</MatchLink>
        </div>
      </>}
    </div>
    <div className="caster-booth">
      {audio ? <Playback key={game} game={game} blob={audio} onRemove={() => take.remove(game)} /> : <>
        <p className="caster-status" role="status">{{
          idle: 'Время на комментарий', requesting: 'Разреши доступ к микрофону',
          timing: 'Тренировка без записи', recording: 'Идёт запись', finishing: 'Готовим запись',
          done: 'Дубль завершён',
        }[take.phase]}</p>
        <div className="caster-timer" role="timer" aria-label="Осталось времени">00:{String(take.seconds).padStart(2, '0')}</div>
        <progress value={duration - take.seconds} max={duration} aria-label="Прошло секунд" />
        <div className="caster-actions">
          {take.phase === 'requesting' ? <button className="caster-button caster-secondary" type="button" onClick={take.reset}>Отменить</button>
            : busy ? <button className="caster-button" type="button" disabled={take.phase === 'finishing'} onClick={take.finish}>
              <Square weight="fill" size={18} aria-hidden="true" />Остановить
            </button>
            : <>
              <button className="caster-button" type="button" onClick={() => take.start(game, true)}><Microphone size={21} aria-hidden="true" />Начать запись</button>
              <button className="caster-button caster-secondary" type="button" onClick={() => take.start(game, false)}><Timer size={21} aria-hidden="true" />Только таймер</button>
            </>}
        </div>
        {take.error && <p className="caster-error" role="alert">{take.error}</p>}
        <p className="caster-hint">Запись остаётся в браузере до ухода со страницы. Сайт никуда её не отправляет.</p>
      </>}
    </div>
  </section>;
}
