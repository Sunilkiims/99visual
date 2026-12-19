// app/careers/page.tsx
// ─────────────────────────────────────────────────────────────────────────────
// Careers page — 99 Visual Solutions
//
// THIS REVISION — brings Hero + CTA in line with the Services page design
// system (app/services/page.tsx), matching the treatment already applied to
// app/about/page.tsx and app/partner/page.tsx:
//   1. Hero rebuilt on the Services mechanism: full-bleed photo banner,
//      fixed 100vh/100dvh/100svh, single left-aligned column, corner
//      brackets, grain texture, docked ticker bar on the hero's bottom edge.
//   2. Recolored to the shared Space Grotesk / Inter / IBM Plex Mono system
//      with the one blue signal accent (--cr-blue); orange eyebrow retained.
//   3. CTA rebuilt to match Services' .sv-cta exactly (light surface, radial
//      orb, Space Grotesk heading), wired through <ConsultationCTA/> so the
//      "talk to us" intent behaves identically across Services/About/
//      Partner/Careers, plus a sticky mobile CTA bar. The "Apply Today" /
//      "View Open Positions" CTAs stay as real navigation (Link/anchor)
//      since those are job-application actions, not consultation requests.
//   4. Career Areas, Why Us, Open Roles, and FAQ sections (content + JSON-LD)
//      are UNCHANGED except where noted below. .cr-hero__h1 / .cr-hero__sub
//      class names are kept so the existing `speakable.cssSelector` entries
//      in careersPageNode keep working.
//
// ── APPLY-NOW UPDATE ─────────────────────────────────────────────────────
//   5. "Apply Today" in the Open Roles list now opens an in-page application
//      modal (JobApplyButton -> JobApplicationModal) instead of navigating
//      to /contact. The modal preselects the clicked role, lets the
//      candidate attach a resume, and posts to /api/apply, which emails the
//      submission via SMTP/Nodemailer. Hero "View Open Positions", the
//      sticky mobile bar, and the closing CTA still link to /contact —
//      say the word if you'd like those converted to the modal too.
//
// ── FAQ UPDATE (this revision) ───────────────────────────────────────────
//   6. Updated the "What jobs is 99 Visual Solutions currently hiring for?"
//      and "How do I apply for a job at 99 Visual Solutions?" FAQ answers
//      to reflect the new in-page Apply flow: candidates now click "Apply
//      Today" next to a role in the Open Roles list, which opens the
//      application modal directly on the page (no redirect to /contact).
//      Emailing a resume to CONTACT_EMAIL is kept as the fallback option.
//      All other FAQ items, JSON-LD, and job postings are unchanged.
//
//   Hero banner image: none yet (see .cr-hero CSS to add one).
// ─────────────────────────────────────────────────────────────────────────────

import { PAGE_LAST_MODIFIED } from '@/lib/page-dates';
import type { Metadata } from "next";
import Link from "next/link";
import Header           from "@/app/components/header";
import Footer           from "@/app/components/footer";
import ScrollDown       from "@/app/components/scrolldown";

import ConsultationCTA  from "@/app/components/ConsultationCTA";
import JobApplyButton   from "@/app/components/JobApplyButton";
import { FaLaptopCode, FaUsers, FaLightbulb, FaRocket } from "react-icons/fa";

import {
  BASE,
  CONTACT_EMAIL,
  buildGraph,
  orgSchema,
  localBusinessSchema,
  websiteSchema,
  breadcrumbFromItems,
  jsonLdString,
} from "@/lib/schema";
import "./careers.css";

