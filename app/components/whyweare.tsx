'use client';

import { useEffect, useRef, useState } from 'react';
import { FaDraftingCompass, FaCube, FaCode, FaFlask, FaBullhorn, FaServer } from 'react-icons/fa';
import { EcosystemDiagram, type EcoNode } from '@/app/components/infographics';
import "./whyweare.css";

// Animated "One partner" diagram: the service lines, ordered so each one
// hands something real to the next (labels on the ring).
const SERVICE_LINES: EcoNode[] = [
  { label: 'CAD & GIS',        sub: 'CAD drawings, GIS maps and LiDAR point clouds', icon: <FaDraftingCompass />, tone: 'green' },
  { label: '3D Visualisation', sub: 'renders and walkthroughs',        icon: <FaCube />,            tone: 'orange' },
  { label: 'Web & App',        sub: 'websites and web applications',   icon: <FaCode />,            tone: 'blue' },
  { label: 'QA & Testing',     sub: 'automation and quality gates',    icon: <FaFlask />,           tone: 'green' },
  { label: 'Marketing',        sub: 'SEO, paid media and content',        icon: <FaBullhorn />,        tone: 'orange' },
  { label: 'IT Consulting',    sub: 'cloud and infrastructure',        icon: <FaServer />,          tone: 'blue' },
];
const SERVICE_LINKS = ['Survey data', 'Renders & tours', 'Test suites', 'Stable pages', 'Analytics', 'Platforms'];

export default function WhoWeAre() {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <>

      <section
        ref={sectionRef}
        className={`wwa-section${isVisible ? ' wwa-section--visible' : ''}`}
        aria-labelledby="who-we-are-heading"
      >
        <div className="wwa-grid" aria-hidden="true" />
        <div className="wwa-orb" aria-hidden="true" />

        <div className="wwa-inner">

          <div className="wwa-copy">
            <div className="wwa-eyebrow">
              <span className="wwa-eyebrow__dot" />
              About 99 Visual Solutions
            </div>

            <h2 id="who-we-are-heading" className="wwa-h2">
              Who We <em>Are</em>
            </h2>

            <p className="wwa-subhead">
              Where creativity, technology, and engineering converge.
            </p>

            <div className="wwa-rule" />

            <p className="wwa-p">
              <strong>99 Visual Solutions</strong> is a multidisciplinary technology
              and creative studio built on one belief: exceptional digital products
              demand both imagination and engineering precision. We bring 3D
              Visualisation, Web &amp; App Development, Digital Marketing &amp; SEO,
              IT Consulting, CAD, GIS &amp; LiDAR, QA &amp; Automation, and
              AI-powered solutions together under one team, one process, and one
              point of accountability.
            </p>
            <p className="wwa-p">
              Every engagement begins with a clear understanding of your business
              objectives and ends with measurable, scalable outcomes. We design,
              build, and optimise with the same discipline — prioritising
              innovation, quality, and collaboration at every stage, from early
              concept to enterprise deployment.
            </p>

            <p className="wwa-tagline">
              One Partner. <span>Endless Possibilities.</span>
            </p>
          </div>

          <EcosystemDiagram
            id="ig-partner"
            className="wwa-visual warm"
            nodes={SERVICE_LINES}
            links={SERVICE_LINKS}
            core={{ kicker: '99 Visual', title: 'One partner', sub: 'one team' }}
            caption="Six disciplines under one roof — each one feeds the next, with no hand-offs between vendors."
            description="CAD, GIS and LiDAR survey data feeds 3D visualisation; renders and walkthroughs go into websites and apps; web builds are covered by QA test suites; tested, fast and stable pages support marketing and SEO; marketing relies on hosting and analytics from IT consulting; and IT consulting provides the data platforms that GIS and LiDAR work runs on."
          />

        </div>
      </section>
    </>
  );
}