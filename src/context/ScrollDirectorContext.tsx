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
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  CHAPTERS,
  ChapterDefinition,
  getChapterForProgress,
} from "@/lib/chapters";
import {
  QUALITY_TIERS,
  QualityTier,
  QualityTierSettings,
  selectInitialQualityTier,
  stepDownQualityTier,
} from "@/lib/qualityConfig";

gsap.registerPlugin(ScrollTrigger);

export type ProgressListener = (
  globalProgress: number,
  storyProgress: number
) => void;

interface ScrollDirectorContextValue {
  progressRef: React.MutableRefObject<number>;
  storyProgressRef: React.MutableRefObject<number>;
  subscribeProgress: (listener: ProgressListener) => () => void;
  sceneIndex: number;
  activeChapter: ChapterDefinition;
  isScrolled: boolean;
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
  const [loaderProgress, setLoaderProgress] = useState(20);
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
  const storyProgressRef = useRef(0);
  const listenersRef = useRef<Set<ProgressListener>>(new Set());
  const lenisRef = useRef<Lenis | null>(null);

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

  const updateScrollValues = useCallback((scrollY: number, limit: number) => {
    const globalP = limit > 0 ? Math.max(0, Math.min(1, scrollY / limit)) : 0;
    progressRef.current = globalP;

    const filmEl = document.getElementById("story-film-wrapper");
    let storyP = globalP;
    if (filmEl) {
      const filmHeight = Math.max(1, filmEl.offsetHeight - window.innerHeight);
      storyP = Math.max(0, Math.min(1, scrollY / filmHeight));
    }
    storyProgressRef.current = storyP;

    listenersRef.current.forEach((fn) => fn(globalP, storyP));

    const scrolledNow = scrollY > 40;
    setIsScrolled((prev) => (prev !== scrolledNow ? scrolledNow : prev));

    const chapter = getChapterForProgress(storyP);
    setSceneIndex((prev) => (prev !== chapter.index ? chapter.index : prev));
  }, []);

  // Unified clock: Lenis driven by gsap.ticker (zero React re-renders on scroll)
  useEffect(() => {
    if (isReducedMotion) {
      const handleNativeScroll = () => {
        const docHeight =
          document.documentElement.scrollHeight - window.innerHeight;
        updateScrollValues(window.scrollY, docHeight);
      };
      window.addEventListener("scroll", handleNativeScroll, { passive: true });
      handleNativeScroll();
      return () => window.removeEventListener("scroll", handleNativeScroll);
    }

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: false,
    });
    lenisRef.current = lenis;

    const handleLenisScroll = ({
      scroll,
      limit,
    }: {
      scroll: number;
      limit: number;
    }) => {
      ScrollTrigger.update();
      updateScrollValues(scroll, limit);
    };

    lenis.on("scroll", handleLenisScroll);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.off("scroll", handleLenisScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isReducedMotion, updateScrollValues]);

  const scrollToChapter = useCallback(
    (index: number) => {
      const chapter = CHAPTERS[index];
      if (!chapter) return;

      const el = document.getElementById(`chapter-${chapter.id}`);
      if (el) {
        if (lenisRef.current && !isReducedMotion) {
          lenisRef.current.scrollTo(el, { duration: 1.4 });
        } else {
          el.scrollIntoView({
            behavior: isReducedMotion ? "auto" : "smooth",
          });
        }
      }
    },
    [isReducedMotion]
  );

  const scrollToId = useCallback(
    (id: string) => {
      const el = document.getElementById(id);
      if (!el) return;
      if (lenisRef.current && !isReducedMotion) {
        lenisRef.current.scrollTo(el, { duration: 1.35 });
      } else {
        el.scrollIntoView({
          behavior: isReducedMotion ? "auto" : "smooth",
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
      storyProgressRef,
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
