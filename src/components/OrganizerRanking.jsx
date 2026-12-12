import { useState } from 'react';
import { DeskLayout, moscowTime } from './DeskLayout.jsx';
import { DisciplineChoice, Confirm, useQueue, optionsOf } from './DeskFields.jsx';
import { reasons, formatNumber } from '../lib/career.js';

function SnapshotReview({ state, names }) {
  const { data, commit, desk, blocked } = state;
  const [approved, allow] = useState(false);
  const [selected, select] = useState(null);
  const previous = data.items.find((r) => r.id === selected);
  const proposal = data.preview;
  const payload = {
    disciplineId: data.disciplineId,
    inputRevision: data.inputRevision,
    expectedRevision: data.version,
  };
  const base = data.items.find((s) => s.id === data.activeId);
  const rollback = !!previous && previous.id !== data.activeId && previous.publishedAt;
  const daily = (source) => (source?.publishedAt ? moscowTime(source.publishedAt) : 'Не опубликован');
  const publish = () =>
    commit({ ...payload, action: 'publish', id: data.draftId, reviewed: true }, 'Снимок опубликован.');
  const reenable = () =>
    commit(
      { ...payload, action: 'rollback', id: selected, reviewed: true },
      'Восстановлен выбранный снимок.',
    );
  return (
    <>
      <div className="desk-grid desk-space">
        <article className="desk-card">
          <h2>Проверка расчёта</h2>
          <p>Публикация · {daily(base)}</p>
          <p>{data.inputsChanged ? 'Новый расчёт требует проверки.' : 'Исходные данные не изменились.'}</p>
          <p>
            Правила · {proposal.eloVersion} / {proposal.pointsVersion || 'CFG-PTS не утверждены'}
          </p>
          <p>
            <small>Ревизия входов · {data.inputRevision}</small>
          </p>
          {['team', 'player'].map((type) => {
            const c = proposal.coverage[type];
            return (
              <div key={type}>
                <h3>
                  {type === 'team' ? 'Серии команд' : 'Выступления игроков'} · {c.included} из {c.count}
                </h3>
                <p>
                  {c.partial ? 'Неполный архив. ' : ''}Исключено · {c.count - c.included}
                </p>
                <ul>
                  {Object.entries(c.reasons).map(([reason, n]) => (
                    <li key={reason}>
                      {reasons[reason] || reason} · {n}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
          {!!proposal.excluded.length && (
            <details>
              <summary>Список исключений · {proposal.excluded.length}</summary>
              <ul className="desk-scroll" tabIndex={0} aria-label="Исключения из расчёта">
                {proposal.excluded.map((row, i) => (
                  <li key={i}>
                    {names[row.tournamentId]} · {row.matchId || row.teamId} ·{' '}
                    {reasons[row.reason] || row.reason}
                  </li>
                ))}
              </ul>
            </details>
          )}
          <div className="desk-actions desk-space">
            {data.draftId ? (
              <p>
                {data.activeId === data.draftId ? 'Текущая версия уже опубликована.' : 'Снимок подготовлен.'}
              </p>
            ) : (
              <button
                className="orgs-primary"
                disabled={blocked}
                type="button"
                onClick={() =>
                  commit(
                    { ...payload, action: 'prepare' },
                    'Расчёт подготовлен. Сверьте изменения перед выпуском.',
                  )
                }
              >
                Подготовить снимок
              </button>
            )}
          </div>
        </article>
        <div>
          <article className="desk-card">
            <h2>Изменения · {data.differences.length}</h2>
            <p>Опубликовано → после пересчёта</p>
            {data.differences.length ? (
              <ul className="desk-scroll" tabIndex={0} aria-label="Изменения рейтинга">
                {data.differences.map((r) => (
                  <li key={r.type + r.id}>
                    <small>{r.type === 'team' ? 'Команда' : 'Игрок'}</small> · <strong>{r.name}</strong> ·{' '}
                    {formatNumber(r.previous)} → {formatNumber(r.current)}
                  </li>
                ))}
              </ul>
            ) : (
              <p>Итоги без изменений.</p>
            )}
            <details>
              <summary>Детализация расчёта</summary>
              <div className="desk-scroll">
                {proposal.tables
                  .filter((t) => !t.seasonId)
                  .map((t) => (
                    <section key={t.type}>
                      <h3>{t.type === 'team' ? 'Команды' : 'Игроки'}</h3>
                      {t.rows.map((r) => (
                        <details key={r.id}>
                          <summary>
                            {r.rank}.{' '}
                            {data.differences.find((x) => x.type === t.type && x.id === r.id)?.name || r.id} ·{' '}
                            {formatNumber(r.value)}
                          </summary>
                          <ul>
                            {r.history.map((h, i) => (
                              <li key={i}>
                                {names[h.tournamentId]} · {h.matchId || h.place + '-е место'} ·{' '}
                                {formatNumber(h.before)} → {formatNumber(h.after)}
                              </li>
                            ))}
                          </ul>
                        </details>
                      ))}
                    </section>
                  ))}
              </div>
            </details>
            {data.draftId && data.activeId !== data.draftId && (
              <>
                <Confirm
                  label="Проверены изменения, правила и причины исключений"
                  value={approved && !selected}
                  onChange={(v) => {
                    select(null);
                    allow(v);
                  }}
                />
                <button
                  className="orgs-primary"
                  disabled={blocked || !approved || !!selected}
                  type="button"
                  onClick={publish}
                >
                  Опубликовать снимок
                </button>
              </>
            )}
          </article>
          <article className="desk-card">
            <h2>Журнал версий</h2>
            {!data.items.length && <p>Снимков пока нет.</p>}
            {data.items.map((s) => (
              <div key={s.id} className="desk-separator">
                <strong>
                  {s.id === data.activeId ? 'Действующий · ' : ''}
                  {daily(s)}
                </strong>
                <p>
                  <small>
                    Расчёт {moscowTime(s.createdAt)} · {s.eloVersion} · {s.inputRevision.slice(0, 12)}
                  </small>
                </p>
                <div className="desk-actions">
                  <button
                    type="button"
                    disabled={desk.busy}
                    onClick={() =>
                      desk.load(
                        (read) => read('rankingSnapshot', { params: { id: s.id } }),
                        (result) => {
                          select(result.id);
                          allow(false);
                          state.show(result);
                        },
                      )
                    }
                  >
                    Сверить версию
                  </button>
                </div>
              </div>
            ))}
            {previous && state.stored?.id === previous.id && (
              <>
                <p>
                  Снимок {previous.inputRevision.slice(0, 12)} · {state.stored.image.excluded.length}{' '}
                  исключений
                </p>
                <ul className="desk-scroll" tabIndex={0} aria-label="Сохранённый рейтинг">
                  {state.stored.image.tables
                    .filter((t) => !t.seasonId)
                    .flatMap((t) =>
                      t.rows.map((r) => (
                        <li key={t.type + r.id}>
                          {t.type === 'team' ? 'Команда' : 'Игрок'} · {r.id} · {formatNumber(r.value)}
                        </li>
                      )),
                    )}
                </ul>
                {rollback && (
                  <>
                    <Confirm
                      label="Проверил предыдущий снимок для возврата"
                      value={approved}
                      onChange={allow}
                    />
                    <button type="button" disabled={!approved || blocked} onClick={reenable}>
                      Вернуть целиком
                    </button>
                  </>
                )}
              </>
            )}
          </article>
        </div>
      </div>
    </>
  );
}
export default function OrganizerRanking(props) {
  const { events, selected } = props;
  const [discipline, pick] = useState(
    events.find((e) => e.id === selected)?.disciplineId || events[0]?.disciplineId,
  );
  const [stored, show] = useState(null);
  const state = useQueue(props, 'rankingReview', 'rankingAction', { discipline });
  return (
    <DeskLayout
      title="Рейтинг"
      subtitle="Сначала сверка с опубликованными итогами. Подготовка расчёта не меняет открытый рейтинг."
      desk={state.desk}
      onRefresh={() => state.refresh()}
      tools={
        <DisciplineChoice
          value={discipline}
          events={events}
          disabled={state.desk.busy}
          onChange={(v) => {
            show(null);
            pick(v);
          }}
        />
      }
    >
      {state.data && (
        <SnapshotReview
          key={state.data.revision}
          names={optionsOf(events)}
          state={{ ...state, stored, show }}
        />
      )}
    </DeskLayout>
  );
}
