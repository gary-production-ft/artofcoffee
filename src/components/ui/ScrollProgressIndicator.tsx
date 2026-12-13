"use client";

import React, { useEffect, useRef } from "react";
import { CHAPTERS } from "@/lib/chapters";
import { useScrollDirector } from "@/context/ScrollDirectorContext";

/**
 * Thin vertical scroll-progress indicator with chapter numbers (01–08).
 * Updates progress hairline via direct DOM ref — zero React re-renders during scroll.
 */
export function ScrollProgressIndicator() {
  const { subscribeProgress, sceneIndex, scrollToChapter } = useScrollDirector();
  const fillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return subscribeProgress((_, storyP) => {
      if (fillRef.current) {
        fillRef.current.style.transform = `scaleY(${Math.max(0.04, storyP)})`;
      }
    });
  }, [subscribeProgress]);

  return (
    <aside
      aria-label="Chapter progress"
      className="fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-3 md:flex lg:right-8"
    >
      <div className="mb-1 flex items-center gap-2">
        <span className="font-display text-lg font-light italic text-copper">
          {CHAPTERS[sceneIndex]?.numeral ?? "01"}
        </span>
        <span className="label-editorial text-[10px] text-taupe">/ 08</span>
      </div>

      <div className="relative flex flex-col items-end gap-2.5 pr-3">
        <div
          aria-hidden="true"
          className="absolute bottom-1 right-0 top-1 w-px bg-walnut/65"
        />
        <div
          ref={fillRef}
          aria-hidden="true"
          className="absolute right-0 top-1 w-px origin-top bg-copper will-change-transform"
          style={{
            height: "calc(100% - 8px)",
            transform: "scaleY(0.04)",
          }}
        />

        {CHAPTERS.map((chapter) => {
          const isActive = chapter.index === sceneIndex;
          return (
            <button
              key={chapter.id}
              type="button"
              data-cursor="interactive"
              onClick={() => scrollToChapter(chapter.index)}
              aria-label={`Jump to chapter ${chapter.numeral}: ${chapter.label}`}
              aria-current={isActive ? "step" : undefined}
              className="group flex min-h-[24px] items-center gap-2.5 py-0.5 text-right focus-visible:outline-none"
            >
              <span
                className={`label-editorial text-[9px] transition-all duration-300 ${
                  isActive
                    ? "translate-x-0 text-cream opacity-100"
                    : "translate-x-1 text-taupe opacity-0 group-hover:translate-x-0 group-hover:opacity-85"
                }`}
              >
                {chapter.label}
              </span>
              <span
                className={`font-display text-xs tracking-wider transition-colors duration-300 ${
                  isActive
                    ? "text-copper"
                    : "text-taupe/70 group-hover:text-oat"
                }`}
              >
                {chapter.numeral}
              </span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
