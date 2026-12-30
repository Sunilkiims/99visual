// app/services/page.tsx
//
// Services hub — the page that introduces every service and passes visitors
// (and crawlers) on to the six service pages.
//
// THIS REVISION (content & SEO upgrade):
//   • The page previously carried ~300 words of mostly generic copy, which
//     gave search engines little to understand beyond the six card titles.
//     It now explains each service in depth (who it is for, what is
//     delivered, links to the full page), how services combine, how a
//     project runs, where we work, and answers common questions.
//   • Every claim is taken from the individual service pages (deliverables,
//     tools, countries served, support terms) — nothing new is promised here.
//   • All new copy is server-rendered HTML with plain <a href> links, so it
//     is present in the initial response without client-side JavaScript.
//   • Each service is linked with descriptive anchor text from three places
//     (card, detail section, FAQ/related links), strengthening the hub →
//     service internal links.
//   • ItemList JSON-LD now describes each entry as a Service with a
//     description and provider, matching the visible text.
//   • Hero, stats, card grid, Why Us and CTA keep their existing design.
//   • Interactive layer: a "pick your problem" service finder (ServiceFinder,
//     all answers server-rendered), scroll reveals, card spotlights and stat
//     count-ups (ServicesMotion). Content is never hidden before JS runs, and
//     nothing animates for prefers-reduced-motion.
//
import { preload } from 'react-dom';
import { PAGE_LAST_MODIFIED } from '@/lib/page-dates';
import Link from "next/link";
import Header           from "@/app/components/header";
import Footer           from "@/app/components/footer";
import ScrollDown       from "@/app/components/scrolldown";
import WhatsAppButton from "@/app/components/wahtsappbutton";
import ConsultationCTA  from "@/app/components/ConsultationCTA";
import ServicesMotion   from "./ServicesMotion";
import ServiceFinder, { type FinderOption } from "./ServiceFinder";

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

const PAGE_TITLE = "IT & Web Services Company in Bengaluru";
const PAGE_DESCRIPTION =
  "Website development, SEO and digital marketing, QA test automation, IT consulting, 3D visualization and CAD/GIS services from one Bengaluru team.";
const SOCIAL_DESCRIPTION =
  "Six services from one Bengaluru team: websites and web apps, SEO and digital marketing, QA and test automation, IT consulting, 3D visualization, and CAD, GIS & LiDAR.";

// ─────────────────────────────────────────────────────────────────────────────
// METADATA
// ─────────────────────────────────────────────────────────────────────────────
export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,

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
    title:       "Our Services | Web, SEO, QA, IT Consulting, 3D & GIS — 99 Visual Solutions",
    description: SOCIAL_DESCRIPTION,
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
    description: SOCIAL_DESCRIPTION,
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
// PAGE DATA
// ─────────────────────────────────────────────────────────────────────────────
type Service = {
  id: string;
  href: string;
  num: string;
  icon: React.ReactNode;
  tag: string;
  title: string;
  /** Short card description. */
  description: string;
  bullets: string[];
  accent: string;
  /** Detail section copy. */
  detail: {
    heading: string;
    paragraphs: string[];
    forWho: string;
    includes: string[];
    linkText: string;
  };
};

