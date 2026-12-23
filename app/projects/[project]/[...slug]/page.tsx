import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import MarkdownDoc from "@/components/MarkdownDoc";
import ReadingProgress from "@/components/ReadingProgress";
import {
  getProjectDocBySlug,
  loadProjectDocs,
  PROJECT_DOCS_CONFIG,
} from "@/lib/project-docs";

export const revalidate = 3600;

type Props = { params: Promise<{ project: string; slug: string[] }> };

export async function generateStaticParams() {
  const params: { project: string; slug: string[] }[] = [];

  for (const config of PROJECT_DOCS_CONFIG) {
    const loaded = await loadProjectDocs(config.slug);
    if (!loaded) continue;
    for (const doc of loaded.docs) {
      if (doc.slugSegments.length > 0) {
        params.push({ project: config.slug, slug: doc.slugSegments });
      }
    }
  }

  return params;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { project, slug } = await params;
  const result = await getProjectDocBySlug(project, slug);
  if (!result) return {};
  return {
    title: `${result.doc.title} · ${result.loaded.config.title}`,
    description: result.doc.summary || result.loaded.config.tagline,
  };
}

export default async function ProjectDocPage({ params }: Props) {
  const { project, slug } = await params;
  const result = await getProjectDocBySlug(project, slug);
  if (!result) {
    notFound();
  }

  const { loaded, doc, prev, next } = result;
  const { config, docs } = loaded;
  const section = config.sections.find((s) => s.id === doc.sectionId);
  const tocHeadings = doc.headings.filter((h) => h.level === 2);
  const showToc = tocHeadings.length >= 3;

  return (
    <>
      <ReadingProgress />
      <article className="flex flex-col gap-10">
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <Link
            href={`/projects/${config.slug}`}
            className="text-muted transition-colors hover:text-foreground"
          >
            ← {config.title}
          </Link>

          <nav
            aria-label="Project sections"
            className="flex flex-wrap items-center gap-1.5"
          >
            {config.sections.map((sec) => {
              const firstDoc = docs.find((d) => d.sectionId === sec.id);
              if (!firstDoc) return null;
              const active = sec.id === doc.sectionId;
              return (
                <Link
                  key={sec.id}
                  href={firstDoc.href}
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors ${
                    active
                      ? "bg-foreground/[0.08] text-foreground"
                      : "text-muted hover:bg-foreground/[0.04] hover:text-foreground"
                  }`}
                >
                  {sec.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <header className="flex flex-col gap-2">
          {section && (
            <p className="font-mono text-xs uppercase tracking-wider text-muted">
              {section.label}
            </p>
          )}
          <h1 className="text-balance text-2xl font-semibold tracking-tight text-foreground sm:text-[28px] sm:leading-tight">
            {doc.title}
          </h1>
          <p className="flex flex-wrap items-center gap-2 text-sm text-muted">
            <span>{doc.readingTime}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-xs">
              {config.github.basePath}/{doc.relativePath}
            </span>
            <span aria-hidden="true">·</span>
            <a
              href={doc.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-foreground"
            >
              Source ↗
            </a>
          </p>
        </header>

        {showToc && (
          <nav
            aria-label="Table of contents"
            className="rounded-xl border border-border bg-neutral-50/60 px-4 py-3.5 dark:bg-white/[0.02]"
          >
            <p className="mb-2.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
              Contents
            </p>
            <ol className="grid grid-cols-1 gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
              {tocHeadings.map((heading, idx) => (
                <li key={heading.id} className="flex items-baseline gap-2">
                  <span className="font-mono text-[11px] text-muted/70">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <a
                    href={`#${heading.id}`}
                    className="text-foreground/80 transition-colors hover:text-foreground hover:underline hover:underline-offset-2"
                  >
                    {heading.text}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        <MarkdownDoc
          content={doc.body}
          projectSlug={config.slug}
          currentRelativePath={doc.relativePath}
        />

        {(prev || next) && (
          <nav
            aria-label="Document navigation"
            className="mt-4 grid grid-cols-1 gap-3 border-t border-border pt-8 sm:grid-cols-2"
          >
            {prev ? (
              <Link
                href={prev.href}
                className="group flex flex-col gap-0.5 rounded-xl border border-border/70 px-4 py-3 transition-colors hover:border-border hover:bg-foreground/[0.025]"
              >
                <span className="text-xs text-muted">← Previous</span>
                <span className="truncate text-sm font-medium text-foreground">
                  {prev.title}
                </span>
              </Link>
            ) : (
              <div className="hidden sm:block" />
            )}

            {next && (
              <Link
                href={next.href}
                className="group flex flex-col items-end gap-0.5 rounded-xl border border-border/70 px-4 py-3 text-right transition-colors hover:border-border hover:bg-foreground/[0.025]"
              >
                <span className="text-xs text-muted">Next →</span>
                <span className="truncate text-sm font-medium text-foreground">
                  {next.title}
                </span>
              </Link>
            )}
          </nav>
        )}
      </article>
    </>
  );
}
