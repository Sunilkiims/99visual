// app/components/HomeContent.tsx
'use client';

import { Cormorant_Garamond, DM_Sans } from 'next/font/google';
import Link             from 'next/link';
import Header           from './header';
import HomeScreenSlider from './homeslider';
import WhyWeAre         from './whyweare';
import Story            from './Story';
import Marqueee         from './marquee';
import OurServices      from './ourservices';
import WeServe          from './weserve';
import Footer           from './footer';
import ScrollDown       from './scrolldown';
import Chatbot          from './chatbot';
import Whatsappbutton   from './wahtsappbutton';
import { InViewObserver, FactStrip } from './infographics';

// Links inside the intro paragraph: same text colour, with a soft orange
// underline so they read as links without breaking the paragraph.
const introLink: React.CSSProperties = {
  color: 'rgba(255,255,255,0.78)',
  textDecoration: 'underline',
  textDecorationColor: 'rgba(249,115,22,.55)',
  textUnderlineOffset: '3px',
};

// Facts already stated in the About copy on this page — animated, not added.
const ABOUT_FACTS = [
  { value: '500+', label: 'Projects delivered' },
  { value: '2020', label: 'Founded in Bengaluru' },
  { value: '5',    label: 'Countries served' },
  { value: '6',    label: 'Specialised disciplines' },
];

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-dm-sans',
  display: 'swap',
});

interface HomeContentProps {
  insights: React.ReactNode;
}

