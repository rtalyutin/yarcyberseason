import { useState, useRef, useEffect } from 'react';
import { collect, useDesk } from '../api/ycs/desk.js';
import { DeskLayout, DeskSelect, moscowTime } from './DeskLayout.jsx';
import { RequestFields } from './TeamRequest.jsx';
import {
  requestForm,
  checkRequest,
  requestFields,
  contactLabels,
  requestStates,
  requestKinds,
  pairStates,
  reasons,
} from '../lib/team-request.js';

const label = (row) => (row.team ? row.team + ' · ' + row.nick : row.nick || 'Обращение отозвано');
const active = (pair) => ['pending', 'confirmed'].includes(pair.status);
const number = (row) => '№ ' + row.id.slice(0, 8);
const match = (row, query) =>
  [row.nick, row.team, row.id].some((value) =>
    value
      ?.normalize('NFKC')
      .toLocaleLowerCase('ru-RU')
      .includes(query.trim().normalize('NFKC').toLocaleLowerCase('ru-RU')),
  );
function RequestSummary({ row }) {
  return (
    <>
      <small>
        {requestKinds[row.kind]} · {number(row)} · {moscowTime(row.createdAt)}
      </small>
      <strong>{label(row)}</strong>
      <span>{[row.role, row.availability].filter(Boolean).join(' · ')}</span>
      <span>
        {requestStates[row.status]}
        {row.remaining !== null && ' · Свободно ' + row.remaining + ' из ' + row.places}
      </span>
    </>
  );
}

