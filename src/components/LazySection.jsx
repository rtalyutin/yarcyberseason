import { Component, Suspense } from 'react';

// Keep the containing page and contact alternatives usable when a route chunk
// cannot be downloaded. Never retry a write, an intake or a quote on error.
export class LazySection extends Component {
  state = { unavailable: false };
  static getDerivedStateFromError() {
    return { unavailable: true };
  }
  render() {
    const { children, loading, fallback } = this.props;
    if (this.state.unavailable)
      return (
        <div className="ycs-loading-section" role="alert">
          <p>Не удалось открыть раздел. Проверьте подключение и обновите страницу.</p>
          <a href="/">На главную</a>
          {fallback}
        </div>
      );
    return (
      <Suspense
        fallback={
          <p className="ycs-loading-section" role="status">
            {loading}
          </p>
        }
      >
        {children}
      </Suspense>
    );
  }
}