export default function HomeContent({ insights }: HomeContentProps) {
  return (
    <>
      <div className={`${cormorant.variable} ${dmSans.variable}`}>
        {/* 1. Navigation */}
        <Header />

        {/* 2. Hero slider */}
        <HomeScreenSlider />

        {/* 3. Why We Are + Industries We Serve */}
        <WhyWeAre />

        {/* 4. Brand story strip */}
        <Story />

        {/* 5. Marquee — animated keyword/trust strip */}
        <Marqueee />

        {/* 6. About — dark full-width section */}
        <section
          aria-label="About 99 Visual Solutions"
          id="about"
          style={{
            position: 'relative',
            background: '#000',
            borderTop:    '1px solid rgba(255,255,255,0.07)',
            borderBottom: '1px solid rgba(255,255,255,0.07)',
            overflow: 'hidden',
            padding: '6rem 1.5rem',
          }}
        >
          {/* Decorative grid */}
          <div aria-hidden="true" role="presentation" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', backgroundImage: 'linear-gradient(rgba(255,255,255,.018) 1px, transparent 1px),linear-gradient(90deg, rgba(255,255,255,.018) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />

          {/* Grain texture */}
          <div aria-hidden="true" role="presentation" style={{ position: 'absolute', inset: 0, opacity: 0.025, pointerEvents: 'none', backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`, backgroundSize: '180px 180px' }} />

          {/* Orange orb */}
          <div aria-hidden="true" role="presentation" style={{ position: 'absolute', borderRadius: '50%', width: 420, height: 420, background: 'radial-gradient(circle, #f97316, transparent 70%)', top: -160, right: -100, opacity: 0.08, filter: 'blur(120px)', pointerEvents: 'none' }} />

          {/* Indigo orb */}
          <div aria-hidden="true" role="presentation" style={{ position: 'absolute', borderRadius: '50%', width: 300, height: 300, background: 'radial-gradient(circle, #6366f1, transparent 70%)', bottom: -120, left: -80, opacity: 0.05, filter: 'blur(100px)', pointerEvents: 'none' }} />

          {/* Corner accents */}
          {([
            { top: 20,    left: 20,  borderTop:    '1px solid #f97316', borderLeft:   '1px solid #f97316' },
            { top: 20,    right: 20, borderTop:    '1px solid #f97316', borderRight:  '1px solid #f97316' },
            { bottom: 20, left: 20,  borderBottom: '1px solid #f97316', borderLeft:   '1px solid #f97316' },
            { bottom: 20, right: 20, borderBottom: '1px solid #f97316', borderRight:  '1px solid #f97316' },
          ] as React.CSSProperties[]).map((s, i) => (
            <div key={i} aria-hidden="true" role="presentation" style={{ position: 'absolute', width: 22, height: 22, opacity: 0.15, zIndex: 5, ...s }} />
          ))}

          {/* A visually-hidden "Home" breadcrumb with BreadcrumbList microdata
              and AboutPage microdata on this <section> were removed: hidden
              text marked up for crawlers only conflicts with the page's JSON-LD
              (which already declares the WebPage and its breadcrumb) and
              labelled the homepage as an AboutPage. */}

          {/* Main copy — typography aligned with the Who We Are section */}
          <div style={{ position: 'relative', zIndex: 10, maxWidth: 760, margin: '0 auto', textAlign: 'center', fontFamily: 'var(--font-dm-sans), sans-serif' }}>

            {/* One H1: the keyword line (styled as the small tag) plus the
                slogan, so the page's main heading says what we do and where.
                The tag keeps its look; the old aria-label is gone because it
                replaced the visible text for screen readers. */}
            <h1 style={{ margin: 0, fontSize: 'inherit', fontWeight: 'inherit' }}>
              <span className="tracking-[.16em] sm:tracking-[.22em] rounded-[14px] sm:rounded-full" style={{ padding: '5px 14px', textAlign: 'center', lineHeight: 1.6, display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 10, fontWeight: 500, textTransform: 'uppercase', color: '#f97316', border: '1px solid rgba(249,115,22,.25)', background: 'rgba(249,115,22,.07)', marginBottom: '1.4rem' }}>
                <span aria-hidden="true" style={{ width: 5, height: 5, borderRadius: '50%', background: '#f97316', animation: 'homePulse 2s ease-in-out infinite', display: 'inline-block' }} />
                <span>
                  Web Development &amp; IT Support
                  {/* Phones: break here so the tag wraps as two tidy lines. */}
                  <br className="sm:hidden" /> in Bengaluru
                </span>
              </span>
              <span style={{ display: 'block', fontFamily: 'var(--font-cormorant), serif', fontSize: 'clamp(2.1rem, 4.2vw, 3.1rem)', fontWeight: 700, lineHeight: 1.12, letterSpacing: '-.02em', color: '#fff', margin: '0 0 .7rem' }}>
                We Don&apos;t Just Build Technology.{' '}
                <em style={{ fontStyle: 'italic', color: '#f97316' }}>We Build What&apos;s Next.</em>
              </span>
            </h1>

            <h2 style={{ fontFamily: 'var(--font-dm-sans), sans-serif', fontSize: '1.02rem', fontWeight: 500, color: 'rgba(255,255,255,0.55)', margin: '0 0 1.6rem', letterSpacing: '-.01em' }}>
              Trusted by Startups &amp; Enterprises Across India, USA, UK, UAE &amp; Australia
            </h2>

            <div aria-hidden="true" style={{ width: 44, height: 2, borderRadius: 2, background: 'linear-gradient(90deg, #f97316, #fbbf24)', margin: '0 auto 1.6rem' }} />

            <p style={{ fontSize: '.98rem', fontWeight: 400, lineHeight: 1.9, color: 'rgba(255,255,255,0.55)', maxWidth: 620, margin: '0 auto 1.1rem' }}>
              We believe technology should not just support businesses — it should drive growth, innovation, and long-term success. <strong style={{ color: '#fff', fontWeight: 600 }}>99 Visual Solutions</strong> is a full-service IT solutions and digital transformation company specialising in <Link href="/services/visualization" style={introLink}>3D architectural visualisation</Link>, <Link href="/services/website-development" style={introLink}>custom web &amp; mobile app development</Link>, <Link href="/services/cad-gis-photogrammetry" style={introLink}>CAD drafting, GIS mapping and LiDAR data processing</Link>, <Link href="/services/digital-marketing-seo" style={introLink}>search engine optimisation (SEO)</Link>, and <Link href="/services/it-consulting" style={introLink}>IT consulting and support</Link>. From startups to large enterprises, we help organisations worldwide build powerful digital ecosystems that perform, scale, and deliver measurable results.
            </p>

            <p style={{ fontSize: '.98rem', fontWeight: 400, lineHeight: 1.9, color: 'rgba(255,255,255,0.55)', maxWidth: 620, margin: '0 auto 1.8rem' }}>
              Founded in 2020 and headquartered in Bengaluru, India, our cross-functional team of engineers, designers, and strategists brings deep domain expertise to every project — ensuring faster delivery, competitive pricing, and uncompromising quality across 500+ delivered projects.
            </p>

            <FactStrip facts={ABOUT_FACTS} tone="dark" className="warm home-facts" label="99 Visual Solutions at a glance" />

            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <a href="/contact" aria-label="Get a free project quote from 99 Visual Solutions" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '13px 30px', borderRadius: 100, background: '#f97316', color: '#fff', fontFamily: 'var(--font-dm-sans), sans-serif', fontSize: '.9rem', fontWeight: 600, letterSpacing: '.04em', textDecoration: 'none', transition: 'opacity 0.2s ease, transform 0.2s ease' }}>
                Get a Free Quote <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>

          <style>{`
            @keyframes homePulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: .35; transform: scale(.6); } }
            @media (prefers-reduced-motion: reduce) { * { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; } }
            a[href="/contact"]:hover  { opacity: 0.85; transform: translateY(-1px); }
            .home-facts { margin: 0 auto 2.2rem !important; }
            a[href="/services"]:hover { background: rgba(249,115,22,0.08) !important; border-color: #f97316 !important; }
          `}</style>
        </section>

        {/* 7. Our Services — six service cards */}
        <OurServices />

        {/* 8. WeServe — additional sector/offering strip */}
        <WeServe />

        {/* 9. Insights / Blog — server-rendered, passed as prop */}
        {insights}

        {/* 10. Footer */}
        <Footer />
      </div>

      {/*
        Fixed-position elements OUTSIDE the wrapper, preserving true
        fixed positioning relative to the viewport.
      */}
      {/* Drives scroll-in animations for the home page infographics. */}
      <InViewObserver />
      <ScrollDown />
      <Chatbot />
      <Whatsappbutton />
    </>
  );
}