import OrganizerLce from './OrganizerLce.jsx';
import { flushSync } from 'react-dom';
import { UtilityThemeSwitcher } from "./ThemedUtilityShell.jsx";
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { filterOrganizerRows, organizerDate, organizerTimeNote } from '../lib/organizer-table.js';
import { matchStates } from '../lib/community.js';
import { defaultColumnOrder, moveOrganizerColumn, organizerColumns, toggleOrganizerColumn } from '../lib/organizer-columns.js';
import OrganizerCaptains from './OrganizerCaptains.jsx';
import OrganizerMedia from './OrganizerMedia.jsx';
import '../organizer.css';

import { client, enabled as migrated, quoteEnabled } from '../api/ycs/transport.js';
import { readOrganizer } from '../api/ycs/client.js';
const deskSections={
  hall:{label:'Зал славы',Component:lazy(()=>import('./OrganizerHall.jsx'))},
  library:{label:'Видеотека',capability:'media',Component:lazy(()=>import('./OrganizerLibrary.jsx'))},
  stories:{label:'Редакция',Component:lazy(()=>import('./OrganizerStories.jsx'))},
  identities:{label:'Игроки и команды',Component:lazy(()=>import('./OrganizerPeople.jsx'))},
  rankings:{label:'Рейтинг',Component:lazy(()=>import('./OrganizerRanking.jsx'))},
  achievements:{label:'Достижения',Component:lazy(()=>import('./OrganizerAwards.jsx'))},
  requests:{label:'Подбор',Component:lazy(()=>import('./OrganizerRequests.jsx'))},
};
const errors = {
  invalid_credentials: 'Неверный логин или пароль.', unauthorized: 'Сессия закончилась. Войдите снова.',
  too_many_attempts: 'Слишком много попыток. Повторите вход через минуту.',
  orgs_not_configured: 'Доступ для организаторов ещё не настроен.',
  data_unavailable: 'Не удалось получить данные матчей. Попробуйте обновить таблицу.',
  captain_not_configured: 'Кабинет капитана ещё не подключён. Таблица матчей доступна во вкладке «Матчи и эфиры».',
  storage_unavailable: 'Не удалось обратиться к хранилищу кабинета.',
  conflict: 'Данные изменились. Проверьте обновлённую запись и сохраните снова.',
  idempotency_conflict: 'Запрос уже использован для другого изменения. Перечитайте данные.',
  invalid_request: 'Проверьте Telegram-ник: латинские буквы, цифры и подчёркивание, до 32 символов.',
  forbidden: 'Недостаточно прав для этого действия.',
  capacity_reached: 'Хранилище кабинета заполнено. Обратитесь к администратору сервиса.',
  too_many_requests: 'Слишком много запросов. Повторите через минуту.',
  media_not_configured: 'Хранилище клипов ещё не подключено.',
  media_storage_unavailable: 'Не удалось прочитать материалы карт. Попробуйте обновить.',
  media_invalid_request: 'Проверьте выбранную карту, название и таймкод.',
  media_invalid_url: 'Нужна ссылка HTTPS без логина и пароля в адресе.',
  media_not_found: 'Матч, карта или материал больше не доступны. Обновите список.',
  media_conflict: 'Материалы изменились. Проверьте обновлённый список и сохраните снова.',
  media_idempotency_conflict: 'Этот запрос уже использован. Обновите материалы.',
  media_save_unknown: 'Не удалось подтвердить сохранение.',
  media_capacity_reached: 'Хранилище материалов заполнено. Обратитесь к администратору.',
};
async function api(path, options={}) {
  try {
    return await (path==='matches' ? readOrganizer(options) : client.legacy(path,options));
  } catch (error) {
    if(error.name==='AbortError')throw error;
    error.message=errors[error.code] || (path==='lce-results' && error.code) || 'Сервис организаторов недоступен.';
    throw error;
  }
}
function Names({ items, empty }) {
  if (!items.length) return empty ? <span className="orgs-missing">{empty}</span> : null;
  return <ul className="orgs-names">{items.map((person, i) => <li key={`${person.name}/${i}`}>
    {person.url ? <a href={person.url} target="_blank" rel="noopener noreferrer">{person.name} ↗</a> : person.name}
    {person.role && <small>{person.role}</small>}
  </li>)}</ul>;
}

