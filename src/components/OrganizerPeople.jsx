import { useState } from 'react';
import { DeskSelect, DeskLayout } from './DeskLayout.jsx';
import {
  optionsOf,
  labelsOf,
  teamNames,
  matchTitle,
  identityLabel,
  useGames,
  TextField,
  EventChoice,
  Confirm,
  DisciplineChoice,
  DeskNavigation,
  ReviewQueue,
  useQueue,
} from './DeskFields.jsx';
import { usePublicResource } from '../api/ycs/public.js';
import { personPath } from '../lib/community-routes.js';

const stages = { pending: 'На проверке', accepted: 'Подтверждено', rejected: 'Отклонено' };
const evidence = {
  listed: 'Только список',
  organizer: 'Подтверждение организатора',
  match: 'Протокол матча',
};
const peopleChoices = (people) =>
  Object.fromEntries(people.filter((p) => !p.mergedInto).map((p) => [p.id, identityLabel(p)]));

function Nomination({ state, selected, events }) {
  const { data, save, blocked } = state;
  const [eventId, pick] = useState(events.find((e) => e.id === selected)?.id || events[0]?.id || '');
  const [source, assign] = useState(data.sources[0] || '');
  const [sourceKey, ref] = useState('');
  const [name, rename] = useState(''),
    [role, setRole] = useState('');
  const [team, setTeam] = useState('');
  const { games } = useGames(eventId);
  const event = events.find((e) => e.id === eventId);
  function submit(e) {
    e.preventDefault();
    save(
      {
        action: 'nominate',
        entry: {
          source,
          sourceKey,
          tournamentId: eventId,
          teamId: team || 'unknown',
          displayName: name,
          role,
          evidence: 'listed',
          matchIds: [],
        },
      },
      'Запись найдена или добавлена в очередь. Проверьте происхождение.',
      (r) => state.open('review', r.id),
    );
  }
  return (
    <article className="desk-card">
      <h2>Свидетельство из спортивного источника</h2>
      <p>
        Используйте разрешённые протоколы и опубликованные списки. Заявки и регистрационные анкеты сюда не
        переносятся.
      </p>
      <form onSubmit={submit}>
        <fieldset disabled={blocked}>
          <div className="desk-form">
            <EventChoice
              events={events}
              value={eventId}
              onChange={(v) => {
                pick(v);
                setTeam('');
              }}
            />
            <DeskSelect
              label="Спортивный источник"
              options={labelsOf(data.sources)}
              value={source}
              onChange={assign}
            />
            <TextField label="Ключ записи у источника" value={sourceKey} onChange={ref} />
            <TextField label="Ник в протоколе" value={name} onChange={rename} />
            <TextField label="Роль на турнире" value={role} onChange={setRole} />
            <DeskSelect
              label="Команда в источнике"
              placeholder="Требует сверки"
              value={team}
              options={teamNames(event, games)}
              onChange={setTeam}
            />
          </div>
          <button disabled={!source || !event} className="orgs-primary">
            В очередь на проверку
          </button>
        </fieldset>
      </form>
    </article>
  );
}

