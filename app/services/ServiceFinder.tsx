'use client'

// ServiceFinder.tsx
//
// "Not sure where to start?" — visitors pick the problem they want solved
// and the matching service is shown with a short explanation, a link to the
// service page and a consultation button.
//
// Every answer panel is rendered in the server HTML (inactive ones use the
// `hidden` attribute), so all recommendations and their service links are
// crawlable. The tabs follow the WAI-ARIA tabs pattern, including arrow-key
// navigation.

import Link from 'next/link'
import { useId, useRef, useState, type KeyboardEvent } from 'react'
import ConsultationCTA from '@/app/components/ConsultationCTA'

export interface FinderOption {
  problem: string
  service: string
  href: string
  accent: string
  why: string
  firstStep: string
}

export default function ServiceFinder({ options }: { options: FinderOption[] }) {
  const [active, setActive] = useState(0)
  const baseId = useId()
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    let next = -1
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % options.length
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + options.length) % options.length
    if (e.key === 'Home') next = 0
    if (e.key === 'End') next = options.length - 1
    if (next >= 0) {
      e.preventDefault()
      setActive(next)
      tabRefs.current[next]?.focus()
    }
  }

  return (
    <div className="sv-finder__box">
      <div className="sv-finder__tabs" role="tablist" aria-label="Choose the problem you want solved">
        {options.map((o, i) => (
          <button
            key={o.problem}
            ref={(el) => { tabRefs.current[i] = el }}
            type="button"
            role="tab"
            id={`${baseId}-tab-${i}`}
            aria-selected={active === i}
            aria-controls={`${baseId}-panel-${i}`}
            tabIndex={active === i ? 0 : -1}
            className="sv-finder__tab"
            style={{ '--sv-accent': o.accent } as React.CSSProperties}
            onClick={() => setActive(i)}
            onKeyDown={(e) => onKeyDown(e, i)}
          >
            {o.problem}
          </button>
        ))}
      </div>

      {options.map((o, i) => (
        <div
          key={o.problem}
          role="tabpanel"
          id={`${baseId}-panel-${i}`}
          aria-labelledby={`${baseId}-tab-${i}`}
          hidden={active !== i}
          className="sv-finder__panel"
          style={{ '--sv-accent': o.accent } as React.CSSProperties}
        >
          <span className="sv-finder__kicker">Recommended service</span>
          <h3 className="sv-finder__service">{o.service}</h3>
          <p className="sv-finder__why">{o.why}</p>
          <p className="sv-finder__step"><strong>A sensible first step:</strong> {o.firstStep}</p>
          <div className="sv-finder__actions">
            <Link href={o.href} className="sv-finder__link">
              See {o.service}
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M2 7h10M8 3l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
            <ConsultationCTA
              className="sv-finder__cta"
              ariaLabel={`Talk to 99 Visual Solutions about ${o.service}`}
              postTitle={`Services finder: ${o.service}`}
              postUrl="/services"
            >
              Talk to us about this
            </ConsultationCTA>
          </div>
        </div>
      ))}
    </div>
  )
}
