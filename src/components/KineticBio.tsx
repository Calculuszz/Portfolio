"use client";

import React, { useEffect, useRef, useState } from "react";
import { useSite } from "@/context/SiteContext";

interface BioToken {
  text: string;
  highlight?: boolean;
  metric?: string;
}

const TOKENS: BioToken[] = [
  { text: "I" },
  { text: "engineer" },
  {
    text: "high-concurrency backends,",
    highlight: true,
    metric: "250 concurrent users, 154ms p95, 0% err",
  },
  {
    text: "resilient infrastructure,",
    highlight: true,
    metric: "PostgreSQL row-level locking, 0 overbooking",
  },
  { text: "and" },
  {
    text: "full-stack web platforms",
    highlight: true,
    metric: "Next.js, NestJS, FastAPI, Docker",
  },
  { text: "built" },
  { text: "for" },
  {
    text: "real-world scale.",
    highlight: true,
    metric: "1,500+ users, 2M THB prizes & grants",
  },
];

export function KineticBio() {
  const { scrollContainerRef } = useSite();
  const containerRef = useRef<HTMLParagraphElement | null>(null);
  const [revealProgress, setRevealProgress] = useState(1);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  useEffect(() => {
    const wrapper = scrollContainerRef.current;
    const el = containerRef.current;
    if (!wrapper || !el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      // Reveal smoothly as paragraph travels from 92% down viewport to 38%
      const raw = (vh * 0.92 - rect.top) / (vh * 0.56);
      setRevealProgress(Math.min(1, Math.max(0.08, raw)));
    };

    update();
    wrapper.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      wrapper.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [scrollContainerRef]);

  return (
    <p
      ref={containerRef}
      className="p-2 w-full text-2xl sm:text-3xl md:text-[3.5svw] leading-[1.32] md:leading-[1.18] font-sans flex flex-wrap gap-x-[0.26em] gap-y-[0.08em]"
    >
      {TOKENS.map((token, idx) => {
        const threshold = idx / TOKENS.length;
        const localProgress = Math.min(
          1,
          Math.max(0, (revealProgress - threshold * 0.78) / 0.25)
        );
        const isHovered = hoveredIdx === idx;
        const opacity = 0.22 + localProgress * 0.78;

        return (
          <span
            key={idx}
            onMouseEnter={() => setHoveredIdx(idx)}
            onMouseLeave={() => setHoveredIdx(null)}
            className={`relative inline-block cursor-default transition-all duration-300 ease-out ${
              token.highlight
                ? "underline decoration-selection/60 decoration-2 underline-offset-[0.14em]"
                : ""
            }`}
            style={{
              opacity: isHovered ? 1 : opacity,
              transform: `translateY(${((1 - localProgress) * 10).toFixed(1)}px)`,
              fontVariationSettings: isHovered
                ? '"wght" 720, "wdth" 122'
                : token.highlight
                  ? '"wght" 540, "wdth" 106'
                  : '"wght" 450, "wdth" 100',
            }}
          >
            {/* Neon-lime background sweep for highlighted engineering phrases */}
            {token.highlight && (
              <span
                aria-hidden="true"
                className={`absolute -inset-x-1.5 inset-y-0 -z-1 bg-selection transition-transform duration-300 ease-out origin-left ${
                  isHovered ? "scale-x-100" : "scale-x-0"
                }`}
              />
            )}

            <span
              className={`transition-colors duration-200 ${
                token.highlight && isHovered ? "text-black" : "text-l1"
              }`}
            >
              {token.text}
            </span>

            {/* Floating live metric pill on hover */}
            {token.metric && (
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 bg-black/90 text-selection border border-selection/60 font-mono-2 text-[11px] uppercase tracking-wider shadow-lg transition-all duration-200 z-20 ${
                  isHovered
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-1.5"
                }`}
              >
                {token.metric}
              </span>
            )}
          </span>
        );
      })}
    </p>
  );
}
