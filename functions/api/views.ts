/**
 * Site-wide page-view counter for Cloudflare Pages.
 *
 * Binding (D1): `DB`
 * Optional Rate Limiting binding: `VIEWS_RATE_LIMIT` (Workers only today —
 * Pages does not support it yet; Cache API fallback is used instead)
 * Optional env var: `VIEWS_SEED` — used only when the `page_views` row is
 * missing (e.g. seed from Web Analytics ~120). Not a hard-coded client value.
 *
 * POST /api/views — may increment (same-origin + non-bot + rate-limit OK)
 * GET  /api/views — read only; cached ~60s via Cache-Control + caches.default
 */

const COUNTER_ID = 'site';
const READ_CACHE_TTL = 60;
const RATE_LIMIT_WINDOW_SEC = 60;
/** Cache-API fallback: max write attempts per IP per colo per window. */
const RATE_LIMIT_MAX_WRITES = 5;
const DAY_COOKIE = 'teddylee_views_day';

type D1PreparedStatement = {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<unknown>;
};

type D1Database = {
  prepare(query: string): D1PreparedStatement;
};

type RateLimitBinding = {
  limit(options: { key: string; delta?: number }): Promise<{ success: boolean }>;
};

type Env = {
  DB?: D1Database;
  VIEWS_SEED?: string;
  /** Optional; not available on Pages today — code falls back if missing. */
  VIEWS_RATE_LIMIT?: RateLimitBinding;
};

type PagesContext = {
  request: Request;
  env: Env;
  waitUntil: (promise: Promise<unknown>) => void;
};

