// app/about/page.tsx
// ─────────────────────────────────────────────────────────────────────────────
// About page — 99 Visual Solutions
//
// THIS REVISION — brings Hero + CTA in line with the Services page design
// system (app/services/page.tsx), per the site-wide design-system rollout:
//   1. Hero rebuilt on the same mechanism as Services: full-bleed photo
//      banner background, fixed 100vh/100dvh/100svh (never pushes content
//      below the fold), single left-aligned column, corner brackets, grain
//      texture, and a docked "ticker" bar pinned to the hero's bottom edge.
//   2. Recolored from the page-local dark/orange/Cormorant system to the
//      shared Space Grotesk / Inter / IBM Plex Mono type system with the
//      one blue signal accent (--ab-blue). The orange "eyebrow" badge is
//      kept, matching the Services page's own eyebrow treatment.
//   3. CTA section rebuilt to match Services' .sv-cta exactly (light
//      surface, radial orb glow, same heading/button treatment). The old
//      <ContactCTA /> (Contactcta.tsx, navigates to /contact) is replaced
//      with <ConsultationCTA /> (opens the ContactPopup modal) — same
//      component the Services page now uses — plus a sticky mobile CTA bar.
//   4. Content sections (TabAbout, WhyChooseUs, DataPrivacy), all metadata,
//      and all JSON-LD schema are UNCHANGED. Class names on the H1/sub
//      (.ab-hero__h1 / .ab-hero__sub) are preserved so the existing
//      `speakable.cssSelector` entries in aboutPageNode keep working.
//
//   HERO BACKGROUND — now a flat black screen at every breakpoint
//   (banner image + gradient overlays removed; see .ab-hero below).
// ─────────────────────────────────────────────────────────────────────────────

import { PAGE_LAST_MODIFIED } from '@/lib/page-dates';
import type { Metadata } from "next";
import Link from "next/link";
import Header           from "../components/header";
import Footer           from "../components/footer";
import ScrollDown       from "../components/scrolldown";


import TabAbout         from "../components/tabstory";
import WhyChooseUs      from "../components/Story";
import DataPrivacy      from "../components/dataprivacy";
import ConsultationCTA  from "@/app/components/ConsultationCTA";
import Image            from "next/image";
import {
  InViewObserver,
  EcosystemDiagram,
  FactStrip,
  GlobalHours,
  RequestFlow,
  type EcoNode,
  type FlowHop,
} from "@/app/components/infographics";
import {
  FaCode, FaCube, FaDraftingCompass, FaBullhorn, FaFlask, FaServer,
  FaComments, FaFileAlt, FaFlag, FaCogs, FaRocket, FaLifeRing,
} from "react-icons/fa";

import {
  BASE,
  buildGraph,
  orgSchema,
  localBusinessSchema,
  websiteSchema,
  breadcrumbFromItems,
  jsonLdString,
} from "@/lib/schema";
import "./about.css";

// ─────────────────────────────────────────────────────────────────────────────
// METADATA — unchanged from prior revision
// ─────────────────────────────────────────────────────────────────────────────
export const metadata: Metadata = {
  // Short section label (matches lib/sitelinks.ts) so Google's sitelink for
  // this page reads exactly that; the layout template appends the brand.
  title: "About Us",

  description:
    "Meet 99 Visual Solutions, a Bengaluru IT company founded in 2020, with 500+ projects in web development, 3D visualisation, CAD, GIS, SEO and IT consulting.",

  metadataBase: new URL(BASE),

  alternates: {
    canonical: `${BASE}/about`,
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },

  openGraph: {
    title:       "About 99 Visual Solutions | IT & 3D Visualization Bangalore",
    description: "Bengaluru IT company founded in 2020 with 500+ projects. Full-service digital transformation — web, app, 3D visualisation, CAD, GIS, SEO & IT consulting.",
    url:         `${BASE}/about`,
    siteName:    "99 Visual Solutions",
    images: [
      {
        url:    `${BASE}/images/about-og.jpg`,
        width:  1200,
        height: 630,
        alt:    "99 Visual Solutions team — IT & Digital Transformation Company, Bengaluru India",
        type:   "image/jpeg",
      },
    ],
    locale: "en_US",
    type:   "website",
  },

  twitter: {
    card:        "summary_large_image",
    title:       "About 99 Visual Solutions | IT & 3D Visualization Bangalore",
    description: "Founded 2020 · 500+ projects · 6 specialisations. Bengaluru IT company serving India, USA, UK, UAE & Australia.",
    site:        "@99VisualSoluti1",
    creator:     "@99VisualSoluti1",
    images: [
      {
        url: `${BASE}/images/about-og.jpg`,
        alt: "99 Visual Solutions — Global IT & Digital Transformation Company, Bengaluru",
      },
    ],
  },


  authors:         [{ name: "99 Visual Solutions", url: BASE }],
  creator:         "99 Visual Solutions",
  publisher:       "99 Visual Solutions",
  category:        "technology",
  applicationName: "99 Visual Solutions",
  referrer:        "origin-when-cross-origin",
  formatDetection: { email: false, address: false, telephone: false },
};

