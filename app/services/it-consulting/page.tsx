// app/services/it-consulting/page.tsx
// ─────────────────────────────────────────────────────────────────────────────
// IT Consulting — 99 Visual Solutions
//
// THIS REVISION: Hero fully aligned to the /services (hub) page hero, which
//   is now the shared master template across all service pages — same
//   layout, spacing, typography (Space Grotesk / Inter / IBM Plex Mono
//   scales and clamp() values), corner bracket positions, eyebrow/rule/sub
//   treatment, button styling, ticker mechanics, and responsive breakpoints
//   (desktop/tablet/mobile/small-mobile/short-screen). Only the hero
//   heading, description, artwork (banner image), and ticker content stay
//   page-specific — everything else (CSS values, structure, animations)
//   now matches the hub page exactly. The previous badge row (network/
//   security/cloud) has been removed since the hub template's hero has no
//   equivalent row.
//
//   All hero-area and page-wide "contact us" CTAs (hero primary, CTA
//   strip, sticky mobile CTA) now open the ContactPopup modal via the
//   shared ConsultationCTA client wrapper instead of navigating to
//   /contact, matching the hub page's CTA implementation.
//
// Unchanged: metadata, all schema nodes (org/local business/website/page/
// breadcrumb/service/FAQ), PAGE_CANONICAL handling, DATE_MODIFIED hardcoding,
// `benefits` and `services` copy (title/description/highlight/bullets),
// canonical/robots/OG/Twitter tags, H1/H2 hierarchy and text, sections below
// the hero, Header component.
//
// THIS EDIT: "Services · IT Consulting" eyebrow pill in the hero is now
//   orange (#FF8A2E) instead of blue. Only the pill (text, border,
//   background tint, pulsing dot) changed — the shared --itc-blue
//   variable used everywhere else on the page is untouched.
// ─────────────────────────────────────────────────────────────────────────────

import RelatedInsights from '@/app/components/RelatedInsights';
import { preload } from 'react-dom';
import { PAGE_LAST_MODIFIED } from '@/lib/page-dates';
import Link from "next/link";
import Header         from "@/app/components/header";
import Footer         from "@/app/components/footer";
import ScrollDown     from "@/app/components/scrolldown";
import ConsultationCTA from "@/app/components/ConsultationCTA";


import type { Metadata } from "next";
import {
  FaCogs, FaShieldAlt, FaProjectDiagram,
  FaNetworkWired, FaHandsHelping, FaCloud,
  FaLaptopCode, FaMicrochip,
} from "react-icons/fa";

import {
  BASE,
  buildGraph,
  orgSchema,
  localBusinessSchema,
  websiteSchema,
  faqSchema,
  jsonLdString,
} from "@/lib/schema";

const BASE_SAFE      = BASE.replace(/\/$/, "");
const PAGE_CANONICAL = `${BASE_SAFE}/services/it-consulting`;

// ─────────────────────────────────────────────────────────────────────────────
// METADATA — unchanged
// ─────────────────────────────────────────────────────────────────────────────
// Re-render at most hourly so newly published related articles appear
// without a redeploy (see RelatedInsights).
export const revalidate = 3600;