export function OrganizerCell({ column, row }) {
  switch (column) {
    case 'date': return <>{organizerDate(row)}{organizerTimeNote(row) && <small>{organizerTimeNote(row)}</small>}</>;
    case 'tournament': return <><strong>{row.tournamentTitle}</strong><small>{row.season}</small><span>{row.roundTitle}</span></>;
    case 'match': return <><a href={row.team1 || row.team2 ? `/tournaments/${encodeURIComponent(row.tournamentSlug)}/matches/${encodeURIComponent(row.id)}` : `/tournaments/${encodeURIComponent(row.tournamentSlug)}?section=matches`} target="_blank" rel="noopener noreferrer"><strong>{row.team1 || 'Участник уточняется'}</strong><span className="orgs-vs">×</span><strong>{row.team2 || 'Участник уточняется'}</strong></a><small>{row.bestOf || 'Формат уточняется'} · {row.id}</small>{row.note && <small className="orgs-note">{row.note}</small>}</>;
    case 'status': return <><span className={`orgs-status orgs-status--${row.status}`}>{matchStates[row.status] || matchStates.unknown}</span>{row.score ? <strong className="orgs-score">{row.score.join(' : ')}{row.technical && <small>Технический результат</small>}</strong> : ['completed', 'walkover', 'bye'].includes(row.status) && <small>Счёт не подтверждён</small>}</>;
    case 'broadcast': return <>{row.broadcast.url ? (row.broadcast.links || [{ label: 'Открыть эфир', href: row.broadcast.url }]).map(({ label, href }) => <a key={`${label}/${href}`} href={href} target="_blank" rel="noopener noreferrer" className="orgs-air">{label} ↗</a>) : row.broadcast.planned ? <><strong className="orgs-air">Эфир запланирован</strong><small className="orgs-missing">Ссылка не назначена</small></> : <span className="orgs-missing">Не назначена</span>}{row.replayUrl && <a href={row.replayUrl} target="_blank" rel="noopener noreferrer">Запись ↗</a>}</>;
    case 'casters': return <Names items={row.casters} empty="Не назначены" />;
    case 'partners': return <><span className="orgs-cell-label">Матч</span><Names items={row.partners} empty="Не назначены" />{row.tournamentPartners.length > 0 && <div className="orgs-common"><span className="orgs-cell-label">Турнир</span><Names items={row.tournamentPartners} /></div>}</>;
    default: return null;
  }
}