const services: Service[] = [
  {
    id:          "website-development",
    href:        "/services/website-development",
    num:         "01",
    icon:        <FaCode />,
    tag:         "Development",
    title:       "Website & Web App Development",
    description: "Business websites, online stores, portals and internal tools, designed and built in React and Next.js — fast on phones, easy to update and ready for search engines from day one.",
    bullets:     ["Business websites & landing pages", "Web applications, portals & dashboards", "E-commerce, CMS & API integrations"],
    accent:      "#6366f1",
    detail: {
      heading: "Website and web application development",
      paragraphs: [
        "A website is often the first place a customer judges your business, and for many companies it is also where enquiries, orders and bookings happen. We design and build business websites, landing pages, online stores and web applications in React and Next.js with TypeScript, planning each page around how your customers make decisions rather than starting from a theme.",
        "When a process is held together by spreadsheets, a shared inbox and copying data between tools, a web application can take over: customer portals, booking systems, admin panels and internal dashboards. We also connect your site to the systems it needs to talk to — payment gateways, CRMs, email marketing, shipping and accounting software — so data moves on its own.",
        "Search basics are part of the build, not an extra: clean page structure, metadata, structured data, sitemaps, readable URLs and pages tuned to meet Core Web Vitals targets.",
      ],
      forWho: "Businesses launching or replacing a website, companies that have outgrown a template, and teams that need a custom portal, dashboard or integration.",
      includes: [
        "UX and interface design, phone layout first",
        "Front-end and back-end development, APIs and databases",
        "CMS set-up (Sanity, Strapi or WordPress) so your team can edit content",
        "Hosting, backups and automated deployments",
        "Source code in your repository, design files and a style guide",
        "30 days of post-launch support, with ongoing maintenance available",
      ],
      linkText: "Explore website and web app development",
    },
  },
  {
    id:          "digital-marketing-seo",
    href:        "/services/digital-marketing-seo",
    num:         "02",
    icon:        <FaBullhorn />,
    tag:         "Marketing",
    title:       "Digital Marketing & SEO",
    description: "SEO, Google Ads, paid social, content, email and conversion optimisation, planned as one programme and reported in terms of leads — not just traffic and impressions.",
    bullets:     ["Technical, on-page & local SEO", "Google Ads, Meta & LinkedIn campaigns", "Content, email & conversion optimisation"],
    accent:      "#f97316",
    detail: {
      heading: "Digital marketing and search engine optimisation",
      paragraphs: [
        "Being found online starts with search engines being able to crawl, render and understand your pages. Our SEO work covers the technical side (site speed, redirects, duplicate URLs, indexing problems), on-page optimisation of titles, headings, copy and internal links, local SEO for businesses that serve a city or neighbourhood, and off-page work that earns genuine links and mentions.",
        "SEO takes time to build, so we often pair it with paid campaigns. Google Ads reaches people who are searching right now; Meta and LinkedIn reach people by interest or job role before they search. Content marketing, email automation and conversion rate optimisation then help more of those visitors turn into enquiries.",
        "Because our developers sit on the same team, fixes that depend on the website itself — templates, rendering, page speed — do not have to wait for a separate agency.",
      ],
      forWho: "Businesses that are hard to find on Google, are spending on ads without clear returns, or get traffic that does not turn into enquiries.",
      includes: [
        "SEO audits and technical fixes",
        "Keyword research, on-page and local SEO",
        "Google Ads, Meta and LinkedIn campaign management",
        "Content planning, email marketing and automation",
        "Conversion tracking and monthly reports tied to leads and cost per lead",
        "Ad accounts, analytics and data kept in your name",
      ],
      linkText: "Explore digital marketing and SEO services",
    },
  },
  {
    id:          "automation-testing",
    href:        "/services/automation-testing",
    num:         "03",
    icon:        <FaBug />,
    tag:         "QA & Testing",
    title:       "QA & Automation Testing",
    description: "Functional, regression, API, performance, mobile, accessibility and security testing, with automation in Playwright, Cypress or Selenium wired into your CI/CD pipeline.",
    bullets:     ["Test automation engineering", "API, performance & mobile testing", "AI & LLM application testing"],
    accent:      "#10b981",
    detail: {
      heading: "Software QA and test automation",
      paragraphs: [
        "Bugs found by customers cost far more — in support time, refunds and reputation — than bugs found before release. Our QA team tests web and mobile applications for what they are supposed to do (functional and regression testing), how they behave under load (performance testing), and whether they are secure and accessible.",
        "For products that release often, we build automated test suites in Playwright, Cypress or Selenium — chosen to fit your application rather than by habit — and run them in your CI/CD pipeline so every change is checked. API tests run independently of the interface, so problems surface earlier. We treat flaky tests as defects to fix, not noise to retry until the build turns green.",
        "We also test AI-powered features and LLM-integrated applications, including prompt and response evaluation, hallucination and prompt-injection testing, and regression checks when a model or prompt changes.",
      ],
      forWho: "Product teams preparing a launch, companies releasing frequently without enough regression coverage, and teams that want to add automation alongside an existing QA function.",
      includes: [
        "Discovery and risk assessment to decide what to test first",
        "Functional, regression, smoke and user-acceptance testing support",
        "UI, end-to-end and API test automation",
        "Load, stress and scalability testing",
        "Android, iOS and mobile web testing on real devices",
        "Test code in your repository with reports and a runbook your engineers can maintain",
      ],
      linkText: "Explore QA and test automation services",
    },
  },
  {
    id:          "it-consulting",
    href:        "/services/it-consulting",
    num:         "04",
    icon:        <FaCloud />,
    tag:         "Consulting",
    title:       "IT Consulting & Support",
    description: "IT infrastructure planning, cloud migration on AWS, Azure or GCP, cybersecurity, software consulting and on-site IT support in Bengaluru, including annual maintenance contracts.",
    bullets:     ["Cloud migration & infrastructure", "Cybersecurity & risk management", "On-site support & AMC in Bengaluru"],
    accent:      "#06b6d4",
    detail: {
      heading: "IT consulting, cloud and IT support",
      paragraphs: [
        "Technology decisions are easier when someone looks at the whole picture: what you run today, what is fragile, what it costs and where the business is heading. Our IT consultants help plan and modernise infrastructure, move servers and older software to the cloud on AWS, Azure or Google Cloud, review security, and manage IT projects from planning to handover.",
        "For businesses in Bengaluru we also provide hands-on support: server installation, router and network set-up, CCTV and biometric attendance systems, operating system upgrades, and scheduled visits under an annual maintenance contract (AMC).",
        "Before any migration we assess the current system first — older systems often have undocumented dependencies — and only then recommend a plan and timeline.",
      ],
      forWho: "Growing businesses without a full IT team, companies planning a cloud move, and offices in Bengaluru that want scheduled, reliable IT support.",
      includes: [
        "IT infrastructure planning and modernisation",
        "Cloud migration and cost optimisation",
        "Security reviews, monitoring and access control",
        "Software and application consulting, IoT integration",
        "IT project management",
        "Annual maintenance contracts and on-site support in Bengaluru",
      ],
      linkText: "Explore IT consulting and support services",
    },
  },
  {
    id:          "visualization",
    href:        "/services/visualization",
    num:         "05",
    icon:        <FaCubes />,
    tag:         "3D & Rendering",
    title:       "3D Visualization & Rendering",
    description: "Photorealistic exterior and interior architectural renders, 3D walkthrough animation, product visualization and scan-to-BIM modelling, produced in-house on a fixed production timeline.",
    bullets:     ["Architectural exterior & interior renders", "3D walkthrough animations", "Product visualization & BIM"],
    accent:      "#a855f7",
    detail: {
      heading: "3D visualization and architectural rendering",
      paragraphs: [
        "It is hard to approve, fund or buy something that only exists as drawings. Photorealistic renders and walkthrough animations show a building, interior or product as it will look, so clients, buyers and planning authorities can understand it without reading plans.",
        "We produce exterior and interior architectural renders, 3D walkthroughs, product visualization and scan-to-BIM models, working from CAD files, plans, sketches or reference images. Each project follows a defined sequence — brief and scope confirmation, base modelling, materials and lighting, then final render and colour grade — so you know what to expect at each stage.",
        "Visuals are used for client presentations, real-estate marketing, planning and public consultation, and for spotting design problems before they become costly change orders on site.",
      ],
      forWho: "Architecture and design studios, real-estate developers and marketing teams, product designers and manufacturers, contractors, and urban planners.",
      includes: [
        "Photorealistic exterior and interior renders",
        "3D walkthrough and fly-through animations",
        "Product visualization for catalogues and marketing",
        "CAD and BIM modelling, including scan-to-BIM",
        "Agreed revision rounds and delivery formats confirmed at the brief",
      ],
      linkText: "Explore 3D visualization and rendering services",
    },
  },
  {
    id:          "cad-gis-photogrammetry",
    href:        "/services/cad-gis-photogrammetry",
    num:         "06",
    icon:        <FaDraftingCompass />,
    tag:         "Geospatial",
    title:       "CAD, GIS & Photogrammetry",
    description: "CAD drafting, GIS mapping, drone photogrammetry, LiDAR point cloud processing and terrain modelling, delivered in the formats and coordinate systems your team already uses.",
    bullets:     ["LiDAR point cloud processing", "Drone & aerial photogrammetry", "GIS mapping & CAD drafting"],
    accent:      "#f59e0b",
    detail: {
      heading: "CAD drafting, GIS mapping, LiDAR and photogrammetry",
      paragraphs: [
        "Engineering, construction, utility and planning projects depend on spatial data that is accurate, consistent and in a format the team can actually use. We provide 2D and 3D CAD drafting, GIS mapping and spatial analysis, drone and aerial photogrammetry, and LiDAR point cloud processing.",
        "Raw LiDAR returns and drone images are not useful on their own. We classify point clouds into ground, buildings, vegetation and other classes, remove noise, and generate digital terrain and surface models (DTM and DSM), contours and orthomosaics, using ground control points for accuracy rather than image stitching alone. We also convert data between CAD formats (DWG, DXF) and GIS formats (Shapefile, File Geodatabase, GeoJSON, KML) in both directions.",
        "Every dataset is delivered in the coordinate system, datum, layer standards and file formats you specify, so it lines up with the rest of your project data.",
      ],
      forWho: "Infrastructure, engineering and construction firms, surveyors, utilities, and government and planning bodies — including teams that already have drone or LiDAR data captured.",
      includes: [
        "CAD drafting, as-built drawings and 3D modelling",
        "GIS data management, mapping and spatial analysis",
        "Drone photogrammetry: orthomosaics and 3D models",
        "LiDAR classification, DTM/DSM and contour generation",
        "Utility, infrastructure and asset mapping",
        "CAD-to-GIS and GIS-to-CAD data conversion",
      ],
      linkText: "Explore CAD, GIS, LiDAR and photogrammetry services",
    },
  },
];

