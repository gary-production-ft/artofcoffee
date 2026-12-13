"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CHAPTERS, ChapterDefinition } from "@/lib/chapters";
import {
  QUALITY_TIERS,
  QualityTier,
  QualityTierSettings,
  stepDownQualityTier,
  selectInitialQualityTier,
} from "@/lib/qualityConfig";

gsap.registerPlugin(ScrollTrigger);

export type ProgressListener = (globalProgress: number) => void;

interface ScrollDirectorContextValue {
  /** Normalized scroll progress 0..1 (ref only — zero React re-renders on scroll) */
  progressRef: React.MutableRefObject<number>;
  subscribeProgress: (listener: ProgressListener) => () => void;
  /** Active chapter index (0..4) — updates only on chapter entry */
  sceneIndex: number;
  activeChapter: ChapterDefinition;
  /** True when user has scrolled past hero top */
  isScrolled: boolean;
  /** True when 3D canvas should be active (Chapters 01, 02, 05; paused during 03/04 & commercial sections) */
  is3DActiveRef: React.MutableRefObject<boolean>;
  isReducedMotion: boolean;
  isWebGLSupported: boolean;
  isPortrait: boolean;
  isTouchDevice: boolean;
  qualityTier: QualityTier;
  qualitySettings: QualityTierSettings;
  stepDownQuality: () => void;
  loaderProgress: number;
  setLoaderProgress: (pct: number) => void;
  isSceneReady: boolean;
  markSceneReady: () => void;
  scrollToChapter: (index: number) => void;
  scrollToId: (id: string) => void;
}

const ScrollDirectorContext = createContext<ScrollDirectorContextValue | null>(
  null
);

function detectWebGLSupport(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("experimental-webgl");
    return Boolean(gl);
  } catch {
    return false;
  }
}

function subscribeReducedMotion(callback: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function subscribeResize(callback: () => void) {
  window.addEventListener("resize", callback, { passive: true });
  return () => window.removeEventListener("resize", callback);
}

function getPortraitSnapshot() {
  if (typeof window === "undefined") return false;
  return window.innerHeight > window.innerWidth;
}

function getTouchSnapshot() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(pointer: coarse)").matches;
}

const emptySubscribe = () => () => {};
let cachedWebGLSupport: boolean | null = null;
function getWebGLSnapshot() {
  if (cachedWebGLSupport === null) {
    cachedWebGLSupport = detectWebGLSupport();
  }
  return cachedWebGLSupport;
}