// ─────────────────────────────────────────────────────────────────────────────
// DATES — unchanged
// ─────────────────────────────────────────────────────────────────────────────
const DATE_PUBLISHED = "2023-01-01T00:00:00+05:30";
const DATE_MODIFIED  = PAGE_LAST_MODIFIED['/about']; // shared with app/sitemap.ts — edit lib/page-dates.ts

// ─────────────────────────────────────────────────────────────────────────────
// SCHEMA NODES — unchanged from prior revision
// ─────────────────────────────────────────────────────────────────────────────
const aboutBreadcrumbNode = breadcrumbFromItems([
  { name: "Home",  url: "/" },
  { name: "About", url: "/about" },
]);

// FAQPage markup removed: Google requires FAQ structured data to mirror
// question/answer text that is visible on the page, and this page renders
// no FAQ section. Markup for invisible content is a structured-data policy
// violation (risk of a manual action). Re-add it alongside a visible FAQ.

const aboutPageNode = {
  "@type":       "AboutPage",
  "@id":         `${BASE}/about#webpage`,
  url:           `${BASE}/about`,
  name:          "About 99 Visual Solutions | IT & 3D Visualization Company Bangalore",
  description:   "Learn about 99 Visual Solutions — Bengaluru IT company founded in 2020 with 500+ projects across web development, SEO, 3D visualisation, CAD/GIS, and QA testing.",
  inLanguage:    "en",
  datePublished: DATE_PUBLISHED,
  dateModified:  DATE_MODIFIED,
  isPartOf:      { "@id": `${BASE}/#website` },
  about:         { "@id": `${BASE}/#organization` },
  publisher:     { "@id": `${BASE}/#organization` },
  primaryImageOfPage: {
    "@type":   "ImageObject",
    url:       `${BASE}/images/about-og.jpg`,
    width:     1200,
    height:    630,
    caption:   "99 Visual Solutions — Bengaluru IT Company",
  },
  speakable: {
    "@type":     "SpeakableSpecification",
    cssSelector: [".ab-hero__h1", ".ab-hero__sub"],
  },
  breadcrumb:      { "@id": `${BASE}/about#breadcrumb` },
  potentialAction: { "@type": "ReadAction", target: [`${BASE}/about`] },
};

// ProfilePage removed: it duplicated the AboutPage entity for the same URL
// (two competing page types). ProfilePage is meant for person/creator
// profile pages; AboutPage already describes this page.

const aboutGraph = buildGraph(
  orgSchema,
  localBusinessSchema,
  websiteSchema,
  aboutPageNode,
  aboutBreadcrumbNode,
);

// ─────────────────────────────────────────────────────────────────────────────
// PAGE DATA — hero ticker + stats strip (content-only, no copy changes to
// existing sections below)
// ─────────────────────────────────────────────────────────────────────────────
const pipeline = [
  { cmd: "founded_2020",     out: "bengaluru, india" },
  { cmd: "projects_shipped", out: "500+ delivered" },
  { cmd: "specializations",  out: "6 core domains" },
  { cmd: "global_reach",     out: "india · usa · uk · uae · au" },
  { cmd: "response_time",    out: "< 24h" },
  { cmd: "client_model",     out: "true team extension" },
];

const stats = [
  { value: "5+",   label: "Years Active" },
  { value: "500+", label: "Projects Delivered" },
  { value: "6",    label: "Specializations" },
  { value: "5",    label: "Countries Served" },
];

