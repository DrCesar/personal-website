"use client";

import Image from "next/image";
import { useState } from "react";

export interface ScreenshotItem {
  src: string;
  alt: string;
  label: string;
  caption: string;
  width: number;
  height: number;
}

export default function ScreenshotCarousel({
  items,
}: {
  items: ScreenshotItem[];
}) {
  const [index, setIndex] = useState(0);

  if (items.length === 0) return null;

  const active = items[index] ?? items[0];
  const prev = () => setIndex((i) => (i - 1 + items.length) % items.length);
  const next = () => setIndex((i) => (i + 1) % items.length);

  return (
    <figure className="flex flex-col gap-2.5 lg:-mx-14 xl:-mx-24">
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Project screenshots"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") prev();
          if (e.key === "ArrowRight") next();
        }}
        className="overflow-hidden rounded-xl border border-border bg-neutral-50/70 shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-foreground/30 dark:bg-white/[0.02]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/80 bg-neutral-100/70 px-3 py-2 dark:bg-white/[0.03]">
          <div className="flex flex-wrap items-center gap-1" role="tablist">
            {items.map((item, i) => {
              const selected = i === index;
              return (
                <button
                  key={item.src}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setIndex(i)}
                  className={`rounded-md px-2.5 py-1 font-mono text-xs transition-colors ${
                    selected
                      ? "bg-background font-medium text-foreground shadow-sm ring-1 ring-border"
                      : "text-muted hover:text-foreground"
                  }`}
                >
                  {i + 1}. {item.label}
                </button>
              );
            })}
          </div>

          {items.length > 1 && (
            <div className="flex items-center gap-1">
              <span className="mr-1 font-mono text-[11px] tabular-nums text-muted">
                {index + 1} / {items.length}
              </span>
              <button
                type="button"
                onClick={prev}
                aria-label="Previous screenshot"
                className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border/70 bg-background text-muted transition-colors hover:text-foreground"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next screenshot"
                className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border/70 bg-background text-muted transition-colors hover:text-foreground"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>
            </div>
          )}
        </div>

        <div className="relative aspect-[2030/1116] w-full bg-[#0a0a0a]">
          <Image
            key={active.src}
            src={active.src}
            alt={active.alt}
            width={active.width}
            height={active.height}
            priority={index === 0}
            sizes="(min-width: 1280px) 832px, (min-width: 1024px) 752px, 100vw"
            className="h-full w-full object-contain"
          />
        </div>
      </div>

      <figcaption className="text-sm leading-relaxed text-muted">
        {active.caption}
      </figcaption>
    </figure>
  );
}
