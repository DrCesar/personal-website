import Link from "next/link";
import React, { Children, isValidElement } from "react";
import ReactMarkdown from "react-markdown";
import type { Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import CopyButton from "@/components/CopyButton";
import { slugifyHeading } from "@/lib/posts";
import { resolveProjectDocHref } from "@/lib/project-docs";

interface MarkdownDocProps {
  content: string;
  projectSlug: string;
  currentRelativePath: string;
}

function extractText(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractText).join("");
  }
  if (isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractText(node.props.children);
  }
  return "";
}

/** Strips a leading "[/] " marker from the first text node of an in-progress milestone item. */
function stripInProgressPrefix(children: React.ReactNode): {
  isInProgress: boolean;
  cleaned: React.ReactNode;
} {
  const arr = Children.toArray(children);
  if (arr.length === 0) return { isInProgress: false, cleaned: children };

  const first = arr[0];
  if (typeof first === "string" && /^\s*\[\/\]\s+/.test(first)) {
    return {
      isInProgress: true,
      cleaned: [first.replace(/^\s*\[\/\]\s+/, ""), ...arr.slice(1)],
    };
  }

  // Handle tight/loose list items where remark wraps content in a <p>
  if (isValidElement<{ children?: React.ReactNode }>(first) && first.type === "p") {
    const inner = stripInProgressPrefix(first.props.children);
    if (inner.isInProgress) {
      return {
        isInProgress: true,
        cleaned: [React.cloneElement(first, {}, inner.cleaned), ...arr.slice(1)],
      };
    }
  }

  return { isInProgress: false, cleaned: children };
}

