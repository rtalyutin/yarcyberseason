import { UtilityThemeSwitcher } from './ThemedUtilityShell.jsx';
import { useEffect, useState } from 'react';
import { tournaments, catalogSnapshot } from '../data/tournaments/index.js';
import { enabled } from '../api/ycs/transport.js';
import { useCatalog } from '../api/ycs/useCatalog.js';
import { CatalogNotice } from './CatalogNotice.jsx';
import { community } from '../data/community.js';
import { createWebMcpTools } from '../lib/webmcp.js';
import { attachWebMcp } from '../lib/webmcp-registration.js';
import '../webmcp.css';

const buildVersion = __YCS_DATA_VERSION__;
const buildGeneratedAt = __YCS_BUILD_GENERATED_AT__;
const stateLabels = {
  connecting: 'Подключаем инструменты…',
  ready: '6 инструментов доступны для чтения',
  unsupported: 'Этот браузер не поддерживает подключение WebMCP',
  error: 'Не удалось подключить инструменты. Попробуйте обновить страницу.',
  unavailable: 'Для подключения инструментов нужен открытый снимок каталога.',
};

export default function WebMcpPage() {
  const view = useCatalog('/webmcp');
  const snapshot = view.snapshot;
  const dataVersion = snapshot?.revision || buildVersion;
  const [status, setStatus] = useState({ state: 'connecting', count: 0 });
  useEffect(() => {
    const title = document.title;
    document.title = 'Турниры, матчи и команды · WebMCP — ЯрКиберСезон';
    return () => {
      document.title = title;
    };
  }, []);
  useEffect(() => {
    if (enabled && !snapshot) {
      setStatus({ state: view.status === 'loading' ? 'connecting' : 'unavailable', count: 0 });
      return;
    }
    const model = community;
    let attached = true;
    const tools = createWebMcpTools({
      tournaments: [...tournaments],
      community: model,
      dataVersion,
      buildGeneratedAt,
      snapshot,
      current: () =>
        attached &&
        model === community &&
        snapshot === catalogSnapshot &&
        (!snapshot?.selection.nextChange || Date.parse(snapshot.selection.nextChange) > Date.now()),
    });
    const detach = attachWebMcp(document.modelContext, tools, setStatus);
    return () => {
      attached = false;
      detach();
    };
  }, [dataVersion, snapshot, view]);
  return (
    <main className="webmcp-page">
      <a className="season-button" href="/matches">
        Открыть календарь всех турниров
      </a>
      <header className="webmcp-header">
        <a href="/" aria-label="ЯрКиберСезон — главная">
          <img src="/assets/ycs-logo.jpg" alt="YAR CYBER SEASON" width="101" height="46" />
        </a>
        <div className="atlas-utility-header-actions">
          <UtilityThemeSwitcher />
          <a href="/">На сайт ↗</a>
        </div>
      </header>
      <p className="webmcp-eyebrow">ЯРКИБЕРСЕЗОН / WEBMCP</p>
      <h1>
        Турниры.
        <br />
        Матчи. Команды.
      </h1>
      <p className="webmcp-intro">
        Открытые данные ЯКС для работы с ИИ. Здесь доступны те же сведения, что и на страницах сайта:
        расписание, опубликованные результаты и история команд.
      </p>
      {enabled && <CatalogNotice view={view} />}
      <p className={`webmcp-status webmcp-status--${status.state}`} role="status">
        {stateLabels[status.state]}
      </p>
      <div className="webmcp-counts" role="group" aria-label="Содержание этой версии">
        <div>
          <strong>{tournaments.length}</strong>
          <span>турниров</span>
        </div>
        <div>
          <strong>{community.matches.size}</strong>
          <span>матчей</span>
        </div>
        <div>
          <strong>{community.teams.size}</strong>
          <span>команд</span>
        </div>
      </div>
      <section aria-labelledby="webmcp-how">
        <h2 id="webmcp-how">Как пользоваться</h2>
        <p>
          Откройте эту страницу во встроенном браузере совместимого ИИ-клиента и попросите найти нужные
          данные. Например: «Покажи матчи PIVNAYA KEGA в последнем турнире CS2».
        </p>
        <p>
          Держите страницу открытой во время работы с инструментами. Они читают опубликованную версию сайта.
          Неполные даты и неподтверждённые результаты сохраняются как есть.
        </p>
      </section>
      <section aria-labelledby="webmcp-catalog">
        <h2 id="webmcp-catalog">Что можно узнать</h2>
        <div className="webmcp-catalog">
          {[
            [
              'Турниры',
              'Список, даты, правила, регистрация, этапы и итоги.',
              'ycs_list_tournaments · ycs_get_tournament',
            ],
            ['Матчи', 'Участники, статусы, счёт, карты и связи в сетке.', 'ycs_list_matches · ycs_get_match'],
            ['Команды', 'Названия, участия и статистика по дисциплинам.', 'ycs_list_teams · ycs_get_team'],
          ].map(([title, text, names]) => (
            <article key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
              <code>{names}</code>
            </article>
          ))}
        </div>
      </section>
      <footer>
        <span>
          {enabled
            ? 'Только чтение · публичная версия каталога'
            : 'Только чтение · данные из JSON этой сборки'}
        </span>
        <details>
          <summary>Версия данных</summary>
          <code>{dataVersion}</code>
        </details>
      </footer>
    </main>
  );
}
