import { Medal, ArrowRight } from '@phosphor-icons/react';
import { tournaments } from '../data/tournaments/index.js';
import { community } from '../data/community.js';
import { gamesOf, seasonQuery, formatNumber, delta, humanDate, reasons } from '../lib/career.js';
import { publicLink } from '../lib/community-routes.js';
import { usePublicFilters } from '../lib/public-search.js';
import { usePublicResource } from '../api/ycs/public.js';
import { SeasonHeading, SeasonEmpty, CopyLink, SeasonLink } from './SeasonLayout.jsx';
import { Face, Feedback, PersonLink, EventLink, SeasonFilters } from './PublicLibrary.jsx';
import { InternalLink } from './CommunityLinks.jsx';

const queryDefaults = { ...seasonQuery, type: 'team' };
const outcome = { win: 'Победа', draw: 'Ничья', loss: 'Поражение' };
function NumberChange({ value }) {
  return (
    <span className={value > 0 ? 'career-increase' : value < 0 ? 'career-decrease' : ''}>{delta(value)}</span>
  );
}

function RankHistory({ history }) {
  if (!history.length)
    return <p className="season-hint">Положение на конец периода. Новых серий в этом сезоне нет.</p>;
  return (
    <ol className="rank-history">
      {history.map((h, i) => (
        <li key={i}>
          <div>
            <EventLink id={h.tournamentId} matchId={h.matchId} />
            <small>
              {h.outcome === 'placement'
                ? h.place + '-е место в итогах'
                : outcome[h.outcome] +
                  (h.expected != null
                    ? ' · ожидание ' + formatNumber(Math.round(h.expected * 1000) / 10) + ' %'
                    : '')}
            </small>
          </div>
          <div>
            {formatNumber(h.before)} <ArrowRight aria-label="стало" /> <b>{formatNumber(h.after)}</b>
          </div>
          <strong>
            <NumberChange value={h.change} />
          </strong>
        </li>
      ))}
    </ol>
  );
}

