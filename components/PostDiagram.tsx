import RichText from "@/components/RichText";

export type DiagramId =
  | "control-plane-stack"
  | "isolation-boundaries"
  | "agent-communication"
  | "review-bottleneck"
  | "jjharness-architecture";

export interface PostDiagramProps {
  id: DiagramId;
  caption?: string;
}

function ArrowRight({ className = "text-muted" }: { className?: string }) {
  return (
    <svg
      width="20"
      height="14"
      viewBox="0 0 20 14"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path
        d="M1 7h16m0 0-4.5-4.5M17 7l-4.5 4.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ArrowBoth({ className = "text-muted" }: { className?: string }) {
  return (
    <svg
      width="24"
      height="14"
      viewBox="0 0 24 14"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path
        d="M2 7h20M6 3 2 7l4 4M18 3l4 4-4 4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ControlPlaneStackDiagram() {
  const layers = [
    {
      level: "Layer 4",
      title: "Durable Bot Fleet",
      tools: ["Kiro Crew"],
      detail: "Named bots with cross-session memory, built-in cron, OS sandbox & edit-less conductor",
      accent:
        "border-violet-200/90 bg-violet-50/70 dark:border-violet-900/70 dark:bg-violet-950/30",
      badge: "bg-violet-100 text-violet-900 dark:bg-violet-900/60 dark:text-violet-200",
      tag: "text-violet-700 dark:text-violet-300",
    },
    {
      level: "Layer 3",
      title: "Worktree Desktop Shell",
      tools: ["Orca", "T3 Code", "Paradev"],
      detail: "Git worktree orchestration, diff & stacked PR review UX, chat bots & cloud sandboxes",
      accent:
        "border-blue-200/90 bg-blue-50/70 dark:border-blue-900/70 dark:bg-blue-950/30",
      badge: "bg-blue-100 text-blue-900 dark:bg-blue-900/60 dark:text-blue-200",
      tag: "text-blue-700 dark:text-blue-300",
    },
    {
      level: "Layer 2",
      title: "PTY Agent Runtime",
      tools: ["Herdr"],
      detail: "Rust daemon owning every PTY; infers idle/working/blocked state & cross-vendor inbox",
      accent:
        "border-teal-200/90 bg-teal-50/70 dark:border-teal-900/70 dark:bg-teal-950/30",
      badge: "bg-teal-100 text-teal-900 dark:bg-teal-900/60 dark:text-teal-200",
      tag: "text-teal-700 dark:text-teal-300",
    },
    {
      level: "Layer 1",
      title: "Programmable Terminal Multiplexer",
      tools: ["Rex"],
      detail: "Persistent client-server on libghostty; CLI, Lua hooks & open OSC 7501/7577 protocols",
      accent:
        "border-amber-200/90 bg-amber-50/70 dark:border-amber-900/70 dark:bg-amber-950/30",
      badge: "bg-amber-100 text-amber-900 dark:bg-amber-900/60 dark:text-amber-200",
      tag: "text-amber-800 dark:text-amber-300",
    },
  ];

  return (
    <div className="rounded-xl border border-border bg-neutral-50/60 p-4 sm:p-5 dark:bg-white/[0.02]">
      <div className="mb-3 flex items-center justify-between text-xs font-medium text-muted">
        <span>The Agent Control-Plane Stack</span>
        <span className="font-mono text-[11px]">Higher abstraction ↑</span>
      </div>

      <div className="flex flex-col gap-2.5">
        {layers.map((layer) => (
          <div
            key={layer.level}
            className={`rounded-lg border px-3.5 py-3 ${layer.accent}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className={`font-mono text-[11px] font-semibold uppercase tracking-wide ${layer.tag}`}>
                  {layer.level}
                </span>
                <span className="text-sm font-semibold text-foreground">
                  {layer.title}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {layer.tools.map((tool) => (
                  <span
                    key={tool}
                    className={`rounded-md px-2 py-0.5 font-mono text-xs font-medium ${layer.badge}`}
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-foreground/75">
              {layer.detail}
            </p>
          </div>
        ))}

        <div className="mt-1 rounded-lg border border-dashed border-neutral-300 bg-background/80 px-3.5 py-2.5 dark:border-neutral-700">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wide text-muted">
              Underneath · Bring Your Own
            </span>
            <span className="font-mono text-xs text-muted">
              Claude Code · Codex · Antigravity · Gemini · OpenCode
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function IsolationBoundariesDiagram() {
  const columns = [
    {
      title: "Git worktree only",
      verdict: "Not a security boundary",
      tools: "Orca · T3 Code · Herdr · Rex (local)",
      isolated: "Separate branch & working files so parallel agents don't overwrite each other.",
      exposed: "Runs as your OS user: full access to ~/.ssh, tokens, env vars, and local network.",
      card: "border-amber-200/90 bg-amber-50/50 dark:border-amber-900/60 dark:bg-amber-950/20",
      pill: "bg-amber-100 text-amber-900 dark:bg-amber-900/60 dark:text-amber-200",
    },
    {
      title: "OS-level sandbox",
      verdict: "Process boundary",
      tools: "Kiro Crew",
      isolated: "macOS Seatbelt / Linux namespaces with fail-closed policy (\"failure is refusal\").",
      exposed: "Only explicitly granted directories, tools, and per-bot capabilities.",
      card: "border-blue-200/90 bg-blue-50/50 dark:border-blue-900/60 dark:bg-blue-950/20",
      pill: "bg-blue-100 text-blue-900 dark:bg-blue-900/60 dark:text-blue-200",
    },
    {
      title: "Cloud VM / Remote host",
      verdict: "Machine boundary",
      tools: "Paradev (cloud) · Rex / Herdr (remote VM)",
      isolated: "Separate kernel, filesystem, and credentials isolated from your laptop.",
      exposed: "Only secrets and repos explicitly provisioned inside that remote environment.",
      card: "border-emerald-200/90 bg-emerald-50/50 dark:border-emerald-900/60 dark:bg-emerald-950/20",
      pill: "bg-emerald-100 text-emerald-900 dark:bg-emerald-900/60 dark:text-emerald-200",
    },
  ];

  return (
    <div className="lg:-mx-12 xl:-mx-20">
      <div className="rounded-xl border border-border bg-neutral-50/60 p-4 sm:p-5 dark:bg-white/[0.02]">
        <div className="mb-3 flex items-center justify-between text-xs font-medium text-muted">
          <span>Isolation Boundaries Compared</span>
          <span className="font-mono text-[11px]">Stronger isolation →</span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {columns.map((col) => (
            <div
              key={col.title}
              className={`flex flex-col justify-between gap-3 rounded-lg border p-3.5 ${col.card}`}
            >
              <div className="flex flex-col gap-2">
                <div className="flex flex-col items-start gap-1.5">
                  <span className="text-sm font-semibold text-foreground">
                    {col.title}
                  </span>
                  <span className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${col.pill}`}>
                    {col.verdict}
                  </span>
                </div>
                <p className="font-mono text-[11px] text-muted">{col.tools}</p>
              </div>

              <div className="flex flex-col gap-2 border-t border-border/70 pt-2.5 text-xs leading-relaxed">
                <div>
                  <span className="font-semibold text-foreground">Isolates: </span>
                  <span className="text-foreground/80">{col.isolated}</span>
                </div>
                <div>
                  <span className="font-semibold text-foreground">Reaches: </span>
                  <span className="text-foreground/80">{col.exposed}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function AgentCommunicationDiagram() {
  return (
    <div className="rounded-xl border border-border bg-neutral-50/60 p-4 sm:p-5 dark:bg-white/[0.02]">
      <div className="mb-3.5 flex items-center justify-between text-xs font-medium text-muted">
        <span>How Agents Talk: Three Architectures</span>
        <span className="font-mono text-[11px]">Tested live</span>
      </div>

      <div className="flex flex-col gap-3">
        {/* Rex */}
        <div className="rounded-lg border border-amber-200/80 bg-amber-50/40 p-3.5 dark:border-amber-900/60 dark:bg-amber-950/20">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-foreground">
              1. Rex — Terminal multiplexer bus
            </span>
            <span className="font-mono text-[11px] text-amber-800 dark:text-amber-300">
              Raw keystrokes · no envelope
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            <span className="rounded-md border border-border bg-background px-2.5 py-1 text-foreground">
              Claude
            </span>
            <ArrowRight className="text-amber-600 dark:text-amber-400" />
            <span className="rounded-md bg-amber-100/90 px-2 py-1 text-[11px] text-amber-950 dark:bg-amber-900/50 dark:text-amber-200">
              rex send + send-key
            </span>
            <ArrowRight className="text-amber-600 dark:text-amber-400" />
            <span className="rounded-md border border-border bg-background px-2.5 py-1 text-foreground">
              Antigravity pane
            </span>
          </div>
          <p className="mt-2 text-xs text-foreground/75">
            Types directly into whatever has focus; sender scrapes the reply later with{" "}
            <code className="font-mono text-[11px]">rex capture</code>.
          </p>
        </div>

        {/* Herdr */}
        <div className="rounded-lg border border-teal-200/80 bg-teal-50/40 p-3.5 dark:border-teal-900/60 dark:bg-teal-950/20">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-foreground">
              2. Herdr — PTY socket bus (<code className="font-mono">herdr-core</code> /{" "}
              <code className="font-mono">hc</code>)
            </span>
            <span className="font-mono text-[11px] text-teal-800 dark:text-teal-300">
              Sender envelope + lifecycle wait
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            <span className="rounded-md border border-border bg-background px-2.5 py-1 text-foreground">
              Claude (t2)
            </span>
            <ArrowRight className="text-teal-600 dark:text-teal-400" />
            <span className="rounded-md bg-teal-100/90 px-2 py-1 text-[11px] text-teal-950 dark:bg-teal-900/50 dark:text-teal-200">
              &lt;hc from=&quot;t2&quot;&gt;hi&lt;/hc&gt;
            </span>
            <ArrowRight className="text-teal-600 dark:text-teal-400" />
            <span className="rounded-md border border-border bg-background px-2.5 py-1 text-foreground">
              Antigravity (t1)
            </span>
          </div>
          <p className="mt-2 text-xs text-foreground/75">
            Still injects into a prompt, but adds a return address and{" "}
            <code className="font-mono text-[11px]">hc wait</code> blocks until{" "}
            <code className="font-mono text-[11px]">status: done</code>.
          </p>
        </div>

        {/* ACP */}
        <div className="rounded-lg border border-blue-200/80 bg-blue-50/40 p-3.5 dark:border-blue-900/60 dark:bg-blue-950/20">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-foreground">
              3. ACP — Client-to-agent protocol (Kiro Crew, T3 Code, <code className="font-mono">agy acp</code>)
            </span>
            <span className="font-mono text-[11px] text-blue-800 dark:text-blue-300">
              Not peer-to-peer
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            <span className="rounded-md border border-border bg-background px-2.5 py-1 text-foreground">
              Control plane / Conductor
            </span>
            <ArrowBoth className="text-blue-600 dark:text-blue-400" />
            <span className="rounded-md bg-blue-100/90 px-2 py-1 text-[11px] text-blue-950 dark:bg-blue-900/50 dark:text-blue-200">
              JSON-RPC stdio
            </span>
            <ArrowBoth className="text-blue-600 dark:text-blue-400" />
            <span className="rounded-md border border-dashed border-blue-400/70 bg-background px-2.5 py-1 text-foreground">
              Fresh headless worker
            </span>
          </div>
          <p className="mt-2 text-xs text-foreground/75">
            Spawns and drives new headless agent sessions; cannot attach to a live terminal you already have open.
          </p>
        </div>
      </div>
    </div>
  );
}

function ReviewBottleneckDiagram() {
  return (
    <div className="rounded-xl border border-border bg-neutral-50/60 p-4 sm:p-5 dark:bg-white/[0.02]">
      <div className="mb-3.5 text-xs font-medium text-muted">
        Fan-Out vs. Contracted Verification
      </div>

      <div className="flex flex-col gap-3">
        {/* Track A */}
        <div className="rounded-lg border border-rose-200/80 bg-rose-50/40 p-3.5 dark:border-rose-900/60 dark:bg-rose-950/20">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-rose-900 dark:text-rose-200">
              Unstructured fan-out
            </span>
            <span className="font-mono text-[11px] text-rose-700 dark:text-rose-300">
              Caps at ~2–3 real tasks
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-md border border-border bg-background px-2.5 py-1 font-medium text-foreground">
              10+ parallel agents
            </span>
            <ArrowRight className="text-rose-500" />
            <span className="rounded-md border border-border bg-background px-2.5 py-1 font-medium text-foreground">
              Large, unverified diffs
            </span>
            <ArrowRight className="text-rose-500" />
            <span className="rounded-md bg-rose-100 px-2.5 py-1 font-semibold text-rose-900 dark:bg-rose-900/60 dark:text-rose-200">
              Human reading bottleneck
            </span>
          </div>
        </div>

        {/* Track B */}
        <div className="rounded-lg border border-emerald-200/80 bg-emerald-50/40 p-3.5 dark:border-emerald-900/60 dark:bg-emerald-950/20">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-emerald-900 dark:text-emerald-200">
              Contracted loop (e.g. Kiro Crew conductor)
            </span>
            <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-300">
              Small, auditable diffs
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-md border border-border bg-background px-2.5 py-1 font-medium text-foreground">
              Scoped task + tests
            </span>
            <ArrowRight className="text-emerald-600 dark:text-emerald-400" />
            <span className="rounded-md border border-border bg-background px-2.5 py-1 font-medium text-foreground">
              Worker + evidence
            </span>
            <ArrowRight className="text-emerald-600 dark:text-emerald-400" />
            <span className="rounded-md bg-emerald-100 px-2.5 py-1 font-mono font-semibold text-emerald-900 dark:bg-emerald-900/60 dark:text-emerald-200">
              accept_eval (3× → reject)
            </span>
            <ArrowRight className="text-emerald-600 dark:text-emerald-400" />
            <span className="rounded-md border border-border bg-background px-2.5 py-1 font-medium text-foreground">
              Fast human sign-off
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function JjHarnessArchitectureDiagram() {
  const externalFrontends = [
    { label: "Headless CLI", note: "--print" },
    { label: "Editors", note: "Zed · Neovim" },
  ];

  const backend = [
    { label: "Agent Loop" },
    { label: "Tools + MCP", note: "files · bash · grep" },
    { label: "Policy & Approvals" },
    { label: "JSONL Sessions" },
  ];

  const models = [
    { label: "Claude" },
    { label: "OpenAI" },
    { label: "Gemini" },
    { label: "OpenRouter · Local" },
  ];

  return (
    <div className="lg:-mx-14 xl:-mx-24">
      <div className="rounded-xl border border-border bg-neutral-50/60 p-4 sm:p-5 dark:bg-white/[0.02]">
        <div className="grid grid-cols-1 items-center gap-3 md:grid-cols-[1fr_auto_1fr_auto_1fr]">
          {/* Frontends */}
          <div className="flex h-full flex-col gap-2.5 rounded-lg border border-blue-200/80 bg-blue-50/50 p-3.5 dark:border-blue-900/60 dark:bg-blue-950/20">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wide text-blue-700 dark:text-blue-300">
              Frontends
            </span>

            <div className="flex flex-col gap-1.5">
              <span className="self-start rounded-full bg-blue-100/90 px-2 py-0.5 font-mono text-[10px] font-medium text-blue-900 dark:bg-blue-900/50 dark:text-blue-200">
                Internal
              </span>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-blue-300/90 bg-background px-2.5 py-2 text-xs shadow-sm dark:border-blue-800">
                <span className="flex items-baseline gap-1.5">
                  <span className="font-semibold text-foreground">TUI</span>
                  <span className="font-mono text-[11px] text-foreground/80">
                    harness-tui
                  </span>
                </span>
                <span className="rounded-full bg-blue-100/90 px-2 py-0.5 font-mono text-[10px] font-medium text-blue-900 dark:bg-blue-900/50 dark:text-blue-200">
                  iocraft
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-1.5 border-t border-blue-200/70 pt-2 dark:border-blue-900/50">
              <span className="self-start rounded-full bg-neutral-200/80 px-2 py-0.5 font-mono text-[10px] font-medium text-neutral-700 dark:bg-white/10 dark:text-neutral-300">
                External / Optional
              </span>
              <ul className="flex flex-col gap-1.5">
                {externalFrontends.map((item) => (
                  <li
                    key={item.label}
                    className="flex items-baseline justify-between gap-2 rounded-md border border-dashed border-blue-300/80 bg-background/70 px-2.5 py-1.5 text-xs dark:border-blue-900/60"
                  >
                    <span className="font-medium text-foreground/90">{item.label}</span>
                    <span className="font-mono text-[10px] text-muted">{item.note}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* ACP / Protocol connector */}
          <div className="flex flex-row items-center justify-center gap-2 py-0.5 md:flex-col md:gap-1 md:px-1">
            <span className="rounded-full bg-violet-100/90 px-2 py-0.5 font-mono text-[10px] font-medium text-violet-900 dark:bg-violet-900/50 dark:text-violet-200">
              ACP
            </span>
            <ArrowBoth className="rotate-90 text-violet-600 md:rotate-0 dark:text-violet-400" />
            <span className="font-mono text-[10px] text-muted">
              Commands / Events
            </span>
          </div>

          {/* Rust Backend (harness-core) */}
          <div className="flex h-full flex-col gap-2 rounded-lg border border-teal-200/80 bg-teal-50/50 p-3.5 dark:border-teal-900/60 dark:bg-teal-950/20">
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-col">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wide text-teal-700 dark:text-teal-300">
                  Backend
                </span>
                <span className="font-mono text-[11px] text-foreground/80">
                  harness-core
                </span>
              </div>
              <span className="rounded-full bg-teal-100/90 px-2 py-0.5 font-mono text-[10px] font-medium text-teal-900 dark:bg-teal-900/50 dark:text-teal-200">
                Internal
              </span>
            </div>
            <ul className="flex flex-col gap-1.5">
              {backend.map((item) => (
                <li
                  key={item.label}
                  className="flex items-baseline justify-between gap-2 rounded-md border border-teal-200/70 bg-background/90 px-2.5 py-1.5 text-xs dark:border-teal-900/50"
                >
                  <span className="font-medium text-foreground">{item.label}</span>
                  {item.note && (
                    <span className="font-mono text-[10px] text-muted">{item.note}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Provider connector */}
          <div className="flex flex-row items-center justify-center gap-2 py-0.5 md:flex-col md:gap-1 md:px-1">
            <span className="rounded-full bg-amber-100/90 px-2 py-0.5 font-mono text-[10px] font-medium text-amber-900 dark:bg-amber-900/50 dark:text-amber-200">
              LlmProvider
            </span>
            <ArrowBoth className="rotate-90 text-amber-600 md:rotate-0 dark:text-amber-400" />
            <span className="font-mono text-[10px] text-muted">
              Stream / Tools
            </span>
          </div>

          {/* External Model Providers */}
          <div className="flex h-full flex-col gap-2 rounded-lg border border-dashed border-amber-300/90 bg-amber-50/40 p-3.5 dark:border-amber-900/60 dark:bg-amber-950/20">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wide text-amber-800 dark:text-amber-300">
                Model Providers
              </span>
              <span className="rounded-full bg-amber-100/90 px-2 py-0.5 font-mono text-[10px] font-medium text-amber-900 dark:bg-amber-900/50 dark:text-amber-200">
                External
              </span>
            </div>
            <ul className="flex flex-col gap-1.5">
              {models.map((item) => (
                <li
                  key={item.label}
                  className="rounded-md border border-dashed border-amber-300/80 bg-background/80 px-2.5 py-1.5 text-xs font-medium text-foreground dark:border-amber-900/50"
                >
                  {item.label}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Legend */}
        <div className="mt-3.5 flex flex-wrap items-center justify-end gap-4 border-t border-border/60 pt-2.5 font-mono text-[11px] text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="inline-block h-2.5 w-4 rounded-sm border border-foreground/45 bg-background"
            />
            Internal (bundled in jjharness)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="inline-block h-2.5 w-4 rounded-sm border border-dashed border-foreground/45 bg-background/70"
            />
            External
          </span>
        </div>
      </div>
    </div>
  );
}

export default function PostDiagram({ id, caption }: PostDiagramProps) {
  let content: React.ReactNode;
  switch (id) {
    case "control-plane-stack":
      content = <ControlPlaneStackDiagram />;
      break;
    case "isolation-boundaries":
      content = <IsolationBoundariesDiagram />;
      break;
    case "agent-communication":
      content = <AgentCommunicationDiagram />;
      break;
    case "review-bottleneck":
      content = <ReviewBottleneckDiagram />;
      break;
    case "jjharness-architecture":
      content = <JjHarnessArchitectureDiagram />;
      break;
  }

  return (
    <figure className="my-1 flex flex-col gap-2">
      {content}
      {caption && (
        <figcaption className="text-sm leading-relaxed text-muted">
          <RichText>{caption}</RichText>
        </figcaption>
      )}
    </figure>
  );
}