function json(
  data: unknown,
  status = 200,
  extraHeaders?: Record<string, string>,
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

function readCacheHeaders(): Record<string, string> {
  return {
    'Cache-Control': `public, max-age=${READ_CACHE_TTL}, s-maxage=${READ_CACHE_TTL}`,
    'CDN-Cache-Control': `max-age=${READ_CACHE_TTL}`,
  };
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

function utcDay(d = new Date()): string {
  return d.toISOString().slice(0, 10);
}

function clientIp(request: Request): string {
  return (
    request.headers.get('CF-Connecting-IP') ||
    request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
    'unknown'
  );
}

function isAllowedSiteOrigin(request: Request): boolean {
  const pageUrl = new URL(request.url);
  const candidates = [
    request.headers.get('Origin'),
    request.headers.get('Referer'),
  ];

  for (const raw of candidates) {
    if (!raw) continue;
    try {
      const host = new URL(raw).hostname.toLowerCase();
      if (host === 'teddylee.pages.dev') return true;
      if (host.endsWith('.teddylee.pages.dev')) return true;
      if (host === pageUrl.hostname.toLowerCase()) return true;
      if (host === 'localhost' || host === '127.0.0.1') return true;
    } catch {
      // ignore malformed
    }
  }
  return false;
}

function isBotOrPrefetch(request: Request): boolean {
  const purpose =
    request.headers.get('Purpose') ||
    request.headers.get('Sec-Purpose') ||
    '';
  if (/prefetch|prerender/i.test(purpose)) return true;

  const ua = request.headers.get('User-Agent') || '';
  if (!ua.trim()) return true;

  return /bot|crawler|spider|slurp|bingpreview|facebookexternalhit|embedly|quora link preview|outbrain|vkshare|w3c_validator|whatsapp|telegram|discordbot|preview|headless|phantomjs|selenium|puppeteer|playwright|curl\/|wget\/|python-requests|go-http-client|httpclient|scrapy/i.test(
    ua,
  );
}

function hasCountedTodayCookie(request: Request): boolean {
  const cookie = request.headers.get('Cookie') || '';
  const match = cookie.match(
    new RegExp(`(?:^|;\\s*)${DAY_COOKIE}=([^;]+)`),
  );
  return match?.[1] === utcDay();
}

function countedTodaySetCookie(): string {
  return `${DAY_COOKIE}=${utcDay()}; Path=/; Max-Age=86400; SameSite=Lax; Secure`;
}

function readCacheKey(request: Request): Request {
  const url = new URL(request.url);
  url.pathname = '/api/views';
  url.search = '';
  url.hash = '';
  return new Request(url.toString(), { method: 'GET' });
}

function rateLimitCacheKey(request: Request, ip: string): Request {
  const url = new URL(request.url);
  url.pathname = '/api/views';
  url.search = `?rl=${encodeURIComponent(ip)}`;
  url.hash = '';
  return new Request(url.toString(), { method: 'GET' });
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

/**
 * Prefer Workers Rate Limiting binding when present; otherwise Cache API
 * per-IP counter (approximate, per colo). Returns true if a write is allowed.
 */
async function allowWrite(
  context: PagesContext,
  ip: string,
): Promise<boolean> {
  const { env, request, waitUntil } = context;

  if (env.VIEWS_RATE_LIMIT) {
    try {
      const { success } = await env.VIEWS_RATE_LIMIT.limit({
        key: `views:${ip}`,
      });
      return success;
    } catch {
      // Binding misconfigured — fall through to Cache API.
    }
  }

  try {
    const cache = caches.default;
    const key = rateLimitCacheKey(request, ip);
    const existing = await cache.match(key);
    let count = 0;
    if (existing) {
      count = Number.parseInt(await existing.text(), 10) || 0;
      if (count >= RATE_LIMIT_MAX_WRITES) return false;
    }
    const next = String(count + 1);
    waitUntil(
      cache.put(
        key,
        new Response(next, {
          headers: {
            'Cache-Control': `max-age=${RATE_LIMIT_WINDOW_SEC}`,
            'Content-Type': 'text/plain',
          },
        }),
      ),
    );
    return true;
  } catch {
    // If Cache API fails, refuse the write to stay safe under flood.
    return false;
  }
}

async function cachedReadResponse(
  context: PagesContext,
): Promise<Response | null> {
  try {
    const hit = await caches.default.match(readCacheKey(context.request));
    return hit ?? null;
  } catch {
    return null;
  }
}

async function buildReadResponse(
  context: PagesContext,
  extra?: Record<string, unknown>,
): Promise<Response> {
  const cached = await cachedReadResponse(context);
  if (cached && !extra) {
    return cached;
  }

  const views = await readTotal(context.env);
  if (views === null) {
    return json({ error: 'unavailable' }, 503);
  }

  const body = extra ? { views, ...extra } : { views };
  const response = json(body, 200, readCacheHeaders());

  // Only cache the plain `{ views }` GET shape for edge reuse.
  if (!extra) {
    try {
      context.waitUntil(
        caches.default.put(readCacheKey(context.request), response.clone()),
      );
    } catch {
      // ignore cache put failures
    }
  }

  return response;
}

export async function onRequestGet(context: PagesContext): Promise<Response> {
  try {
    if (!context.env.DB) {
      return json({ error: 'unavailable' }, 503);
    }
    return await buildReadResponse(context);
  } catch {
    return json({ error: 'unavailable' }, 503);
  }
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  try {
    if (!context.env.DB) {
      return json({ error: 'unavailable' }, 503);
    }

    const { request } = context;

    // Everything that should not write: bots, missing same-origin, daily cookie,
    // or rate-limited — still return the (preferably cached) total.
    if (
      isBotOrPrefetch(request) ||
      !isAllowedSiteOrigin(request) ||
      hasCountedTodayCookie(request)
    ) {
      const cached = await cachedReadResponse(context);
      if (cached) {
        const payload = (await cached
          .clone()
          .json()
          .catch(() => null)) as { views?: number } | null;
        if (typeof payload?.views === 'number') {
          return json(
            { views: payload.views, counted: false },
            200,
            readCacheHeaders(),
          );
        }
      }
      return await buildReadResponse(context, { counted: false });
    }

    const ip = clientIp(request);
    if (!(await allowWrite(context, ip))) {
      return await buildReadResponse(context, { counted: false });
    }

    const views = await incrementTotal(context.env);
    if (views === null) return json({ error: 'unavailable' }, 503);

    // Invalidate / refresh the short-lived read cache with the new total.
    const response = json(
      { views, counted: true },
      200,
      {
        'Cache-Control': 'no-store',
        'Set-Cookie': countedTodaySetCookie(),
      },
    );
    try {
      context.waitUntil(
        caches.default.put(
          readCacheKey(request),
          json({ views }, 200, readCacheHeaders()),
        ),
      );
    } catch {
      // ignore
    }
    return response;
  } catch {
    return json({ error: 'unavailable' }, 503);
  }
}
