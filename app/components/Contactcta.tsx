'use client';

import { useEffect, useRef, useState } from 'react';
import "./Contactcta.css";

interface ContactCTAProps {
  headline?: string;
  subtext?: string;
  buttonLabel?: string;
  contactPath?: string;
}

/**
 * ContactCTA — Updated Premium Black Theme
 * No router dependency. Works with Next.js, React Router, or plain React.
 *
 * Props:
 *   headline    — override the main heading
 *   subtext     — override the supporting line
 *   buttonLabel — override the CTA button text
 *   contactPath — href to navigate to (default: "/contact")
 */
export default function ContactCTA({
  headline = "Let's build something remarkable.",
  subtext = "Whether you have a brief or just an idea — we turn ambition into results that last.",
  buttonLabel = "Start a conversation",
  contactPath = "/contact",
}: ContactCTAProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <>

      <section ref={sectionRef} className={`xcta-wrap ${isVisible ? 'xcta-in' : ''}`}>
        <div className="xcta-topbar" />

        <div className="xcta-body">
          <div className="xcta-left">
            <div className="xcta-badge xcta-anim xcta-d1">
              <span className="xcta-badge-line" />
              <span className="xcta-badge-text">Work with us</span>
            </div>
            <h2 className="xcta-headline xcta-anim xcta-d2">
              Let&apos;s build something <em>remarkable.</em>
            </h2>
            <p className="xcta-sub xcta-anim xcta-d3">{subtext}</p>
          </div>

          <div className="xcta-right">
            <div className="xcta-stats xcta-anim xcta-d3">
              <div className="xcta-stat">
                <span className="xcta-stat-num">500+</span>
                <span className="xcta-stat-label">Clients</span>
              </div>
              <div className="xcta-stat-divider" />
              <div className="xcta-stat">
                <span className="xcta-stat-num">98%</span>
                <span className="xcta-stat-label">Satisfied</span>
              </div>
              <div className="xcta-stat-divider" />
              <div className="xcta-stat">
                <span className="xcta-stat-num">24h</span>
                <span className="xcta-stat-label">Reply</span>
              </div>
            </div>

            <a href={contactPath} className="xcta-btn-primary xcta-anim xcta-anim--pop xcta-d4">
              {buttonLabel}
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M2 7h10M8 3l4 4-4 4" stroke="#080808" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>

            <a href={contactPath} className="xcta-btn-ghost xcta-anim xcta-anim--pop xcta-d5">
              Schedule a free call
            </a>

            <div className="xcta-reassure xcta-anim xcta-d6">
              <span className="xcta-reassure-dot" />
              <span className="xcta-reassure-text">No obligation · Confidential</span>
              <span className="xcta-reassure-dot" />
            </div>
          </div>
        </div>

        <div className="xcta-bottombar" />
      </section>
    </>
  );
}

/*
  ─── Usage ───────────────────────────────────────────────────────────────────

  import ContactCTA from "./ContactCTA";

  // Default — drop anywhere:
  <ContactCTA />

  // Custom per service page:
  <ContactCTA
    headline="Let's build your brand identity."
    subtext="Premium design that commands attention and converts visitors into clients."
    buttonLabel="Start a project"
    contactPath="/contact"
  />

  // Next.js soft navigation (optional):
  // Replace <a href={contactPath}> with <Link href={contactPath}> from "next/link"
*/