// app/page.tsx
// ─────────────────────────────────────────────────────────────────────────────
// Production-grade home page for 99 Visual Solutions
//
// RENDERING:
//   ✅ The page body is NOT gated behind a loader: <HomeContent /> renders
//      every section in the server HTML, so crawlers see the full content
//      and internal links without running JavaScript. (An earlier version
//      hid it behind PageLoader; that loader is no longer used here.)
//   ✅ This file stays a server component (no 'use client') so all metadata
//      and JSON-LD structured data continue to be present in the initial
//      server-rendered HTML for crawlers/SEO, completely independent of the
//      client-side loading animation.
//   ✅ InsightsSection (async Server Component, queries Postgres via Prisma)
//      is imported and rendered HERE — in the server component — and passed
//      into <HomeContent> as the `insights` prop. It must not be imported
//      directly inside HomeContent.tsx, since that file is a Client
//      Component: doing so drags the `pg` driver into the browser bundle
//      and breaks the build ("Module not found: pg/lib/...").
//
// PRIOR AUDIT FIXES (unchanged):
//   ✅ CRITICAL #5 — breadcrumbFromPath('/') is the standalone BreadcrumbList
//      node. webPage() now emits only a { @id } reference — no longer embeds
//      a second BreadcrumbList object. Duplicate @id eliminated.
//   ✅ Title shortened to under 65 characters.
//   ✅ Canonical set to absolute URL (not root-relative '/').
//   ✅ Hreflang block removed — all languages pointed to identical URL which
//      provides no signal value; geographic targeting via GSC instead.
//   ✅ Description updated: "5+ years" (matches foundingDate 2020) not "10+".
//   ✅ CONTACT_EMAIL imported from schema.ts — single source of truth.
// ─────────────────────────────────────────────────────────────────────────────

import type { ReactElement } from 'react';
import type { Metadata } from 'next';
import HomeContent from './components/HomeContent';
import { PAGE_LAST_MODIFIED } from '@/lib/page-dates';
import InsightsSection from './components/InsightsSection';

// InsightsSection is an async Server Component (it awaits a Prisma query
// before returning JSX). Some @types/react versions don't model async
// components as valid JSX element types, which throws a type-only error
// here even though Next.js's App Router runs this pattern correctly at
// build/runtime. This cast is the standard workaround — it does not change
// any runtime behavior, only satisfies the type checker. Using
// `React.ReactElement` (imported directly) instead of the ambient `JSX`
// namespace, since that namespace isn't globally available in every
// React/TypeScript version combination.
const InsightsSectionAsync = InsightsSection as unknown as () => ReactElement;

export const revalidate = 60

import {
  BASE,
  buildGraph,
  orgSchema,
  websiteSchema,
  localBusinessSchema,
  breadcrumbFromPath,
  webPage,
  jsonLdString,
  siteNavigationSchema,
} from '@/lib/schema';
import { SITELINKS } from '@/lib/sitelinks';