function PersonAction({ pair, detail, modify, busy }) {
  const [verified, setVerified] = useState(false),
    [person, setPerson] = useState(''),
    [reason, setReason] = useState('');
  const pending = pair.status === 'pending';
  const player = pair.other;
  const change = (action, patch = {}) =>
    modify({ action, playerId: player.id, expectedPlayerRevision: player.revision, ...patch });
  return (
    <div className="desk-space">
      {pending && detail.canMatch && detail.remaining > 0 && (
        <div>
          <p className="desk-sub">
            Свяжитесь с капитаном и игроком лично. После согласия обеих сторон укажите постоянный код
            участника этого турнира. Одному человеку соответствует один код, даже в разных заявках.
          </p>
          <label>
            Проверенный код участника
            <input
              value={person}
              aria-describedby={'person-help-' + player.id}
              onChange={(e) => setPerson(e.target.value)}
              placeholder="Например, member-42"
              autoComplete="off"
            />
          </label>
          <small id={'person-help-' + player.id}>
            Латинские строчные буквы, цифры и дефис. Не используйте имя, ник или контакт.
          </small>
          <label className="desk-check">
            <input type="checkbox" checked={verified} onChange={(e) => setVerified(e.target.checked)} />
            Личность проверена, обе стороны согласны
          </label>
        </div>
      )}
      <div className="desk-actions">
        {pending && detail.canMatch && detail.remaining > 0 && (
          <button
            type="button"
            className="orgs-primary"
            disabled={busy || !verified || !/^[a-z0-9][a-z0-9-]{0,127}$/.test(person)}
            onClick={() => change('confirm', { verified, participant: person })}
          >
            Подтвердить место
          </button>
        )}
        {pending && (
          <button type="button" disabled={busy} onClick={() => change('decline')}>
            Зафиксировать отказ
          </button>
        )}
        <DeskSelect
          label="Основание отмены"
          placeholder="Выберите причину"
          options={reasons}
          value={reason}
          onChange={setReason}
        />
        <button
          type="button"
          className="danger"
          disabled={busy || !reason}
          onClick={() => change('cancel', { reason })}
        >
          Отменить связь
        </button>
      </div>
    </div>
  );
}
function RequestCard({ detail, rows, event, open, modify, desk, editing, setEditing }) {
  const contact = detail.contact;
  const [ack, setAck] = useState(false),
    [erase, setErase] = useState(false),
    [errors, setErrors] = useState({});
  const captain = detail.kind === 'captain';
  const terms = event?.lfg;
  const candidates = rows.filter(
    (r) => r.kind === 'player' && r.status === 'waiting' && r.tournamentId === detail.tournamentId,
  );
  const conflict = editing && editing.id === detail.id && editing.revision !== detail.revision;
  const disabled = desk.busy || desk.reading || desk.conflict;
  const revise = () => {
    const problems = checkRequest(editing.fields, detail.kind, terms, true);
    setErrors(problems);
    const first = Object.keys(problems)[0];
    if (first) {
      document.getElementById('request-' + first)?.focus();
      return;
    }
    modify({
      action: 'correct',
      fields: requestFields(editing.fields, detail.kind, terms.contacts),
      verified: ack,
    });
  };
  return (
    <article className="desk-card" aria-label="Обращение">
      <p className="desk-sub">
        {event?.title} · {requestKinds[detail.kind]}
      </p>
      <h2>
        {label(detail)} · {requestStates[detail.status]}
      </h2>
      <p>
        № {detail.id} · Версия {detail.revision}
      </p>
      {contact && (
        <>
          <dl>
            <dt>{contactLabels[contact.type]}</dt>
            <dd>
              <strong>{contact.value}</strong>
            </dd>
            <dt>Роли</dt>
            <dd>{detail.role}</dd>
            <dt>Время</dt>
            <dd>{detail.availability}</dd>
            {captain && (
              <>
                <dt>Свободно</dt>
                <dd>
                  {detail.remaining} из {detail.places}
                </dd>
              </>
            )}
            <dt>Получено</dt>
            <dd>{moscowTime(detail.createdAt)}</dd>
          </dl>
          <p>Контакт видит только организатор. Договоритесь с обеими сторонами до обмена контактами.</p>
          {detail.status === 'full' && (
            <p>
              <strong>Напомните капитану о регистрации команды.</strong> Подбор завершён. Официальная заявка
              подаётся отдельно.{' '}
              {event?.registrationUrl && (
                <a href={event.registrationUrl} target="_blank" rel="noopener noreferrer">
                  Открыть форму капитана
                </a>
              )}
            </p>
          )}
          {!detail.canMatch && <p>Новые назначения закрыты. Можно отменить связь или оформить отзыв.</p>}
          {detail.canMatch && terms && (
            <details open={!!editing}>
              <summary
                onClick={(e) => {
                  e.preventDefault();
                  setEditing(
                    editing
                      ? null
                      : { id: detail.id, revision: detail.revision, fields: requestForm(detail) },
                  );
                  setAck(false);
                  setErrors({});
                }}
              >
                Исправить после проверки
              </summary>
              {editing && (
                <>
                  {conflict && (
                    <div role="alert">
                      <p>Сохранённая версия изменилась. Сравните новые данные выше с вашим вводом.</p>
                      <button
                        type="button"
                        onClick={() => setEditing({ ...editing, revision: detail.revision })}
                      >
                        Сверил, продолжить с новой версией
                      </button>
                    </div>
                  )}
                  <RequestFields
                    kind={detail.kind}
                    terms={terms}
                    form={editing.fields}
                    errors={errors}
                    correction
                    set={(name, value) => {
                      setEditing({ ...editing, fields: { ...editing.fields, [name]: value } });
                      setErrors({});
                    }}
                  />
                  <label className="desk-check">
                    <input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} />
                    Обращение проверено, изменения согласованы
                  </label>
                  <div className="desk-actions">
                    <button
                      type="button"
                      className="orgs-primary"
                      disabled={disabled || !ack || conflict}
                      onClick={revise}
                    >
                      Сохранить исправление
                    </button>
                    <button type="button" onClick={() => setEditing(null)}>
                      Отменить правку
                    </button>
                  </div>
                </>
              )}
            </details>
          )}
          <details>
            <summary>Оформить отзыв</summary>
            <p>
              Удалятся контакт и игровые сведения. Активные связи будут отменены, места вернутся в подбор.
            </p>
            <label className="desk-check">
              <input type="checkbox" checked={erase} onChange={(e) => setErase(e.target.checked)} />
              Проверил заявителя и его просьбу об отзыве
            </label>
            <button
              type="button"
              className="danger"
              disabled={!erase || disabled}
              onClick={() =>
                modify({
                  action: 'withdraw',
                  verified: erase,
                  related: detail.pairs
                    .filter(active)
                    .map(({ other }) => ({ id: other.id, revision: other.revision })),
                })
              }
            >
              Отозвать обращение
            </button>
          </details>
        </>
      )}
      {detail.pairs.length > 0 && (
        <>
          <hr />
          <h3>История подбора</h3>
          {detail.pairs.map((pair) => (
            <div key={pair.id} className="desk-row">
              <p>
                <strong>{pairStates[pair.status]}</strong> · {label(pair.other)} · {number(pair.other)}
              </p>
              <small>
                {moscowTime(pair.updatedAt)}{' '}
                {pair.reason &&
                  (reasons[pair.reason] ||
                    { withdrawal: 'Обращение отозвано', expired: 'Срок истёк' }[pair.reason])}
              </small>
              {pair.other.status !== 'withdrawn' && (
                <div className="desk-actions">
                  <button type="button" onClick={() => open(pair.other.id)} disabled={disabled}>
                    Открыть карточку {number(pair.other)}
                  </button>
                </div>
              )}
              {captain && active(pair) && (
                <PersonAction pair={pair} detail={detail} modify={modify} busy={disabled} />
              )}
            </div>
          ))}
        </>
      )}
      {captain && detail.canMatch && detail.remaining > 0 && (
        <>
          <hr />
          <h3>Свободные игроки этого турнира</h3>
          {!candidates.length && <p>Пока нет свободных игроков. Оставьте заявку в ожидании.</p>}
          {candidates.map((player) => (
            <div key={player.id} className="desk-row">
              <RequestSummary row={player} />
              <div className="desk-actions">
                <button type="button" onClick={() => open(player.id)} disabled={disabled}>
                  Открыть карточку
                </button>
                <button
                  type="button"
                  className="orgs-primary"
                  disabled={disabled}
                  onClick={() =>
                    modify({
                      action: 'propose',
                      playerId: player.id,
                      expectedPlayerRevision: player.revision,
                    })
                  }
                >
                  Отметить кандидата
                </button>
              </div>
            </div>
          ))}
        </>
      )}
      {!captain && detail.status === 'waiting' && (
        <p>
          До появления капитана оставьте запрос в ожидании. Участнику, готовому собрать команду, помогите
          подать заявку капитана.
        </p>
      )}
    </article>
  );
}
export default function OrganizerRequests({ token, onExpire, events, selected }) {
  const desk = useDesk(token, onExpire);
  const [eventId, selectEvent] = useState(selected || events.find((t) => t.lfg)?.id || events[0]?.id || '');
  const [rows, setRows] = useState([]),
    [detail, setDetail] = useState(null),
    [editing, setEditing] = useState(null);
  const [filters, setFilters] = useState({ kind: '', status: '', vacancies: '', query: '' });
  const focus = useRef();
  const event = events.find((t) => t.id === eventId);
  function refresh(id = detail?.id, keep = false) {
    if (!eventId) return;
    desk.load(
      async (read) => {
        const list = await collect(read, 'requestQueue', { tournamentId: eventId });
        const current =
          id && list.items.some((r) => r.id === id) ? await read('requestDetail', { params: { id } }) : null;
        return { current, items: list.items };
      },
      ({ current, items }) => {
        setRows(items);
        setDetail(current);
        if (!current || current.status === 'withdrawn') setEditing(null);
      },
      keep,
    );
  }
  useEffect(() => {
    setRows([]);
    setDetail(null);
    setEditing(null);
    refresh(null);
  }, [eventId]);
  useEffect(() => {
    if (detail) focus.current?.focus();
  }, [detail?.id]);
  const open = (id) => {
    setEditing(null);
    refresh(id);
  };
  const modify = (patch) =>
    desk.save(
      'requestAction',
      { id: detail.id },
      { expectedRevision: detail.revision, ...patch },
      () => {
        setEditing(null);
        refresh(detail.id, true);
      },
      patch.action === 'propose' ? 'Кандидат отмечен. Свяжитесь с обеими сторонами.' : 'Решение сохранено.',
    );
  const shown = rows.filter(
    (r) =>
      (!filters.kind || r.kind === filters.kind) &&
      (!filters.status || r.status === filters.status) &&
      (!filters.vacancies ||
        (r.kind === 'captain' &&
          r.remaining !== null &&
          r.remaining > 0 === (filters.vacancies === 'yes'))) &&
      (!filters.query || match(r, filters.query)),
  );
  const field = (name) => ({
    value: filters[name],
    onChange: (value) => setFilters((old) => ({ ...old, [name]: value })),
  });
  return (
    <DeskLayout
      title="Подбор"
      subtitle="Обращения игроков и капитанов. Контакт открывается только в карточке. Официальные составы не меняются."
      desk={desk}
      onRefresh={() => refresh()}
    >
      <div className="orgs-request">
        <div className="desk-tools">
          <DeskSelect
            label="Турнир для подбора"
            value={eventId}
            onChange={(id) => {
              selectEvent(id);
              setFilters({ kind: '', status: '', vacancies: '', query: '' });
            }}
            options={Object.fromEntries(events.map((t) => [t.id, t.title]))}
            disabled={desk.busy}
          />
          <DeskSelect label="Тип" {...field('kind')} options={requestKinds} placeholder="Игроки и капитаны" />
          <DeskSelect
            label="Состояние"
            {...field('status')}
            options={requestStates}
            placeholder="Все состояния"
          />
          <DeskSelect
            label="Места"
            {...field('vacancies')}
            options={{ yes: 'Есть места', no: 'Мест нет' }}
            placeholder="Все обращения"
          />
          <label>
            Ник, команда или номер
            <input
              autoComplete="off"
              type="search"
              value={filters.query}
              onChange={(e) => field('query').onChange(e.target.value)}
            />
          </label>
        </div>
        <div className="desk-grid">
          <div>
            <p>Обращений по фильтру · {shown.length}</p>
            {!desk.reading && !shown.length && <p>Заявок пока нет. Проверьте турнир и фильтры.</p>}
            <ol className="desk-list">
              {shown.map((row) => (
                <li key={row.id}>
                  <button
                    type="button"
                    aria-current={row.id === detail?.id}
                    onClick={() => open(row.id)}
                    disabled={desk.busy}
                  >
                    <RequestSummary row={row} />
                  </button>
                </li>
              ))}
            </ol>
          </div>
          <div ref={focus} tabIndex={-1}>
            {detail ? (
              <RequestCard
                key={detail.id + '/' + detail.revision}
                {...{ detail, rows, event, open, modify, desk, editing, setEditing }}
              />
            ) : (
              <div className="desk-card">
                <h2>Выберите обращение</h2>
                <p>
                  Откройте заявку капитана для сравнения игроков. Одинаковые ники не подтверждают личность.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </DeskLayout>
  );
}
