import {RelatedStories} from './Stories.jsx';
import { PreparationLink } from './PreparationLink.jsx';
import { RuneEgg } from './river-runes/RuneEgg.jsx';
import { InternalLink, TeamLink, MatchLink } from './CommunityLinks.jsx';
import { community } from '../data/community.js';
import { regulationsByDiscipline, regulationsByTournament } from '../data/regulations.js';
import { TeamLogo } from './TeamLogo.jsx';
import { TournamentThanks } from './SeasonFinale.jsx';
import { MatchMapLinks } from './MatchMapLinks.jsx';
import { MatchBroadcastLinks } from './MatchBroadcastLinks.jsx';
import { TournamentMatchCard, groupMatchDates } from './TournamentMatchCard.jsx';
import { MirTankovTournament, TanksInfo, TanksRules } from './MirTankovTournament.jsx';
import { registrationCountLabel } from '../lib/tournament.js';
import { normalizeResult, matchStates, safeHttps } from '../lib/community.js';
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowUpRight, FileText, LockSimple, MagnifyingGlass, Trophy, Users, X } from "@phosphor-icons/react";
import { displayMatchDate, filterTournamentMatches, getTournamentModel, getTournamentOutcome, hasScore, isArchive, isFinished, matchLabel, isPlayoffStage, participantCount, resolveTournamentView, resultLabel } from "../lib/tournament.js";
import "../tournament.css";

const DotaMvpSection = lazy(() => import("./DotaMvpSection.jsx").then((module) => ({ default: module.DotaMvpSection })));

function MatchRow({ match, tournament, teamLogos }) {
  const result = normalizeResult(match, tournament.discipline);
  const scored = Boolean(result.score);
  const finished = isFinished(match);
  const winner = result.winnerSide ? match[`team${result.winnerSide}`] : null;
  const date = displayMatchDate(match);
  const status = match.status === "walkover" ? "Техническая победа" : match.status === "bye" ? "Проход без игры" : !finished ? match.status === 'completed' ? 'Итог не подтверждён' : matchStates[match.status] || "Статус уточняется" : null;
  const metadata = [date, match.time && !date.includes(match.time) ? match.time : null, match.roundTitle, match.bestOf, status, scored && !result.technical ? result.label : null].filter(Boolean);
  const details = Boolean(match.note || match.maps?.length || match.faceitUrl || match.roundRecord);
  return (
    <article className={`tn-match${!finished ? " tn-match--scheduled" : ""}`} data-match-id={match.id || match.key}>
      <p className="tn-match-meta">{metadata.join(" · ")}</p>
      <div className="tn-scoreboard">
        <strong className={`tn-team${!winner || winner === match.team1 ? " is-winner" : ""}`}>{teamLogos?.[match.team1] && <img src={teamLogos[match.team1]} alt="" />}<TeamLink tournamentId={tournament.id} name={match.team1} /></strong>
        <output className="tn-score" aria-live="off" aria-label={scored ? `Счёт ${result.score.join(":")}` : "Счёт пока не опубликован"}>{scored ? result.score.join(" : ") : result.confirmed && match.outcome ? result.label : "— : —"}</output>
        <strong className={`tn-team tn-team--second${!winner || winner === match.team2 ? " is-winner" : ""}`}><TeamLink tournamentId={tournament.id} name={match.team2} />{teamLogos?.[match.team2] && <img src={teamLogos[match.team2]} alt="" />}</strong>
      </div>
      {match.resultIssue && <p>{match.resultIssue}</p>}
      <MatchLink tournamentId={tournament.id} matchId={match.id} />
      <MatchBroadcastLinks match={match} />
      <MatchMapLinks match={match} />
      {details && <details className="tn-match-details">
        <summary>Подробности матча</summary>
        {result.maps.length > 0 && <ul>{result.maps.map((map, index) => <li key={`${map.name}-${index}`}><span>{map.name} · {map.winnerTeamId ? `Победа: ${map.winnerTeamId === match.team1Id ? match.team1 : match.team2}` : map.unit}</span><b>{map.kills ? `Убийства ${map.kills.join(":")}` : map.score ? map.score.join(":") : "Результат не опубликован"}{map.durationSeconds ? ` · ${Math.floor(map.durationSeconds / 60)}:${String(map.durationSeconds % 60).padStart(2, "0")}` : ""}</b>{safeHttps(map.url) && <a href={map.url} target="_blank" rel="noopener noreferrer">OpenDota ↗</a>}</li>)}</ul>}
        {match.note && <p>{match.note}</p>}
        {match.roundRecord && !match.note && <p>Раунды: {match.roundRecord}</p>}
        {match.faceitUrl && <a href={match.faceitUrl} target="_blank" rel="noreferrer">Результат FACEIT <ArrowUpRight aria-hidden="true" /></a>}
      </details>}
    </article>
  );
}

