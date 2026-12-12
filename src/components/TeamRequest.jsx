import { useState, useRef, useEffect } from 'react';
import { ArrowUpRight, LockKey, CheckCircle } from '@phosphor-icons/react';
import { projectContent } from '../data/project-content.js';
import { client, requestId } from '../api/ycs/transport.js';
import { registrationLink } from '../lib/home-season.js';
import { blankRequest, checkRequest, contactLabels, checkedSubmission } from '../lib/team-request.js';
import { infoHref } from './SeasonHome.jsx';
import { InternalLink } from './CommunityLinks.jsx';
import './team-request.css';

export function RequestFields({ form, set, kind, terms, errors, correction = false }) {
  const captain = kind === 'captain';
  const channel = form.channel || terms.contacts[0];
  const field = (name, label, attrs = {}, options) => {
    const error = errors[name],
      id = 'request-' + name;
    const props = {
      ...attrs,
      id,
      value: name === 'channel' ? channel : form[name],
      required: true,
      autoComplete: 'off',
      onChange: (e) => set(name, e.target.value),
      'aria-invalid': !!error,
      'aria-describedby': error ? id + '-error' : undefined,
    };
    return (
      <div className="req-field">
        <label htmlFor={id}>{label}</label>
        {options ? (
          <select {...props}>
            {options.map((value) => (
              <option key={value} value={value}>
                {contactLabels[value]}
              </option>
            ))}
          </select>
        ) : (
          <input {...props} />
        )}
        {error && (
          <span className="req-error" id={id + '-error'}>
            {error}
          </span>
        )}
      </div>
    );
  };
  const confirmation = (name, text) => (
    <div className="req-confirm">
      <label>
        <input
          id={'request-' + name}
          type="checkbox"
          checked={form[name]}
          onChange={(event) => set(name, event.target.checked)}
          required
          aria-invalid={!!errors[name]}
          aria-describedby={errors[name] ? 'request-' + name + '-error' : undefined}
        />
        <span>{text}</span>
      </label>
      {errors[name] && (
        <span className="req-error" id={'request-' + name + '-error'}>
          {errors[name]}
        </span>
      )}
    </div>
  );
  return (
    <>
      <div className="req-fields">
        {captain && field('team', 'Название команды')}
        {field('nick', captain ? 'Ник капитана' : 'Игровой ник')}
        {field('channel', 'Способ связи', {}, terms.contacts)}
        {field('contact', channel === 'email' ? 'Ваша почта' : 'Ваш Telegram', {
          inputMode: channel === 'email' ? 'email' : 'text',
          placeholder: channel === 'telegram' ? '@username' : 'name@example.org',
          spellCheck: false,
        })}
        {captain &&
          field('places', 'Сколько мест нужно заполнить', {
            type: 'number',
            inputMode: 'numeric',
            min: 1,
            max: terms.capacity - 1,
          })}
        {field('availability', 'Время игры по Москве', { placeholder: 'Например, по будням после 19 ч' })}
        {field('role', captain ? 'Нужные роли' : 'Роль или пожелание')}
      </div>
      {!correction && (
        <>
          {confirmation('termsAccepted', 'Я ознакомился с условиями турнира и подбора.')}
          {confirmation('consent', terms.consent)}
        </>
      )}
    </>
  );
}
function Support() {
  return (
    <p>
      Для исправления или отзыва обращения{' '}
      <a href={projectContent.contactTelegramUrl} target="_blank" rel="noopener noreferrer">
        напишите организатору в Telegram
      </a>{' '}
      и укажите номер. Организатор проверит обращение.
    </p>
  );
}
const failure = {
  intake_disabled: 'Подбор пока недоступен. Свяжитесь с организатором.',
  data_approval_required: 'Онлайн-приём пока недоступен. Свяжитесь с организатором.',
  intake_closed: 'Приём закрыт. Новая заявка не записана.',
  source_changed: 'Условия изменились. Прочитайте новую редакцию и снова подтвердите согласие.',
  invalid_capacity: 'Число свободных мест не соответствует формату турнира.',
  contact_denied: 'Выберите другой способ связи.',
  invalid_body: 'Проверьте все поля и формат контакта.',
  too_many_requests: 'Слишком много попыток. Подождите и повторите отправку.',
  receipt_expired: 'Срок повтора истёк. Уточните результат у организатора.',
  body_too_large: 'Текст слишком длинный. Сократите описание роли или времени.',
  not_found: 'Турнир недоступен. Свяжитесь с организатором.',
};
export function TeamRequest({ tournament: t }) {
  const terms = t.capabilities?.lfg;
  const [kind, choose] = useState(null);
  const [form, setForm] = useState(blankRequest);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState('');
  const [receipt, save] = useState(null);
  const [busy, wait] = useState(false);
  const [retry, setRetry] = useState(null);
  const [invalid, setInvalid] = useState(null);
  const controller = useRef(null),
    section = useRef(null),
    previousTerms = useRef(null),
    result = useRef(null);
  const direct = registrationLink(t);
  const available = terms && terms.revision !== invalid;
  useEffect(() => {
    function read() {
      const value = new URLSearchParams(window.location.search).get('lfg');
      choose(['player', 'captain'].includes(value) ? value : null);
    }
    read();
    window.addEventListener('popstate', read);
    window.addEventListener('hashchange', read);
    return () => {
      window.removeEventListener('popstate', read);
      window.removeEventListener('hashchange', read);
      controller.current?.abort();
    };
  }, []);
  useEffect(() => {
    if (previousTerms.current && terms && previousTerms.current !== terms.revision) {
      setForm((f) => ({ ...f, consent: false, termsAccepted: false, channel: '', contact: '' }));
      setNotice(failure.source_changed);
    }
    if (terms) previousTerms.current = terms.revision;
  }, [terms?.revision]);
  useEffect(() => {
    if (!kind) return;
    const id = requestAnimationFrame(() =>
      section.current?.scrollIntoView({ block: 'start', behavior: 'instant' }),
    );
    return () => cancelAnimationFrame(id);
  }, [kind, Boolean(terms)]);
  useEffect(() => {
    if (receipt || notice) result.current?.focus({ preventScroll: true });
    result.current?.scrollIntoView({ block: 'center', behavior: 'instant' });
  }, [receipt, notice]);
  if (!terms && !kind && !receipt && !retry && !busy) return null;
  const edit = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: null }));
    setNotice('');
  };
  function select(type) {
    if (busy || retry) return;
    choose(type);
    setErrors({});
    setNotice('');
    setForm(blankRequest());
    window.history.pushState({}, '', infoHref(t) + '&lfg=' + type + '#team-request');
  }
  async function send(input) {
    if (controller.current) return;
    wait(true);
    setNotice('');
    const connection = (controller.current = new AbortController());
    try {
      const answer = await client.public('applyForTeam', {
        body: input,
        signal: AbortSignal.any([connection.signal, AbortSignal.timeout(15000)]),
      });
      if (!/^[a-f0-9]{32}$/.test(answer?.receipt)) throw Error('missing_receipt');
      if (connection.signal.aborted) return;
      save(answer.receipt);
      setRetry(null);
      setForm(blankRequest());
      setErrors({});
    } catch (error) {
      if (connection.signal.aborted) return;
      const uncertain =
        !error.status || (error.status >= 500 && !failure[error.code]) || error.status === 429;
      if (uncertain) setRetry(input);
      else setRetry(null);
      if (['source_changed', 'intake_closed', 'not_found'].includes(error.code)) {
        setInvalid(input.termsRevision);
        window.dispatchEvent(new Event('ycs:refresh'));
      }
      setNotice(
        failure[error.code] ||
          (uncertain
            ? 'Ответ не получен. Проверьте результат повторной отправкой этого же обращения.'
            : 'Отправка недоступна. Свяжитесь с организатором.'),
      );
    } finally {
      if (controller.current === connection) {
        controller.current = null;
        wait(false);
      }
    }
  }
  function submit(event) {
    event.preventDefault();
    if (!available || !kind || busy || retry) return;
    const problems = checkRequest(form, kind, terms);
    setErrors(problems);
    const first = Object.keys(problems)[0];
    if (first) {
      document.getElementById('request-' + first)?.focus();
      return;
    }
    send({ requestId: requestId(), ...checkedSubmission(form, kind, t.id, terms) });
  }
  const register = direct && (
    <a className="season-button" target="_blank" rel="noopener noreferrer" href={direct}>
      Команда собрана · к регистрации <ArrowUpRight aria-hidden="true" />
    </a>
  );
  const reset = () => {
    save(null);
    setRetry(null);
    choose(null);
    setForm(blankRequest());
    setNotice('');
    setErrors({});
    history.replaceState({}, '', infoHref(t));
    section.current?.focus();
  };
  return (
    <section
      className="team-request"
      id="team-request"
      ref={section}
      tabIndex={-1}
      aria-labelledby="team-request-title"
    >
      <div className="req-intro">
        <span className="req-eyebrow">
          <LockKey aria-hidden="true" /> Только для организатора
        </span>
        <h2 id="team-request-title">{receipt ? 'Обращение записано' : 'Подбор команды'}</h2>
        {receipt ? (
          <div ref={result} tabIndex={-1} role="status" className="req-receipt">
            <CheckCircle aria-hidden="true" /> Сохраните номер <strong>{receipt}</strong>
          </div>
        ) : null}
        <p>
          <strong>{t.title}</strong> · {t.dates?.display || 'Даты уточняются'}
        </p>
        <p>
          {[t.format, terms ? 'Состав до ' + terms.capacity + ' человек' : null, t.participation, terms?.age]
            .filter(Boolean)
            .join(' · ')}
        </p>
        <p>
          Организатор ЯКС поможет найти сокомандников и свяжется с вами лично. Подбор не гарантирует место или
          допуск. Готовую команду регистрирует капитан отдельно.
        </p>
        <Support />
        {terms && (
          <p>
            <a href={terms.policyUrl} target="_blank" rel="noopener noreferrer">
              Политика обработки данных ЯКС
            </a>{' '}
            ·{' '}
            {terms.until
              ? 'Приём до ' +
                new Date(terms.until).toLocaleString('ru-RU', { timeZone: 'Europe/Moscow' }) +
                ' МСК'
              : 'До закрытия организатором'}
          </p>
        )}
      </div>
      {notice && (
        <p ref={result} className="req-error" role="alert" tabIndex={-1}>
          {notice}
        </p>
      )}
      {retry && !receipt && (
        <button
          type="button"
          disabled={busy}
          className="season-button is-primary"
          onClick={() => send(retry)}
        >
          Повторить отправку
        </button>
      )}
      {!receipt && available && (
        <div className="season-actions" role="group" aria-label="Тип обращения">
          {[
            ['player', 'Ищу команду'],
            ['captain', 'Ищем игрока'],
          ].map(([value, label]) => (
            <button
              type="button"
              className={'season-button' + (kind === value ? ' is-primary' : '')}
              key={value}
              disabled={busy || !!retry}
              aria-pressed={kind === value}
              onClick={() => {
                if (value !== kind) select(value);
              }}
            >
              {label}
            </button>
          ))}
          {register}
        </div>
      )}
      {!available && !receipt && !notice && (
        <p role="status">Приём обращений сейчас недоступен. Уточните условия у организатора.</p>
      )}
      {!receipt && kind && available && (
        <form autoComplete="off" noValidate onSubmit={submit}>
          <p>Заполните все поля. Укажите только свой контакт. Не добавляйте документы и телефоны.</p>
          {Object.values(errors).some(Boolean) && (
            <div className="req-error" role="alert">
              <strong>Проверьте поля</strong>
              <ul>
                {Object.entries(errors)
                  .filter(([, v]) => v)
                  .map(([field, message]) => (
                    <li key={field}>
                      <button
                        type="button"
                        onClick={() => document.getElementById('request-' + field)?.focus()}
                      >
                        {message}
                      </button>
                    </li>
                  ))}
              </ul>
            </div>
          )}
          <fieldset disabled={busy || !!retry}>
            <legend>{kind === 'player' ? 'Заявка игрока' : 'Заявка капитана'}</legend>
            <RequestFields {...{ form, set: edit, kind, terms, errors }} />
            {!retry && (
              <button className="season-button is-primary" type="submit">
                {busy ? 'Проверяем запись…' : 'Отправить организатору'}
              </button>
            )}
          </fieldset>
        </form>
      )}
      <div className="season-actions">
        {(receipt || !available) && register}
        {(kind || receipt) && (
          <button type="button" className="season-button" disabled={busy} onClick={reset}>
            {receipt ? 'Вернуться к условиям' : 'Закрыть и очистить поля'}
          </button>
        )}
        {!kind && !receipt && <InternalLink href={infoHref(t)}>Условия турнира</InternalLink>}
      </div>
    </section>
  );
}
