import { useState } from 'react';

const fallback = '/assets/teams/_default.svg';

export function TeamLogo({ team, logo, className = '' }) {
  const [unavailable, setUnavailable] = useState(null);
  const source = logo || team?.logo || fallback;
  const src = unavailable === source ? fallback : source;
  const name = team?.name || team?.title;
  if (unavailable === fallback) {
    return (
      <span className={'team-logo-text ' + className} aria-label={name || 'Без эмблемы'} role="img">
        {name?.slice(0, 2).toLocaleUpperCase('ru-RU') || '—'}
      </span>
    );
  }
  return (
    <img
      className={className}
      src={src}
      alt={name ? 'Эмблема ' + name : ''}
      onError={() => setUnavailable(src)}
    />
  );
}
