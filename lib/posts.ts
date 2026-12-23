import type { DiagramId } from "@/components/PostDiagram";

export interface PostTable {
  caption?: string;
  columns: string[];
  rows: string[][];
}

export interface PostCode {
  title?: string;
  language?: string;
  caption?: string;
  text: string;
}

export interface PostDiagramConfig {
  id: DiagramId;
  caption?: string;
}

export interface PostSubsection {
  heading: string;
  /** Paragraphs support inline links, **bold**, *italic*, and `code`. */
  paragraphs?: string[];
  diagram?: PostDiagramConfig;
  code?: PostCode;
  bullets?: string[];
  callout?: string;
}

export interface PostSection {
  heading: string;
  /** Paragraphs support inline links, **bold**, *italic*, and `code`. */
  paragraphs?: string[];
  diagram?: PostDiagramConfig;
  bullets?: string[];
  /** Preformatted block (e.g. shell commands). */
  code?: PostCode;
  table?: PostTable;
  subsections?: PostSubsection[];
  callout?: string;
}

export interface Post {
  slug: string;
  title: string;
  description: string;
  date: string;
  readingTime: string;
  /** Drafts render in `next dev` only. */
  draft?: boolean;
  content: {
    lead: string;
    sections: PostSection[];
    sources?: { label: string; url: string }[];
  };
}

