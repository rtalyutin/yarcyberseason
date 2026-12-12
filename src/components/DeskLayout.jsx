import { useEffect, useRef } from 'react';
import './desk.css';

export function DeskLayout({ title, subtitle, desk, onRefresh, children, tools }) {
  const alert = useRef();
  useEffect(() => {
    if (desk.error) alert.current?.focus();
  }, [desk.error]);
  return (
    <section className="desk">
      <div className="orgs-title">
        <div>
          <p className="orgs-eyebrow">Рабочий раздел</p>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
        <div className="desk-actions">
          {tools}
          {onRefresh && (
            <button type="button" disabled={desk.busy || desk.reading} onClick={onRefresh}>
              Обновить
            </button>
          )}
        </div>
      </div>
      {desk.error && (
        <p ref={alert} tabIndex={-1} role="alert" className="orgs-error">
          {desk.error}
        </p>
      )}
      <div role="status" className="desk-status">
        {desk.busy ? 'Сохраняем…' : desk.reading ? 'Обновляем…' : desk.info}
      </div>
      {children}
    </section>
  );
}
export function DeskSelect({ label, value, onChange, options, placeholder, disabled = false }) {
  return (
    <label>
      <span>{label}</span>
      <select
        aria-label={label}
        disabled={disabled}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {placeholder != null && <option value="">{placeholder}</option>}
        {value && !Object.hasOwn(options, value) && <option value={value}>Недоступно · {value}</option>}
        {Object.entries(options).map(([id, name]) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>
    </label>
  );
}
export const moscowTime = (value) =>
  value
    ? new Date(value).toLocaleString('ru-RU', {
        timeZone: 'Europe/Moscow',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }) + ' МСК'
    : 'Время уточняется';