export default function OrganizerPage() {
  const [token, setToken] = useState(null);
  const [expiresAt,setExpiresAt]=useState(null);
  const [refresh, setRefresh] = useState(0);
  const [features, setFeatures] = useState(null);
  const [featuresUnavailable, setFeaturesUnavailable] = useState(false);
  function clearSession() {
    setToken(null);
    setExpiresAt(null);
    setFeatures(null);
    setFeaturesUnavailable(false);
    setData(null);
    setSection('matches');
    setFilters({ tournament: '', round: '', broadcast: '', query: '' });
    setBusy(false);
    setColumnsOpen(false);
  }
  function expire() {
    clearSession();
    setError(errors.unauthorized);
  }
  useEffect(() => {
    if (!token || !Number.isFinite(expiresAt)) return;
    const timer = window.setTimeout(expire, Math.max(0, expiresAt - Date.now()));
    const onResume = () => { if (Date.now() >= expiresAt) expire(); };
    // A previous page restored from the browser's back/forward cache must show login.
    const onLeave = () => { flushSync(logout); };
    window.addEventListener('pagehide', onLeave);
    document.addEventListener('visibilitychange', onResume);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pagehide', onLeave);
      document.removeEventListener('visibilitychange', onResume);
    };
  }, [token, expiresAt]);
  useEffect(() => {
    if (!token || !(migrated || quoteEnabled)) return;
    const controller = new AbortController();
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(15000)]);
    client.private('capabilities', { token, signal }).then(value => {
      if (!controller.signal.aborted) {
        setFeatures(migrated ? value : {
          available: value.available.filter(item => item === 'quote'),
          blocked: value.blocked.filter(item => item.section === 'quote')
        });
        setFeaturesUnavailable(false);
      }
    }).catch(error => {
      if (controller.signal.aborted) return;
      if (error.status === 401) return expire();
      setFeatures(null);
      setFeaturesUnavailable(true);
      setSection(current => Object.hasOwn(deskSections, current) ? 'matches' : current);
    });
    return () => controller.abort();
  }, [token, refresh]);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [section, setSection] = useState('matches');
  const [filters, setFilters] = useState({ tournament: '', round: '', broadcast: '', query: '' });
  const [columnOrder, setColumnOrder] = useState(defaultColumnOrder);
  const [hiddenColumns, setHiddenColumns] = useState([]);
  const [columnsOpen, setColumnsOpen] = useState(false);
  const [draggedColumn, setDraggedColumn] = useState(null);
  const [dropTarget, setDropTarget] = useState(null);
  const [columnMessage, setColumnMessage] = useState('');
  const dragSource = useRef(null);
  const loginRequest = useRef(null);
  useEffect(() => () => loginRequest.current?.abort(), []);

  useEffect(() => {
    if (!token) return;
    let active = true;
    let current;
    let running = false;
    const load = async () => {
      if (running || !active) return;
      running = true;
      current = new AbortController();
      setBusy(true);
      try {
        const result = await api('matches', { token, signal: current.signal });
        if (active) { setData(result); setError(''); }
      } catch (failure) {
        if (active && failure.name !== 'AbortError') {
          setError(failure.message);
          if (failure.status === 401) expire();
        }
      } finally { running = false; if (active) setBusy(false); }
    };
    load();
    const timer = window.setInterval(load, 60_000);
    window.addEventListener('focus', load);
    return () => { active = false; current?.abort(); window.clearInterval(timer); window.removeEventListener('focus', load); };
  }, [token, refresh]);

  async function login(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    loginRequest.current?.abort();
    const controller = new AbortController();
    loginRequest.current = controller;
    setBusy(true); setError('');
    try {
      const result = await api('login', { signal: controller.signal,
        body: { login: fields.get('login'), password: fields.get('password') } });
      form.reset();
      if(!controller.signal.aborted){ setToken(result.token);setExpiresAt(result.expiresAt); }
    } catch (failure) { if (failure.name !== 'AbortError') setError(failure.message); }
    finally { if (!controller.signal.aborted) setBusy(false); }
  }
  function logout() {
    const previous = token;
    clearSession();
    setError('');
    // Clear the screen immediately; the token lives only in this mounted page.
    api('logout', { token: previous, body: {} }).catch(() => {});
  }
  const rounds = useMemo(() => [...new Map((data?.rows || [])
    .filter((row) => !filters.tournament || row.tournamentId === filters.tournament)
    .map((row) => [`${row.tournamentId}/${row.stageId}/${row.roundId}`, {
      id: `${row.tournamentId}/${row.stageId}/${row.roundId}`,
      label: `${row.roundTitle} · ${row.tournamentTitle}${filters.tournament ? '' : ` · ${row.season}`}`,
    }])).values()], [data, filters.tournament]);
  const rows = useMemo(() => filterOrganizerRows(data?.rows || [], filters), [data, filters]);
  const setFilter = (key, value) => setFilters((previous) => ({ ...previous, [key]: value,
    ...(key === 'tournament' ? { round: '' } : {}) }));
  const orderedColumns = columnOrder.map((id) => organizerColumns.find((column) => column.id === id));
  const visibleColumns = orderedColumns.filter((column) => !hiddenColumns.includes(column.id));

  function moveColumn(source, target, placement) {
    setColumnOrder((previous) => moveOrganizerColumn(previous, source, target, placement));
    setColumnMessage(`Столбец «${organizerColumns.find((column) => column.id === source).label}» перемещён.`);
  }
  function endColumnDrag() {
    dragSource.current = null;
    setDraggedColumn(null); setDropTarget(null);
  }
  function dragOverColumn(event, id) {
    if (!dragSource.current || dragSource.current === id) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    const bounds = event.currentTarget.getBoundingClientRect();
    setDropTarget({ id, placement: event.clientX < bounds.left + bounds.width / 2 ? 'before' : 'after' });
  }

  const Tools=deskSections[section]?.Component;
  return <main className="orgs-page">
    <header className="orgs-header">
      <a href="/" className="orgs-brand"><img src="/assets/ycs-logo.jpg" width="44" height="44" alt="ЯрКиберСезон" /><span>ЯРКИБЕРСЕЗОН<small>ДЛЯ ОРГАНИЗАТОРОВ</small></span></a>
      <div className="orgs-header-actions"><UtilityThemeSwitcher /><a href="/">На сайт ↗</a>{token && <button type="button" onClick={logout}>Выйти</button>}</div>
    </header>
    {!token ? <section className="orgs-login" aria-labelledby="orgs-login-title">
      <p className="orgs-eyebrow">Доступ организаторов</p><h1 id="orgs-login-title">Все матчи.<br />Один стол.</h1>
      <p>Трансляции, кастеры и партнёры — рядом с каждым матчем.</p>
      <form onSubmit={login}>
        <label>Логин<input name="login" autoComplete="username" maxLength={128} required /></label>
        <label>Пароль<input name="password" type="password" autoComplete="current-password" maxLength={512} required /></label>
        <button className="orgs-primary" disabled={busy}>{busy ? 'Входим…' : 'Войти'}</button>
      </form>
      {error && <p className="orgs-error" role="alert">{error}</p>}
    </section> : <>
      <nav className="orgs-sections" aria-label="Разделы организатора">
        <button type="button" aria-current={section === 'matches' ? 'page' : undefined} onClick={() => setSection('matches')}>Матчи и эфиры</button>
        <button type="button" aria-current={section === 'captains' ? 'page' : undefined} onClick={() => setSection('captains')}>Капитаны</button>
        <button type="button" aria-current={section === 'lce' ? 'page' : undefined} onClick={() => setSection('lce')}>CS2 · Лига цифровой экономики</button>
        <button type="button" aria-current={section === 'media' ? 'page' : undefined} onClick={() => setSection('media')}>Клипы и записи</button>
        {migrated&&Object.entries(deskSections).map(([id,item])=>features?.available.includes(item.capability||id)&&
          <button key={id} type="button" aria-current={section===id?'page':undefined} onClick={()=>setSection(id)}>{item.label}</button>)}
      </nav>
      {Tools&&features?.available.includes(deskSections[section]?.capability||section)&&<Suspense fallback={<p role="status">Загружаем раздел…</p>}>
        {data?<Tools key={section} token={token} onExpire={expire} events={data.tournaments} selected={filters.tournament} features={features}/>:<p role="status">{error||'Получаем данные турниров…'}</p>}
      </Suspense>}
      {section === 'lce' && <OrganizerLce key={token} token={token} api={api} onSessionExpired={expire} />}
      <div hidden={section !== 'captains'}><OrganizerCaptains key={token} token={token} api={api} onSessionExpired={expire} /></div>
      {section === 'media' && <OrganizerMedia key={token} token={token} api={api} onSessionExpired={expire} />}
      <div hidden={section !== 'matches'}>
      <section className="orgs-title"><div><p className="orgs-eyebrow">Рабочая таблица</p><h1>Матчи и эфиры</h1><p>Только просмотр · время в МСК · обновление каждую минуту</p></div>
        <div className="orgs-sync"><button type="button" disabled={busy} onClick={() => setRefresh((n) => n + 1)}>{busy ? 'Обновляем…' : 'Обновить'}</button>
          {data && <small>Получено {new Intl.DateTimeFormat('ru-RU', { timeZone: 'Europe/Moscow', hour: '2-digit', minute: '2-digit' }).format(new Date(data.generatedAt))} МСК</small>}
        </div>
      </section>
      {(migrated || quoteEnabled) && featuresUnavailable && <p role="status" className="orgs-notice">Дополнительные разделы недоступны. Проверьте подключение и CFG-API, затем обновите таблицу.</p>}
      {(migrated || quoteEnabled) && features?.blocked.length>0 && <details className="orgs-notice">
        <summary>Разделы, ожидающие согласования</summary>
        <ul>{features.blocked.map(({section,reason})=><li key={section}>{{season:'Автоматический выбор события',points:'Личный зачёт',requests:'Поиск команды',identities:'Игроки и команды',rankings:'Рейтинги',stories:'Истории',media:'Видеотека',hall:'Зал славы',achievements:'Достижения',drafts:'Черновики ИИ',quote:'Расчёт цены'}[section]||section} · {reason}</li>)}</ul>
      </details>}
      <div className="orgs-filters" role="group" aria-label="Фильтры матчей">
        <label>Турнир<select value={filters.tournament} onChange={(e) => setFilter('tournament', e.target.value)}><option value="">Все турниры</option>{data?.tournaments.map((t) => <option value={t.id} key={t.id}>{t.title} · {t.season || t.id}</option>)}</select></label>
        <label>Тур / стадия<select value={filters.round} onChange={(e) => setFilter('round', e.target.value)}><option value="">Все туры</option>{rounds.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}</select></label>
        <label>Трансляция<select value={filters.broadcast} onChange={(e) => setFilter('broadcast', e.target.value)}><option value="">Все матчи</option><option value="planned">Эфир запланирован</option><option value="unassigned">Эфир не назначен</option></select></label>
        <label>Поиск<input type="search" placeholder="Команда, кастер, партнёр…" value={filters.query} onChange={(e) => setFilter('query', e.target.value)} /></label>
      </div>
      {error && <p className="orgs-error" role="alert">{error}{data && ' Показаны последние полученные данные.'}</p>}
      {data?.lceResults?.availability === 'unavailable' && <p className="orgs-notice" role="status">Обновление результатов CS2 · Лига цифровой экономики недоступно. Показано последнее доступное состояние.</p>}
      {data?.results?.availability === 'unavailable' && <p className="orgs-notice" role="status">Обновление результатов задерживается. {data.results.revision ? 'Сохранены последние подтверждённые результаты.' : 'Показаны опубликованные данные турниров.'}</p>}
      <div className="orgs-table-caption"><span aria-live="polite">{rows.length} из {data?.rows.length || 0} матчей</span><div className="orgs-table-tools"><span>Назначения и общая поддержка указаны отдельно</span><button type="button" aria-expanded={columnsOpen} aria-controls="orgs-columns" onClick={() => setColumnsOpen((open) => !open)}>Столбцы · {visibleColumns.length}/{organizerColumns.length}</button></div></div>
      {columnsOpen && <section id="orgs-columns" className="orgs-columns" aria-label="Настройка столбцов">
        <div className="orgs-columns-heading"><p>Перетаскивайте заголовки таблицы или меняйте порядок кнопками. Оставьте хотя бы один столбец.</p><button type="button" onClick={() => { setColumnOrder(defaultColumnOrder); setHiddenColumns([]); endColumnDrag(); setColumnMessage('Восстановлены все столбцы и исходный порядок.'); }}>Сбросить</button></div>
        <ol className="orgs-columns-list">{orderedColumns.map((column, index) => <li key={column.id}>
          <label><input type="checkbox" checked={!hiddenColumns.includes(column.id)} disabled={visibleColumns.length === 1 && visibleColumns[0].id === column.id} onChange={() => setHiddenColumns((previous) => toggleOrganizerColumn(previous, column.id))} />{column.label}</label>
          <div><button type="button" disabled={index === 0} aria-label={`Передвинуть «${column.label}» влево`} onClick={() => moveColumn(column.id, columnOrder[index - 1], 'before')}>←</button><button type="button" disabled={index === columnOrder.length - 1} aria-label={`Передвинуть «${column.label}» вправо`} onClick={() => moveColumn(column.id, columnOrder[index + 1], 'after')}>→</button></div>
        </li>)}</ol>
      </section>}
      <p className="orgs-sr-only" role="status">{columnMessage}</p>
      <div className="orgs-table-scroll" tabIndex={0} role="region" aria-label="Таблица матчей, прокручивается по горизонтали">
        <table className="orgs-table" style={{ minWidth: visibleColumns.reduce((width, column) => width + column.width, 0) }}><caption className="orgs-sr-only">Матчи, трансляции, кастеры и партнёры ЯрКиберСезона. Порядок и видимость настраиваются кнопкой «Столбцы».</caption>
          <colgroup>{visibleColumns.map((column) => <col key={column.id} style={{ width: column.width }} />)}</colgroup>
          <thead><tr>{visibleColumns.map((column) => <th key={column.id} scope="col" draggable title="Перетащите столбец. Для управления с клавиатуры откройте «Столбцы»."
            className={`${draggedColumn === column.id ? 'orgs-column-dragging' : ''} ${dropTarget?.id === column.id ? `orgs-column-drop--${dropTarget.placement}` : ''}`}
            onDragStart={(event) => { dragSource.current = column.id; setDraggedColumn(column.id); event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('text/plain', column.id); }}
            onDragOver={(event) => dragOverColumn(event, column.id)}
            onDragLeave={() => setDropTarget((current) => current?.id === column.id ? null : current)}
            onDrop={(event) => { event.preventDefault(); if (dragSource.current && dragSource.current !== column.id) { const bounds = event.currentTarget.getBoundingClientRect(); moveColumn(dragSource.current, column.id, event.clientX < bounds.left + bounds.width / 2 ? 'before' : 'after'); } endColumnDrag(); }}
            onDragEnd={endColumnDrag}><span className="orgs-drag-grip" aria-hidden="true">⠿</span>{column.label}</th>)}</tr></thead>
          <tbody>{rows.map((row) => <tr key={row.key} className={row.broadcast.planned ? 'orgs-row-broadcast' : ''}>
            {visibleColumns.map((column) => <td key={column.id} className={column.className}><OrganizerCell column={column.id} row={row} /></td>)}
          </tr>)}{!rows.length && <tr><td colSpan={visibleColumns.length} className="orgs-empty" role="status">{busy && !data ? 'Загружаем матчи…' : data?.tournaments.find(t=>t.id===filters.tournament)?.empty ? 'Расписание появится после жеребьёвки. Турнир есть в общем каталоге.' : data ? 'По выбранным фильтрам матчей нет.' : 'Данные матчей пока недоступны.'}</td></tr>}</tbody>
        </table>
      </div>
      </div>
    </>}
  </main>;
}