// ── Animated infographics ────────────────────────────────────────────────────
// Six specialisations around one team (same diagram as the home page, in the
// blue used on this page).
const disciplines: EcoNode[] = [
  { label: "Web & App",     sub: "websites and web applications",        icon: <FaCode />,            tone: "blue" },
  { label: "3D Visuals",    sub: "architectural renders and walkthroughs", icon: <FaCube />,          tone: "orange" },
  { label: "CAD & GIS",     sub: "CAD, GIS mapping and LiDAR",           icon: <FaDraftingCompass />, tone: "green" },
  { label: "IT Consulting", sub: "cloud and infrastructure",             icon: <FaServer />,          tone: "blue" },
  { label: "QA & Testing",  sub: "automation and quality gates",         icon: <FaFlask />,           tone: "green" },
  { label: "SEO & Marketing", sub: "search, paid media and content",     icon: <FaBullhorn />,        tone: "orange" },
];
const disciplineLinks = ["Renders", "Survey data", "Platforms", "Pipelines", "Stable pages", "Fast builds"];

// How an engagement starts and runs.
const engagement: FlowHop[] = [
  { title: "Consultation", note: "A short call about your goals",   icon: <FaComments />, tone: "orange" },
  { title: "Proposal",     note: "Scope, timeline & cost",          icon: <FaFileAlt />,  tone: "blue" },
  { title: "Kick-off",     note: "Team, tools & milestones",        icon: <FaFlag />,     tone: "blue" },
  { title: "Build",        note: "You review at each checkpoint",   icon: <FaCogs />,     tone: "blue" },
  { title: "Launch",       note: "Tested before go-live",           icon: <FaRocket />,   tone: "blue" },
  { title: "Support",      note: "Ongoing improvements",            icon: <FaLifeRing />, tone: "green" },
];