export function slugifyHeading(heading: string): string {
  return heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const POSTS: Post[] = [
  {
    slug: "the-state-of-agent-ides-2026",
    title: "The State of Agent IDEs: Nobody Is Selling You an Agent Anymore",
    description:
      "Orca, T3 Code, Herdr, Paradev, Kiro Crew, and Superlogical's Rex all arrived within a year of each other. Five of them ship no model at all. A field guide to the agent control plane, and what it still gets wrong.",
    date: "2026-12-20",
    readingTime: "16 min read",
    draft: true,
    content: {
      lead: "I set out to compare six agentic IDEs and found that none of them is an IDE, and none of them is an agent. From a persistent terminal multiplexer up to a fleet dashboard, they are all building the same missing layer: the control plane around coding agents you already pay for somebody else to run.",
      sections: [
        {
          heading: "The thing I got wrong before I started",
          paragraphs: [
            "I went looking for a shootout. Six products, six agents, pick a winner. What I found instead is that **every one of these tools explicitly refuses to be the agent**. Five of them do not ship a model at all, and will not even proxy a model call on your behalf.",
            "Paradev says it in its README: \"Paradev is not a coding agent itself. You bring your own agent subscriptions and API keys, and Paradev does not proxy model calls.\" Herdr's README is blunter: it \"runs what you already run ... herdr doesn't wrap or replace them; it owns their terminals.\" T3 Code's own FAQ reaches for a restaurant metaphor: \"Chef = LLM. Kitchen = harness. T3 Code = the restaurant that lets you bring whatever kitchen you want.\" Superlogical's Rex goes even further and refuses to be an agent wrapper at all: its pitch is \"a terminal your agents and scripts can drive,\" backed by open escape sequences so there is \"no more screen scraping and fragile heuristics, just proper APIs.\"",
            "A commenter on Hacker News gave the category the name it deserves while talking about Herdr: *\"This is more like a harness for harnesses.\"* That is the whole story of this cohort. The interesting software in 2026 is not the agent. It is the thing that decides which agent runs where, on which branch, with whose permission, and who reads the diff afterward.",
            "Once you see it that way the lineup stops looking like competitors and starts looking like a census. So here is the census, with every open-source number pulled from the GitHub API on the day of writing rather than from anybody's marketing page.",
          ],
        },
        {
          heading: "The six, at a glance",
          paragraphs: [
            "Five of the six are open source. All six are free to run. Five of them launched or opened their repos in 2026, and three of those within seven weeks of each other in the spring, which is less a coincidence than a signal that everyone noticed the same gap at the same time.",
          ],
          table: {
            columns: ["Tool", "Source", "Stars", "License", "Created / launched", "Shape"],
            rows: [
              [
                "Orca",
                "[stablyai/orca](https://github.com/stablyai/orca)",
                "198,399",
                "MIT",
                "2026-03-17",
                "Electron desktop, mobile apps, CLI",
              ],
              [
                "T3 Code",
                "[pingdotgg/t3code](https://github.com/pingdotgg/t3code)",
                "106,380",
                "MIT",
                "2026-02-08",
                "Electron desktop, web, native mobile, CLI",
              ],
              [
                "Herdr",
                "[herdrdev/herdr](https://github.com/herdrdev/herdr)",
                "56,002",
                "Apache-2.0",
                "2026-03-27",
                "Rust TUI, GPU desktop app, native mobile over SSH",
              ],
              [
                "Paradev",
                "[ParadevAI/Paradev](https://github.com/ParadevAI/Paradev)",
                "17,575",
                "MIT (since 2026-11-04)",
                "2025-10-21",
                "Electron desktop, CLI, iOS, cloud workspaces",
              ],
              [
                "Kiro Crew",
                "[kirodotdev/KiroCrew](https://github.com/kirodotdev/KiroCrew)",
                "5,437",
                "Apache-2.0",
                "2026-07-16",
                "Gateway daemon, web dashboard, desktop, chat apps",
              ],
              [
                "Rex",
                "Closed source (built on [libghostty](https://github.com/ghostty-org/ghostty))",
                "—",
                "Proprietary (open protocols)",
                "2026-10-05 (GA 2026-12-03)",
                "Native macOS, Windows, iOS/iPadOS apps; persistent server, CLI",
              ],
            ],
            caption:
              "Star counts and metadata read from the GitHub REST API on 2026-12-20. Treat stars as a measure of attention, not quality: Orca earned ~198k of them in nine months, which is remarkable and worth a raised eyebrow rather than a conclusion. Rex is closed source with no public repo; Superlogical reported nearly 140,000 waitlist signups before opening it to everyone on 2026-12-03.",
          },
        },
        {
          heading: "What each one actually is",
          paragraphs: [
            "Rather than six clones of the same app, these tools occupy four distinct layers of abstraction—from a scriptable terminal multiplexer at the bottom up to a durable bot fleet at the top. Stripped of positioning, here is where each sits and what it actually builds.",
          ],
          diagram: {
            id: "control-plane-stack",
            caption:
              "Every tool sits above the coding agents you already run, but each draws the boundary at a different layer—explaining why Rex skips diff viewers while Kiro Crew ships an OS sandbox.",
          },
          bullets: [
            "**Orca** ([orca.dev](https://orca.dev/)), from YC-backed Stably AI, is a desktop shell that runs about 34 different agent CLIs in real git worktrees and hosts zero compute itself. Its pitch is *\"bring your own everything\"*: your subscription, your laptop or server, your tools—plus Slack, Linear, and GitHub bots and a mobile app so agents can be triggered from chat and reviewed on desktop later.",
            "**T3 Code** ([t3.codes](https://t3.codes/)), from Theo Browne's T3 Tools, is the same desktop-shell idea with the best taste in workflow details. It adds four explicit permission modes, mid-thread handoff from Claude to Codex, and a PR watcher that polls your pull request every two minutes and wakes the agent when CI goes red. There is no paid tier: *\"There's no way to pay us to use T3 Code.\"*",
            "**Herdr** ([herdr.dev](https://herdr.dev/)), a solo-founder project with a $6M Bessemer seed, drops one layer lower. Written in Rust, it owns the PTY (pseudo-terminal) under every agent CLI and infers each agent's lifecycle state (idle, working, blocked, done) without vendor integrations. That buys it a cross-vendor inbox across machines and an `agent.wait` primitive where one agent blocks until a sibling of another vendor needs a human.",
            "**Rex** ([superlogical.com/rex](https://www.superlogical.com/rex)), from Mitchell Hashimoto's Superlogical, drops one layer lower still. Built on `libghostty` with persistent client-server architecture across macOS, Windows, iOS/iPadOS, and Linux/FreeBSD over SSH and Tailscale, it is a programmable terminal multiplexer driven via CLI, Lua, and a built-in agent skill. Instead of inferring state from PTYs, it publishes open escape sequences—`OSC 7501` for program status and `OSC 7577` for safe restarts—and leaves worktrees, diffs, and models to whatever runs inside it.",
            "**Paradev** ([paradev.com](https://paradev.com/)), formerly Superset ($11.5M USV seed), is the most commercial and the most review-oriented. It has the strongest diff and pull request surface of the group—stacked PRs, a merge queue, and line-level diff annotations sent straight back to the agent—plus managed cloud sandboxes.",
            "**Kiro Crew** ([kiro.dev/crew](https://kiro.dev/crew/)), from AWS, is the odd one out and the most architecturally serious. Born as an internal Amazon side project called MeshClaw and open-sourced under Apache-2.0 with public engineering decision records, it centers on durable named \"bots\" with their own memory, goals, worktree branch, and check-ins rather than ephemeral sessions.",
          ],
        },
        {
          heading: "The feature matrix",
          paragraphs: [
            "The honest version of a comparison table is one where the columns expose the disagreements rather than the agreements. Five of the six manage parallel agents in git worktrees and ship some flavor of subagent fan-out; Rex deliberately skips both and hands your agents a scriptable multiplexer instead. All six can run work off your laptop, and several integrate with the **Agent Client Protocol (ACP)**—the JSON-RPC standard for clients to launch and drive headless agents. Here is where they actually part ways.",
          ],
          table: {
            columns: ["", "Orca", "T3 Code", "Herdr", "Rex", "Paradev", "Kiro Crew"],
            rows: [
              ["Agent CLIs driven", "~34", "~10 plus any ACP agent", "~25", "Any terminal CLI", "20+ plus custom", "6 over ACP"],
              ["Ships its own model", "No", "No", "No", "No", "No", "Yes, default Kiro CLI"],
              ["Price", "Free", "Free", "Free", "Free (no account)", "Free to $200/seat", "Needs a Kiro plan, $0 to $200"],
              ["Built-in worktrees", "Yes", "Yes", "Yes", "**No**, bring your own", "Yes", "Yes"],
              [
                "Remote machines",
                "Multi-server; installs remote Orca server",
                "Multi-server; SSH auto-bootstrap or `t3 serve`",
                "Multi-server; installs `herdr-core` server",
                "Multi-server; installs Rex Server (SSH, Tailscale)",
                "Cloud VMs; SSH host daemon via relay",
                "Remote gateway daemon over SSH tunnel",
              ],
              [
                "Agent-to-agent talk",
                "CLI mailbox & wake-ups (`orca orchestration`)",
                "ACP/adapter subagents & handoffs",
                "PTY socket bus (`agent.send`, `agent.wait`)",
                "CLI pane bus (`rex send`, `rex wait`)",
                "MCP server & CLI helpers",
                "ACP conductor delegation & ledger",
              ],
              [
                "Scheduled work & bots",
                "Cron automations; Slack, Linear, GitHub, Google bots",
                "Cron & webhooks; PR CI watcher",
                "Community cron extensions; no chat bots",
                "Lua hooks & OS cron; no chat bots",
                "Cloud cron & triggers; Slack & Linear bots",
                "**Built-in cron & durable bots** (Slack, Discord, Telegram)",
              ],
              ["OS-level sandbox", "No", "Delegated", "No, explicitly", "No", "Cloud only", "**Yes**, Seatbelt and namespaces"],
              ["Own permission layer", "Inherited", "**4 modes**", "None", "Resume trust rules only", "None", "**Per-bot grants**"],
              ["Diff and review UX", "Strong, line annotations", "Strong, per-turn files", "Absent in core", "Absent by design", "**Best, stacked PRs**", "Review agent, draft PR"],
              ["MCP", "Yes, per-bot", "Inverted, is a server", "**None found**", "CLI skill; docs MCP", "Inverted, is a server", "Yes, plus app SDK"],
              ["Native mobile", "iOS and Android", "iOS and Android", "iOS and Android (over SSH)", "iOS and iPadOS (Android planned)", "iOS companion", "Chat apps only"],
              ["Windows", "Yes", "Yes", "Yes", "Yes (app and server)", "**No**", "Yes"],
              ["Audit log", "No", "Activity log", "No", "Event stream only", "Enterprise tier", "**HMAC-chained**"],
              ["Open to outside PRs", "Yes", "Discussion first", "**No, auto-closed**", "**No**, closed source", "Yes, CLA", "Yes, public governance"],
            ],
            caption:
              "Compiled from each project's own docs, repo, and changelog in December 2026. Everything here moves fast enough that you should check before quoting it.",
          },
        },
        {
          heading: "Five axes that actually matter",
          paragraphs: [
            "If you are choosing, ignore the feature checklists and ask five questions.",
          ],
          subsections: [
            {
              heading: "1. Who owns the model bill?",
              paragraphs: [
                "Five of these tools refuse to resell you tokens, which structurally eliminates lock-in: your Claude Max or Codex subscription does the thinking, and the tool coordinates (Rex does not even ask for an account or collect telemetry).",
                "Kiro Crew inverts this on its default path. It is one of the most open codebases of the six and the most closed default inference path: its built-in Kiro CLI has no bring-your-own key, no Bedrock, and no OpenAI-compatible endpoint, with usage metered in credits against a Kiro plan. You can swap the harness to external adapters like Claude Code or Codex over ACP, though the native Kiro features live on Kiro's backend. Its own FAQ warns that *\"a big goal can use more of your Kiro plan than a single chat.\"* That is the real trade in this cohort, and it is not the one the marketing pages argue about.",
              ],
            },
            {
              heading: "2. What is the isolation boundary?",
              paragraphs: [
                "Almost everyone here answers *\"a git worktree,\"* and a git worktree is not a security boundary. It stops two agents editing the same file. It does nothing about an agent running `curl` against your credentials.",
                "Orca's security docs concede agents execute \"as your user\"; Herdr's are refreshingly explicit that its file API \"is not a security boundary.\" Rex makes the same trade at the terminal layer: processes run as your user on whichever host runs Rex Server, so real isolation comes from pointing it at a remote VM or sandbox over SSH or Tailscale. Only **Kiro Crew** ships an OS sandbox (macOS Seatbelt, Linux namespaces) with a posture of *\"failure is refusal, not degradation,\"* and only **Paradev** gives you a real sandbox out of the box by moving work to cloud VMs.",
              ],
              diagram: {
                id: "isolation-boundaries",
                caption:
                  "If you run agents with full access on a laptop holding production credentials, the gap between Column 1 and Columns 2–3 is the only row that matters.",
              },
              callout:
                "**Rex's restart guardrail:** While Rex doesn't sandbox running processes, its `OSC 7577` resume protocol authenticates restart reports with a per-PTY token and SHA-256 MAC and validates flags against local rules in `init.lua`—preventing a restarted agent from silently coming back with `--dangerously-skip-permissions`.",
            },
            {
              heading: "3. Where do the sessions actually run?",
              paragraphs: [
                "Once you move work off your laptop—onto a beefy Linux build box, a cloud dev VM, or simply somewhere that stays alive when you close the lid—the operational model splits into three patterns:",
              ],
              bullets: [
                "**Installed remote server (`Orca`, `Herdr`, `Rex`):** A single client connects to multiple remote hosts, each running a persistent daemon (`orca serve` / `orcad`, `herdr-core`, or Rex Server) that owns the PTYs and keeps sessions alive across disconnects.",
                "**Auto-bootstrapped SSH (`T3 Code`):** Connects over your existing `~/.ssh/config` and bootstraps its lightweight server automatically on first connect (or runs headless via `npx t3 serve`).",
                "**Cloud workspaces or single gateway (`Paradev`, `Kiro Crew`):** Paradev leans on managed cloud VMs plus an optional SSH host daemon via its relay, while Kiro Crew runs as a standalone remote gateway daemon you tunnel into over SSH rather than a multi-host session switcher.",
              ],
            },
            {
              heading: "4. Where does review happen?",
              paragraphs: [
                "This is the actual bottleneck and the best predictor of whether a tool will help you. **Paradev** and **T3 Code** treat the diff as the product. **Herdr** and **Rex** treat review as somebody else's job and ship none—coherent given they position themselves as a runtime and a terminal multiplexer, and a surprise if you expected an IDE.",
              ],
            },
            {
              heading: "5. How much autonomy can you revoke?",
              paragraphs: [
                "**T3 Code's** four permission modes and **Kiro Crew's** per-bot tool grants are the only first-party answers. **Paradev** delegates approval gating entirely to the wrapped agent, which means for a product whose headline is *\"Run an Army of Coding Agents,\"* there is no army-level guardrail. **Rex** stops at resume trust rules and IT device policies, leaving in-session approvals to whatever agent you launch.",
              ],
            },
          ],
          callout:
            "The pattern across all six: the orchestration problem is largely solved, and the governance problem is barely started. Five of six have no cost attribution per task, no spend caps, and no audit trail. Kiro Crew's conductor cannot break a goal's cost down by task, and says so in its own launch post.",
        },
        {
          heading: "Leaving the desk: scheduled work, bots, and your phone",
          paragraphs: [
            "Once your sessions live on a persistent server rather than inside a laptop window, two other features stop looking like gimmicks and start looking inevitable: letting agents wake up on their own, and answering them from your phone.",
          ],
          subsections: [
            {
              heading: "Scheduled work and chat bots",
              paragraphs: [
                "The cohort splits cleanly between platforms that run unattended workflows for you and terminal layers that refuse to become a scheduler:",
              ],
              bullets: [
                "**Orca:** Built-in scheduled automations (`orca automations`) alongside bots for Slack, Linear, GitHub, Jira, and Google Workspace, so a mention or schedule wakes an agent and posts back to the thread.",
                "**T3 Code:** Pairs cron-style schedules and webhooks with its CI PR watcher, letting a headless `t3 serve` box handle nightly chores or dependency bumps while your laptop is shut.",
                "**Paradev:** Runs scheduled and event-triggered automations inside isolated cloud workspaces and exposes a `@Paradev` Slack bot wired into Linear, GitHub, and Sentry.",
                "**Kiro Crew:** Goes furthest—durable named bots with cross-session memory, built-in cron schedules, and bi-directional Slack, Discord, and Telegram integration are the core abstraction, not an add-on.",
                "**Herdr & Rex (terminal-first boundary):** Herdr keeps scheduling out of its core binary (community extensions like `herdr-automations` and `herdr-cron` add timed runs with overlap guards) and ships no chat bots. Rex gives you Lua event hooks (`rex.on`) and a scriptable CLI (`rex run`, `rex wait`, `rex capture`) that pair cleanly with OS `cron` or systemd timers, and stops there.",
              ],
            },
            {
              heading: "Working with agents from your phone",
              paragraphs: [
                "Even well-scoped runs pause mid-task to ask a question or wait on a permission prompt. Five of the six now ship dedicated mobile clients so you can unblock them away from your desk:",
              ],
              bullets: [
                "**T3 Code (iOS & Android):** Pairs via T3 Connect or QR code to kick off runs, read diffs, inspect files, drop into a terminal, and approve tool calls.",
                "**Herdr (iOS & Android):** Connects directly over SSH to `herdr-core` with no relay, projecting active workspaces, agent status, and outputs onto a mobile UI.",
                "**Rex (iOS & iPadOS; Android planned):** Attaches over SSH or Tailscale to the exact same live panes running on your Mac or Linux server so you can answer a blocked Claude Code or Codex prompt on the move.",
                "**Orca & Paradev:** Orca pairs its desktop and remote servers with iOS and Android apps; Paradev offers an iOS companion alongside Slack.",
                "**Kiro Crew:** Skips a dedicated mobile app altogether in favor of chatting directly with your bots in Slack, Discord, or Telegram.",
              ],
            },
          ],
        },
        {
          heading: "Can your agents talk to each other?",
          paragraphs: [
            "A common assumption is that the Agent Client Protocol (ACP) lets a Claude Code session talk directly to a Codex or Antigravity session. It does not—ACP is a client-to-agent protocol, not a peer-to-peer bus. When sessions from different vendors talk to each other in this cohort, the control plane sits in the middle as a broker.",
          ],
          diagram: {
            id: "agent-communication",
            caption:
              "Three distinct mechanisms behind \"agent-to-agent talk\": raw pane injection (Rex), enveloped PTY bus with lifecycle waits (Herdr), and client-driven headless spawns (ACP).",
          },
          subsections: [
            {
              heading: "ACP brokers vs. local buses",
              paragraphs: [
                "**Kiro Crew** and **T3 Code** broker through ACP and provider adapters: Kiro Crew's conductor decomposes goals and delegates to ACP-attached workers over a shared work ledger, while T3 Code supports cross-provider subagent spawns and mid-thread handoffs between harnesses.",
                "The other four skip ACP for inter-agent talk and build a local bus instead. **Orca** ships a first-class orchestration mailbox (`orca orchestration send`, `reply`, `check`) where one vendor's session can wake another even across remote servers. **Herdr** exposes `agent.send`, `agent.read`, and `agent.wait` over its PTY socket bus; **Rex** hands agents `rex send`, `rex capture`, and `rex wait` over its multiplexer; and **Paradev** exposes an MCP server and CLI to spin up background helpers.",
              ],
            },
            {
              heading: "Hands-on test 1: Rex",
              paragraphs: [
                "I tested Rex's version by hand with Antigravity CLI open in one Rex session and Claude Code in another, asking Claude to message Antigravity *\"using ACP or something related.\"* Claude checked `rex api list` for ACP, found nothing, and fell back to doing what a human would do: discover the target pane, confirm it was idle, type the message, press Enter, and scrape the screen for Gemini's reply.",
              ],
              code: {
                title: "rex — cross-session message test",
                language: "sh",
                caption:
                  "Three commands for the actual round trip (`send`, `send-key`, `capture`), zero setup required.",
                text: [
                  "# 1. Check for ACP (none), then locate the idle Antigravity pane",
                  "rex api list",
                  "rex ls                                      # brave-summit  0be12f",
                  "rex block ls -s 0be12f                      # block: cd707d",
                  "rex capture -s 0be12f                       # confirm idle prompt",
                  "",
                  "# 2. Inject the message, press Enter, and scrape the reply",
                  "rex send -s 0be12f -b cd707d 'Hello from Claude in the \"claude\" Rex session!'",
                  "rex send-key -s 0be12f -b cd707d enter",
                  "rex capture -s 0be12f -b cd707d             # \"Hello Claude! Message received...\"",
                ].join("\n"),
              },
              callout:
                "**The cost of a terminal-level bus:** The message is raw keystrokes into someone else's prompt—no envelope, no sender identity, and no delivery receipt beyond scraping the screen afterward. If the target agent had been mid-task or waiting on a permission prompt, the same command would have typed straight into whatever had focus.",
            },
            {
              heading: "Hands-on test 2: Herdr",
              paragraphs: [
                "Next I ran the same experiment on Herdr, and the first lesson was topology. Claude walked `herdr session list`, `workspace list`, `tab list`, `pane list`, and `agent list`, and found one workspace, one shell pane, and zero agents. Antigravity was not missing—it was running under `herdr-core`, the separate persistent server that owns the PTYs, which speaks through its own CLI, `hc`. Claude only found it by tracing the `agy` process back to its parent. Two CLIs, two servers, and only one of them could see the agent is the kind of thing you only learn by trying it.",
                "Once pointed at `hc`, the round trip was three commands (`hc send`, `hc wait`, `hc read`), and Gemini replied *\"Hi. How can I help?\"* The upgrade over Rex is in the details: Herdr wrapped the payload in a sender envelope so Antigravity actually received `<hc from=\"t2\">hi</hc>`, and `hc wait` blocked on a real lifecycle transition (`status: done`, `turn: 1`) instead of a blind sleep. It is still keystrokes into a prompt, but it is **keystrokes with a return address**.",
                "As for ACP, neither `herdr` nor `hc` mentions it anywhere. Antigravity itself ships `agy acp`, a JSON-RPC stdio server, but it launches a fresh headless session and cannot attach to the live terminal already open on screen. That reinforces the architectural divide: ACP is how a client launches and drives an agent; the moment you want two live sessions to talk, you are back to a bus the control plane owns.",
              ],
              code: {
                title: "herdr / hc — cross-session message test",
                language: "sh",
                caption:
                  "The exact commands Claude ran in the Herdr test, in order. Block 1 came up empty; the agent only appeared once Claude switched to `hc`.",
                text: [
                  "# 1. Look for the agent through the herdr CLI (no agents found)",
                  "herdr status",
                  "herdr session list",
                  "herdr workspace list",
                  "herdr tab list",
                  "herdr pane list",
                  "herdr agent list",
                  "herdr api snapshot",
                  "",
                  "# 2. Find the real agy process and trace it to herdr-core",
                  "ps aux | grep -i '[a]gy'",
                  "ps -o pid,ppid,tty,command -p <agy-pid>   # parent: herdr-core hold",
                  "",
                  "# 3. List herdr-core terminals and inspect the Antigravity one",
                  "hc ls --table",
                  "hc get t1",
                  "",
                  "# 4. Send the message, wait for the turn to finish, read the reply",
                  "hc send t1 \"hi\"",
                  "hc wait t1",
                  "hc read t1",
                  "",
                  "# 5. Check for ACP",
                  "herdr api schema | grep -i acp           # nothing",
                  "agy --help | grep -i acp                 # acp: start the ACP stdio server",
                  "agy acp --help",
                ].join("\n"),
              },
            },
          ],
        },
        {
          heading: "The number nobody wants on the landing page",
          paragraphs: [
            "Paradev's marketing says *\"Run 100+ coding agents in parallel.\"* Buried in a Hacker News thread, one of its own team members gave the real figure: *\"For bug fixes and quick changes I can definitely get to 5-7 in parallel, but for real work I can only do 2-3 agents in parallel. Human review still remains the eventual bottleneck.\"*",
            "That is the most useful sentence I read in two days of research, and it came from a vendor arguing against their own headline. The best framing of why came from another commenter in the same thread: *\"The real bottleneck isn't human review per se, it's unstructured review. Parallel agents only make sense if each worktree has a tight contract: scoped task, invariant tests, and a diff small enough to audit quickly. Without that, you're just converting 'typing time' into 'reading time,' which is usually worse.\"*",
          ],
          diagram: {
            id: "review-bottleneck",
            caption:
              "Raw fan-out scales diff generation faster than human comprehension; tight contracts and verification gates keep the final diff small enough to audit.",
          },
          subsections: [
            {
              heading: "Contracts beat fan-out",
              paragraphs: [
                "Read the category through that lens and the rankings shift. Tools that invest in contracts and verification are solving the real problem. **Kiro Crew's conductor** is the clearest example: it has no file-editing tool at all, because the team found that every turn the conductor spent fixing code made its checking worse. Workers report structured status with evidence links, and an `accept_eval` gate checks that evidence against the task's completion condition before anything is marked done. Three failures and the task is closed as rejected.",
                "Meanwhile tools that invest only in fan-out are selling you a faster way to generate work you cannot inspect.",
              ],
            },
          ],
        },
        {
          heading: "What this cohort has already cost its own category",
          paragraphs: [
            "Three pieces of context explain the timing. **Conductor, the tool that defined this niche, was acquired by Meta** and announced it was winding down on 2026-11-04. Within a day, Orca, Paradev, and others had shipped migration guides that import Conductor worktrees directly, and their founders were in the Hacker News thread pitching the refugees. Paradev relicensed from Elastic License 2.0 to MIT the same day, though no source states the two events are connected.",
            "The second is naming churn worth knowing if you search for any of this: **Paradev was called Superset until 2026-10-26**, and `superset.sh` still redirects to paradev.com. If you find a comparison that pits Orca against \"superset.sh,\" it is comparing Orca to Paradev.",
            "The third is pressure coming from underneath the category rather than beside it. **Mitchell Hashimoto announced Superlogical in July 2026**, opened Rex's beta in October, and removed the waitlist on 2026-12-03 after nearly 140,000 signups. If open escape sequences like `OSC 7501` and `OSC 7577` catch on across terminals and coding agents, a big slice of what standalone \"agent IDEs\" sell—session persistence, status badges, remote dev boxes, agent-to-agent pane control—gets absorbed straight back into the terminal.",
          ],
        },
        {
          heading: "Picking one",
          paragraphs: ["No winner, because they optimize for different fears."],
          bullets: [
            "You want the most momentum and the widest agent support, and you review diffs carefully yourself: **Orca**.",
            "You want the best-judged workflow details and the CI loop, and you trust Theo's taste: **T3 Code**.",
            "You live in a terminal, you want an open-source Rust binary rather than Electron, and you want an agent runtime with cross-vendor state detection: **Herdr**.",
            "You want a fast native terminal multiplexer that keeps sessions alive across laptop sleep, remote Linux boxes, and iOS—and you would rather compose agents with a CLI, Lua, and open escape sequences than move into an Electron shell: **Rex**.",
            "You care most about reviewing what the agents produced, you want stacked PRs, and you will pay for cloud isolation: **Paradev**.",
            "You need an actual sandbox, an audit log, and durable agents with memory, and you can live with metered Kiro credits on the default backend: **Kiro Crew**.",
            "You are not already running two or more agents in parallel: **none of the agent IDEs** (though Rex still earns its keep on its own as a `tmux` replacement). A Hacker News commenter's verdict on Herdr generalizes to the rest of the category: *\"if you don't do any agentic work, Herdr has 0 value vs. tmux.\"*",
          ],
        },
      ],
      sources: [
        { label: "Orca, orca.dev", url: "https://orca.dev/" },
        { label: "Orca on GitHub, stablyai/orca", url: "https://github.com/stablyai/orca" },
        { label: "T3 Code, t3.codes", url: "https://t3.codes/" },
        { label: "T3 Code on GitHub, pingdotgg/t3code", url: "https://github.com/pingdotgg/t3code" },
        { label: "Herdr, herdr.dev", url: "https://herdr.dev/" },
        { label: "Herdr on GitHub, herdrdev/herdr", url: "https://github.com/herdrdev/herdr" },
        {
          label: "Herdr: coding agents are becoming runtimes",
          url: "https://herdr.dev/blog/coding-agents-are-becoming-runtimes/",
        },
        { label: "Rex, superlogical.com/rex", url: "https://www.superlogical.com/rex" },
        { label: "Rex documentation", url: "https://www.superlogical.com/rex/docs" },
        {
          label: "Rex built-in agent skill",
          url: "https://www.superlogical.com/rex/docs/automate/agent-skill",
        },
        {
          label: "Rex Program Status Protocol (OSC 7501)",
          url: "https://www.superlogical.com/rex/docs/build/program-status",
        },
        {
          label: "Rex Program Resume Protocol (OSC 7577)",
          url: "https://www.superlogical.com/rex/docs/build/program-resume",
        },
        { label: "Paradev, paradev.com", url: "https://paradev.com/" },
        { label: "Paradev on GitHub, ParadevAI/Paradev", url: "https://github.com/ParadevAI/Paradev" },
        {
          label: "Superset is now Paradev",
          url: "https://paradev.com/blog/superset-is-now-paradev",
        },
        {
          label: "Launch HN: Superset (YC P26), with the parallelism debate",
          url: "https://news.ycombinator.com/item?id=48236770",
        },
        { label: "Kiro Crew", url: "https://kiro.dev/crew/" },
        { label: "Kiro Crew on GitHub, kirodotdev/KiroCrew", url: "https://github.com/kirodotdev/KiroCrew" },
        {
          label: "Introducing Kiro Crew",
          url: "https://kiro.dev/blog/introducing-kiro-crew/",
        },
        {
          label: "Kiro Crew conductor mode, on why the conductor cannot edit files",
          url: "https://kiro.dev/blog/conductor-mode/",
        },
        { label: "Kiro pricing and credit model", url: "https://kiro.dev/pricing/" },
      ],
    },
  },
];

const showDrafts = process.env.NODE_ENV !== "production";

export function getPosts(): Post[] {
  return POSTS.filter((post) => showDrafts || !post.draft).sort((a, b) =>
    b.date.localeCompare(a.date),
  );
}

export function getPost(slug: string): Post | undefined {
  return getPosts().find((post) => post.slug === slug);
}
