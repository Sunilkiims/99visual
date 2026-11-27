// lib/insights-cache.ts
// ─────────────────────────────────────────────────────────────────────────────
// Shared cache settings for every Insights database read.
//
// Why this exists: the Neon database auto-suspends after ~5 minutes without
// queries, and its compute allowance is billed only while it is awake.
// Before this file, /insights, every article view and the homepage (every
// 60 s) queried the database on demand, so a steady trickle of crawler
// traffic kept it awake around the clock. In November 2026 that exhausted
// the plan's monthly compute quota, and every page that touched the database
// returned a 500 ("Your account or project has exceeded the quota").
//
// Reads are now cached for an hour. Editors still see changes immediately:
// lib/revalidate-insights.ts expires this tag (and the cached pages) on every
// create / edit / delete in the admin panel.
// ─────────────────────────────────────────────────────────────────────────────
import { unstable_cache } from 'next/cache'

/** Cache tag shared by every cached Insights query. */
export const INSIGHTS_TAG = 'insights'

/** How long a cached Insights read is reused before it is refreshed (seconds). */
export const INSIGHTS_REVALIDATE_SECONDS = 3600

/**
 * Wraps a database read in Next.js's data cache. The function's arguments are
 * part of the cache key, so different pages / filters are cached separately.
 *
 * Note: cached values are stored as JSON, so Date fields come back as ISO
 * strings. Only use this for data that is rendered through helpers that
 * accept strings (e.g. formatInsightDate), not for code that calls Date
 * methods such as toISOString().
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the Prisma client is typed `any` in lib/prisma.ts; keep each caller's own return type
export function cachedInsightsQuery<Fn extends (...args: any[]) => Promise<any>>(key: string, fn: Fn): Fn {
  return unstable_cache(fn, ['insights', key], {
    revalidate: INSIGHTS_REVALIDATE_SECONDS,
    tags: [INSIGHTS_TAG],
  }) as Fn
}