const finderOptions: FinderOption[] = [
  {
    problem: "Customers can't find us on Google",
    service: "Digital Marketing & SEO",
    href: "/services/digital-marketing-seo",
    accent: "#f97316",
    why: "When a business is hard to find, the cause is usually technical (pages Google cannot crawl or index), content that does not match what people search for, or weak local signals. SEO fixes those; Google Ads can bring in enquiries while SEO builds.",
    firstStep: "an SEO audit of your site and Google Search Console data, with a prioritised list of fixes.",
  },
  {
    problem: "Our website is slow or outdated",
    service: "Website & Web App Development",
    href: "/services/website-development",
    accent: "#6366f1",
    why: "A slow or dated site loses visitors before they read anything. Sometimes targeted fixes are enough — images, scripts, hosting; sometimes a rebuild on a modern stack is cheaper over time.",
    firstStep: "a review of your current site's speed, mobile experience and structure, with an honest fix-or-rebuild recommendation.",
  },
  {
    problem: "We need a portal, dashboard or booking system",
    service: "Website & Web App Development",
    href: "/services/website-development",
    accent: "#6366f1",
    why: "If a process runs on spreadsheets, a shared inbox and copy-and-paste, a web application can take it over — customer portals, booking systems, admin panels and internal tools connected to the software you already use.",
    firstStep: "mapping the current process and the systems it touches, then scoping the smallest useful first version.",
  },
  {
    problem: "Releases keep breaking things",
    service: "QA & Automation Testing",
    href: "/services/automation-testing",
    accent: "#10b981",
    why: "Repeated regressions mean the parts of the product that matter most are not checked before each release. Automated regression and API tests in your CI/CD pipeline catch them on every change.",
    firstStep: "a risk assessment to decide which user journeys to test first, then automating those.",
  },
  {
    problem: "Our office IT and servers need attention",
    service: "IT Consulting & Support",
    href: "/services/it-consulting",
    accent: "#06b6d4",
    why: "Unplanned outages, ageing servers and unclear security usually come from IT being handled only when something breaks. Planned infrastructure work and scheduled support prevent most of it.",
    firstStep: "an assessment of your current setup; in Bengaluru, an annual maintenance contract for scheduled on-site support.",
  },
  {
    problem: "We're planning a move to the cloud",
    service: "IT Consulting & Support",
    href: "/services/it-consulting",
    accent: "#06b6d4",
    why: "Older systems often have undocumented dependencies, so migrations go best when the current system is understood first. We plan moves to AWS, Azure or Google Cloud in stages.",
    firstStep: "an assessment of what the system does, what is fragile and which data must be preserved, before any migration plan.",
  },
  {
    problem: "We need to show a project before it's built",
    service: "3D Visualization & Rendering",
    href: "/services/visualization",
    accent: "#a855f7",
    why: "Clients, buyers and planning authorities understand a photorealistic render or walkthrough far faster than drawings, and design problems surface before they become change orders on site.",
    firstStep: "sharing your plans, CAD files or sketches so we can confirm scope, views and timeline.",
  },
  {
    problem: "We have drone or LiDAR data to process",
    service: "CAD, GIS & Photogrammetry",
    href: "/services/cad-gis-photogrammetry",
    accent: "#f59e0b",
    why: "Raw point clouds and drone images need classification, accuracy checks and conversion before engineers can use them. We deliver classified point clouds, terrain models, orthomosaics and CAD or GIS files in your coordinate system.",
    firstStep: "telling us the data you have, the area, the accuracy target and the output formats you need.",
  },
];

