// app/api/insights/view/route.ts
// ─────────────────────────────────────────────────────────────────────────────
// POST { slug } — increments an article's view count.
//
// Called by <ViewTracker /> after an article page loads. View counting used to
// run inside the page render on every request (crawlers included), which kept
// the Neon database awake 24/7 and exhausted its monthly compute quota. Now:
//   • crawlers and other bots are ignored (no database call at all);
//   • each visitor IP counts at most once per article per 30 minutes;
//   • failures are swallowed — a missed count never affects the visitor.
//
// Deliberately raw SQL: `updatedAt` is a Prisma @updatedAt field, so
// `prisma.post.update()` would re-stamp it on every view and make
// BlogPosting.dateModified and the sitemap <lastmod> report "last viewed"
// instead of "last edited". A raw UPDATE leaves updatedAt alone.
// ─────────────────────────────────────────────────────────────────────────────
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { isRateLimited, recordHit } from '@/lib/rate-limit'

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const BOT_UA = /bot|crawl|spider|slurp|fetch|preview|headless|lighthouse|pagespeed|monitor|python|curl|wget|axios|node-fetch/i
const WINDOW_MS = 30 * 60 * 1000

function done() {
  return new NextResponse(null, { status: 204 })
}

export async function POST(request: NextRequest) {
  try {
    const ua = request.headers.get('user-agent') || ''
    if (!ua || BOT_UA.test(ua)) return done()

    const body = await request.json().catch(() => null)
    const slug = typeof body?.slug === 'string' ? body.slug : ''
    if (!slug || slug.length > 200 || !SLUG.test(slug)) return done()

    const ip = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown'
    const key = `view:${slug}:${ip}`
    if (isRateLimited(key, 1)) return done()
    recordHit(key, WINDOW_MS)

    await prisma.$executeRaw`UPDATE "posts" SET "viewCount" = "viewCount" + 1 WHERE "slug" = ${slug} AND "status" = 'PUBLISHED'`
  } catch (error) {
    console.error('View count failed:', error)
  }
  return done()
}