// ─────────────────────────────────────────────────────────────────────────────
// METADATA — unchanged
// ─────────────────────────────────────────────────────────────────────────────
export const metadata: Metadata = {
  // Short section label (matches lib/sitelinks.ts) so Google's sitelink for
  // this page reads exactly that; the layout template appends the brand.
  title: "Careers",

  description:
    "Join 99 Visual Solutions: remote roles for web developers, UI/UX designers, 3D visualization artists and digital marketing specialists. See open positions.",

  metadataBase: new URL(BASE),

  alternates: {
    canonical: `${BASE}/careers`,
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
    title: "Careers at 99 Visual Solutions | Web Developer & Design Jobs",
    description:
      "Join 99 Visual Solutions — hiring remote web developers, UI/UX designers, 3D artists & digital marketers. 500+ projects delivered, 5+ years expertise.",
    url: `${BASE}/careers`,
    siteName: "99 Visual Solutions",
    images: [
      {
        url:    `${BASE}/images/og/careers-og.jpg`,
        width:  1200,
        height: 630,
        alt:    "Join 99 Visual Solutions — Web Developer, Designer & Digital Marketing Jobs",
        type:   "image/jpeg",
      },
    ],
    locale: "en_US",
    type:   "website",
  },

  twitter: {
    card:        "summary_large_image",
    title:       "Join Our Team | Careers at 99 Visual Solutions",
    description: "We're hiring remote web developers, UI/UX designers, 3D artists & digital marketers. Build your career with 99 Visual Solutions.",
    site:        "@99VisualSoluti1",
    creator:     "@99VisualSoluti1",
    images: [
      {
        url: `${BASE}/images/og/careers-og.jpg`,
        alt: "Careers at 99 Visual Solutions",
      },
    ],
  },


  authors:         [{ name: "99 Visual Solutions", url: BASE }],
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
const DATE_PUBLISHED    = "2023-01-01T00:00:00+05:30";
const DATE_MODIFIED  = PAGE_LAST_MODIFIED['/careers']; // shared with app/sitemap.ts — edit lib/page-dates.ts
// datePosted was previously `new Date()`, i.e. re-stamped on every build,
// which presents old openings as freshly posted — against Google's
// JobPosting guidelines. It is now the date these four roles were added to
// the site (commit of 2026-05-08). Update it only when a role is genuinely
// (re)posted. validThrough was likewise a rolling "one year from build"
// date; it is omitted until a real closing date exists.
const JOB_DATE_POSTED   = "2026-05-08";

// ─────────────────────────────────────────────────────────────────────────────
// JOB POSTING HELPER — unchanged
// ─────────────────────────────────────────────────────────────────────────────
const jobAddress = {
  "@type":         "PostalAddress",
  addressCountry:  "IN",
};

const hiringOrg = { "@id": `${BASE}/#organization` };

interface JobPosting {
  "@type": string;
  "@id": string;
  title: string;
  description: string;
  datePosted: string;
  employmentType: string;
  workHours: string;
  hiringOrganization: object;
  jobLocation: object;
  jobLocationType: string;
  applicantLocationRequirements: object;
  directApply: boolean;
  url: string;
  industry: string;
  occupationalCategory: string;
  skills: string;
  responsibilities: string;
  qualifications: string;
  baseSalary: object;
  jobBenefits: string;
}

const makeJobPosting = (
  id: string,
  title: string,
  description: string,
  skills: string[],
  responsibilities: string[],
  qualifications: string[]
): JobPosting => ({
  "@type":          "JobPosting",
  "@id":            `${BASE}/careers#${id}`,
  title,
  description,
  datePosted:       JOB_DATE_POSTED,
  employmentType:   "FULL_TIME",
  workHours:        "Monday–Friday, 09:00–18:00 IST",
  hiringOrganization: hiringOrg,
  jobLocation: {
    "@type": "Place",
    name:    "99 Visual Solutions (Remote)",
    address: jobAddress,
  },
  jobLocationType: "TELECOMMUTE",
  applicantLocationRequirements: { "@type": "Country", name: "India" },
  // Applications are submitted from the in-page form on /careers.
  directApply: true,
  url:         `${BASE}/careers`,
  industry:    "Information Technology",
  occupationalCategory: title,
  skills:          skills.join(", "),
  responsibilities: responsibilities.join(" "),
  qualifications:  qualifications.join(" "),
  baseSalary: {
    "@type": "MonetaryAmount",
    currency: "INR",
    value: {
      "@type":   "QuantitativeValue",
      unitText:  "YEAR",
      minValue:  300000,
      maxValue:  1200000,
    },
  },
  jobBenefits:
    "Competitive salary, professional development budget, collaborative team culture, real-world global project exposure, mentorship programme.",
});

// ─────────────────────────────────────────────────────────────────────────────
// FAQ DATA — UPDATED (apply flow now in-page, no /contact redirect)
// ─────────────────────────────────────────────────────────────────────────────
const faqItems = [
  {
    question: "What jobs is 99 Visual Solutions currently hiring for?",
    answer:
      `99 Visual Solutions is actively hiring for four remote roles: Web Developer, UI/UX Designer, Digital Marketing Specialist, and 3D Visualization Artist. All positions are full-time and open to candidates working remotely from anywhere in India. To apply, click "Apply Today" next to any role in the Open Positions section on this page — it opens an application form right here where you can attach your resume, or you can email ${CONTACT_EMAIL} with your resume and portfolio.`,
  },
  {
    question: "Is 99 Visual Solutions a good company for freshers?",
    answer:
      "Yes, 99 Visual Solutions offers structured mentorship, continuous learning opportunities, and hands-on exposure to real global projects from day one. It is an excellent environment for freshers and early-career professionals looking to grow quickly in web development, design, or digital marketing. Our team fosters a collaborative culture where new talent is given real responsibilities and room to grow.",
  },
  {
    question: "Does 99 Visual Solutions offer remote or hybrid work options?",
    answer:
      "Yes — 99 Visual Solutions is a remote-first company, and all open roles are available for fully remote work. Our team has extensive experience collaborating across time zones on international projects, so you can work from wherever suits you best. Click \"Apply Today\" on the role you're interested in to start your application and discuss your working setup during the interview process.",
  },
  {
    question: "How do I apply for a job at 99 Visual Solutions?",
    answer:
      `Scroll to the Open Positions section on this page and click "Apply Today" next to the role you want — it opens an application form directly on the page where you can fill in your details and attach your resume, no redirect required. Alternatively, email us directly at ${CONTACT_EMAIL} with the job title in the subject line. Our hiring team reviews all applications and reaches out about suitable openings within a few business days. We welcome applications from freshers and experienced professionals alike.`,
  },
  {
    question: "How much experience does 99 Visual Solutions have?",
    answer:
      "99 Visual Solutions was founded in 2020 and has over 5 years of industry experience. The company has successfully delivered more than 500 projects across web development, 3D visualisation, SEO, digital marketing, CAD/GIS, and QA testing for clients in India, the USA, UK, Australia, and the UAE. Our team brings deep domain expertise to every engagement.",
  },
  {
    question: "What is the salary range for jobs at 99 Visual Solutions?",
    answer:
      "Compensation is competitive and commensurate with experience and role. Typical annual packages range from ₹3 LPA for entry-level positions to ₹12 LPA or more for senior roles. Benefits include a professional development budget, mentorship programme, and exposure to global projects across India, USA, UK, UAE, and Australia. Final compensation is discussed during the interview process.",
  },
  {
    question: "What technologies does the web development team at 99 Visual Solutions use?",
    answer:
      "The development team primarily works with React, Next.js, TypeScript, Node.js, and Tailwind CSS for frontend development. Projects also involve REST APIs, PostgreSQL, and cloud deployments on AWS, Azure, and GCP. Frontend developers are expected to have a solid understanding of Core Web Vitals, SEO best practices, and responsive design principles.",
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// SCHEMA — unchanged
// ─────────────────────────────────────────────────────────────────────────────
const careersBreadcrumbNode = breadcrumbFromItems([
  { name: "Home",    url: "/" },
  { name: "Careers", url: "/careers" },
]);

const careersFaqNode = {
  "@type":          "FAQPage",
  "@id":            `${BASE}/careers#faq`,
  mainEntityOfPage: { "@id": `${BASE}/careers#webpage` },
  mainEntity: faqItems.map(({ question, answer }) => ({
    "@type":        "Question",
    name:           question,
    acceptedAnswer: {
      "@type": "Answer",
      text:    answer,
    },
  })),
};

const careersPageNode = {
  "@type":       "WebPage",
  "@id":         `${BASE}/careers#webpage`,
  url:           `${BASE}/careers`,
  name:          "Careers at 99 Visual Solutions | Web Developer & Design Jobs",
  description:
    "Explore open remote positions at 99 Visual Solutions: web developers, UI/UX designers, 3D visualization artists, SEO & digital marketing specialists. Apply today.",
  inLanguage:    "en",
  datePublished: DATE_PUBLISHED,
  dateModified:  DATE_MODIFIED,
  isPartOf:      { "@id": `${BASE}/#website` },
  about:         { "@id": `${BASE}/#organization` },
  publisher:     { "@id": `${BASE}/#organization` },
  primaryImageOfPage: {
    "@type":   "ImageObject",
    "@id":     `${BASE}/careers#primaryimage`,
    url:       `${BASE}/images/og/careers-og.jpg`,
    width:     1200,
    height:    630,
    caption:   "Careers at 99 Visual Solutions — Web Developer, Designer & Digital Marketing Jobs",
  },
  speakable: {
    "@type":     "SpeakableSpecification",
    cssSelector: [".cr-hero__h1", ".cr-hero__sub"],
  },
  breadcrumb:      { "@id": `${BASE}/careers#breadcrumb` },
  potentialAction: { "@type": "ReadAction", target: [`${BASE}/careers`] },
};

const itemListNode = {
  "@type":       "ItemList",
  "@id":         `${BASE}/careers#joblist`,
  name:          "Open Positions at 99 Visual Solutions",
  description:
    "Current job openings at 99 Visual Solutions across web development, UI/UX design, digital marketing, and 3D visualisation.",
  url:           `${BASE}/careers`,
  numberOfItems: 4,
  itemListElement: [
    { "@type": "ListItem", position: 1, item: { "@id": `${BASE}/careers#job-web-developer` } },
    { "@type": "ListItem", position: 2, item: { "@id": `${BASE}/careers#job-uiux-designer` } },
    { "@type": "ListItem", position: 3, item: { "@id": `${BASE}/careers#job-digital-marketing` } },
    { "@type": "ListItem", position: 4, item: { "@id": `${BASE}/careers#job-3d-artist` } },
  ],
};

const careersGraph = buildGraph(
  orgSchema,
  localBusinessSchema,
  websiteSchema,
  careersPageNode,
  careersBreadcrumbNode,
  itemListNode,
  makeJobPosting(
    "job-web-developer",
    "Web Developer",
    `Join 99 Visual Solutions as a remote Web Developer. Build scalable, performant web applications and platforms for global clients using modern React and Next.js stacks. Collaborate with designers, QA engineers, and project managers to deliver pixel-perfect, accessible digital products. To apply, visit ${BASE}/contact or email ${CONTACT_EMAIL}.`,
    ["React", "Next.js", "TypeScript", "Node.js", "REST APIs", "Git", "Tailwind CSS", "PostgreSQL"],
    [
      "Design and implement scalable front-end and back-end web solutions.",
      "Write clean, maintainable, and well-documented code.",
      "Collaborate with UI/UX designers to translate wireframes into production-ready interfaces.",
      "Optimise applications for maximum speed, SEO, and accessibility.",
      "Participate in code reviews and contribute to team knowledge sharing.",
    ],
    [
      "1–5 years of professional web development experience.",
      "Proficiency in React or Next.js; TypeScript a strong plus.",
      "Understanding of web performance, Core Web Vitals, and SEO fundamentals.",
      "Bachelor's degree in Computer Science, Engineering, or equivalent practical experience.",
    ]
  ),
  makeJobPosting(
    "job-uiux-designer",
    "UI/UX Designer",
    `99 Visual Solutions is hiring a remote UI/UX Designer. Create intuitive, human-centred designs that elevate every user touchpoint and brand interaction. Own the full design process — from research and wireframes through to high-fidelity prototypes and design system maintenance. To apply, visit ${BASE}/contact or email ${CONTACT_EMAIL}.`,
    ["Figma", "Adobe XD", "Prototyping", "User Research", "Design Systems", "Accessibility", "Interaction Design"],
    [
      "Lead end-to-end UX/UI design for web and mobile products.",
      "Conduct user research, usability testing, and competitive analysis.",
      "Build and maintain a scalable design system and component library.",
      "Collaborate closely with developers to ensure accurate implementation.",
      "Present design rationale and iterate based on stakeholder feedback.",
    ],
    [
      "2+ years of professional UI/UX design experience.",
      "Expert-level proficiency in Figma or equivalent design tooling.",
      "Strong portfolio demonstrating user-centred design thinking.",
      "Bachelor's degree in Design, HCI, or equivalent practical experience.",
    ]
  ),
  makeJobPosting(
    "job-digital-marketing",
    "Digital Marketing Specialist",
    `99 Visual Solutions is looking for a remote Digital Marketing Specialist. Drive measurable growth through SEO, paid campaigns (Google Ads, Meta Ads), content strategy, and data-backed creative execution. Own performance metrics and report directly to leadership. To apply, visit ${BASE}/contact or email ${CONTACT_EMAIL}.`,
    ["SEO", "Google Ads", "Meta Ads", "Google Analytics 4", "Content Marketing", "Email Marketing", "Copywriting", "Ahrefs", "SEMrush"],
    [
      "Plan, execute, and optimise multi-channel digital marketing campaigns.",
      "Lead on-page and off-page SEO strategy to improve organic rankings.",
      "Manage paid media budgets and maximise ROAS.",
      "Produce regular performance reports and actionable insights for stakeholders.",
      "Collaborate with design and development teams on landing pages and creative assets.",
    ],
    [
      "2+ years of hands-on digital marketing or SEO experience.",
      "Proven track record of improving organic traffic and/or paid campaign ROI.",
      "Google Ads and Analytics certifications preferred.",
      "Bachelor's degree in Marketing, Communications, or related field.",
    ]
  ),
  makeJobPosting(
    "job-3d-artist",
    "3D Visualization Artist",
    `99 Visual Solutions is hiring a remote 3D Visualization Artist. Create photorealistic 3D renders, animations, and interactive experiences for architecture, product, and GIS projects. Work alongside our CAD/GIS and development teams on next-generation visualisation pipelines. To apply, visit ${BASE}/contact or email ${CONTACT_EMAIL}.`,
    ["3ds Max", "Blender", "V-Ray", "Unreal Engine", "AutoCAD", "Photoshop", "After Effects", "GIS"],
    [
      "Produce high-quality 3D models, renders, and animations for client projects.",
      "Collaborate with CAD/GIS teams to integrate geospatial data into visualisations.",
      "Develop interactive real-time experiences using Unreal Engine or similar.",
      "Maintain quality standards and meet project deadlines in a fast-paced environment.",
    ],
    [
      "2+ years of professional 3D visualisation experience.",
      "Strong portfolio across architectural, product, or GIS visualisation.",
      "Proficiency in 3ds Max or Blender and a render engine (V-Ray, Corona, or Cycles).",
      "Degree in Architecture, Fine Arts, Animation, or equivalent practical experience.",
    ]
  ),
  careersFaqNode,
);

// ─────────────────────────────────────────────────────────────────────────────
// PAGE DATA
// ─────────────────────────────────────────────────────────────────────────────
const careerAreas = [
  {
    icon:     FaLaptopCode,
    accent:   "#6366f1",
    label:    "Development",
    jobTitle: "Web Developer",
    desc:     "Build scalable web apps and platforms powering global businesses with modern React and Next.js stacks.",
  },
  {
    icon:     FaUsers,
    accent:   "#22d3ee",
    label:    "Design & UX",
    jobTitle: "UI/UX Designer",
    desc:     "Create intuitive, human-centered designs that elevate every user touchpoint and brand interaction.",
  },
  {
    icon:     FaLightbulb,
    accent:   "#fbbf24",
    label:    "Innovation",
    jobTitle: "3D Visualization Artist",
    desc:     "Work on AI, 3D visualization, GIS, and next-generation technologies that redefine industries.",
  },
  {
    icon:     FaRocket,
    accent:   "#f97316",
    label:    "Digital Marketing",
    jobTitle: "Digital Marketing Specialist",
    desc:     "Drive measurable growth with SEO, paid campaigns, and data-backed creative strategies.",
  },
];

const whyItems = [
  {
    num:   "01",
    title: "Growth & Learning",
    desc:  "Continuous mentorship, structured learning paths, and real-world global project experience that accelerates your career trajectory.",
  },
  {
    num:   "02",
    title: "Collaborative Culture",
    desc:  "A supportive, diverse, and creative team environment that values your voice and ideas at every level.",
  },
  {
    num:   "03",
    title: "Impactful Projects",
    desc:  "Work on meaningful projects for clients in the US, UK, AU, and UAE that create tangible business impact and push your craft further.",
  },
];

const openRoles = [
  { title: "Web Developer",                dept: "Development", type: "Full-time", loc: "Remote" },
  { title: "UI/UX Designer",               dept: "Design",      type: "Full-time", loc: "Remote" },
  { title: "Digital Marketing Specialist", dept: "Marketing",   type: "Full-time", loc: "Remote" },
  { title: "3D Visualization Artist",      dept: "Innovation",  type: "Full-time", loc: "Remote" },
];

// Illustrative ticker, mirrors the mechanism on Services/About/Partner.
const pipeline = [
  { cmd: "open_roles",       out: "4 hiring now" },
  { cmd: "web_developer",    out: "react · next.js" },
  { cmd: "ui_ux_designer",   out: "figma · systems" },
  { cmd: "3d_artist",        out: "3ds max · blender" },
  { cmd: "marketing_lead",   out: "seo · paid media" },
  { cmd: "team_culture",     out: "mentorship built-in" },
];

const stats = [
  { value: "4",    label: "Open Roles" },
  { value: "500+", label: "Projects Delivered" },
  { value: "5+",   label: "Years Active" },
  { value: "50+",  label: "Team Members" },
];

// ─────────────────────────────────────────────────────────────────────────────
// PAGE COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
export default function CareersPage() {
  return (
    <>
      <script
        id="schema-careers-graph"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(careersGraph) }}
      />


      <Header />

      <div className="cr-page">
        {/* ══ HERO ════════════════════════════════════════════════════════════ */}
        <section className="cr-hero" aria-labelledby="cr-hero-heading" id="careers-hero">
          <div aria-hidden="true">
            <div className="cr-hero__grain" />
          </div>
          <div className="cr-corner cr-corner--tl" aria-hidden="true" />
          <div className="cr-corner cr-corner--tr" aria-hidden="true" />
          <div className="cr-corner cr-corner--bl" aria-hidden="true" />
          <div className="cr-corner cr-corner--br" aria-hidden="true" />

          <nav className="cr-sr-only" aria-label="Breadcrumb">
            <ol>
              <li><Link href="/">Home</Link></li>
              <li><a href="/careers" aria-current="page">Careers</a></li>
            </ol>
          </nav>

          <div className="cr-hero__inner">
            <div className="cr-hero__content">
              <div className="cr-hero__eyebrow" aria-hidden="true">
                <span className="cr-hero__dot" />
                Now Hiring · Remote-First
              </div>
              <h1 className="cr-hero__h1" id="cr-hero-heading">
                Create Technology That <em>Makes an Impact</em>
              </h1>
              <div className="cr-hero__rule" aria-hidden="true" />
              <p className="cr-hero__sub">
                Join a team of innovators, creators, and problem-solvers who
                shape the future of digital experiences together.
              </p>
              <div className="cr-hero__actions">
                <a href="#open-roles" className="cr-hero__btn--primary" aria-label="View open remote positions at 99 Visual Solutions">
                  View Open Positions
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                    <path d="M7 2v10M3 8l4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </a>
                <ConsultationCTA className="cr-hero__btn--ghost" ariaLabel="Ask 99 Visual Solutions about working here">
                  Ask Us Anything
                </ConsultationCTA>
              </div>
            </div>
          </div>

          <div className="cr-hero__ticker-bar" aria-hidden="true">
            <div className="cr-ticker">
              <div className="cr-ticker__track">
                {[...pipeline, ...pipeline].map((p, i) => (
                  <span className="cr-ticker__item" key={i}>
                    <b>$</b> {p.cmd} <span className="cr-ticker__pass">→ {p.out} ✓</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ══ STATS STRIP ═════════════════════════════════════════════════ */}
        <div className="cr-stats" aria-label="Company statistics">
          <div className="cr-stats__inner">
            {stats.map((s) => (
              <div key={s.label}>
                <div className="cr-stat__val">
                  {s.value.includes("+")
                    ? <>{s.value.replace("+", "")}<span>+</span></>
                    : s.value}
                </div>
                <div className="cr-stat__lbl">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ══ CAREER AREAS — unchanged ════════════════════════════════════ */}
        <section id="careers" className="c-areas" aria-labelledby="c-areas-heading">
          <div className="c-areas__header">
            <span className="c-section-label">What we do</span>
            <h2 className="c-section-h2" id="c-areas-heading">Career Opportunities</h2>
            <p className="c-section-sub" style={{ margin:"0 auto" }}>
              Four disciplines, one shared mission — craft exceptional digital experiences
              that move the world forward.
            </p>
          </div>
          <div className="c-areas__grid" role="list">
            {careerAreas.map(({ icon: Icon, accent, label, jobTitle, desc }) => (
              <article className="c-area-card" key={label} role="listitem" aria-label={label}>
                <div className="c-area-card__icon-wrap" style={{ color: accent }} aria-hidden="true"><Icon /></div>
                <h3 className="c-area-card__title">{label}</h3>
                <div className="c-area-card__job">Role: {jobTitle}</div>
                <p className="c-area-card__desc">{desc}</p>
                <div className="c-area-card__line" style={{ background:`linear-gradient(90deg, ${accent}, transparent)` }} aria-hidden="true" />
              </article>
            ))}
          </div>
        </section>

        {/* ══ WHY WORK WITH US — unchanged ═════════════════════════════════ */}
        <section className="c-why" aria-labelledby="c-why-heading">
          <div className="c-why__inner">
            <div className="c-why__layout">
              <div>
                <span className="c-section-label">Why us</span>
                <h2 className="c-section-h2" id="c-why-heading" style={{ marginBottom:"2.5rem" }}>
                  Why build your career<br />at 99 Visual Solutions?
                </h2>
                <div className="c-why__items">
                  {whyItems.map(({ num, title, desc }) => (
                    <div className="c-why__item" key={num}>
                      <span className="c-why__num" aria-hidden="true">{num}</span>
                      <div>
                        <h3 className="c-why__item-title">{title}</h3>
                        <p className="c-why__item-desc">{desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <dl className="c-why__visual" aria-label="99 Visual Solutions — company highlights">
                <div className="c-why__stat"><dt className="c-why__stat-label">Years of expertise</dt><dd className="c-why__stat-num">5+</dd></div>
                <div className="c-why__divider" aria-hidden="true" />
                <div className="c-why__stat"><dt className="c-why__stat-label">Projects delivered</dt><dd className="c-why__stat-num">500+</dd></div>
                <div className="c-why__divider" aria-hidden="true" />
                <div className="c-why__stat"><dt className="c-why__stat-label">Team members globally</dt><dd className="c-why__stat-num">50+</dd></div>
                <div className="c-why__divider" aria-hidden="true" />
                <div className="c-why__stat"><dt className="c-why__stat-label">Core service domains</dt><dd className="c-why__stat-num">6</dd></div>
              </dl>
            </div>
          </div>
        </section>

        {/* ══ OPEN ROLES ═══════════════════════════════════════════════════
             "Apply Today" now opens JobApplyButton's modal (jobTitle
             preselected, full role list offered in the dropdown) instead of
             navigating to /contact. */}
        <section id="open-roles" className="c-roles" aria-labelledby="c-roles-heading">
          <div className="c-roles__inner">
            <div className="c-roles__header">
              <span className="c-section-label">Open positions</span>
              <h2 className="c-section-h2" id="c-roles-heading">Current Remote Job Openings</h2>
              <p className="c-section-sub" style={{ margin:"0 auto" }}>
                We&apos;re actively hiring across all disciplines. Don&apos;t see a perfect fit?
                Apply anyway — we&apos;re always interested in exceptional talent.
              </p>
            </div>
            <ul className="c-roles__list" aria-label="Open remote job listings at 99 Visual Solutions">
              {openRoles.map(({ title, dept, type, loc }) => (
                <li className="c-role-row" key={title}>
                  <div className="c-role-row__left">
                    <h3 className="c-role-row__title">{title}</h3>
                    <div className="c-role-row__meta">
                      <span className="c-role-row__tag c-role-row__tag--open">Now Hiring</span>
                      <span className="c-role-row__tag">{dept}</span>
                      <span className="c-role-row__tag">{type}</span>
                      <span className="c-role-row__tag">{loc}</span>
                    </div>
                  </div>
                  <JobApplyButton
                    jobTitle={title}
                    jobOptions={openRoles.map((r) => r.title)}
                    className="c-role-row__apply"
                    ariaLabel={`Apply for the remote ${title} position at 99 Visual Solutions`}
                  >
                    Apply Today
                    <svg width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                      <path d="M3 7h8M7 3l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </JobApplyButton>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ══ FAQ — UPDATED answers only, JSON-LD only, no microdata ══════════ */}
        <section className="c-faq" aria-labelledby="c-faq-heading">
          <div className="c-faq__inner">
            <div className="c-faq__header">
              <span className="c-section-label">Common questions</span>
              <h2 className="c-section-h2" id="c-faq-heading">Frequently Asked Questions</h2>
              <p className="c-section-sub" style={{ margin:"0 auto" }}>
                Everything you need to know about working at 99 Visual Solutions.
              </p>
            </div>

            <div className="cr-faq__list">
              {faqItems.map(({ question, answer }, i) => (
                <details key={i} className="cr-faq__item">
                  <summary className="cr-faq__q">
                    <span className="cr-faq__q-text">{question}</span>
                    <span className="cr-faq__chevron" aria-hidden="true">
                      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                        <path
                          d="M4.5 6.75L9 11.25L13.5 6.75"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  </summary>
                  <div className="cr-faq__a">
                    <p>{answer}</p>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ══ CTA ═════════════════════════════════════════════════════════════ */}
        <section className="cr-cta" aria-labelledby="cr-cta-heading">
          <div className="cr-cta__orb" aria-hidden="true" />
          <div className="cr-cta__inner">
            <span className="cr-cta__eyebrow">Join Our Team</span>
            <h2 className="cr-cta__h2" id="cr-cta-heading">
              Ready to shape the<br /><em>future together?</em>
            </h2>
            <p className="cr-cta__sub">
              Join a team that thrives on innovation, creativity, and delivering
              excellence across web development, design, and digital marketing.
              We invest in people who are curious, driven, and bold.
            </p>
            <Link href="/contact" className="cr-cta__btn" aria-label="Apply for a remote job at 99 Visual Solutions">
              Join Our Team
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M3 7h8M7 3l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </Link>
          </div>
        </section>

        {/* ══ STICKY MOBILE CTA ═══════════════════════════════════════════ */}
        <div className="cr-sticky-cta">
          <Link href="/contact" className="cr-sticky-cta__btn">Apply Today</Link>
        </div>
      </div>

      <Footer />
      <ScrollDown />
      </>
  );
}