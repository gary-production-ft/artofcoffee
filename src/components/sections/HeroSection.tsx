"use client";

import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useScrollDirector } from "@/context/ScrollDirectorContext";
import { EDITORIAL_EASE } from "@/lib/qualityConfig";

function MaskRevealLine({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const { isSceneReady, isReducedMotion } = useScrollDirector();

  if (isReducedMotion) {
    return <span className={`block ${className}`}>{children}</span>;
  }

  return (
    <span className={`block overflow-hidden ${className}`}>
      <motion.span
        className="block"
        initial={{ y: "108%", opacity: 0.01 }}
        animate={
          isSceneReady ? { y: "0%", opacity: 1 } : { y: "108%", opacity: 0.01 }
        }
        transition={{
          duration: 0.9,
          delay,
          ease: EDITORIAL_EASE,
        }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/**
 * Scene 01 "Awakening" — Foreground editorial hero over the persistent 3D canvas.
 * Direct DOM ref opacity fade (zero React re-renders on scroll).
 */
export function HeroSection() {
  const { subscribeProgress, scrollToChapter, isSceneReady, isReducedMotion } =
    useScrollDirector();
  const stickyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return subscribeProgress((_, storyP) => {
      if (!stickyRef.current) return;
      const fade = Math.max(0, 1 - Math.max(0, storyP - 0.06) / 0.08);
      stickyRef.current.style.opacity = String(fade);
      stickyRef.current.style.pointerEvents = fade > 0.1 ? "auto" : "none";
    });
  }, [subscribeProgress]);

  return (
    <section
      id="chapter-awakening"
      aria-label="Chapter 01: Awakening"
      className="relative z-10 min-h-[160svh]"
    >
      <div
        ref={stickyRef}
        className="sticky top-0 flex h-[100svh] flex-col justify-between bg-gradient-to-t from-obsidian/80 via-obsidian/25 to-transparent px-5 pb-8 pt-24 md:bg-none md:px-12 md:pb-12 md:pt-32"
        style={{ paddingBottom: "max(2rem, env(safe-area-inset-bottom))" }}
      >
        <div className="mx-auto flex w-full max-w-[1440px] items-center gap-4">
          <span className="font-display text-3xl font-light italic text-copper/85 md:text-4xl">
            01
          </span>
          <span aria-hidden="true" className="h-px w-12 bg-copper/45" />
          <span className="label-editorial text-oat/85">Awakening</span>
        </div>

        <div className="mx-auto my-auto w-full max-w-[1440px] py-6">
          <h1 className="max-w-4xl font-display text-[clamp(2.5rem,7.2vw,6.8rem)] font-light leading-[0.94] tracking-[-0.02em] text-cream">
            <MaskRevealLine delay={0.1}>EVERY GREAT</MaskRevealLine>
            <MaskRevealLine delay={0.2}>
              CUP BEGINS{" "}
              <em className="font-light italic text-oat">SOMEWHERE.</em>
            </MaskRevealLine>
          </h1>

          <motion.div
            initial={isReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={
              isSceneReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }
            }
            transition={{ duration: 0.85, delay: 0.36, ease: EDITORIAL_EASE }}
            className="mt-6 flex max-w-xl flex-col gap-4 sm:flex-row sm:items-center"
          >
            <span
              aria-hidden="true"
              className="hidden h-px w-10 shrink-0 bg-copper/65 sm:block"
            />
            <p className="text-base font-light leading-relaxed tracking-wide text-oat/95">
              From bean to bliss — a world within every cup.
            </p>
          </motion.div>
        </div>

        <div className="mx-auto flex w-full max-w-[1440px] items-end justify-between">
          <button
            type="button"
            data-cursor="interactive"
            onClick={() => scrollToChapter(1)}
            className="group inline-flex min-h-[48px] items-center gap-4 text-left focus-visible:outline-none"
          >
            <span
              aria-hidden="true"
              className="relative block h-10 w-px overflow-hidden bg-walnut/70"
            >
              <span className="animate-scroll-cue absolute inset-0 bg-copper" />
            </span>
            <span className="label-editorial text-[10px] text-oat/80 transition-colors duration-300 group-hover:text-cream">
              Scroll to begin
            </span>
          </button>

          <span className="hidden label-editorial text-[10px] text-taupe sm:inline">
            Single Origin · Small Batch
          </span>
        </div>
      </div>
    </section>
  );
}
