"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSite } from "@/context/SiteContext";
import {
  WORK_PROJECTS,
  STICKY_STATEMENTS,
  FLAGSHIP_AWARDS,
  OTHER_AWARDS,
  SKILL_GROUPS,
} from "@/data/projects";
import { ScrambleText } from "@/components/ScrambleText";
import { HaoqiSignature } from "@/components/HaoqiSignature";
import { KineticBio } from "@/components/KineticBio";

const FOOTER_LINK_CLASS =
  "block before:absolute relative before:inset-0 p-2 lg:hover:before:border-l1 before:border-2 before:border-transparent active:before:border-l1 before:border-dotted uppercase before:content-[''] before:transition-colors before:duration-200 cursor-pointer pointer-events-auto before:pointer-events-none";

export default function HomePage() {
  const router = useRouter();
  const { setHoveredProjectId, hyperspaceProgress, unlockedCompany } =
    useSite();
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [lightboxImg, setLightboxImg] = useState<{
    src: string;
    title: string;
  } | null>(null);

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText("thapakornsuwanpho@gmail.com").catch(() => {});
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 1800);
  };

  const statementIndex = Math.min(
    STICKY_STATEMENTS.length - 1,
    Math.max(0, Math.floor(hyperspaceProgress * STICKY_STATEMENTS.length))
  );
  const activeStatement = STICKY_STATEMENTS[statementIndex];

  return (
    <main className="relative w-full select-text">
      {/* 1. HERO SECTION */}
      <section
        data-hero-section
        className="relative grid grid-cols-12 grid-rows-[auto_1fr] px-4 sm:px-8 lg:px-14 pt-20 pb-16 sm:py-20 lg:py-24 w-full min-h-dvh h-dvh lg:h-screen"
      >
        {/* Top Bio Grid */}
        <div className="flex flex-col order-2 lg:order-1 lg:grid lg:grid-cols-12 col-span-12 font-mono text-xs sm:text-sm lg:text-base z-10">
          <span className="hidden lg:block lg:col-span-3 xl:col-span-2 lg:col-start-1 xl:col-start-1 p-2 font-sans font-medium text-2xl lg:text-3xl leading-tight">
            <span className="block">Software &amp;</span>
            <span className="block">Infrastructure</span>
          </span>

          <span className="col-span-12 lg:col-span-6 xl:col-span-4 lg:col-start-7 xl:col-start-9 mt-auto lg:mt-0 p-2 leading-relaxed max-w-[540px] lg:max-w-none">
            <span>
              I&apos;m Thapakorn Suwanapho, a Computer Engineering student at
              Chulalongkorn University building systems at{" "}
            </span>
            {unlockedCompany ? (
              <span className="text-selection font-semibold">
                CU NEX × KBTG &amp; UpFound
              </span>
            ) : (
              <button
                type="button"
                aria-label="Protected, enter passcode to reveal"
                onClick={() => router.push("/unlock/2026?return=%2F")}
                className="inline-flex items-baseline gap-[0.12em] mx-[0.06em] align-baseline cursor-pointer hover:text-selection transition-colors"
              >
                {Array.from({ length: 6 }).map((_, idx) => (
                  <span
                    key={idx}
                    aria-hidden="true"
                    className="inline-block min-w-[0.62em] text-center tabular-nums"
                  >
                    ■
                  </span>
                ))}
              </button>
            )}
            <span>
              , focused on high-concurrency backends and scalable web
              infrastructure.
            </span>
          </span>
        </div>

        {/* Bottom Display Headline + Engineering Motto */}
        <div className="flex flex-col self-end order-1 lg:order-2 col-span-12 px-2 pb-4 lg:pb-0 z-10">
          <div
            className="flex flex-col font-bold text-[8.4vw] sm:text-[7vw] md:text-[6.2vw] lg:text-[5.4svw] xl:text-[5svw] 2xl:text-[4.6svw] uppercase leading-[0.98] break-words"
            style={{ fontVariationSettings: '"wdth" 120' }}
          >
            <span>I BUILD</span>
            <span>SOFTWARE &amp;</span>
            <span>INFRASTRUCTURE</span>
          </div>
          <p className="mt-3 font-mono text-xs sm:text-sm lg:text-base text-white/75 tracking-wide">
            Simple abstractions. Resilient systems. Built to last.
          </p>
        </div>
      </section>

      {/* 2. ABOUT SECTION */}
      <section className="grid grid-cols-12 px-4 sm:px-8 lg:px-14 pt-14 sm:pt-20 lg:pt-24 pb-10 lg:pb-16 w-full gap-y-8 sm:gap-y-10">
        <div className="relative col-span-12 sm:col-span-4 lg:col-span-3 p-2 max-w-[260px] sm:max-w-none mx-auto sm:mx-0 w-full">
          <HaoqiSignature />
          <div
            data-webgl-plane="portrait"
            className="aspect-square w-full relative overflow-hidden"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/img/portrait.jpg"
              alt="Thapakorn Suwanapho"
              className="w-full h-full object-cover opacity-0"
            />
          </div>
        </div>

        <div className="flex flex-col justify-center items-start col-span-12 sm:col-span-7 lg:col-span-8 sm:col-start-6 lg:col-start-5">
          <KineticBio />
        </div>
      </section>

      {/* 2B. HIGH-IMPACT AWARDS & TECH STACK SHOWCASE (Full 12-Column Width) */}
      <section className="px-4 lg:px-14 py-12 lg:py-20 w-full space-y-14">
        {/* Awards & Honors */}
        <div id="awards" className="scroll-mt-24 space-y-6">
          <div className="flex justify-between items-end border-b border-line pb-4 px-2">
            <div>
              <span className="font-mono-2 text-xs uppercase text-selection tracking-widest block mb-1">
                Recognition
              </span>
              <h2
                className="font-bold text-2xl lg:text-4xl uppercase text-l1 leading-none"
                style={{ fontVariationSettings: '"wdth" 120' }}
              >
                Awards &amp; Honors
              </h2>
            </div>
            <span className="font-mono-2 text-xs lg:text-sm text-l2 tabular-nums">
              2025 - 2026
            </span>
          </div>

          {/* Row 1: Two Flagship 1,000,000 THB Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 px-2">
            {FLAGSHIP_AWARDS.map((award) => (
              <div
                key={award.title}
                className="group relative flex flex-col justify-between overflow-hidden border border-l1/20 bg-be/65 hover:border-selection transition-colors duration-200"
              >
                {award.image && (
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxImg({ src: award.image!, title: award.title })
                    }
                    className="relative w-full aspect-[16/10] overflow-hidden border-b border-line cursor-zoom-in block text-left"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={award.image}
                      alt={award.title}
                      className={`w-full h-full object-cover ${award.objectPos} transition-transform duration-500 ease-out group-hover:scale-[1.03]`}
                    />
                    <span className="bottom-2 right-2 absolute px-2 py-0.5 bg-black/70 text-white font-mono-2 text-[10px] uppercase backdrop-blur-sm">
                      Click to expand ↗
                    </span>
                  </button>
                )}

                <div className="flex flex-col justify-between gap-6 p-6 lg:p-8 flex-1">
                  <div className="flex justify-between items-start gap-4">
                    <span className="bg-selection px-2 py-0.5 font-mono-2 text-xs text-black uppercase">
                      {award.badge}
                    </span>
                    <span className="font-mono-2 text-xs text-l2 tabular-nums">
                      {award.year}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div
                      className="font-bold text-3xl lg:text-5xl text-l1 tracking-tight leading-none tabular-nums"
                      style={{ fontVariationSettings: '"wdth" 120' }}
                    >
                      {award.prize}
                    </div>
                    <div className="text-lg lg:text-xl font-semibold text-l1 pt-1">
                      {award.title}
                    </div>
                    <p className="font-mono text-xs lg:text-sm text-l2">
                      {award.detail}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Row 2: Balanced 3-Column National Finalist Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 px-2">
            {OTHER_AWARDS.map((award) => (
              <div
                key={award.title}
                className="group flex flex-col justify-between overflow-hidden border border-line bg-be/40 hover:border-l1/40 transition-colors duration-200"
              >
                {award.image && (
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxImg({ src: award.image!, title: award.title })
                    }
                    className="relative w-full aspect-[16/10] overflow-hidden border-b border-line cursor-zoom-in block text-left"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={award.image}
                      alt={award.title}
                      className={`w-full h-full object-cover ${award.objectPos} transition-transform duration-500 ease-out group-hover:scale-[1.03]`}
                    />
                    <span className="bottom-2 right-2 absolute px-2 py-0.5 bg-black/70 text-white font-mono-2 text-[10px] uppercase backdrop-blur-sm">
                      Expand ↗
                    </span>
                  </button>
                )}

                <div className="flex flex-col justify-between gap-4 p-5 lg:p-6 flex-1">
                  <div className="flex justify-between items-center gap-2">
                    <span className="bg-selection px-2 py-0.5 font-mono-2 text-xs text-black uppercase">
                      {award.badge}
                    </span>
                    <span className="font-mono-2 text-xs text-l3 tabular-nums">
                      {award.year}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="text-base lg:text-lg font-semibold text-l1">
                      {award.title}
                    </div>
                    <p className="font-mono text-xs text-l2">{award.detail}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tech Stack / Core Capabilities */}
        <div id="tech-stack" className="scroll-mt-24 space-y-6">
          <div className="flex justify-between items-end border-b border-line pb-4 px-2">
            <div>
              <span className="font-mono-2 text-xs uppercase text-selection tracking-widest block mb-1">
                Toolkit
              </span>
              <h2
                className="font-bold text-2xl lg:text-4xl uppercase text-l1 leading-none"
                style={{ fontVariationSettings: '"wdth" 120' }}
              >
                Tech Stack
              </h2>
            </div>
            <span className="font-mono-2 text-xs lg:text-sm text-l2">
              PRODUCTION READY
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 px-2">
            {SKILL_GROUPS.map((group) => (
              <div
                key={group.category}
                className="p-5 border border-line bg-be/40 space-y-4"
              >
                <div className="font-mono-2 text-xs uppercase text-l2 tracking-wider">
                  {group.category}
                </div>
                <div className="flex flex-wrap gap-2 font-mono-2 text-xs lg:text-sm uppercase">
                  {group.items.map((skill) => (
                    <span
                      key={skill}
                      className="px-2.5 py-1 border border-l1/20 bg-b1/60 text-l1 hover:border-selection hover:bg-selection hover:text-black transition-colors duration-150"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. SELECTED WORK SECTION — Clean 2x2 Architectural Grid matching Awards & Honors */}
      <section
        id="selected-work"
        className="px-4 sm:px-8 lg:px-14 py-14 sm:py-20 lg:py-24 w-full space-y-6"
      >
        <div className="flex justify-between items-end border-b border-line pb-4 px-2">
          <div>
            <span className="font-mono-2 text-xs uppercase text-selection tracking-widest block mb-1">
              Projects
            </span>
            <h2
              className="font-bold text-2xl lg:text-4xl uppercase text-l1 leading-none"
              style={{ fontVariationSettings: '"wdth" 120' }}
            >
              Selected Work
            </h2>
          </div>
          <span className="font-mono-2 text-xs lg:text-sm text-l2 tabular-nums">
            04 FEATURED
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 px-2">
          {WORK_PROJECTS.map((proj) => (
            <article key={proj.id}>
              <Link
                href={proj.href}
                aria-label={`${proj.title} - ${proj.year}`}
                onMouseEnter={() => setHoveredProjectId(proj.id)}
                onMouseLeave={() => setHoveredProjectId(null)}
                className="group relative flex flex-col overflow-hidden border border-l1/20 bg-be/55 hover:border-selection transition-all duration-300 hover:-translate-y-1"
              >
                {/* Media Frame with sleek Zoom + Sheen Sweep + Neon CTA Pill on hover */}
                <div
                  className={`relative w-full aspect-[16/10] overflow-hidden border-b border-line ${
                    proj.imageBg || "bg-black/40"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={proj.image01}
                    alt={proj.title}
                    className={`w-full h-full ${
                      proj.imageClass || "object-cover"
                    } transition-transform duration-500 ease-out group-hover:scale-[1.055]`}
                  />

                  {/* Subtle gradient & light sheen sweep on hover */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/15 to-transparent"
                  />

                  {proj.badge && (
                    <span className="top-3 right-3 z-10 absolute bg-selection px-2 py-0.5 font-mono-2 text-black text-xs uppercase pointer-events-none select-none">
                      {proj.badge}
                    </span>
                  )}

                  {/* Sliding View Case Study Pill */}
                  <span className="bottom-3 right-3 z-10 absolute px-2.5 py-1 bg-black/80 text-selection border border-selection/60 font-mono-2 text-[11px] uppercase backdrop-blur-sm translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                    View Case Study ↗
                  </span>
                </div>

                {/* Card Details */}
                <div className="flex flex-col justify-between gap-2 p-5 lg:p-6">
                  <div className="flex justify-between items-center gap-3 min-w-0 font-mono-2">
                    <h3 className="text-base lg:text-lg font-semibold uppercase text-l1 group-hover:text-selection transition-colors truncate">
                      <ScrambleText text={proj.title} />
                    </h3>
                    <span className="text-xs text-l2 tabular-nums shrink-0">
                      {proj.year}
                    </span>
                  </div>
                  <p className="font-mono text-xs lg:text-sm text-l2 leading-relaxed">
                    {proj.tagline}
                  </p>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* 4. STICKY HYPERSPACE STATEMENTS SECTION */}
      <div
        data-hyperspace-section
        className="relative transition-colors duration-300 ease-out motion-reduce:transition-none text-l1 h-[2800px] lg:h-[4000px]"
      >
        <div className="top-0 sticky grid grid-cols-12 grid-rows-6 px-4 sm:px-8 lg:px-14 py-16 lg:py-24 w-full min-h-dvh h-dvh lg:h-screen">
          <div
            className="flex flex-col justify-center items-center text-center col-span-12 row-span-6 font-bold text-[8vw] sm:text-[7vw] lg:text-[6svw] uppercase leading-[1.06]"
            style={{ fontVariationSettings: '"wdth" 120' }}
          >
            {activeStatement.split("\n").map((line, i) => (
              <div key={`${statementIndex}-${i}`}>
                <ScrambleText
                  text={line}
                  triggerOnHover={false}
                  triggerOnMount={true}
                  duration={420}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 5. FOOTER / CONTACT SECTION — 3D Glass "CONTACT" + Tight Contact Blocks */}
      <footer
        id="contact"
        className="z-10 relative flex flex-col justify-end px-4 sm:px-8 lg:px-14 pt-[26vh] sm:pt-[38vh] pb-20 sm:pb-24 lg:pb-28 w-full min-h-dvh lg:h-screen pointer-events-none"
      >
        <div className="w-full max-w-[920px] mx-auto space-y-3 pointer-events-auto">
          <div className="flex justify-between items-center font-mono-2 text-[11px] sm:text-xs uppercase text-white/60 px-1">
            <span>Get in touch</span>
            <span>Bangkok, Thailand</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono">
            {/* Primary Email Block */}
            <div className="flex flex-col justify-between gap-3 p-4 sm:p-5 border border-white/15 bg-black/35 backdrop-blur-md hover:border-selection transition-colors">
              <div className="flex justify-between items-center font-mono-2 text-xs uppercase text-white/55">
                <span>Email</span>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="px-2 py-0.5 bg-selection text-black text-[11px] uppercase cursor-pointer hover:opacity-90 transition-opacity"
                >
                  {copiedEmail ? "Copied ✓" : "Copy"}
                </button>
              </div>
              <a
                href="mailto:thapakornsuwanpho@gmail.com"
                className="text-xs sm:text-sm lg:text-base text-white hover:text-selection transition-colors break-all"
              >
                <ScrambleText text="thapakornsuwanpho@gmail.com" />
              </a>
            </div>

            {/* LinkedIn Block */}
            <a
              href="https://www.linkedin.com/in/thapakorn-suw"
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col justify-between gap-3 p-4 sm:p-5 border border-white/15 bg-black/35 backdrop-blur-md hover:border-selection transition-colors"
            >
              <div className="flex justify-between items-center font-mono-2 text-xs uppercase text-white/55">
                <span>LinkedIn</span>
                <span>↗</span>
              </div>
              <span className="text-xs sm:text-sm lg:text-base text-white break-all">
                <ScrambleText text="linkedin.com/in/thapakorn-suw" />
              </span>
            </a>

            {/* GitHub Block */}
            <a
              href="https://github.com/Calculuszz"
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col justify-between gap-3 p-4 sm:p-5 border border-white/15 bg-black/35 backdrop-blur-md hover:border-selection transition-colors"
            >
              <div className="flex justify-between items-center font-mono-2 text-xs uppercase text-white/55">
                <span>GitHub</span>
                <span>↗</span>
              </div>
              <span className="text-xs sm:text-sm lg:text-base text-white">
                <ScrambleText text="github.com/Calculuszz" />
              </span>
            </a>

            {/* Resume PDF Block */}
            <a
              href="/Thapakorn_Suwanapho_Resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col justify-between gap-3 p-4 sm:p-5 border border-white/15 bg-black/35 backdrop-blur-md hover:border-selection transition-colors"
            >
              <div className="flex justify-between items-center font-mono-2 text-xs uppercase text-white/55">
                <span>Resume</span>
                <span>PDF ↗</span>
              </div>
              <span className="text-xs sm:text-sm lg:text-base text-white break-all">
                <ScrambleText text="Thapakorn_Suwanapho_Resume.pdf" />
              </span>
            </a>
          </div>
        </div>
      </footer>

      {/* Fullscreen Lightbox for Award Photos */}
      {lightboxImg && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxImg(null)}
          className="fixed inset-0 z-[100] bg-black/88 backdrop-blur-md flex flex-col items-center justify-center p-4 lg:p-10 cursor-zoom-out"
        >
          <div className="max-w-[92vw] max-h-[88vh] flex flex-col items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightboxImg.src}
              alt={lightboxImg.title}
              className="max-w-full max-h-[80vh] object-contain rounded-lg border border-white/15"
            />
            <span className="font-mono-2 text-xs uppercase text-white/70">
              {lightboxImg.title} (Click anywhere to close)
            </span>
          </div>
        </div>
      )}
    </main>
  );
}
