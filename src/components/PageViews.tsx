import { useEffect, useState } from 'react';
import { loadPageViews } from '../lib/pageViews';

type PageViewsProps = {
  /** Home page uses `.zh` / `.en` CSS toggles inside `.pg`. */
  bilingual?: boolean;
  className?: string;
};

function formatCount(n: number): string {
  return n.toLocaleString('en-US');
}

/**
 * Footer line for the site-wide view counter.
 * Renders nothing until the API succeeds (local / unbound = hidden).
 */
export function PageViews({ bilingual = false, className }: PageViewsProps) {
  const [views, setViews] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    void loadPageViews().then((n) => {
      if (!cancelled) setViews(n);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (views === null) return null;

  const n = formatCount(views);

  if (bilingual) {
    return (
      <p className={className} aria-live="polite">
        <span className="zh">瀏覽次數 {n}</span>
        <span className="en">Page views {n}</span>
      </p>
    );
  }

  return (
    <p className={className} aria-live="polite">
      瀏覽次數 {n}
    </p>
  );
}