function MetricFields({ value, onChange, available, kinds }) {
  const patch = (i, delta) => onChange(value.map((item, k) => (k === i ? { ...item, ...delta } : item)));
  const first = Object.keys(available)[0];
  return (
    <details>
      <summary>Показатели с источником · {value.length}</summary>
      {value.map((m, i) => (
        <div className="desk-metric" key={i}>
          <DeskSelect
            label="Показатель"
            options={labelsOf(kinds)}
            value={m.type}
            onChange={(type) => patch(i, { type })}
          />
          <DeskSelect
            label="Матч статистики"
            options={available}
            value={m.matchId}
            onChange={(matchId) => patch(i, { matchId })}
          />
          <TextField label="Название показателя" value={m.label} onChange={(label) => patch(i, { label })} />
          <TextField
            label="Значение"
            type="number"
            step="any"
            value={m.value}
            onChange={(number) => patch(i, { value: number === '' ? '' : Number(number) })}
          />
          <TextField label="Единицы" value={m.unit} onChange={(unit) => patch(i, { unit })} />
          <button type="button" onClick={() => onChange(value.filter((_, k) => k !== i))}>
            Убрать показатель
          </button>
        </div>
      ))}
      {first && kinds.length ? (
        <button
          type="button"
          onClick={() =>
            onChange([...value, { matchId: first, type: kinds[0], label: '', value: '', unit: '' }])
          }
        >
          Добавить показатель
        </button>
      ) : (
        <p>Выберите подтверждённый матч с доступной статистикой.</p>
      )}
    </details>
  );
}
function Review({ row, state, events }) {
  const { data, save, blocked } = state;
  const event = events.find((e) => e.id === row.tournamentId);
  const { games } = useGames(row.tournamentId);
  const [form, set] = useState(() =>
    Object.fromEntries(
      [
        'displayName',
        'teamId',
        'role',
        'personId',
        'evidence',
        'verified',
        'played',
        'visible',
        'matchIds',
        'metrics',
      ].map((k) => [k, row[k]]),
    ),
  );
  const update = (patch) => set({ ...form, ...patch });
  const eligible = data.appearanceSources.includes(row.source);
  const selected = data.people.find((p) => p.id === form.personId);
  const matches = games.filter(
    (m) => m.resultConfirmed && !m.technical && [m.team1Id, m.team2Id].includes(form.teamId),
  );
  const choices = Object.fromEntries(
    matches.filter((m) => form.matchIds.includes(m.matchId)).map((m) => [m.matchId, matchTitle(m)]),
  );
  const toggle = (id, on) =>
    update(
      on
        ? { matchIds: [...form.matchIds, id] }
        : {
            matchIds: form.matchIds.filter((m) => m !== id),
            metrics: form.metrics.filter((m) => m.matchId !== id),
          },
    );
  const freeze = !!selected?.mergedInto;
  const submit = (e) => {
    e.preventDefault();
    save(
      { action: 'review', id: row.id, ...form },
      form.verified
        ? 'Решение сохранено. Публикация профиля проверяется отдельно.'
        : 'Запись осталась на проверке.',
      (r) => {
        if (r.personId) state.open('profiles', r.personId);
      },
    );
  };
  return (
    <article className="desk-card">
      <h2>
        {row.displayName} · {stages[row.status]}
      </h2>
      <p>
        {event?.title || row.tournamentId} · {row.role}
      </p>
      <p>
        Источник · {row.source} · {row.reference || row.id}
      </p>
      {event && (
        <p>
          <a href={'/tournaments/' + event.slug + '?section=results'} rel="noreferrer" target="_blank">
            Открыть турнир и результаты
          </a>
        </p>
      )}
      {freeze && <p>Профиль объединён. Разделите записи перед переназначением.</p>}
      <form onSubmit={submit}>
        <fieldset disabled={blocked || freeze}>
          <div className="desk-form">
            <TextField
              label="Ник на момент игры"
              value={form.displayName}
              onChange={(displayName) => update({ displayName })}
            />
            <TextField label="Роль" value={form.role} onChange={(role) => update({ role })} />
            <DeskSelect
              label="Команда на турнире"
              options={teamNames(event, games)}
              value={form.teamId}
              onChange={(teamId) => update({ teamId, matchIds: [], metrics: [] })}
            />
            <DeskSelect
              label="Вид доказательства"
              options={evidence}
              value={form.evidence}
              onChange={(v) =>
                update(
                  v === 'listed'
                    ? { evidence: v, played: false, visible: false, matchIds: [], metrics: [] }
                    : { evidence: v },
                )
              }
            />
            <DeskSelect
              label="Связь с игроком"
              options={peopleChoices(data.people)}
              value={form.personId || ''}
              placeholder="Создать отдельный профиль"
              onChange={(v) =>
                update({ personId: v || null, verified: false, played: false, visible: false })
              }
            />
          </div>
          {selected && <Provenance state={state} person={selected} events={events} />}
          <Confirm
            label="Личность подтверждена"
            value={form.verified}
            onChange={(v) =>
              update(
                v
                  ? { verified: true }
                  : {
                      verified: false,
                      played: false,
                      visible: false,
                      personId: null,
                      matchIds: [],
                      metrics: [],
                    },
              )
            }
          />
          {!eligible && <p>Этот источник не подтверждает участие в игре.</p>}
          <Confirm
            label="Факт участия проверен"
            value={form.played}
            disabled={!eligible || !form.verified || form.evidence === 'listed'}
            onChange={(v) =>
              update(v ? { played: true } : { played: false, visible: false, matchIds: [], metrics: [] })
            }
          />
          {form.played && (
            <>
              <h3>Сыгранные матчи</h3>
              <div className="desk-scroll">
                {matches.map((m) => (
                  <Confirm
                    key={m.matchId}
                    label={matchTitle(m)}
                    value={form.matchIds.includes(m.matchId)}
                    onChange={(v) => toggle(m.matchId, v)}
                  />
                ))}
              </div>
              <MetricFields
                value={form.metrics}
                onChange={(metrics) => update({ metrics })}
                available={choices}
                kinds={data.metricKinds}
              />
            </>
          )}
          <Confirm
            label="Разрешён показ этого выступления"
            value={form.visible}
            disabled={!form.played}
            onChange={(visible) => update({ visible })}
          />
          <div className="desk-actions">
            <button
              className="orgs-primary"
              disabled={(form.evidence === 'match' && !form.matchIds.length) || !event}
            >
              Сохранить проверку
            </button>
            {row.status !== 'rejected' && (
              <button
                type="button"
                className="danger"
                onClick={() => save({ action: 'reject', id: row.id }, 'Связь отклонена. Показ прекращён.')}
              >
                Отклонить связь
              </button>
            )}
          </div>
        </fieldset>
      </form>
    </article>
  );
}

