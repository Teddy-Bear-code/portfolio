function normalizePath(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  return pathname.replace(/\/+$/, '') || '/';
}

export function navigate(to: string) {
  const url = new URL(to, window.location.origin);
  const next = normalizePath(url.pathname) + url.search + url.hash;
  if (window.location.pathname + window.location.search + window.location.hash === next) {
    return;
  }
  window.history.pushState({}, '', next);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

export { normalizePath };
