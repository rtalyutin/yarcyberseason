import { useEffect, useRef, useState, useId } from 'react';
import { MagnifyingGlass, X } from '@phosphor-icons/react';
import { tournaments } from '../data/tournaments/index.js';
import { community } from '../data/community.js';
import { searchPublic } from '../lib/site-search.js';

export function SiteSearch({ navigate, path }) {
  const dialog = useRef(null),
    input = useRef(null),
    button = useRef(null),
    previous = useRef(null);
  const [query, edit] = useState(''),
    [active, setActive] = useState(false);
  const heading = useId();
  const show = () => {
    if (!dialog.current?.showModal || document.querySelector('dialog[open]')) return;
    previous.current = document.activeElement === document.body ? button.current : document.activeElement;
    setActive(true);
    dialog.current.showModal();
    input.current?.focus();
  };
  useEffect(() => {
    if (dialog.current?.open) dialog.current.close();
    const shortcut = (event) => {
      if (
        event.defaultPrevented ||
        event.repeat ||
        event.isComposing ||
        event.altKey ||
        event.shiftKey ||
        document.querySelector('dialog[open]')
      )
        return;
      if (event.target?.closest?.('input, textarea, select, [contenteditable], [role=textbox]')) return;
      if (
        (event.key === '/' && !event.metaKey && !event.ctrlKey) ||
        ((event.ctrlKey || event.metaKey) && event.code === 'KeyK')
      ) {
        event.preventDefault();
        show();
      }
    };
    document.addEventListener('keydown', shortcut);
    return () => document.removeEventListener('keydown', shortcut);
  }, [path]);
  const results = active ? searchPublic(query, tournaments, community) : { items: [], count: 0 };
  const go = (href) => {
    previous.current = null;
    dialog.current.close();
    navigate(href);
    window.requestAnimationFrame(() =>
      document.querySelector('#page-content')?.focus({ preventScroll: true }),
    );
  };
  const reset = () => {
    setActive(false);
    edit('');
    if (previous.current?.isConnected) previous.current.focus({ preventScroll: true });
    previous.current = null;
  };
  return (
    <>
      <button
        type="button"
        className="ycs-search-button"
        ref={button}
        aria-label="Поиск по сайту"
        aria-haspopup="dialog"
        aria-keyshortcuts="Control+k Meta+k /"
        title="Поиск по сайту (Ctrl + K)"
        onClick={show}
      >
        <MagnifyingGlass aria-hidden="true" size={22} weight="bold" />
      </button>
      <dialog
        ref={dialog}
        className="ycs-search"
        aria-labelledby={heading}
        onClose={reset}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current.close();
        }}
      >
        <div
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault();
              e.stopPropagation();
              dialog.current.close();
              return;
            }
            if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return;
            const items = [input.current, ...dialog.current.querySelectorAll('li a')];
            const index = items.indexOf(e.target);
            if (index === -1) return;
            e.preventDefault();
            items[(index + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus();
          }}
        >
          <div className="ycs-search-heading">
            <h2 id={heading}>Поиск по сайту</h2>
            <button type="button" onClick={() => dialog.current.close()} aria-label="Закрыть поиск">
              <X size={21} />
            </button>
          </div>
          <label>
            Турнир, команда или матч
            <input
              ref={input}
              type="search"
              autoComplete="off"
              maxLength={100}
              value={query}
              onChange={(e) => edit(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && results.items[0] && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  go(results.items[0].href);
                }
              }}
            />
          </label>
          <p role="status">
            {!query
              ? 'Турниры'
              : results.count
                ? 'Найдено ' +
                  results.count +
                  (results.count > results.items.length
                    ? ' · Уточните запрос, чтобы увидеть остальные результаты'
                    : '')
                : 'Совпадений нет. Попробуйте другое название.'}
          </p>
          <ul>
            {results.items.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={(e) => {
                    if (e.button || e.ctrlKey || e.shiftKey || e.metaKey || e.altKey) return;
                    e.preventDefault();
                    go(item.href);
                  }}
                >
                  <strong>{item.name}</strong>
                  <span>{item.detail}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </>
  );
}
