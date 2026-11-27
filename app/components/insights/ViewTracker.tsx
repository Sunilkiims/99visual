'use client'

// app/components/insights/ViewTracker.tsx
//
// Records one article view per page load. Article pages are now served from
// cache (ISR), so the view count can no longer be incremented while the page
// renders; this sends a small background request instead. It renders nothing.
// The API route ignores crawlers, so bot traffic no longer wakes the database.

import { useEffect } from 'react'

export default function ViewTracker({ slug }: { slug: string }) {
  useEffect(() => {
    const body = JSON.stringify({ slug })
    try {
      const sent =
        typeof navigator !== 'undefined' &&
        typeof navigator.sendBeacon === 'function' &&
        navigator.sendBeacon('/api/insights/view', new Blob([body], { type: 'application/json' }))
      if (!sent) {
        void fetch('/api/insights/view', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body,
          keepalive: true,
        }).catch(() => {})
      }
    } catch {
      // A missed view count must never affect the page.
    }
  }, [slug])

  return null
}
