"use client";

import { useEffect, useRef } from "react";

/** Fixed top reading progress bar tracking scroll progress through the post's <article>. */
export default function ReadingProgress() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    const article = document.querySelector("article");
    if (!bar || !article) return;

    let frameId = 0;

    const update = () => {
      frameId = 0;
      const rect = article.getBoundingClientRect();
      const articleTop = rect.top + window.scrollY;
      const readableHeight = article.offsetHeight - window.innerHeight;

      if (readableHeight <= 0) {
        bar.style.width = "100%";
        return;
      }

      const progress = ((window.scrollY - articleTop) / readableHeight) * 100;
      const clamped = Math.min(Math.max(progress, 0), 100);
      bar.style.width = `${clamped}%`;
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
