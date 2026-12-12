import { useCallback, useEffect, useState } from 'react';
import { collect, useDesk } from '../api/ycs/desk.js';
import { usePublicResource } from '../api/ycs/public.js';
import { DeskLayout, DeskSelect, moscowTime } from './DeskLayout.jsx';
import { TextField, Confirm, DeskNavigation, EventChoice, optionsOf } from './DeskFields.jsx';
import { StoryBody, SourceBoard } from './Stories.jsx';
import DraftHelper from './DraftHelper.jsx';
import {
  articleFrom,
  factRef,
  factKinds,
  sourceMatches,
  publicationStates,
  toggleItem,
  linkedPeople,
} from '../lib/editorial.js';
import { humanDate } from '../lib/career.js';
import { detailHref } from '../lib/community-routes.js';

export function LinkChoices({ label, options, selected, onChange, required = [] }) {
  const all = [...new Set([...Object.keys(options), ...selected])];
  if (!all.length) return null;
  return (
    <div>
      <h3>{label}</h3>
      {all.map((id) => (
        <Confirm
          key={id}
          label={options[id] || 'Связь недоступна · ' + id}
          disabled={required.includes(id)}
          value={selected.includes(id)}
          onChange={(v) => onChange(toggleItem(selected, id, v))}
        />
      ))}
    </div>
  );
}

export function PublishCheck({ disabled, label = 'Опубликовать историю', onPublish, children }) {
  const [width, preview] = useState('desktop');
  const [proof, set] = useState({ desktop: false, phone: false, verified: false, rights: false });
  const check = (key, v) => set({ ...proof, [key]: v });
  return (
    <section className="desk-card">
      <h2>Проверка перед выпуском</h2>
      <DeskNavigation items={{ desktop: 'Компьютер', phone: 'Телефон' }} current={width} onSelect={preview} />
      <div className={width === 'phone' ? 'desk-phone' : 'desk-screen'}>{children}</div>
      <Confirm
        label={width === 'phone' ? 'Проверил на телефоне' : 'Проверил на компьютере'}
        value={proof[width]}
        onChange={(v) => check(width, v)}
      />
      <small>
        {proof.desktop ? '✓ Компьютер' : 'Проверьте вид на компьютере'} ·{' '}
        {proof.phone ? '✓ Телефон' : 'Проверьте вид на телефоне'}
      </small>
      <Confirm
        label="Сверены числа, имена, единицы и источники"
        value={proof.verified}
        onChange={(v) => check('verified', v)}
      />
      <Confirm
        label="Подтверждены права на публикацию"
        value={proof.rights}
        onChange={(v) => check('rights', v)}
      />
      <button
        className="orgs-primary"
        type="button"
        disabled={disabled || !Object.values(proof).every(Boolean)}
        onClick={() => onPublish(proof)}
      >
        {label}
      </button>
    </section>
  );
}

