"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useScrollDirector } from "@/context/ScrollDirectorContext";
import { EDITORIAL_EASE } from "@/lib/qualityConfig";

/**
 * Progress-aware cinematic loader with immediate editorial poster (never blank).
 * Waits for shader compilation & first frame decode, then fades smoothly.
 */
export function CinematicLoader() {
  const { isSceneReady, loaderProgress, isReducedMotion, isWebGLSupported } =
    useScrollDirector();
  const [minBeatDone, setMinBeatDone] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (isReducedMotion || !isWebGLSupported) return;
    const timer = window.setTimeout(() => setMinBeatDone(true), 600);
    return () => window.clearTimeout(timer);
  }, [isReducedMotion, isWebGLSupported]);

  useEffect(() => {
    if (isSceneReady && minBeatDone) {
      const fadeTimer = window.setTimeout(() => setDismissed(true), 140);
      return () => window.clearTimeout(fadeTimer);
    }
  }, [isSceneReady, minBeatDone]);

  const shouldShow = !dismissed && !isReducedMotion && isWebGLSupported;

  return (
    <AnimatePresence>
      {shouldShow && (
        <motion.div
          role="status"
          aria-live="polite"
          aria-label="Loading The Art of Coffee"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.75, ease: EDITORIAL_EASE }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-obsidian px-6 text-center"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 50% 48%, rgba(107,63,42,0.22) 0%, rgba(23,20,17,0.98) 70%)",
            }}
          />

          <div className="relative z-10 flex max-w-md flex-col items-center">
            <span className="numeral-outlined text-6xl italic">01</span>

            <p className="mt-4 label-editorial text-oat/85">
              The Art of Coffee
            </p>

            <h2 className="mt-3 font-display text-2xl font-light tracking-wide text-cream md:text-3xl">
              From bean to bliss, a world within every cup.
            </h2>

            <div className="mt-8 h-px w-48 overflow-hidden bg-walnut/60">
              <motion.div
                className="h-full bg-copper"
                initial={{ width: "15%" }}
                animate={{ width: `${loaderProgress}%` }}
                transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
              />
            </div>

            <span className="mt-3 label-editorial text-[10px] text-taupe">
              {isSceneReady ? "Ready" : `Warming Scene · ${loaderProgress}%`}
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
