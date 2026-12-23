import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CodeBlock from "@/components/CodeBlock";
import ComparisonTable from "@/components/ComparisonTable";
import PostDiagram from "@/components/PostDiagram";
import ReadingProgress from "@/components/ReadingProgress";
import RichText from "@/components/RichText";
import { formatLongDate } from "@/lib/date";
import { getPost, getPosts, slugifyHeading } from "@/lib/posts";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  return post ? { title: post.title, description: post.description } : {};
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) {
    notFound();
  }

  const showToc = post.content.sections.length >= 4;

  return (
    <>
      <ReadingProgress />
      <article className="flex flex-col gap-12">
        <Link href="/writing" className="self-start text-muted transition-colors hover:text-foreground">
          ← Writing
        </Link>

        <header className="flex flex-col gap-2">
          <h1 className="text-balance text-2xl font-semibold tracking-tight text-foreground sm:text-[28px] sm:leading-tight">
            {post.title}
          </h1>
          <p className="text-muted">
            {formatLongDate(post.date)} · {post.readingTime}
            {post.draft && " · Draft"}
          </p>
        </header>

        <div className="flex flex-col gap-12 text-base leading-7">
          <p className="text-[17px] leading-relaxed text-foreground/90">
            <RichText>{post.content.lead}</RichText>
          </p>

          {showToc && (
            <nav
              aria-label="Table of contents"
              className="rounded-xl border border-border bg-neutral-50/60 px-4 py-3.5 dark:bg-white/[0.02]"
            >
              <p className="mb-2.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
                Contents
              </p>
              <ol className="grid grid-cols-1 gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
                {post.content.sections.map((section, idx) => {
                  const id = slugifyHeading(section.heading);
                  return (
                    <li key={id} className="flex items-baseline gap-2">
                      <span className="font-mono text-[11px] text-muted/70">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <a
                        href={`#${id}`}
                        className="text-foreground/80 transition-colors hover:text-foreground hover:underline hover:underline-offset-2"
                      >
                        {section.heading}
                      </a>
                    </li>
                  );
                })}
              </ol>
            </nav>
          )}

          {post.content.sections.map((section) => {
            const sectionId = slugifyHeading(section.heading);
            return (
              <section key={section.heading} className="flex flex-col gap-5">
                <h2
                  id={sectionId}
                  className="group scroll-mt-20 border-b border-border/60 pb-2 text-xl font-semibold tracking-tight text-foreground"
                >
                  <a
                    href={`#${sectionId}`}
                    className="inline-flex items-baseline gap-2"
                  >
                    <span>{section.heading}</span>
                    <span
                      aria-hidden="true"
                      className="text-sm font-normal text-muted/0 transition-colors group-hover:text-muted/70"
                    >
                      #
                    </span>
                  </a>
                </h2>

                {section.paragraphs?.map((p, idx) => (
                  <p key={idx}>
                    <RichText>{p}</RichText>
                  </p>
                ))}

                {section.diagram && <PostDiagram {...section.diagram} />}

                {section.code && <CodeBlock {...section.code} />}

                {section.bullets && (
                  <ul className="flex list-disc flex-col gap-2.5 pl-5 marker:text-muted">
                    {section.bullets.map((item, idx) => (
                      <li key={idx}>
                        <RichText>{item}</RichText>
                      </li>
                    ))}
                  </ul>
                )}

                {section.table && <ComparisonTable {...section.table} />}

                {section.subsections && (
                  <div className="mt-1 flex flex-col gap-8">
                    {section.subsections.map((sub) => {
                      const subId = slugifyHeading(`${section.heading}-${sub.heading}`);
                      return (
                        <div key={sub.heading} className="flex flex-col gap-3.5">
                          <h3
                            id={subId}
                            className="group scroll-mt-20 text-[17px] font-semibold tracking-tight text-foreground"
                          >
                            <a
                              href={`#${subId}`}
                              className="inline-flex items-baseline gap-1.5"
                            >
                              <span>{sub.heading}</span>
                              <span
                                aria-hidden="true"
                                className="text-xs font-normal text-muted/0 transition-colors group-hover:text-muted/70"
                              >
                                #
                              </span>
                            </a>
                          </h3>

                          {sub.paragraphs?.map((p, idx) => (
                            <p key={idx}>
                              <RichText>{p}</RichText>
                            </p>
                          ))}

                          {sub.diagram && <PostDiagram {...sub.diagram} />}

                          {sub.code && <CodeBlock {...sub.code} />}

                          {sub.bullets && (
                            <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-muted">
                              {sub.bullets.map((item, idx) => (
                                <li key={idx}>
                                  <RichText>{item}</RichText>
                                </li>
                              ))}
                            </ul>
                          )}

                          {sub.callout && (
                            <blockquote className="rounded-r-lg border-l-2 border-foreground/30 bg-foreground/[0.025] py-3 pl-4 pr-3 text-sm leading-relaxed text-foreground/85">
                              <RichText>{sub.callout}</RichText>
                            </blockquote>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {section.callout && (
                  <blockquote className="rounded-r-lg border-l-2 border-foreground/30 bg-foreground/[0.025] py-3.5 pl-4 pr-4 text-[15px] leading-relaxed text-foreground/85">
                    <RichText>{section.callout}</RichText>
                  </blockquote>
                )}
              </section>
            );
          })}
        </div>

        {post.content.sources && (
          <section className="flex flex-col gap-3 border-t border-border pt-8 text-sm">
            <h2 id="sources" className="scroll-mt-20 font-medium text-muted">
              Sources
            </h2>
            <ol className="flex list-decimal flex-col gap-1.5 pl-5 marker:text-muted">
              {post.content.sources.map((source) => (
                <li key={source.url}>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="break-words text-muted transition-colors hover:text-foreground"
                  >
                    {source.label}
                  </a>
                </li>
              ))}
            </ol>
          </section>
        )}
      </article>
    </>
  );
}
