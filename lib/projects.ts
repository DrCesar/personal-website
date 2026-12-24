export interface Project {
  title: string;
  description: string;
  year: string;
  href?: string;
  githubHref?: string;
}

export const PROJECTS: Project[] = [
  {
    title: "Custom-Built ClaudeCode: jjharness",
    description:
      "A TUI agent harness written in Rust, bundling an iocraft frontend and ACP backend for OpenAI, Anthropic, Google, and OpenRouter.",
    year: "2026",
    href: "/projects/jjharness",
    githubHref: "https://github.com/josuejacobs/jjharness",
  },
  {
    title: "Agentic Sidebar",
    description:
      "A tmux and Zellij sidebar that shows which AI coding agent needs you right now and jumps you to it. Rust, used internally at Amazon.",
    year: "2026",
  },
  {
    title: "Team Agent Platform",
    description:
      "A shared repository of agents and skills that became my org's common home for agentic development.",
    year: "2025",
  },
];