function ResultsPodium({ placements, tournament, label = "Призовые места" }) {
  return <ol className="tn-podium" aria-label={label}>{placements.map((entry) => <li key={`${entry.position}-${entry.team}`} value={entry.position} data-place={entry.position} className={entry.position === 1 ? "tn-podium-champion" : ""}>
      <span className="tn-ordinal" aria-hidden="true">{entry.position}</span>
      <span className="tn-place">{entry.position === 1 && <Trophy aria-hidden="true" />}{entry.position === 1 ? "Чемпион" : `${entry.position} место`}</span>
      {tournament.teamLogos?.[entry.team] && <img src={tournament.teamLogos[entry.team]} alt="" />}
      <strong><TeamLink tournamentId={tournament.id} name={entry.team} /></strong>
    </li>)}</ol>;
}

function TournamentResults({ tournament, changeView, navigate }) {
  const outcome = getTournamentOutcome(tournament);
  return <section className="tn-results" aria-labelledby="tn-results-title">
    <div className="tn-panel-heading"><h2 id="tn-results-title">Итоги турнира</h2></div>
    {tournament.results?.notice && <p className="tn-source-note">{tournament.results.notice}</p>}
    {outcome.divisions.length ? outcome.divisions.map((division) => <section className="tn-division" key={division.id} aria-labelledby={`tn-division-${division.id}`}>
      <h3 id={`tn-division-${division.id}`}>{division.title}</h3>
      <ResultsPodium placements={division.placements} tournament={tournament} label={`Призовые места · ${division.title}`} />
      {division.final && <div className="tn-final-result"><h4>Гранд-финал</h4><MatchRow tournament={tournament} match={{ ...division.final, roundTitle: "Гранд-финал" }} teamLogos={tournament.teamLogos} /></div>}
    </section>) : <ResultsPodium placements={outcome.placements} tournament={tournament} />}
    {outcome.final && <div className="tn-final-result"><h3>Гранд-финал</h3><MatchRow tournament={tournament} match={{ ...outcome.final, roundTitle: "Гранд-финал" }} teamLogos={tournament.teamLogos} /></div>}
    <div className="tn-header-actions tn-result-actions">
      <button className="tn-outline" type="button" onClick={() => changeView({ section: "matches", phase: "all" })}>Все матчи</button>
      {tournament.discipline === 'Dota 2' && <button className="tn-outline" type="button" onClick={() => changeView({ section: 'mvp' })}>MVP турнира и расчёт</button>}
      {tournament.matchday && <InternalLink className="tn-outline" href={tournament.matchday.route}>Matchday</InternalLink>}
      {outcome.final?.replayUrl && <a className="tn-outline" href={outcome.final.replayUrl} target="_blank" rel="noreferrer">Запись финала<ArrowUpRight aria-hidden="true" /></a>}
    </div>
    <TournamentThanks tournament={tournament} />
  </section>;
}

