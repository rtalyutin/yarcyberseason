import { ArrowRight, Check, LinkSimple } from '@phosphor-icons/react';
import { useEffect, useRef, useState } from 'react';
import { InternalLink } from './CommunityLinks.jsx';
import './season-layout.css';

export function SeasonHeading({ eyebrow, title, children, tools }) {
  return (
    <header className="season-title">
      <div>
        <p className="season-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        {children && <p className="season-lead">{children}</p>}
      </div>
      {tools && <div className="season-actions">{tools}</div>}
    </header>
  );
}
export function SeasonLink({ href, children, primary = false, ...props }) {
  return (
    <InternalLink className={'season-button' + (primary ? ' is-primary' : '')} href={href} {...props}>
      {children}
      <ArrowRight aria-hidden="true" />
    </InternalLink>
  );
}
export function CopyLink({ label = 'Скопировать ссылку', getText = () => window.location.href }) {
  const [state, set] = useState(null);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    const text = getText();
    try {
      await navigator.clipboard.writeText(text);
      set(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => set(null), 3500);
    } catch {
      set(text);
    }
  }
  return (
    <div className="season-copy">
      <button className="season-button" type="button" onClick={copy}>
        {state === true ? <Check aria-hidden="true" /> : <LinkSimple aria-hidden="true" />}
        <span aria-live="polite">{state === true ? 'Скопировано' : label}</span>
      </button>
      {typeof state === 'string' && (
        <input
          readOnly
          aria-label="Ссылка для копирования"
          value={state}
          onFocus={(e) => e.target.select()}
        />
      )}
    </div>
  );
}
export function SeasonEmpty({ title, children, actions, alert = false }) {
  return (
    <section className="season-empty" role={alert ? 'alert' : 'status'}>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
      {actions && <div className="season-actions">{actions}</div>}
    </section>
  );
}
export function FilterSelect({ label, value, onChange, options, placeholder, disabled = false }) {
  return (
    <label>
      <span>{label}</span>
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
      >
        <option value="">{placeholder}</option>
        {value && !options.some(([id]) => id === value) && <option value={value}>Недоступно</option>}
        {options.map(([id, text]) => (
          <option key={id} value={id}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}