const stats = [
  { value: "6",    label: "Core Services" },
  { value: "5+",   label: "Years in Business" },
  { value: "5",    label: "Countries Served" },
  { value: "24h",  label: "Reply to Enquiries" },
];

const whyUs = [
  "Design, development, marketing and QA on one team — no hand-offs between agencies",
  "Specialists for each discipline, from React engineers to GIS analysts",
  "Clear scope and a written quote before work starts",
  "Your code, accounts and data stay in your name",
  "Support after launch, from website maintenance to IT AMCs",
  "Based in Bengaluru, working with clients in India, the USA, the UK, the UAE and Australia",
];

const combinations = [
  {
    title: "Launch a website that gets found and works",
    body: "A new site built by our web team, with SEO set up during the build rather than retrofitted, and QA testing across browsers and phones before it goes live.",
    links: [
      { href: "/services/website-development", label: "Website development" },
      { href: "/services/digital-marketing-seo", label: "SEO" },
      { href: "/services/automation-testing", label: "QA testing" },
    ],
  },
  {
    title: "From survey data to presentation visuals",
    body: "LiDAR or drone data processed into accurate terrain and site models, then used as the base for photorealistic renders and walkthroughs of a proposed development.",
    links: [
      { href: "/services/cad-gis-photogrammetry", label: "CAD, GIS & LiDAR" },
      { href: "/services/visualization", label: "3D visualization" },
    ],
  },
  {
    title: "Modernise systems without breaking them",
    body: "An IT assessment and cloud migration plan, a custom web application to replace manual processes, and automated tests so future releases stay safe.",
    links: [
      { href: "/services/it-consulting", label: "IT consulting" },
      { href: "/services/website-development", label: "Web applications" },
      { href: "/services/automation-testing", label: "Test automation" },
    ],
  },
];