function MatchList({ model, view, changeView, fixedStage, tournament, arena = false }) {
  const [visibleCount, setVisibleCount] = useState(5);
  const phase = fixedStage?.id || view.phase;
  const matches = useMemo(() => filterTournamentMatches(model.matches, phase, view.query), [model, phase, view.query]);
  useEffect(() => setVisibleCount(5), [phase, view.query]);
  const shown = matches.slice(0, visibleCount);
  const complete = matches.every(isFinished);
  const subsetTitle = phase === "playoffs" ? "плей-офф" : phase === "before-playoffs" ? "до плей-офф" : "";
  const notes = fixedStage ? [fixedStage.notice] : phase === "playoffs" ? model.stages.filter(isPlayoffStage).map((stage) => stage.notice) : model.stages.filter((stage) => stage.id === phase).map((stage) => stage.notice);
  return (
    <section className="tn-matches" aria-labelledby="tn-matches-title">
      <div className="tn-panel-heading">
        <div><h2 id="tn-matches-title">{fixedStage?.title || "Матчи"}</h2><span>{matchLabel(matches.length)}</span></div>
        <label className="tn-search"><span className="tn-search-label">Найти команду</span><MagnifyingGlass aria-hidden="true" /><input type="search" aria-label="Найти команду" placeholder="Название команды" value={view.query} onChange={(event) => changeView({ query: event.target.value }, false)} />{view.query && <button type="button" aria-label="Очистить поиск" onClick={() => changeView({ query: "" }, false)}><X aria-hidden="true" /></button>}</label>
      </div>
      <div className="tn-match-tools">{!fixedStage && <nav className="tn-filters" aria-label="Фильтр матчей по этапу">{model.filters.map((filter) => <button type="button" key={filter.id} aria-pressed={view.phase === filter.id} onClick={() => changeView({ phase: filter.id })}>{filter.title} <span>{filter.count}</span></button>)}</nav>}<p className="tn-timezone">Время — МСК</p></div>
      <p className="tn-list-summary" role="status">{view.query ? `Найдено: ${matchLabel(matches.length)}. Показано: ${shown.length}.` : `Показаны ${complete ? "последние " : ""}${shown.length} из ${matches.length} матчей${subsetTitle ? ` ${subsetTitle}` : ""}.`}</p>
      <div className="tn-match-list">{groupMatchDates(shown).map((group, index) => <section className="tn-date-group" key={`${group.date.key}-${index}`} aria-labelledby={`tn-date-${index}`}><h3 id={`tn-date-${index}`}>{group.date.label}{group.date.weekday && <span>{group.date.weekday}</span>}</h3><div className="tn-date-matches">{group.matches.map((match) => arena ? <TournamentMatchCard key={match.key} match={match} tournament={tournament} /> : <MatchRow key={match.key} match={match} tournament={tournament} />)}</div></section>)}</div>
      {!shown.length && <div className="tn-empty"><h3>{view.query ? "Команда не найдена" : !model.matches.length ? "Расписание ещё не опубликовано" : "Матчи ещё не опубликованы"}</h3><p>{view.query ? "Проверьте название команды или выберите другой этап." : "Пары и результаты появятся после публикации организатором."}</p>{view.query && <button className="tn-outline" type="button" onClick={() => changeView({ query: "" }, false)}>Очистить поиск</button>}</div>}
      <div className="tn-list-footer">{matches.length > visibleCount && <button className="tn-outline" type="button" onClick={() => setVisibleCount(matches.length)}>Показать ещё {matchLabel(matches.length - visibleCount)}</button>}{notes.filter(Boolean).map((note) => <p key={note}>{note}</p>)}</div>
    </section>
  );
}

