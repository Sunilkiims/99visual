'use client';

// app/components/footer.tsx
// ─────────────────────────────────────────────────────────────────────────────
// Footer — 99 Visual Solutions
// Theme  : Crisp white + Orange (#F97316)
// Fonts  : Playfair Display (display) + Inter (body)
// Newsletter now requires OTP email verification before subscribing.
// ─────────────────────────────────────────────────────────────────────────────

import React, { FormEvent, useState, useEffect, useRef, KeyboardEvent, ClipboardEvent } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import CookieSettingsButton from '@/app/components/cookies/CookieSettingsButton';
import {
  FaFacebookF,
  FaXTwitter,
  FaInstagram,
  FaLinkedinIn,
} from 'react-icons/fa6';
import "./footer.css";

// ── Data ──────────────────────────────────────────────────────────────────────

// The first entries of each column are the primary sections from
// lib/sitelinks.ts, in that order and with the same wording, so this
// sitewide, server-rendered navigation gives Google one consistent signal
// for sitelinks. Secondary pages follow.
const NAV_COMPANY = [
  { label: 'About Us',    href: '/about'       },
  { label: 'Insights',    href: '/insights'    },
  { label: 'Careers',     href: '/careers'     },
  // Sitewide crawlable entry point to /work and its case studies.
  { label: 'Our Work',    href: '/work'        },
  { label: 'Contact Us',  href: '/contact'     },
  { label: 'Partner',     href: '/partner'     },
  // /press and /help-center are real pages that would otherwise be orphans
  // (no other internal links point to them).
  { label: 'Press',       href: '/press'       },
  { label: 'Help Center', href: '/help-center' },
  // /videos and its /videos/[slug] watch pages need a persistent sitewide
  // link; the in-context "Watch more" links only appear where each clip is
  // embedded.
  { label: 'Videos',      href: '/videos'      },
];

const NAV_SERVICES = [
  { label: 'Website Development',     href: '/services/website-development'    },
  { label: 'Digital Marketing & SEO', href: '/services/digital-marketing-seo'  },
  { label: '3D Visualization',        href: '/services/visualization'          },
  { label: 'CAD, GIS & LiDAR',        href: '/services/cad-gis-photogrammetry' },
  { label: 'IT Consulting',           href: '/services/it-consulting'          },
  { label: 'QA & Automation',         href: '/services/automation-testing'     },
  // The /services hub needs a sitewide server-rendered link too.
  { label: 'All Services',            href: '/services'                        },
];

const TICKER_ITEMS = [
  'Website & Web App Development',
  'Advanced Visualization',
  'IT Consulting',
  'Digital Marketing & SEO',
  'QA & Automation',
  'CAD & GIS',
  'Research & Development ',
];

const TICKER_DOUBLED = [...TICKER_ITEMS, ...TICKER_ITEMS];

const SOCIALS = [
  { label: 'Facebook',    href: 'https://www.facebook.com/profile.php?id=100093639888151', Icon: FaFacebookF  },
  { label: 'X (Twitter)', href: 'https://x.com/99VisualSoluti1',                           Icon: FaXTwitter   },
  { label: 'Instagram',   href: 'https://www.instagram.com/99visualsolutions/',             Icon: FaInstagram  },
  { label: 'LinkedIn',    href: 'https://www.linkedin.com/company/99-visual-solutions/',    Icon: FaLinkedinIn },
];

const OTP_LENGTH = 6;
const RESEND_SECONDS = 30;

type NlStep = 'email' | 'otp' | 'done';

// ── Component ─────────────────────────────────────────────────────────────────

