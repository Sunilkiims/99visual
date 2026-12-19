// app/services/page.tsx
//
// THIS REVISION:
//   1. Recolored from the dark near-black + orange + serif system (which
//      the standalone /services/visualization page intentionally keeps)
//      to the light "analytics" system shared by /services/website-development,
//      /services/it-consulting, /services/digital-marketing-seo,
//      /services/cad-gis-photogrammetry, and /services/automation-testing:
//      cool paper background, ink text, Space Grotesk / Inter / IBM Plex
//      Mono typefaces, one blue signal accent. The per-service card accent
//      colors (indigo, orange, green, cyan, purple, amber) are unchanged —
//      those were never tied to the old orange theme and still work here.
//   2. Added the "docked ticker" mechanism now used on all five of those
//      pages: an illustrative service-catalog ticker sits as a flex child
//      pinned to the bottom edge of the hero itself, one line per service
//      discipline. The hero switched from min-height:100vh to a fixed
//      height:100vh (with dvh/svh refinements) so it can never grow taller
//      than one screen and push that ticker below the fold.
//   3. Added a sticky mobile CTA bar, matching the other redesigned pages.
//   4. FIX: all "contact us" intent CTAs (hero, Why Us, CTA strip, sticky
//      mobile) now open the ContactPopup modal via the ConsultationCTA
//      client wrapper instead of navigating to /contact. Updated the
//      import to point at components/ConsultationCTA.tsx (renamed from
//      Contactcta.tsx) and removed a stray, prop-less <CotactCTA />
//      that was accidentally left before <Footer />.
//   5. The hero "What We Do" eyebrow badge (and its pulsing dot) is now
//      orange instead of blue, matching the EST. 2020 · BANGALORE, INDIA
//      badge reference — everything else in the blue accent system
//      (rule, buttons, corners, cards, stats, etc.) is unchanged.
//
//   The full-bleed photo banner, gradient overlay, grain texture, corner
//   brackets, and single left-aligned hero column (all added in the prior
//   revision) are unchanged. No copy, schema, or metadata changes.
//   Save your banner image to: /public/images/services/services-hub-hero-banner.jpg
//
import { preload } from 'react-dom';
import { PAGE_LAST_MODIFIED } from '@/lib/page-dates';
import Link from "next/link";
import Header           from "@/app/components/header";
import Footer           from "@/app/components/footer";
import ScrollDown       from "@/app/components/scrolldown";
import ConsultationCTA  from "@/app/components/ConsultationCTA";



import {
  FaCode, FaBullhorn, FaBug,
  FaCubes, FaDraftingCompass, FaCloud, FaCheckCircle,
} from "react-icons/fa";

import type { Metadata } from "next";
import {
  BASE,
  buildGraph,
  orgSchema,
  localBusinessSchema,
  websiteSchema,
  breadcrumbFromItems,
  jsonLdString,
} from "@/lib/schema";
import "./services.css";

// ─────────────────────────────────────────────────────────────────────────────
// BASE SAFE — strips trailing slash to prevent double-slash canonicals
// ─────────────────────────────────────────────────────────────────────────────
const BASE_SAFE = BASE.replace(/\/$/, "");

