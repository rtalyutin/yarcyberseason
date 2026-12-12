import { useState, useEffect, useCallback } from 'react';
import { useDesk, collect } from '../api/ycs/desk.js';
import { usePublicResource } from '../api/ycs/public.js';
import { DeskSelect } from './DeskLayout.jsx';
import { gamesOf } from '../lib/career.js';

export const optionsOf = (arr, key = 'id', name = 'title') =>
  Object.fromEntries(arr.map((o) => [o[key], o[name]]));
export const labelsOf = (arr) => Object.fromEntries(arr.map((s) => [s, s]));
export const identityLabel = (p) => p.name + ' · ' + p.id.slice(0, 8);
export const teamNames = (event, games = []) => {
  const rows = new Map();
  for (const m of games) {
    if (m.team1Id && m.team1) rows.set(m.team1Id, m.team1);
    if (m.team2Id && m.team2) rows.set(m.team2Id, m.team2);
  }
  const groups = event?.results?.divisions || [event?.results];
  for (const p of groups.flatMap((r) => r?.placements || [])) if (p.teamId) rows.set(p.teamId, p.team);
  for (const p of event?.participants || []) rows.set(p.teamId, p.displayName);
  return Object.fromEntries([...rows].sort((a, b) => a[1].localeCompare(b[1], 'ru')));
};
export const matchTitle = (m) =>
  [m.team1 || 'Уточняется', m.team2 || 'Уточняется'].join(' — ') +
  ' · ' +
  (m.roundTitle || m.stageTitle) +
  ' · ' +
  m.matchId;
export function useGames(tournamentId) {
  const result = usePublicResource(
    'eventMatches',
    { list: true, field: 'matches', params: { tournamentId } },
    !!tournamentId,
  );
  return { ...result, games: result.data?.matches || [] };
}
export function useQueue({ token, onExpire }, operation, mutation, query = {}) {
  const desk = useDesk(token, onExpire);
  const [data, set] = useState(null);
  const key = JSON.stringify(query);
  const refresh = useCallback(
    (saved = false) =>
      desk.load(
        (read) => collect(read, operation, JSON.parse(key)),
        (value) => set({ key, value }),
        saved,
      ),
    [desk.load, operation, key],
  );
  useEffect(() => {
    refresh();
  }, [refresh]);
  const commit = (payload, info, done) =>
    desk.save(
      mutation,
      {},
      payload,
      (value) => {
        done?.(value);
        refresh(true);
      },
      info,
    );
  const blocked = desk.busy || desk.reading || desk.conflict || key !== data?.key;
  return { desk, data: key === data?.key ? data.value : null, refresh, blocked, commit };
}
export function TextField({ label, value, onChange, required = true, type = 'text', name, ...props }) {
  return (
    <label>
      <span>{label}</span>
      <input
        aria-label={label}
        type={type}
        name={name}
        value={value ?? ''}
        required={required}
        onChange={(e) => onChange(e.target.value)}
        autoComplete="off"
        {...props}
      />
    </label>
  );
}
export function Confirm({ label, value, onChange, required = false, disabled = false }) {
  return (
    <label className="desk-check">
      <input
        type="checkbox"
        checked={!!value}
        onChange={(e) => onChange(e.target.checked)}
        required={required}
        disabled={disabled}
      />
      {label}
    </label>
  );
}
export function EventChoice({ events, value, onChange, label = 'Турнир', placeholder, disabled }) {
  return (
    <DeskSelect
      label={label}
      options={optionsOf(events)}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      disabled={disabled}
    />
  );
}
export function DisciplineChoice({ events, value, onChange, disabled }) {
  return (
    <DeskSelect
      label="Дисциплина"
      options={Object.fromEntries(gamesOf(events))}
      value={value}
      onChange={onChange}
      disabled={disabled}
    />
  );
}
export function DeskNavigation({ items, current, onSelect, disabled }) {
  return (
    <div role="group" aria-label="Режим работы" className="desk-actions desk-space">
      {Object.entries(items).map(([id, label]) => (
        <button
          type="button"
          key={id}
          onClick={() => onSelect(id)}
          disabled={disabled}
          aria-pressed={current === id}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
export function ReviewQueue({ items, selected, choose, disabled, children, empty = 'Записей пока нет.' }) {
  return items.length ? (
    <ul className="desk-list">
      {items.map((row) => (
        <li key={row.id}>
          <button
            type="button"
            disabled={disabled}
            aria-current={row.id === selected ? 'true' : undefined}
            onClick={() => choose(row.id)}
          >
            {children(row)}
          </button>
        </li>
      ))}
    </ul>
  ) : (
    <p>{empty}</p>
  );
}
