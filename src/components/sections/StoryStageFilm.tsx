"use client";

import React from "react";
import { motion } from "framer-motion";
import { CHAPTERS, ChapterDefinition } from "@/lib/chapters";
import { EDITORIAL_EASE } from "@/lib/qualityConfig";
import { useScrollDirector } from "@/context/ScrollDirectorContext";
import { FrameSequence } from "@/components/media/FrameSequence";

function MaskLine({
  children,
  delay = 0,
  isTrigger = true,
  isReducedMotion = false,
}: {
  children: React.ReactNode;
  delay?: number;
  isTrigger?: boolean;
  isReducedMotion?: boolean;
}) {
  if (isReducedMotion) {
    return <span className="block">{children}</span>;
  }

  return (
    <span className="block overflow-hidden">
      <motion.span
        className="block"
        initial={{ y: "105%", opacity: 0.01 }}
        whileInView={isTrigger ? { y: "0%", opacity: 1 } : undefined}
        animate={isTrigger ? undefined : { y: "105%", opacity: 0.01 }}
        viewport={{ once: false, amount: 0.35 }}
        transition={{
          duration: 0.68,
          delay,
          ease: EDITORIAL_EASE,
        }}
      >
        {children}
      </motion.span>
    </span>
  );
}

function StageBlock({
  chapter,
  isActive,
  resolution,
  isReducedMotion,
  isSceneReady,
  onScrollNext,
}: {
  chapter: ChapterDefinition;
  isActive: boolean;
  resolution: "1080p" | "720p";
  isReducedMotion: boolean;
  isSceneReady: boolean;
  onScrollNext: () => void;
}) {
  const isHero = chapter.index === 0;
  const isRightAligned = chapter.index === 1;
  const isSequence = chapter.mode === "sequence";
  const isFinal = chapter.index === 4;

  const bottomBefore = chapter.headlineBottom.replace(chapter.italicWord, "");

  return (
    <section
      id={`chapter-${chapter.id}`}
      aria-label={`Chapter ${chapter.numeral}: ${chapter.label}`}
      className="story-stage relative flex min-h-[100dvh] flex-col justify-between overflow-hidden"
    >
      {/* Pre-rendered sequence backdrop for Chapters 03 & 04 */}
      {isSequence && (
        <div className="absolute inset-0 z-0">
          <FrameSequence
            sequenceId={
              chapter.index === 2 ? "grind-extract" : "latte-art"
            }
            basePath={
              chapter.index === 2
                ? "/sequences/grind-extract"
                : "/sequences/latte-art"
            }
            resolution={resolution}
            isActive={isActive}
            showSteam={chapter.index === 3}
            isReducedMotion={isReducedMotion}
          />
          {/* Warm vignette & mobile readability scrim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/90 via-obsidian/30 to-obsidian/45 md:via-transparent"
          />
        </div>
      )}

      {/* Warm studio radial glow behind 3D objects (Ch 01, 02, 05) */}
      {!isSequence && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              chapter.index === 1
                ? "radial-gradient(circle at 30% 48%, rgba(107,63,42,0.24) 0%, rgba(23,20,17,0) 60%)"
                : "radial-gradient(circle at 65% 48%, rgba(183,122,74,0.16) 0%, rgba(23,20,17,0) 58%)",
          }}
        />
      )}

      {/* Foreground Editorial Grid — interlocks cleanly over 3D/Sequence */}
      <div
        className="relative z-20 mx-auto flex min-h-[100dvh] w-full max-w-[1440px] flex-col justify-between px-5 pb-10 pt-24 md:px-12 md:pb-14 md:pt-28"
        style={{ paddingBottom: "max(2.5rem, env(safe-area-inset-bottom))" }}
      >
        {/* Top Row: Outlined Oversized Numeral + Copper Hairline */}
        <div
          className={`flex items-center gap-4 ${
            isRightAligned ? "md:justify-end" : ""
          }`}
        >
          <span className="numeral-outlined text-5xl leading-none md:text-7xl">
            {chapter.numeral}
          </span>
          <span aria-hidden="true" className="h-px w-12 bg-copper/60" />
          <span className="label-editorial text-oat/90">{chapter.label}</span>
        </div>

        {/* Center/Bottom Interlocking Giant Headline */}
        <div
          className={`mt-auto flex flex-col ${
            isRightAligned ? "md:items-end md:text-right" : "items-start"
          } pb-4 pt-40 md:my-auto md:py-0`}
        >
          {isHero ? (
            <h1 className="max-w-5xl font-display text-[clamp(3.35rem,10.2vw,10.5rem)] font-light leading-[0.89] tracking-[-0.025em] text-cream">
              <MaskLine
                delay={0.08}
                isTrigger={isSceneReady}
                isReducedMotion={isReducedMotion}
              >
                {chapter.headlineTop}
              </MaskLine>
              <MaskLine
                delay={0.14}
                isTrigger={isSceneReady}
                isReducedMotion={isReducedMotion}
              >
                {bottomBefore}
                <em className="font-light italic text-copper">
                  {chapter.italicWord}
                </em>
              </MaskLine>
            </h1>
          ) : (
            <h2 className="max-w-5xl font-display text-[clamp(3.1rem,9vw,9.2rem)] font-light leading-[0.9] tracking-[-0.025em] text-cream">
              <MaskLine delay={0.04} isReducedMotion={isReducedMotion}>
                {chapter.headlineTop}
              </MaskLine>
              <MaskLine delay={0.1} isReducedMotion={isReducedMotion}>
                {bottomBefore}
                <em className="font-light italic text-copper">
                  {chapter.italicWord}
                </em>
              </MaskLine>
            </h2>
          )}

          <p className="mt-5 max-w-[36ch] text-base font-light leading-relaxed text-oat/90 md:max-w-md">
            {chapter.caption}
          </p>

          {isFinal && (
            <div className="mt-7 border-t border-copper/35 pt-4">
              <p className="font-display text-xl font-light tracking-[0.14em] uppercase text-cream md:text-2xl">
                The Art of Coffee
              </p>
              <p className="mt-1 label-editorial text-[10px] text-copper">
                From bean to bliss, a world within every cup.
              </p>
            </div>
          )}
        </div>

        {/* Bottom Cue (Hero) */}
        <div className="flex items-end justify-between">
          {isHero ? (
            <button
              type="button"
              data-cursor="interactive"
              onClick={onScrollNext}
              className="group inline-flex min-h-[48px] items-center gap-4 text-left focus-visible:outline-none"
            >
              <span
                aria-hidden="true"
                className="relative block h-9 w-px overflow-hidden bg-walnut/70"
              >
                <span className="animate-scroll-cue absolute inset-0 bg-copper" />
              </span>
              <span className="label-editorial text-[10px] text-oat/85 transition-colors group-hover:text-cream">
                Scroll to explore
              </span>
            </button>
          ) : (
            <span className="label-editorial text-[10px] text-taupe">
              {chapter.numeral} / 05
            </span>
          )}

          <span className="hidden label-editorial text-[10px] text-taupe sm:inline">
            From Bean to Bliss
          </span>
        </div>
      </div>
    </section>
  );
}

export function StoryStageFilm() {
  const {
    sceneIndex,
    qualitySettings,
    isReducedMotion,
    isSceneReady,
    scrollToChapter,
  } = useScrollDirector();

  return (
    <div id="story-film-wrapper" className="relative z-20">
      {CHAPTERS.map((chapter) => (
        <StageBlock
          key={chapter.id}
          chapter={chapter}
          isActive={sceneIndex === chapter.index}
          resolution={qualitySettings.sequenceResolution}
          isReducedMotion={isReducedMotion}
          isSceneReady={isSceneReady}
          onScrollNext={() => scrollToChapter(1)}
        />
      ))}
    </div>
  );
}