const process = [
  {
    title: "Discovery call",
    body: "A short conversation about your business, the problem you want solved and what you already use. There is no obligation attached to it.",
  },
  {
    title: "Scope and quote",
    body: "We confirm what will be delivered, in what format and by when, and send a written quote. Larger projects are broken into phases.",
  },
  {
    title: "Delivery with regular check-ins",
    body: "Work is shared as it progresses — designs, builds, draft renders or sample data — so feedback arrives early, when changes are cheap.",
  },
  {
    title: "Review, testing and handover",
    body: "Everything is checked before it reaches you, and you receive the files, code, accounts or data along with what your team needs to use them.",
  },
  {
    title: "Support and improvement",
    body: "Post-launch support, maintenance plans and ongoing marketing or IT support are available, so the work keeps performing as your business changes.",
  },
];

const faqs: { q: string; a: React.ReactNode }[] = [
  {
    q: "Which of your services do I need?",
    a: (
      <>
        Start from the problem rather than the service name. If customers cannot find you, that is usually{" "}
        <Link href="/services/digital-marketing-seo">SEO and digital marketing</Link>; if your site is slow, outdated or
        does not turn visitors into enquiries, it is often{" "}
        <Link href="/services/website-development">website development</Link>; if releases keep breaking things, it is{" "}
        <Link href="/services/automation-testing">QA and test automation</Link>. If you are not sure, describe the problem
        on a discovery call and we will tell you honestly which service — if any — fits.
      </>
    ),
  },
  {
    q: "Do you work with businesses outside Bengaluru?",
    a: (
      <>
        Yes. We are based in Bengaluru and work with clients across India, the USA, the UK, the UAE and Australia.
        Development, marketing, QA, visualization, GIS and consulting work is done remotely. On-site IT support is
        provided in Bengaluru; for on-site work elsewhere, ask us about your location first.
      </>
    ),
  },
  {
    q: "How much do your services cost?",
    a: (
      <>
        Cost depends on scope, complexity and timeline, so we quote each project after a short discovery call. You
        receive a written quote that states what is included before any work starts.
      </>
    ),
  },
  {
    q: "Can one team handle several services for the same project?",
    a: (
      <>
        Yes, and that is often where the most value is. For example, our developers fix the technical issues our SEO
        team finds, and our QA team tests the sites our developers build. You deal with one team and one point of
        contact instead of coordinating several agencies.
      </>
    ),
  },
  {
    q: "Who owns the work you deliver?",
    a: (
      <>
        For websites and applications, the source code goes into your repository. For marketing, ad accounts,
        analytics and content stay in your name. Ownership and delivery terms for renders, GIS data and other
        deliverables are set out in each proposal before work begins.
      </>
    ),
  },
  {
    q: "Do you provide support after a project is finished?",
    a: (
      <>
        Yes. Website projects include 30 days of post-launch support, with ongoing maintenance available afterwards.{" "}
        <Link href="/services/it-consulting">IT support</Link> can be arranged under an annual maintenance contract, and
        marketing and QA work can continue on a monthly basis.
      </>
    ),
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// SCHEMA
// ─────────────────────────────────────────────────────────────────────────────
const svBreadcrumbNode = breadcrumbFromItems([
  { name: "Home",     url: "/" },
  { name: "Services", url: "/services" },
]);

// Each entry mirrors a card on the page (same name, URL and description).
const svServiceCollectionNode = {
  "@type":       "ItemList",
  "@id":         `${BASE_SAFE}/services#list`,
  name:          "99 Visual Solutions services",
  description:   PAGE_DESCRIPTION,
  url:           `${BASE_SAFE}/services`,
  numberOfItems: services.length,
  itemListElement: services.map((svc, i) => ({
    "@type":  "ListItem",
    position: i + 1,
    url:      `${BASE_SAFE}${svc.href}`,
    name:     svc.title,
    item: {
      "@type":      "Service",
      "@id":        `${BASE_SAFE}${svc.href}#service`,
      name:         svc.title,
      url:          `${BASE_SAFE}${svc.href}`,
      description:  svc.description,
      serviceType:  svc.tag,
      provider:     { "@id": `${BASE_SAFE}/#organization` },
    },
  })),
};

const svPageNode = {
  "@type":       "WebPage",
  "@id":         `${BASE_SAFE}/services#webpage`,
  url:           `${BASE_SAFE}/services`,
  name:          `${PAGE_TITLE} | 99 Visual Solutions`,
  description:   PAGE_DESCRIPTION,
  inLanguage:    "en",
  datePublished: DATE_PUBLISHED,
  dateModified:  DATE_MODIFIED,
  isPartOf:      { "@id": `${BASE_SAFE}/#website` },
  about:         { "@id": `${BASE_SAFE}/#organization` },
  publisher:     { "@id": `${BASE_SAFE}/#organization` },
  breadcrumb:      { "@id": `${BASE_SAFE}/services#breadcrumb` },
  mainEntity:      { "@id": `${BASE_SAFE}/services#list` },
};

const svGraph = buildGraph(
  orgSchema,
  localBusinessSchema,
  websiteSchema,
  svPageNode,
  svBreadcrumbNode,
  svServiceCollectionNode,
);

// Illustrative one-line-per-discipline ticker (decorative, aria-hidden).
const pipeline = [
  { cmd: "web_development",  out: "deployed" },
  { cmd: "seo_audit",        out: "issues prioritised" },
  { cmd: "qa_suite",         out: "regression suite passed" },
  { cmd: "cloud_migration",  out: "plan approved" },
  { cmd: "render_export",    out: "final frames delivered" },
  { cmd: "lidar_scan",       out: "point cloud classified" },
];

const Arrow = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path d="M2 7h10M8 3l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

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
                  Websites, marketing, QA, IT,<br />3D and GIS — <em>one team</em>
                </span>
              </h1>
              <div className="sv-hero__rule" aria-hidden="true" />
              <p className="sv-hero__sub">
                99 Visual Solutions builds websites and web applications, grows them through
                SEO and digital marketing, tests software before it reaches customers, supports
                IT infrastructure, and produces 3D visuals and geospatial data — from Bengaluru,
                for clients across India and abroad.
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
                  {/^\d+/.test(s.value) ? (
                    <>
                      <span className="sv-stat__num" data-count={s.value.match(/^\d+/)![0]}>{s.value.match(/^\d+/)![0]}</span>
                      {s.value.replace(/^\d+/, "") && <span>{s.value.replace(/^\d+/, "")}</span>}
                    </>
                  ) : s.value}
                </div>
                <div className="sv-stat__lbl">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ══ INTRO ════════════════════════════════════════════════════════ */}
        <section className="sv-intro" aria-labelledby="sv-intro-heading">
          <div className="sv-intro__inner" data-reveal>
            <span className="sv-intro__label">Our Approach</span>
            <h2 className="sv-intro__h2" id="sv-intro-heading">
              Technology services that<br />work <em>together</em>
            </h2>
            <p className="sv-intro__p">
              Most businesses end up working with several suppliers: one agency for the website,
              another for marketing, a freelancer for testing, someone else for IT. Every hand-off
              between them costs time, and problems tend to fall into the gaps.{" "}
              <strong>99 Visual Solutions</strong> brings these disciplines into one team, based in
              Bengaluru since 2020.
            </p>
            <p className="sv-intro__p">
              We offer six services. Some clients use one; others combine several on the same
              project — for example a new website with SEO built in and tested before launch, or
              LiDAR survey data turned into a site model and then into presentation renders. Each
              service has its own specialists, and each is explained below with what is included
              and who it suits.
            </p>
          </div>
        </section>

        {/* ══ SERVICE FINDER ═══════════════════════════════════════════════ */}
        <section className="sv-finder" aria-labelledby="sv-finder-heading">
          <div className="sv-finder__inner">
            <div className="sv-services__head" data-reveal>
              <span className="sv-services__label">Not Sure Where to Start?</span>
              <h2 className="sv-services__h2" id="sv-finder-heading">
                Pick the problem you want <em>solved</em>
              </h2>
              <p className="sv-detail__lead">
                Choose the situation closest to yours and we&apos;ll point you to the service that
                usually fixes it — and what a sensible first step looks like.
              </p>
            </div>
            <div data-reveal data-reveal-delay="1">
              <ServiceFinder options={finderOptions} />
            </div>
          </div>
        </section>

        {/* ══ SERVICES GRID ════════════════════════════════════════════════ */}
        <section id="sv-grid" className="sv-services" aria-labelledby="sv-services-heading">
          <div className="sv-services__inner">
            <div className="sv-services__head" data-reveal>
              <span className="sv-services__label">Our Services</span>
              <h2 className="sv-services__h2" id="sv-services-heading">
                Six services to build, grow<br />&amp; <em>run</em> your business online
              </h2>
            </div>
            <div className="sv-grid">
              {services.map((svc, i) => (
                <Link
                  key={svc.id}
                  href={svc.href}
                  className="sv-card"
                  data-reveal
                  data-reveal-delay={i % 3}
                  data-spotlight
                  data-num={svc.num}
                  style={{ "--sv-accent": svc.accent } as React.CSSProperties}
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
                  <span className="sv-card__link">
                    Explore Service
                    <Arrow />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ══ SERVICE DETAILS ══════════════════════════════════════════════ */}
        <section className="sv-detail" aria-labelledby="sv-detail-heading">
          <div className="sv-detail__inner">
            <div className="sv-services__head" data-reveal>
              <span className="sv-services__label">Service Details</span>
              <h2 className="sv-services__h2" id="sv-detail-heading">
                What each service <em>covers</em>
              </h2>
              <p className="sv-detail__lead">
                A closer look at each service: the problems it solves, who it is for and what you
                receive. Each section links to the full service page.
              </p>
            </div>

            <nav className="sv-detail__toc" aria-label="Jump to a service">
              {services.map((svc) => (
                <a key={svc.id} href={`#detail-${svc.id}`} style={{ "--sv-accent": svc.accent } as React.CSSProperties}>
                  {svc.title}
                </a>
              ))}
            </nav>

            {services.map((svc) => (
              <article
                key={svc.id}
                id={`detail-${svc.id}`}
                className="sv-detail__item"
                data-reveal
                data-spotlight
                style={{ "--sv-accent": svc.accent } as React.CSSProperties}
                aria-labelledby={`detail-${svc.id}-h`}
              >
                <div className="sv-detail__main">
                  <span className="sv-detail__num" aria-hidden="true">{svc.num}</span>
                  <h3 className="sv-detail__h3" id={`detail-${svc.id}-h`}>{svc.detail.heading}</h3>
                  {svc.detail.paragraphs.map((p) => (
                    <p key={p.slice(0, 32)} className="sv-detail__p">{p}</p>
                  ))}
                  <p className="sv-detail__for">
                    <strong>Who it is for:</strong> {svc.detail.forWho}
                  </p>
                  <Link href={svc.href} className="sv-detail__link">
                    {svc.detail.linkText}
                    <Arrow />
                  </Link>
                </div>
                <div className="sv-detail__side">
                  <h4 className="sv-detail__h4">What&apos;s included</h4>
                  <ul className="sv-detail__list">
                    {svc.detail.includes.map((item) => (
                      <li key={item}>
                        <FaCheckCircle aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ══ COMBINATIONS ═════════════════════════════════════════════════ */}
        <section className="sv-combo" aria-labelledby="sv-combo-heading">
          <div className="sv-combo__inner">
            <div className="sv-services__head" data-reveal>
              <span className="sv-services__label">Working Together</span>
              <h2 className="sv-services__h2" id="sv-combo-heading">
                How our services <em>combine</em>
              </h2>
              <p className="sv-detail__lead">
                Some of the most useful projects draw on more than one discipline. These are
                combinations clients commonly ask for.
              </p>
            </div>
            <div className="sv-combo__grid">
              {combinations.map((c, i) => (
                <div key={c.title} className="sv-combo__card" data-reveal data-reveal-delay={i} data-spotlight>
                  <h3 className="sv-combo__h3">{c.title}</h3>
                  <p className="sv-combo__p">{c.body}</p>
                  <ul className="sv-combo__links" aria-label={`Services involved: ${c.title}`}>
                    {c.links.map((l) => (
                      <li key={l.href + l.label}>
                        <Link href={l.href}>{l.label}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══ PROCESS ══════════════════════════════════════════════════════ */}
        <section className="sv-process" aria-labelledby="sv-process-heading">
          <div className="sv-process__inner">
            <div className="sv-services__head" data-reveal>
              <span className="sv-services__label">How We Work</span>
              <h2 className="sv-services__h2" id="sv-process-heading">
                What working with us <em>looks like</em>
              </h2>
              <p className="sv-detail__lead">
                The details differ between a website build and a LiDAR project, but every
                engagement follows the same five stages.
              </p>
            </div>
            <ol className="sv-process__list">
              {process.map((step, i) => (
                <li key={step.title} className="sv-process__step" data-reveal data-reveal-delay={i}>
                  <span className="sv-process__num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="sv-process__h3">{step.title}</h3>
                  <p className="sv-process__p">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ══ WHY US ═══════════════════════════════════════════════════════ */}
        <section className="sv-why" aria-labelledby="sv-why-heading">
          <div className="sv-why__inner" data-reveal>
            <div>
              <span className="sv-why__label">Why 99 Visual?</span>
              <h2 className="sv-why__h2" id="sv-why-heading">
                One accountable team,<br />from first call to <em>long-term support</em>
              </h2>
              <p className="sv-why__p">
                You get specialists for each discipline without managing several suppliers. We
                agree the scope in writing, share work as it progresses so there are no surprises
                at the end, and stay available after launch. If a service is not the right fit
                for what you need, we will say so.
              </p>
              <ConsultationCTA className="sv-why__cta" ariaLabel="Start a project with 99 Visual Solutions">
                Start a Project
                <Arrow />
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

        {/* ══ FAQ ══════════════════════════════════════════════════════════ */}
        <section className="sv-faq" aria-labelledby="sv-faq-heading">
          <div className="sv-faq__inner">
            <div className="sv-services__head" data-reveal>
              <span className="sv-services__label">FAQ</span>
              <h2 className="sv-services__h2" id="sv-faq-heading">
                Common questions about <em>our services</em>
              </h2>
            </div>
            {/* Answers are in the HTML whether expanded or not, so they are crawlable. */}
            <div className="sv-faq__list" data-reveal>
              {faqs.map((f, i) => (
                <details key={f.q} className="sv-faq__item" open={i === 0}>
                  <summary className="sv-faq__q">
                    <h3>{f.q}</h3>
                  </summary>
                  <div className="sv-faq__a">{f.a}</div>
                </details>
              ))}
            </div>
            <p className="sv-faq__more">
              Looking for practical guides? Browse our <Link href="/insights">Insights articles</Link>{" "}
              on websites, SEO, testing, GIS and 3D, see <Link href="/work">examples of our work</Link>,
              or <Link href="/contact">contact our team</Link> directly.
            </p>
          </div>
        </section>

        {/* ══ CTA STRIP ════════════════════════════════════════════════════ */}
        <section className="sv-cta" aria-labelledby="sv-cta-heading">
          <div className="sv-cta__orb" aria-hidden="true" />
          <div className="sv-cta__inner" data-reveal>
            <span className="sv-cta__eyebrow">Let&apos;s Build Together</span>
            <h2 className="sv-cta__h2" id="sv-cta-heading">
              Tell us what you&apos;re<br /><em>working on</em>
            </h2>
            <p className="sv-cta__sub">
              Book a free, no-obligation consultation. We&apos;ll listen to what you need,
              suggest which services fit — or tell you if none do — and outline a realistic
              scope and timeline. We reply to enquiries within 24 hours.
            </p>
            <ConsultationCTA className="sv-cta__btn" ariaLabel="Get a free consultation from 99 Visual Solutions">
              Get a Free Consultation
              <Arrow />
            </ConsultationCTA>
          </div>
        </section>

        {/* ══ STICKY MOBILE CTA ═════════════════════════════════════════════ */}
        <div className="sv-sticky-cta">
          <ConsultationCTA className="sv-sticky-cta__btn">Get a Free Quote</ConsultationCTA>
        </div>
      </div>

      <ServicesMotion />
      <Footer />
      <ScrollDown />
      <WhatsAppButton aboveStickyBar />
    </>
  );
}
