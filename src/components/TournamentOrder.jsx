import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  EnvelopeSimple,
  PaperPlaneTilt,
  UsersThree,
  Storefront,
  MicrophoneStage,
  GraduationCap,
  Handshake,
  Buildings,
} from '@phosphor-icons/react';
import { flushSync } from 'react-dom';
import { client, quoteEnabled } from '../api/ycs/transport.js';
import {
  availableGames,
  games,
  gameLabel,
  validCount,
  modes,
  sizes,
  broadcasts,
  exclusions,
  services,
  initialOrder,
  selection,
  estimate,
  coverage,
  readOrder,
  orderHref,
  brief,
  outgoing,
  permittedQuote,
  priceLabel,
  priceTerms,
} from '../lib/tournament-order.js';
import { programs } from '../lib/preparation.js';
import { InternalLink } from './CommunityLinks.jsx';
import { PreparationLink } from './PreparationLink.jsx';
import './tournament-order.css';

const icons = {
  staff: UsersThree,
  expo: Buildings,
  mall: Storefront,
  stream: MicrophoneStage,
  training: GraduationCap,
  support: Handshake,
};
function usePrice(choice, ready) {
  // A new selection has a fresh identity, including a return to the same game (A → B → A).
  const code = ready && estimate(choice) ? JSON.stringify(choice) : '';
  const key = useMemo(() => (code ? JSON.parse(code) : null), [code]);
  const [last, remember] = useState(null);
  useEffect(() => {
    if (!key || !quoteEnabled) {
      remember(null);
      return;
    }
    let timer, pending, validUntil;
    function cancel() {
      pending?.abort();
      pending = undefined;
      validUntil = undefined;
      clearTimeout(timer);
    }
    function expire() {
      clearTimeout(timer);
      if (!validUntil) return;
      const remaining = validUntil - Date.now();
      if (remaining <= 0) {
        validUntil = undefined;
        remember({ key, status: 'unavailable' });
      } else timer = setTimeout(expire, Math.min(remaining, 2147483647));
    }
    function suspend() {
      cancel();
      flushSync(() => remember({ key, status: 'unavailable' }));
    }
    async function read() {
      if (document.visibilityState === 'hidden' || pending) return;
      if (navigator.onLine === false) {
        cancel();
        remember({ key, status: 'unavailable' });
        return;
      }
      cancel();
      const request = (pending = new AbortController());
      remember({ key, status: 'pending' });
      try {
        const result = await client.public('quote', {
          body: key,
          signal: AbortSignal.any([request.signal, AbortSignal.timeout(12000)]),
        });
        if (request.signal.aborted) return;
        const price = permittedQuote(result);
        if (!price) {
          remember({ key, status: result?.status === 'individual' ? 'individual' : 'unavailable' });
          return;
        }
        remember({ key, status: 'ready', price });
        validUntil = Date.parse(price.validUntil);
        expire();
      } catch {
        if (!request.signal.aborted) remember({ key, status: 'unavailable' });
      } finally {
        if (pending === request) pending = undefined;
      }
    }
    const resume = (event) => {
      if (event.persisted || event.type === 'online') read();
      else expire();
    };
    const visibility = () => (document.visibilityState === 'hidden' ? suspend() : read());
    // Only the five public choices can be repeated after an outage or page restore.
    // The local note stays in React state and is never part of a price request.
    window.addEventListener('focus', expire);
    window.addEventListener('offline', suspend);
    window.addEventListener('online', resume);
    window.addEventListener('pagehide', suspend);
    window.addEventListener('pageshow', resume);
    document.addEventListener('visibilitychange', visibility);
    read();
    return () => {
      cancel();
      window.removeEventListener('focus', expire);
      window.removeEventListener('offline', suspend);
      window.removeEventListener('online', resume);
      window.removeEventListener('pagehide', suspend);
      window.removeEventListener('pageshow', resume);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [key]);
  if (!quoteEnabled) return { status: 'manual' };
  if (!ready) return { status: 'pending' };
  if (!key) return { status: 'individual' };
  if (last?.key !== key) return { status: 'pending' };
  return last.price && !permittedQuote(last.price) ? { status: 'unavailable' } : last;
}
const amountLabels = {
  pending: 'Уточняем стоимость…',
  unavailable: 'Расчёт временно недоступен',
  individual: 'Нужен индивидуальный расчёт',
  manual: 'Стоимость по запросу',
};
function Packages({ order, update }) {
  return (
    <fieldset className="order-field">
      <legend>Эфир</legend>
      <div className="order-options">
        {Object.entries(broadcasts).map(([id, title]) => (
          <label key={id}>
            <input
              type="radio"
              name="broadcast"
              value={id}
              checked={order.broadcast === id}
              onChange={() => update({ broadcast: id })}
            />
            <span>{title}</span>
          </label>
        ))}
      </div>
      <p>{coverage(order)}</p>
    </fieldset>
  );
}
function GameField({ id, update }) {
  const game = games[id];
  const hidden = game && !Object.hasOwn(availableGames, id);
  const field = useRef();
  const label = useRef();
  const [clipped, setClipped] = useState(false);
  useEffect(() => {
    const select = field.current;
    const text = label.current;
    // The width of a native select includes the arrow. Measure with the actual
    // typeface again when the web font loads or the settings column resizes.
    const measure = () => {
      const css = getComputedStyle(select);
      const padding = parseFloat(css.paddingLeft) + parseFloat(css.paddingRight);
      setClipped(text.offsetWidth + padding + 24 > select.clientWidth);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(select);
    observer.observe(text);
    return () => observer.disconnect();
  }, []);
  const selected = game && !hidden ? gameLabel(game) : '';
  return (
    <div className="order-field">
      {hidden && <p id="order-game-hint">Из ссылки: {gameLabel(game)}. Стоимость уточнит организатор.</p>}
      <label htmlFor="order-game">Игра и формат</label>
      <select
        id="order-game"
        ref={field}
        value={hidden ? '' : id}
        aria-invalid={!game}
        aria-describedby={!game || hidden ? 'order-game-hint' : undefined}
        onChange={(e) => update({ game: e.target.value })}
      >
        {(!game || hidden) && (
          <option value="" disabled>
            {hidden ? 'Выберите другую игру' : 'Выберите игру'}
          </option>
        )}
        {Object.entries(availableGames).map(([code, item]) => (
          <option key={code} value={code}>
            {gameLabel(item)}
          </option>
        ))}
      </select>
      <div className="order-game-measure" aria-hidden="true">
        <span ref={label}>{selected}</span>
      </div>
      {selected && clipped && <p aria-hidden="true">{selected}</p>}
      {!game && (
        <p id="order-game-hint" role="alert">
          Игра из ссылки недоступна. Выберите игру и платформу.
        </p>
      )}
    </div>
  );
}

function Workshop({ order, update, quote, example }) {
  const choice = selection(order),
    volume = estimate(choice),
    game = games[order.game];
  const unit = !game ? 'Количество заявок' : game.roster === 1 ? 'Участников' : 'Команд';
  const countError = !validCount(order.count);
  const priceStatus = quote.price ? priceLabel(quote.price) : amountLabels[quote.status];
  return (
    <>
      {example && (
        <p className="order-origin">
          По примеру турнира «{example.title}»{' '}
          <button type="button" onClick={() => update({ example: '' })}>
            Убрать пример
          </button>
        </p>
      )}
      <div className="order-board">
        <div className="order-settings">
          <GameField id={order.game} update={update} />
          <div className="order-field">
            <label htmlFor="order-count">{unit}</label>
            <div className="order-count">
              <input
                id="order-count"
                type="number"
                min="1"
                step="1"
                placeholder="Число"
                inputMode="numeric"
                value={order.count}
                aria-invalid={countError}
                aria-describedby={countError ? 'order-count-error' : undefined}
                onChange={(e) => update({ count: e.target.value })}
              />
              <div className="order-options">
                {Object.keys(sizes).map((n) => (
                  <button
                    type="button"
                    key={n}
                    aria-pressed={order.count === n}
                    onClick={() => update({ count: n })}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
            {countError && (
              <p id="order-count-error" role="alert">
                Укажите целое число от 1.
              </p>
            )}
          </div>
          <Packages {...{ order, update }} />
        </div>
        <div className="order-stats">
          <div className="order-status" role="status">
            {choice &&
              gameLabel(game) +
                '. ' +
                unit +
                ' — ' +
                order.count +
                '. ' +
                (volume ? priceStatus : 'Нужен индивидуальный сценарий')}
          </div>
          <p className="order-small">
            {game && (
              <>
                <strong>{game.platform}</strong> ·{' '}
              </>
            )}
            {modes[order.mode]}
          </p>
          <h4>{game ? game.title.replace(/ (\d+)$/, '\u00a0$1') : 'Выберите игру'}</h4>
          {!game ? (
            <p>Выберите игру и платформу для расчёта.</p>
          ) : !choice ? (
            <p>Для расчёта укажите количество.</p>
          ) : !volume ? (
            <>
              <h5>Нужен индивидуальный сценарий</h5>
              <p>
                {unit} · {order.count}. Обсудим сетку и стоимость с организатором.
              </p>
            </>
          ) : (
            <>
              <dl>
                {[
                  [game.roster === 1 ? 'Участников' : 'Игроков без запасных', volume.people],
                  ['Матчей', volume.matches],
                  ['Игровых дней', volume.days],
                  ['Дней на площадке', volume.onsiteDays],
                  ['Матчей в эфире', volume.streamed],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              {volume.preliminary && <p className="order-warning">Для 32 заявок сетка предварительная.</p>}
            </>
          )}
          {volume && (
            <div className="order-price">
              <strong>{priceStatus}</strong>
              <small>
                {quote.price
                  ? priceTerms(quote.price)
                  : 'Передайте параметры организатору, чтобы уточнить смету.'}
              </small>
            </div>
          )}
        </div>
      </div>
      <fieldset className="order-format">
        <legend>Где провести турнир</legend>
        <div>
          {Object.entries(modes).map(([id, title]) => {
            const option = choice && estimate({ ...choice, mode: id });
            return (
              <label key={id}>
                <input
                  type="radio"
                  name="mode"
                  value={id}
                  checked={order.mode === id}
                  onChange={() => update({ mode: id })}
                />
                <span>
                  <strong>{title}</strong>
                  <small>
                    {id === 'online'
                      ? 'Все играют удалённо'
                      : id === 'playoffs'
                        ? 'Группы онлайн, финальная часть на площадке'
                        : 'Все этапы на площадке'}
                  </small>
                  <b>{option ? 'Дней на площадке · ' + option.onsiteDays : 'Объём согласуем'}</b>
                  {order.mode === id && <Check weight="bold" aria-hidden="true" />}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <p className="order-footnote">{exclusions}.</p>
    </>
  );
}
function MessagePreview({ message, service }) {
  const preview = useRef();
  const [result, set] = useState(null);
  const links = outgoing(message, service.title + ' · ЯКС');
  const same = result?.text === message;
  const [opened, open] = useState(null);
  async function copy() {
    try {
      await navigator.clipboard.writeText(message);
      set({ text: message, copied: true });
    } catch {
      set({ text: message, copied: false });
      preview.current?.focus();
      preview.current?.select();
    }
  }
  useEffect(() => {
    set(null);
    open(null);
  }, [message]);
  return (
    <section className="order-preview" aria-label="Предпросмотр обращения">
      <h4>Текст для организатора</h4>
      <textarea
        readOnly
        value={message}
        ref={preview}
        rows={Math.min(16, Math.max(5, message.split('\n').length + 2))}
        aria-label="Текст обращения"
        onFocus={(e) => e.target.select()}
      />
      <p>
        Проверьте текст и выберите способ связи. Сообщение отправите сами в Telegram или почтовом приложении.
      </p>
      {links.copy && (
        <p role="status">Для ссылки текст слишком длинный. Скопируйте его целиком перед переходом.</p>
      )}
      <div className="order-exit">
        <button type="button" onClick={copy}>
          {same && result.copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          {same && result.copied ? 'Скопировано' : 'Скопировать'}
        </button>
        <a href={links.telegram} target="_blank" rel="noopener noreferrer" onClick={() => open(message)}>
          <PaperPlaneTilt aria-hidden="true" />
          Открыть Telegram
        </a>
        <a href={links.mail} onClick={() => open(message)}>
          <EnvelopeSimple aria-hidden="true" />
          Написать на почту
        </a>
      </div>
      <div aria-live="polite">
        {same && !result.copied ? (
          <p>Автоматическое копирование недоступно. Текст выделен, скопируйте его вручную.</p>
        ) : (
          opened === message && (
            <p>
              Если приложение не открылось или текст не подставился, скопируйте его и выберите удобный канал.
            </p>
          )
        )}
      </div>
    </section>
  );
}
function RelatedServices({ service }) {
  if (service === 'training')
    return (
      <ul className="order-programs">
        {programs.map((program) => (
          <li key={program.id}>
            <h4>{program.title}</h4>
            <b>{program.scope}</b>
            <p>{program.summary}</p>
            <PreparationLink program={program.id} source="/corporate">
              {program.action}
            </PreparationLink>
          </li>
        ))}
      </ul>
    );
  return (
    <div className="order-partnership">
      <p>
        Выберите событие или дисциплину и расскажите, как хотите поддержать турнир. На странице партнёров
        собраны подтверждённые размещения, показатели с источниками и примеры отчётности.
      </p>
      <InternalLink className="operator-primary" href="/partners">
        Форматы партнёрства <ArrowRight aria-hidden="true" />
      </InternalLink>
    </div>
  );
}
export function TournamentOrder({ examples }) {
  // Match the static markup on hydration, then quote only the order from the URL.
  const [loadedOrder, setOrder] = useState(null);
  const order = loadedOrder ?? initialOrder;
  const [notes, setNotes] = useState({});
  const box = useRef();
  const example = examples.find((t) => t.id === order.example);
  const choice = selection(order);
  const quote = usePrice(choice, loadedOrder !== null);
  const service = services[order.service];
  const note = notes[order.service] || '';
  const message = brief(order, note, quote.price, example);
  const cases = examples.map((t) => t.id).join('/');
  useEffect(() => {
    const sync = () => {
      setOrder(readOrder(location.search, examples));
      if (location.hash === '#order')
        requestAnimationFrame(() => box.current?.scrollIntoView({ block: 'start', behavior: 'instant' }));
    };
    sync();
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
    };
  }, [cases]);
  function update(patch) {
    const value = { ...order, ...patch };
    setOrder(value);
    history[patch.service ? 'pushState' : 'replaceState']({}, '', orderHref(value));
  }
  return (
    <section className="order" id="order" ref={box} aria-labelledby="order-title">
      <header>
        <div>
          <p className="operator-kicker">Услуги ЯКС</p>
          <h2 id="order-title">Заказать турнир</h2>
        </div>
        <p>
          ЯКС организует турнир целиком, арендует необходимую технику и нанимает персонал. Объём работ и смету
          согласуем с вами до старта.
        </p>
      </header>
      <div className="order-services" role="group" aria-label="Услуга">
        {Object.entries(services).map(([id, item]) => {
          const Icon = icons[id];
          return (
            <button
              type="button"
              key={id}
              aria-pressed={order.service === id}
              onClick={() => update({ service: id })}
            >
              <Icon aria-hidden="true" />
              {item.short}
            </button>
          );
        })}
      </div>
      <div className="order-current">
        <h3>{service.title}</h3>
        {service.body ? (
          <>
            <p>{service.body}</p>
            {order.service === 'staff' && <Workshop {...{ order, update, quote, example }} />}
            {order.service === 'stream' && (
              <InternalLink className="operator-link" href="/broadcasts">
                Записи и эфиры ЯКС <ArrowUpRight aria-hidden="true" />
              </InternalLink>
            )}
            <div className="order-message">
              <div>
                <h4>
                  <label htmlFor="order-note">Что важно учесть</label>
                </h4>
                <p>{service.hint}.</p>
                <textarea
                  autoComplete="off"
                  rows={5}
                  id="order-note"
                  value={note}
                  onChange={(e) => setNotes({ ...notes, [order.service]: e.target.value })}
                  placeholder="Пожелания, если есть"
                />
                <p>Текст остаётся в этой вкладке. На сайте ЯКС он не сохраняется.</p>
              </div>
              <MessagePreview message={message} service={service} />
            </div>
          </>
        ) : (
          <RelatedServices service={order.service} />
        )}
      </div>
    </section>
  );
}
