import fs from "node:fs";
import path from "node:path";
import type { DiagramId } from "@/components/PostDiagram";
import type { ScreenshotItem } from "@/components/ScreenshotCarousel";
import { slugifyHeading } from "@/lib/posts";

export interface ProjectSectionConfig {
  id: string;
  label: string;
  description: string;
}

export interface ProjectArchitectureOverview {
  diagramId: DiagramId;
  caption?: string;
  points: { title: string; body: string }[];
  sampleCode?: {
    title?: string;
    language?: string;
    text: string;
    caption?: string;
  };
}

export interface ProjectDocConfig {
  slug: string;
  title: string;
  tagline: string;
  description?: string;
  year: string;
  repoUrl: string;
  screenshots?: ScreenshotItem[];
  architecture?: ProjectArchitectureOverview;
  github: {
    owner: string;
    repo: string;
    branch: string;
    basePath: string;
  };
  /**
   * Optional path relative to personal-website root.
   * When present on disk (e.g. local dev/build), docs are read directly from here
   * unless FORCE_REMOTE_DOCS=1 is set.
   */
  localPath?: string;
  sections: ProjectSectionConfig[];
}

export interface DocHeading {
  id: string;
  text: string;
  level: number;
}

export interface ProjectDoc {
  /** Path relative to basePath, e.g. "design/architecture.md" */
  relativePath: string;
  /** Section folder name, e.g. "design" */
  sectionId: string;
  /** Route slug segments under /projects/[project]/..., e.g. ["design", "architecture"] */
  slugSegments: string[];
  /** Full href on this website */
  href: string;
  /** Direct link to this file on GitHub */
  githubUrl: string;
  /** True when the source file is README.md */
  isIndex: boolean;
  title: string;
  summary: string;
  readingTime: string;
  headings: DocHeading[];
  /** Raw markdown with the leading H1 stripped (rendered in page header instead) */
  body: string;
  /** Full original markdown */
  raw: string;
}

export interface MilestoneSummary {
  id: string;
  title: string;
  done: number;
  inProgress: number;
  todo: number;
  total: number;
}

export interface LoadedProjectDocs {
  config: ProjectDocConfig;
  source: "local" | "github" | "empty";
  docs: ProjectDoc[];
  milestones: MilestoneSummary[];
}