// ─────────────────────────────────────────────────────────────────────────────
// PAGE COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
export default function AboutPage() {
  return (
    <>
      <script
        id="schema-about-graph"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(aboutGraph) }}
      />


      <Header />

      <div className="ab-page">
        {/* ══ HERO ══════════════════════════════════════════════════════════ */}
        <section
          className="ab-hero"
          aria-labelledby="ab-hero-heading"
          id="about-hero"
        >
          <div className="ab-hero__media">
            <Image
              src="/images/about/about-hero.webp"
              alt="A globe with the Bengaluru head office linked to clients in the USA, UK, UAE and Australia, above a strip of the six disciplines"
              fill
              preload
              fetchPriority="high"
              sizes="100vw"
            />
          </div>
          <div aria-hidden="true">
            <div className="ab-hero__grain" />
          </div>
          <div className="ab-corner ab-corner--tl" aria-hidden="true" />
          <div className="ab-corner ab-corner--tr" aria-hidden="true" />
          <div className="ab-corner ab-corner--bl" aria-hidden="true" />
          <div className="ab-corner ab-corner--br" aria-hidden="true" />

          <nav className="ab-sr-only" aria-label="Breadcrumb">
            <ol style={{ listStyle:"none",margin:0,padding:0 }}>
              <li>
                <Link href="/"><span>Home</span></Link>
              </li>
              <li>
                <a href="/about" aria-current="page"><span>About</span></a>
              </li>
            </ol>
          </nav>

          <div className="ab-hero__inner">
            <div className="ab-hero__content">
              <div className="ab-hero__eyebrow" aria-hidden="true">
                <span className="ab-hero__dot" />
                Est. 2020 · Bangalore, India
              </div>
              <h1 className="ab-hero__h1" id="ab-hero-heading">
                We build what<br /><em>matters</em>
              </h1>
              <div className="ab-hero__rule" aria-hidden="true" />
              <p className="ab-hero__sub">
                From <Link href="/services/website-development">websites and web apps</Link> to{" "}
                <Link href="/services/cad-gis-photogrammetry">CAD, GIS and LiDAR mapping</Link>,{" "}
                <Link href="/services/automation-testing">software testing</Link> and{" "}
                <Link href="/services/digital-marketing-seo">search marketing</Link>, 99 Visual
                Solutions turns complex ideas into digital work that drives measurable growth.
              </p>
              <div className="ab-hero__actions">
                <ConsultationCTA className="ab-hero__btn--primary" ariaLabel="Get a free project quote from 99 Visual Solutions">
                  Get a Free Quote
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                    <path d="M7 2v10M3 8l4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </ConsultationCTA>
                <a href="/services" className="ab-hero__btn--ghost" aria-label="Explore all services offered by 99 Visual Solutions">
                  Our Services
                </a>
              </div>
            </div>
          </div>

          <div className="ab-hero__ticker-bar" aria-hidden="true">
            <div className="ab-ticker">
              <div className="ab-ticker__track">
                {[...pipeline, ...pipeline].map((p, i) => (
                  <span className="ab-ticker__item" key={i}>
                    <b>$</b> {p.cmd} <span className="ab-ticker__pass">→ {p.out} ✓</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ══ STATS STRIP ═════════════════════════════════════════════════ */}
        <div className="ab-stats">
          <FactStrip facts={stats} className="ab-facts" label="Company statistics" />
        </div>

        {/* ══ ONE TEAM — animated disciplines diagram ═════════════════════ */}
        <section className="ab-sec ab-sec--paper" aria-labelledby="ab-team-heading">
          <div className="ab-sec__inner ab-sec__inner--narrow">
            <span className="ab-sec__label">What We Do</span>
            <h2 className="ab-sec__h2" id="ab-team-heading">Six specialisations, <em>one team</em></h2>
            <p className="ab-sec__p">
              Every discipline sits in the same Bengaluru team, so a project that spans several of
              them runs on one plan, with one point of contact.
            </p>
            <EcosystemDiagram
              id="ig-about-team"
              className="ab-sec__visual"
              nodes={disciplines}
              links={disciplineLinks}
              core={{ kicker: "99 Visual", title: "One team", sub: "one plan" }}
              caption="Six disciplines under one roof — each hands something useful to the next."
              description="Web and app builds use 3D renders; 3D visualisation draws on CAD, GIS and LiDAR survey data; mapping work runs on data platforms set up by IT consulting; infrastructure carries QA test pipelines; tested, stable pages support SEO and marketing; and marketing needs fast, SEO-ready web builds."
            />
          </div>
        </section>

        {/* ══ MAIN CONTENT — unchanged ══════════════════════════════════════ */}
        <main id="about-content" aria-label="About page content">
          <TabAbout />
          <WhyChooseUs />
          <DataPrivacy />
        </main>

        {/* ══ GLOBAL HOURS — time-zone overlap infographic ═════════════════ */}
        <section className="ab-sec ab-sec--white" aria-labelledby="ab-global-heading">
          <div className="ab-sec__inner">
            <span className="ab-sec__label">Global Delivery</span>
            <h2 className="ab-sec__h2" id="ab-global-heading">Working across <em>time zones</em></h2>
            <p className="ab-sec__p">
              We work from Bengaluru with clients in India, the USA, the UK, the UAE and Australia.
              Here&apos;s how a typical business day in each country lines up with ours.
            </p>
            <GlobalHours className="ab-sec__visual" />
          </div>
        </section>

        {/* ══ ENGAGEMENT FLOW ═════════════════════════════════════════════ */}
        <section className="ab-sec ab-sec--paper" aria-labelledby="ab-engage-heading">
          <div className="ab-sec__inner">
            <span className="ab-sec__label">Working With Us</span>
            <h2 className="ab-sec__h2" id="ab-engage-heading">How a project <em>gets started</em></h2>
            <p className="ab-sec__p">
              Six steps from the first conversation to ongoing support, with a checkpoint at each one.
            </p>
            <RequestFlow
              id="ig-engage"
              className="ab-sec__visual"
              hops={engagement}
              badge="Engagement"
              legend={{ out: "Project moves forward", back: "Your feedback" }}
              caption="Each stage ends with something you can review — a proposal, a plan, a working build — before the next one starts."
            />
          </div>
        </section>

        {/* ══ CTA STRIP ════════════════════════════════════════════════════ */}
        <section className="ab-cta" aria-labelledby="ab-cta-heading">
          <div className="ab-cta__orb" aria-hidden="true" />
          <div className="ab-cta__inner">
            <span className="ab-cta__eyebrow">Let&apos;s Build Together</span>
            <h2 className="ab-cta__h2" id="ab-cta-heading">
              Ready to bring your<br /><em>vision to life?</em>
            </h2>
            <p className="ab-cta__sub">
              Talk to our team for a free, no-obligation strategy consultation.
              We&apos;ll help you scope your project and map a clear path to launch.
            </p>
            <ConsultationCTA className="ab-cta__btn" ariaLabel="Get a free consultation from 99 Visual Solutions">
              Get a Free Consultation
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M2 7h10M8 3l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </ConsultationCTA>
          </div>
        </section>

        {/* ══ STICKY MOBILE CTA ═══════════════════════════════════════════ */}
        <div className="ab-sticky-cta">
          <ConsultationCTA className="ab-sticky-cta__btn">Get a Free Quote</ConsultationCTA>
        </div>
      </div>

      <Footer />
      {/* Drives scroll-in animations for the infographics on this page. */}
      <InViewObserver />
      <ScrollDown />
     
    </>
  );
}