import { TeamRequest } from './TeamRequest.jsx';
import { LfgLink } from './SeasonHome.jsx';
export function TournamentNavigator({ tournament, navigate, theme, renderStage, renderRewards }) {
  // One content anatomy in all atlas themes; presentation is controlled by CSS.
  const arena = true;
  const model = useMemo(() => getTournamentModel(tournament, { includeEmptyMatches: true }), [tournament]);
  const [view, setView] = useState(() => resolveTournamentView(model, "", ""));
  const sectionNav = useRef(null);
  useEffect(() => {
    const nav = sectionNav.current;
    const selected = nav?.querySelector('[aria-current="page"]');
    if (selected) {
      const bounds = nav.getBoundingClientRect(), item = selected.getBoundingClientRect();
      if (item.left < bounds.left) nav.scrollLeft -= bounds.left - item.left;
      else if (item.right > bounds.right) nav.scrollLeft += item.right - bounds.right;
    }
  }, [view.section]);
  useEffect(() => {
    const sync = () => setView(resolveTournamentView(model, window.location.search, window.location.hash));
    sync();
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => { window.removeEventListener("popstate", sync); window.removeEventListener("hashchange", sync); };
  }, [model]);
  const changeView = (patch, push = true) => {
    const next = { ...view, ...patch };
    const url = new URL(window.location.href);
    url.hash = "";
    url.searchParams.set("section", next.section);
    url.searchParams.set("phase", next.phase);
    if (next.query) url.searchParams.set("q", next.query); else url.searchParams.delete("q");
    window.history[push ? "pushState" : "replaceState"]({}, "", `${url.pathname}${url.search}`);
    setView(next);
  };
  const active = model.sections.find((section) => section.id === view.section);
  const swiss = arena && tournament.discipline === 'Dota 2' && active?.stage?.type === 'swiss';
  const playoffs = arena && Boolean(active?.stage?.seeding);
  const compactHeader = swiss || playoffs;
  const archived = isArchive(tournament);
  const registrationReason = !archived && tournament.registration?.status === 'closed'
    && tournament.registration.message && /регистраци/i.test(tournament.statusLabel || '')
    ? tournament.registration.message : null;
  const regulation = regulationsByTournament[tournament.id] ?? regulationsByDiscipline[tournament.discipline];
  const sourceFacts = (tournament.facts || []).filter((fact) => !/подтвержд[её]нн.*матч/i.test(fact));
  const sections = [...model.sections].sort((a, b) => {
    const rank = (section) => section.id === 'results' ? -1 : section.id === 'matches' ? 0 : section.id === 'participants' ? 1 : section.stage?.type === 'swiss' || section.stage?.type === 'round_robin' ? 2 : section.stage && isPlayoffStage(section.stage) ? 3 : section.id === 'mvp' ? 4 : section.id === 'info' ? 6 : 5;
    return rank(a) - rank(b);
  });
  if (tournament.eventCover === 'mir-tankov') {
    let content;
    if (active?.id === 'info') {
      content = <><TanksInfo tournament={tournament} /><TeamRequest tournament={tournament} /></>;
    } else if (active?.id === 'matches' && model.matches.length) {
      content = <MatchList arena={arena} tournament={tournament} model={model} view={view} changeView={changeView} />;
    } else if (active?.id === 'participants' && tournament.participants.length) {
      content = <section><h2>{active.title}</h2><ul>{tournament.participants.map(team =>
        <li key={team.teamId}><TeamLink tournamentId={tournament.id} name={team.displayName} /></li>
      )}</ul></section>;
    } else if (active?.stage && (active.stage.groups?.length || active.stage.rounds?.length)) {
      content = renderStage(active.stage, String(model.stages.indexOf(active.stage) + 1).padStart(2, '0'));
    } else if (active?.stage) {
      content = <TanksRules key={active.id} stage={active.stage} regulation={regulation} />;
    } else {
      const notice = active?.id === 'participants' ? 'Составы появятся после подтверждения заявок организатором.'
        : active?.stage?.notice || 'Расписание ещё не опубликовано. Пары и время матчей появятся после жеребьёвки.';
      content = <section><h2>{active?.title}</h2><p className="mt-empty">{notice}</p><button className="mt-back" type="button" onClick={() => changeView({section: 'info'})}>К условиям турнира</button></section>;
    }
    return <MirTankovTournament {...{tournament, regulation, sections, view, changeView, sectionNav}}>{content}</MirTankovTournament>;
  }
  return (
    <main className={`tn-page${arena ? ' tn-page--arena' : ''}${swiss ? ' tn-page--swiss' : ''}${playoffs ? ' tn-page--playoffs' : ''}`} data-section={view.section} data-tournament={tournament.slug} data-discipline={tournament.discipline}>
      <header className="tn-heading">
        <nav className="tn-breadcrumb" aria-label="Путь к турниру"><InternalLink href="/tournaments">Турниры</InternalLink><span>/</span><span aria-current="page">{tournament.title}</span></nav>
        {tournament.discipline === 'Dota 2' && <RuneEgg />}
        {compactHeader && tournament.matchday && <InternalLink className="tn-context-link" href={tournament.matchday.route}>Матчи по дням · Matchday<ArrowUpRight aria-hidden="true" /></InternalLink>}
        {!compactHeader && <>
          <div className="tn-title-row"><h1>{tournament.title}</h1>{!arena && <span className={`tn-status tn-status--${tournament.status}`}>{tournament.statusLabel}</span>}</div>
          {tournament.dates?.display && <p className="tn-date">{tournament.dates.display}</p>}
          {arena ? <div className="tn-passport">
            {tournament.participants ? <span><Users aria-hidden="true" />{participantCount(tournament)?participantCount(tournament)+' команд':'Составы появятся после подтверждения'}</span> : sourceFacts.filter((fact) => /команд/i.test(fact)).map((fact) => <span key={fact}><Users aria-hidden="true" />{fact}</span>)}
            {(tournament.prizeDistribution?.total || sourceFacts.find((fact) => /₽|руб/i.test(fact))) && <span><Trophy aria-hidden="true" />{tournament.prizeDistribution?.total || sourceFacts.find((fact) => /₽|руб/i.test(fact))}</span>}
            {tournament.statusLabel && <span><LockSimple aria-hidden="true" />{registrationReason || tournament.statusLabel}</span>}
            {sourceFacts.filter((fact) => !/команд|₽|руб/i.test(fact) && fact !== tournament.statusLabel).map((fact) => <span key={fact}>{fact}</span>)}
            {regulation && <a href={regulation.url} target="_blank" rel="noopener noreferrer"><FileText aria-hidden="true" />Регламент PDF<ArrowUpRight aria-hidden="true" /></a>}
          </div> : !archived && tournament.registration?.status === 'closed' && <p className="tn-registration-closed">{tournament.registration.message||'Регистрация закрыта'}{tournament.registration.capacity && ' · '+registrationCountLabel(tournament)}</p>}
          {tournament.id === 'cs2-lce-november-2026' && <p>Актуальное расписание — на этой странице. Время в PDF-регламенте не используется.</p>}
          {(!archived || regulation || tournament.matchday) && <div className="tn-header-actions">
            {tournament.matchday && <InternalLink className="tn-outline" href={tournament.matchday.route}>Матчи по дням · Matchday<ArrowUpRight aria-hidden="true" /></InternalLink>}
            {!archived && [tournament.primaryAction, tournament.secondaryAction].filter((action) => action && (!arena || (!action.target.includes('section=participants') && action.target !== '#format'))).map((action) => /^(https?:|mailto:|tel:)/.test(action.target) ? <a className="tn-outline" href={action.target} key={action.target} target="_blank" rel="noopener noreferrer">{action.label}<ArrowUpRight aria-hidden="true" /></a> : <InternalLink className="tn-outline" href={action.target} key={action.target}>{action.label}<ArrowUpRight aria-hidden="true" /></InternalLink>)}
            <LfgLink t={tournament} className="tn-outline"/>
            {!arena && regulation && <a className="tn-outline" href={regulation.url} target="_blank" rel="noopener noreferrer">{regulation.label}<ArrowUpRight aria-hidden="true" /></a>}
          </div>}
        </>}
      </header>
      <div className="tn-layout">
        <aside className="tn-sidebar">
          <p className="tn-eyebrow">Разделы турнира</p>
          <nav ref={sectionNav} className="tn-section-nav" aria-label="Разделы турнира">{sections.map((section) => {
            const params = new URLSearchParams({ section: section.id, phase: view.phase });
            if (view.query) params.set('q', view.query);
            return <a className="tn-section-link" key={section.id} href={`/tournaments/${encodeURIComponent(tournament.slug)}?${params}`}
              aria-current={section.id === view.section ? "page" : undefined}
              onClick={(event) => {
                if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                changeView({ section: section.id });
              }}>{section.title}{section.count !== undefined && <span>{section.count}</span>}</a>;
          })}</nav>
          <div className="tn-facts">{sourceFacts.map((fact) => <p key={fact}>{/команд/i.test(fact) ? <Users aria-hidden="true" /> : <Trophy aria-hidden="true" />}<span>{/команд/i.test(fact) && tournament.registration?.capacity && !archived ? registrationCountLabel(tournament) : fact}</span></p>)}</div>
          {model.finishedCount > 0 && <p className="tn-archive-count">{archived ? "В архиве сохранены" : "Подтверждено"}<br />{resultLabel(model.finishedCount)}.</p>}
          <InternalLink className="tn-back" href="/tournaments"><ArrowLeft aria-hidden="true" />Все турниры</InternalLink>
        </aside>
        <div className="tn-content" key={active?.id}>
          {active?.id === "participants" ? <section className="tn-participants" aria-labelledby="participants-title"><h2 id="participants-title">{archived ? "Участники" : "Заявленные команды"}{tournament.participants.length > 0 && <> · {model.sections.find((s) => s.id === 'participants')?.count}</>}</h2>{!tournament.participants.length && <p>Составы появятся после подтверждения</p>}<ol className="tn-participant-list">{tournament.participants.map((participant) => <li key={participant.teamId}><TeamLogo team={community.getTeam(participant.teamId)} logo={tournament.teamLogos?.[participant.displayName]} /><div><TeamLink tournamentId={tournament.id} name={participant.displayName} /><p>{archived ? "Участник турнира" : "Заявлена"}</p></div></li>)}</ol></section> : active?.id === "results" ? <TournamentResults tournament={tournament} changeView={changeView} navigate={navigate} /> : active?.id === "matches" ? <MatchList arena={arena} tournament={tournament} model={model} view={view} changeView={changeView} /> : active?.id === "mvp" ? <Suspense fallback={<p role="status">Загружаем статистику MVP…</p>}><DotaMvpSection tournament={tournament} /></Suspense> : active?.id === "info" ? <section className="tn-info" id="info"><h2>О турнире</h2>{tournament.season && <p className="tn-season">{tournament.season}</p>}{tournament.summary && <p>{tournament.summary}</p>}{tournament.timeline?.length > 0 && <dl className="tn-timeline">{tournament.timeline.map((item) => <div key={item.label}><dt>{item.label}</dt><dd>{item.date}</dd></div>)}</dl>}{model.stages.some((stage) => stage.rules?.length || stage.notice) && <div className="tn-format" id="format"><h3>Формат турнира</h3>{model.stages.filter((stage) => stage.rules?.length || stage.notice).map((stage) => <div key={stage.id}><h4>{stage.title}</h4>{stage.notice && <p>{stage.notice}</p>}{stage.rules?.length > 0 && <ul>{stage.rules.map((rule, index) => <li key={index}>{typeof rule === "string" ? rule : <><strong>{rule.label}: </strong>{rule.value}</>}</li>)}</ul>}</div>)}</div>}<TeamRequest tournament={tournament}/>{renderRewards()}{tournament.support && <p>{tournament.support}</p>}{tournament.sourceNote && <p className="tn-source-note">{tournament.sourceNote}</p>}</section> : active?.stage?.type === "historical_matches" ? <MatchList arena={arena} tournament={tournament} model={model} view={view} changeView={changeView} fixedStage={active.stage} /> : active?.stage ? renderStage(active.stage, String(model.stages.indexOf(active.stage) + 1).padStart(2, "0")) : <p>Информация о турнире появится после публикации.</p>}
          {active?.id === 'info' && tournament.id === 'cs2-lce-november-2026' &&
            <PreparationLink program="first-tournament" discipline={tournament.discipline} source={`/tournaments/${tournament.slug}?section=info`}>
              Провести пробную игру для сотрудников
            </PreparationLink>}
          {active?.id === 'participants' &&
            <PreparationLink program="team-start" discipline={tournament.discipline} source={`/tournaments/${tournament.slug}?section=participants`}>
              Подготовить свой состав к турниру
            </PreparationLink>}
          {['info','results'].includes(active?.id)&&<RelatedStories query={{tournamentId:tournament.id}}/>}
        </div>
      </div>
    </main>
  );
}