const historyOf = (data, id) =>
  data.items.filter(
    (r) => r.personId === id || data.people.find((p) => p.id === r.personId)?.mergedInto === id,
  );
function Provenance({ state, person, events }) {
  const names = optionsOf(events);
  const related = usePublicResource(
    'achievements',
    { list: true, query: { subjectType: 'player', subjectId: person.id } },
    state.features.available.includes('achievements'),
  );
  return (
    <section className="desk-separator">
      <h3>{identityLabel(person)}</h3>
      <ul>
        {historyOf(state.data, person.id).map((r) => (
          <li key={r.id}>
            {names[r.tournamentId] || r.tournamentId} · {r.displayName} · {r.teamId} · {r.source} ·{' '}
            {r.played ? 'играл' : 'нет доказательства игры'} · {r.visible ? 'допущено к показу' : 'скрыто'}
          </li>
        ))}
      </ul>
      {related.data ? (
        <>
          <h3>Затронутые достижения · {related.data.items.length}</h3>
          <ul>
            {related.data.items.map((a) => (
              <li key={a.id}>
                {a.tournament} · {a.title} · {a.condition}
              </li>
            ))}
          </ul>
        </>
      ) : (
        !related.disabled && (
          <p>{related.error ? 'Не удалось проверить достижения.' : 'Сверяем достижения…'}</p>
        )
      )}
    </section>
  );
}