function StoryEditor({ item, selected, queue, props, save, desk, blocked }) {
  const { facts: all, stories } = queue;
  const [slug, rename] = useState(item?.slug || '');
  const [form, set] = useState(() => item?.content || articleFrom(selected ? [selected] : []));
  const [edited, mark] = useState(!item);
  const patch = (value) => {
    set((previous) => ({ ...previous, ...value }));
    mark(true);
  };
  const selectedIds = form.facts.map((x) => x.id);
  const facts = form.facts.map((r) => all.find((f) => f.id === r.id)).filter(Boolean);
  const primary = facts[0];
  const tournamentId = primary?.tournamentId;
  const stale = form.facts.filter((ref) => !all.some((x) => x.id === ref.id && x.revision === ref.revision));
  const players = usePublicResource('players', { list: true, query: { tournamentId } }, !!tournamentId);
  const media = usePublicResource('mediaLibrary', { list: true, query: { tournamentId } }, !!tournamentId);
  const people = linkedPeople(facts, players.data?.items || []);
  const fixtures = sourceMatches(facts);
  const entries = Object.fromEntries(
    fixtures.flatMap((m) => [
      [m.team1Id, m.team1],
      [m.team2Id, m.team2],
    ]),
  );
  const teams = Object.fromEntries(facts.flatMap((f) => f.teamIds.map((id) => [id, entries[id] || id])));
  const requiredPlayers = facts.flatMap((f) => f.playerIds);
  const updateFacts = (rows) => {
    const list = rows.map((id) => all.find((f) => f.id === id)).filter(Boolean);
    const links = articleFrom(list);
    patch({
      facts: links.facts,
      teamIds: links.teamIds,
      mediaIds: [...new Set([...form.mediaIds, ...links.mediaIds])],
      playerIds: [...new Set([...form.playerIds, ...links.playerIds])],
    });
  };
  const base = { id: item?.id || null, expectedRevision: item?.revision || 0 };
  const submit = (e) => {
    e.preventDefault();
    save(
      { ...base, action: 'save', slug, content: form },
      'Черновик сохранён. Публичная версия не изменилась.',
    );
  };
  const toggle = (action, proof = {}) =>
    save(
      { ...base, action, ...proof },
      action === 'publish' ? 'История опубликована.' : 'История снята с публикации.',
    );
  const same = all.filter((f) => !tournamentId || f.tournamentId === tournamentId);
  const display = {
    ...form,
    facts,
    author: stories.author || 'Подпись не утверждена',
    tournament: primary?.tournament,
    discipline: primary?.discipline,
  };
  return (
    <div>
      <section className="desk-card">
        <h2>{item ? 'Редакция · версия ' + item.revision : 'Новая история'}</h2>
        {item && (
          <>
            <p>
              {publicationStates[item.status]} · правка {moscowTime(item.updatedAt)}
            </p>
            {item.status === 'published' && (
              <div className="desk-actions desk-row">
                <a target="_blank" rel="noreferrer" href={detailHref('stories', item.slug)}>
                  Открыть на сайте
                </a>
                <button
                  type="button"
                  disabled={blocked}
                  className="danger"
                  onClick={() => toggle('withdraw')}
                >
                  Снять с публикации
                </button>
              </div>
            )}
            {item.draftChanged && item.status === 'published' && (
              <p>На сайте остаётся предыдущая версия. Новая правка доступна только в панели.</p>
            )}
            {item.history.length > 1 && (
              <details>
                <summary>Предыдущие редакции · {item.history.length - 1}</summary>
                {item.history.slice(1).map((v) => (
                  <div key={v.revision} className="desk-separator">
                    <p>
                      Версия {v.revision} · {moscowTime(v.createdAt)}
                    </p>
                    <p>{v.content.title}</p>
                    <p>{v.content.lead}</p>
                    <p className="desk-readonly">{v.content.body}</p>
                    <button type="button" onClick={() => patch(v.content)}>
                      Открыть для правки
                    </button>
                  </div>
                ))}
              </details>
            )}
          </>
        )}
        {!!item?.issues.length && (
          <div className="editor-note" role="alert">
            <strong>Проверка сохранённой редакции</strong>
            <ul>
              {item.issues.map((w) => (
                <li key={w}>
                  <mark>{w}</mark>
                </li>
              ))}
            </ul>
          </div>
        )}
        {stale.length > 0 && (
          <div className="editor-note" role="alert">
            <strong>Источник изменился или снят</strong>
            <p>Сверьте новые протоколы. Неактуальные связи нужно убрать или заменить.</p>
            <button type="button" onClick={() => updateFacts(selectedIds)}>
              Принять доступные версии фактов
            </button>
          </div>
        )}
        <h3>Основания истории</h3>
        {facts.map((f) => (
          <div key={f.id} className="desk-separator">
            <strong>
              {factKinds[f.kind]} · {f.tournament} · {humanDate(f.date)}
            </strong>
            <p>{f.summary}</p>
            <SourceBoard privateView facts={[f]} />
          </div>
        ))}
        <details>
          <summary>Выбрать факты · {facts.length}</summary>
          <div className="desk-scroll">
            {same.map((f) => (
              <Confirm
                key={f.id}
                label={f.headline + ' · ' + f.tournament + ' · ' + humanDate(f.date)}
                value={selectedIds.includes(f.id)}
                onChange={(v) => updateFacts(toggleItem(selectedIds, f.id, v))}
              />
            ))}
          </div>
        </details>
        {facts.length > 0 && !stale.length && (
          <DraftHelper
            key={JSON.stringify(form.facts)}
            token={props.token}
            onExpire={props.onExpire}
            facts={facts}
            item={item}
            insert={patch}
            disabled={blocked}
          />
        )}
        <form onSubmit={submit}>
          <fieldset disabled={blocked} className="desk-fields">
            <TextField
              label="Адрес истории"
              value={slug}
              onChange={rename}
              disabled={!!item}
              pattern="[a-z0-9][a-z0-9\-]{0,127}"
              placeholder="yks-final"
            />
            <small>Постоянный путь · /stories/{slug || '…'}</small>
            <TextField label="Заголовок" value={form.title} onChange={(title) => patch({ title })} />
            <label>
              Лид
              <textarea
                required
                aria-label="Лид"
                value={form.lead}
                onChange={(e) => patch({ lead: e.target.value })}
              />
            </label>
            <label>
              Текст истории
              <textarea
                className="desk-story-text"
                required
                aria-label="Текст истории"
                value={form.body}
                onChange={(e) => patch({ body: e.target.value })}
              />
            </label>
            <p>
              Редактор отвечает за точность формулировок. Внешние ссылки, контакты и разметка в текст не
              включаются.
            </p>
            <details>
              <summary>Связанные участники и видео</summary>
              <LinkChoices
                label="Команды"
                options={teams}
                selected={form.teamIds}
                onChange={(teamIds) => patch({ teamIds })}
              />
              <LinkChoices
                label="Публичные профили"
                options={optionsOf(people, 'id', 'name')}
                selected={form.playerIds}
                required={requiredPlayers}
                onChange={(playerIds) => patch({ playerIds })}
              />
              <LinkChoices
                label="Записи и моменты"
                options={optionsOf(
                  (media.data?.items || []).filter((v) => fixtures.some((m) => m.matchId === v.matchId)),
                )}
                selected={form.mediaIds}
                required={facts.flatMap((f) => f.mediaIds)}
                onChange={(mediaIds) => patch({ mediaIds })}
              />
              {form.mediaIds.some((id) => !media.data?.items?.some((v) => v.id === id)) && !media.loading && (
                <p role="alert">
                  Запись снята или недоступна. Сверьте основание и замените ссылку перед выпуском.
                </p>
              )}
            </details>
            <div className="desk-actions">
              <button className="orgs-primary" disabled={!facts.length || !!stale.length || !edited}>
                Сохранить черновик
              </button>
            </div>
          </fieldset>
        </form>
        {edited && <p className="desk-spaced">Сохраните правки для проверки и предпросмотра.</p>}
      </section>
      {item && !edited && !!facts.length && !stale.length && (
        <PublishCheck
          disabled={
            blocked ||
            !stories.canPublish ||
            !!item.issues.length ||
            (item.status === 'published' && !item.draftChanged)
          }
          onPublish={(proof) => toggle('publish', proof)}
        >
          <StoryBody item={display} preview />
        </PublishCheck>
      )}
    </div>
  );
}

