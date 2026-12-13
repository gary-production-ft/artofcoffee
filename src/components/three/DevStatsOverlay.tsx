"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import type { QualityTier } from "@/lib/qualityConfig";

export interface LiveStatsSnapshot {
  fps: number;
  frameTimeMs: number;
  p95Ms: number;
  calls: number;
  triangles: number;
  textures: number;
  geometries: number;
}

const DEFAULT_STATS: LiveStatsSnapshot = {
  fps: 60,
  frameTimeMs: 16.7,
  p95Ms: 16.7,
  calls: 0,
  triangles: 0,
  textures: 0,
  geometries: 0,
};

/**
 * Inside-Canvas telemetry collector.
 * Measures real frame times, p95 frame time, draw calls, triangles, and GPU memory.
 * Triggers `onLowFps` if FPS stays below 50 for 2 consecutive seconds.
 */
export function CanvasStatsCollector({
  onUpdate,
  onLowFps,
}: {
  onUpdate?: (stats: LiveStatsSnapshot) => void;
  onLowFps?: () => void;
}) {
  const { gl } = useThree();
  const framesRef = useRef<number[]>([]);
  const lastTimeRef = useRef<number>(0);
  const lastReportRef = useRef<number>(0);
  const lowFpsSecondsRef = useRef<number>(0);

  useFrame(() => {
    const now = performance.now();
    if (lastTimeRef.current === 0) {
      lastTimeRef.current = now;
      lastReportRef.current = now;
      return;
    }

    const dt = now - lastTimeRef.current;
    lastTimeRef.current = now;

    if (dt > 0 && dt < 500) {
      framesRef.current.push(dt);
      if (framesRef.current.length > 120) {
        framesRef.current.shift();
      }
    }

    if (now - lastReportRef.current >= 500 && framesRef.current.length > 5) {
      const elapsedSec = (now - lastReportRef.current) / 1000;
      lastReportRef.current = now;

      const sorted = [...framesRef.current].sort((a, b) => a - b);
      const avgMs = sorted.reduce((sum, v) => sum + v, 0) / sorted.length;
      const p95Ms =
        sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))];
      const fps = Math.round(1000 / Math.max(1, avgMs));

      if (fps < 50) {
        lowFpsSecondsRef.current += elapsedSec;
        if (lowFpsSecondsRef.current >= 2.0) {
          lowFpsSecondsRef.current = 0;
          onLowFps?.();
        }
      } else {
        lowFpsSecondsRef.current = 0;
      }

      onUpdate?.({
        fps,
        frameTimeMs: Number(avgMs.toFixed(1)),
        p95Ms: Number(p95Ms.toFixed(1)),
        calls: gl.info.render.calls,
        triangles: gl.info.render.triangles,
        textures: gl.info.memory.textures,
        geometries: gl.info.memory.geometries,
      });
    }
  });

  return null;
}

const emptySubscribe = () => () => {};
function getStatsVisibleSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return (
    process.env.NODE_ENV === "development" ||
    window.location.search.includes("stats=1")
  );
}

/**
 * Dev-only HUD overlay showing FPS, frame time, draw calls, triangles, and GPU memory.
 */
export function DevStatsOverlay({
  statsRef,
  qualityTier,
}: {
  statsRef: React.MutableRefObject<LiveStatsSnapshot>;
  qualityTier: QualityTier;
}) {
  const visible = useSyncExternalStore(
    emptySubscribe,
    getStatsVisibleSnapshot,
    () => false
  );
  const [snap, setSnap] = useState<LiveStatsSnapshot>(DEFAULT_STATS);

  useEffect(() => {
    if (!visible) return;
    const id = window.setInterval(() => {
      setSnap({ ...statsRef.current });
    }, 500);
    return () => window.clearInterval(id);
  }, [visible, statsRef]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed bottom-3 left-3 z-50 border border-copper/35 bg-obsidian/90 px-3 py-2 font-mono text-[10px] leading-relaxed text-oat"
    >
      <div className="flex items-center gap-3">
        <span className="text-copper">TIER: {qualityTier.toUpperCase()}</span>
        <span>FPS: {snap.fps}</span>
        <span>AVG: {snap.frameTimeMs}ms</span>
        <span>P95: {snap.p95Ms}ms</span>
      </div>
      <div className="flex items-center gap-3 text-taupe">
        <span>CALLS: {snap.calls}</span>
        <span>TRIS: {snap.triangles}</span>
        <span>TEX: {snap.textures}</span>
        <span>GEO: {snap.geometries}</span>
      </div>
    </div>
  );
}
