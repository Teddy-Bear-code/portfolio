-- Page-view counter for teddylee.pages.dev (D1).
-- Apply once after creating the database, e.g.:
--   npx wrangler d1 execute teddylee-page-views --remote --file=./migrations/0001_create_page_views.sql
-- Or via the Cloudflare API / Dashboard SQL editor.

CREATE TABLE IF NOT EXISTS page_views (
  id TEXT PRIMARY KEY NOT NULL,
  n INTEGER NOT NULL DEFAULT 0 CHECK (n >= 0)
);

-- Optional one-time seed (uncomment and adjust, or use the VIEWS_SEED env var instead):
-- INSERT OR IGNORE INTO page_views (id, n) VALUES ('site', 120);