const emptyFilter = { event: '', date: '', kind: '', state: '', changed: false };
export default function OrganizerStories(props) {
  const { token, onExpire, events } = props;
  const desk = useDesk(token, onExpire);
  const [queue, set] = useState(null),
    [active, pick] = useState(null);
  const [mode, choose] = useState('facts'),
    [filter, change] = useState(emptyFilter);
  const [refreshId, bump] = useState(0);
  const patch = (next) => change({ ...filter, ...next });
  const load = useCallback(
    (saved = false) =>
      desk.load(
        async (read) => {
          const facts = await collect(read, 'facts');
          const stories = await collect(read, 'storyDesk');
          return { facts: facts.items, stories };
        },
        (data) => {
          set(data);
          bump((v) => v + 1);
        },
        saved,
      ),
    [desk.load],
  );
  useEffect(() => {
    load();
  }, [load]);
  const blocked = desk.busy || desk.reading || desk.conflict;
  const select = (type, id) => {
    pick({ type, id });
    desk.setInfo('');
  };
  const save = (value, notice) =>
    desk.save(
      'storyAction',
      {},
      value,
      (r) => {
        pick({ type: 'article', id: r.id });
        load(true);
      },
      notice,
    );
  const facts = queue?.facts || [],
    docs = queue?.stories?.items || [];
  const current = active?.type === 'article' ? docs.find((d) => d.id === active.id) : null;
  const selected = active?.type === 'fact' ? facts.find((f) => f.id === active.id) : null;
  const visible = (f) =>
    f &&
    (!filter.event || filter.event === f.tournamentId) &&
    (!filter.kind || filter.kind === f.kind) &&
    (!filter.date || filter.date === f.date);
  const history = docs.filter(
    (d) =>
      (!filter.state || filter.state === d.status) &&
      (!filter.changed || d.needsReview) &&
      ((!filter.event && !filter.date && !filter.kind) ||
        d.content.facts.some((ref) => visible(facts.find((f) => f.id === ref.id)))),
  );
  const sources = facts.filter(
    (f) =>
      visible(f) &&
      (!filter.state || f.publication === filter.state) &&
      (!filter.changed || history.some((d) => d.id === f.storyId)),
  );
  return (
    <DeskLayout
      title="Редакция"
      subtitle="Проверяемые факты и версии публикаций. Подготовка текста не запускает выпуск."
      desk={desk}
      onRefresh={() => load()}
    >
      {queue && (
        <>
          {!queue.stories.canPublish && (
            <p>Выпуск отключён · CFG-EDIT. Можно просматривать факты и готовить материалы вручную.</p>
          )}
          <div className="desk-tools">
            <EventChoice
              events={events}
              value={filter.event}
              onChange={(event) => patch({ event })}
              placeholder="Все турниры"
            />
            <TextField
              type="date"
              label="Дата МСК"
              value={filter.date}
              onChange={(date) => patch({ date })}
              required={false}
            />
            <DeskSelect
              label="Тип факта"
              options={factKinds}
              placeholder="Все типы"
              value={filter.kind}
              onChange={(kind) => patch({ kind })}
            />
            <DeskSelect
              label="Публикация"
              options={publicationStates}
              placeholder="Все состояния"
              value={filter.state}
              onChange={(state) => patch({ state })}
            />
            <Confirm
              label="Только изменённые основания"
              value={filter.changed}
              onChange={(changed) => patch({ changed })}
            />
            <button type="button" onClick={() => change(emptyFilter)}>
              Сбросить фильтры
            </button>
          </div>
          <DeskNavigation
            items={{ facts: 'Очередь фактов', stories: 'Материалы' }}
            current={mode}
            onSelect={choose}
            disabled={blocked}
          />
          <div className="desk-grid desk-edit-grid desk-space">
            <div>
              {mode === 'facts' ? (
                <>
                  <p>Фактов · {sources.length}</p>
                  <ul className="desk-list">
                    {sources.map((f) => (
                      <li key={f.id}>
                        <button
                          type="button"
                          disabled={blocked}
                          aria-current={
                            f.id === selected?.id || (!!current && current.id === f.storyId)
                              ? 'true'
                              : undefined
                          }
                          onClick={() => (f.storyId ? select('article', f.storyId) : select('fact', f.id))}
                        >
                          <small>
                            {factKinds[f.kind]} · {humanDate(f.date)}
                          </small>
                          <strong>{f.headline}</strong>
                          <small>
                            {f.tournament} · {publicationStates[f.publication] || 'Без публикации'}
                          </small>
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <>
                  <p>Материалов · {history.length}</p>
                  <ul className="desk-list">
                    {history.map((d) => (
                      <li key={d.id}>
                        <button
                          type="button"
                          disabled={blocked}
                          aria-current={d.id === current?.id ? 'true' : undefined}
                          onClick={() => select('article', d.id)}
                        >
                          <small>
                            {publicationStates[d.status]}
                            {d.needsReview ? ' · требует проверки' : ''}
                          </small>
                          <strong>{d.content.title}</strong>
                          <small>{moscowTime(d.updatedAt)}</small>
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
            {current || selected ? (
              <StoryEditor
                key={active.id + ':' + refreshId}
                item={current}
                selected={selected}
                queue={queue}
                props={props}
                desk={desk}
                save={save}
                blocked={blocked}
              />
            ) : (
              <p className="desk-card">
                Выберите факт из очереди или откройте ранее сохранённую редакцию. Если источник недоступен,
                проверьте раздел «Материалы».
              </p>
            )}
          </div>
        </>
      )}
    </DeskLayout>
  );
}