function PersonEditor({ person, state, events }) {
  const { save, data, blocked } = state;
  const [name, rename] = useState(person.name),
    [avatar, setPhoto] = useState(person.avatar || '');
  const [photo, allowPhoto] = useState(person.photoApproved),
    [approved, allow] = useState(false);
  const [primary, choose] = useState(''),
    [same, confirm] = useState(false);
  const [withdraw, setWithdraw] = useState(false);
  const target = data.people.find((p) => p.id === (person.mergedInto || primary));
  const own = new Set(
    historyOf(data, person.id)
      .filter((r) => r.status === 'accepted' && r.played)
      .map((r) => r.tournamentId),
  );
  const overlaps =
    target && !person.mergedInto
      ? historyOf(data, target.id).filter(
          (r) => own.has(r.tournamentId) && r.status === 'accepted' && r.played,
        )
      : [];
  return (
    <div>
      <article className="desk-card">
        <h2>Профиль · {person.visible ? 'разрешён к показу' : 'скрыт'}</h2>
        <Provenance person={person} events={events} state={state} />
        {person.visible && (
          <p>
            <a target="_blank" rel="noreferrer" href={personPath('player', person.id)}>
              Проверить публичный профиль
            </a>
          </p>
        )}
        {!person.mergedInto && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              save(
                {
                  action: 'publish',
                  id: person.id,
                  name,
                  avatar: avatar || null,
                  photoApproved: photo,
                  permission: approved,
                },
                'Профиль опубликован. Проверьте пересчёт в разделе рейтинга.',
              );
            }}
          >
            <fieldset disabled={blocked}>
              <TextField
                label="Публичный ник"
                value={name}
                onChange={(v) => {
                  rename(v);
                  allow(false);
                }}
              />
              {data.avatars && (
                <>
                  <TextField
                    label="Путь к разрешённой фотографии"
                    required={false}
                    value={avatar}
                    onChange={(v) => {
                      setPhoto(v);
                      allowPhoto(false);
                    }}
                  />
                  <Confirm label="Подтверждены права на фото" value={photo} onChange={allowPhoto} />
                </>
              )}
              <Confirm
                label="Есть разрешение на публикацию профиля"
                value={approved}
                onChange={allow}
                required
              />
              <button className="orgs-primary" disabled={!approved || (!!avatar && !photo)}>
                {person.visible ? 'Обновить профиль' : 'Опубликовать профиль'}
              </button>
            </fieldset>
          </form>
        )}
        {person.visible && (
          <div className="desk-separator">
            <Confirm
              label="Снять профиль и его выступления с показа"
              value={withdraw}
              onChange={setWithdraw}
            />
            <button
              type="button"
              disabled={!withdraw || blocked}
              className="danger"
              onClick={() =>
                save(
                  { action: 'revoke', id: person.id },
                  'Показ прекращён. Возврат требует отдельной проверки выступлений.',
                )
              }
            >
              Снять с публикации
            </button>
          </div>
        )}
      </article>
      <article className="desk-card">
        <h2>{person.mergedInto ? 'Восстановление записей' : 'Объединение записей'}</h2>
        {!person.mergedInto && (
          <DeskSelect
            label="Основная запись"
            placeholder="С чем объединить"
            value={primary}
            options={peopleChoices(data.people.filter((p) => p.id !== person.id))}
            onChange={(v) => {
              choose(v);
              confirm(false);
            }}
          />
        )}
        {target && (
          <>
            <Provenance person={target} events={events} state={state} />
            {overlaps.length > 0 && (
              <p role="alert">
                Конфликт выступлений · {overlaps.map((r) => optionsOf(events)[r.tournamentId]).join(', ')}
              </p>
            )}
            <p>
              Перепроверьте публикации с участником и пересчёт в разделе рейтинга. Источники записей
              сохраняются.
            </p>
            <Confirm
              label={
                person.mergedInto
                  ? 'Нужно восстановить исходные связи'
                  : 'Личность проверена по обеим историям'
              }
              value={same}
              onChange={confirm}
            />
            <button
              type="button"
              disabled={!same || blocked || !!overlaps.length}
              onClick={() =>
                save(
                  person.mergedInto
                    ? { action: 'separate', id: person.id }
                    : { action: 'merge', id: person.id, primaryId: primary, verified: same },
                  'История обновлена. Сверьте связанные материалы и рейтинг.',
                )
              }
            >
              {person.mergedInto ? 'Отменить объединение' : 'Объединить'}
            </button>
          </>
        )}
      </article>
    </div>
  );
}

function TeamEditor({ state, events }) {
  const [disciplineId, pick] = useState(events[0]?.disciplineId);
  const [id, choose] = useState(''),
    [primaryId, target] = useState('');
  const [approved, allow] = useState(false);
  const scoped = events.filter((e) => e.disciplineId === disciplineId);
  const options = Object.assign({}, ...scoped.map((e) => teamNames(e)));
  const entries = (id) => scoped.filter((e) => Object.hasOwn(teamNames(e), id));
  const overlap = entries(id).filter((e) => entries(primaryId).includes(e));
  return (
    <div className="desk-grid">
      <article className="desk-card">
        <h2>История названия</h2>
        <fieldset disabled={state.blocked}>
          <DisciplineChoice
            value={disciplineId}
            onChange={(v) => {
              pick(v);
              choose('');
              target('');
              allow(false);
            }}
            events={events}
          />
          <DeskSelect
            label="Предыдущее название"
            options={options}
            value={id}
            placeholder="Выберите команду"
            onChange={(v) => {
              choose(v);
              allow(false);
            }}
          />
          <DeskSelect
            label="Действующая команда"
            options={options}
            value={primaryId}
            placeholder="Выберите основную запись"
            onChange={(v) => {
              target(v);
              allow(false);
            }}
          />
          {[id, primaryId].filter(Boolean).map((id, i) => (
            <p key={i}>
              {options[id]} · {id} ·{' '}
              {entries(id)
                .map((e) => e.title)
                .join(', ')}
            </p>
          ))}
          {overlap.length > 0 && <p role="alert">Пересечение · {overlap.map((e) => e.title).join(', ')}</p>}
          <Confirm label="Преемственность команды проверена" value={approved} onChange={allow} />
          <button
            type="button"
            disabled={!id || !primaryId || !approved || !!overlap.length}
            onClick={() =>
              state.save(
                { action: 'joinTeams', disciplineId, id, primaryId, verified: true },
                'История команды объединена.',
              )
            }
          >
            Объединить команды
          </button>
        </fieldset>
      </article>
      <article className="desk-card">
        <h2>Подтверждённые переходы</h2>
        {state.data.teams
          .filter((t) => t.disciplineId === disciplineId)
          .map((t) => (
            <div key={t.originalId} className="desk-separator">
              <p>
                {options[t.originalId] || t.originalId} → {options[t.primaryId] || t.primaryId}
              </p>
              <button
                type="button"
                disabled={state.blocked}
                onClick={() =>
                  state.save(
                    { action: 'separateTeams', disciplineId, id: t.originalId },
                    'Команды разделены.',
                  )
                }
              >
                Разделить команды
              </button>
            </div>
          ))}
      </article>
    </div>
  );
}

