import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { WORK_PROJECTS } from "@/data/projects";

export function generateStaticParams() {
  return WORK_PROJECTS.filter((p) => !p.external).map((p) => ({
    slug: p.slug,
  }));
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = WORK_PROJECTS.find((p) => p.slug === slug && !p.external);

  if (!project) {
    notFound();
  }

  const DOT_BTN_CLASS =
    "relative before:content-[''] before:absolute before:inset-0 before:border-2 before:border-dotted before:border-transparent before:pointer-events-none before:transition-colors before:duration-200 lg:hover:before:border-l1 inline-block -mx-1 px-1.5 py-0.5 text-l2 lg:hover:text-l1 text-sm transition-colors font-mono";

  return (
    <main className="w-full min-h-dvh bg-b1 text-l1 px-4 lg:px-8 pt-24 pb-32">
      <article className="max-w-[760px] mx-auto space-y-6">
        <header className="pt-[8vh]">
          <h1
            className="font-bold text-3xl lg:text-5xl text-l1 leading-tight tracking-tight"
            style={{ fontVariationSettings: '"wdth" 120' }}
          >
            {project.title}
          </h1>
          {project.date && (
            <p className="mt-1 tabular-nums text-l2 text-sm lg:text-base leading-relaxed font-mono">
              {project.date}
            </p>
          )}
          <div className="mt-3 border-b border-line" />
          <p className="pt-3 text-l2 text-sm lg:text-base leading-relaxed font-mono tabular-nums">
            {project.year}
          </p>
        </header>

        {/* Prose Content */}
        <div className="space-y-4 text-sm lg:text-base text-l1 leading-relaxed">
          {(project.summary || []).map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>

        {/* Optional External Live CTA (no GitHub on UpFound / CU NEX / Norwick) */}
        {project.externalCta && (
          <div className="pt-2 flex flex-wrap gap-4">
            <a
              href={project.externalCta.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3 py-1.5 border border-line text-l1 font-mono text-xs lg:text-sm hover:border-l1 transition-colors"
            >
              {project.externalCta.label}
            </a>
          </div>
        )}

        {/* Gallery */}
        {project.galleryImages && project.galleryImages.length > 0 && (
          <div className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            {project.galleryImages.map((src, i) => (
              <figure
                key={i}
                className={`overflow-hidden rounded-xl border border-line bg-be ${
                  i === 0 ? "md:col-span-2" : ""
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={`${project.title} preview ${i + 1}`}
                  className="w-full h-auto block"
                  loading="lazy"
                />
              </figure>
            ))}
          </div>
        )}

        {/* Metadata Footer */}
        <footer className="pt-14 mt-14 border-t border-line grid grid-cols-1 sm:grid-cols-2 gap-8 text-sm">
          <div className="space-y-3">
            <h2 className="font-mono-2 text-xs uppercase text-l3">Metadata</h2>
            <dl className="space-y-2 font-mono text-xs lg:text-sm">
              {project.metadata?.role && (
                <div className="flex justify-between gap-4">
                  <dt className="text-l2 shrink-0">Role</dt>
                  <dd className="text-l1 text-right">{project.metadata.role}</dd>
                </div>
              )}
              {project.metadata?.impact && (
                <div className="flex justify-between gap-4">
                  <dt className="text-l2 shrink-0">Impact</dt>
                  <dd className="text-l1 text-right">
                    {project.metadata.impact}
                  </dd>
                </div>
              )}
              {project.metadata?.stack && (
                <div className="flex justify-between gap-4">
                  <dt className="text-l2 shrink-0">Stack</dt>
                  <dd className="text-l1 text-right">
                    {project.metadata.stack}
                  </dd>
                </div>
              )}
              {project.metadata?.lastUpdated && (
                <div className="flex justify-between gap-4">
                  <dt className="text-l2 shrink-0">Updated</dt>
                  <dd className="text-l1 tabular-nums text-right">
                    {project.metadata.lastUpdated}
                  </dd>
                </div>
              )}
            </dl>
          </div>

          <div className="flex justify-between sm:justify-end gap-10">
            <div className="flex flex-col items-start gap-1">
              <span className="font-mono-2 text-xs uppercase text-l3 mb-1">
                Navigation
              </span>
              <Link href="/" className={DOT_BTN_CLASS}>
                ← Index
              </Link>
              <Link href="/#selected-work" className={DOT_BTN_CLASS}>
                Selected Work
              </Link>
            </div>

            <div className="flex flex-col items-start gap-1">
              <span className="font-mono-2 text-xs uppercase text-l3 mb-1">
                Contact
              </span>
              <a
                href="mailto:thapakornsuwanpho@gmail.com"
                className={DOT_BTN_CLASS}
              >
                Email
              </a>
              <a
                href="/Thapakorn_Suwanapho_Resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className={DOT_BTN_CLASS}
              >
                Resume PDF
              </a>
            </div>
          </div>
        </footer>
      </article>
    </main>
  );
}
