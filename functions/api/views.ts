/**
 * Site-wide page-view counter for Cloudflare Pages.
 *
 * Binding (D1): `DB`
 * Optional env var: `VIEWS_SEED` — used only when the `page_views` row is
 * missing (e.g. seed from Web Analytics ~120). Not a hard-coded client value.
 *
 * POST /api/views — increment once and return `{ views: number }`
 * GET  /api/views — read current total without incrementing
 */

const COUNTER_ID = 'site';

type D1PreparedStatement = {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<unknown>;
};

type D1Database = {
  prepare(query: string): D1PreparedStatement;
};

type Env = {
  DB?: D1Database;
  VIEWS_SEED?: string;
};

type PagesContext = {
  request: Request;
  env: Env;
};

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function parseSeed(seed: string | undefined): number {
  if (seed === undefined || seed === '') return 0;
  const n = Number.parseInt(seed, 10);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

function asCount(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value) && value >= 0) {
    return Math.floor(value);
  }
  if (typeof value === 'bigint' && value >= 0n) {
    return Number(value);
  }
  return null;
}

async function readTotal(env: Env): Promise<number | null> {
  if (!env.DB) return null;
  const row = await env.DB.prepare(
    'SELECT n FROM page_views WHERE id = ?',
  )
    .bind(COUNTER_ID)
    .first<{ n: number }>();

  if (row) {
    return asCount(row.n) ?? 0;
  }
  return parseSeed(env.VIEWS_SEED);
}

/**
 * Ensure the singleton row exists, then atomically increment.
 * INSERT OR IGNORE + UPDATE … RETURNING is safe under concurrent first hits.
 */
async function incrementTotal(env: Env): Promise<number | null> {
  if (!env.DB) return null;

  await env.DB.prepare(
    'INSERT OR IGNORE INTO page_views (id, n) VALUES (?, ?)',
  )
    .bind(COUNTER_ID, parseSeed(env.VIEWS_SEED))
    .run();

  const row = await env.DB.prepare(
    'UPDATE page_views SET n = n + 1 WHERE id = ? RETURNING n',
  )
    .bind(COUNTER_ID)
    .first<{ n: number }>();

  return row ? asCount(row.n) : null;
}

/** Cheap bot / prefetch filters — skip increment, still allow a read. */
function shouldSkipIncrement(request: Request): boolean {
  const purpose =
    request.headers.get('Purpose') ||
    request.headers.get('Sec-Purpose') ||
    '';
  if (/prefetch|prerender/i.test(purpose)) return true;

  const ua = request.headers.get('User-Agent') || '';
  if (!ua.trim()) return true;

  return /bot|crawler|spider|slurp|bingpreview|facebookexternalhit|embedly|quora link preview|outbrain|vkshare|w3c_validator|whatsapp|telegram|discord|preview|headless|phantomjs|selenium|puppeteer|playwright|curl\/|wget\/|python-requests|go-http-client|httpclient|scrapy/i.test(
    ua,
  );
}

export async function onRequestGet(context: PagesContext): Promise<Response> {
  try {
    const views = await readTotal(context.env);
    if (views === null) {
      return json({ error: 'unavailable' }, 503);
    }
    return json({ views });
  } catch {
    return json({ error: 'unavailable' }, 503);
  }
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  try {
    if (!context.env.DB) {
      return json({ error: 'unavailable' }, 503);
    }

    if (shouldSkipIncrement(context.request)) {
      const views = await readTotal(context.env);
      if (views === null) return json({ error: 'unavailable' }, 503);
      return json({ views, counted: false });
    }

    const views = await incrementTotal(context.env);
    if (views === null) return json({ error: 'unavailable' }, 503);
    return json({ views, counted: true });
  } catch {
    return json({ error: 'unavailable' }, 503);
  }
}
