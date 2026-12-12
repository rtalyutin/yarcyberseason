import { useEffect, useId, useRef, useState } from 'react';
import { enabled } from '../api/ycs/transport.js';
import { sections, communityRoute } from '../lib/community-routes.js';
import { List, X, CaretDown } from '@phosphor-icons/react';
import { preparationPath } from '../lib/preparation.js';
import { THEMES } from '../lib/theme.js';
import { SiteSearch } from './SiteSearch.jsx';
import { ThemeSwitcher } from './ThemeSwitcher.jsx';
import { getSiteNavigation } from '../lib/site-navigation.js';
import '../site-header.css';

function ArchiveMenu({ path, follow }) {
  const box = useRef(null);
  const close = () => box.current?.removeAttribute('open');
  useEffect(() => {
    close();
    const outside = (e) => {
      if (!box.current?.contains(e.target)) close();
    };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [path]);
  const active = communityRoute(path)?.path || path;
  return (
    <details
      className="ycs-archive-menu"
      ref={box}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          close();
          box.current.querySelector('summary')?.focus();
        }
      }}
    >
      <summary
        className="ycs-header-link"
        aria-current={active === '/results' || communityRoute(path) ? 'location' : undefined}
      >
        Архив <CaretDown aria-hidden="true" />
      </summary>
      <div>
        {[
          { path: '/results', label: 'Результаты' },
          ...sections,
          { path: preparationPath, label: 'Тренировки' },
        ].map((s) => (
          <a
            key={s.path}
            href={s.path}
            aria-current={active === s.path ? 'page' : undefined}
            onClick={(e) => {
              close();
              follow(e, s.path);
            }}
          >
            {s.label}
          </a>
        ))}
      </div>
    </details>
  );
}

export function SiteHeader({ path, navigate, theme, onThemeChange, fixedTheme = false }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef(null);
  const toggleRef = useRef(null);
  const panelId = useId();
  const currentPath = path.replace(/\/$/, '') || '/';
  const links = getSiteNavigation(currentPath);

  useEffect(() => {
    setMenuOpen(false);
  }, [path]);

  useEffect(() => {
    if (!menuOpen) return;
    const dismiss = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    };
    const outside = (event) => {
      if (!headerRef.current?.contains(event.target)) setMenuOpen(false);
    };
    const desktop = window.matchMedia('(min-width: 1200px)');
    const resize = () => {
      if (desktop.matches) setMenuOpen(false);
    };
    document.addEventListener('keydown', dismiss);
    document.addEventListener('pointerdown', outside);
    desktop.addEventListener('change', resize);
    return () => {
      document.removeEventListener('keydown', dismiss);
      document.removeEventListener('pointerdown', outside);
      desktop.removeEventListener('change', resize);
    };
  }, [menuOpen]);

  const switchTheme = (next, mobile = false) => {
    onThemeChange(next);
    if (mobile) {
      setMenuOpen(false);
      toggleRef.current?.focus({ preventScroll: true });
    } else {
      window.requestAnimationFrame(() =>
        headerRef.current
          ?.querySelector('.ycs-header-theme select, .ycs-header-theme [aria-pressed=true]')
          ?.focus({ preventScroll: true }),
      );
    }
  };
  const follow = (event, href) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setMenuOpen(false);
    navigate(href);
  };
  const homeHref = currentPath === '/corporate' ? '/' : theme === 'corporate' ? '/corporate' : '/';
  const navigation = (mobile = false) =>
    [
      ...links,
      ...(enabled && mobile
        ? [...sections, { path: preparationPath, label: 'Тренировки' }].map((s) => ({
            label: s.label,
            href: s.path,
            active: communityRoute(currentPath)?.path === s.path,
          }))
        : []),
    ].map(({ label, href, active }) =>
      enabled && !mobile && href === '/results' ? (
        <ArchiveMenu key={href} path={currentPath} follow={follow} />
      ) : (
        <a
          key={href}
          href={href}
          className="ycs-header-link"
          aria-current={currentPath === href ? 'page' : active ? 'location' : undefined}
          onClick={(event) => follow(event, href)}
        >
          {label}
        </a>
      ),
    );

  return (
    <header className="ycs-header" ref={headerRef}>
      <a
        className="site-skip-link"
        href="#page-content"
        onClick={(event) => {
          const content = document.getElementById('page-content');
          if (content) {
            event.preventDefault();
            content.focus();
            content.scrollIntoView({ block: 'start' });
          }
        }}
      >
        Перейти к содержимому
      </a>
      <div className="ycs-header-row">
        <a
          className="ycs-header-brand"
          href={homeHref}
          onClick={(event) => follow(event, homeHref)}
          aria-label="YCS — на главную"
        >
          <img src="/assets/ycs-logo.jpg" alt="ЯКС" width="92" height="42" />
          {theme !== 'dota2' ? (
            <strong>ЯрКиберСезон</strong>
          ) : (
            <span>
              YAR CYBER
              <br />
              SEASON
            </span>
          )}
        </a>
        <nav className="ycs-header-desktop" aria-label="Основная навигация">
          {navigation()}
        </nav>
        <a
          className="ycs-header-order"
          href="/corporate#order"
          onClick={(event) => follow(event, '/corporate#order')}
        >
          Заказать турнир
        </a>
        {!fixedTheme && (
          <div className="ycs-header-theme">
            {theme === 'cs2' ? (
              <label className="cs2-theme-choice">
                <span>Тема</span>
                <select
                  aria-label="Выбрать тему"
                  value={theme}
                  onChange={(event) => switchTheme(event.target.value)}
                >
                  {THEMES.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <ThemeSwitcher theme={theme} onChange={switchTheme} />
            )}
          </div>
        )}
        {!fixedTheme && <SiteSearch path={currentPath} navigate={navigate} />}
        <button
          ref={toggleRef}
          className="ycs-header-toggle"
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls={panelId}
          aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
        >
          <span>Меню</span>
          {menuOpen ? <X aria-hidden="true" /> : <List aria-hidden="true" />}
        </button>
      </div>
      <div className="ycs-header-panel" id={panelId} hidden={!menuOpen}>
        <nav className="ycs-header-mobile" aria-label="Мобильная навигация">
          {navigation(true)}
        </nav>
        {!fixedTheme && <ThemeSwitcher theme={theme} onChange={(value) => switchTheme(value, true)} />}
      </div>
    </header>
  );
}
