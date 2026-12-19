"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import "./scrolldown.css";

export default function ScrollDownButton() {
  const [mounted,  setMounted]  = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 800);
    return () => clearTimeout(timer);
  }, []);

  const handleScroll = useCallback(() => {
    const scrollY = window.scrollY;
    const docH    = document.documentElement.scrollHeight - window.innerHeight;
    setScrolled(scrollY >= 100);
    setProgress(docH > 0 ? Math.min(scrollY / docH, 1) : 0);
  }, []);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  const scrollDown = useCallback(() => {
    window.scrollTo({ top: window.innerHeight, behavior: "smooth" });
  }, []);

  // Fix 1: Add native touchstart listener for instant response on mobile,
  // bypassing the 300ms onClick delay on some Android WebViews.
  useEffect(() => {
    const btn = btnRef.current;
    if (!btn) return;
    const onTouch = (e: TouchEvent) => {
      e.preventDefault(); // prevents ghost click
      scrollDown();
    };
    btn.addEventListener("touchstart", onTouch, { passive: false });
    return () => btn.removeEventListener("touchstart", onTouch);
  }, [scrollDown]);

  const SIZE          = 48;
  const STROKE        = 1.5;
  const RADIUS        = (SIZE - STROKE * 2) / 2;
  const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
  const DASH_OFFSET   = CIRCUMFERENCE * (1 - progress);

  const visible = mounted && !scrolled;

  return (
    <>

      <div className="sd-anchor">
        <div
          className={`sd-wrap${visible ? " sd-wrap--visible" : " sd-wrap--hidden"}`}
          role={visible ? undefined : "presentation"}
        >
          <div className="sd-line" aria-hidden="true" />

          <button
            ref={btnRef}
            className="sd-btn"
            onClick={scrollDown}
            aria-label="Scroll down to explore content"
            aria-hidden={!visible}
            tabIndex={visible ? 0 : -1}
          >
            {/* Fix 7: real DOM node for extended touch target */}
            <div className="sd-hit" aria-hidden="true" />

            <svg
              className="sd-ring"
              width={SIZE}
              height={SIZE}
              viewBox={`0 0 ${SIZE} ${SIZE}`}
              aria-hidden="true"
            >
              <circle className="sd-ring__track" cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} />
              <circle
                className="sd-ring__fill"
                cx={SIZE / 2}
                cy={SIZE / 2}
                r={RADIUS}
                strokeDasharray={CIRCUMFERENCE}
                strokeDashoffset={DASH_OFFSET}
              />
            </svg>

            <div className="sd-inner" aria-hidden="true">
              <div className="sd-chevrons">
                <svg className="sd-chevron sd-chevron--1" width="10" height="6" viewBox="0 0 10 6" fill="none" aria-hidden="true">
                  <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <svg className="sd-chevron sd-chevron--2" width="10" height="6" viewBox="0 0 10 6" fill="none" aria-hidden="true">
                  <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            </div>
          </button>

        </div>
      </div>
    </>
  );
}