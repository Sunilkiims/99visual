// lib/revalidate-insights.ts
// ─────────────────────────────────────────────────────────────────────────────
// Refreshes every statically cached page that lists Insights articles.
//
// Every page that reads Insights data is cached and only regenerates on a
// timer (kept long so the Neon database can auto-suspend; see
// lib/insights-cache.ts):
//   • /insights, topic pages  cached queries, 1h (tag: INSIGHTS_TAG)
//   • /insights/<slug>        ISR, 1h
//   • /sitemap.xml            revalidate = 1h  → a new article could be missing
//                                                from the sitemap for an hour
//   • /llms.txt               revalidate = 1h
//   • /                       revalidate = 1h (homepage Insights section)
//   • /services/*             revalidate = 1h  (RelatedInsights strip)
// Calling this after an editor creates, edits or deletes a post makes new
// articles discoverable (sitemap + internal links) immediately, and stops a
// renamed or deleted article's old URL from lingering in those lists.
// ─────────────────────────────────────────────────────────────────────────────
import { revalidatePath, revalidateTag } from 'next/cache'
import { INSIGHTS_TAG } from '@/lib/insights-cache'

export function revalidateInsightListings(): void {
  try {
    // Cached Insights queries (listing, topic pages): expire immediately.
    revalidateTag(INSIGHTS_TAG, { expire: 0 })
    // /insights, every topic page and every article page.
    revalidatePath('/insights', 'layout')
    revalidatePath('/sitemap.xml')
    revalidatePath('/llms.txt')
    revalidatePath('/')
    // 'layout' covers /services and every /services/* page beneath it.
    revalidatePath('/services', 'layout')
  } catch (error) {
    // Never let cache refresh failure turn a successful save into an error.
    console.error('Insights revalidation failed:', error)
  }
}
