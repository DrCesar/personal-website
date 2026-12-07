import type { Metadata } from "next";
import ListRow from "@/components/ListRow";
import SocialIcon from "@/components/SocialIcon";
import { EDUCATION, EXPERIENCE, type CvEntry } from "@/lib/cv";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: SITE.description,
};

function CvSection({ title, entries }: { title: string; entries: CvEntry[] }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-muted">{title}</h2>
      <ul className="flex flex-col">
        {entries.map((entry) => (
          <ListRow
            key={entry.detail}
            title={entry.title}
            description={entry.detail}
            meta={entry.period}
          />
        ))}
      </ul>
    </section>
  );
}

export default function AboutPage() {
  return (
    <div className="flex flex-col gap-12">
      <header className="flex flex-col gap-4">
        <h1 className="text-lg font-semibold tracking-tight text-foreground">About</h1>
        <p>
          I&apos;m a software engineer at Amazon in Vancouver, working on royalty calculation
          systems for Amazon&apos;s digital businesses. Before that I built machine learning and
          recommendation systems at PayPal and Tigo in Guatemala.
        </p>
        <p>
          Lately I spend most of my time on agent-driven development: building tools for AI coding
          agents and helping teams adopt them.
        </p>
        <ul className="flex items-center gap-4 pt-1">
          {SITE.links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={link.label}
                title={link.label}
                className="flex text-muted transition-colors hover:text-foreground"
              >
                <SocialIcon name={link.icon} />
              </a>
            </li>
          ))}
        </ul>
      </header>

      <CvSection title="Experience" entries={EXPERIENCE} />
      <CvSection title="Education" entries={EDUCATION} />
    </div>
  );
}
