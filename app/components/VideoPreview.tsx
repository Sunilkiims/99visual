'use client';
// app/components/VideoPreview.tsx
// ─────────────────────────────────────────────────────────────────────────────
// Click-to-play preview for clips embedded on marketing pages.
//
// Until the visitor presses play, only the poster image is rendered: there is
// no <video> element or video file URL in the page. Google otherwise treats
// the clip as belonging to the marketing page and Search Console reports
// "Video isn't on a watch page". The clip's one indexable home is its
// /videos/[slug] watch page, linked below the preview.
//
// It also means the video file is only downloaded when someone wants it.
// ─────────────────────────────────────────────────────────────────────────────
import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

interface VideoPreviewProps {
  /** Path to the video file, relative to /public */
  src: string;
  /** Path to the poster image, relative to /public */
  poster: string;
  posterAlt: string;
  /** Accessible name for the play button and the player */
  label: string;
  /** The clip's watch page, /videos/{slug} */
  watchHref: string;
}

export default function VideoPreview({ src, poster, posterAlt, label, watchHref }: VideoPreviewProps) {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="w-full">
      <div className="aspect-[16/10] relative">
        {playing ? (
          <video
            // The play button unmounts on click; keep keyboard focus here.
            ref={(el) => el?.focus()}
            autoPlay
            loop
            muted
            playsInline
            controls
            poster={poster}
            aria-label={label}
            className="w-full h-full object-cover rounded-2xl shadow-xl"
          >
            <source src={src} type="video/mp4" />
          </video>
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Play video: ${label}`}
            className="group absolute inset-0 w-full h-full cursor-pointer overflow-hidden rounded-2xl shadow-xl"
          >
            <Image
              src={poster}
              alt={posterAlt}
              fill
              sizes="(max-width: 768px) 100vw, 500px"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <span
              aria-hidden="true"
              className="absolute inset-0 flex items-center justify-center bg-black/20 transition-colors group-hover:bg-black/10"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90">
                <svg className="ml-0.5 h-5 w-5 text-black" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
            </span>
          </button>
        )}
      </div>
      <Link
        href={watchHref}
        className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium"
        style={{ color: '#2E5CFF' }}
      >
        Watch more →
      </Link>
    </div>
  );
}
