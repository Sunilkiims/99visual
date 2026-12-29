// components/BlueScreenBox.tsx
'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import "./seriously.css";

export default function BlueScreenBox() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationRef = useRef<number | null>(null);

  const [mounted, setMounted] = useState(false);
  const isPlayingRef = useRef(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    // The clip is only a pixel source for the canvas, so it is never added to
    // the page. As a hidden <video> in the DOM, Google could attribute it to
    // this page and report "Video isn't on a watch page"; its watch page is
    // /videos/product-visualization-compositing-demo.
    const video = document.createElement('video');
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.src = '/videos/blue-screen.mp4';
    videoRef.current = video;

    const targetR = 0;
    const targetG = 132;
    const targetB = 239;
    const threshold = 50;

    const render = () => {
      if (video.readyState === 4 && !video.paused) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = frame.data;
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i], g = data[i + 1], b = data[i + 2];
          const distance = Math.sqrt((r - targetR) ** 2 + (g - targetG) ** 2 + (b - targetB) ** 2);
          if (distance < threshold) data[i + 3] = 0;
        }
        ctx.putImageData(frame, 0, 0);
      }
      animationRef.current = requestAnimationFrame(render);
    };

    const startPlayback = () => {
      if (isPlayingRef.current) return;
      video.play().then(() => {
        isPlayingRef.current = true;
        animationRef.current = requestAnimationFrame(render);
      }).catch(() => {
        // Autoplay blocked — waiting for user interaction
      });
    };

    // Muted videos can autoplay in all modern browsers
    startPlayback();

    // Fallback: trigger on any user interaction with the page
    const onInteraction = () => {
      startPlayback();
      window.removeEventListener('click', onInteraction);
      window.removeEventListener('touchstart', onInteraction);
      window.removeEventListener('mousemove', onInteraction);
    };
    window.addEventListener('click', onInteraction);
    window.addEventListener('touchstart', onInteraction);
    window.addEventListener('mousemove', onInteraction);

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      window.removeEventListener('click', onInteraction);
      window.removeEventListener('touchstart', onInteraction);
      window.removeEventListener('mousemove', onInteraction);
      video.pause();
      video.removeAttribute('src');
      video.load();
      videoRef.current = null;
      isPlayingRef.current = false;
    };
  }, [mounted]);

  const handleMouseEnter = () => { videoRef.current?.pause(); };
  const handleMouseLeave = () => { videoRef.current?.play(); };

  if (!mounted) return null;

  return (
    <>

      <section className="bsb-section">
        {/* BG layers */}
        <div className="bsb-grid" aria-hidden />
        <div className="bsb-grain" aria-hidden />
        <div className="bsb-orb bsb-orb--1" aria-hidden />
        <div className="bsb-orb bsb-orb--2" aria-hidden />

        {/* Corners */}
        <div className="bsb-corner bsb-corner--tl" aria-hidden />
        <div className="bsb-corner bsb-corner--tr" aria-hidden />
        <div className="bsb-corner bsb-corner--bl" aria-hidden />
        <div className="bsb-corner bsb-corner--br" aria-hidden />

        <div className="bsb-inner">

          {/* Video Box */}
          <div className="bsb-video-wrap">
            <canvas
              ref={canvasRef}
              width={420}
              height={280}
              style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 10 }}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
            />
          </div>

          {/* Text */}
          <div className="bsb-text">
            <div className="bsb-eyebrow">
              <span className="bsb-eyebrow__dot" />
              3D Product Visualization
            </div>

            <h2 className="bsb-h2">
              Captivate, Engage &amp; <em>Convert</em> Like Never Before
            </h2>

            <div className="bsb-rule" />

            <p className="bsb-p">
              At 99 Visual Solutions, we go beyond standard 3D modeling by offering
              advanced product visualization with customizable colors, textures,
              and multiple viewing options. Our services help you present products
              in a way that feels real, interactive, and customer-ready.
            </p>

            <Link
              href="/videos/product-visualization-compositing-demo"
              style={{ color: '#f97316', fontWeight: 600, fontSize: '0.9rem', display: 'inline-flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}
            >
              Watch more →
            </Link>
          </div>

        </div>
      </section>
    </>
  );
}