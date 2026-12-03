"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSite } from "@/context/SiteContext";
import { ScrambleText } from "@/components/ScrambleText";

const NAV_BTN_CLASS =
  "relative before:content-[''] before:absolute before:inset-0 before:border-2 before:border-dotted before:border-transparent before:pointer-events-none before:transition-colors before:duration-200 lg:hover:before:border-l1 p-2 uppercase cursor-pointer pointer-events-auto transition-colors duration-300 ease-out";

export function HeaderHUD() {
  const { scrollProgress, inFooter, scrollToTarget } = useSite();

  const pathname = usePathname();
  const router = useRouter();

  const [viewport, setViewport] = useState({ w: 1440, h: 900 });
  const [hudHint, setHudHint] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const coordsElRef = useRef<HTMLSpanElement | null>(null);

  // Zero-rerender live mouse coordinate readout
  useEffect(() => {
    const updateViewport = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    updateViewport();

    const onMove = (e: MouseEvent) => {
      if (coordsElRef.current) {
        const xf = String(Math.round(e.clientX)).padStart(4, "0");
        const yf = String(Math.round(e.clientY)).padStart(4, "0");
        coordsElRef.current.textContent = `${xf} X ${yf} Y`;
      }
    };

    window.addEventListener("resize", updateViewport);
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      window.removeEventListener("resize", updateViewport);
      window.removeEventListener("mousemove", onMove);
    };
  }, []);

  const handleNavClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    if (pathname !== "/") {
      router.push(`/${sectionId}`);
    } else {
      scrollToTarget(sectionId);
    }
  };

  const thumbStart = 6 + scrollProgress * 168;
  const thumbEnd = thumbStart + 20;
  const circleCircumference = 2 * Math.PI * 12;
  const circleOffset = circleCircumference * (1 - scrollProgress);

  return (
    <header className="z-50 fixed inset-0 flex flex-col justify-between font-mono-2 pointer-events-none transition-colors duration-300 ease-out motion-reduce:transition-none text-l1">
      {/* Top Row */}
      <div className="relative flex justify-between items-center px-4 lg:px-14 py-4 lg:py-7 text-base">
        <Link
          href="/"
          onClick={() => {
            if (pathname === "/") scrollToTarget(0);
          }}
          className="relative before:content-[''] before:absolute before:inset-0 before:border-2 before:border-dotted before:border-transparent before:pointer-events-none before:transition-colors before:duration-200 lg:hover:before:border-l1 p-2 font-sans font-bold uppercase pointer-events-auto transition-colors duration-300 ease-out"
          style={{ fontVariationSettings: '"wght" 700, "wdth" 120' }}
        >
          <ScrambleText text="THAPAKORN.DEV" />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex justify-between items-center gap-2 xl:gap-4">
          <button
            type="button"
            onClick={() => handleNavClick("#awards")}
            onMouseEnter={() =>
              setHudHint("View national hackathon awards & startup grants")
            }
            onMouseLeave={() => setHudHint(null)}
            className={NAV_BTN_CLASS}
          >
            <ScrambleText text="AWARDS" />
          </button>

          <button
            type="button"
            onClick={() => handleNavClick("#tech-stack")}
            onMouseEnter={() =>
              setHudHint("Explore languages, backend, infra & AI tech stack")
            }
            onMouseLeave={() => setHudHint(null)}
            className={NAV_BTN_CLASS}
          >
            <ScrambleText text="STACK" />
          </button>

          <button
            type="button"
            onClick={() => handleNavClick("#selected-work")}
            onMouseEnter={() =>
              setHudHint("Jump to selected software & AI engineering projects")
            }
            onMouseLeave={() => setHudHint(null)}
            className={NAV_BTN_CLASS}
          >
            <ScrambleText text="WORK" />
          </button>

          <a
            href="/Thapakorn_Suwanapho_Resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            onMouseEnter={() =>
              setHudHint("Open or download Thapakorn Suwanapho Resume (PDF)")
            }
            onMouseLeave={() => setHudHint(null)}
            className={NAV_BTN_CLASS}
          >
            <ScrambleText text="RESUME" />
          </a>

          <button
            type="button"
            onClick={() => handleNavClick("#contact")}
            onMouseEnter={() =>
              setHudHint("Scroll to contact & social channels")
            }
            onMouseLeave={() => setHudHint(null)}
            className={NAV_BTN_CLASS}
          >
            <ScrambleText text="CONTACT" />
          </button>
        </nav>

        {/* Floating terminal diagnostic tooltip on nav hover */}
        {hudHint && (
          <div className="hidden lg:flex flex-col justify-between top-20 right-14 absolute w-[440px] min-h-[140px] p-4 bg-be/88 backdrop-blur-md border border-line font-mono text-xs text-l1 pointer-events-none">
            <p className="leading-relaxed">
              <ScrambleText
                text={hudHint}
                triggerOnHover={false}
                triggerOnMount={true}
                duration={260}
              />
            </p>
            <div className="flex justify-between items-center pt-6 text-l2 tabular-nums">
              <span>Chromium</span>
              <span>
                {viewport.w} × {viewport.h}
              </span>
            </div>
          </div>
        )}

        {/* Mobile Hamburger Button */}
        <button
          type="button"
          aria-label="Toggle menu"
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="lg:hidden flex flex-row justify-end items-center gap-4 p-2 cursor-pointer pointer-events-auto"
        >
          <div className="relative w-6 h-6">
            <div
              className={`w-6 h-0.5 bg-l1 absolute transition-all duration-500 ease-66 ${
                mobileMenuOpen ? "top-2.75 rotate-45" : "top-1.5"
              }`}
            />
            <div
              className={`w-6 h-0.5 bg-l1 absolute transition-all duration-500 ease-66 ${
                mobileMenuOpen ? "bottom-2.75 -rotate-45" : "bottom-1.5"
              }`}
            />
          </div>
        </button>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-b1/95 backdrop-blur-md flex flex-col justify-center items-center gap-6 font-mono-2 text-xl pointer-events-auto">
          <button
            type="button"
            onClick={() => handleNavClick("#awards")}
            className="p-2 uppercase"
          >
            AWARDS
          </button>
          <button
            type="button"
            onClick={() => handleNavClick("#tech-stack")}
            className="p-2 uppercase"
          >
            STACK
          </button>
          <button
            type="button"
            onClick={() => handleNavClick("#selected-work")}
            className="p-2 uppercase"
          >
            WORK
          </button>
          <a
            href="/Thapakorn_Suwanapho_Resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMobileMenuOpen(false)}
            className="p-2 uppercase"
          >
            RESUME
          </a>
          <button
            type="button"
            onClick={() => handleNavClick("#contact")}
            className="p-2 uppercase"
          >
            CONTACT
          </button>
        </div>
      )}

      {/* Bottom Row */}
      <div className="relative flex justify-between items-center px-4 lg:px-14 py-4 lg:py-7 text-sm lg:text-base">
        <span className="p-2 uppercase tabular-nums transition-colors duration-300 ease-out">
          {inFooter && pathname === "/" ? (
            <ScrambleText text="THAPAKORN (C) 2026" triggerOnHover={false} />
          ) : (
            <span className="opacity-0 select-none">THAPAKORN (C) 2026</span>
          )}
        </span>

        <span
          ref={coordsElRef}
          onClick={() => scrollToTarget(0)}
          className="hidden lg:inline-block lg:fixed lg:bottom-7 lg:left-1/2 lg:-translate-x-1/2 p-2 uppercase tabular-nums cursor-pointer pointer-events-auto"
        >
          0720 X 0450 Y
        </span>

        <div className="hidden lg:flex items-center p-2 pointer-events-none">
          <svg
            width="48"
            height="24"
            viewBox="0 0 48 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="text-l1"
          >
            <ellipse
              cx="24"
              cy="12"
              rx="22"
              ry="11"
              stroke="currentColor"
              strokeWidth="1"
            />
            <line
              x1="2"
              y1="12"
              x2="46"
              y2="12"
              stroke="currentColor"
              strokeWidth="1"
              strokeOpacity="0.55"
            />
            {[0, -433.33, -866.67, -1300, -1733.33, -2166.67].map(
              (beginMs, idx) => (
                <g key={idx} transform="translate(24 12)">
                  <g>
                    <animateTransform
                      attributeName="transform"
                      type="scale"
                      dur="2600ms"
                      repeatCount="indefinite"
                      values="1 1;-1 1"
                      keyTimes="0;1"
                      calcMode="spline"
                      keySplines="0.42 0 0.58 1"
                      begin={`${beginMs}ms`}
                    />
                    <path
                      stroke="currentColor"
                      strokeWidth="1"
                      vectorEffect="non-scaling-stroke"
                      d="M24 23C11.8497 23 2 18.0751 2 12C2 5.92487 11.8497 1 24 1"
                      transform="translate(-24 -12)"
                    />
                  </g>
                </g>
              )
            )}
          </svg>
        </div>
      </div>

      {/* Right Edge Vertical Scroll Progress Indicator */}
      <div
        className="pointer-events-auto top-1/2 right-0 z-30 fixed w-14 px-3 h-50 -translate-y-1/2 hidden lg:block transition-opacity duration-500 opacity-100 cursor-pointer"
        onClick={() => scrollToTarget(0)}
        title="Scroll to top"
      >
        <svg
          width="32"
          height="200"
          viewBox="0 0 32 200"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M 16 6 V 194"
            stroke="currentColor"
            strokeOpacity="0.2"
            strokeWidth="6"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path
            d={`M 16 ${thumbStart.toFixed(2)} V ${thumbEnd.toFixed(2)}`}
            stroke="currentColor"
            strokeWidth="6"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Mobile Bottom-Right Scroll-to-Top Ring */}
      <button
        type="button"
        onClick={() => scrollToTarget(0)}
        aria-label="Scroll to top"
        className="pointer-events-auto lg:hidden right-0 bottom-0 z-30 fixed flex justify-center items-center px-6 py-6"
      >
        <svg
          width="24px"
          height="24px"
          viewBox="0 0 32 32"
          className="scale-75 transition-all duration-[0.66s] ease-66 pointer-events-none"
        >
          <circle
            r="12"
            cy="16"
            cx="16"
            fill="none"
            strokeWidth="8"
            stroke="currentColor"
            strokeOpacity="0.25"
            transform="rotate(-90 16 16)"
          />
          <circle
            r="12"
            cy="16"
            cx="16"
            fill="none"
            strokeLinecap="round"
            strokeWidth="8"
            stroke="currentColor"
            strokeDasharray={circleCircumference}
            strokeDashoffset={circleOffset}
            transform="rotate(-90 16 16)"
          />
        </svg>
      </button>
    </header>
  );
}
