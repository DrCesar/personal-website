"use client";

import { useEffect, useRef } from "react";

/** Computes reading progress percentage (0..100) for a scrollable container. */
export function computeReadingProgress(
  scrollY: number,
  containerTop: number,
  containerHeight: number,
  viewportHeight: number,
): number {
  const readableHeight = containerHeight - viewportHeight;
  if (readableHeight <= 0) return 100;
  const progress = ((scrollY - containerTop) / readableHeight) * 100;
  return Math.min(Math.max(progress, 0), 100);
}

/** Fixed top reading progress bar tracking scroll progress through the page's <article> (or <main>). */
export default function ReadingProgress() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    const container =
      document.querySelector("article") ?? document.querySelector("main");
    if (!bar || !container) return;

    let frameId = 0;

    const update = () => {
      frameId = 0;
      const rect = container.getBoundingClientRect();
      const containerTop = rect.top + window.scrollY;
      const pct = computeReadingProgress(
        window.scrollY,
        containerTop,
        container.offsetHeight,
        window.innerHeight,
      );
      bar.style.width = `${pct}%`;
    };

    const scheduleUpdate = () => {
      if (!frameId) {
        frameId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, []);

  return (
    <div
      data-reading-progress
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] md:h-[5px]"
    >
      <div
        ref={barRef}
        className="h-full w-0 bg-foreground transition-[width] duration-75 ease-linear motion-reduce:transition-none"
      />
    </div>
  );
}
