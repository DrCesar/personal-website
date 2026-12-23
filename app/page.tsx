import Link from "next/link";
import ListRow from "@/components/ListRow";
import SocialIcon from "@/components/SocialIcon";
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

        <nav aria-label="Links" className="-ml-1.5 mt-1 flex items-center gap-1 text-muted">
          {SITE.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={link.label}
              title={link.label}
              className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-foreground/[0.06] hover:text-foreground"
            >
              <SocialIcon name={link.icon} size={17} />
            </a>
          ))}
          <Link
            href="/about"
            aria-label="About"
            title="About"
            className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-foreground/[0.06] hover:text-foreground"
          >
            <svg
              width={18}
              height={18}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20c0-3.3 3.6-5.5 8-5.5s8 2.2 8 5.5" />
            </svg>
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

      <Section title="Projects" href="/projects">
        {PROJECTS.map((project) => (
          <ListRow
            key={project.title}
            href={project.href}
            githubHref={project.githubHref}
            title={project.title}
            description={project.description}
            meta={project.year}
          />
        ))}
      </Section>
    </div>
  );
}