export const PROJECT_DOCS_CONFIG: ProjectDocConfig[] = [
  {
    slug: "jjharness",
    title: "Custom-Built ClaudeCode: jjharness",
    tagline:
      "A terminal coding agent bundled into a single Rust binary. The iocraft TUI frontend and harness-core backend (agent loop, workspace tools, and permission policy) stay strictly decoupled over a typed, transport-agnostic protocol, with pluggable providers for Anthropic Claude, Google Gemini, OpenAI, OpenRouter, and local OpenAI-compatible models.",
    year: "2026",
    repoUrl: "https://github.com/josuejacobs/jjharness",
    screenshots: [
      {
        src: "/images/projects/jjharness/jjharness-ss-ask-permission.png",
        alt: "jjharness iocraft TUI showing an interactive bash tool approval banner with Allow once, Allow for session, and Deny actions",
        label: "Tool approval",
        caption:
          "Interactive approval prompt in ask mode: harness-core pauses tool execution until the user approves once, allows for the session, or denies.",
        width: 2030,
        height: 1116,
      },
      {
        src: "/images/projects/jjharness/jjharness-ss-response.png",
        alt: "jjharness iocraft TUI showing completed bash tool output and the streamed assistant response summarizing the Rust workspace",
        label: "Tool output & response",
        caption:
          "After approval, the tool card streams the command result with exit code and truncation, followed by the model's response and live token count.",
        width: 2038,
        height: 1116,
      },
    ],
    architecture: {
      diagramId: "jjharness-architecture",
      caption:
        "Strict UI/engine isolation: the `iocraft` TUI and external editors speak typed commands and replayable events over `HarnessClient` / ACP, while `harness-core` owns tools, approvals, and pluggable LLM providers.",
      points: [
        {
          title: "Decoupled TUI Frontend & Rust Backend",
          body: "`harness-tui` renders the live terminal interface with `iocraft` and has zero Cargo dependency on `harness-core`. All filesystem I/O, shell execution, policy checks, and session logs live strictly in the Rust backend.",
        },
        {
          title: "ACP & Transport-Agnostic Communication",
          body: "Clients send typed `Command` messages (`SubmitPrompt`, `ResolveApproval`, `CancelTurn`, `SetModel`) and subscribe to a monotonic `EventEnvelope` stream. The same `HarnessClient` contract runs in-process over Tokio channels or out-of-process over **ACP (Agent Client Protocol, JSON-RPC stdio)** and HTTP+SSE, so editors like Zed or Neovim can drive the exact same engine.",
        },
        {
          title: "Model-Agnostic (Claude, OpenAI, Gemini, Local)",
          body: "Every provider plugs into a single `LlmProvider` trait that normalizes streaming text, reasoning deltas, and tool calls. Point `jjharness` at Anthropic Claude, OpenAI, Google Gemini, OpenRouter, or local Ollama/vLLM, and hot-swap models mid-session with `/model`.",
        },
      ],
      sampleCode: {
        title: "Run harness-core backend against Gemini API",
        language: "sh",
        text: `# Set your Gemini API key
export GEMINI_API_KEY="<your-gemini-api-key>"

# Run headless against Gemini 2.5 Flash (add --json for raw event stream)
cargo run -p harness-cli -- \\
  --base-url https://generativelanguage.googleapis.com/v1beta/openai \\
  --model gemini-2.5-flash \\
  --mode ask \\
  --print "Inspect this repo and summarize the crate layout"`,
        caption:
          "Runs the `LlmProvider` backend against Google's Gemini endpoint. Omit `--print` to launch the interactive TUI, or pass `--session <id>` to resume an existing JSONL session.",
      },
    },
    github: {
      owner: "josuejacobs",
      repo: "jjharness",
      branch: "main",
      basePath: ".agents",
    },
    localPath: "../jj-harness/.agents",
    sections: [
      {
        id: "design",
        label: "Design",
        description:
          "Locked architectural decisions, crate boundaries, protocol & core traits, and TUI state design.",
      },
      {
        id: "implementation",
        label: "Implementation",
        description:
          "Phased build roadmap and task-by-task milestone tracker.",
      },
      {
        id: "research",
        label: "Research",
        description:
          "Reference harness deep dives, terminal rendering patterns, Rust protocols, and the initial architecture RFC.",
      },
    ],
  },
];

export function getProjectDocConfig(slug: string): ProjectDocConfig | undefined {
  return PROJECT_DOCS_CONFIG.find((p) => p.slug === slug);
}

/** Converts a relative markdown path like "design/README.md" or "implementation/MILESTONES.md" to URL slug segments. */
export function relativePathToSlugSegments(relativePath: string): string[] {
  const normalized = relativePath.replace(/\\/g, "/").replace(/^\/+/, "");
  const parts = normalized.split("/");
  const file = parts[parts.length - 1] ?? "";
  const stem = file.replace(/\.md$/i, "");

  if (stem.toLowerCase() === "readme") {
    return parts.slice(0, -1).map((p) => p.toLowerCase());
  }

  return [...parts.slice(0, -1), stem].map((p) => p.toLowerCase());
}

/** Resolves a markdown link inside a project doc to an internal /projects/... route when it targets another .md file. */
export function resolveProjectDocHref(
  projectSlug: string,
  currentRelativePath: string,
  href: string,
): { href: string; external: boolean } {
  if (!href) return { href: "#", external: false };
  if (/^(https?:|mailto:|tel:)/i.test(href)) {
    return { href, external: true };
  }
  if (href.startsWith("#")) {
    return { href, external: false };
  }

  const [rawPath, hashPart] = href.split("#");
  if (!rawPath || !/\.md$/i.test(rawPath)) {
    return { href, external: false };
  }

  const currentDir = path.posix.dirname(currentRelativePath.replace(/\\/g, "/"));
  const resolved = path.posix.normalize(path.posix.join(currentDir, rawPath));
  if (resolved.startsWith("..")) {
    return { href, external: false };
  }

  const segments = relativePathToSlugSegments(resolved);
  const hash = hashPart ? `#${hashPart}` : "";
  const target =
    segments.length > 0
      ? `/projects/${projectSlug}/${segments.join("/")}${hash}`
      : `/projects/${projectSlug}${hash}`;

  return { href: target, external: false };
}