const Footer: React.FC = () => {
  // Newsletter / OTP flow state
  const [step,      setStep]      = useState<NlStep>('email');
  const [email,     setEmail]     = useState('');
  const [otp,       setOtp]       = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState('');
  const [resendIn,  setResendIn]  = useState(0);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  const [visible,   setVisible]   = useState(false);
  const footerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = footerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Countdown for "resend code"
  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  // Auto-reset back to the email step a few seconds after success
  useEffect(() => {
    if (step !== 'done') return;
    const t = setTimeout(() => {
      setStep('email');
      setEmail('');
      setOtp(Array(OTP_LENGTH).fill(''));
    }, 4000);
    return () => clearTimeout(t);
  }, [step]);

  // ── Step 1: request a code for this email ──────────────────────────────────
  const handleRequestOtp = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res    = await fetch('/api/subscribe/request-otp', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ email }),
      });
      const result = await res.json();

      if (res.ok) {
        setStep('otp');
        setOtp(Array(OTP_LENGTH).fill(''));
        setResendIn(RESEND_SECONDS);
        setTimeout(() => otpRefs.current[0]?.focus(), 50);
      } else {
        setError(result.message || 'Could not send a verification code. Please try again.');
      }
    } catch {
      setError('Network error — please try again later.');
    } finally {
      setLoading(false);
    }
  };

  // ── Step 2: verify the code ─────────────────────────────────────────────────
  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length !== OTP_LENGTH) {
      setError(`Enter the ${OTP_LENGTH}-digit code.`);
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res    = await fetch('/api/subscribe/verify-otp', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ email, otp: code }),
      });
      const result = await res.json();

      if (res.ok) {
        setStep('done');
      } else {
        setError(result.message || 'That code is incorrect or has expired.');
      }
    } catch {
      setError('Network error — please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendIn > 0 || loading) return;
    setError('');
    setLoading(true);
    try {
      const res    = await fetch('/api/subscribe/request-otp', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ email }),
      });
      const result = await res.json();
      if (res.ok) {
        setResendIn(RESEND_SECONDS);
        setOtp(Array(OTP_LENGTH).fill(''));
        otpRefs.current[0]?.focus();
      } else {
        setError(result.message || 'Could not resend the code.');
      }
    } catch {
      setError('Network error — please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleChangeEmail = () => {
    setStep('email');
    setOtp(Array(OTP_LENGTH).fill(''));
    setError('');
  };

  // ── OTP box handlers ─────────────────────────────────────────────────────
  const handleOtpChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    setOtp((prev) => {
      const next = [...prev];
      next[index] = digit;
      return next;
    });
    if (digit && index < OTP_LENGTH - 1) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (!pasted) return;
    e.preventDefault();
    const next = Array(OTP_LENGTH).fill('');
    pasted.split('').forEach((d, i) => { next[i] = d; });
    setOtp(next);
    const lastIndex = Math.min(pasted.length, OTP_LENGTH) - 1;
    otpRefs.current[lastIndex]?.focus();
  };

  return (
    <>

      <footer
        ref={footerRef}
        className={`ft${visible ? ' ft--visible' : ''}`}
        role="contentinfo"
        aria-label="Site footer"
      >
        <div className="ft__surface" aria-hidden="true" />
        <div className="ft__topline" aria-hidden="true" />

        {/* ── Main grid ─────────────────────────────────────────────── */}
        <div className="ft__body">
          <div className="ft__grid">

            {/* Brand */}
            <div className="ft__col ft__col--brand">
              <Link href="/" className="ft__logo-link" aria-label="99 Visual Solutions — home">
                <Image
                  src="/logo-dark.png"
                  alt="99 Visual Solutions"
                  width={240}
                  height={60}
                  className="ft__logo-img"
                  priority={false}
                />
              </Link>
              <p className="ft__tagline">Emmersive Experience · Intelligent Solutions</p>
              <p className="ft__desc">
                Where technology meets creativity — web platforms, 3D worlds,
                smart automation, and strategies that scale.
              </p>
              <ul className="ft__socials" aria-label="Social media links">
                {SOCIALS.map(({ label, href, Icon }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ft__social-btn"
                      aria-label={label}
                    >
                      <Icon aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Company */}
            <nav className="ft__col" aria-label="Company links">
              <h3 className="ft__nav-heading">
                Company
              </h3>
              <ul className="ft__nav-list">
                {NAV_COMPANY.map(({ label, href }) => (
                  <li key={href}>
                    <Link href={href} className="ft__nav-link">{label}</Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Services */}
            <nav className="ft__col" aria-label="Services links">
              <h3 className="ft__nav-heading">
                Services
              </h3>
              <ul className="ft__nav-list">
                {NAV_SERVICES.map(({ label, href }) => (
                  <li key={href}>
                    <Link href={href} className="ft__nav-link">{label}</Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Newsletter — email → OTP → done */}
            <div className="ft__col">
              <h3 className="ft__nav-heading">
                Newsletter
              </h3>

              {step === 'email' && (
                <>
                  <p className="ft__nl-desc">
                    Insights that drive innovation — delivered weekly.
                  </p>
                  <form onSubmit={handleRequestOtp} aria-label="Newsletter subscription form" noValidate>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="your@email.com"
                      className="ft__nl-input"
                      aria-label="Email address for newsletter"
                      autoComplete="email"
                      disabled={loading}
                    />
                    <button
                      type="submit"
                      className="ft__nl-btn"
                      disabled={loading}
                      aria-label={loading ? 'Sending code…' : 'Send verification code'}
                    >
                      {loading ? (
                        <>
                          <span className="ft__spinner" aria-hidden="true" />
                          Sending code…
                        </>
                      ) : (
                        <>
                          Subscribe
                          <svg width="10" height="10" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                            <path d="M3 7h8M7 3l4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        </>
                      )}
                    </button>
                    {error && (
                      <p className="ft__nl-status ft__nl-status--error" role="alert" aria-live="assertive">
                        {error}
                      </p>
                    )}
                  </form>
                  <p className="ft__nl-note">We&apos;ll email you a 6-digit code to confirm it&apos;s really you.</p>
                </>
              )}

              {step === 'otp' && (
                <>
                  <p className="ft__nl-sentto">
                    Code sent to <strong>{email}</strong>. Enter it below to confirm your subscription.
                  </p>
                  <form onSubmit={handleVerifyOtp} aria-label="One-time code verification form" noValidate>
                    <div className="ft__otp-row" role="group" aria-label="6 digit verification code">
                      {otp.map((digit, i) => (
                        <input
                          key={i}
                          ref={(el) => { otpRefs.current[i] = el; }}
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          maxLength={1}
                          value={digit}
                          onChange={(e) => handleOtpChange(i, e.target.value)}
                          onKeyDown={(e) => handleOtpKeyDown(i, e)}
                          onPaste={handleOtpPaste}
                          className="ft__otp-box"
                          aria-label={`Digit ${i + 1} of ${OTP_LENGTH}`}
                          disabled={loading}
                        />
                      ))}
                    </div>
                    <button
                      type="submit"
                      className="ft__nl-btn"
                      disabled={loading}
                      aria-label={loading ? 'Verifying…' : 'Verify code and subscribe'}
                    >
                      {loading ? (
                        <>
                          <span className="ft__spinner" aria-hidden="true" />
                          Verifying…
                        </>
                      ) : (
                        'Confirm Subscription'
                      )}
                    </button>

                    <div className="ft__nl-links">
                      <button
                        type="button"
                        className="ft__nl-textbtn"
                        onClick={handleResend}
                        disabled={resendIn > 0 || loading}
                      >
                        {resendIn > 0 ? `Resend code (${resendIn}s)` : 'Resend code'}
                      </button>
                      <button type="button" className="ft__nl-changeemail" onClick={handleChangeEmail}>
                        Change email
                      </button>
                    </div>

                    {error && (
                      <p className="ft__nl-status ft__nl-status--error" role="alert" aria-live="assertive">
                        {error}
                      </p>
                    )}
                  </form>
                </>
              )}

              {step === 'done' && (
                <p className="ft__nl-status ft__nl-status--ok" role="status" aria-live="polite">
                  <svg width="13" height="13" viewBox="0 0 13 13" fill="none" aria-hidden="true" style={{ marginRight: 6, verticalAlign: '-2px' }}>
                    <path d="M2 6.5L5.2 9.5L11 3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Email verified — you&apos;re on the list. Welcome aboard!
                </p>
              )}
            </div>

          </div>
        </div>

        {/* ── Ticker ────────────────────────────────────────────────── */}
        <div className="ft__ticker-wrap" aria-hidden="true">
          <div className="ft__ticker">
            {[0, 1].map((dupe) => (
              <div className="ft__ticker-inner" key={dupe} aria-hidden={dupe === 1 ? 'true' : undefined}>
                {TICKER_DOUBLED.map((item, i) => (
                  <React.Fragment key={`${dupe}-${i}`}>
                    <span className="ft__ticker-item">{item}</span>
                    <span className="ft__ticker-dot" />
                  </React.Fragment>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* ── Bottom bar ────────────────────────────────────────────── */}
        <div className="ft__bottom">
          <p className="ft__copy">
            &copy; {new Date().getFullYear()} <strong>99 Visual Solutions</strong>. All rights reserved.
          </p>
          <nav className="ft__legal" aria-label="Legal links">
            <Link href="/privacy-policy" className="ft__legal-link">Privacy Policy</Link>
            <span className="ft__legal-sep" aria-hidden="true" />
            <Link href="/terms" className="ft__legal-link">Terms of Use</Link>
            <span className="ft__legal-sep" aria-hidden="true" />
            <Link href="/cookie-policy" className="ft__legal-link">Cookie Policy</Link>
            <span className="ft__legal-sep" aria-hidden="true" />
            <CookieSettingsButton className="ft__legal-link ft__legal-btn" />
          </nav>
        </div>

      </footer>
    </>
  );
};

export default Footer;