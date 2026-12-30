// app/contact/ContactPageClient.tsx  — CLIENT COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
// THIS REVISION — brings Hero + CTA in line with the Services page design
// system (app/services/page.tsx), matching the treatment already applied to
// app/about/page.tsx, app/partner/page.tsx, and app/careers/page.tsx:
//   1. Hero rebuilt on the Services mechanism: full-bleed photo banner,
//      fixed 100vh/100dvh/100svh, single left-aligned column, corner
//      brackets, grain texture, docked ticker bar on the hero's bottom edge.
//      The previous bespoke "flying letter → mailbox" SVG animation has been
//      retired in favour of this shared mechanism — every other page now
//      uses the same hero, and this was the last holdout.
//   2. Recolored to the shared Space Grotesk / Inter / IBM Plex Mono system
//      with the one blue signal accent (--ct-blue); orange eyebrow retained.
//   3. CTA rebuilt to match Services' .sv-cta exactly (light surface, radial
//      orb, Space Grotesk heading). The button still anchors to #contact-form
//      (we're already on the Contact page — no need to open the consultation
//      modal here), matching its prior behaviour.
//   4. Proof strip (animated stat counters) and Reach are UNCHANGED — same
//      markup, same CSS. FAQ remains excluded per the existing page.tsx split.
//   5. .ct-hero__h1 / .ct-hero__sub class names are kept so the
//      `speakable.cssSelector` entries in contactPageNode (page.tsx) and the
//      page's JSON-LD keep working. (Inline microdata was removed — the
//      JSON-LD @graph in page.tsx is the single structured-data source.)
//
//   UPDATE: Hero banner background is now solid black (#000) across all
//           screen sizes. The photo banner image and its overlay gradients
//           have been removed (both the base rule and the max-width:960px
//           override that previously swapped in a different gradient mix
//           over the same image).
// ─────────────────────────────────────────────────────────────────────────────
"use client";

import { useState, useEffect, useRef } from "react";
import Link from 'next/link';
import Image from 'next/image';

// ─────────────────────────────────────────────────────────────────────────────
// RECENT WORK — passed in by app/contact/page.tsx from lib/case-studies.ts, so
// this page only shows projects with a documented case study. (It replaced a
// testimonial carousel whose quotes could not be verified.)
// ─────────────────────────────────────────────────────────────────────────────
export interface RecentWorkItem {
  slug: string;
  label: string;
  service: string;
  description: string;
  image: { src: string; alt: string };
}

// ─────────────────────────────────────────────────────────────────────────────
// STATS DATA — unchanged
// ─────────────────────────────────────────────────────────────────────────────
const STATS = [
  { value: 5,   suffix: "+yrs", label: "In business since 2020" },
  { value: 6,   suffix: "",     label: "Core services" },
  { value: 5,   suffix: "",     label: "Countries served" },
  { value: 1,   suffix: " day", label: "Typical reply time" },
];

// ─────────────────────────────────────────────────────────────────────────────
// HERO TICKER — new, mirrors the mechanism on Services/About/Partner/Careers
// ─────────────────────────────────────────────────────────────────────────────
const pipeline = [
  { cmd: "response_time", out: "< 24h" },
  { cmd: "consultation",  out: "100% free" },
  { cmd: "global_reach",  out: "india · usa · uk · uae · au" },
  { cmd: "contact_form",  out: "instant confirmation" },
  { cmd: "whatsapp",      out: "chat with our team" },
  { cmd: "commitment",    out: "zero obligation" },
];

