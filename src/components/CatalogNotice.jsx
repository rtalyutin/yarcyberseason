import './catalog-notice.css';
import { InternalLink } from './CommunityLinks.jsx';

const time = (value) =>
  new Intl.DateTimeFormat('ru-RU', {
    timeZone: 'Europe/Moscow',
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(new Date(value));
export function CatalogNotice({ view }) {
  if (['legacy', 'current'].includes(view.status)) return null;
  const loading = view.status === 'loading';
  return (
    <aside className="catalog-notice" role="status">
      <span>
        {loading
          ? 'Обновляем календарь.'
          : view.status === 'delayed'
            ? 'Часть результатов обновляется с задержкой.'
            : 'Не удалось обновить календарь.'}
        {view.snapshot && <> Сведения на {time(view.snapshot.generatedAt)} МСК.</>}
      </span>
      {!loading && (
        <button type="button" onClick={() => window.dispatchEvent(new Event('ycs:refresh'))}>
          Обновить
        </button>
      )}
    </aside>
  );
}
export function EmptyCatalog() {
  return (
    <main className="page-intro container">
      <div>
        <p className="eyebrow">ЯрКиберСезон · Ярославль</p>
        <h1>Турниры и матчи</h1>
        <p>Здесь появятся условия участия, расписание и подтверждённые результаты.</p>
        <InternalLink className="button button--primary" href="/tournaments">
          Каталог турниров
        </InternalLink>
        <InternalLink className="button button--secondary" href="/about#requisites">
          Связаться с организатором
        </InternalLink>
      </div>
    </main>
  );
}
