import { FileText } from '@phosphor-icons/react';
import { InternalLink } from './CommunityLinks.jsx';
import './mir-tankov-tournament.css';

const assets = '/assets/mir-tankov-3x3';
const partners = [
  ['aula', 'AULA'], ['drweb', 'Dr.Web'], ['fragstore', 'FragStore'],
  ['curling', 'Ярославский кёрлинг-клуб'], ['ministry', 'Министерство спорта Ярославской области'],
];

function Registration({ tournament }) {
  return <a className="mt-register" href={tournament.primaryAction.target} target="_blank" rel="noopener noreferrer">{tournament.primaryAction.label}</a>;
}

export function TanksInfo({ tournament, regulation }) {
  return <section className="mt-info">
    <div className="mt-intro">
      <div><h2>О турнире</h2><p>{tournament.summary}</p></div>
      <dl>{tournament.timeline.map(({label, date}) => <div key={label}><dt>{label}</dt><dd>{date}</dd></div>)}
        <div><dt>Заявка</dt><dd><Registration tournament={tournament} /></dd></div>
        <div><dt>Организатор</dt><dd><a className="mt-contact" href="https://t.me/evieer" target="_blank" rel="noopener noreferrer">Написать в Telegram</a></dd></div>
      </dl>
    </div>
    <details className="mt-rules-detail">
      <summary>Как выбирают карты и стороны</summary>
      <p>В группе жребий определяет команды А и Б. Каждая по очереди исключает одну карту из пяти. Затем А выбирает карту первого боя, Б — второго. Оставшуюся карту играют, если нужен третий бой.</p>
      <p>В плей-офф порядок карт объявляет судья. В BO5 каждую карту используют один раз, в гранд-финале BO7 возможны повторы. Стартовые позиции первого боя определяют отдельным онлайн-броском монеты, затем стороны меняются после каждого боя.</p>
    </details>
    <h3>Призы турнира</h3>
    <div className="mt-rewards">
      <dl><div><dt>1-е место</dt><dd>Три клавиатуры AULA F87 3-in-1</dd></div>
        <div><dt>2-е место</dt><dd>Три игровые мыши AULA AM106</dd></div>
        <div><dt>Участникам</dt><dd>Лицензии Dr.Web. Количество и порядок выдачи организатор объявит отдельно.</dd></div></dl>
      <div className="mt-mvp"><div><small>MVP турнира</small><strong>FragON GLHF<br />2X Rev 2.0</strong><p>Кресло лучшему игроку от FragStore. Доставка по России.</p></div><img src={assets + '/chair.webp'} alt="Игровое кресло FragON" /></div>
    </div>
    <details className="mt-rules-detail">
      <summary>Как определяют MVP</summary>
      <p>ЯКС учитывает статистику командных боёв по API. В предложенной методике сравнивают средние баллы за бой среди игроков, сыгравших не менее половины боёв своей команды. Баллы дают за урон, помощь союзникам, захват и защиту базы, а также за победу в бою.</p>
      <p>ЯКС утвердит методику до первого матча. <a className="mt-contact" href={regulation.url + '#page=6'} target="_blank" rel="noopener noreferrer">Формула и пример расчёта в регламенте</a></p>
    </details>
    <h3>Партнёры турнира</h3><div className="mt-partners">{partners.map(([key, name]) => <div key={key}><img src={assets + '/' + key + '.png'} alt={name} loading="lazy" /></div>)}</div>
  </section>;
}

export function TanksSectionPreview({ section, tournament }) {
  const stage = section.stage;
  return <section className="mt-section-preview">
    <h2>{section.title}</h2>
    {section.id === 'matches' && <><p>{tournament.matchdayNotice}</p><p className="mt-empty">Расписание ещё не опубликовано. ЯКС сообщит пары, игровые дни и матчи трансляции.</p></>}
    {section.id === 'participants' && <><p>Капитан регистрирует трёх основных игроков и одного запасного. Игроку должно быть больше 14 лет на день начала турнира. Замены разрешены между сериями.</p><p className="mt-empty">Составы появятся после подтверждения заявок организатором.</p></>}
    {stage && <p>{stage.notice}</p>}
    {stage?.sortRules && <><h3>Как определяют места</h3><ol>{stage.sortRules.map(rule => <li key={rule}>{rule}</li>)}</ol></>}
    {stage?.formatNotes && <table>
      <caption>Выход из группы</caption>
      <thead><tr><th scope="col">Участников в группе</th><th scope="col">Мест в плей-офф</th></tr></thead>
      <tbody>{stage.formatNotes.map(({label, value}) => <tr key={label}><th scope="row">{label}</th><td>{value}</td></tr>)}</tbody>
    </table>}
  </section>;
}

export function MirTankovTournament({ tournament, regulation, sections, view, changeView, sectionNav, children }) {
  return <main className="mt-tournament" data-tournament={tournament.slug}>
    <nav className="mt-crumb" aria-label="Путь к турниру"><InternalLink href="/tournaments">Турниры</InternalLink><span aria-hidden="true">/</span><span aria-current="page">Мир танков · 3×3</span></nav>
    <header className="mt-cover">
      <img className="mt-art" src={assets + '/cover.webp'} alt="" width="1950" height="1361" fetchPriority="high" />
      <div className="mt-cover-copy">
        <div className="mt-brand"><img src={assets + '/game.png'} alt="Мир танков" width="1164" height="243" /><span>{tournament.statusLabel}</span></div>
        <h1>Командный<br />турнир <em>3×3</em></h1>
        <div className="mt-actions"><Registration tournament={tournament} /><a href={regulation.url} target="_blank" rel="noopener noreferrer"><FileText aria-hidden="true" />{regulation.label}</a></div>
      </div>
    </header>
    <dl className="mt-facts">
      <div><dt>Даты турнира</dt><dd>{tournament.dates.display}</dd></div>
      <div><dt>Техника</dt><dd>X уровень</dd></div>
      <div><dt>Аккаунты</dt><dd>Пресс-аккаунты</dd></div>
      <div><dt>Участие</dt><dd>Бесплатное</dd></div>
    </dl>
    <nav ref={sectionNav} className="mt-tabs" aria-label="Разделы турнира">{sections.map(section => {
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
