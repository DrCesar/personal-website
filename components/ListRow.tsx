import Link from "next/link";
import SocialIcon from "@/components/SocialIcon";

interface ListRowProps {
  title: string;
  meta: string;
  description?: string;
  href?: string;
  githubHref?: string;
}

const rowClass = "-mx-3 flex items-baseline justify-between gap-6 rounded-md px-3 py-2";

export default function ListRow({
  title,
  meta,
  description,
  href,
  githubHref,
}: ListRowProps) {
  const external = href?.startsWith("http") ?? false;

  const metaEl = (
    <span className="flex shrink-0 items-center gap-2.5 text-muted">
      {githubHref && (
        <a
          href={githubHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${title} on GitHub`}
          title="View on GitHub"
          className="relative z-10 inline-flex items-center rounded p-1 text-muted transition-colors hover:text-foreground"
        >
          <SocialIcon name="github" size={15} />
        </a>
      )}
      <span className="tabular-nums">{meta}</span>
    </span>
  );

  if (!href) {
    return (
      <li className={rowClass}>
        <span className="flex min-w-0 flex-col">
          <span className="text-foreground">{title}</span>
          {description && <span className="text-muted">{description}</span>}
        </span>
        {metaEl}
      </li>
    );
  }

  if (githubHref) {
    const titleLinkClass =
      "text-foreground after:absolute after:inset-0 after:content-['']";
    return (
      <li
        className={`relative ${rowClass} transition-colors hover:bg-foreground/[0.04]`}
      >
        <span className="flex min-w-0 flex-col">
          {external ? (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={titleLinkClass}
            >
              {title}
              <span aria-hidden className="ml-1 text-muted">
                ↗
              </span>
            </a>
          ) : (
            <Link href={href} className={titleLinkClass}>
              {title}
            </Link>
          )}
          {description && <span className="text-muted">{description}</span>}
        </span>
        {metaEl}
      </li>
    );
  }

  const body = (
    <>
      <span className="flex min-w-0 flex-col">
        <span className="text-foreground">
          {title}
          {external && (
            <span aria-hidden className="ml-1 text-muted">
              ↗
            </span>
          )}
        </span>
        {description && <span className="text-muted">{description}</span>}
      </span>
      <span className="shrink-0 tabular-nums text-muted">{meta}</span>
    </>
  );

  const linkClass = `${rowClass} transition-colors hover:bg-foreground/[0.04]`;
  return (
    <li>
      {external ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
        >
          {body}
        </a>
      ) : (
        <Link href={href} className={linkClass}>
          {body}
        </Link>
      )}
    </li>
  );
}