export const metadata: Metadata = {
  // Brand suffix is appended by the root layout's title template.
  title: "IT Consulting & Support in Bangalore",

  description:
    "IT consulting and support company in Bangalore: cloud migration, cybersecurity, IT infrastructure, annual maintenance contracts (AMC), server and network setup.",

  metadataBase: new URL(BASE_SAFE),

  alternates: {
    canonical: PAGE_CANONICAL,
  },

  robots: {
    index:  true,
    follow: true,
    googleBot: {
      index:               true,
      follow:              true,
      "max-image-preview": "large",
      "max-snippet":       -1,
      "max-video-preview": -1,
    },
  },

  openGraph: {
    title:       "IT Consulting & Support in Bangalore | 99 Visual Solutions",
    description: "From cloud migration and cybersecurity to IT infrastructure, software consulting, IoT integration, and project management — 99 Visual Solutions delivers strategic IT consulting worldwide.",
    url:         PAGE_CANONICAL,
    siteName:    "99 Visual Solutions",
    images: [
      {
        url:    `${BASE_SAFE}/images/services/it-consulting-og.jpg`,
        width:  1200,
        height: 630,
        type:   "image/jpeg",
        alt:    "IT Consulting Services by 99 Visual Solutions",
      },
    ],
    locale: "en_US",
    type:   "website",
  },

  twitter: {
    card:        "summary_large_image",
    title:       "IT Consulting & Support in Bangalore | 99 Visual Solutions",
    description: "Cloud migration, cybersecurity, IT infrastructure, IoT integration & software consulting — strategic IT solutions by 99 Visual Solutions for businesses worldwide.",
    site:        "@99VisualSoluti1",
    creator:     "@99VisualSoluti1",
    images: [
      {
        url: `${BASE_SAFE}/images/services/it-consulting-og.jpg`,
        alt: "IT Consulting Services by 99 Visual Solutions",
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
// DATES — unchanged
// ─────────────────────────────────────────────────────────────────────────────
const DATE_PUBLISHED = "2023-01-01";
const DATE_MODIFIED  = PAGE_LAST_MODIFIED['/services/it-consulting']; // shared with app/sitemap.ts — edit lib/page-dates.ts

// ─────────────────────────────────────────────────────────────────────────────
// SCHEMA NODES — unchanged
// ─────────────────────────────────────────────────────────────────────────────
const itcBreadcrumbNode = {
  "@type": "BreadcrumbList",
  "@id":   `${PAGE_CANONICAL}#breadcrumb`,
  "itemListElement": [
    {
      "@type":    "ListItem",
      "position": 1,
      "name":     "Home",
      "item": { "@type": "Thing", "@id": `${BASE_SAFE}/` },
    },
    {
      "@type":    "ListItem",
      "position": 2,
      "name":     "Services",
      "item": { "@type": "Thing", "@id": `${BASE_SAFE}/services` },
    },
    {
      "@type":    "ListItem",
      "position": 3,
      "name":     "IT Consulting",
      "item": { "@type": "Thing", "@id": PAGE_CANONICAL },
    },
  ],
};

const itcServiceNode = {
  "@type":       "Service",
  "@id":         `${PAGE_CANONICAL}#service`,
  "name":        "IT Consulting Services",
  "description": "End-to-end IT consulting including infrastructure planning, cloud migration, cybersecurity, IoT integration, software consulting, and IT project management.",
  "url":         PAGE_CANONICAL,
  "image":       `${BASE_SAFE}/images/services/it-consulting-og.jpg`,
  "serviceType": "IT Consulting",
  "provider":    { "@id": `${BASE_SAFE}/#organization` },
  "areaServed": [
    { "@type": "Country", "name": "India" },
    { "@type": "Country", "name": "United States" },
    { "@type": "Country", "name": "United Kingdom" },
    { "@type": "Country", "name": "United Arab Emirates" },
    { "@type": "Country", "name": "Australia" },
  ],
  "offers": {
    "@type":        "Offer",
    "availability": "https://schema.org/InStock",
    "url":          `${BASE_SAFE}/contact`,
  },
  "hasOfferCatalog": {
    "@type": "OfferCatalog",
    "name":  "IT Consulting Services",
    "itemListElement": [
      { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Installation & System Migration" } },
      { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "IT Infrastructure Planning & Optimization" } },
      { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Cybersecurity & Risk Management" } },
      { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Cloud Migration & Digital Transformation" } },
      { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "IT Project Management & Support" } },
      { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Software & Application Consulting" } },
      { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "IoT & Smart Device Integration" } },
      { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "IT Annual Maintenance Contracts (AMC)" } },
      { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Server, Network & Hardware Installation" } },
    ],
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// FAQ — rendered visibly on the page; the schema is built from the same copy.
// Answers stick to what lib/knowledge.ts confirms about the service.
// ─────────────────────────────────────────────────────────────────────────────
const itcFaqs = [
  {
    question: "What does an IT consultant do for a small business?",
    answer:   "An IT consultant looks at the systems you use now, finds what is slow, risky or costing too much, and recommends what to fix first. For a small business that often means choosing the right software or hosting, planning a move to the cloud, improving security, or comparing vendors before you commit a budget.",
  },
  {
    question: "How much does IT consulting cost?",
    answer:   "It depends on the scope, the number of systems and integrations involved, the technology and the timeline, so we quote each project after a short discovery call. There is no obligation attached to that first conversation.",
  },
  {
    question: "Do you offer annual maintenance contracts (AMC)?",
    answer:   "Yes. An AMC covers preventive maintenance, troubleshooting and regular technical support for your IT infrastructure. It suits businesses that want scheduled support instead of calling someone each time something breaks.",
  },
  {
    question: "Can you move our old software or server to the cloud?",
    answer:   "Yes. We start by assessing the current system: what it does, what is fragile and which data has to be preserved. Only then do we recommend a migration plan and timeline, because older systems often have undocumented dependencies.",
  },
  {
    question: "Do you work with companies outside Bangalore?",
    answer:   "Yes. We are based in Bengaluru and work with clients across India, the USA, the UK, the UAE and Australia. Consulting, cloud and software work can be done remotely. For on-site work outside Bengaluru, ask us about your location first.",
  },
];

const itcFaqNode = {
  ...faqSchema(itcFaqs),
  "@id": `${PAGE_CANONICAL}#faq`,
  mainEntityOfPage: { "@id": `${PAGE_CANONICAL}#webpage` },
};

const itcPageNode = {
  "@type":         "WebPage",
  "@id":           `${PAGE_CANONICAL}#webpage`,
  "url":           PAGE_CANONICAL,
  "name":          "IT Consulting & Support in Bangalore | 99 Visual Solutions",
  "description":   "End-to-end IT consulting: infrastructure planning, cloud migration, cybersecurity, IoT integration, software consulting, and IT project management by 99 Visual Solutions.",
  "inLanguage":    "en",
  "datePublished": DATE_PUBLISHED,
  "dateModified":  DATE_MODIFIED,
  "isPartOf":      { "@id": `${BASE_SAFE}/#website` },
  "about":         { "@id": `${BASE_SAFE}/#organization` },
  "publisher":     { "@id": `${BASE_SAFE}/#organization` },
  "primaryImageOfPage": {
    "@type":   "ImageObject",
    "url":     `${BASE_SAFE}/images/services/it-consulting-og.jpg`,
    "width":   1200,
    "height":  630,
    "caption": "IT Consulting Services by 99 Visual Solutions",
  },
  "speakable": {
    "@type":       "SpeakableSpecification",
    "cssSelector": [".itc-hero__h1", ".itc-hero__sub"],
  },
  "breadcrumb":      { "@id": `${PAGE_CANONICAL}#breadcrumb` },
  "potentialAction": {
    "@type":  "ReadAction",
    "target": [PAGE_CANONICAL],
  },
};

const itcGraph = buildGraph(
  orgSchema,
  localBusinessSchema,
  websiteSchema,
  itcPageNode,
  itcBreadcrumbNode,
  itcServiceNode,
  itcFaqNode,
);

// ─────────────────────────────────────────────────────────────────────────────
// PAGE DATA — unchanged
// ─────────────────────────────────────────────────────────────────────────────
const benefits = [
  { icon: <FaCogs />,           title: "Tailored IT Strategies",       description: "We align IT strategies with your business goals, ensuring technology drives growth, efficiency, and innovation across every department and process." },
  { icon: <FaShieldAlt />,      title: "Robust Cybersecurity",         description: "Protect your business from threats with monitoring, security reviews and secure access control, plus advice on whether you need a specialist penetration test." },
  { icon: <FaNetworkWired />,   title: "Infrastructure Modernisation", description: "Upgrade outdated systems with scalable, future-ready IT infrastructure designed for seamless performance, high availability, and cost efficiency." },
  { icon: <FaCloud />,          title: "Cloud Enablement",             description: "We help you migrate to the cloud securely and efficiently on AWS, Azure, or GCP — optimising costs, improving scalability, and enabling digital transformation." },
  { icon: <FaProjectDiagram />, title: "Expert IT Project Management", description: "From planning to execution, we ensure IT projects are delivered on time, within scope, and aligned with ROI goals through structured agile delivery." },
  { icon: <FaHandsHelping />,   title: "Ongoing IT Support",           description: "Our consultants provide continuous guidance and post-project support, ensuring your IT ecosystem evolves with your changing business needs over time." },
];

const services = [
  {
    id: "installation-migration",
    title: "Installation & System Migration Services",
    description: "Adopting new technology or upgrading existing systems requires precision, expertise, and minimal disruption to your operations. We provide end-to-end installation and migration services, ensuring your new systems, applications, and peripherals are seamlessly integrated into your existing infrastructure.",
    highlight: "From initial setup to full deployment, every step is carefully planned and executed to maintain business continuity, data integrity, and system performance throughout the transition.",
    bullets: ["Installation of servers, routers, systems & peripherals", "Data migration & system upgrades with minimal downtime", "Seamless integration with existing infrastructure and workflows"],
    icon: <FaCogs />,
  },
  {
    id: "it-infrastructure",
    title: "IT Infrastructure Planning & Optimisation",
    description: "A strong digital foundation is critical for business growth and operational efficiency. We design and optimise IT infrastructures that are reliable, scalable, and aligned with your business goals, from network architecture to cloud environments.",
    highlight: "From network architecture to hybrid cloud environments, we ensure your systems are built for performance, security, and future expansion — enabling your business to scale with confidence.",
    bullets: ["Infrastructure design, assessment & capacity planning", "Cloud strategy, migration & resource optimisation", "Cost optimisation, system upgrades & performance tuning"],
    icon: <FaNetworkWired />,
  },
  {
    id: "cloud-transformation",
    title: "Cloud Migration & Digital Transformation",
    description: "Transform your business for the future with seamless cloud migration and strategic digital transformation. We help you move from traditional infrastructure to modern, cloud-powered environments that enhance flexibility, scalability, and operational performance.",
    highlight: "Our end-to-end approach ensures a smooth transition with minimal disruption, empowering your business to stay competitive in a rapidly evolving digital landscape while reducing infrastructure costs.",
    bullets: ["Cloud strategy, migration & modernisation (AWS, Azure, GCP)", "Legacy system transformation & process automation", "Scalable, secure & cost-efficient cloud architecture design"],
    icon: <FaCloud />,
  },
  {
    id: "cybersecurity",
    title: "Cybersecurity & Risk Management",
    description: "In a digital-first world, protecting your business from evolving cyber threats is critical to maintaining trust and operational continuity. We provide end-to-end cybersecurity and risk management solutions that proactively identify vulnerabilities, mitigate risks, and safeguard your systems.",
    highlight: "By combining advanced security technologies with strategic risk assessment, we help you build a resilient digital environment that meets industry compliance standards and protects against modern threats.",
    bullets: ["Risk assessment, vulnerability management & compliance support", "Threat monitoring, incident response & security audits", "Endpoint, network & application security implementation"],
    icon: <FaShieldAlt />,
  },
  {
    id: "project-management",
    title: "IT Project Management & Support",
    description: "Successful digital initiatives require more than just great ideas — they demand structured execution, clear communication, and ongoing support. We provide end-to-end IT project management to ensure your projects are delivered on time, within budget, and aligned with your business goals.",
    highlight: "From planning and resource allocation to deployment and post-launch support, we manage every phase with precision — using agile methodologies, transparent reporting, and dedicated project ownership.",
    bullets: ["Agile project planning, execution & delivery management", "Resource management, risk mitigation & quality assurance", "Ongoing technical support, maintenance & performance monitoring"],
    icon: <FaProjectDiagram />,
  },
  {
    id: "software-consulting",
    title: "Software & Application Consulting",
    description: "Turn your ideas into powerful, scalable digital solutions with expert software and application consulting. We work closely with you to understand your business objectives, challenges, and opportunities — providing strategic guidance on the right technologies and development approaches.",
    highlight: "Whether you're building from scratch, upgrading existing systems, or optimising performance, our consulting ensures your applications are efficient, secure, future-ready, and aligned with your business strategy.",
    bullets: ["Technology selection & solution architecture planning", "Application audit, optimisation & modernisation strategy", "Scalable, secure & performance-driven development guidance"],
    icon: <FaLaptopCode />,
  },
  {
    id: "iot",
    title: "IoT & Smart Device Integration",
    description: "Unlock the power of connected ecosystems with intelligent IoT and smart device integration. We enable seamless communication between devices, applications, and cloud platforms to create efficient, data-driven operational environments for businesses of all sizes.",
    highlight: "From sensors and automation systems to advanced analytics dashboards, our solutions help you monitor, control, and optimise operations in real time — reducing costs and improving decision-making across your organisation.",
    bullets: ["IoT device connectivity & architecture design", "Smart automation & sensor integration", "Real-time data monitoring, analytics & reporting dashboards"],
    icon: <FaMicrochip />,
  },
];

const onsiteServices = [
  { title: "Annual Maintenance Contracts (AMC)", description: "Preventive maintenance, troubleshooting and regular technical support for your office IT, on a schedule." },
  { title: "Server Installation",                description: "Setup, configuration, connectivity and maintenance support for new or replacement servers." },
  { title: "Router & Network Setup",             description: "Router installation, network configuration and help with everyday connectivity problems." },
  { title: "CCTV Installation",                  description: "Camera installation, network connection and basic troubleshooting." },
  { title: "Biometric Attendance & Access",      description: "Installation and configuration of systems that record attendance or control entry." },
  { title: "Operating System Upgrades",          description: "Compatibility checks before upgrading Windows or another operating system, and support afterwards." },
];

const steps = [
  { title: "1. Discovery call",  description: "A short conversation about your business, the problem and what you already use." },
  { title: "2. Assessment",      description: "We review your current systems to see what works, what is fragile and which data must be protected." },
  { title: "3. Scoped proposal", description: "You get a proposal setting out what is included, the approach and the cost." },
  { title: "4. Phased delivery", description: "We start with the changes that bring the most benefit for the least risk." },
];

function serviceById(id: string) {
  return services.find((s) => s.id === id)!;
}

const clusters = [
  {
    id: "infra-migration",
    eyebrow: "Infrastructure & Migration",
    heading: <>Build the <em>foundation</em> right, the first time</>,
    intro: "Installation, infrastructure planning, and cloud transformation — the groundwork everything else runs on.",
    cols: 3,
    ids: ["installation-migration", "it-infrastructure", "cloud-transformation"],
  },
  {
    id: "security-operations",
    eyebrow: "Security & Operations",
    heading: <>Stay protected, stay <em>on schedule</em></>,
    intro: "Cybersecurity and structured project delivery, so growth doesn't come at the cost of risk or missed timelines.",
    cols: 2,
    ids: ["cybersecurity", "project-management"],
  },
  {
    id: "software-connected",
    eyebrow: "Software & Connected Systems",
    heading: <>From applications to <em>connected devices</em></>,
    intro: "Software strategy and IoT integration for businesses building beyond a standard website or internal tool.",
    cols: 2,
    ids: ["software-consulting", "iot"],
  },
];

// Illustrative IT-ops log lines for the signature ticker band.
const pipeline = [
  { cmd: "patch_deploy",   out: "42 systems updated" },
  { cmd: "vuln_scan",      out: "0 critical findings" },
  { cmd: "cloud_sync",     out: "AWS ⇄ Azure synced" },
  { cmd: "backup_verify",  out: "128 snapshots verified" },
  { cmd: "uptime_check",   out: "99.98% (30d)" },
  { cmd: "iot_heartbeat",  out: "1,204 devices online" },
];

// ─────────────────────────────────────────────────────────────────────────────
// PAGE COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
export default function ITConsulting() {
  // The hero image is a CSS background, which the browser only discovers
  // after downloading and parsing the stylesheet. Preloading it lets the
  // largest above-the-fold image (the LCP element) start downloading at once.
  preload('/images/services/it-consulting-hero-banner.jpg', { as: 'image', fetchPriority: 'high' });
  return (
    <>
      <script
        id="schema-itc-graph"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(itcGraph) }}
      />

      <style>{`

        .itc-page{
          --itc-ink:#12141A; --itc-muted:#5B6172; --itc-paper:#F5F6F8; --itc-surface:#FFFFFF;
          --itc-line:#E4E6EC; --itc-blue:#2E5CFF; --itc-green:#37D67A;
          background:var(--itc-paper);
        }
        .itc-sr-only{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0,0,0,0)!important;white-space:nowrap!important;border:0!important;}

        .itc-label{font-family:'IBM Plex Mono',monospace;font-size:.75rem;font-weight:500;letter-spacing:.04em;color:var(--itc-blue);margin-bottom:.9rem;display:block;text-align:center;}
        .itc-h2{font-family:'Space Grotesk',sans-serif;font-size:clamp(1.7rem,3.6vw,2.5rem);font-weight:700;line-height:1.2;letter-spacing:-.015em;color:var(--itc-ink);margin:0 0 1rem;text-align:center;}
        .itc-h2 em{font-style:normal;color:var(--itc-blue);}

        /* ══ HERO — matched exactly to the /services hub page hero.
           Save your banner image to:
           /public/images/services/it-consulting-hero-banner.jpg ── */
        .itc-hero{
          position:relative;height:100vh;width:100%;
          display:flex;flex-direction:column;
          background:
            linear-gradient(90deg, rgba(8,8,8,.94) 0%, rgba(8,8,8,.78) 38%, rgba(8,8,8,.42) 64%, rgba(8,8,8,.18) 100%),
            linear-gradient(180deg, rgba(8,8,8,.20) 0%, rgba(8,8,8,.10) 40%, rgba(8,8,8,.55) 100%),
            url('/images/services/it-consulting-hero-banner.jpg') center center / cover no-repeat;
          background-attachment:scroll;background-color:#080808;background-size:cover;
          overflow:hidden;
        }
        @supports (height: 100svh) { .itc-hero { height: 100svh; } }
        @supports (height: 100dvh) { .itc-hero { height: 100dvh; } }
        @media(max-width:960px){
          .itc-hero{
            background:
              linear-gradient(180deg, rgba(8,8,8,.60) 0%, rgba(8,8,8,.38) 38%, rgba(8,8,8,.82) 100%),
              linear-gradient(0deg, rgba(8,8,8,.30), rgba(8,8,8,.30)),
              url('/images/services/it-consulting-hero-banner.jpg') center center / cover no-repeat;
          }
        }

        .itc-hero__inner{
          position:relative;z-index:10;flex:1 1 auto;min-height:0;
          display:flex;align-items:center;overflow:hidden;
          max-width:1280px;margin:0 auto;width:100%;
          padding:9rem 1.5rem 1.5rem;
          padding-top:max(9rem, calc(env(safe-area-inset-top) + 7rem));
          box-sizing:border-box;
        }
        @media(max-width:960px){ .itc-hero__inner{ padding:7rem 1.25rem 1.25rem; padding-top:max(7rem, calc(env(safe-area-inset-top) + 5.5rem)); } }
        @media(max-width:640px){ .itc-hero__inner{ padding:6.5rem 1rem 1rem; padding-top:max(6.5rem, calc(env(safe-area-inset-top) + 5rem)); } }
        @media(max-width:380px){ .itc-hero__inner{ padding:5.75rem .85rem .85rem; padding-top:max(5.75rem, calc(env(safe-area-inset-top) + 4.5rem)); } }
        @media(max-height:520px){
          .itc-hero__inner{ padding-top:4.25rem; padding-bottom:.75rem; }
          .itc-hero__eyebrow{ margin-bottom:1.1rem; }
          .itc-hero__h1{ margin-bottom:.7rem; font-size:clamp(1.4rem,4.2vh,2.3rem); }
          .itc-hero__rule{ margin-bottom:.8rem; }
          .itc-hero__sub{ margin-bottom:1.2rem; }
        }

        .itc-hero__grain{position:absolute;inset:0;opacity:.028;pointer-events:none;background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");background-size:180px 180px;}
        .itc-corner{position:absolute;width:32px;height:32px;z-index:5;opacity:.2;pointer-events:none;}
        .itc-corner--tl{top:28px;left:28px;border-top:1px solid var(--itc-blue);border-left:1px solid var(--itc-blue);}
        .itc-corner--tr{top:28px;right:28px;border-top:1px solid var(--itc-blue);border-right:1px solid var(--itc-blue);}
        .itc-corner--bl{bottom:120px;left:264px;border-bottom:1px solid var(--itc-blue);border-left:1px solid var(--itc-blue);}
        @media(max-width:480px){ .itc-corner--bl{ left:28px; } }
        .itc-corner--br{bottom:72px;right:28px;border-bottom:1px solid var(--itc-blue);border-right:1px solid var(--itc-blue);}

        .itc-hero__content{animation:itcFadeUp .9s cubic-bezier(.22,1,.36,1) both;text-align:left;padding-left:1.5rem;padding-top:.4rem;max-width:680px;}
        @keyframes itcFadeUp{from{opacity:0;transform:translateY(40px)}to{opacity:1;transform:translateY(0)}}
        @media(max-width:960px){.itc-hero__content{text-align:center;padding-left:0;margin:0 auto;}}

        /* Eyebrow badge — now orange (#FF8A2E), independent of --itc-blue */
        .itc-hero__eyebrow{display:inline-flex;align-items:center;gap:8px;font-family:'IBM Plex Mono',monospace;font-size:11px;font-weight:500;letter-spacing:.06em;color:#FF8A2E;border:1px solid rgba(255,138,46,.28);background:rgba(255,138,46,.08);padding:6px 18px;border-radius:100px;margin-bottom:2rem;backdrop-filter:blur(8px);animation:itcFadeUp .9s cubic-bezier(.22,1,.36,1) .1s both;}
        .itc-hero__dot{width:5px;height:5px;border-radius:50%;background:#FF8A2E;animation:itcPulse 2s ease-in-out infinite;}
        @keyframes itcPulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.3;transform:scale(.6)}}
        .itc-hero__h1{font-family:'Space Grotesk',sans-serif;font-size:clamp(1.6rem,3.4vw,2.7rem);font-weight:700;line-height:1.14;letter-spacing:-.02em;color:#fff;margin:0 0 1.1rem;animation:itcFadeUp .9s cubic-bezier(.22,1,.36,1) .18s both;text-shadow:0 2px 24px rgba(0,0,0,.45);}
        .itc-hero__h1 em{font-style:normal;color:var(--itc-blue);}
        .itc-hero__rule{width:44px;height:1px;background:linear-gradient(90deg,var(--itc-blue),transparent);margin:0 0 1.4rem;animation:itcFadeUp .9s cubic-bezier(.22,1,.36,1) .26s both;}
        @media(max-width:960px){.itc-hero__rule{margin:0 auto 1.4rem;background:linear-gradient(90deg,transparent,var(--itc-blue),transparent);}}
        .itc-hero__sub{font-family:'Inter',sans-serif;font-size:clamp(.92rem,1.6vw,1.05rem);font-weight:300;line-height:1.8;color:rgba(255,255,255,0.78);max-width:560px;margin:0 0 2.6rem;animation:itcFadeUp .9s cubic-bezier(.22,1,.36,1) .34s both;text-shadow:0 1px 12px rgba(0,0,0,.4);}
        @media(max-width:960px){.itc-hero__sub{margin:0 auto 2.6rem;}}

        .itc-hero__actions{display:flex;flex-wrap:wrap;gap:1rem;align-items:center;animation:itcFadeUp .9s cubic-bezier(.22,1,.36,1) .44s both;}
        @media(max-width:960px){.itc-hero__actions{justify-content:center;}}
        .itc-hero__cta{display:inline-flex;align-items:center;gap:10px;font-family:'Inter',sans-serif;font-size:.85rem;font-weight:600;color:#080808;background:linear-gradient(135deg,#6a8bff,var(--itc-blue));padding:14px 32px;border-radius:10px;text-decoration:none;box-shadow:0 8px 32px rgba(46,92,255,.35);transition:transform .2s ease,box-shadow .2s ease;cursor:pointer;border:none;}
        .itc-hero__cta:hover{transform:translateY(-2px);box-shadow:0 14px 40px rgba(46,92,255,.5);}
        .itc-hero__cta--ghost{color:#fff;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.25);backdrop-filter:blur(6px);padding:13px 28px;box-shadow:none;gap:8px;}
        .itc-hero__cta--ghost:hover{background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.45);box-shadow:none;transform:none;}

        .itc-hero__ticker-bar{
          position:relative;z-index:12;flex:0 0 auto;
          background:linear-gradient(180deg, rgba(8,8,8,0) 0%, rgba(8,8,8,.55) 45%, rgba(8,8,8,.9) 100%);
          padding-top:1.5rem;
          padding-bottom:max(.75rem, env(safe-area-inset-bottom));
        }
        .itc-ticker{overflow:hidden;width:100%;padding:clamp(.6rem,1.6vw,.85rem) 0 .25rem;}
        .itc-ticker__track{display:flex;gap:clamp(1.25rem,3.5vw,2.5rem);width:max-content;animation:itcScroll 34s linear infinite;}
        .itc-hero__ticker-bar:hover .itc-ticker__track{animation-play-state:paused;}
        @media(max-width:640px){ .itc-ticker__track{ animation-duration:22s; } }
        @keyframes itcScroll{from{transform:translateX(0);}to{transform:translateX(-50%);}}
        .itc-ticker__item{display:flex;align-items:center;gap:.4rem;font-family:'IBM Plex Mono',monospace;font-size:clamp(.68rem,1.8vw,.8rem);color:rgba(255,255,255,.65);white-space:nowrap;}
        .itc-ticker__item b{color:rgba(255,255,255,.45);}
        .itc-ticker__pass{color:var(--itc-green);}
        .itc-ticker__caption{font-family:'Inter',sans-serif;font-size:.68rem;color:rgba(255,255,255,.6);text-align:right;margin:.2rem 1.5rem 0 0;}
        @media(max-height:520px){
          .itc-hero__ticker-bar{ padding-top:.75rem; }
        }

        /* ══ STICKY MOBILE CTA ══════════════════════════════════════════ */
        .itc-sticky-cta{position:fixed;bottom:0;left:0;right:0;z-index:60;display:none;padding:.85rem 1rem;background:rgba(255,255,255,.92);backdrop-filter:blur(14px);border-top:1px solid var(--itc-line);}
        @media(max-width:760px){.itc-sticky-cta{display:flex;justify-content:center;}}
        .itc-sticky-cta__btn{width:100%;max-width:420px;text-align:center;font-family:'Inter',sans-serif;font-size:.82rem;font-weight:600;color:#fff;background:var(--itc-ink);padding:13px 20px;border-radius:10px;text-decoration:none;border:none;cursor:pointer;}

        /* ══ INTRO — unchanged copy ═══════════════════════════════════════ */
        .itc-intro{background:var(--itc-surface);border-bottom:1px solid var(--itc-line);padding:5.5rem 1.5rem;}
        .itc-intro__inner{max-width:860px;margin:0 auto;text-align:center;}
        .itc-intro__p{font-family:'Inter',sans-serif;font-size:1rem;font-weight:300;line-height:1.85;color:var(--itc-muted);max-width:700px;margin:0 auto .9rem;}
        .itc-intro__p strong{color:var(--itc-ink);font-weight:500;}

        /* ══ SERVICE CLUSTERS (replaces 7 alternating rows) ══════════════ */
        .itc-cluster{padding:4.5rem 1.5rem;border-bottom:1px solid var(--itc-line);}
        .itc-cluster:nth-child(even){background:var(--itc-surface);}
        .itc-cluster__inner{max-width:1180px;margin:0 auto;}
        .itc-cluster__head{max-width:640px;margin-bottom:2.5rem;}
        .itc-cluster__eyebrow{font-family:'IBM Plex Mono',monospace;font-size:.75rem;font-weight:500;color:var(--itc-blue);letter-spacing:.04em;display:block;margin-bottom:.7rem;}
        .itc-cluster__h2{font-family:'Space Grotesk',sans-serif;font-size:clamp(1.4rem,2.6vw,1.9rem);font-weight:700;line-height:1.25;color:var(--itc-ink);margin:0 0 .6rem;}
        .itc-cluster__h2 em{font-style:normal;color:var(--itc-blue);}
        .itc-cluster__intro{font-family:'Inter',sans-serif;font-size:.92rem;font-weight:300;line-height:1.7;color:var(--itc-muted);margin:0;}
        .itc-cluster__grid{display:grid;gap:1.25rem;}
        .itc-cluster__grid--2{grid-template-columns:repeat(2,1fr);}
        .itc-cluster__grid--3{grid-template-columns:repeat(3,1fr);}
        @media(max-width:860px){.itc-cluster__grid--2,.itc-cluster__grid--3{grid-template-columns:1fr;}}

        .itc-card{background:var(--itc-surface);border:1px solid var(--itc-line);border-radius:16px;padding:1.9rem 1.9rem 2rem;transition:border-color .2s ease,transform .2s ease,box-shadow .2s ease;scroll-margin-top:6rem;}
        .itc-cluster:nth-child(even) .itc-card{background:var(--itc-paper);}
        .itc-card:hover{border-color:var(--itc-blue);transform:translateY(-3px);box-shadow:0 20px 40px -24px rgba(18,20,26,.25);}
        .itc-card__icon{width:42px;height:42px;border-radius:10px;background:rgba(46,92,255,.08);color:var(--itc-blue);display:flex;align-items:center;justify-content:center;font-size:1.05rem;margin-bottom:1.1rem;}
        .itc-card__title{font-family:'Space Grotesk',sans-serif;font-size:1.05rem;font-weight:600;color:var(--itc-ink);margin:0 0 .7rem;}
        .itc-card__desc{font-family:'Inter',sans-serif;font-size:.86rem;font-weight:300;line-height:1.75;color:var(--itc-muted);margin:0 0 .8rem;}
        .itc-card__highlight{font-family:'Inter',sans-serif;font-size:.84rem;font-weight:400;line-height:1.7;color:var(--itc-ink);border-left:2px solid var(--itc-blue);padding-left:.9rem;margin:0 0 1.2rem;}
        .itc-card__bullets{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:.5rem;}
        .itc-card__bullets li{font-family:'Inter',sans-serif;font-size:.81rem;color:var(--itc-ink);display:flex;align-items:flex-start;gap:.55rem;}
        .itc-card__bullets li::before{content:'';width:5px;height:5px;border-radius:50%;background:var(--itc-blue);margin-top:.5rem;flex-shrink:0;}

        /* ══ BENEFITS — unchanged copy ═════════════════════════════════════ */
        .itc-benefits{background:var(--itc-paper);padding:5.5rem 1.5rem;}
        .itc-benefits__inner{max-width:1200px;margin:0 auto;}
        .itc-benefits__head{max-width:560px;margin:0 auto 3rem;text-align:center;}
        .itc-benefits__label{font-family:'IBM Plex Mono',monospace;font-size:.75rem;font-weight:500;color:var(--itc-blue);letter-spacing:.04em;display:block;margin-bottom:.8rem;}
        .itc-benefits__h2{font-family:'Space Grotesk',sans-serif;font-size:clamp(1.6rem,3vw,2.2rem);font-weight:700;line-height:1.22;color:var(--itc-ink);margin:0 0 .8rem;}
        .itc-benefits__h2 em{font-style:normal;color:var(--itc-blue);}
        .itc-benefits__sub{font-family:'Inter',sans-serif;font-size:.92rem;font-weight:300;line-height:1.75;color:var(--itc-muted);max-width:520px;margin:0 auto;}
        .itc-benefits__grid{display:grid;grid-template-columns:repeat(3,1fr);gap:1.25rem;}
        @media(max-width:1024px){.itc-benefits__grid{grid-template-columns:repeat(2,1fr);}}
        @media(max-width:640px){.itc-benefits__grid{grid-template-columns:1fr;}}
        @media(min-width:1025px){.itc-benefits__grid--steps{grid-template-columns:repeat(4,1fr);}}
        .itc-benefit-card{background:var(--itc-surface);border:1px solid var(--itc-line);border-radius:16px;padding:1.8rem 1.7rem;transition:border-color .2s ease,transform .2s ease;}
        .itc-benefit-card:hover{border-color:var(--itc-blue);transform:translateY(-3px);}
        .itc-benefit-card__icon{width:40px;height:40px;border-radius:10px;background:rgba(46,92,255,.08);color:var(--itc-blue);display:flex;align-items:center;justify-content:center;font-size:1rem;margin-bottom:1.1rem;}
        .itc-benefit-card__title{font-family:'Space Grotesk',sans-serif;font-size:.95rem;font-weight:600;color:var(--itc-ink);margin-bottom:.5rem;}
        .itc-benefit-card__desc{font-family:'Inter',sans-serif;font-size:.85rem;font-weight:300;line-height:1.75;color:var(--itc-muted);}

        /* ══ CTA ═══════════════════════════════════════════════════════════ */
        .itc-cta{background:var(--itc-surface);border-top:1px solid var(--itc-line);padding:5.5rem 1.5rem;text-align:center;}
        .itc-cta__inner{max-width:560px;margin:0 auto;}
        .itc-cta__eyebrow{font-family:'IBM Plex Mono',monospace;font-size:.75rem;font-weight:500;color:var(--itc-blue);letter-spacing:.04em;display:block;margin-bottom:1rem;}
        .itc-cta__h2{font-family:'Space Grotesk',sans-serif;font-size:clamp(1.7rem,3.4vw,2.4rem);font-weight:700;line-height:1.2;color:var(--itc-ink);margin:0 0 1rem;}
        .itc-cta__h2 em{font-style:normal;color:var(--itc-blue);}
        .itc-cta__sub{font-family:'Inter',sans-serif;font-size:.92rem;font-weight:300;line-height:1.8;color:var(--itc-muted);margin-bottom:2.2rem;}
        .itc-cta__btn{display:inline-flex;align-items:center;gap:10px;font-family:'Inter',sans-serif;font-size:.88rem;font-weight:600;color:#fff;background:var(--itc-ink);padding:14px 30px;border-radius:10px;text-decoration:none;transition:transform .2s ease,background .2s ease;border:none;cursor:pointer;}
        .itc-cta__btn:hover{background:var(--itc-blue);transform:translateY(-2px);}

        @media(prefers-reduced-motion:reduce){
          .itc-page *,.itc-page *::before,.itc-page *::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;}
        }
      `}</style>

      <Header />

      <div className="itc-page">
        {/* ══ HERO ══════════════════════════════════════════════════════════ */}
        <section className="itc-hero" aria-labelledby="itc-hero-heading">
          <div aria-hidden="true">
            <div className="itc-hero__grain" />
          </div>
          <div className="itc-corner itc-corner--tl" aria-hidden="true" />
          <div className="itc-corner itc-corner--tr" aria-hidden="true" />
          <div className="itc-corner itc-corner--bl" aria-hidden="true" />
          <div className="itc-corner itc-corner--br" aria-hidden="true" />

          <nav className="itc-sr-only" aria-label="Breadcrumb">
            <ol style={{ listStyle:"none",margin:0,padding:0 }}>
              <li>
                <a href="/"><span>Home</span></a>
              </li>
              <li>
                <a href="/services"><span>Services</span></a>
              </li>
              <li>
                <a href="/services/it-consulting" aria-current="page">
                  <span>IT Consulting</span>
                </a>
              </li>
            </ol>
          </nav>

          <div className="itc-hero__inner">
            <div className="itc-hero__content">
              {/* SEO: the H1 names the service; the tagline keeps its look as
                  a <p> with the same class (previously the H1 was the tagline). */}
              <h1 className="itc-hero__eyebrow" id="itc-hero-heading">
                <span className="itc-hero__dot" aria-hidden="true" />
                IT Consulting & Support in Bangalore
              </h1>
              <p className="itc-hero__h1">
                Technology strategy measured<br />in <em>uptime</em>, not slides
              </p>
              <div className="itc-hero__rule" aria-hidden="true" />
              <p className="itc-hero__sub">
                Cloud migration, cybersecurity, infrastructure planning and IT
                project management, plus on-site setup and maintenance for
                offices that need hands-on support.
              </p>

              <div className="itc-hero__actions">
                <ConsultationCTA className="itc-hero__cta" ariaLabel="Get a free IT consulting quote from 99 Visual Solutions">
                  Get a Free Quote
                </ConsultationCTA>
                <a href="#services" className="itc-hero__cta itc-hero__cta--ghost" aria-label="Explore IT consulting services from 99 Visual Solutions">
                  Explore Services
                </a>
              </div>
            </div>
          </div>

          <div className="itc-hero__ticker-bar" aria-hidden="true">
            <div className="itc-ticker">
              <div className="itc-ticker__track">
                {[...pipeline, ...pipeline].map((p, i) => (
                  <span className="itc-ticker__item" key={i}>
                    <b>$</b> {p.cmd} <span className="itc-ticker__pass">→ {p.out} ✓</span>
                  </span>
                ))}
              </div>
            </div>
            <p className="itc-ticker__caption">Example output, not live data</p>
          </div>
        </section>

        {/* ══ INTRO — unchanged copy ═══════════════════════════════════════ */}
        <section className="itc-intro" aria-labelledby="itc-intro-heading">
          <div className="itc-intro__inner">
            <span className="itc-label">Our Philosophy</span>
            <h2 className="itc-h2" id="itc-intro-heading">
              Strategic IT consulting for smarter,<br />secure &amp; <em>scalable</em> businesses
            </h2>
            <p className="itc-intro__p">
              At <strong>99 Visual Solutions</strong>, we don't just solve IT challenges — we help you harness
              technology as a powerful growth driver. Our <strong>IT consulting services</strong> deliver
              strategic guidance, robust security, and scalable infrastructure designed to prepare your business
              for the digital future with confidence.
            </p>
            <p className="itc-intro__p">
              Whether you're modernising legacy systems, migrating to the cloud, or strengthening cybersecurity,
              our experts partner with you to deliver{" "}
              <strong>sustainable, cost-effective, and future-ready IT solutions</strong> tailored precisely to
              your business goals and industry requirements.
            </p>
          </div>
        </section>

        {/* ══ SERVICE CLUSTERS — 100% unchanged copy, grouped & iconified ═══ */}
        <div id="services">
          {clusters.map((cluster) => (
            <section key={cluster.id} className="itc-cluster" aria-labelledby={`itc-cluster-h-${cluster.id}`}>
              <div className="itc-cluster__inner">
                <div className="itc-cluster__head">
                  <span className="itc-cluster__eyebrow">{cluster.eyebrow}</span>
                  <h2 className="itc-cluster__h2" id={`itc-cluster-h-${cluster.id}`}>{cluster.heading}</h2>
                  <p className="itc-cluster__intro">{cluster.intro}</p>
                </div>
                <div className={`itc-cluster__grid itc-cluster__grid--${cluster.cols}`}>
                  {cluster.ids.map((id) => {
                    const svc = serviceById(id);
                    return (
                      <article className="itc-card" id={svc.id} key={svc.id} aria-labelledby={`itc-svc-heading-${svc.id}`}>
                        <div className="itc-card__icon" aria-hidden="true">{svc.icon}</div>
                        <h3 className="itc-card__title" id={`itc-svc-heading-${svc.id}`}>{svc.title}</h3>
                        <p className="itc-card__desc">{svc.description}</p>
                        <p className="itc-card__highlight">{svc.highlight}</p>
                        <ul className="itc-card__bullets">
                          {svc.bullets.map((b) => <li key={b}>{b}</li>)}
                        </ul>
                      </article>
                    );
                  })}
                </div>
              </div>
            </section>
          ))}
        </div>

        {/* ══ BENEFITS — unchanged copy ═════════════════════════════════════ */}
        <section className="itc-benefits" aria-labelledby="itc-benefits-heading">
          <div className="itc-benefits__inner">
            <div className="itc-benefits__head">
              <span className="itc-benefits__label">Why Choose Us?</span>
              <h2 className="itc-benefits__h2" id="itc-benefits-heading">
                Partnering with <em>99 Visual</em> IT Consulting
              </h2>
              <p className="itc-benefits__sub">
                IT isn't just a support function — it becomes a competitive advantage. Here's how
                we empower businesses with strategic technology.
              </p>
            </div>
            <div className="itc-benefits__grid">
              {benefits.map((b, i) => (
                <div className="itc-benefit-card" key={i}>
                  <div className="itc-benefit-card__icon" aria-hidden="true">{b.icon}</div>
                  <div className="itc-benefit-card__title">{b.title}</div>
                  <p className="itc-benefit-card__desc">{b.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══ ON-SITE SUPPORT ═══════════════════════════════════════════════ */}
        <section className="itc-benefits" id="it-support" aria-labelledby="itc-onsite-heading" style={{ background: "var(--itc-surface)" }}>
          <div className="itc-benefits__inner">
            <div className="itc-benefits__head">
              <span className="itc-benefits__label">On-Site IT Support</span>
              <h2 className="itc-benefits__h2" id="itc-onsite-heading">
                IT support and <em>AMC services</em> in Bangalore
              </h2>
              <p className="itc-benefits__sub">
                Consulting decides what to do. We also handle the
                hands-on work, from installing servers to keeping the office
                network running.
              </p>
            </div>
            <div className="itc-benefits__grid">
              {onsiteServices.map((o) => (
                <div className="itc-benefit-card" key={o.title}>
                  <h3 className="itc-benefit-card__title">{o.title}</h3>
                  <p className="itc-benefit-card__desc">{o.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══ PROCESS ═══════════════════════════════════════════════════════ */}
        <section className="itc-benefits" aria-labelledby="itc-process-heading">
          <div className="itc-benefits__inner">
            <div className="itc-benefits__head">
              <span className="itc-benefits__label">How It Works</span>
              <h2 className="itc-benefits__h2" id="itc-process-heading">
                How an <em>IT consulting</em> project runs
              </h2>
            </div>
            <div className="itc-benefits__grid itc-benefits__grid--steps">
              {steps.map((st) => (
                <div className="itc-benefit-card" key={st.title}>
                  <h3 className="itc-benefit-card__title">{st.title}</h3>
                  <p className="itc-benefit-card__desc">{st.description}</p>
                </div>
              ))}
            </div>
            <p className="itc-benefits__sub" style={{ textAlign: "center", marginTop: "2rem" }}>
              Need the software built too? See our{" "}
              <Link href="/services/website-development" style={{ color: "var(--itc-blue)", textDecoration: "underline" }}>website and web app development</Link>{" "}
              and{" "}
              <Link href="/services/automation-testing" style={{ color: "var(--itc-blue)", textDecoration: "underline" }}>software testing</Link>{" "}
              services.
            </p>
          </div>
        </section>

        {/* ══ FAQ ═══════════════════════════════════════════════════════════ */}
        <section className="itc-benefits" id="faq" aria-labelledby="itc-faq-heading" style={{ background: "var(--itc-surface)" }}>
          <div className="itc-benefits__inner" style={{ maxWidth: 820 }}>
            <div className="itc-benefits__head">
              <span className="itc-benefits__label">FAQ</span>
              <h2 className="itc-benefits__h2" id="itc-faq-heading">
                IT consulting <em>questions</em>
              </h2>
            </div>
            <div style={{ display: "grid", gap: "1rem" }}>
              {itcFaqs.map((f) => (
                <div className="itc-benefit-card" key={f.question}>
                  <h3 className="itc-benefit-card__title">{f.question}</h3>
                  <p className="itc-benefit-card__desc">{f.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══ CTA STRIP ═════════════════════════════════════════════════════ */}
        <section className="itc-cta" aria-labelledby="itc-cta-heading">
          <div className="itc-cta__inner">
            <span className="itc-cta__eyebrow">Start a Project</span>
            <h2 className="itc-cta__h2" id="itc-cta-heading">
              Ready to transform your <em>IT infrastructure</em>?
            </h2>
            <p className="itc-cta__sub">
              Get in touch with our team for a free consultation. We&apos;ll help you
              map out the right IT strategy to achieve your goals and future-proof your business.
            </p>
            <ConsultationCTA className="itc-cta__btn" ariaLabel="Get a free IT consulting consultation from 99 Visual Solutions">
              Get a Free Consultation
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M2 7h10M8 3l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </ConsultationCTA>
          </div>
        </section>

        {/* ══ STICKY MOBILE CTA ═════════════════════════════════════════════ */}
        <div className="itc-sticky-cta">
          <ConsultationCTA className="itc-sticky-cta__btn">Get a Free Quote</ConsultationCTA>
        </div>
      </div>

      {/* Articles about this service — reverse of the article's "Related Service" link. */}
      <RelatedInsights serviceHref="/services/it-consulting" />
      <Footer />
      <ScrollDown />

    </>
  );
}