export function ScrollDirectorProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const [loaderProgress, setLoaderProgress] = useState(15);
  const [sceneReadyState, setSceneReadyState] = useState(false);
  const [manualTierOverride, setManualTierOverride] =
    useState<QualityTier | null>(null);

  const isReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );
  const isWebGLSupported = useSyncExternalStore(
    emptySubscribe,
    getWebGLSnapshot,
    () => true
  );
  const isPortrait = useSyncExternalStore(
    subscribeResize,
    getPortraitSnapshot,
    () => false
  );
  const isTouchDevice = useSyncExternalStore(
    emptySubscribe,
    getTouchSnapshot,
    () => false
  );
  const autoTier = useSyncExternalStore<QualityTier>(
    subscribeResize,
    selectInitialQualityTier,
    () => "high"
  );

  const qualityTier = manualTierOverride ?? autoTier;
  const qualitySettings = QUALITY_TIERS[qualityTier];
  const isSceneReady = sceneReadyState || !isWebGLSupported || isReducedMotion;

  const progressRef = useRef(0);
  const is3DActiveRef = useRef(true);
  const listenersRef = useRef<Set<ProgressListener>>(new Set());

  const markSceneReady = useCallback(() => {
    setLoaderProgress(100);
    setSceneReadyState(true);
  }, []);

  const stepDownQuality = useCallback(() => {
    setManualTierOverride((prev) => {
      const current = prev ?? autoTier;
      return stepDownQualityTier(current);
    });
  }, [autoTier]);

  const subscribeProgress = useCallback((listener: ProgressListener) => {
    listenersRef.current.add(listener);
    return () => {
      listenersRef.current.delete(listener);
    };
  }, []);

  // Native scroll listener + GSAP ScrollTrigger chapter entry detection (zero scroll hijacking)
  useEffect(() => {
    gsap.ticker.lagSmoothing(0);

    const onScroll = () => {
      const scrollY = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const globalP =
        docHeight > 0 ? Math.max(0, Math.min(1, scrollY / docHeight)) : 0;
      progressRef.current = globalP;

      listenersRef.current.forEach((fn) => fn(globalP));

      const scrolledNow = scrollY > 40;
      setIsScrolled((prev) => (prev !== scrolledNow ? scrolledNow : prev));

      // Pause 3D Canvas automatically when scrolled past Chapter 05 into Menu/Café/Visit
      const menuEl = document.getElementById("section-menu");
      const past3D = menuEl
        ? menuEl.getBoundingClientRect().top <= window.innerHeight * 0.15
        : false;
      const mode = CHAPTERS[sceneIndex]?.mode;
      is3DActiveRef.current = !past3D && mode !== "sequence";
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // Chapter entry triggers
    const triggers: ScrollTrigger[] = [];
    CHAPTERS.forEach((ch) => {
      const el = document.getElementById(`chapter-${ch.id}`);
      if (!el) return;
      const st = ScrollTrigger.create({
        trigger: el,
        start: "top 55%",
        end: "bottom 45%",
        onEnter: () => {
          setSceneIndex(ch.index);
          is3DActiveRef.current = ch.mode !== "sequence";
        },
        onEnterBack: () => {
          setSceneIndex(ch.index);
          is3DActiveRef.current = ch.mode !== "sequence";
        },
      });
      triggers.push(st);
    });

    return () => {
      window.removeEventListener("scroll", onScroll);
      triggers.forEach((t) => t.kill());
    };
  }, [sceneIndex]);

  const scrollToChapter = useCallback(
    (index: number) => {
      const chapter = CHAPTERS[index];
      if (!chapter) return;
      const el = document.getElementById(`chapter-${chapter.id}`);
      if (el) {
        el.scrollIntoView({
          behavior: isReducedMotion ? "auto" : "smooth",
          block: "start",
        });
      }
    },
    [isReducedMotion]
  );

  const scrollToId = useCallback(
    (id: string) => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({
          behavior: isReducedMotion ? "auto" : "smooth",
          block: "start",
        });
      }
    },
    [isReducedMotion]
  );

  const activeChapter = useMemo(
    () => CHAPTERS[sceneIndex] ?? CHAPTERS[0],
    [sceneIndex]
  );

  const value = useMemo<ScrollDirectorContextValue>(
    () => ({
      progressRef,
      subscribeProgress,
      sceneIndex,
      activeChapter,
      isScrolled,
      is3DActiveRef,
      isReducedMotion,
      isWebGLSupported,
      isPortrait,
      isTouchDevice,
      qualityTier,
      qualitySettings,
      stepDownQuality,
      loaderProgress,
      setLoaderProgress,
      isSceneReady,
      markSceneReady,
      scrollToChapter,
      scrollToId,
    }),
    [
      subscribeProgress,
      sceneIndex,
      activeChapter,
      isScrolled,
      isReducedMotion,
      isWebGLSupported,
      isPortrait,
      isTouchDevice,
      qualityTier,
      qualitySettings,
      stepDownQuality,
      loaderProgress,
      isSceneReady,
      markSceneReady,
      scrollToChapter,
      scrollToId,
    ]
  );

  return (
    <ScrollDirectorContext.Provider value={value}>
      {children}
    </ScrollDirectorContext.Provider>
  );
}

export function useScrollDirector(): ScrollDirectorContextValue {
  const ctx = useContext(ScrollDirectorContext);
  if (!ctx) {
    throw new Error(
      "useScrollDirector must be used inside ScrollDirectorProvider"
    );
  }
  return ctx;
}