function Rules({ data }) {
  const { rules, coverage, type, seasonId, snapshot: s } = data,
    team = type === 'team';
  return (
    <aside className="rank-note">
      <p>
        {coverage.partial ? <strong>Неполный архив · </strong> : null}Учтено {coverage.included} из{' '}
        {coverage.count} {team ? 'серий' : 'выступлений'} во всех сезонах. Расчёт от {humanDate(s.createdAt)}.
      </p>
      <details>
        <summary>Как считаем {team ? 'Elo' : 'очки'}</summary>
        {team ? (
          <>
            <p>
              Начальный рейтинг {formatNumber(rules.initial)}. За одну завершённую серию команда получает K ×
              (S − E). Вторая команда теряет столько же. На число обновлений количество карт не влияет.
            </p>
            <p>
              E = 1 / (1 + 10<sup>(R соперника − R команды) / D</sup>). K = {rules.k}, D = {rules.d}. Победа
              даёт S = 1, поражение — 0{rules.draws ? ', официальная ничья — 0,5' : ''}. Минимум серий для
              включения — {rules.minimum}.{' '}
              {seasonId
                ? 'Рейтинг показан на конец сезона. Изменение и история рассчитаны за выбранный период.'
                : ''}
            </p>
          </>
        ) : (
          <>
            <p>
              За каждое подтверждённое участие с официальным местом начисляем очки один раз. Индивидуальная
              статистика и награды MVP на сумму не влияют.
            </p>
            <ul>
              {Object.entries(rules.points || {}).map(([place, n]) => (
                <li key={place}>
                  {place}-е место · {n} очк.
                </li>
              ))}
            </ul>
          </>
        )}
        {Object.keys(coverage.reasons).length > 0 && (
          <>
            <h3>Что не вошло в расчёт</h3>
            <ul>
              {Object.entries(coverage.reasons).map(([reason, n]) => (
                <li key={reason}>
                  {reasons[reason] || 'Требуется сверка'} · {n}
                </li>
              ))}
            </ul>
          </>
        )}
        <p>
          Версия правил {team ? s.eloVersion : s.pointsVersion} · данные {s.inputRevision.slice(0, 12)} ·
          опубликовано {humanDate(s.publishedAt)}
        </p>
      </details>
    </aside>
  );
}
function Score({ item, type, reveal = true }) {
  const team = type === 'team';
  return (
    <article className="rank-row">
      <div className="rank-lead">
        <div className="rank-position">
          {item.rank <= 3 && <Medal weight="fill" aria-hidden="true" />}
          {item.rank}
        </div>
        {reveal ? (
          <PersonLink id={item.id} name={item.name} type={type} className="rank-person">
            <Face name={item.name} logo={team} url={team ? community.getTeam(item.id)?.logo : null} />
            {item.name}
          </PersonLink>
        ) : (
          <span className="rank-person">{team ? 'Командный рейтинг' : 'Личный зачёт'}</span>
        )}
        <div className="rank-points">
          {formatNumber(item.value)} <small>{team ? 'Elo' : 'очк.'}</small>
        </div>
      </div>
      <div className="rank-numbers">
        <span>
          <small>{team ? 'Серий' : 'Выступлений'}</small>
          <b>{item.count}</b>
        </span>
        <span>
          <small>{team ? 'Побед' : 'Побед в турнирах'}</small>
          <b>{item.wins}</b>
        </span>
        {team ? (
          <span>
            <small>Изменение</small>
            <b>
              <NumberChange value={item.change} />
            </b>
          </span>
        ) : (
          <span>
            <small>Призовых мест</small>
            <b>{formatNumber(item.podium)}</b>
          </span>
        )}
      </div>
      <details>
        <summary>История начислений</summary>
        <RankHistory history={item.history} />
      </details>
    </article>
  );
}
export function SubjectRank({ type, id, discipline, season }) {
  const query = { discipline, season, type, subject: id };
  const resource = usePublicResource('rankings', { list: true, query }, !!discipline);
  const row = resource.data?.items?.[0];
  return (
    <div className="rank-block">
      <div className="career-subhead">
        <h3>{tournaments.find((e) => e.disciplineId === discipline)?.discipline}</h3>
        <InternalLink href={publicLink('/rankings', { discipline, season, type })}>
          Весь рейтинг →
        </InternalLink>
      </div>
      {row ? (
        <>
          <Score item={row} type={type} reveal={false} />
          <small>
            {resource.data.status === 'stale' ? 'Идёт сверка. ' : ''}Расчёт от{' '}
            {humanDate(resource.data.snapshot.createdAt)}
          </small>
        </>
      ) : (
        <p className="season-hint">{resource.loading ? 'Загружаем зачёт…' : 'Статистика не опубликована'}</p>
      )}
    </div>
  );
}
export default function Rankings() {
  const [raw, change, , shareQuery] = usePublicFilters(queryDefaults);
  const options = gamesOf(tournaments);
  const type = raw.type === 'player' ? 'player' : 'team';
  const discipline = raw.discipline || options[0]?.[0] || '';
  const query = { ...raw, type, discipline };
  const resource = usePublicResource('rankings', { list: true, query }, !!discipline);
  const data = resource.data;
  const update = (patch) => change({ ...query, ...patch });
  const team = type === 'team';
  return (
    <>
      <SeasonHeading title="Рейтинг" eyebrow="Турнирная статистика" tools={<CopyLink search={shareQuery} />}>
        {team
          ? 'Сила команд в выбранной дисциплине. Одна завершённая серия даёт одно изменение Elo.'
          : 'Личный зачёт по официальным местам в турнирах одной дисциплины.'}
      </SeasonHeading>
      <div className="library-tabs" role="group" aria-label="Вид зачёта">
        {['team', 'player'].map((id) => (
          <button type="button" key={id} onClick={() => update({ type: id })} aria-pressed={id === type}>
            {id === 'team' ? 'Команды' : 'Игроки'}
          </button>
        ))}
      </div>
      {discipline ? (
        <>
          <SeasonFilters
            value={query}
            onChange={update}
            requiredGame
            seasons={data?.seasons?.length ? data.seasons : null}
          />
          <Feedback resource={resource}>
            {data?.status === 'stale' && (
              <p role="status" className="season-hint">
                Идёт проверка изменений. Показан последний опубликованный расчёт.
              </p>
            )}
            {data?.coverage && <Rules data={data} />}
            {data?.items.length ? (
              <div className="rank-list">
                {data.items.map((item) => (
                  <Score key={item.id} item={item} type={type} />
                ))}
              </div>
            ) : (
              <SeasonEmpty
                title="Зачёт пока не опубликован"
                actions={<SeasonLink href="/results">Итоги турниров</SeasonLink>}
              >
                Для выбранной дисциплины и сезона ещё нет сопоставимых подтверждённых данных.
              </SeasonEmpty>
            )}
          </Feedback>
        </>
      ) : (
        <SeasonEmpty
          title="Дисциплины пока недоступны"
          actions={<SeasonLink href="/tournaments">Выбрать турнир</SeasonLink>}
        />
      )}
    </>
  );
}
