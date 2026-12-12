import { useState } from 'react';
import { projectContent, tankPartners } from '../data/project-content.js';
import { groupExample } from '../lib/tanks-format.js';
import { FileText } from '@phosphor-icons/react';
import { InternalLink } from './CommunityLinks.jsx';
import { LfgLink } from './SeasonHome.jsx';
import './mir-tankov-tournament.css';

const assets = '/assets/mir-tankov-3x3';
function RuleReference({ regulation, page, children }) {
  return regulation.url
    ? <a href={regulation.url + '#page=' + page} target="_blank" rel="noopener noreferrer">{children}</a>
    : <span>{children}. Актуальный проект PDF готовится к публикации.</span>;
}

export function TanksRules({ stage, regulation }) {
  const [size, setSize] = useState(10);
  const example = groupExample(size);
  const group = stage.type === 'round_robin';
  return <section className="mt-rules">
    <div><h2>{stage.title}</h2><p>{stage.notice}</p>
      {group ? <>
        <p>За игровой день проводят два тура. На оба отводят до 90 минут вместе с подготовкой и перерывом. Последний тур может пройти отдельно.</p>
        <p>При нечётном числе участников свободная команда получает 0 очков. Капитаны согласуют время по Москве в пределах расписания.</p>
        <p><RuleReference regulation={regulation} page={2}>Расписание и тай-брейки · § 3–4 регламента</RuleReference></p>
      </> : <>
        <p>После поражения в верхней сетке команда переходит в нижнюю. Поражение в нижней сетке означает вылет.</p>
        <p>Победители сеток встречаются в единственном гранд-финале BO7 без дополнительной серии.</p>
        <p>Ничья в BO1 означает переигровку. <RuleReference regulation={regulation} page={3}>Порядок разрешения ничьих в BO3, BO5 и BO7 · стр. 3 регламента</RuleReference></p>
      </>}
    </div>
    <div className="mt-example" role="group" aria-label="Расчёт для выбранного числа команд">
      <label>Пример для группы
        <select value={size} onChange={(e) => setSize(Number(e.target.value))}>
          {Array.from({ length: 9 }, (_, i) => <option value={i + 8} key={i}>{i + 8} команд</option>)}
        </select>
      </label>
      <dl aria-live="polite">
        <div><dt>Кругов</dt><dd>{example.rounds}</dd></div>
        <div><dt>Встреч у каждой команды</dt><dd>{example.meetings}</dd></div>
        <div><dt>Мест в плей-офф</dt><dd>{example.places}</dd></div>
      </dl>
      <p>Без пропусков и тай-брейков. Состав участников ещё не определён.</p>
    </div>
  </section>;
}

function Registration({ tournament }) {
  if (tournament.status !== 'registration_open' || !tournament.primaryAction?.target) return <a className="mt-contact" href={projectContent.contactTelegramUrl}>Уточнить условия</a>;
  return <a className="mt-register" href={tournament.primaryAction.target} target="_blank" rel="noopener noreferrer">{tournament.primaryAction.label}</a>;
}

export function TanksInfo({ tournament }) {
  return <section className="mt-info">
    <div className="mt-intro">
      <div><h2>О турнире</h2><p>{tournament.summary}</p>
        <p>Заявку подаёт капитан. Команда играет онлайн, время московское.</p>
        <div className="mt-jumps"><InternalLink href={'/tournaments/' + tournament.slug + '?section=table'}>Правила группы</InternalLink><InternalLink href={'/tournaments/' + tournament.slug + '?section=playoffs'}>Как выйти в плей-офф</InternalLink></div>
      </div>
      <dl>{tournament.timeline.map(({label, date}) => <div key={label} id={label === 'Формат' ? 'format' : label === 'Время матчей' ? 'schedule' : undefined}><dt>{label}</dt><dd>{date}</dd></div>)}
        <div><dt>Заявка</dt><dd><Registration tournament={tournament} /></dd></div>
        <div><dt>Организатор</dt><dd><a className="mt-contact" href={projectContent.contactTelegramUrl} target="_blank" rel="noopener noreferrer">Написать в Telegram</a></dd></div>
      </dl>
    </div>
    <h3 id="rewards">Призы турнира</h3>
    <div className="mt-rewards">
      <dl><div><dt>1-е место</dt><dd>Три клавиатуры AULA F87 3-in-1</dd></div>
        <div><dt>2-е место</dt><dd>Три игровые мыши AULA AM106</dd></div>
        <div><dt>Участникам</dt><dd>Лицензии Dr.Web. Количество и порядок выдачи организатор объявит отдельно.</dd></div></dl>
      <div className="mt-mvp"><div><small>MVP турнира</small><strong>FragON GLHF<br />2X Rev 2.0</strong><p>Кресло лучшему игроку от FragStore. Методика определения MVP пока в проекте.</p></div><img src={assets + '/chair.webp'} alt="Игровое кресло FragON" /></div>
    </div>
    <h3>Партнёры турнира</h3><div className="mt-partners">{tankPartners.map(({id, name, logoUrl}) => <div key={id}><img src={logoUrl} alt={name} loading="lazy" /></div>)}</div>
  </section>;
}

export function MirTankovTournament({ tournament, regulation, sections, view, changeView, sectionNav, children }) {
  return <main className="mt-tournament" data-tournament={tournament.slug} data-section={view.section}>
    <nav className="mt-crumb" aria-label="Путь к турниру"><InternalLink href="/tournaments">Турниры</InternalLink><span aria-hidden="true">/</span><span aria-current="page">Мир танков · 3×3</span></nav>
    <header className="mt-cover">
      <img className="mt-art" src={assets + '/cover.webp'} alt="" width="1950" height="1361" fetchPriority="high" />
      <div className="mt-cover-copy">
        <div className="mt-brand"><img src={assets + '/game.png'} alt="Мир танков" width="1164" height="243" /><span>{tournament.statusLabel}</span></div>
        <h1>Командный<br />турнир <em>3×3</em></h1>
        <div className="mt-actions"><Registration tournament={tournament} /><LfgLink t={tournament} className="mt-contact"/>{regulation.url
          ? <a href={regulation.url} target="_blank" rel="noopener noreferrer"><FileText aria-hidden="true" />{regulation.label}</a>
          : <span className="mt-pdf-pending"><FileText aria-hidden="true" />{regulation.label} готовится</span>}</div>
      </div>
    </header>
    <dl className="mt-facts">
      <div><dt>Даты турнира</dt><dd>{tournament.dates.display}</dd></div>
      <div><dt>Техника</dt><dd>X уровень</dd></div>
      <div><dt>Аккаунты</dt><dd>Пресс-аккаунты</dd></div>
      <div><dt>Участие</dt><dd>Бесплатное</dd></div>
    </dl>
    <nav ref={sectionNav} className="mt-tabs" aria-label="Разделы турнира">{[...sections].sort((a,b) => Number(b.id === "info") - Number(a.id === "info")).map(section => {
      const params = new URLSearchParams({section: section.id, phase: view.phase});
      if (view.query) params.set('q', view.query);
      return <a key={section.id} href={'/tournaments/' + tournament.slug + '?' + params} aria-current={view.section === section.id ? 'page' : undefined}
        onClick={event => {
          if (event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
          event.preventDefault(); changeView({section: section.id});
        }}>{section.title}{section.count !== undefined && <small>{section.count}</small>}</a>;
    })}</nav>
    <div className="mt-body" key={view.section}>{children}</div>
  </main>;
}