export default function OrganizerPeople(props) {
  const { events, selected, features } = props;
  const [tab, pick] = useState('review'),
    [id, choose] = useState('');
  const [search, find] = useState(''),
    [filter, setFilter] = useState('');
  const queue = useQueue(props, 'identities', 'identityAction');
  const { desk, data, commit, blocked } = queue;
  function open(tab, id = '') {
    pick(tab);
    choose(id);
    find('');
    setFilter('');
  }
  const save = (value, message, done) =>
    commit({ ...value, expectedRevision: data.version, catalog: data.catalog }, message, done);
  const state = { ...queue, open, save, features };
  const people = tab === 'profiles';
  const names = optionsOf(events);
  const items =
    (people ? data?.people : data?.items)?.filter(
      (r) =>
        (people || !filter || r.status === filter) &&
        [r.name, r.id, r.reference, r.displayName, names[r.tournamentId]]
          .filter(Boolean)
          .join(' ')
          .toLocaleLowerCase('ru')
          .includes(search.toLocaleLowerCase('ru')),
    ) || [];
  const current = items.find((r) => r.id === id) || items[0];
  return (
    <DeskLayout
      title="Игроки и команды"
      subtitle="Сверка спортивных источников. Совпадение ника само по себе не подтверждает личность."
      desk={desk}
      onRefresh={() => queue.refresh()}
    >
      <DeskNavigation
        items={{ review: 'Выступления', profiles: 'Профили', teams: 'Команды', new: 'Добавить запись' }}
        current={tab}
        onSelect={(v) => open(v)}
        disabled={desk.busy}
      />
      {data && (
        <div className="desk-space">
          {tab === 'new' ? (
            <Nomination {...props} state={state} />
          ) : tab === 'teams' ? (
            <TeamEditor events={events} key={data.version} state={state} />
          ) : (
            <div className="desk-grid">
              <div>
                <div className="desk-tools">
                  <TextField
                    label="Поиск записи"
                    type="search"
                    value={search}
                    onChange={find}
                    required={false}
                  />
                  {!people && (
                    <DeskSelect
                      label="Решение"
                      options={stages}
                      value={filter}
                      onChange={setFilter}
                      placeholder="Все решения"
                    />
                  )}
                </div>
                <ReviewQueue items={items} selected={current?.id} choose={choose} disabled={blocked}>
                  {(r) =>
                    people ? (
                      <>
                        <strong>{identityLabel(r)}</strong>
                        <small>
                          {r.mergedInto ? 'Объединён' : r.visible ? 'Разрешён к показу' : 'Скрыт'}
                        </small>
                      </>
                    ) : (
                      <>
                        <strong>{r.displayName}</strong>
                        <small>
                          {names[r.tournamentId] || r.tournamentId} · {r.teamId}
                        </small>
                        <small>
                          {stages[r.status]} · {r.source}
                        </small>
                      </>
                    )
                  }
                </ReviewQueue>
                <p className="desk-space">
                  Найдено · {items.length} · версия {data.version}
                </p>
              </div>
              {current &&
                (people ? (
                  <PersonEditor
                    key={current.id + data.version}
                    state={state}
                    events={events}
                    person={current}
                  />
                ) : (
                  <Review key={current.id + data.version} state={state} events={events} row={current} />
                ))}
            </div>
          )}
        </div>
      )}
    </DeskLayout>
  );
}
