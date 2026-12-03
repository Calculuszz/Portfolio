"use client";

import React, { useEffect, useRef } from "react";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useSite } from "@/context/SiteContext";

export function LenisScroller({ children }: { children: React.ReactNode }) {
  const {
    scrollContainerRef,
    setScrollProgress,
    setScrollVelocity,
    scrollVelRef,
    setInFooter,
    setHyperspaceProgress,
  } = useSite();

  const contentRef = useRef<HTMLDivElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const wrapper = scrollContainerRef.current;
    const content = contentRef.current;
    if (!wrapper || !content) return;

    const lenis = new Lenis({
      wrapper,
      content,
      lerp: 0.1,
      smoothWheel: true,
      syncTouch: false,
    });
    lenisRef.current = lenis;

    const updateMetrics = () => {
      const maxScroll = Math.max(1, wrapper.scrollHeight - wrapper.clientHeight);
      const st = wrapper.scrollTop;
      setScrollProgress(Math.min(1, Math.max(0, st / maxScroll)));

      // Check footer visibility
      const footer = wrapper.querySelector("#contact") as HTMLElement | null;
      if (footer) {
        const rect = footer.getBoundingClientRect();
        setInFooter(rect.top < window.innerHeight * 0.55);
      } else {
        setInFooter(false);
      }

      // Check sticky hyperspace section progress (0 when outside, 0..1 while inside)
      const hs = wrapper.querySelector(
        "[data-hyperspace-section]"
      ) as HTMLElement | null;
      if (hs) {
        const rect = hs.getBoundingClientRect();
        const total = Math.max(1, rect.height - window.innerHeight);
        if (rect.top <= window.innerHeight * 0.25 && rect.bottom >= window.innerHeight * 0.5) {
          const p = Math.min(1, Math.max(0, -rect.top / total));
          setHyperspaceProgress(p > 0.001 ? p : 0.01);
        } else {
          setHyperspaceProgress(0);
        }
      } else {
        setHyperspaceProgress(0);
      }
    };

    lenis.on("scroll", (e: { velocity: number }) => {
      const vel = e.velocity || 0;
      scrollVelRef.current = vel;
      setScrollVelocity(vel);
      updateMetrics();
    });

    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      // Smoothly decay velocity ref when idle so curved-screen warp springs back cleanly
      scrollVelRef.current *= 0.92;
      if (Math.abs(scrollVelRef.current) < 0.02) scrollVelRef.current = 0;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    updateMetrics();

    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [
    scrollContainerRef,
    setScrollProgress,
    setScrollVelocity,
    setInFooter,
    setHyperspaceProgress,
  ]);

  // Reset scroll or jump to hash on route change
  useEffect(() => {
    const wrapper = scrollContainerRef.current;
    if (!wrapper) return;
    const hash = typeof window !== "undefined" ? window.location.hash : "";
    if (hash) {
      setTimeout(() => {
        const target = wrapper.querySelector(hash);
        if (target) target.scrollIntoView({ behavior: "smooth" });
      }, 150);
    } else {
      wrapper.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      setScrollProgress(0);
      setInFooter(false);
      setHyperspaceProgress(0);
    }
  }, [pathname, scrollContainerRef, setScrollProgress, setInFooter, setHyperspaceProgress]);

  return (
    <div className="fixed inset-0 w-full h-full z-10">
      <div
        ref={scrollContainerRef}
        className="w-full h-full overflow-y-auto overscroll-contain no-scrollbar lenis"
      >
        <div ref={contentRef}>{children}</div>
      </div>
    </div>
  );
}