// ─────────────────────────────────────────────────────────────────────────────
// METADATA
// ─────────────────────────────────────────────────────────────────────────────
export const metadata: Metadata = {
  title: {
    // Leads with the two services and the city people search for
    // ("website development Bengaluru", "IT support Bengaluru"); the brand
    // follows. 63 characters.
    default:  'Web Development & IT Support in Bengaluru | 99 Visual Solutions',
    template: '%s | 99 Visual Solutions',
  },
  description:
    // 151 chars — fits the ~155-character snippet width without truncating.
    'Website development, IT support and SEO from a Bengaluru team, plus 3D visualisation, CAD, GIS and LiDAR, for clients in India, USA, UK, UAE and Australia.',

  metadataBase: new URL(BASE),

  alternates: {
    // ✅ FIX: Absolute canonical URL
    canonical: `${BASE}/`,
    // ✅ FIX: Hreflang removed — all variants pointed to identical URLs which
    // provides no geographic signal. Use Google Search Console geo-targeting.
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-snippet':       -1,
      'max-image-preview': 'large',
      'max-video-preview': -1,
    },
  },

  openGraph: {
    // ✅ FIX: OG title kept descriptive but concise
    title:       'Web Development & IT Support in Bengaluru | 99 Visual Solutions',
    description: 'Partner with 99 Visual Solutions — Bengaluru IT company offering 3D visualisation, web & app development, CAD, GIS, LiDAR, SEO and IT consulting globally. 5+ years · 500+ projects.',
    url:         `${BASE}/`,
    siteName:    '99 Visual Solutions',
    images: [
      {
        url:    `${BASE}/images/home-og.jpg`,
        width:  1200,
        height: 630,
        alt:    '99 Visual Solutions — Global IT & Digital Transformation Company, Bengaluru India',
        type:   'image/jpeg',
      },
    ],
    locale: 'en_US',
    type:   'website',
  },

  twitter: {
    card:        'summary_large_image',
    title:       'Web Development & IT Support in Bengaluru | 99 Visual Solutions',
    description: 'Bengaluru IT company delivering 3D visualisation, web & app development, CAD, GIS, LiDAR, SEO and IT consulting globally. 5+ years · 500+ projects.',
    site:        '@99VisualSoluti1',
    creator:     '@99VisualSoluti1',
    images: [
      {
        url: `${BASE}/images/home-og.jpg`,
        alt: '99 Visual Solutions — Global IT & Digital Transformation Company',
      },
    ],
  },


  applicationName: '99 Visual Solutions',
  category:        'technology',
  authors:         [{ name: '99 Visual Solutions', url: BASE }],
  creator:         '99 Visual Solutions',
  publisher:       '99 Visual Solutions',
  referrer:        'origin-when-cross-origin',
  formatDetection: { email: false, address: false, telephone: false },
};

// ─────────────────────────────────────────────────────────────────────────────
// STRUCTURED DATA
//
// FIXED PATTERN — how it works now:
//
//  1. breadcrumbFromPath('/') generates a standalone BreadcrumbList node with
//     its own @id: "https://www.99visual.com/#breadcrumb"
//     itemListElement items use { "@type": "Thing", "@id": url } objects.
//
//  2. webPage({ pathname: '/' }) generates a WebPage node whose "breadcrumb"
//     property is { "@id": "https://www.99visual.com/#breadcrumb" } — a
//     reference only. No embedded BreadcrumbList object. No duplicate @id.
//
//  3. Google resolves the reference within the same @graph automatically.
//     Both a standalone BreadcrumbList node AND a WebPage that references it
//     is the pattern Google recommends for breadcrumb rich results.
// ─────────────────────────────────────────────────────────────────────────────
const homeWebPage = webPage({
  pathname:      '/',
  name:          '99 Visual Solutions — Global IT & Digital Transformation Company',
  description:   'Full-service IT company in Bengaluru offering 3D visualisation, web & app development, CAD, GIS, LiDAR, SEO, and IT consulting globally. 5+ years of expertise, 500+ projects delivered.',
  datePublished: '2023-01-01',
  // Real content date (shared with the sitemap) — not the build date.
  dateModified:  PAGE_LAST_MODIFIED['/'],
});

// FAQPage markup removed: Google requires FAQ structured data to mirror
// question/answer text that is visible on the page, and this page renders
// no FAQ section. Markup for invisible content is a structured-data policy
// violation (risk of a manual action). Re-add it alongside a visible FAQ.

// ─── Single @graph document — one @context, all nodes ────────────────────────
const homeGraph = buildGraph(
  orgSchema,
  localBusinessSchema,
  websiteSchema,
  // ✅ FIX: standalone BreadcrumbList node — webPage() references it by @id only
  breadcrumbFromPath('/'),
  homeWebPage,
  // Primary sections, in the order we want Google's sitelinks shown.
  siteNavigationSchema(SITELINKS),
);

// ─────────────────────────────────────────────────────────────────────────────
// PAGE COMPONENT
//
// Stays a server component so metadata + JSON-LD are present in the initial
// HTML regardless of client-side loading state. All visual page content
// (header, slider, sections, etc.) is delegated to <HomeContent />, a client
// component that is still server-rendered in full on the first request.
// ─────────────────────────────────────────────────────────────────────────────
export default function Home() {
  return (
    <>
      {/* Single JSON-LD script — one @context, @graph array, fully valid */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(homeGraph) }}
      />

      <HomeContent insights={<InsightsSectionAsync />} />
    </>
  );
}