export default function MarkdownDoc({
  content,
  projectSlug,
  currentRelativePath,
}: MarkdownDocProps) {
  const usedIds = new Map<string, number>();

  const nextHeadingId = (children: React.ReactNode): string => {
    const text = extractText(children).trim();
    const baseId = slugifyHeading(text) || "section";
    const count = usedIds.get(baseId) ?? 0;
    usedIds.set(baseId, count + 1);
    return count === 0 ? baseId : `${baseId}-${count + 1}`;
  };

  const components: Components = {
    h2({ children }) {
      const id = nextHeadingId(children);
      return (
        <h2
          id={id}
          className="group mt-10 scroll-mt-20 border-b border-border/60 pb-2 text-xl font-semibold tracking-tight text-foreground first:mt-0"
        >
          <a href={`#${id}`} className="inline-flex items-baseline gap-2">
            <span>{children}</span>
            <span
              aria-hidden="true"
              className="text-sm font-normal text-muted/0 transition-colors group-hover:text-muted/70"
            >
              #
            </span>
          </a>
        </h2>
      );
    },

    h3({ children }) {
      const id = nextHeadingId(children);
      return (
        <h3
          id={id}
          className="group mt-7 scroll-mt-20 text-[17px] font-semibold tracking-tight text-foreground"
        >
          <a href={`#${id}`} className="inline-flex items-baseline gap-1.5">
            <span>{children}</span>
            <span
              aria-hidden="true"
              className="text-xs font-normal text-muted/0 transition-colors group-hover:text-muted/70"
            >
              #
            </span>
          </a>
        </h3>
      );
    },

    h4({ children }) {
      return (
        <h4 className="mt-5 text-[15px] font-semibold tracking-tight text-foreground">
          {children}
        </h4>
      );
    },

    p({ children }) {
      return <p className="leading-7 text-foreground/90">{children}</p>;
    },

    strong({ children }) {
      return <strong className="font-semibold text-foreground">{children}</strong>;
    },

    a({ href, children }) {
      const resolved = resolveProjectDocHref(
        projectSlug,
        currentRelativePath,
        href ?? "",
      );
      const linkClass =
        "underline decoration-muted/50 underline-offset-2 transition-colors hover:decoration-foreground";

      if (resolved.external) {
        return (
          <a
            href={resolved.href}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            {children}
          </a>
        );
      }

      if (resolved.href.startsWith("#")) {
        return (
          <a href={resolved.href} className={linkClass}>
            {children}
          </a>
        );
      }

      return (
        <Link href={resolved.href} className={linkClass}>
          {children}
        </Link>
      );
    },

    ul({ children, className }) {
      const isTaskList = className?.includes("contains-task-list");
      return (
        <ul
          className={
            isTaskList
              ? "flex list-none flex-col gap-2 pl-0"
              : "flex list-disc flex-col gap-2 pl-5 marker:text-muted"
          }
        >
          {children}
        </ul>
      );
    },

    ol({ children }) {
      return (
        <ol className="flex list-decimal flex-col gap-2 pl-5 marker:text-muted">
          {children}
        </ol>
      );
    },

    li({ children, className }) {
      const isTaskItem = className?.includes("task-list-item");
      if (isTaskItem) {
        const arr = Children.toArray(children);
        const checkbox = arr[0];
        const rest = arr.slice(1);
        return (
          <li className="flex items-start gap-2.5 leading-7 text-foreground/90">
            {checkbox}
            <div className="min-w-0 flex-1 [&>p]:m-0 [&>ul]:mt-2 [&>ul]:pl-2">
              {rest}
            </div>
          </li>
        );
      }

      const { isInProgress, cleaned } = stripInProgressPrefix(children);
      if (isInProgress) {
        return (
          <li className="flex list-none items-start gap-2.5 leading-7 text-foreground/90">
            <span
              title="In progress"
              aria-label="In progress"
              className="mt-1.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border border-amber-500/60 bg-amber-500/15 font-mono text-[10px] font-bold text-amber-700 dark:border-amber-400/50 dark:text-amber-300"
            >
              /
            </span>
            <div className="min-w-0 flex-1 [&>p]:m-0 [&>ul]:mt-2 [&>ul]:pl-2">
              {cleaned}
            </div>
          </li>
        );
      }

      return <li className="leading-7 text-foreground/90 [&>ul]:mt-2">{children}</li>;
    },

    input({ type, checked }) {
      if (type !== "checkbox") return null;
      return checked ? (
        <span
          title="Done"
          aria-label="Done"
          className="mt-1.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border border-emerald-600/50 bg-emerald-500/15 font-mono text-[10px] font-bold text-emerald-700 dark:border-emerald-400/50 dark:text-emerald-300"
        >
          ✓
        </span>
      ) : (
        <span
          title="Todo"
          aria-label="Todo"
          className="mt-1.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border border-border bg-background"
        />
      );
    },

    blockquote({ children }) {
      return (
        <blockquote className="rounded-r-lg border-l-2 border-foreground/30 bg-foreground/[0.025] py-3 pl-4 pr-4 text-[15px] leading-relaxed text-foreground/85 [&>p]:m-0">
          {children}
        </blockquote>
      );
    },

    hr() {
      return <hr className="my-2 border-t border-border/70" />;
    },

    pre({ children }) {
      let language = "text";
      let codeText = "";

      const childArray = Children.toArray(children);
      const first = childArray[0];
      if (isValidElement<{ className?: string; children?: React.ReactNode }>(first)) {
        const match = first.props.className?.match(/language-([\w-]+)/);
        if (match) language = match[1];
        codeText = extractText(first.props.children).replace(/\n$/, "");
      } else {
        codeText = extractText(children).replace(/\n$/, "");
      }

      const isDiagram = language === "text" || language === "plain";

      return (
        <div className="my-1 overflow-hidden rounded-xl border border-neutral-200/90 bg-[#f6f8fa] shadow-sm dark:border-neutral-800 dark:bg-[#14171f]">
          <div className="flex items-center justify-between border-b border-neutral-200/80 bg-neutral-100/80 px-4 py-1.5 text-xs dark:border-neutral-800/90 dark:bg-[#1b1f2a]">
            <span className="font-mono font-medium text-neutral-600 dark:text-slate-400">
              {language}
            </span>
            <CopyButton text={codeText} />
          </div>
          <pre
            className={`overflow-x-auto px-4 py-3.5 font-mono text-[13px] text-neutral-800 dark:text-neutral-200 ${
              isDiagram ? "leading-[1.45]" : "leading-6"
            }`}
          >
            <code>{codeText}</code>
          </pre>
        </div>
      );
    },

    code({ className, children }) {
      // Block code inside <pre> is handled by the pre() renderer above.
      if (className?.startsWith("language-")) {
        return <code className={className}>{children}</code>;
      }
      return (
        <code className="rounded-md border border-neutral-200/90 bg-neutral-100/90 px-1.5 py-[1px] font-mono text-[0.84em] text-blue-900 dark:border-neutral-800 dark:bg-[#1a1e28] dark:text-sky-300">
          {children}
        </code>
      );
    },

    table({ children }) {
      return (
        <div className="my-2 xl:-mx-24 2xl:-mx-32">
          <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            <table className="w-full min-w-[620px] border-collapse text-left">
              {children}
            </table>
          </div>
        </div>
      );
    },

    thead({ children }) {
      return <thead className="border-b border-border">{children}</thead>;
    },

    tbody({ children }) {
      return <tbody className="divide-y divide-border">{children}</tbody>;
    },

    tr({ children }) {
      return (
        <tr className="transition-colors hover:bg-foreground/[0.025]">
          {children}
        </tr>
      );
    },

    th({ children }) {
      return (
        <th
          scope="col"
          className="py-2 pr-4 align-bottom text-xs font-medium text-muted"
        >
          {children}
        </th>
      );
    },

    td({ children }) {
      return (
        <td className="py-2.5 pr-4 align-top text-[13px] leading-snug text-foreground/85">
          {children}
        </td>
      );
    },
  };

  return (
    <div className="flex flex-col gap-5 text-[15.5px] leading-7">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
