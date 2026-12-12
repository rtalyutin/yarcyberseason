import { useState } from 'react';
import { DeskLayout, DeskSelect } from './DeskLayout.jsx';
import {
  TextField,
  Confirm,
  EventChoice,
  useGames,
  teamNames,
  matchTitle,
  useQueue,
  ReviewQueue,
} from './DeskFields.jsx';
import { usePublicResource } from '../api/ycs/public.js';
import { awardKinds, humanDate } from '../lib/career.js';
import { detailHref } from '../lib/community-routes.js';

const states = { visible: 'Опубликовано', hidden: 'Снято', changed: 'Основание изменилось' };
function AwardEditor({ state, events, original, reset }) {
  const { data, blocked, commit } = state;
  const first = original?.manual;
  const [eventId, pick] = useState(first?.tournamentId || events[0]?.id || '');
  const [kind, choose] = useState(first?.kind || data.kinds.find((k) => ['mvp', 'record'].includes(k)));
  const [type, setType] = useState(first?.subjectType || 'player');
  const [subject, setSubject] = useState(first?.subjectId || '');
  const [match, pickMatch] = useState(first?.matchId || '');
  const [date, setDate] = useState(first?.date || '');
  const [code, setCode] = useState(first?.recordCode || '');
  const [condition, write] = useState(first?.condition || '');
  const [source, cite] = useState(first?.source || '');
  const [approved, allow] = useState(false);
  const { games } = useGames(eventId);
  const players = usePublicResource(
    'players',
    { list: true, query: { tournamentId: eventId } },
    type === 'player' && !!eventId,
  );
  const event = events.find((e) => e.id === eventId);
  const available =
    type === 'team'
      ? teamNames(event, games)
      : Object.fromEntries((players.data?.items || []).map((p) => [p.id, p.name + ' · ' + p.id.slice(0, 8)]));
  const appearance = players.data?.items
    .find((p) => p.id === subject)
    ?.history.find((h) => h.tournamentId === eventId);
  const matches = games.filter(
    (m) =>
      m.resultConfirmed &&
      !m.technical &&
      (type === 'player'
        ? appearance?.matchIds.includes(m.matchId)
        : [m.team1Id, m.team2Id].includes(subject)),
  );
  const fields = {
    kind,
    condition,
    source,
    date,
    subjectType: type,
    subjectId: subject,
    tournamentId: eventId,
    matchId: match || null,
    recordCode: kind === 'record' ? code : null,
  };
  const isSame =
    first &&
    ['kind', 'recordCode', 'subjectType', 'subjectId', 'tournamentId', 'matchId'].every(
      (k) => first[k] === fields[k],
    );
  function send(e) {
    e.preventDefault();
    commit(
      {
        action: 'publish',
        expectedRevision: isSame ? original.revision : 0,
        inputRevision: data.inputRevision,
        data: fields,
        verified: approved,
      },
      'Достижение опубликовано.',
      (r) => reset(r.id),
    );
  }
  if (!kind || !event)
    return <p>Нет доступных видов наград или турниров для ручного выпуска. Проверьте CFG-ACH.</p>;
  return (
    <form
      onSubmit={send}
      onChangeCapture={(e) => {
        if (e.target.type !== 'checkbox') allow(false);
      }}
    >
      <fieldset disabled={blocked}>
        <h2>{first ? 'Исправление основания' : 'Новое достижение'}</h2>
        <div className="desk-form">
          <DeskSelect
            label="Вид награды"
            value={kind}
            options={Object.fromEntries(
              data.kinds.filter((id) => ['record', 'mvp'].includes(id)).map((id) => [id, awardKinds[id]]),
            )}
            disabled={!!first}
            onChange={(k) => {
              choose(k);
              setType('player');
              setSubject('');
              pickMatch('');
            }}
          />
          <EventChoice
            events={events}
            value={eventId}
            disabled={!!first}
            onChange={(v) => {
              pick(v);
              setSubject('');
              pickMatch('');
            }}
          />
          {kind === 'record' && (
            <DeskSelect
              label="Получатель"
              value={type}
              onChange={(v) => {
                setType(v);
                setSubject('');
                pickMatch('');
              }}
              disabled={!!first}
              options={{ team: 'Команда', player: 'Игрок' }}
            />
          )}
          <DeskSelect
            label={type === 'team' ? 'Команда' : 'Игрок'}
            placeholder="Выберите участника"
            value={subject}
            disabled={!!first}
            onChange={(v) => {
              setSubject(v);
              pickMatch('');
            }}
            options={available}
          />
          <DeskSelect
            label="Основание"
            value={match}
            placeholder="Весь турнир"
            options={Object.fromEntries(matches.map((m) => [m.matchId, matchTitle(m)]))}
            disabled={!!first}
            onChange={pickMatch}
          />
          {kind === 'record' && (
            <TextField
              label="Код рекорда"
              pattern="[a-z0-9][a-z0-9\-]*"
              value={code}
              disabled={!!first}
              onChange={setCode}
            />
          )}
          <TextField label="Дата награды" type="date" value={date} onChange={setDate} />
          <div className="desk-full">
            <TextField label="Условие и результат" value={condition} onChange={write} />
          </div>
          <div className="desk-full">
            <TextField label="Опубликованное основание" type="url" value={source} onChange={cite} />
          </div>
        </div>
        <p>
          Источник по HTTPS без параметров · {data.hosts.join(', ')}.{' '}
          {kind === 'record'
            ? 'Для рекорда требуется подтверждённых матчей не менее ' + data.minimumSample + '.'
            : ''}
        </p>
        {!!condition && (
          <div className="desk-separator">
            <strong>
              {awardKinds[kind]} · {available[subject]}
            </strong>
            <p>
              {event.discipline} · {event.title}
            </p>
            <p>{condition}</p>
          </div>
        )}
        <Confirm
          label="Проверены первоисточник, результат и право публикации"
          value={approved}
          onChange={allow}
          required
        />
        <button
          className="orgs-primary"
          disabled={!subject || !Object.hasOwn(available, subject) || !approved || (!!first && !isSame)}
        >
          Опубликовать достижение
        </button>
      </fieldset>
    </form>
  );
}
function AwardReview({ state, events }) {
  const { data, commit, blocked } = state;
  const [id, select] = useState(''),
    [edit, setEdit] = useState(false),
    [verified, approve] = useState(false);
  const [status, filter] = useState('');
  const current = data.items.find((r) => r.id === id);
  const pick = (value) => {
    select(value);
    setEdit(false);
    approve(false);
  };
  const item = current?.preview;
  const rows = data.items.filter((r) => !status || r.status === status);
  return (
    <>
      <div className="desk-actions desk-space">
        <DeskSelect
          label="Состояние"
          options={states}
          value={status}
          onChange={(s) => {
            filter(s);
            pick('');
          }}
          placeholder="Все состояния"
        />
        <button
          type="button"
          onClick={() => {
            pick('');
            setEdit(true);
          }}
          disabled={blocked}
        >
          Добавить награду
        </button>
      </div>
      <div className="desk-grid desk-space">
        <ReviewQueue items={rows} selected={id} choose={pick} disabled={blocked}>
          {(r) => (
            <>
              <strong>
                {r.preview?.title || awardKinds[r.manual?.kind] || 'Достижение'} ·{' '}
                {r.preview?.name || 'Источник недоступен'}
              </strong>
              <small>
                {r.preview?.tournament} · {states[r.status]}
              </small>
            </>
          )}
        </ReviewQueue>
        <article className="desk-card">
          {edit ? (
            <AwardEditor
              state={state}
              events={events.filter((e) => data.events.includes(e.id))}
              original={current}
              reset={pick}
            />
          ) : current ? (
            <>
              <h2>{item?.title || 'Основание недоступно'}</h2>
              <p>
                {states[current.status]} · версия {current.revision}
              </p>
              {item && (
                <>
                  <h3>{item.name}</h3>
                  <p>
                    {item.tournament} · {humanDate(item.date)}
                  </p>
                  <p>{item.condition}</p>
                  {item.source && (
                    <p>
                      <a rel="noreferrer" target="_blank" href={item.source}>
                        Проверить публикацию
                      </a>
                    </p>
                  )}
                </>
              )}
              {current.status === 'visible' ? (
                <>
                  <p>
                    <a href={detailHref('achievements', current.id)} rel="noreferrer" target="_blank">
                      Открыть награду
                    </a>
                  </p>
                  <button
                    type="button"
                    className="danger"
                    disabled={blocked}
                    onClick={() =>
                      commit(
                        { action: 'withdraw', id, expectedRevision: current.revision },
                        'Достижение снято. Новые карточки недоступны.',
                      )
                    }
                  >
                    Снять достижение
                  </button>
                </>
              ) : (
                item && (
                  <>
                    <Confirm label="Основание перепроверено" value={verified} onChange={approve} />
                    <button
                      type="button"
                      disabled={!verified || blocked}
                      onClick={() =>
                        commit(
                          {
                            action: 'restore',
                            id,
                            expectedRevision: current.revision,
                            inputRevision: data.inputRevision,
                            verified: true,
                          },
                          'Достижение восстановлено.',
                        )
                      }
                    >
                      Вернуть на сайт
                    </button>
                  </>
                )
              )}
              {current.manual && (
                <button type="button" disabled={blocked} onClick={() => setEdit(true)}>
                  Исправить основание
                </button>
              )}
            </>
          ) : (
            <p>
              Выберите достижение для проверки или добавьте официальную награду. Призовые места появляются по
              итогам турниров.
            </p>
          )}
        </article>
      </div>
    </>
  );
}
export default function OrganizerAwards(props) {
  const state = useQueue(props, 'achievementDesk', 'awardAction');
  return (
    <DeskLayout
      desk={state.desk}
      title="Достижения"
      subtitle="Предпросмотр наград и сверка оснований. Снятие не затрагивает уже скачанные файлы."
      onRefresh={() => state.refresh()}
    >
      {state.data && <AwardReview state={state} events={props.events} />}
    </DeskLayout>
  );
}