function stripInlineMarkdown(input: string): string {
  return input
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/_([^_]+)_/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function stripEmDashes(markdown: string): string {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  let inFence = false;
  return lines
    .map((line) => {
      if (/^\s*```/.test(line)) {
        inFence = !inFence;
        return line;
      }
      if (inFence) return line;
      return line.replace(/\s*—\s*/g, " - ");
    })
    .join("\n");
}

function parseMarkdownDocument(
  config: ProjectDocConfig,
  relativePath: string,
  rawInput: string,
): ProjectDoc {
  const raw = stripEmDashes(rawInput);
  const normalizedPath = relativePath.replace(/\\/g, "/");
  const sectionId = normalizedPath.split("/")[0]?.toLowerCase() ?? "";
  const slugSegments = relativePathToSlugSegments(normalizedPath);
  const isIndex = path.posix.basename(normalizedPath).toLowerCase() === "readme.md";
  const href =
    slugSegments.length > 0
      ? `/projects/${config.slug}/${slugSegments.join("/")}`
      : `/projects/${config.slug}`;
  const githubUrl = `https://github.com/${config.github.owner}/${config.github.repo}/blob/${config.github.branch}/${config.github.basePath}/${normalizedPath}`;

  const lines = raw.replace(/\r\n/g, "\n").split("\n");
  let title = "";
  let titleLineIdx = -1;
  const headings: DocHeading[] = [];
  const usedIds = new Map<string, number>();

  let inFence = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    const h1Match = line.match(/^#\s+(.+)$/);
    if (h1Match && titleLineIdx === -1) {
      title = stripInlineMarkdown(h1Match[1]);
      titleLineIdx = i;
      continue;
    }

    const headingMatch = line.match(/^(#{2,3})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = stripInlineMarkdown(headingMatch[2]);
      const baseId = slugifyHeading(text) || `section-${headings.length + 1}`;
      const count = usedIds.get(baseId) ?? 0;
      usedIds.set(baseId, count + 1);
      const id = count === 0 ? baseId : `${baseId}-${count + 1}`;
      headings.push({ id, text, level });
    }
  }

  if (!title) {
    const fallback = path.posix.basename(normalizedPath, ".md");
    title = fallback.replace(/[-_]+/g, " ");
  }

  // Strip the leading H1 from body so the page header renders it cleanly without duplication.
  const bodyLines =
    titleLineIdx >= 0
      ? [...lines.slice(0, titleLineIdx), ...lines.slice(titleLineIdx + 1)]
      : lines;
  const body = bodyLines.join("\n").replace(/^\s+/, "");

  // Extract a concise first-paragraph summary.
  let summary = "";
  const paraLines: string[] = [];
  inFence = false;
  for (const line of bodyLines) {
    const trimmed = line.trim();
    if (/^```/.test(trimmed)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    if (!trimmed) {
      if (paraLines.length > 0) break;
      continue;
    }
    if (
      trimmed.startsWith("#") ||
      trimmed.startsWith("---") ||
      trimmed.startsWith("|") ||
      trimmed.startsWith("- ") ||
      trimmed.startsWith("* ") ||
      /^\d+\.\s/.test(trimmed) ||
      /^\*\*(Date|Status|Legend)/i.test(trimmed)
    ) {
      if (paraLines.length > 0) break;
      continue;
    }
    paraLines.push(trimmed);
  }
  if (paraLines.length > 0) {
    const cleaned = stripInlineMarkdown(paraLines.join(" "));
    summary = cleaned.length > 180 ? `${cleaned.slice(0, 177).trimEnd()}...` : cleaned;
  }

  const words = raw.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 220));
  const readingTime = `${minutes} min read`;

  return {
    relativePath: normalizedPath,
    sectionId,
    slugSegments,
    href,
    githubUrl,
    isIndex,
    title,
    summary,
    readingTime,
    headings,
    body,
    raw,
  };
}

function parseMilestones(raw: string): MilestoneSummary[] {
  const milestones: MilestoneSummary[] = [];
  let current: MilestoneSummary | null = null;

  for (const line of raw.replace(/\r\n/g, "\n").split("\n")) {
    const headingMatch = line.match(/^##\s+(M\d+)(?::\s*|\s+[—-]\s+)(.+)$/);
    if (headingMatch) {
      current = {
        id: headingMatch[1],
        title: stripInlineMarkdown(headingMatch[2]),
        done: 0,
        inProgress: 0,
        todo: 0,
        total: 0,
      };
      milestones.push(current);
      continue;
    }

    if (!current) continue;

    // Count top-level milestone tasks only (no leading indent) so sub-bullets don't double-count.
    const taskMatch = line.match(/^- \[([ xX/])\]\s+/);
    if (taskMatch) {
      const marker = taskMatch[1].toLowerCase();
      if (marker === "x") current.done += 1;
      else if (marker === "/") current.inProgress += 1;
      else current.todo += 1;
      current.total += 1;
    }
  }

  return milestones;
}

function collectLocalMarkdownFiles(
  rootDir: string,
  allowedSections: Set<string>,
): { relativePath: string; content: string }[] {
  const results: { relativePath: string; content: string }[] = [];

  function walk(dir: string, relPrefix: string) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name.startsWith(".")) continue;
      const fullPath = path.join(dir, entry.name);
      const relPath = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;

      if (entry.isDirectory()) {
        // Restrict top-level folders to configured sections
        if (!relPrefix && !allowedSections.has(entry.name.toLowerCase())) {
          continue;
        }
        walk(fullPath, relPath);
      } else if (entry.isFile() && /\.md$/i.test(entry.name)) {
        if (!relPrefix) continue;
        results.push({
          relativePath: relPath,
          content: fs.readFileSync(fullPath, "utf8"),
        });
      }
    }
  }

  walk(rootDir, "");
  return results;
}

interface GitHubTreeResponse {
  tree?: { path: string; type: string }[];
  message?: string;
}

async function fetchGitHubMarkdownFiles(
  config: ProjectDocConfig,
  allowedSections: Set<string>,
): Promise<{ relativePath: string; content: string }[]> {
  const { owner, repo, branch, basePath } = config.github;
  const prefix = basePath.replace(/^\/+|\/+$/g, "");
  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
    "User-Agent": "personal-website-docs-builder",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  const treeUrl = `https://api.github.com/repos/${owner}/${repo}/git/trees/${branch}?recursive=1`;
  const treeRes = await fetch(treeUrl, {
    headers,
    next: { revalidate: 3600 },
  });

  if (!treeRes.ok) {
    console.warn(
      `[project-docs] GitHub tree fetch for ${owner}/${repo}@${branch} returned ${treeRes.status}`,
    );
    return [];
  }

  const treeData = (await treeRes.json()) as GitHubTreeResponse;
  const matchingEntries = (treeData.tree ?? []).filter((item) => {
    if (item.type !== "blob" || !/\.md$/i.test(item.path)) return false;
    if (prefix && !item.path.startsWith(`${prefix}/`)) return false;
    const rel = prefix ? item.path.slice(prefix.length + 1) : item.path;
    const topSection = rel.split("/")[0]?.toLowerCase() ?? "";
    return rel.includes("/") && allowedSections.has(topSection);
  });

  const fetched = await Promise.all(
    matchingEntries.map(async (item) => {
      const rel = prefix ? item.path.slice(prefix.length + 1) : item.path;
      const rawUrl = `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${item.path}`;
      const res = await fetch(rawUrl, {
        headers: process.env.GITHUB_TOKEN
          ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
          : undefined,
        next: { revalidate: 3600 },
      });
      if (!res.ok) {
        console.warn(`[project-docs] Failed to fetch ${rawUrl}: ${res.status}`);
        return null;
      }
      return {
        relativePath: rel,
        content: await res.text(),
      };
    }),
  );

  return fetched.filter(
    (entry): entry is { relativePath: string; content: string } => entry !== null,
  );
}

function sortProjectDocs(config: ProjectDocConfig, docs: ProjectDoc[]): ProjectDoc[] {
  const sectionOrder = new Map(config.sections.map((s, idx) => [s.id, idx]));

  return [...docs].sort((a, b) => {
    const secA = sectionOrder.get(a.sectionId) ?? 999;
    const secB = sectionOrder.get(b.sectionId) ?? 999;
    if (secA !== secB) return secA - secB;
    if (a.isIndex !== b.isIndex) return a.isIndex ? -1 : 1;
    return a.relativePath.localeCompare(b.relativePath, undefined, { numeric: true });
  });
}

const PROD_CACHE_TTL_MS = 3600 * 1000;
const prodCache = new Map<
  string,
  { expiresAt: number; promise: Promise<LoadedProjectDocs> }
>();

async function loadProjectDocsUncached(
  config: ProjectDocConfig,
): Promise<LoadedProjectDocs> {
  const allowedSections = new Set(config.sections.map((s) => s.id.toLowerCase()));
  let source: "local" | "github" | "empty" = "empty";
  let rawFiles: { relativePath: string; content: string }[] = [];

  const forceRemote = process.env.FORCE_REMOTE_DOCS === "1";
  const resolvedLocal = config.localPath
    ? path.resolve(/*turbopackIgnore: true*/ process.cwd(), config.localPath)
    : null;

  if (!forceRemote && resolvedLocal && fs.existsSync(resolvedLocal)) {
    rawFiles = collectLocalMarkdownFiles(resolvedLocal, allowedSections);
    source = rawFiles.length > 0 ? "local" : "empty";
  } else {
    rawFiles = await fetchGitHubMarkdownFiles(config, allowedSections);
    source = rawFiles.length > 0 ? "github" : "empty";
  }

  const parsed = rawFiles.map((f) =>
    parseMarkdownDocument(config, f.relativePath, f.content),
  );
  const docs = sortProjectDocs(config, parsed);

  const milestonesDoc = docs.find((d) =>
    d.relativePath.toLowerCase().endsWith("milestones.md"),
  );
  const milestones = milestonesDoc ? parseMilestones(milestonesDoc.raw) : [];

  return { config, source, docs, milestones };
}

export function loadProjectDocs(slug: string): Promise<LoadedProjectDocs | null> {
  const config = getProjectDocConfig(slug);
  if (!config) return Promise.resolve(null);

  if (process.env.NODE_ENV === "production") {
    const now = Date.now();
    const cached = prodCache.get(slug);
    if (cached && cached.expiresAt > now) {
      return cached.promise;
    }

    const promise = loadProjectDocsUncached(config)
      .then((result) => {
        if (result.source === "empty") {
          prodCache.delete(slug);
        }
        return result;
      })
      .catch((err) => {
        prodCache.delete(slug);
        throw err;
      });

    prodCache.set(slug, { expiresAt: now + PROD_CACHE_TTL_MS, promise });
    return promise;
  }

  return loadProjectDocsUncached(config);
}

export async function getProjectDocBySlug(
  projectSlug: string,
  slugSegments: string[],
): Promise<{
  loaded: LoadedProjectDocs;
  doc: ProjectDoc;
  prev: ProjectDoc | null;
  next: ProjectDoc | null;
} | null> {
  const loaded = await loadProjectDocs(projectSlug);
  if (!loaded) return null;

  const targetKey = slugSegments.map((s) => s.toLowerCase()).join("/");
  const idx = loaded.docs.findIndex(
    (d) => d.slugSegments.join("/") === targetKey,
  );
  if (idx === -1) return null;

  return {
    loaded,
    doc: loaded.docs[idx],
    prev: idx > 0 ? loaded.docs[idx - 1] : null,
    next: idx < loaded.docs.length - 1 ? loaded.docs[idx + 1] : null,
  };
}
