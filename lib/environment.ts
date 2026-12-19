// lib/environment.ts
// ─────────────────────────────────────────────────────────────────────────────
// Is this the live production site?
//
// Used to switch on things that must only run on the real site: Google
// Analytics (app/layout.tsx) and IndexNow pings (lib/indexnow.ts).
//
// Works on any host, not just Vercel:
//   1. SITE_ENV, if set, wins: "production" → yes, anything else → no.
//      Set SITE_ENV=staging on a test copy to keep it out of analytics.
//   2. On Vercel, VERCEL_ENV decides (so preview deployments stay off).
//   3. Anywhere else (e.g. Hostinger), a production build (`next build` /
//      `next start`, NODE_ENV=production) counts as production; `next dev`
//      does not.
// ─────────────────────────────────────────────────────────────────────────────
export function isProductionSite(env: NodeJS.ProcessEnv = process.env): boolean {
  if (env.SITE_ENV) return env.SITE_ENV === 'production'
  if (env.VERCEL_ENV) return env.VERCEL_ENV === 'production'
  return env.NODE_ENV === 'production'
}
