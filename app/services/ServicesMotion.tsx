'use client'

// ServicesMotion.tsx
//
// Progressive-enhancement layer for /services. Renders nothing; after
// hydration it adds:
//   • scroll reveals for elements marked [data-reveal] (staggered with
//     [data-reveal-delay]),
//   • a cursor-following spotlight on cards ([data-spotlight]),
//   • count-up animation for stats ([data-count]).
//
// SEO / accessibility rules:
//   • All content is in the server HTML at full opacity. Elements are only
//     hidden once this script has run (it adds .sv-motion to .sv-page), so
//     crawlers, no-JS visitors and slow connections always see everything.
//   • Elements already on screen when the script starts are marked visible
//     immediately, so nothing flashes out and back in.
//   • prefers-reduced-motion: nothing is animated at all.
//   • Counters render their final value on the server; the animation only
//     runs client-side and ends on that same value.

import { useEffect } from 'react'

export default function ServicesMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('.sv-page')
    if (!root) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const cleanups: (() => void)[] = []

    // ── Scroll reveals ────────────────────────────────────────────────────
    const revealEls = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'))
    const vh = window.innerHeight
    for (const el of revealEls) {
      const r = el.getBoundingClientRect()
      if (r.top < vh && r.bottom > 0) el.classList.add('is-in')
      const d = el.dataset.revealDelay
      if (d) el.style.setProperty('--sv-reveal-delay', `${Number(d) * 80}ms`)
    }
    root.classList.add('sv-motion')

    const revealObserver = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in')
            revealObserver.unobserve(e.target)
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    )
    revealEls.filter((el) => !el.classList.contains('is-in')).forEach((el) => revealObserver.observe(el))
    cleanups.push(() => revealObserver.disconnect())

    // ── Cursor spotlight (fine pointers only) ─────────────────────────────
    if (window.matchMedia('(pointer: fine)').matches) {
      const onMove = (ev: PointerEvent) => {
        const card = (ev.target as HTMLElement).closest<HTMLElement>('[data-spotlight]')
        if (!card) return
        const r = card.getBoundingClientRect()
        card.style.setProperty('--mx', `${ev.clientX - r.left}px`)
        card.style.setProperty('--my', `${ev.clientY - r.top}px`)
      }
      root.addEventListener('pointermove', onMove, { passive: true })
      cleanups.push(() => root.removeEventListener('pointermove', onMove))
    }

    // ── Count-up stats ────────────────────────────────────────────────────
    const counters = Array.from(root.querySelectorAll<HTMLElement>('[data-count]'))
    const frames: number[] = []
    const countObserver = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          countObserver.unobserve(e.target)
          const el = e.target as HTMLElement
          const target = Number(el.dataset.count)
          if (!Number.isFinite(target) || target <= 0) continue
          const start = performance.now()
          const duration = 1100
          const tick = (now: number) => {
            const t = Math.min(1, (now - start) / duration)
            const eased = 1 - Math.pow(1 - t, 3)
            el.textContent = String(Math.round(target * eased))
            if (t < 1) frames.push(requestAnimationFrame(tick))
          }
          el.textContent = '0'
          frames.push(requestAnimationFrame(tick))
        }
      },
      { threshold: 0.6 },
    )
    counters.forEach((el) => countObserver.observe(el))
    cleanups.push(() => {
      countObserver.disconnect()
      frames.forEach(cancelAnimationFrame)
      counters.forEach((el) => { el.textContent = el.dataset.count ?? el.textContent })
    })

    return () => {
      cleanups.forEach((fn) => fn())
      root.classList.remove('sv-motion')
    }
  }, [])

  return null
}
