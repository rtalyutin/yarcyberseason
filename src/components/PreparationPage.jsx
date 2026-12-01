import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, CalendarBlank, CaretDown, TreeStructure, User, UsersThree } from '@phosphor-icons/react';
import { projectContent } from '../data/project-content.js';
import { gameChoices, preparationMessage, programs, readPreparationContext } from '../lib/preparation.js';
import './preparation.css';

const icons = [UsersThree, User, TreeStructure, CalendarBlank];
const initial = readPreparationContext('', '');

export function PreparationPage() {
  const [context, setContext] = useState(initial);
  const [program, setProgram] = useState('');
  const [game, setGame] = useState('');
  const [otherGame, setOtherGame] = useState('');
  const [contact, setContact] = useState('');
  const [link, setLink] = useState('');
  const [details, setDetails] = useState('');
  const [extraOpen, setExtraOpen] = useState(false);
  const [handoff, setHandoff] = useState('');
  const copyRef = useRef(null);
  const formTitle = useRef(null);
  useEffect(() => {
    const current = readPreparationContext(window.location.search, window.location.hash);
    setContext(current);
    setGame(current.game);
    setProgram(current.program);
    setLink(current.link);
    setExtraOpen(Boolean(current.link));
    const syncProgram = () => {
      const id = readPreparationContext(window.location.search, window.location.hash).program;
      if (id) setProgram(id);
    };
    window.addEventListener('hashchange', syncProgram);
    return () => window.removeEventListener('hashchange', syncProgram);
  }, []);

  const selected = programs.find((item) => item.id === program);
  const message = preparationMessage({ program, game: game === 'Другая дисциплина' ? otherGame.trim() : game, contact, details, link });
  const selectProgram = (id) => {
    setProgram(id);
    setHandoff('');
    requestAnimationFrame(() => formTitle.current?.focus({ preventScroll: true }));
  };
  return <main className="prep">
    <section className="prep-hero" aria-labelledby="prep-title">
      <img className="prep-jersey" src="/assets/ycs-home-jersey.webp" alt="" width="928" height="755" fetchPriority="high" />
      <div className="prep-hero-copy">
        <h1 id="prep-title">Подготовка<br />к турнирам</h1>
        <p>Готовим к турнирам онлайн.<br />Лично и всей командой.</p>
        <a className="prep-action" href="#programs">Выбрать программу <ArrowDown aria-hidden="true" /></a>
      </div>
    </section>
    <section id="programs" className="prep-section" aria-labelledby="prep-programs-title">
      <h2 id="prep-programs-title">К чему вы готовитесь?</h2>
      <div className="prep-grid">{programs.map((item, index) => {
        const Icon = icons[index];
        return <article key={item.id} id={item.id} className="prep-card">
          <Icon className="prep-icon" aria-hidden="true" />
          <div><h3><a href={`#${item.id}`} title="Прямая ссылка на программу">{item.title}</a></h3><p className="prep-scope">{item.scope}</p>
            <p className="prep-summary">{item.summary}</p>
            <a className="prep-action" href="#request" onClick={() => selectProgram(item.id)}>{item.action} <ArrowRight aria-hidden="true" /></a>
          </div>
        </article>;
      })}</div>
    </section>
    <section className="prep-section prep-review" aria-labelledby="prep-review-title">
      <h2 id="prep-review-title">Как проходит разбор</h2>
      <div className="prep-review-row">
        <div className="prep-map"><img src="/assets/match-detail/cs2-mirage.webp" alt="Учебный пример на карте Mirage в CS2" width="768" height="432" loading="lazy" />
          <span className="prep-position prep-position-one" aria-hidden="true">1</span><span className="prep-position prep-position-two" aria-hidden="true">2</span></div>
        <div><blockquote>«Двое против одного. Почему проиграли раунд?»</blockquote>
          <p>Останавливаем запись и смотрим, как напарники могли помочь друг другу.</p>
        </div>
      </div>
    </section>
    <section id="request" className="prep-section prep-request" aria-labelledby="prep-request-title">
      <div><h2 ref={formTitle} tabIndex="-1" id="prep-request-title">Обсудим вашу подготовку</h2>
        <p>Подберём тренера, уточним стоимость и согласуем расписание.</p>
        {context.back && <a className="prep-back" href={context.back}>{context.backLabel}</a>}
      </div>
      <form className="prep-form" action={projectContent.contactTelegramUrl} method="get" target="_blank" rel="noopener noreferrer"
        onChange={() => setHandoff('')} onSubmit={() => setHandoff(message)}>
        <label>Программа<span className="prep-select"><select value={program} onChange={(e) => setProgram(e.target.value)}>
          <option value="">Помогите подобрать</option>{programs.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
        </select><CaretDown aria-hidden="true" /></span></label>
        <label>Дисциплина<span className="prep-select"><select required value={game} onChange={(e) => setGame(e.target.value)}>
          <option value="" disabled>Выберите дисциплину</option>{gameChoices.map((item) => <option key={item}>{item}</option>)}
        </select><CaretDown aria-hidden="true" /></span></label>
        {game === 'Другая дисциплина' && <label>Название игры<input required pattern=".*\S.*" maxLength={80} value={otherGame} onChange={(e) => setOtherGame(e.target.value)} /></label>}
        <label>Telegram или почта <small>по желанию</small><input value={contact} maxLength={120} onChange={(e) => setContact(e.target.value)} /></label>
        <details open={extraOpen} onToggle={(e) => setExtraOpen(e.currentTarget.open)}>
          <summary>Матч, команда или детали подготовки</summary>
          <label>Ссылка на матч или команду<input type="url" onInvalid={() => setExtraOpen(true)} placeholder="https://" maxLength={700} value={link} onChange={(e) => setLink(e.target.value)} /></label>
          <label>{selected?.prompt || 'Что хотите сообщить тренеру?'}<textarea rows="2" maxLength={550} value={details} onChange={(e) => setDetails(e.target.value)} /></label>
        </details>
        <input type="hidden" name="text" value={message} />
        <button className="prep-submit" type="submit">Запросить стоимость и расписание <ArrowRight aria-hidden="true" /></button>
        <p className="prep-note">Откроется чат организатора в Telegram. Проверьте текст и нажмите «Отправить».</p>
        {handoff && <div className="prep-handoff" role="status">
          <p>Если Telegram не подставил текст, скопируйте его в чат.</p>
          <textarea ref={copyRef} aria-label="Текст заявки" rows="4" readOnly value={handoff} />
          <button type="button" onClick={async () => { try { await navigator.clipboard.writeText(handoff); } catch { copyRef.current?.select(); } }}>Скопировать текст</button>
          <a href={projectContent.contactTelegramUrl} target="_blank" rel="noreferrer">Открыть чат</a>
        </div>}
      </form>
    </section>
  </main>;
}
