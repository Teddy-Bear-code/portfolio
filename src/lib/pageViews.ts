/**
 * Shared page-view fetch: at most one counted POST per browser per UTC day.
 * Same-day revisits (and SPA remounts) use GET so the edge-cached total is
 * enough. Failures resolve to null so the UI can hide the counter.
 */

export type PageViewsResult = number | null;

const STORAGE_KEY = 'teddylee.views.day';
const COOKIE_NAME = 'teddylee_views_day';

let viewsPromise: Promise<PageViewsResult> | null = null;

function utcDay(d = new Date()): string {
  return d.toISOString().slice(0, 10);
}

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(
    new RegExp(`(?:^|;\\s*)${name}=([^;]+)`),
  );
  return match ? decodeURIComponent(match[1]) : null;
}

function writeCookie(name: string, value: string): void {
  if (typeof document === 'undefined') return;
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=86400; SameSite=Lax`;
}

function alreadyCountedToday(): boolean {
  const today = utcDay();
  try {
    if (typeof localStorage !== 'undefined') {
      if (localStorage.getItem(STORAGE_KEY) === today) return true;
    }
  } catch {
    // private mode / blocked storage
  }
  return readCookie(COOKIE_NAME) === today;
}

function markCountedToday(): void {
  const today = utcDay();
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, today);
    }
  } catch {
    // ignore
  }
  writeCookie(COOKIE_NAME, today);
}

function parseViews(data: unknown): PageViewsResult {
  if (
    typeof data === 'object' &&
    data !== null &&
    'views' in data &&
    typeof (data as { views: unknown }).views === 'number' &&
    Number.isFinite((data as { views: number }).views)
  ) {
    return Math.max(0, Math.floor((data as { views: number }).views));
  }
  return null;
}

async function requestPageViews(): Promise<PageViewsResult> {
  try {
    const shouldCount = !alreadyCountedToday();
    const res = await fetch('/api/views', {
      method: shouldCount ? 'POST' : 'GET',
      headers: { Accept: 'application/json' },
      credentials: 'same-origin',
      // GET may use the edge/browser cache (~60s); POST must not.
      cache: shouldCount ? 'no-store' : 'default',
    });
    if (!res.ok) return null;
    const data: unknown = await res.json();
    const views = parseViews(data);
    if (views === null) return null;

    if (
      shouldCount &&
      typeof data === 'object' &&
      data !== null &&
      'counted' in data &&
      (data as { counted: unknown }).counted === true
    ) {
      markCountedToday();
    } else if (!shouldCount) {
      // Keep flags in sync even when we only GETted.
      markCountedToday();
    }

    return views;
  } catch {
    return null;
  }
}

/** Returns a shared promise; safe to call from multiple mounted components. */
export function loadPageViews(): Promise<PageViewsResult> {
  if (!viewsPromise) {
    viewsPromise = requestPageViews();
  }
  return viewsPromise;
}
