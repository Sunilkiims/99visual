'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import "./Story.css";

const PARAGRAPHS = [
  {
    id: 1,
    text: `Our story doesn't start with a business plan. It starts during COVID-19, when our team was on the ground maintaining critical IT infrastructure for banks, police stations, and government institutions — while most of the world had come to a standstill.`,
  },
  {
    id: 2,
    text: `We kept servers running, networks stable, and biometric systems operational across facilities that had zero tolerance for downtime. The pressure was real. So were the lessons.`,
  },
  {
    id: 3,
    text: `Working in high-stakes environments during a crisis doesn't just test your technical ability — it reshapes how you think about responsibility. We came out of that chapter with three things we carry into every project today: accountability over excuses, clarity over jargon, and a genuine focus on whether our work holds up long after delivery.`,
  },
  {
    id: 4,
    text: `That experience is what 99 Visual is built on. From IT consulting and web development to digital marketing and geospatial services, the scope of what we do has grown — but our standard hasn't moved.`,
  },
  {
    id: 5,
    text: `We treat every client's problem as seriously as our own. That's not a tagline. It's how we've operated since the beginning.`,
    highlight: true,
  },
];

function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) { setInView(true); observer.disconnect(); }
      },
      { threshold }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, inView };
}

export default function WhyChooseUs() {
  const { ref: sectionRef, inView } = useInView(0.1);

  return (
    <>

      <section className="wcu-section" ref={sectionRef} aria-labelledby="wcu-heading">
        <div className="wcu-container">

          {/* LEFT — Text */}
          <div>
            <div className={`wcu-animate wcu-fade-left ${inView ? 'in' : ''}`} style={{ transitionDelay: '0ms' }}>
              <h2 className="wcu-title" id="wcu-heading">
                Why Choose{' '}
                <span>99 Visual?</span>
              </h2>
              <div className="wcu-divider" />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {PARAGRAPHS.map((p, i) => (
                <p
                  key={p.id}
                  className={`wcu-para${p.highlight ? ' highlight' : ''} wcu-animate wcu-fade-up ${inView ? 'in' : ''}`}
                  style={{ transitionDelay: `${120 + i * 90}ms` }}
                >
                  {p.text}
                </p>
              ))}
            </div>
          </div>

          {/* RIGHT — Image flush to bottom */}
          <div
            className={`wcu-image-col wcu-animate wcu-fade-right ${inView ? 'in' : ''}`}
            style={{ transitionDelay: '100ms', position: 'relative' }}
          >
            <div className="wcu-image-wrap">
              <div className="wcu-glow-ring" aria-hidden="true" />
              <Image
                src="/images/home/whychoose99visual.png"
                alt="99 Visual team — quality assurance, expert team, on-time delivery, 24/7 support"
                width={580}
                height={620}
                style={{ width: '100%', height: 'auto', display: 'block', borderRadius: '24px' }}
                priority
              />
            </div>

            <div className={`wcu-float-tag ${inView ? 'in' : ''}`}>
              <div className="wcu-float-dot" aria-hidden="true" />
              <div>
                <div className="wcu-float-text-main">Active Since 2020</div>
                <div className="wcu-float-text-sub">Trusted through every challenge</div>
              </div>
            </div>
          </div>

        </div>
      </section>
    </>
  );
}