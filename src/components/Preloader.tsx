"use client";

import React from "react";
import { useSite } from "@/context/SiteContext";

export function Preloader() {
  const { preloaderDone, loadProgress } = useSite();

  if (preloaderDone) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center pointer-events-auto transition-opacity duration-500 ease-out"
      style={{
        opacity: loadProgress >= 100 ? 0 : 1,
        background:
          "radial-gradient(circle at 50% 50%, rgba(15, 17, 17, 0.35) 0%, rgba(15, 17, 17, 0.88) 42%, rgba(15, 17, 17, 0.99) 70%)",
      }}
    >
      {/* Halftone dot matrix overlay matching original preloader */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-80"
        style={{
          backgroundImage:
            "radial-gradient(circle, #0f1111 4.5px, transparent 5px)",
          backgroundSize: "16px 16px",
        }}
      />
      <div className="relative z-10 w-[160px] h-2 rounded-full bg-white/25 overflow-hidden">
        <div
          className="h-full rounded-full bg-white transition-[width] duration-150 ease-out"
          style={{ width: `${loadProgress}%` }}
        />
      </div>
    </div>
  );
}
