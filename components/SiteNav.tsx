"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import SocialIcon from "@/components/SocialIcon";
import ThemeToggle from "@/components/ThemeToggle";
import { SITE } from "@/lib/site";

interface NavItem {
  href: string;
  label: string;
  match: (pathname: string) => boolean;
  icon: React.ReactNode;
}

const iconProps = {
  width: 18,
  height: 18,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

const NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    label: "Home",
    match: (p) => p === "/",
    icon: (
      <svg {...iconProps}>
        <path d="M3 10.5 12 3l9 7.5" />
        <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
      </svg>
    ),
  },
  {
    href: "/writing",
    label: "Writing",
    match: (p) => p === "/writing" || p.startsWith("/writing/"),
    icon: (
      <svg {...iconProps}>
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
      </svg>
    ),
  },
  {
    href: "/projects",
    label: "Projects",
    match: (p) => p === "/projects" || p.startsWith("/projects/"),
    icon: (
      <svg {...iconProps}>
        <path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z" />
      </svg>
    ),
  },
  {
    href: "/about",
    label: "About",
    match: (p) => p === "/about",
    icon: (
      <svg {...iconProps}>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 20c0-3.3 3.6-5.5 8-5.5s8 2.2 8 5.5" />
      </svg>
    ),
  },
];

function getBreadcrumb(pathname: string): { label: string; href: string } | null {
  if (pathname === "/writing" || pathname.startsWith("/writing/")) {
    return { label: "Writing", href: "/writing" };
  }
  if (pathname === "/about") {
    return { label: "About", href: "/about" };
  }
  if (pathname === "/projects") {
    return { label: "Projects", href: "/projects" };
  }
  const projectMatch = pathname.match(/^\/projects\/([^/]+)/);
  if (projectMatch) {
    const slug = projectMatch[1];
    return { label: slug, href: `/projects/${slug}` };
  }
  return null;
}

export default function SiteNav() {
  const pathname = usePathname() ?? "/";
  const [menuOpen, setMenuOpen] = useState(false);
  const breadcrumb = getBreadcrumb(pathname);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <>
      {/* Desktop floating left rail (inspired by paulstamatiou.com) */}
      <aside
        aria-label="Primary navigation"
        className="fixed left-[3vw] top-24 z-30 hidden lg:flex lg:flex-col lg:items-center"
      >
        <nav className="flex flex-col items-center gap-1 rounded-2xl border border-border/60 bg-foreground/[0.03] p-1.5 backdrop-blur-sm transition-colors duration-300 hover:bg-foreground/[0.05]">
          {NAV_ITEMS.map((item) => {
            const active = item.match(pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-label={item.label}
                aria-current={active ? "page" : undefined}
                className={`group relative flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${
                  active
                    ? "bg-background text-foreground shadow-sm ring-1 ring-border"
                    : "text-muted hover:text-foreground"
                }`}
              >
                <span className="transition-transform duration-200 group-hover:scale-105">
                  {item.icon}
                </span>
                <span className="pointer-events-none invisible absolute left-full ml-3 -translate-x-1 whitespace-nowrap rounded-full border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground opacity-0 shadow-sm transition-all duration-200 group-hover:visible group-hover:translate-x-0 group-hover:opacity-100">
                  {item.label}
                </span>
              </Link>
            );
          })}

          <div className="my-1 h-px w-5 bg-border" aria-hidden="true" />

          <div className="group relative flex h-10 w-10 items-center justify-center">
            <ThemeToggle className="h-10 w-10 rounded-xl" />
            <span className="pointer-events-none invisible absolute left-full ml-3 -translate-x-1 whitespace-nowrap rounded-full border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground opacity-0 shadow-sm transition-all duration-200 group-hover:visible group-hover:translate-x-0 group-hover:opacity-100">
              Theme
            </span>
          </div>
        </nav>
      </aside>

      {/* Mobile sticky top bar (inspired by brianlovin.com) */}
      <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between bg-background/95 px-3 backdrop-blur-sm lg:hidden">
        <div className="flex min-w-0 items-center gap-1">
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-foreground transition-colors hover:bg-foreground/[0.06]"
          >
            {menuOpen ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <path d="M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M5 8H19" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" />
                <path d="M5 16H19" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" />
              </svg>
            )}
          </button>

          <Link href="/" className="whitespace-nowrap p-2 font-medium text-foreground">
            {SITE.name}
          </Link>

          {breadcrumb && (
            <>
              <span className="font-medium text-muted/60" aria-hidden="true">
                /
              </span>
              <Link
                href={breadcrumb.href}
                className="truncate p-2 font-medium text-foreground"
              >
                {breadcrumb.label}
              </Link>
            </>
          )}
        </div>

        <ThemeToggle className="h-9 w-9 shrink-0 rounded-full hover:bg-foreground/[0.06]" />
      </header>

      {/* Mobile navigation drawer */}
      {menuOpen && (
        <div className="fixed inset-0 top-14 z-20 lg:hidden">
          <div
            className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
          />
          <nav
            aria-label="Mobile navigation"
            className="relative flex flex-col gap-1 border-b border-border bg-background px-4 py-4 shadow-sm"
          >
            {NAV_ITEMS.map((item) => {
              const active = item.match(pathname);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-foreground/[0.06] text-foreground"
                      : "text-muted hover:bg-foreground/[0.04] hover:text-foreground"
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              );
            })}

            <div className="my-2 h-px bg-border" />

            <div className="flex items-center gap-4 px-3 py-1">
              {SITE.links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-foreground"
                >
                  <SocialIcon name={link.icon} />
                  <span>{link.label}</span>
                </a>
              ))}
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
