import Link from "next/link";
import ListRow from "@/components/ListRow";
import { formatShortDate } from "@/lib/date";
import { getPosts } from "@/lib/posts";
import { PROJECTS } from "@/lib/projects";
import { SITE } from "@/lib/site";

function Section({
  title,
  href,
  children,
}: {
  title: string;
  href?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between">
        <h2 className="text-muted">{title}</h2>
        {href && (
          <Link
            href={href}
            className="text-sm text-muted transition-colors hover:text-foreground"
          >
            All →
          </Link>
        )}
      </div>
      <ul className="flex flex-col">{children}</ul>
    </section>
  );
}

export default function HomePage() {
  const recentPosts = getPosts().slice(0, 5);

  return (
    <div className="flex flex-col gap-12">
      <header className="flex max-w-[34rem] flex-col gap-3">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-lg font-semibold tracking-tight text-foreground">
            {SITE.name}
          </h1>
          <p className="text-muted">Software Engineer</p>
        </div>

        <p className="mt-4">
          I&apos;m a software engineer at Amazon in Vancouver, working on royalty calculation
          systems and agent-driven development tooling. Previously, I built machine learning and
          recommendation systems at PayPal and Tigo.
        </p>
        <p>
          Lately I spend most of my time building tools for AI coding agents, helping teams adopt
          them, and writing about what I learn.
        </p>

        <nav aria-label="Links" className="mt-1 flex flex-wrap items-baseline gap-x-4 gap-y-2 text-muted">
          {SITE.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-foreground"
            >
              {link.label}
            </a>
          ))}
          <Link href="/about" className="transition-colors hover:text-foreground">
            About
          </Link>
        </nav>
      </header>

      <Section title="Writing" href="/writing">
        {recentPosts.length === 0 ? (
          <li className="py-2 text-muted">Nothing published yet.</li>
        ) : (
          recentPosts.map((post) => (
            <ListRow
              key={post.slug}
              href={`/writing/${post.slug}`}
              title={post.title}
              meta={post.draft ? "Draft" : formatShortDate(post.date)}
            />
          ))
        )}
      </Section>

      <Section title="Projects">
        {PROJECTS.map((project) => (
          <ListRow
            key={project.title}
            href={project.href}
            title={project.title}
            description={project.description}
            meta={project.year}
          />
        ))}
      </Section>
    </div>
  );
}
