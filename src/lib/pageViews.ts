/**
 * Shared page-view fetch: one POST per full page load (module singleton).
 * SPA client navigations reuse the same promise and do not double-count.
 * Failures resolve to null so the UI can hide the counter.
 */

export type PageViewsResult = number | null;

let viewsPromise: Promise<PageViewsResult> | null = null;

async function requestPageViews(): Promise<PageViewsResult> {
  try {
    const res = await fetch('/api/views', {
      method: 'POST',
      headers: { Accept: 'application/json' },
      credentials: 'same-origin',
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data: unknown = await res.json();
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
