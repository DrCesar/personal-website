"use client";

import { Fragment, useState } from "react";
import RichText from "@/components/RichText";

export interface CodeBlockProps {
  text: string;
  caption?: string;
  title?: string;
  language?: string;
}

type ShellTokenKind =
  | "comment"
  | "command"
  | "subcommand"
  | "flag"
  | "string"
  | "operator"
  | "placeholder"
  | "arg"
  | "plain";

interface ShellToken {
  kind: ShellTokenKind;
  value: string;
}

const SHELL_OPERATORS = new Set(["|", "&&", "||", ";", ">", ">>", "2>&1"]);

function tokenizeShellLine(line: string): ShellToken[] {
  if (!line.trim()) {
    return [{ kind: "plain", value: line }];
  }

  const trimmedStart = line.trimStart();
  if (trimmedStart.startsWith("#")) {
    return [{ kind: "comment", value: line }];
  }

  const tokens: ShellToken[] = [];
  let i = 0;
  let positionInCmd = 0; // 0 = command, 1 = subcommand candidate, 2+ = args

  while (i < line.length) {
    // Preserve whitespace
    if (/\s/.test(line[i])) {
      const start = i;
      while (i < line.length && /\s/.test(line[i])) i++;
      tokens.push({ kind: "plain", value: line.slice(start, i) });
      continue;
    }

    // Inline comment starting with # preceded by whitespace
    if (line[i] === "#" && (i === 0 || /\s/.test(line[i - 1]))) {
      tokens.push({ kind: "comment", value: line.slice(i) });
      break;
    }

    // Quoted strings (single or double)
    if (line[i] === '"' || line[i] === "'") {
      const quote = line[i];
      const start = i;
      i++;
      while (i < line.length) {
        if (line[i] === "\\" && quote === '"' && i + 1 < line.length) {
          i += 2;
          continue;
        }
        if (line[i] === quote) {
          i++;
          break;
        }
        i++;
      }
      tokens.push({ kind: "string", value: line.slice(start, i) });
      positionInCmd = Math.max(positionInCmd, 2);
      continue;
    }

    // Read a non-whitespace word
    const start = i;
    while (i < line.length && !/\s/.test(line[i])) {
      // Stop before inline quotes if embedded, otherwise consume until space
      i++;
    }
    const word = line.slice(start, i);

    if (SHELL_OPERATORS.has(word)) {
      tokens.push({ kind: "operator", value: word });
      positionInCmd = 0;
    } else if (/^<[^>]+>$/.test(word) || /^\$[A-Za-z_][A-Za-z0-9_]*$/.test(word)) {
      tokens.push({ kind: "placeholder", value: word });
      positionInCmd = Math.max(positionInCmd, 2);
    } else if (word.startsWith("-")) {
      tokens.push({ kind: "flag", value: word });
      positionInCmd = Math.max(positionInCmd, 2);
    } else if (positionInCmd === 0) {
      tokens.push({ kind: "command", value: word });
      positionInCmd = 1;
    } else if (positionInCmd === 1 && /^[a-z][a-z0-9_-]*$/.test(word)) {
      tokens.push({ kind: "subcommand", value: word });
      positionInCmd = 2;
    } else {
      tokens.push({ kind: "arg", value: word });
      positionInCmd = 2;
    }
  }

  return tokens;
}

const TOKEN_CLASSES: Record<ShellTokenKind, string> = {
  comment: "italic text-slate-500 dark:text-slate-400",
  command: "font-semibold text-blue-700 dark:text-sky-400",
  subcommand: "text-indigo-700 dark:text-indigo-300",
  flag: "text-amber-700 dark:text-amber-300",
  string: "text-emerald-700 dark:text-emerald-300",
  operator: "font-medium text-fuchsia-700 dark:text-fuchsia-400",
  placeholder: "text-rose-700 dark:text-rose-300",
  arg: "text-neutral-800 dark:text-neutral-200",
  plain: "",
};

export default function CodeBlock({
  text,
  caption,
  title,
  language = "sh",
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const lines = text.split("\n");

  return (
    <figure className="flex flex-col gap-2">
      <div className="overflow-hidden rounded-xl border border-neutral-200/90 bg-[#f6f8fa] shadow-sm dark:border-neutral-800 dark:bg-[#14171f]">
        <div className="flex items-center justify-between border-b border-neutral-200/80 bg-neutral-100/80 px-4 py-2 text-xs dark:border-neutral-800/90 dark:bg-[#1b1f2a]">
          <span className="font-mono font-medium text-neutral-600 dark:text-slate-400">
            {title ?? language}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="rounded-md px-2 py-0.5 font-sans text-xs font-medium text-neutral-600 transition-colors hover:bg-neutral-200/70 hover:text-neutral-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-slate-100"
          >
            {copied ? "Copied" : "Copy"}
          </button>
        </div>

        <pre className="overflow-x-auto px-4 py-3.5 font-mono text-[13px] leading-6">
          <code>
            {lines.map((line, lineIdx) => (
              <Fragment key={lineIdx}>
                {tokenizeShellLine(line).map((token, tokenIdx) =>
                  token.kind === "plain" ? (
                    <Fragment key={tokenIdx}>{token.value}</Fragment>
                  ) : (
                    <span key={tokenIdx} className={TOKEN_CLASSES[token.kind]}>
                      {token.value}
                    </span>
                  ),
                )}
                {lineIdx < lines.length - 1 ? "\n" : null}
              </Fragment>
            ))}
          </code>
        </pre>
      </div>

      {caption && (
        <figcaption className="text-sm leading-relaxed text-muted">
          <RichText>{caption}</RichText>
        </figcaption>
      )}
    </figure>
  );
}