// ─────────────────────────────────────────────────────────────────────────────
// METADATA
// ─────────────────────────────────────────────────────────────────────────────
export const metadata: Metadata = {
  title: "IT & Web Services in Bengaluru",

  description:
    "IT and web services from a Bengaluru team: website development, IT support and consulting, SEO, QA test automation, 3D visualization and CAD/GIS.",

  alternates: {
    canonical: `${BASE_SAFE}/services`,
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  openGraph: {
    title:       "Our Services | Web, 3D Viz, AI QA, SEO & IT Consulting — 99 Visual",
    description: "Full-spectrum technology and creative services: web development, AI-powered QA testing, digital marketing & SEO, IT consulting, 3D visualization, and CAD/GIS — all under one roof.",
    url:         `${BASE_SAFE}/services`,
    siteName:    "99 Visual Solutions",
    images: [
      {
        url:    `${BASE_SAFE}/images/services/services-og.jpg`,
        width:  1200,
        height: 630,
        type:   "image/jpeg",
        alt:    "Services by 99 Visual Solutions",
      },
    ],
    locale: "en_US",
    type:   "website",
  },

  twitter: {
    card:        "summary_large_image",
    title:       "Our Services | 99 Visual Solutions",
    description: "Web development, AI QA testing, digital marketing, IT consulting, 3D visualization, and CAD/GIS — explore all services by 99 Visual Solutions.",
    site:        "@99VisualSoluti1",
    creator:     "@99VisualSoluti1",
    images: [
      {
        url: `${BASE_SAFE}/images/services/services-og.jpg`,
        alt: "Services by 99 Visual Solutions",
      },
    ],
  },

  authors:         [{ name: "99 Visual Solutions", url: BASE_SAFE }],
  creator:         "99 Visual Solutions",
  publisher:       "99 Visual Solutions",
  category:        "Technology",
  applicationName: "99 Visual Solutions",
  referrer:        "origin-when-cross-origin",
  formatDetection: { email: false, address: false, telephone: false },
};

// ─────────────────────────────────────────────────────────────────────────────
// DATES
// ─────────────────────────────────────────────────────────────────────────────
const DATE_PUBLISHED = "2023-01-01";
const DATE_MODIFIED  = PAGE_LAST_MODIFIED['/services']; // shared with app/sitemap.ts — edit lib/page-dates.ts

// ─────────────────────────────────────────────────────────────────────────────
// SCHEMA
// ─────────────────────────────────────────────────────────────────────────────
const svBreadcrumbNode = breadcrumbFromItems([
  { name: "Home",     url: "/" },
  { name: "Services", url: "/services" },
]);

const svServiceCollectionNode = {
  "@type":       "ItemList",
  "@id":         `${BASE_SAFE}/services#list`,
  name:          "99 Visual Solutions Service Catalogue",
  description:   "All services offered by 99 Visual Solutions",
  url:           `${BASE_SAFE}/services`,
  numberOfItems: 6,
  itemListElement: [
    { "@type": "ListItem", position: 1, url: `${BASE_SAFE}/services/website-development`,     name: "Website & Web App Development" },
    { "@type": "ListItem", position: 2, url: `${BASE_SAFE}/services/digital-marketing-seo`,   name: "Digital Marketing & SEO" },
    { "@type": "ListItem", position: 3, url: `${BASE_SAFE}/services/automation-testing`,      name: "AI-Powered QA & Automation Testing" },
    { "@type": "ListItem", position: 4, url: `${BASE_SAFE}/services/it-consulting`,           name: "IT Consulting" },
    { "@type": "ListItem", position: 5, url: `${BASE_SAFE}/services/visualization`,           name: "3D Visualization & Architectural Rendering" },
    { "@type": "ListItem", position: 6, url: `${BASE_SAFE}/services/cad-gis-photogrammetry`, name: "CAD, GIS & Photogrammetry" },
  ],
};

const svPageNode = {
  "@type":       "WebPage",
  "@id":         `${BASE_SAFE}/services#webpage`,
  url:           `${BASE_SAFE}/services`,
  name:          "Our Services | Web, 3D Viz, AI QA, SEO & IT Consulting — 99 Visual",
  description:   "Full-spectrum technology and creative services: web development, AI QA testing, digital marketing & SEO, IT consulting, 3D visualization, and CAD/GIS/photogrammetry.",
  inLanguage:    "en",
  datePublished: DATE_PUBLISHED,
  dateModified:  DATE_MODIFIED,
  isPartOf:      { "@id": `${BASE_SAFE}/#website` },
  about:         { "@id": `${BASE_SAFE}/#organization` },
  publisher:     { "@id": `${BASE_SAFE}/#organization` },
  speakable: {
    "@type":     "SpeakableSpecification",
    cssSelector: [".sv-hero__h1", ".sv-hero__sub"],
  },
  breadcrumb:      { "@id": `${BASE_SAFE}/services#breadcrumb` },
  mainEntity:      { "@id": `${BASE_SAFE}/services#list` },
  potentialAction: { "@type": "ReadAction", target: [`${BASE_SAFE}/services`] },
};

const svGraph = buildGraph(
  orgSchema,
  localBusinessSchema,
  websiteSchema,
  svPageNode,
  svBreadcrumbNode,
  svServiceCollectionNode,
);

// ─────────────────────────────────────────────────────────────────────────────
// PAGE DATA
// ─────────────────────────────────────────────────────────────────────────────
const services = [
  {
    id:          "website-development",
    href:        "/services/website-development",
    num:         "01",
    icon:        <FaCode />,
    tag:         "Development",
    title:       "Website & Web App Development",
    description: "Custom web applications, front-end & back-end engineering, UX design, e-commerce, CMS, SEO optimization, API integrations, and security — built to perform at every scale.",
    bullets:     ["React / Next.js / Vue.js", "E-Commerce & CMS Platforms", "API Integrations & Web Security"],
    accent:      "#6366f1",
  },
  {
    id:          "digital-marketing-seo",
    href:        "/services/digital-marketing-seo",
    num:         "02",
    icon:        <FaBullhorn />,
    tag:         "Marketing",
    title:       "Digital Marketing & SEO",
    description: "Full-spectrum digital marketing: SEO, PPC, Meta Ads, social media, content marketing, email automation, local SEO, link building, and promotional video — engineered for ROI.",
    bullets:     ["Search Engine Optimization", "PPC & Meta Ads Management", "Content & Email Marketing"],
    accent:      "#f97316",
  },
  {
    id:          "automation-testing",
    href:        "/services/automation-testing",
    num:         "03",
    icon:        <FaBug />,
    tag:         "QA & Testing",
    title:       "AI-Powered QA & Automation Testing",
    description: "Next-generation quality assurance powered by Agentic AI — autonomous test agents, self-healing automation, LLM-driven exploratory testing, performance, security, and CI/CD integration.",
    bullets:     ["Agentic AI Test Automation", "Self-Healing Test Scripts", "Performance & Security Testing"],
    accent:      "#10b981",
  },
  {
    id:          "it-consulting",
    href:        "/services/it-consulting",
    num:         "04",
    icon:        <FaCloud />,
    tag:         "Consulting",
    title:       "IT Consulting",
    description: "End-to-end IT consulting: infrastructure planning, cloud migration (AWS, Azure, GCP), cybersecurity, IoT integration, software consulting, and IT project management.",
    bullets:     ["Cloud Migration & DevOps", "Cybersecurity & Risk Management", "IoT & Smart Device Integration"],
    accent:      "#06b6d4",
  },
  {
    id:          "visualization",
    href:        "/services/visualization",
    num:         "05",
    icon:        <FaCubes />,
    tag:         "3D & Rendering",
    title:       "3D Visualization & Rendering",
    description: "Photorealistic architectural renders, immersive 3D walkthroughs, product visualization, precision CAD modeling, BIM, and LiDAR data processing.",
    bullets:     ["Architectural Exterior & Interior Renders", "3D Walkthrough Animations", "Product & BIM Visualization"],
    accent:      "#a855f7",
  },
  {
    id:          "cad-gis-photogrammetry",
    href:        "/services/cad-gis-photogrammetry",
    num:         "06",
    icon:        <FaDraftingCompass />,
    tag:         "Geospatial",
    title:       "CAD, GIS & Photogrammetry",
    description: "Precision-driven CAD drafting, GIS mapping, drone & aerial photogrammetry, LiDAR processing, spatial analysis, and 3D modeling for infrastructure and urban planning worldwide.",
    bullets:     ["LiDAR Point Cloud Processing", "Drone & Aerial Photogrammetry", "GIS Mapping & Spatial Analysis"],
    accent:      "#f59e0b",
  },
];

const stats = [
  { value: "6",    label: "Core Services" },
  { value: "5+",   label: "Years of Excellence" },
  { value: "5",    label: "Countries Served" },
  { value: "24h",  label: "Reply to Enquiries" },
];

const whyUs = [
  "End-to-end delivery — strategy through execution",
  "AI-native workflows for faster, smarter outcomes",
  "Domain specialists, not generalists",
  "Transparent pricing, no scope surprises",
  "Continuous support post-launch",
  "Proven results across 4 continents",
];

// Illustrative one-line-per-discipline ticker, tying back to the six
// service cards below. Docked to the bottom edge of the hero, same
// mechanism as the tickers on the individual service pages.
const pipeline = [
  { cmd: "web_development",  out: "shipped on time" },
  { cmd: "seo_campaign",     out: "organic traffic up" },
  { cmd: "qa_suite",         out: "regression suite passed" },
  { cmd: "cloud_migration",  out: "zero downtime" },
  { cmd: "render_export",    out: "photoreal delivery" },
  { cmd: "lidar_scan",       out: "point cloud classified" },
];

// ─────────────────────────────────────────────────────────────────────────────
// PAGE COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
export default function ServicesPage() {
  // The hero image is a CSS background, which the browser only discovers
  // after downloading and parsing the stylesheet. Preloading it lets the
  // largest above-the-fold image (the LCP element) start downloading at once.
  preload('/images/services/services-hub-hero-banner.jpg', { as: 'image', fetchPriority: 'high' });
  return (
    <>
      


      <Header />

      <script
        id="schema-services-graph"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(svGraph) }}
      />

      <div className="sv-page">
        {/* ══ HERO ══════════════════════════════════════════════════════════ */}
        <section className="sv-hero" aria-labelledby="sv-hero-heading">
          <div aria-hidden="true">
            <div className="sv-hero__grain" />
          </div>
          <div className="sv-corner sv-corner--tl" aria-hidden="true" />
          <div className="sv-corner sv-corner--tr" aria-hidden="true" />
          <div className="sv-corner sv-corner--bl" aria-hidden="true" />
          <div className="sv-corner sv-corner--br" aria-hidden="true" />

          <nav className="sv-sr-only" aria-label="Breadcrumb">
            <ol style={{ listStyle:"none",margin:0,padding:0 }}>
              <li>
                <Link href="/"><span>Home</span></Link>
              </li>
              <li>
                <a href="/services" aria-current="page"><span>Services</span></a>
              </li>
            </ol>
          </nav>

          <div className="sv-hero__inner">
            <div className="sv-hero__content">
              {/* One H1: keyword line (styled as the small tag) + headline. */}
              <h1 className="sv-hero__title" id="sv-hero-heading">
                <span className="sv-hero__eyebrow">
                  <span className="sv-hero__dot" aria-hidden="true" />
                  IT &amp; Web Services in Bengaluru
                </span>
                <span className="sv-hero__h1">
                  End-to-end solutions<br />built for the <em>intelligent era</em>
                </span>
              </h1>
              <div className="sv-hero__rule" aria-hidden="true" />
              <p className="sv-hero__sub">
                From pixel-perfect web experiences and AI-powered QA to data-driven
                marketing, geospatial intelligence, and strategic IT consulting — 99 Visual
                Solutions is your single partner for the full technology stack.
              </p>
              <div className="sv-hero__actions">
                <a href="#sv-grid" className="sv-hero__btn--primary" aria-label="Browse all 99 Visual Solutions services">
                  Browse Services
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                    <path d="M7 2v10M3 8l4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </a>
                <ConsultationCTA className="sv-hero__btn--ghost" ariaLabel="Contact 99 Visual Solutions">
                  Get a Free Consultation
                </ConsultationCTA>
              </div>
            </div>
          </div>

          <div className="sv-hero__ticker-bar" aria-hidden="true">
            <div className="sv-ticker">
              <div className="sv-ticker__track">
                {[...pipeline, ...pipeline].map((p, i) => (
                  <span className="sv-ticker__item" key={i}>
                    <b>$</b> {p.cmd} <span className="sv-ticker__pass">→ {p.out} ✓</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ══ STATS STRIP ═════════════════════════════════════════════════ */}
        <div className="sv-stats" aria-label="Company statistics">
          <div className="sv-stats__inner">
            {stats.map((s) => (
              <div key={s.label}>
                <div className="sv-stat__val">
                  {s.value.includes("+")
                    ? <>{s.value.replace("+", "")}<span>+</span></>
                    : s.value}
                </div>
                <div className="sv-stat__lbl">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ══ INTRO ════════════════════════════════════════════════════════ */}
        <section className="sv-intro" aria-labelledby="sv-intro-heading">
          <div className="sv-intro__inner">
            <span className="sv-intro__label">Our Approach</span>
            <h2 className="sv-intro__h2" id="sv-intro-heading">
              One partner.<br />The <em>full spectrum</em> of modern technology.
            </h2>
            <p className="sv-intro__p">
              At <strong>99 Visual Solutions</strong>, we believe great technology is indistinguishable
              from great design. Our multidisciplinary teams combine <strong>creative excellence,
              engineering rigour, and AI-native thinking</strong> to deliver outcomes that move
              the needle — not just deliverables.
            </p>
            <p className="sv-intro__p">
              Whether you are a startup launching your first product or an enterprise modernising
              a legacy stack, we scale with your ambition and operate as a{" "}
              <strong>true extension of your team</strong>.
            </p>
          </div>
        </section>

        {/* ══ SERVICES GRID ════════════════════════════════════════════════ */}
        <section id="sv-grid" className="sv-services" aria-labelledby="sv-services-heading">
          <div className="sv-services__inner">
            <div className="sv-services__head">
              <span className="sv-services__label">Our Services</span>
              <h2 className="sv-services__h2" id="sv-services-heading">
                Everything you need to build,<br />grow &amp; <em>dominate</em>
              </h2>
            </div>
            <div className="sv-grid">
              {services.map((svc) => (
                <Link
                  key={svc.id}
                  href={svc.href}
                  className="sv-card"
                  data-num={svc.num}
                  style={{ "--sv-accent": svc.accent } as React.CSSProperties}
                  aria-label={`Learn more about ${svc.title}`}
                >
                  <div className="sv-card__top">
                    <div className="sv-card__icon-wrap" aria-hidden="true">{svc.icon}</div>
                    <span className="sv-card__tag">{svc.tag}</span>
                  </div>
                  <h3 className="sv-card__title">{svc.title}</h3>
                  <div className="sv-card__rule" aria-hidden="true" />
                  <p className="sv-card__desc">{svc.description}</p>
                  <ul className="sv-card__bullets" aria-label={`Key capabilities for ${svc.title}`}>
                    {svc.bullets.map((b) => <li key={b}>{b}</li>)}
                  </ul>
                  <span className="sv-card__link" aria-hidden="true">
                    Explore Service
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <path d="M2 7h10M8 3l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ══ WHY US ═══════════════════════════════════════════════════════ */}
        <section className="sv-why" aria-labelledby="sv-why-heading">
          <div className="sv-why__inner">
            <div>
              <span className="sv-why__label">Why 99 Visual?</span>
              <h2 className="sv-why__h2" id="sv-why-heading">
                We don&apos;t just deliver<br />projects — we deliver <em>outcomes</em>
              </h2>
              <p className="sv-why__p">
                Partnering with 99 Visual Solutions means you get a team that is as invested
                in your success as you are. We combine deep domain expertise with agile
                execution to turn complex requirements into elegant, high-performing solutions
                — on time and within budget.
              </p>
              <ConsultationCTA className="sv-why__cta" ariaLabel="Start a project with 99 Visual Solutions">
                Start a Project
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                  <path d="M2 7h10M8 3l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </ConsultationCTA>
            </div>
            <ul className="sv-why__list" aria-label="Reasons to choose 99 Visual Solutions">
              {whyUs.map((item) => (
                <li key={item} className="sv-why__item">
                  <FaCheckCircle className="sv-why__item-icon" aria-hidden="true" />
                  <span className="sv-why__item-text">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ══ CTA STRIP ════════════════════════════════════════════════════ */}
        <section className="sv-cta" aria-labelledby="sv-cta-heading">
          <div className="sv-cta__orb" aria-hidden="true" />
          <div className="sv-cta__inner">
            <span className="sv-cta__eyebrow">Let&apos;s Build Together</span>
            <h2 className="sv-cta__h2" id="sv-cta-heading">
              Ready to start your next<br /><em>big project?</em>
            </h2>
            <p className="sv-cta__sub">
              Talk to our team for a free, no-obligation strategy consultation. We&apos;ll
              help you choose the right services, scope your project, and map a clear
              path to launch.
            </p>
            <ConsultationCTA className="sv-cta__btn" ariaLabel="Get a free consultation from 99 Visual Solutions">
              Get a Free Consultation
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M2 7h10M8 3l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </ConsultationCTA>
          </div>
        </section>

        {/* ══ STICKY MOBILE CTA ═════════════════════════════════════════════ */}
        <div className="sv-sticky-cta">
          <ConsultationCTA className="sv-sticky-cta__btn">Get a Free Quote</ConsultationCTA>
        </div>
      </div>

      <Footer />
      <ScrollDown />
    </>
  );
}