import { lazy, Suspense, useEffect } from 'react';
import { ThemedUtilityShell } from './components/ThemedUtilityShell.jsx';
import { Prototype } from './Prototype.jsx';
import { LazySection } from './components/LazySection.jsx';
const WebMcpPage = lazy(() => import('./components/WebMcpPage.jsx'));
const OrganizerPage = lazy(() => import('./components/OrganizerPage.jsx'));
import { applyPageMetadata } from './lib/page-metadata.js';
const ForMari = lazy(() => import('./components/ForMari.jsx'));
import { normalizePublicPath } from './lib/public-routes.js';
import './atlas.css';

export function App({ initialPath, initialTheme }) {
  const path = normalizePublicPath(
    initialPath ?? (typeof window === 'undefined' ? '/' : window.location.pathname),
  );
  useEffect(() => {
    applyPageMetadata(path);
  }, [path]);
  if (path === '/org' || path === '/orgs')
    return (
      <ThemedUtilityShell>
        <LazySection loading="Загружаем форму входа…">
          <OrganizerPage />
        </LazySection>
      </ThemedUtilityShell>
    );
  if (path === '/webmcp')
    return (
      <ThemedUtilityShell>
        <LazySection loading="Загружаем открытые данные…">
          <WebMcpPage />
        </LazySection>
      </ThemedUtilityShell>
    );
  if (path === '/forMari') {
    return (
      <ThemedUtilityShell>
        <Suspense fallback={<p role="status">Загружаем схему…</p>}>
          <ForMari />
        </Suspense>
      </ThemedUtilityShell>
    );
  }
  return <Prototype initialPath={path} initialTheme={initialTheme} />;
}
