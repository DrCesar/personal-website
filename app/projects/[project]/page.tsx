import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CodeBlock from "@/components/CodeBlock";
import ListRow from "@/components/ListRow";
import PostDiagram from "@/components/PostDiagram";
import ReadingProgress from "@/components/ReadingProgress";
import RichText from "@/components/RichText";
import ScreenshotCarousel from "@/components/ScreenshotCarousel";
import {
  getProjectDocConfig,
  loadProjectDocs,
  PROJECT_DOCS_CONFIG,
} from "@/lib/project-docs";

export const revalidate = 3600;

type Props = { params: Promise<{ project: string }> };

export function generateStaticParams() {
  return PROJECT_DOCS_CONFIG.map((project) => ({ project: project.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { project } = await params;
  const config = getProjectDocConfig(project);
  if (!config) return {};
  return {
    title: config.title,
    description: config.tagline,
  };
}

export default async function ProjectShowcasePage({ params }: Props) {
  const { project } = await params;
  const loaded = await loadProjectDocs(project);
  if (!loaded) {
    notFound();
  }

  const { config, docs, milestones } = loaded;
  const totalTasks = milestones.reduce((sum, m) => sum + m.total, 0);
  const doneTasks = milestones.reduce((sum, m) => sum + m.done, 0);
  const inProgressTasks = milestones.reduce((sum, m) => sum + m.inProgress, 0);

  const milestonesDoc = docs.find((d) =>
    d.relativePath.toLowerCase().endsWith("milestones.md"),
  );

  return (
    <>
      <ReadingProgress />
      <article className="flex flex-col gap-12">
        <Link
          href="/projects"
          className="self-start text-muted transition-colors hover:text-foreground"
        >
          ← Projects
        </Link>

        <header className="flex flex-col gap-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              {config.title}
            </h1>
            <div className="flex items-baseline gap-3 text-sm text-muted">
              <span className="tabular-nums">{config.year}</span>
              <span aria-hidden="true">·</span>
              <a
                href={config.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-foreground"
              >
                GitHub ↗
              </a>
            </div>
          </div>

          <p className="text-[16px] leading-relaxed text-foreground/90">
            {config.tagline}
          </p>
          {config.description && (
            <p className="text-muted">{config.description}</p>
          )}
        </header>

      {config.screenshots && config.screenshots.length > 0 && (
        <ScreenshotCarousel items={config.screenshots} />
      )}

      {config.architecture && (
        <section className="flex flex-col gap-5">
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            Architecture
          </h2>
          <PostDiagram
            id={config.architecture.diagramId}
            caption={config.architecture.caption}
          />
          <ul className="flex flex-col gap-3 text-sm leading-relaxed">
            {config.architecture.points.map((point) => (
              <li key={point.title} className="text-foreground/85">
                <strong className="font-semibold text-foreground">
                  {point.title}:
                </strong>{" "}
                <RichText>{point.body}</RichText>
              </li>
            ))}
          </ul>
          {config.architecture.sampleCode && (
            <div className="pt-1">
              <CodeBlock {...config.architecture.sampleCode} />
            </div>
          )}
        </section>
      )}

      {milestones.length > 0 && (
        <section className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              Build Progress
            </h2>
            <div className="flex items-baseline gap-3 text-sm text-muted">
              <span className="tabular-nums">
                {doneTasks}/{totalTasks} done
                {inProgressTasks > 0 ? ` · ${inProgressTasks} in progress` : ""}
              </span>
              {milestonesDoc && (
                <Link
                  href={milestonesDoc.href}
                  className="transition-colors hover:text-foreground"
                >
                  Checklist →
                </Link>
              )}
            </div>
          </div>

          <div className="flex flex-col divide-y divide-border rounded-xl border border-border bg-foreground/[0.015] px-4">
            {milestones.map((m) => {
              const pct = m.total > 0 ? Math.round((m.done / m.total) * 100) : 0;
              const statusLabel =
                m.done === m.total && m.total > 0
                  ? "Done"
                  : m.done > 0 || m.inProgress > 0
                    ? `${m.done}/${m.total}`
                    : "Planned";

              return (
                <div
                  key={m.id}
                  className="flex items-center justify-between gap-4 py-2.5 text-sm"
                >
                  <div className="flex min-w-0 items-baseline gap-2.5">
                    <span className="shrink-0 font-mono text-xs font-medium text-muted">
                      {m.id}
                    </span>
                    <span className="truncate text-foreground/90">{m.title}</span>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <div
                      className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-border sm:block"
                      aria-hidden="true"
                    >
                      <div
                        className="h-full rounded-full bg-foreground/75"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-14 text-right font-mono text-xs tabular-nums text-muted">
                      {statusLabel}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {docs.length === 0 ? (
        <section className="rounded-xl border border-border bg-foreground/[0.02] p-5 text-sm text-muted">
          No markdown documents were found for this project yet. Push docs to{" "}
          <a
            href={config.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-foreground underline decoration-muted/50 underline-offset-2 hover:decoration-foreground"
          >
            {config.github.owner}/{config.github.repo}
          </a>{" "}
          under <code className="font-mono text-xs">{config.github.basePath}/</code>{" "}
          to populate this page automatically.
        </section>
      ) : (
        <div className="flex flex-col gap-10">
          {config.sections.map((section) => {
            const sectionDocs = docs.filter((d) => d.sectionId === section.id);
            if (sectionDocs.length === 0) return null;

            return (
              <section key={section.id} className="flex flex-col gap-2">
                <div className="flex flex-col gap-1">
                  <h2 className="text-lg font-semibold tracking-tight text-foreground">
                    {section.label}
                  </h2>
                  <p className="text-sm text-muted/80">{section.description}</p>
                </div>

                <ul className="mt-1 flex flex-col">
                  {sectionDocs.map((doc) => (
                    <ListRow
                      key={doc.relativePath}
                      href={doc.href}
                      title={doc.isIndex ? `${section.label} Overview` : doc.title}
                      description={doc.summary || undefined}
                      meta={doc.readingTime}
                    />
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
      </article>
    </>
  );
}