// ─────────────────────────────────────────────────────────────────────────────
// ANIMATED COUNTER HOOK — unchanged
// ─────────────────────────────────────────────────────────────────────────────
function useCounter(target: number, duration: number, active: boolean) {
  // Starts at the real value so the server HTML (crawlers, no-JS visitors)
  // never shows "0"; the count-up only replays once the strip is in view.
  const [count, setCount] = useState(target);
  useEffect(() => {
    if (!active || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let start: number | null = null;
    const step = (ts: number) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration, active]);
  return count;
}

function StatItem({ stat, active }: { stat: typeof STATS[0]; active: boolean }) {
  const count = useCounter(stat.value, 1400, active);
  return (
    <div className="ct-proof__stat">
      <dd className="ct-proof__num">
        {count}
        <span className="ct-proof__num-accent">{stat.suffix}</span>
      </dd>
      <dt className="ct-proof__label">{stat.label}</dt>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CLIENT COMPONENT
// Renders: Hero → Proof strip → Reach + Recent work → CTA
// FAQ is intentionally excluded — see page.tsx for its placement below the form.
// ─────────────────────────────────────────────────────────────────────────────
export default function ContactPageClient({ work }: { work: RecentWorkItem[] }) {
  const [statsActive, setStatsActive] = useState(false);
  const proofRef                      = useRef<HTMLElement>(null);

  // Fire stat counters when proof strip enters viewport
  useEffect(() => {
    if (!proofRef.current) return;
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setStatsActive(true); },
      { threshold: 0.3 }
    );
    io.observe(proofRef.current);
    return () => io.disconnect();
  }, []);

  return (
    <>
      <style>{`

        .ct-hero,
        .ct-proof,
        .ct-reach,
        .ct-cta {
          --c-bg:       #060608;
          --c-surface:  #0c0c10;
          --c-surface2: #111118;
          --c-border:   rgba(255,255,255,0.06);
          --c-border2:  rgba(255,255,255,0.10);
          --c-orange:   #f97316;
          --c-orange2:  #fb923c;
          --c-indigo:   #6366f1;
          --c-muted:    rgba(255,255,255,0.42);
          --c-muted2:   rgba(255,255,255,0.22);
          --ff-serif:   'Cormorant Garamond', serif;
          --ff-sans:    'DM Sans', sans-serif;
        }

        .ct-hero {
          --ct-ink:#12141A; --ct-muted:#5B6172; --ct-paper:#F5F6F8; --ct-surface:#FFFFFF;
          --ct-line:#E4E6EC; --ct-blue:#2E5CFF; --ct-green:#37D67A;
        }
        .ct-cta {
          --ct-ink:#12141A; --ct-muted:#5B6172; --ct-surface:#FFFFFF;
          --ct-line:#E4E6EC; --ct-blue:#2E5CFF;
        }

        .sr-only {
          position:absolute!important;width:1px!important;height:1px!important;
          padding:0!important;margin:-1px!important;overflow:hidden!important;
          clip:rect(0,0,0,0)!important;white-space:nowrap!important;border:0!important;
        }

        body::before {
          content:'';position:fixed;inset:0;z-index:9998;pointer-events:none;opacity:.028;
          background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E");
          background-repeat:repeat;background-size:128px;
        }

        /* ══ HERO — same mechanism as Services/About/Partner/Careers ══════ */
        /* UPDATE: solid black background for all screen sizes — photo banner
           image and its overlay gradients removed. */
        .ct-hero {
          position:relative;height:100vh;width:100%;
          display:flex;flex-direction:column;
          background:#000;
          overflow:hidden;
        }
        @supports (height: 100svh) { .ct-hero { height: 100svh; } }
        @supports (height: 100dvh) { .ct-hero { height: 100dvh; } }
        .ct-hero__grain{position:absolute;inset:0;opacity:.028;pointer-events:none;background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");background-size:180px 180px;}
        .ct-corner{position:absolute;width:32px;height:32px;z-index:5;opacity:.2;pointer-events:none;}
        .ct-corner--tl{top:28px;left:28px;border-top:1px solid var(--ct-blue);border-left:1px solid var(--ct-blue);}
        .ct-corner--tr{top:28px;right:28px;border-top:1px solid var(--ct-blue);border-right:1px solid var(--ct-blue);}
        .ct-corner--bl{bottom:120px;left:28px;border-bottom:1px solid var(--ct-blue);border-left:1px solid var(--ct-blue);}
        .ct-corner--br{bottom:72px;right:28px;border-bottom:1px solid var(--ct-blue);border-right:1px solid var(--ct-blue);}

        .ct-hero__inner{
          position:relative;z-index:10;flex:1 1 auto;min-height:0;
          display:flex;align-items:center;overflow:hidden;
          max-width:1280px;margin:0 auto;width:100%;
          padding:9rem 1.5rem 1.5rem;
          padding-top:max(9rem, calc(env(safe-area-inset-top) + 7rem));
          box-sizing:border-box;
        }
        @media(max-width:960px){ .ct-hero__inner{ padding:7rem 1.25rem 1.25rem; padding-top:max(7rem, calc(env(safe-area-inset-top) + 5.5rem)); } }
        @media(max-width:640px){ .ct-hero__inner{ padding:6.5rem 1rem 1rem; padding-top:max(6.5rem, calc(env(safe-area-inset-top) + 5rem)); } }
        @media(max-width:380px){ .ct-hero__inner{ padding:5.75rem .85rem .85rem; padding-top:max(5.75rem, calc(env(safe-area-inset-top) + 4.5rem)); } }
        @media(max-height:520px){
          .ct-hero__inner{ padding-top:4.25rem; padding-bottom:.75rem; }
          .ct-hero__eyebrow{ margin-bottom:1.1rem; }
          .ct-hero__h1{ margin-bottom:.7rem; font-size:clamp(1.4rem,4.2vh,2.3rem); }
          .ct-hero__rule{ margin-bottom:.8rem; }
          .ct-hero__sub{ margin-bottom:1.2rem; }
        }

        .ct-hero__content{animation:ctFadeUp .9s cubic-bezier(.22,1,.36,1) both;text-align:left;padding-left:1.5rem;padding-top:.4rem;max-width:680px;}
        @keyframes ctFadeUp{from{opacity:0;transform:translateY(40px)}to{opacity:1;transform:translateY(0)}}
        @media(max-width:960px){.ct-hero__content{text-align:center;padding-left:0;margin:0 auto;}}

        .ct-hero__eyebrow{display:inline-flex;align-items:center;gap:8px;font-family:'IBM Plex Mono',monospace;font-size:11px;font-weight:500;letter-spacing:.06em;color:var(--c-orange);border:1px solid rgba(249,115,22,.28);background:rgba(249,115,22,.08);padding:6px 18px;border-radius:100px;margin-bottom:2rem;backdrop-filter:blur(8px);animation:ctFadeUp .9s cubic-bezier(.22,1,.36,1) .1s both;}
        .ct-hero__dot{width:5px;height:5px;border-radius:50%;background:var(--c-orange);animation:ctPulse 2s ease-in-out infinite;}
        @keyframes ctPulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.3;transform:scale(.6)}}
        .ct-hero__h1{font-family:'Space Grotesk',sans-serif;font-size:clamp(1.6rem,3.4vw,2.7rem);font-weight:700;line-height:1.14;letter-spacing:-.02em;color:#fff;margin:0 0 1.1rem;animation:ctFadeUp .9s cubic-bezier(.22,1,.36,1) .18s both;text-shadow:0 2px 24px rgba(0,0,0,.45);}
        .ct-hero__h1 em{font-style:normal;color:var(--ct-blue);}
        .ct-hero__h1 strong{font-weight:inherit;color:inherit;}
        .ct-hero__rule{width:44px;height:1px;background:linear-gradient(90deg,var(--ct-blue),transparent);margin:0 0 1.4rem;animation:ctFadeUp .9s cubic-bezier(.22,1,.36,1) .26s both;}
        @media(max-width:960px){.ct-hero__rule{margin:0 auto 1.4rem;background:linear-gradient(90deg,transparent,var(--ct-blue),transparent);}}
        .ct-hero__sub{font-family:'Inter',sans-serif;font-size:clamp(.92rem,1.6vw,1.05rem);font-weight:300;line-height:1.8;color:rgba(255,255,255,0.78);max-width:560px;margin:0 0 2.6rem;animation:ctFadeUp .9s cubic-bezier(.22,1,.36,1) .34s both;text-shadow:0 1px 12px rgba(0,0,0,.4);}
        @media(max-width:960px){.ct-hero__sub{margin:0 auto 2.6rem;}}
        .ct-hero__actions{display:flex;flex-wrap:wrap;gap:1rem;align-items:center;animation:ctFadeUp .9s cubic-bezier(.22,1,.36,1) .44s both;}
        @media(max-width:960px){.ct-hero__actions{justify-content:center;}}
        .ct-hero__cta{display:inline-flex;align-items:center;gap:10px;font-family:'Inter',sans-serif;font-size:.85rem;font-weight:600;color:#060608;background:linear-gradient(135deg,#6a8bff,var(--ct-blue));padding:14px 32px;border-radius:10px;text-decoration:none;box-shadow:0 8px 32px rgba(46,92,255,.35);transition:transform .2s ease,box-shadow .2s ease;}
        .ct-hero__cta:hover{transform:translateY(-2px);box-shadow:0 14px 40px rgba(46,92,255,.5);}
        .ct-hero__link{display:inline-flex;align-items:center;gap:8px;font-family:'Inter',sans-serif;font-size:.85rem;font-weight:600;color:#fff;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.25);backdrop-filter:blur(6px);padding:13px 28px;border-radius:10px;text-decoration:none;transition:background .2s ease,border-color .2s ease;}
        .ct-hero__link:hover{background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.45);}
        .ct-hero__link svg{transition:transform .2s ease;}
        .ct-hero__link:hover svg{transform:translateX(3px);}

        .ct-hero__ticker-bar{
          position:relative;z-index:12;flex:0 0 auto;
          background:linear-gradient(180deg, rgba(6,6,8,0) 0%, rgba(6,6,8,.55) 45%, rgba(6,6,8,.9) 100%);
          padding-top:1.5rem;
          padding-bottom:max(.75rem, env(safe-area-inset-bottom));
        }
        .ct-ticker{overflow:hidden;width:100%;padding:clamp(.6rem,1.6vw,.85rem) 0 .25rem;}
        .ct-ticker__track{display:flex;gap:clamp(1.25rem,3.5vw,2.5rem);width:max-content;animation:ctScroll 34s linear infinite;}
        .ct-hero__ticker-bar:hover .ct-ticker__track{animation-play-state:paused;}
        @media(max-width:640px){ .ct-ticker__track{ animation-duration:22s; } }
        @keyframes ctScroll{from{transform:translateX(0);}to{transform:translateX(-50%);}}
        .ct-ticker__item{display:flex;align-items:center;gap:.4rem;font-family:'IBM Plex Mono',monospace;font-size:clamp(.68rem,1.8vw,.8rem);color:rgba(255,255,255,.65);white-space:nowrap;}
        .ct-ticker__item b{color:rgba(255,255,255,.45);}
        .ct-ticker__pass{color:var(--ct-green);}
        @media(max-height:520px){ .ct-hero__ticker-bar{ padding-top:.75rem; } }

        /* ══ PROOF STRIP — unchanged ════════════════════════════════════════ */
        .ct-proof {
          position:relative;background:var(--c-surface);
          border-top:1px solid var(--c-border);border-bottom:1px solid var(--c-border);overflow:hidden;
        }
        .ct-proof::before {
          content:'';position:absolute;top:-80px;left:50%;transform:translateX(-50%);
          width:700px;height:200px;border-radius:50%;
          background:radial-gradient(ellipse at center,rgba(249,115,22,.07) 0%,transparent 70%);
          pointer-events:none;
        }
        .ct-proof__inner {
          max-width:1180px;margin:0 auto;padding:0 4rem;
          display:grid;grid-template-columns:1fr auto;align-items:center;gap:3rem;
        }
        .ct-proof__stats {display:grid;grid-template-columns:repeat(4,1fr);gap:0;padding:3.5rem 0;margin:0;}
        .ct-proof__stat {
          padding:2rem 2.4rem;border-right:1px solid var(--c-border);
          position:relative;transition:background .3s ease;cursor:default;
        }
        .ct-proof__stat:first-child{padding-left:0;}
        .ct-proof__stat:last-child{border-right:none;}
        .ct-proof__stat:hover{background:rgba(249,115,22,.03);}
        .ct-proof__num {
          font-family:var(--ff-serif);font-size:clamp(2rem,3.5vw,3rem);font-weight:700;
          line-height:1;color:#fff;display:flex;align-items:baseline;gap:3px;margin-bottom:.5rem;
          margin-left:0;
        }
        .ct-proof__num-accent{font-size:.55em;color:var(--c-orange);font-weight:600;font-family:var(--ff-sans);}
        .ct-proof__label{font-family:var(--ff-sans);font-size:10.5px;font-weight:400;letter-spacing:.14em;text-transform:uppercase;color:var(--c-muted2);line-height:1.5;}
        .ct-proof__stat::after {
          content:'';position:absolute;bottom:0;left:0;right:0;height:2px;
          background:linear-gradient(90deg,var(--c-orange),transparent);
          transform:scaleX(0);transform-origin:left;transition:transform .3s ease;
        }
        .ct-proof__stat:hover::after{transform:scaleX(1);}
        .ct-proof__tagline{padding:2rem 0 2rem 3rem;border-left:1px solid var(--c-border);min-width:200px;max-width:220px;flex-shrink:0;}
        .ct-proof__tagline-text{font-family:var(--ff-serif);font-size:1.4rem;font-weight:300;font-style:italic;color:rgba(255,255,255,.65);line-height:1.5;margin-bottom:.8rem;}
        .ct-proof__tagline-sub{font-family:var(--ff-sans);font-size:9px;font-weight:500;letter-spacing:.22em;text-transform:uppercase;color:var(--c-orange);}

        /* ══ REACH SECTION — unchanged ══════════════════════════════════════ */
        .ct-reach {position:relative;background:var(--c-bg);padding:6rem 0;overflow:hidden;}
        .ct-reach::before {
          content:'';position:absolute;inset:0;
          background-image:linear-gradient(rgba(255,255,255,.012) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.012) 1px,transparent 1px);
          background-size:60px 60px;pointer-events:none;
        }
        .ct-reach__inner{max-width:1180px;margin:0 auto;padding:0 4rem;}
        .ct-reach__header{display:flex;align-items:flex-end;justify-content:space-between;margin-bottom:3.5rem;gap:2rem;}
        .ct-reach__kicker{font-family:var(--ff-sans);font-size:9px;font-weight:500;letter-spacing:.28em;text-transform:uppercase;color:var(--c-orange);margin-bottom:.7rem;}
        .ct-reach__title{font-family:var(--ff-serif);font-size:clamp(1.8rem,3vw,2.6rem);font-weight:600;line-height:1.15;color:#fff;letter-spacing:-.02em;}
        .ct-reach__title em{font-style:italic;font-weight:300;color:rgba(255,255,255,.55);}
        .ct-reach__rule{width:1px;height:60px;background:linear-gradient(to bottom,var(--c-orange),transparent);flex-shrink:0;opacity:.5;}
        .ct-reach__layout{display:grid;grid-template-columns:1fr 1fr;gap:2rem;align-items:stretch;}

        /* ══ RECENT WORK ════════════════════════════════════════════════════ */
        .ct-work {
          display:flex;flex-direction:column;overflow:hidden;
          background:#09090c;border:1px solid rgba(255,255,255,.07);border-radius:20px;
        }
        .ct-work__head {
          display:flex;align-items:center;justify-content:space-between;gap:16px;
          padding:18px 28px;border-bottom:1px solid rgba(255,255,255,.06);
          background:rgba(255,255,255,.02);
        }
        .ct-work__title {
          margin:0;font-family:var(--ff-sans);font-size:1rem;font-weight:600;color:#fff;
        }
        .ct-work__all {
          font-family:var(--ff-sans);font-size:.85rem;font-weight:500;
          color:var(--c-orange2);text-decoration:none;white-space:nowrap;
        }
        .ct-work__all:hover { text-decoration:underline; }
        .ct-work__list { list-style:none;margin:0;padding:0;flex:1;display:flex;flex-direction:column; }
        .ct-work__item { flex:1;display:flex; }
        .ct-work__item + .ct-work__item { border-top:1px solid rgba(255,255,255,.06); }
        .ct-work__link {
          flex:1;display:grid;grid-template-columns:148px 1fr;gap:20px;align-items:center;
          padding:20px 28px;text-decoration:none;color:inherit;transition:background .18s ease;
        }
        .ct-work__link:hover { background:rgba(249,115,22,.06); }
        .ct-work__link:focus-visible { outline:2px solid var(--c-orange);outline-offset:-2px; }
        .ct-work__img {
          width:148px;height:88px;object-fit:cover;object-position:top;border-radius:8px;
          border:1px solid rgba(255,255,255,.08);background:#111118;
        }
        .ct-work__service {
          display:block;font-family:var(--ff-sans);font-size:.75rem;color:var(--c-orange2);margin-bottom:4px;
        }
        .ct-work__name {
          display:block;font-family:var(--ff-sans);font-size:1rem;font-weight:600;color:#fff;margin-bottom:6px;
        }
        .ct-work__desc {
          font-family:var(--ff-sans);font-size:.85rem;line-height:1.55;color:rgba(255,255,255,.62);
          display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;
        }

        /* ══ RIGHT HALF — unchanged ═════════════════════════════════════════ */
        .ct-reach__right{display:flex;flex-direction:column;gap:1.5rem;}
        .ct-reach__strip {
          display:flex;align-items:stretch;
          border:1px solid var(--c-border2);border-radius:14px;
          background:var(--c-surface);overflow:hidden;flex-shrink:0;
        }
        .ct-reach__strip-item {
          display:flex;align-items:center;gap:14px;flex:1;
          padding:1.6rem 1.8rem;text-decoration:none;color:inherit;
          transition:background .18s ease;position:relative;
        }
        .ct-reach__strip-item:hover{background:var(--c-surface2);}
        .ct-reach__strip-item::before{
          content:'';position:absolute;top:0;left:0;right:0;height:2px;
          background:transparent;transition:background .2s ease;
        }
        .ct-reach__strip-item:first-child::before{border-radius:14px 0 0 0;}
        .ct-reach__strip-item:last-child::before{border-radius:0 14px 0 0;}
        .ct-reach__strip-item:hover::before{background:linear-gradient(90deg,var(--c-orange),var(--c-indigo));}
        .ct-reach__strip-divider{width:1px;background:var(--c-border);align-self:stretch;flex-shrink:0;}
        .ct-reach__strip-icon {
          width:44px;height:44px;border-radius:12px;
          background:rgba(249,115,22,.10);border:1px solid rgba(249,115,22,.20);
          display:flex;align-items:center;justify-content:center;
          color:var(--c-orange);flex-shrink:0;
          transition:background .18s,border-color .18s;
        }
        .ct-reach__strip-item:hover .ct-reach__strip-icon{background:rgba(249,115,22,.18);border-color:rgba(249,115,22,.4);}
        .ct-reach__strip-label{font-family:var(--ff-sans);font-size:9px;font-weight:500;letter-spacing:.22em;text-transform:uppercase;color:var(--c-muted2);display:block;margin-bottom:4px;}
        .ct-reach__strip-value{font-family:var(--ff-sans);font-size:.95rem;font-weight:500;color:#fff;display:block;line-height:1.3;}
        .ct-reach__commit {
          background:var(--c-surface);border:1px solid var(--c-border2);
          border-radius:14px;padding:2rem 2rem 1.8rem;flex:1;
          position:relative;overflow:hidden;
        }
        .ct-reach__commit::before{
          content:'';position:absolute;top:0;left:0;right:0;height:2px;
          background:linear-gradient(90deg,var(--c-orange),var(--c-indigo));
        }
        .ct-reach__commit-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:1.6rem;}
        .ct-reach__commit-title{font-family:var(--ff-serif);font-size:1.3rem;font-weight:600;color:#fff;line-height:1.2;}
        .ct-reach__badge{display:inline-flex;align-items:center;gap:6px;font-family:var(--ff-sans);font-size:9px;font-weight:500;letter-spacing:.16em;text-transform:uppercase;color:#4ade80;background:rgba(74,222,128,.08);border:1px solid rgba(74,222,128,.2);padding:5px 12px;border-radius:100px;}
        .ct-reach__badge-dot{width:5px;height:5px;border-radius:50%;background:#4ade80;animation:ctPulse 2s ease-in-out infinite;}
        .ct-reach__commit-list{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:.7rem;}
        .ct-reach__commit-item{display:flex;align-items:flex-start;gap:10px;font-family:var(--ff-sans);font-size:.875rem;color:var(--c-muted);line-height:1.45;}
        .ct-reach__commit-check{color:#4ade80;flex-shrink:0;margin-top:1px;}
        .ct-reach__commit-item strong{color:rgba(255,255,255,.85);font-weight:500;display:block;}
        .ct-reach__commit-sub{font-size:.76rem;color:var(--c-muted2);display:block;}
        .ct-reach__location{
          display:flex;align-items:center;gap:10px;margin-top:1.4rem;
          padding-top:1.4rem;border-top:1px solid var(--c-border);
        }
        .ct-reach__location-icon{color:var(--c-orange);flex-shrink:0;}
        .ct-reach__location-text{font-family:var(--ff-sans);font-size:.8rem;color:var(--c-muted2);line-height:1.5;}
        .ct-reach__location-text strong{color:rgba(255,255,255,.7);font-weight:500;}

        /* ══ CTA SECTION — matches Services .sv-cta exactly ════════════════ */
        .ct-cta{background:var(--ct-surface);border-top:1px solid var(--ct-line);padding:6rem 1.5rem;text-align:center;position:relative;overflow:hidden;}
        .ct-cta__orb{position:absolute;width:500px;height:500px;border-radius:50%;background:radial-gradient(circle,var(--ct-blue),transparent 70%);opacity:.05;top:50%;left:50%;transform:translate(-50%,-50%);filter:blur(70px);pointer-events:none;}
        .ct-cta__content{position:relative;z-index:10;max-width:580px;margin:0 auto;}
        .ct-cta__eyebrow{font-family:'IBM Plex Mono',monospace;font-size:.75rem;font-weight:500;letter-spacing:.06em;color:var(--ct-blue);margin-bottom:1.2rem;display:block;}
        .ct-cta__h2{font-family:'Space Grotesk',sans-serif;font-size:clamp(1.8rem,4.5vw,2.8rem);font-weight:700;line-height:1.18;letter-spacing:-.015em;color:var(--ct-ink);margin:0 0 1rem;}
        .ct-cta__h2 em{font-style:normal;color:var(--ct-blue);}
        .ct-cta__sub{font-family:'Inter',sans-serif;font-size:.95rem;font-weight:300;line-height:1.8;color:var(--ct-muted);margin-bottom:2.6rem;}
        .ct-cta__btn{display:inline-flex;align-items:center;gap:10px;font-family:'Inter',sans-serif;font-size:.88rem;font-weight:600;color:#fff;background:var(--ct-ink);padding:14px 32px;border-radius:10px;text-decoration:none;transition:transform .2s ease,background .2s ease;}
        .ct-cta__btn:hover{background:var(--ct-blue);transform:translateY(-2px);}

        /* ══ RESPONSIVE ════════════════════════════════════════════════════ */
        @media (max-width:1000px) {
          .ct-proof__tagline{display:none;}
          .ct-proof__inner{grid-template-columns:1fr;padding:0 2rem;}
        }
        @media (max-width:900px) {
          .ct-proof__stats{grid-template-columns:repeat(2,1fr);padding:2rem 0;}
          .ct-proof__stat{border-right:none;border-bottom:1px solid var(--c-border);padding:1.6rem 1.4rem;}
          .ct-proof__stat:nth-child(odd){border-right:1px solid var(--c-border);}
          .ct-proof__stat:nth-last-child(-n+2){border-bottom:none;}
          .ct-reach__layout{grid-template-columns:1fr;}
          .ct-reach__inner{padding:0 2.5rem;}
        }
        @media (max-width:768px) {
          .ct-reach__header{flex-direction:column;align-items:flex-start;}
          .ct-reach__rule{display:none;}
          .ct-reach__inner{padding:0 1.5rem;}
          .ct-reach{padding:4rem 0;}
          .ct-proof__inner{padding:0 1.5rem;}
          .ct-proof__stats{padding:2rem 0;}

          .ct-work__head{padding:14px 18px;}
          .ct-work__link{grid-template-columns:96px 1fr;gap:14px;padding:16px 18px;}
          .ct-work__img{width:96px;height:72px;}

          .ct-reach__strip{flex-direction:column;}
          .ct-reach__strip-divider{width:auto;height:1px;}
        }
        @media(max-width:480px){.ct-hero__actions{flex-direction:column;align-items:stretch;}.ct-hero__cta,.ct-hero__link{justify-content:center;}}

        @media (prefers-reduced-motion:reduce) {
          *,*::before,*::after{
            animation-duration:.01ms!important;
            animation-iteration-count:1!important;
            transition-duration:.01ms!important;
          }
        }
      `}</style>

      {/* ══ HERO ════════════════════════════════════════════════════════════ */}
      <section
        className="ct-hero"
        aria-labelledby="ct-hero-heading"
        id="contact-hero"
      >
        <div aria-hidden="true">
          <div className="ct-hero__grain" />
        </div>
        <div className="ct-corner ct-corner--tl" aria-hidden="true" />
        <div className="ct-corner ct-corner--tr" aria-hidden="true" />
        <div className="ct-corner ct-corner--bl" aria-hidden="true" />
        <div className="ct-corner ct-corner--br" aria-hidden="true" />

        <nav className="sr-only" aria-label="Breadcrumb" aria-hidden="true">
          <ol style={{ listStyle:"none", margin:0, padding:0 }}>
            <li>
              <Link href="/"><span>Home</span></Link>
            </li>
            <li>
              <a href="/contact" aria-current="page"><span>Contact</span></a>
            </li>
          </ol>
        </nav>

        <div className="ct-hero__inner">
          <div className="ct-hero__content">
            <div className="ct-hero__eyebrow" aria-hidden="true">
              <span className="ct-hero__dot" />
              Free Consultation · No Commitment
            </div>
            <h1 className="ct-hero__h1" id="ct-hero-heading">
              Your vision deserves a<br />
              <em>digital partner</em> who delivers.
            </h1>
            <div className="ct-hero__rule" aria-hidden="true" />
            <p className="ct-hero__sub">
              Tell us about your project — we respond within 24 hours with a
              clear plan and honest pricing. You deal directly with the Bengaluru
              team that designs, builds and markets your website.
            </p>
            <div className="ct-hero__actions">
              <a href="#contact-form" className="ct-hero__cta" aria-label="Get your free quote — scroll to the contact form">
                Get Your Free Quote
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                  <path d="M7 2v10M3 8l4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
              <a href="mailto:info@99visual.com" className="ct-hero__link">
                Email us directly
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                  <path d="M2 6h8M6 2l4 4-4 4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        <div className="ct-hero__ticker-bar" aria-hidden="true">
          <div className="ct-ticker">
            <div className="ct-ticker__track">
              {[...pipeline, ...pipeline].map((p, i) => (
                <span className="ct-ticker__item" key={i}>
                  <b>$</b> {p.cmd} <span className="ct-ticker__pass">→ {p.out} ✓</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══ PROOF STRIP — unchanged ═════════════════════════════════════════ */}
      <section className="ct-proof" aria-label="Company highlights" ref={proofRef}>
        <div className="ct-proof__inner">
          <dl className="ct-proof__stats" aria-label="Key company statistics">
            {STATS.map((s) => (
              <StatItem key={s.label} stat={s} active={statsActive} />
            ))}
          </dl>
          <div className="ct-proof__tagline">
            <p className="ct-proof__tagline-text">&ldquo;Results you can measure, design you&apos;ll love.&rdquo;</p>
            <p className="ct-proof__tagline-sub">— 99 Visual Solutions, Bangalore</p>
          </div>
        </div>
      </section>

      {/* ══ REACH + RECENT WORK ═════════════════════════════════════════════ */}
      <section className="ct-reach" aria-label="Recent work and contact information">
        <div className="ct-reach__inner">
          <div className="ct-reach__header">
            <div>
              <p className="ct-reach__kicker">Reach us instantly</p>
              <h2 className="ct-reach__title">The right team is<br /><em>one message away</em></h2>
            </div>
            <div className="ct-reach__rule" aria-hidden="true" />
          </div>

          <div className="ct-reach__layout">
            {/* LEFT — Recent work */}
            <div className="ct-work">
              <div className="ct-work__head">
                <h3 className="ct-work__title">Recent work</h3>
                <Link href="/work" className="ct-work__all">See all our work</Link>
              </div>
              <ul className="ct-work__list">
                {work.map((w) => (
                  <li key={w.slug} className="ct-work__item">
                    <Link href={`/work/${w.slug}`} className="ct-work__link">
                      <Image src={w.image.src} alt={w.image.alt} width={148} height={88} className="ct-work__img" />
                      <span>
                        <span className="ct-work__service">{w.service}</span>
                        <span className="ct-work__name">{w.label}</span>
                        <span className="ct-work__desc">{w.description}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* RIGHT — contact strip + commitment card */}
            <div className="ct-reach__right">
              <div className="ct-reach__strip" role="list">
                <a
                  className="ct-reach__strip-item"
                  href="mailto:info@99visual.com"
                  aria-label="Email us at info@99visual.com"
                  role="listitem"
                >
                  <div className="ct-reach__strip-icon" aria-hidden="true">
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                      <rect x="2" y="4" width="16" height="12" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
                      <path d="M2 6l8 6 8-6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <div>
                    <span className="ct-reach__strip-label">Electronic mail</span>
                    <span className="ct-reach__strip-value">info@99visual.com</span>
                  </div>
                </a>
                <div className="ct-reach__strip-divider" aria-hidden="true" />
                <a
                  className="ct-reach__strip-item"
                  href="tel:+919205737431"
                  aria-label="Call us at +91 92057 37431"
                  role="listitem"
                >
                  <div className="ct-reach__strip-icon" aria-hidden="true">
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                      <path d="M6.3 3H4a1 1 0 00-1 1c0 7.18 5.82 13 13 13a1 1 0 001-1v-2.3a1 1 0 00-.68-.95l-2.64-.88a1 1 0 00-1.04.24L11.9 13.8a10.08 10.08 0 01-5.7-5.7l1.7-1.74a1 1 0 00.23-1.04L7.25 3.68A1 1 0 006.3 3z" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <div>
                    <span className="ct-reach__strip-label">Direct line</span>
                    <span className="ct-reach__strip-value">+91 92057 37431</span>
                  </div>
                </a>
              </div>

              <div className="ct-reach__commit">
                <div className="ct-reach__commit-head">
                  <h3 className="ct-reach__commit-title">Our promise to you</h3>
                  <span className="ct-reach__badge">
                    <span className="ct-reach__badge-dot" />
                    Mon–Sat, IST
                  </span>
                </div>
                <ul className="ct-reach__commit-list" aria-label="Response commitments">
                  {([
                    ["Within 24 hours",          "All form & email enquiries"],
                    ["Chat on WhatsApp",         "Message our team directly"],
                    ["Free initial consultation","No commitment, no pressure"],
                    ["India · USA · UK · UAE · AU","Clients served globally"],
                  ] as [string, string][]).map(([strong, sub]) => (
                    <li key={strong} className="ct-reach__commit-item">
                      <svg
                        width="15" height="15" viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" strokeWidth="2.2"
                        strokeLinecap="round" strokeLinejoin="round"
                        className="ct-reach__commit-check"
                        aria-hidden="true"
                      >
                        <polyline points="20 6 9 17 4 12"/>
                      </svg>
                      <span>
                        <strong>{strong}</strong>
                        <span className="ct-reach__commit-sub">{sub}</span>
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="ct-reach__location">
                  <svg
                    width="16" height="16" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth="1.6"
                    strokeLinecap="round" strokeLinejoin="round"
                    className="ct-reach__location-icon"
                    aria-hidden="true"
                  >
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                    <circle cx="12" cy="10" r="3"/>
                  </svg>
                  <p className="ct-reach__location-text">
                    Based in <strong>Bengaluru, Karnataka, India</strong> · Serving clients worldwide
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══ CTA SECTION ═════════════════════════════════════════════════════ */}
      <section className="ct-cta" aria-labelledby="ct-cta-heading">
        <div className="ct-cta__orb" aria-hidden="true" />
        <div className="ct-cta__content">
          <span className="ct-cta__eyebrow">Let&apos;s Talk</span>
          <h2 className="ct-cta__h2" id="ct-cta-heading">
            Ready to start your<br /><em>next project?</em>
          </h2>
          <p className="ct-cta__sub">
            From a quick website refresh to a full digital transformation — our
            team is ready to listen, plan, and deliver. No fluff, no long
            contracts, just results.
          </p>
          <a
            href="#contact-form"
            className="ct-cta__btn"
            aria-label="Scroll to the contact form to send us a message"
          >
            Send Us a Message
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M7 2v10M3 8l4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        </div>
      </section>

      {/*
        ══ FAQ REMOVED FROM HERE ══════════════════════════════════════════════
        FAQ is now rendered in page.tsx, directly below <ContactForm />.
        See: app/contact/page.tsx → <section id="faq" className="ct-faq-standalone">
      */}
    </>
  );
}