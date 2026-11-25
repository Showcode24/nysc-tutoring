"use client";

import { useEffect, useState } from "react";

export type Slide = { src: string; alt: string; caption?: string; sub?: string };

/**
 * Auto-advancing crossfade slideshow. Pauses on hover/focus and when the
 * user prefers reduced motion; dots allow manual navigation.
 */
export function Slideshow({
  slides,
  interval = 4500,
  className = "",
}: {
  slides: Slide[];
  interval?: number;
  className?: string;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const id = window.setInterval(
      () => setIndex((i) => (i + 1) % slides.length),
      interval,
    );
    return () => window.clearInterval(id);
  }, [paused, slides.length, interval]);

  return (
    <div
      className={`relative overflow-hidden rounded-3xl border border-line bg-sand ${className}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      aria-roledescription="carousel"
    >
      {slides.map((s, i) => (
        <div
          key={s.src}
          className={`absolute inset-0 transition-opacity duration-1000 ${
            i === index ? "opacity-100" : "opacity-0"
          }`}
          aria-hidden={i !== index}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={s.src}
            alt={s.alt}
            className="h-full w-full object-cover"
            loading={i === 0 ? "eager" : "lazy"}
          />
        </div>
      ))}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-ink/70 via-ink/20 to-transparent" />

      {slides[index]?.caption && (
        <div className="absolute inset-x-0 bottom-0 p-5 pb-12 text-cream md:p-6 md:pb-14">
          <div className="font-display text-2xl leading-tight md:text-3xl">
            {slides[index].caption}
          </div>
          {slides[index].sub && (
            <div className="mt-1 text-sm text-cream/80">{slides[index].sub}</div>
          )}
        </div>
      )}

      <div className="absolute bottom-4 left-5 flex gap-1.5 md:left-6">
        {slides.map((s, i) => (
          <button
            key={s.src}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`Show slide ${i + 1} of ${slides.length}`}
            aria-current={i === index}
            className={`h-1.5 rounded-full transition-all ${
              i === index ? "w-6 bg-cream" : "w-1.5 bg-cream/50 hover:bg-cream/80"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export const TUTOR_SLIDES: Slide[] = [
  {
    src: "/kopa-1.jpg",
    alt: "Smiling Kopa360 tutor",
    caption: "Academic tutors",
    sub: "Maths, sciences, English & exam prep",
  },
  {
    src: "/kopa-2.jpg",
    alt: "Kopa360 tutor portrait",
    caption: "Technology & digital skills",
    sub: "Coding, design and data for young minds",
  },
  {
    src: "/kopa-3.jpg",
    alt: "Kopa360 tutor portrait",
    caption: "Creative skills",
    sub: "Public speaking, art, music and writing",
  },
  {
    src: "/kopa-4.jpg",
    alt: "Kopa360 tutor portrait",
    caption: "Vocational & hands-on",
    sub: "Practical skills taught by experts",
  },
  {
    src: "/hero-tutor.jpg",
    alt: "A Kopa360 tutor helping a young student with schoolwork",
    caption: "Physical or virtual",
    sub: "Learn at home or online — your choice",
  },
];
