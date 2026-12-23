import type { Metadata } from "next";
import ListRow from "@/components/ListRow";
import { PROJECTS } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Projects",
  description: "Developer tools, AI coding agent harnesses, and side projects.",
};

export default function ProjectsPage() {
  return (
    <div className="flex flex-col gap-10">
      <header className="flex flex-col gap-1">
        <h1 className="text-lg font-semibold tracking-tight text-foreground">
          Projects
        </h1>
        <p className="text-muted">
          Developer tools, AI coding agent harnesses, and things I&apos;ve built.
        </p>
      </header>

      <ul className="flex flex-col">
        {PROJECTS.length === 0 ? (
          <li className="py-2 text-muted">No projects listed yet.</li>
        ) : (
          PROJECTS.map((project) => (
            <ListRow
              key={project.title}
              href={project.href}
              githubHref={project.githubHref}
              title={project.title}
              description={project.description}
              meta={project.year}
            />
          ))
        )}
      </ul>
    </div>
  );
}
