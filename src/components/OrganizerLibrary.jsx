import { useState } from 'react';
import { DeskLayout, DeskSelect } from './DeskLayout.jsx';
import {
  Confirm,
  EventChoice,
  TextField,
  optionsOf,
  identityLabel,
  useGames,
  matchTitle,
  useQueue,
} from './DeskFields.jsx';
import { LinkChoices, PublishCheck } from './OrganizerStories.jsx';
import { VideoCard } from './VideoLibrary.jsx';
import { asTime, videoKinds, videoPath, videoTime } from '../lib/video-library.js';
import { mediaHttps } from '../lib/match-media.js';
import { publicationStates } from '../lib/editorial.js';
import { usePublicResource } from '../api/ycs/public.js';

const blank = (id) => ({
  title: '',
  tournamentId: id,
  matchId: '',
  mapKey: null,
  kind: 'recording',
  teamIds: [],
  playerIds: [],
  casters: [],
  credit: null,
  featured: false,
  url: '',
  parentId: '',
});
const emptyLinks = { teamIds: [], playerIds: [], casters: [] };
function makeContent(form, times, row, parents) {
  const { tournamentId, matchId, kind, playerIds, teamIds, casters, featured } = form;
  const base = {
    tournamentId,
    matchId,
    kind,
    title: form.title.trim(),
    credit: form.credit?.trim() || null,
    playerIds,
    teamIds,
    casters,
    featured,
  };
  if (!base.title || !matchId || !tournamentId) return 'Выберите матч и заполните название.';
  const names = casters.map((c) => c.name.trim().toLowerCase());
  if (names.some((n) => !n) || new Set(names).size !== names.length)
    return 'Заполните имена кастеров без повторов.';
  if (kind === 'existing')
    return row.legacyRevision
      ? { ...base, legacy: { id: row.id, revision: row.legacyRevision } }
      : 'Старая запись не найдена. Проверьте источник.';
  const mapKey = form.mapKey || null;
  if (kind === 'fragment') {
    const parent = parents.find((v) => v.id === form.parentId);
    if (!parent) return 'Выберите опубликованную запись этого матча.';
    const startSeconds = videoTime(times.start),
      endSeconds = videoTime(times.end);
    if (startSeconds == null || (times.end.trim() && endSeconds == null))
      return 'Укажите время в пределах семи суток. Формат ЧЧ:ММ:СС или целые секунды.';
    if (endSeconds != null && endSeconds <= startSeconds) return 'Конец фрагмента должен быть позже начала.';
    if (
      parent.durationSeconds != null &&
      (startSeconds >= parent.durationSeconds || endSeconds > parent.durationSeconds)
    )
      return 'Фрагмент выходит за длину записи.';
    return { ...base, parentId: parent.id, mapKey: parent.mapKey || mapKey, startSeconds, endSeconds };
  }
  const url = mediaHttps(form.url),
    durationSeconds = videoTime(times.length);
  if (!url) return 'Укажите адрес HTTPS без логина и пароля.';
  if (times.length.trim() && !durationSeconds)
    return 'Проверьте длительность. Укажите время от одной секунды до семи суток.';
  return { ...base, url, mapKey, durationSeconds };
}
function Casters({ game, casters, edit }) {
  const names = (game?.casters || []).map((c) => c.name);
  const custom = casters.filter((c) => c.source !== null);
  const known = casters.filter((c) => c.source === null);
  const change = (n, patch) => edit([...known, ...custom.map((c, i) => (i === n ? { ...c, ...patch } : c))]);
  return (
    <div className="desk-space">
      <LinkChoices
        label="Кастеры матча"
        options={Object.fromEntries(names.map((n) => [n, n]))}
        selected={known.map((c) => c.name)}
        onChange={(values) => edit([...values.map((name) => ({ name, source: null })), ...custom])}
      />
      {custom.map(({ name, source }, i) => (
        <div className="desk-tools" key={i}>
          <TextField label={'Кастер ' + (i + 1)} value={name} onChange={(name) => change(i, { name })} />
          <TextField
            type="url"
            label={'Источник кастера ' + (i + 1)}
            value={source}
            onChange={(source) => change(i, { source })}
          />
          <button type="button" onClick={() => edit([...known, ...custom.filter((_, idx) => idx !== i)])}>
            Убрать кастера {i + 1}
          </button>
        </div>
      ))}
      <button type="button" onClick={() => edit([...casters, { name: '', source: '' }])}>
        Добавить кастера с источником
      </button>
    </div>
  );
}
function Editor({ events, row, work, select, initial }) {
  const { data, commit, desk, blocked } = work;
  const [form, set] = useState(() => row?.content || blank(initial));
  const [times, time] = useState(() => ({
    length: asTime(form.durationSeconds),
    start: asTime(form.startSeconds),
    end: asTime(form.endSeconds),
  }));
  const [reason, explain] = useState('');
  const [edited, dirty] = useState(!row);
  const [warning, warn] = useState('');
  function patch(values) {
    warn('');
    dirty(true);
    set((prev) => ({ ...prev, ...values }));
  }
  function stamp(key, value) {
    time({ ...times, [key]: value });
    dirty(true);
    warn('');
  }
  const { tournamentId, kind, matchId } = form;
  const { games } = useGames(tournamentId);
  const selected = games.find((g) => g.matchId === matchId);
  const matchChoices = games.filter(
    (g) =>
      g.status === 'completed' && g.resultConfirmed && !g.technical && ['played', 'draw'].includes(g.outcome),
  );
  const maps = data.catalog.find((g) => g.tournamentId === tournamentId && g.matchId === matchId)?.maps || [];
  const players = usePublicResource('players', { list: true, query: { tournamentId } }, !!tournamentId);
  const people = (players.data?.items || []).filter((p) =>
    p.history.some((h) => h.tournamentId === tournamentId && h.matchIds.includes(matchId)),
  );
  const teams = selected
    ? Object.fromEntries(
        [1, 2]
          .filter((n) => selected['team' + n + 'Id'])
          .map((n) => [selected['team' + n + 'Id'], selected['team' + n]]),
      )
    : {};
  const parents = data.items
    .filter(
      (r) =>
        r.live &&
        r.preview?.kind === 'recording' &&
        !r.review &&
        !r.changed &&
        r.preview.tournamentId === tournamentId &&
        r.preview.matchId === matchId,
    )
    .map((r) => r.preview);
  const parent = kind === 'fragment' && parents.find((v) => v.id === form.parentId);
  const existing = kind === 'existing';
  const base = { id: row?.id || null, expectedRevision: row?.revision || 0 };
  const submit = (e) => {
    e.preventDefault();
    const content = makeContent(form, times, row, parents);
    if (typeof content === 'string') {
      warn(content);
      return;
    }
    commit(
      { ...base, action: 'save', content },
      'Черновик сохранён. Проверьте материал перед выпуском.',
      (result) => select(result.id),
    );
  };
  const withdraw = () => {
    commit(
      {
        ...base,
        action: 'withdraw',
        legacyVersion: existing ? data.legacyVersion : null,
        reason: reason.trim(),
      },
      'Запрос на отзыв принят.',
      (result) => {
        desk.setInfo(
          result.withdrawal === 'confirmed'
            ? 'Материал снят.'
            : 'Скрыто. Подтверждение от источника ещё не получено.',
        );
        select('');
      },
    );
  };
  return (
    <div>
      <div className="desk-card">
        <h2>{row ? form.title : 'Новый материал'}</h2>
        {row?.issue && <p role="alert">{row.issue}</p>}
        {row && (
          <p>
            {publicationStates[row.status]} · правка {row.revision}{' '}
            {row.live && (
              <a href={videoPath({ video: row.id })} target="_blank" rel="noreferrer">
                Открыть на сайте
              </a>
            )}
          </p>
        )}
        {existing && (
          <p>
            Адрес и карта редактируются в разделе «Клипы и записи». После изменения проверьте связи заново.{' '}
            {row.preview && (
              <a href={row.preview.href} target="_blank" rel="noreferrer">
                Открыть источник
              </a>
            )}
          </p>
        )}
        <form onSubmit={submit}>
          <fieldset disabled={blocked || (existing && !row?.legacyRevision)}>
            <div className="desk-form">
              <EventChoice
                events={events}
                value={tournamentId}
                onChange={(tournamentId) =>
                  patch({ tournamentId, matchId: '', parentId: '', mapKey: null, ...emptyLinks })
                }
                disabled={!!row}
              />
              <DeskSelect
                label="Матч"
                placeholder="Выберите завершённую игру"
                value={matchId}
                options={Object.fromEntries(matchChoices.map((g) => [g.matchId, matchTitle(g)]))}
                onChange={(matchId) => patch({ matchId, parentId: '', mapKey: null, ...emptyLinks })}
                disabled={!!row}
              />
              <DeskSelect
                label="Вид материала"
                value={kind}
                options={existing ? { existing: 'Клип из прежнего каталога' } : videoKinds}
                disabled={!!row}
                onChange={(kind) => patch({ kind, parentId: '', mapKey: null })}
              />
              {!existing && (
                <DeskSelect
                  label="Карта"
                  value={parent?.mapKey || form.mapKey || ''}
                  options={Object.fromEntries(
                    maps.map((key, i) => [
                      key,
                      'Карта ' +
                        (key.startsWith('number:') ? key.slice(7) : i + 1) +
                        (key.startsWith('id:') ? ' · ' + key.slice(3) : ''),
                    ]),
                  )}
                  placeholder="Весь матч"
                  disabled={!!parent?.mapKey}
                  onChange={(mapKey) => patch({ mapKey: mapKey || null })}
                />
              )}
              <TextField label="Название видео" value={form.title} onChange={(title) => patch({ title })} />
              <TextField
                label="Автор или канал"
                value={form.credit}
                required={false}
                onChange={(credit) => patch({ credit })}
              />
              {kind === 'fragment' ? (
                <>
                  <DeskSelect
                    label="Исходная запись"
                    placeholder="Полная запись этого матча"
                    value={form.parentId}
                    options={optionsOf(parents)}
                    onChange={(parentId) => patch({ parentId, mapKey: null })}
                  />
                  <TextField
                    label="Начало"
                    placeholder="01:02:03"
                    value={times.start}
                    onChange={(v) => stamp('start', v)}
                  />
                  <TextField
                    label="Конец"
                    required={false}
                    placeholder="Необязательно"
                    value={times.end}
                    onChange={(v) => stamp('end', v)}
                  />
                </>
              ) : (
                !existing && (
                  <>
                    <TextField
                      label="Ссылка на видео"
                      type="url"
                      placeholder="https://"
                      value={form.url}
                      onChange={(url) => patch({ url })}
                    />
                    <TextField
                      label="Длительность"
                      required={false}
                      placeholder="Если известна"
                      value={times.length}
                      onChange={(v) => stamp('length', v)}
                    />
                  </>
                )
              )}
            </div>
            {kind === 'fragment' && !parents.length && <p>Сначала опубликуйте полную запись матча.</p>}
            {!existing && (
              <small>
                Таймкод в часах, минутах и секундах или общее число секунд. Максимум{' '}
                {data.maxTime.toLocaleString('ru-RU')} с. Конец служит ориентиром для зрителя.
              </small>
            )}
            <details className="desk-space">
              <summary>Допустимые площадки и источники</summary>
              <p>Видео · {data.hosts.join(', ')}</p>
              <p>Кастеры · {data.creditHosts.join(', ')}</p>
            </details>
            <LinkChoices
              label="Команды"
              options={teams}
              selected={form.teamIds}
              onChange={(teamIds) => patch({ teamIds })}
            />
            <LinkChoices
              label="Игроки матча"
              options={Object.fromEntries(people.map((p) => [p.id, identityLabel(p)]))}
              selected={form.playerIds}
              onChange={(playerIds) => patch({ playerIds })}
            />
            <Casters game={selected} casters={form.casters} edit={(casters) => patch({ casters })} />
            <Confirm
              label="Предложить момент редакции"
              value={form.featured}
              onChange={(featured) => patch({ featured })}
            />
            {warning && (
              <p className="orgs-error" role="alert">
                {warning}
              </p>
            )}
            <button className="orgs-primary" disabled={!selected || (!edited && !row?.review) || blocked}>
              {row?.review ? 'Сохранить после сверки' : 'Сохранить материал'}
            </button>
          </fieldset>
        </form>
      </div>
      {row?.preview &&
        !edited &&
        !!row.revision &&
        row.status !== 'changed' &&
        (row.changed || row.status !== 'published') && (
          <PublishCheck
            disabled={blocked}
            label="Опубликовать видео"
            onPublish={() =>
              commit({ ...base, action: 'publish', verified: true, rights: true }, 'Видео опубликовано.')
            }
          >
            <VideoCard item={row.preview} preview />
          </PublishCheck>
        )}
      {row && (row.live || row.status !== 'withdrawn') && (
        <section className="desk-card">
          <h2>Снять материал</h2>
          <p>
            {existing
              ? 'Подтверждённое снятие удалит клип из прежнего источника.'
              : 'Связанные фрагменты и истории будут отправлены на сверку.'}
          </p>
          <TextField label="Причина снятия" value={reason} onChange={explain} />
          <button
            className="danger"
            type="button"
            disabled={blocked || !reason.trim() || (existing && !data.available)}
            onClick={withdraw}
          >
            Снять видео
          </button>
        </section>
      )}
    </div>
  );
}
export default function OrganizerLibrary(props) {
  const work = useQueue(props, 'mediaDesk', 'mediaAction');
  const { desk, data, refresh, blocked, commit } = work;
  const [selected, select] = useState('');
  const [filter, search] = useState('');
  const events = props.events.filter((e) => data?.events.includes(e.id));
  const row = data?.items.find((i) => i.id === selected);
  const items = (data?.items || []).filter((r) =>
    [r.content.title, r.content.tournamentId, r.preview?.tournament, r.preview?.url, r.id]
      .join(' ')
      .toLowerCase()
      .includes(filter.toLowerCase()),
  );
  const initial = events.some((e) => e.id === props.selected) ? props.selected : events[0]?.id || '';
  return (
    <DeskLayout
      title="Видеотека"
      subtitle="Записи матчей, фрагменты и связи с картами"
      desk={desk}
      onRefresh={() => refresh()}
      tools={
        <button type="button" disabled={blocked} onClick={() => select('')}>
          Добавить материал
        </button>
      }
    >
      {data && (
        <>
          <details className="desk-card">
            <summary>
              {data.available
                ? 'Клипов в источнике · ' + data.keys.length + ' · версия ' + data.legacyVersion
                : 'Нет связи с прежним хранилищем'}
            </summary>
            {data.keys.map((k) => (
              <p key={k.id}>
                {k.tournamentId} / {k.matchId} · {k.mapKey} · {k.id}{' '}
                {!k.current && ' · связь требует проверки'}
              </p>
            ))}
          </details>
          {!!data.collisions.length && (
            <p role="alert">Совпадают ссылки и интервалы · {data.collisions.join(', ')}</p>
          )}
          {data.unconfirmed.map((id) => (
            <p key={id} role="alert">
              Скрытие в исходном каталоге пока не подтверждено · {id}{' '}
              <button
                type="button"
                disabled={blocked || !data.available}
                onClick={() =>
                  commit(
                    {
                      action: 'recheck',
                      id,
                      legacyVersion: data.legacyVersion,
                      expectedRevision: data.items.find((r) => r.id === id)?.revision || 0,
                    },
                    'Проверка завершена.',
                    (result) =>
                      desk.setInfo(
                        result.withdrawal === 'confirmed'
                          ? 'Источник подтвердил удаление.'
                          : 'Ожидается подтверждение.',
                      ),
                  )
                }
              >
                Проверить отзыв
              </button>
            </p>
          ))}
          <div className="desk-grid desk-space">
            <div>
              <TextField
                label="Поиск по названию или адресу"
                type="search"
                value={filter}
                required={false}
                onChange={search}
              />
              <ul className="desk-list">
                {items.map((r) => (
                  <li key={r.id}>
                    <button
                      type="button"
                      aria-current={r === row ? 'true' : undefined}
                      disabled={desk.busy}
                      onClick={() => select(r.id)}
                    >
                      <strong>{r.content.title}</strong>
                      <small>
                        {publicationStates[r.status]} ·{' '}
                        {r.content.kind === 'existing' ? 'Клип карты' : videoKinds[r.content.kind]}
                      </small>
                      <small>
                        {r.preview?.tournament || r.content.tournamentId} · {r.content.matchId}
                      </small>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <Editor
              key={(row?.id || 'new') + '-' + (row?.revision ?? '') + '-' + (row?.legacyRevision || '')}
              row={row}
              initial={initial}
              events={events}
              work={work}
              select={select}
            />
          </div>
        </>
      )}
    </DeskLayout>
  );
}
