import type { Metadata } from "next";
import ListRow from "@/components/ListRow";
import { formatShortDate } from "@/lib/date";
import { getPosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Writing",
  description: "Notes and essays on developer tools and AI coding agents.",
};

export default function WritingPage() {
  const posts = getPosts();

  return (
    <div className="flex flex-col gap-10">
      <header className="flex flex-col gap-1">
        <h1 className="text-lg font-semibold tracking-tight text-foreground">Writing</h1>
        <p className="text-muted">
          Notes and field guides on developer tools and AI coding agents.
        </p>
      </header>

      <ul className="flex flex-col">
        {posts.length === 0 ? (
          <li className="py-2 text-muted">Nothing published yet.</li>
        ) : (
          posts.map((post) => (
            <ListRow
              key={post.slug}
              href={`/writing/${post.slug}`}
              title={post.title}
              description={post.description}
              meta={post.draft ? "Draft" : formatShortDate(post.date)}
            />
          ))
        )}
      </ul>
    </div>
  );
}
