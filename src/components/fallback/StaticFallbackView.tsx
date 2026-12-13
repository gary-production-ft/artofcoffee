"use client";

import React from "react";
import { CHAPTERS } from "@/lib/chapters";
import { useScrollDirector } from "@/context/ScrollDirectorContext";

/**
 * Static, high-contrast, fully readable fallback rendered when WebGL is unavailable
 * or when the user has enabled prefers-reduced-motion.
 * Displays all 5 chapters (01–05) as elegant static editorial poster frames.
 */
export function StaticFallbackView() {
  const { scrollToChapter } = useScrollDirector();

  return (
    <div className="relative z-10 bg-obsidian text-cream">
      {CHAPTERS.map((chapter) => {
        const isHero = chapter.index === 0;
        const isFinal = chapter.index === 7;
        const italicWord = chapter.headlineItalicWord ?? "";
        const bottomBefore = italicWord
          ? chapter.headlineBottom.replace(italicWord, "")
          : chapter.headlineBottom;

        return (
          <section
            key={chapter.id}
            id={`chapter-${chapter.id}`}
            aria-label={`Chapter ${chapter.numeral}: ${chapter.label}`}
            className={`relative flex flex-col justify-between px-5 py-20 md:px-12 ${
              isHero ? "min-h-[100dvh] pt-28" : "border-t border-copper/15 py-24"
            }`}
          >
            <div className="mx-auto flex w-full max-w-[1440px] items-center gap-4">
              <span className="numeral-outlined text-5xl italic">
                {chapter.numeral}
              </span>
              <span aria-hidden="true" className="h-px w-12 bg-copper/50" />
              <span className="label-editorial text-oat">{chapter.label}</span>
            </div>

            <div className="mx-auto my-auto w-full max-w-[1440px] py-10">
              {isHero ? (
                <h1 className="max-w-5xl font-display text-[clamp(3rem,9vw,8.5rem)] font-light leading-[0.92] tracking-[-0.025em] text-cream">
                  {chapter.headlineTop}
                  <br />
                  {bottomBefore}
                  <em className="font-light italic text-copper">
                    {italicWord}
                  </em>
                </h1>
              ) : (
                <h2 className="max-w-5xl font-display text-[clamp(2.6rem,7.5vw,6.8rem)] font-light leading-[0.94] tracking-[-0.02em] text-cream">
                  {chapter.headlineTop}
                  <br />
                  {bottomBefore}
                  <em className="font-light italic text-copper">
                    {italicWord}
                  </em>
                </h2>
              )}

              <p className="mt-5 max-w-md text-base font-light leading-relaxed text-oat/90">
                {chapter.caption}
              </p>

              {isFinal && (
                <div className="mt-8 border-t border-copper/25 pt-5">
                  <p className="font-display text-2xl font-light tracking-[0.14em] uppercase text-cream">
                    The Art of Coffee
                  </p>
                  <p className="mt-1 label-editorial text-[10px] text-copper">
                    From bean to bliss, a world within every cup.
                  </p>
                </div>
              )}
            </div>

            {isHero && (
              <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between border-t border-copper/20 pt-5">
                <button
                  type="button"
                  onClick={() => scrollToChapter(1)}
                  className="min-h-[48px] label-editorial text-copper hover:text-cream"
                >
                  Explore Story ↓
                </button>
                <span className="label-editorial text-[10px] text-taupe">
                  Static Poster View
                </span>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
