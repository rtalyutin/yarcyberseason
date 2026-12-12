import { useState } from 'react';
import { DeskLayout, DeskSelect } from './DeskLayout.jsx';
import {
  useQueue,
  EventChoice,
  Confirm,
  TextField,
  optionsOf,
  useGames,
  matchTitle,
  teamNames,
} from './DeskFields.jsx';
import { LinkChoices, PublishCheck } from './OrganizerStories.jsx';
import { Exhibit } from './HallOfFame.jsx';
import { usePublicResource } from '../api/ycs/public.js';
import { hallKinds, hallPath } from '../lib/hall.js';
import { publicationStates } from '../lib/editorial.js';
import { asTime, videoTime } from '../lib/video-library.js';

const links = { teamIds: [], playerIds: [], mediaIds: [], storyIds: [], factIds: [] };
const fresh = (tournamentId) => ({
  tournamentId,
  matchId: null,
  kind: 'match',
  title: '',
  source: '',
  date: '',
  story: '',
  ...links,
  cover: null,
  voice: null,
  record: null,
});
function showProof(row, defaults, work, onSelect) {
  const v = row.content.kind;
  return (
    <Release
      row={row}
      needsQuote={v === 'quote'}
      needsRoster={v === 'champion'}
      {...{ work, defaults, onSelect }}
    />
  );
}
function Release({ row, needsQuote, needsRoster, work, defaults, onSelect }) {
  const [quoteVerified, quote] = useState(false),
    [lineupVerified, lineup] = useState(false);
  const release = () =>
    work.commit(
      { ...defaults, action: 'publish', verified: true, rights: true, lineupVerified, quoteVerified },
      'История добавлена в Зал славы.',
      (result) => onSelect(result.id),
    );
  return (
    <div className="desk-space">
      {needsQuote && (
        <Confirm label="Сверены голос, фраза и время по записи" value={quoteVerified} onChange={quote} />
      )}
      {needsRoster && (
        <Confirm
          label="Состав этого сезона сверен с первоисточником"
          value={lineupVerified}
          onChange={lineup}
        />
      )}
      <PublishCheck
        disabled={
          work.blocked ||
          !work.data.canPublish ||
          (needsQuote && !quoteVerified) ||
          (needsRoster && !lineupVerified) ||
          row.status === 'changed'
        }
        onPublish={release}
        label="Выпустить в Зал славы"
      >
        <Exhibit item={row.preview} preview />
      </PublishCheck>
    </div>
  );
}
function Editor({ work, events, row, initial, props, onSelect }) {
  const { data, commit, blocked } = work;
  const [form, set] = useState(() => row?.content || fresh(initial));
  const [edited, mark] = useState(!row);
  const [warning, warn] = useState('');
  const [at, time] = useState(asTime(form.voice?.time));
  const patch = (values) => {
    warn('');
    mark(true);
    set((old) => ({ ...old, ...values }));
  };
  const { kind, tournamentId, matchId, record, voice, cover } = form;
  const { games } = useGames(tournamentId);
  const selected = games.find((g) => g.matchId === matchId);
  const current = events.find((e) => e.id === tournamentId);
  const event = selected || games[0];
  const scoped = { list: true, query: { tournamentId } };
  const people = usePublicResource('players', scoped, !!tournamentId);
  const videos = usePublicResource('mediaLibrary', scoped, !!tournamentId);
  const stories = usePublicResource('stories', scoped, !!tournamentId);
  const facts = useQueue(props, 'facts', 'storyAction', tournamentId ? { tournamentId } : {});
  const playable = games.filter(
    (g) =>
      g.status === 'completed' && g.resultConfirmed && !g.technical && ['played', 'draw'].includes(g.outcome),
  );
  const sources = (videos.data?.items || []).filter((v) => !matchId || v.matchId === matchId);
  const primary = voice && sources.find((v) => v.id === voice.mediaId);
  const teams = teamNames(null, selected ? [selected] : playable);
  const roster = (people.data?.items || []).flatMap((p) =>
    p.history
      .filter(
        (h) =>
          h.tournamentId === tournamentId &&
          (!form.teamIds.length || form.teamIds.includes(h.teamId)) &&
          (!matchId || kind === 'champion' || h.matchIds.includes(matchId)),
      )
      .map((h) => [p.id, h.name + ' · ' + h.teamName + ' · ' + h.role + ' · ' + p.id.slice(0, 8)]),
  );
  const defaults = { id: row?.id || null, expectedRevision: row?.revision || 0 };
  const submit = (e) => {
    e.preventDefault();
    if (!event || (!selected && !form.mediaIds.length)) return warn('Выберите матч или проверенную запись.');
    if (voice && videoTime(at) == null) return warn('Укажите таймкод цитаты в пределах записи.');
    if (kind === 'champion' && (form.teamIds.length !== 1 || !form.playerIds.length))
      return warn('Выберите победителя и подтверждённых игроков того сезона.');
    const content = {
      ...form,
      seasonId: event.seasonId,
      disciplineId: event.disciplineId,
      record: record ? { ...record, value: Number(record.value) } : null,
      voice: voice ? { ...voice, time: videoTime(at) } : null,
    };
    commit({ ...defaults, action: 'save', content }, 'Черновик Зала сохранён.', (result) =>
      onSelect(result.id),
    );
  };
  function changeKind(kind) {
    patch({
      kind,
      voice: kind === 'quote' ? { mediaId: '', name: '', words: '', time: 0 } : null,
      record:
        kind === 'record'
          ? { achievement: '', from: '', through: '', value: '', unit: '', method: '' }
          : null,
    });
  }
  function game(matchId) {
    const g = games.find((i) => i.matchId === matchId);
    patch({
      matchId: matchId || null,
      date: g?.date || form.date,
      ...links,
      voice: voice ? { ...voice, name: '', mediaId: '' } : null,
    });
  }
  const text = (key, label, type = 'text') => (
    <TextField label={label} type={type} value={form[key]} onChange={(v) => patch({ [key]: v })} />
  );
  return (
    <div>
      <div className="desk-card">
        <h2>{row ? 'История · версия ' + row.revision : 'Новая история Зала'}</h2>
        {row?.issue && <p role="alert">{row.issue}</p>}
        {row?.live && (
          <div className="desk-actions">
            <a target="_blank" rel="noreferrer" href={hallPath(row.id)}>
              Открыть на сайте
            </a>
            <button
              className="danger"
              type="button"
              disabled={blocked}
              onClick={() => commit({ ...defaults, action: 'withdraw' }, 'История снята с витрины.')}
            >
              Снять с витрины
            </button>
          </div>
        )}
        <form onSubmit={submit}>
          <fieldset disabled={blocked}>
            <div className="desk-form">
              <DeskSelect label="Раздел Зала" value={kind} onChange={changeKind} options={hallKinds} />
              <EventChoice
                events={events}
                value={tournamentId}
                onChange={(id) =>
                  patch({
                    tournamentId: id,
                    matchId: null,
                    date: '',
                    ...links,
                    voice: voice ? { ...voice, name: '', mediaId: '' } : null,
                  })
                }
              />
              <div className="desk-full">
                {current && (
                  <p>
                    {current.discipline} · {current.season || event?.seasonId}
                  </p>
                )}
                <DeskSelect
                  label="Матч"
                  value={matchId || ''}
                  options={Object.fromEntries(playable.map((g) => [g.matchId, matchTitle(g)]))}
                  placeholder="Выберите матч или добавьте видео"
                  onChange={game}
                />
              </div>
              {text('title', 'Заголовок Зала')}
              {text('date', 'Дата события', 'date')}
              <div className="desk-full">
                {text('source', 'Первоисточник', 'url')}
                <small>Публичная ссылка без параметров · {data.allowedHosts.join(', ')}</small>
              </div>
              <label className="desk-full">
                Краткая история
                <textarea
                  required
                  rows={5}
                  value={form.story}
                  onChange={(e) => patch({ story: e.target.value })}
                />
              </label>
              {!!data.images.length && (
                <>
                  <DeskSelect
                    label="Согласованная обложка"
                    value={cover?.image || ''}
                    options={Object.fromEntries(data.images.map((v) => [v, v]))}
                    placeholder="Без обложки"
                    onChange={(image) => patch({ cover: image ? { image, alt: cover?.alt || '' } : null })}
                  />
                  {cover && (
                    <TextField
                      label="Описание изображения"
                      value={cover.alt}
                      onChange={(alt) => patch({ cover: { ...cover, alt } })}
                    />
                  )}
                </>
              )}
            </div>
            {kind === 'comeback' && (
              <p>
                Для выпуска нужны подтверждённые победители всех карт, отставание будущего победителя и итог
                серии.
              </p>
            )}
            {record && (
              <div className="desk-form">
                {Object.entries({
                  achievement: 'Достижение',
                  from: 'Начало периода',
                  through: 'Конец периода',
                  value: 'Значение',
                  unit: 'Единица измерения',
                  method: 'Метод сравнения',
                }).map(([field, label]) => (
                  <TextField
                    key={field}
                    label={label}
                    type={
                      field === 'value' ? 'number' : ['from', 'through'].includes(field) ? 'date' : 'text'
                    }
                    step={field === 'value' ? 'any' : undefined}
                    value={record[field]}
                    onChange={(v) => patch({ record: { ...record, [field]: v } })}
                  />
                ))}
              </div>
            )}
            {voice && (
              <div className="desk-form">
                <DeskSelect
                  label="Запись с цитатой"
                  value={voice.mediaId}
                  placeholder="Выберите запись с кастером"
                  options={optionsOf(sources.filter((v) => v.casters.length && v.kind !== 'clip'))}
                  onChange={(mediaId) =>
                    patch({ voice: { ...voice, mediaId, name: '' }, mediaIds: mediaId ? [mediaId] : [] })
                  }
                />
                <DeskSelect
                  label="Кастер"
                  value={voice.name}
                  placeholder="Выберите голос"
                  options={Object.fromEntries((primary?.casters || []).map((c) => [c.name, c.name]))}
                  onChange={(name) => patch({ voice: { ...voice, name } })}
                />
                <TextField
                  label="Цитата"
                  value={voice.words}
                  onChange={(words) => patch({ voice: { ...voice, words } })}
                />
                <TextField
                  label="Время цитаты"
                  value={at}
                  onChange={(v) => {
                    time(v);
                    mark(true);
                  }}
                />
              </div>
            )}
            <LinkChoices
              label={kind === 'champion' ? 'Команда-победитель' : 'Команды'}
              options={teams}
              selected={form.teamIds}
              onChange={(teamIds) => patch({ teamIds })}
            />
            <LinkChoices
              label={kind === 'champion' ? 'Состав этого сезона' : 'Игроки'}
              options={Object.fromEntries(roster)}
              selected={form.playerIds}
              onChange={(playerIds) => patch({ playerIds })}
            />
            {kind === 'champion' && !roster.length && (
              <p>Сначала подтвердите и откройте выступления игроков в этом турнире.</p>
            )}
            <details className="desk-space">
              <summary>Факты, публикации и записи</summary>
              <LinkChoices
                label="Спортивные факты"
                options={optionsOf(facts.data?.items || [], 'id', 'headline')}
                selected={form.factIds}
                onChange={(factIds) => patch({ factIds })}
              />
              <LinkChoices
                label="Публикации"
                options={optionsOf(stories.data?.items || [])}
                selected={form.storyIds}
                onChange={(storyIds) => patch({ storyIds })}
              />
              <LinkChoices
                label="Записи"
                options={optionsOf(sources)}
                selected={form.mediaIds}
                required={voice ? [voice.mediaId] : []}
                onChange={(mediaIds) => patch({ mediaIds })}
              />
              {facts.desk.error && <p role="alert">{facts.desk.error}</p>}
            </details>
            {warning && <p role="alert">{warning}</p>}
            <button type="submit" className="orgs-primary" disabled={blocked || (!edited && !row?.issue)}>
              {row?.issue ? 'Сохранить после сверки' : 'Сохранить историю Зала'}
            </button>
          </fieldset>
        </form>
      </div>
      {row?.preview && !edited && (row.changed || !row.live) && showProof(row, defaults, work, onSelect)}
    </div>
  );
}
export default function OrganizerHall(props) {
  const work = useQueue(props, 'hallDesk', 'hallAction');
  const { desk, refresh, data, blocked, commit } = work;
  const events = props.events.filter((e) => data?.events.includes(e.id));
  const [id, select] = useState('');
  const row = data?.items.find((i) => i.id === id);
  const initial = events.some((t) => t.id === props.selected) ? props.selected : events[0]?.id || '';
  const move = (item, position) =>
    commit(
      { id: item.id, action: 'move', expectedRevision: item.revision, position, order: data.order },
      'Порядок сохранён.',
    );
  return (
    <DeskLayout
      title="Зал славы"
      subtitle="Первая доступная история открывает витрину. В хронологии материалы идут по дате."
      desk={desk}
      onRefresh={() => refresh()}
      tools={
        <button type="button" disabled={blocked} onClick={() => select('')}>
          Новая история Зала
        </button>
      }
    >
      {data && (
        <div className="desk-grid">
          <section>
            <h2>Порядок показа</h2>
            {!data.items.length && <p>Здесь появятся сохранённые истории.</p>}
            {data.items.map((item, i) => (
              <div className="desk-card" key={item.id}>
                <small>
                  {i + 1} · {publicationStates[item.status]} · {hallKinds[item.content.kind]}
                </small>
                <h3>{item.content.title}</h3>
                <div className="desk-actions">
                  <button
                    type="button"
                    aria-current={row === item ? 'true' : undefined}
                    disabled={desk.busy}
                    onClick={() => select(item.id)}
                  >
                    Открыть
                  </button>
                  <button type="button" disabled={blocked || !i} onClick={() => move(item, i - 1)}>
                    Выше
                  </button>
                  <button
                    type="button"
                    disabled={blocked || i === data.items.length - 1}
                    onClick={() => move(item, i + 1)}
                  >
                    Ниже
                  </button>
                </div>
              </div>
            ))}
          </section>
          <Editor
            key={(row?.id || 'new') + '-' + (row?.revision || 0)}
            events={events}
            row={row}
            initial={initial}
            work={work}
            props={props}
            onSelect={select}
          />
        </div>
      )}
    </DeskLayout>
  );
}
