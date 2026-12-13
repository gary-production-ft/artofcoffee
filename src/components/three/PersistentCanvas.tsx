"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Preload } from "@react-three/drei";
import {
  Bloom,
  EffectComposer,
  SMAA,
  Vignette,
} from "@react-three/postprocessing";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useScrollDirector } from "@/context/ScrollDirectorContext";
import { CHAPTERS, getSceneLocalProgress } from "@/lib/chapters";
import {
  CanvasStatsCollector,
  DevStatsOverlay,
  LiveStatsSnapshot,
} from "./DevStatsOverlay";
import { Scene01Awakening } from "./scenes/Scene01Awakening";
import { Scene02Origin } from "./scenes/Scene02Origin";
import { Scene03Selection } from "./scenes/Scene03Selection";
import { Scene04Roasting } from "./scenes/Scene04Roasting";
import { Scene05Grinding } from "./scenes/Scene05Grinding";
import { Scene06Extraction } from "./scenes/Scene06Extraction";
import { Scene07LatteArt } from "./scenes/Scene07LatteArt";
import { Scene08FinalCup } from "./scenes/Scene08FinalCup";

gsap.registerPlugin(ScrollTrigger);

const GRADE_STOPS = [
  new THREE.Color("#171411"),
  new THREE.Color("#191410"),
  new THREE.Color("#1D1510"),
  new THREE.Color("#241610"),
  new THREE.Color("#1E1511"),
  new THREE.Color("#211611"),
  new THREE.Color("#231712"),
  new THREE.Color("#1A1310"),
];

function UnifiedClockDriver({
  storyProgressRef,
  contextLost,
  onCompiled,
}: {
  storyProgressRef: React.MutableRefObject<number>;
  contextLost: boolean;
  onCompiled: () => void;
}) {
  const { invalidate, gl, scene, camera } = useThree();

  useEffect(() => {
    try {
      gl.compile(scene, camera);
    } catch {
      // Ignore partial compile notices
    }
    onCompiled();
  }, [gl, scene, camera, onCompiled]);

  useEffect(() => {
    const tick = () => {
      if (document.hidden || contextLost) return;
      if (storyProgressRef.current >= 1.02) return;
      invalidate();
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
    };
  }, [invalidate, storyProgressRef, contextLost]);

  return null;
}

function ScenePipeline({
  statsRef,
  contextLost,
}: {
  statsRef: React.MutableRefObject<LiveStatsSnapshot>;
  contextLost: boolean;
}) {
  const {
    storyProgressRef,
    sceneIndex,
    qualityTier,
    qualitySettings,
    isPortrait,
    stepDownQuality,
    setLoaderProgress,
    markSceneReady,
  } = useScrollDirector();

  const bgColorRef = useRef<THREE.Color>(null);
  const fogRef = useRef<THREE.Fog>(null);
  const localRefs = useRef<number[]>(CHAPTERS.map(() => 0));

  const p1 = useRef(0);
  const p2 = useRef(0);
  const p3 = useRef(0);
  const p4 = useRef(0);
  const p5 = useRef(0);
  const p6 = useRef(0);
  const p7 = useRef(0);

  const v1 = useRef(0);
  const v2 = useRef(0);
  const v3 = useRef(0);
  const v4 = useRef(0);
  const v5 = useRef(0);
  const v6 = useRef(0);
  const v7 = useRef(0);

  useEffect(() => {
    const triggers: ScrollTrigger[] = [];
    CHAPTERS.forEach((chapter) => {
      const el = document.getElementById(`chapter-${chapter.id}`);
      if (!el) return;
      const st = ScrollTrigger.create({
        trigger: el,
        start: "top bottom",
        end: "bottom top",
        scrub: true,
        onUpdate: (self) => {
          localRefs.current[chapter.index] = self.progress;
        },
      });
      triggers.push(st);
    });
    return () => {
      triggers.forEach((t) => t.kill());
    };
  }, []);

  useFrame((state) => {
    const storyP = storyProgressRef.current;

    const scaled = storyP * (GRADE_STOPS.length - 1);
    const idxA = Math.floor(scaled);
    const idxB = Math.min(GRADE_STOPS.length - 1, idxA + 1);
    const frac = scaled - idxA;

    if (bgColorRef.current) {
      bgColorRef.current.lerpColors(GRADE_STOPS[idxA], GRADE_STOPS[idxB], frac);
    }
    if (fogRef.current && bgColorRef.current) {
      fogRef.current.color.copy(bgColorRef.current);
    }

    if (storyP > 0.13) {
      const cam = state.camera as THREE.PerspectiveCamera;
      const targetFov = isPortrait ? 43 : 36;
      if (Math.abs(cam.fov - targetFov) > 0.1) {
        cam.fov = THREE.MathUtils.lerp(cam.fov, targetFov, 0.08);
        cam.updateProjectionMatrix();
      }
      const targetZ = isPortrait ? 5.35 : 4.6;
      const targetY = isPortrait ? 0.02 : 0.12;
      cam.position.x = THREE.MathUtils.lerp(cam.position.x, 0, 0.07);
      cam.position.y = THREE.MathUtils.lerp(cam.position.y, targetY, 0.07);
      cam.position.z = THREE.MathUtils.lerp(cam.position.z, targetZ, 0.07);
      cam.lookAt(0, isPortrait ? -0.1 : 0, 0);
    }

    for (let i = 1; i < CHAPTERS.length; i++) {
      const info = getSceneLocalProgress(storyP, i, 0.04);
      const combinedLocal =
        localRefs.current[i] > 0 ? localRefs.current[i] : info.local;

      if (i === 1) { p1.current = combinedLocal; v1.current = info.visibility; }
      if (i === 2) { p2.current = combinedLocal; v2.current = info.visibility; }
      if (i === 3) { p3.current = combinedLocal; v3.current = info.visibility; }
      if (i === 4) { p4.current = combinedLocal; v4.current = info.visibility; }
      if (i === 5) { p5.current = combinedLocal; v5.current = info.visibility; }
      if (i === 6) { p6.current = combinedLocal; v6.current = info.visibility; }
      if (i === 7) { p7.current = combinedLocal; v7.current = info.visibility; }
    }
  });

  // Mount ONLY current scene ± 1 for 60 FPS & minimal GPU memory
  const isMounted = (idx: number) => Math.abs(idx - sceneIndex) <= 1;
  const pp = qualitySettings.postprocessing;

  return (
    <>
      <UnifiedClockDriver
        storyProgressRef={storyProgressRef}
        contextLost={contextLost}
        onCompiled={() => {
          setLoaderProgress(92);
          markSceneReady();
        }}
      />
      <CanvasStatsCollector
        onUpdate={(s) => {
          statsRef.current = s;
        }}
        onLowFps={stepDownQuality}
      />

      <color ref={bgColorRef} attach="background" args={["#171411"]} />
      <fog ref={fogRef} attach="fog" args={["#171411", 6.5, 16]} />

      {isMounted(0) && (
        <Scene01Awakening
          progressRef={storyProgressRef}
          qualityTier={qualityTier}
          isPortrait={isPortrait}
          onFirstFrame={markSceneReady}
        />
      )}
      {isMounted(1) && (
        <Scene02Origin
          localProgressRef={p1}
          visibilityRef={v1}
          qualityTier={qualityTier}
        />
      )}
      {isMounted(2) && (
        <Scene03Selection
          localProgressRef={p2}
          visibilityRef={v2}
          qualityTier={qualityTier}
        />
      )}
      {isMounted(3) && (
        <Scene04Roasting
          localProgressRef={p3}
          visibilityRef={v3}
          qualityTier={qualityTier}
        />
      )}
      {isMounted(4) && (
        <Scene05Grinding
          localProgressRef={p4}
          visibilityRef={v4}
          qualityTier={qualityTier}
        />
      )}
      {isMounted(5) && (
        <Scene06Extraction
          localProgressRef={p5}
          visibilityRef={v5}
          qualityTier={qualityTier}
        />
      )}
      {isMounted(6) && (
        <Scene07LatteArt
          localProgressRef={p6}
          visibilityRef={v6}
          qualityTier={qualityTier}
        />
      )}
      {isMounted(7) && (
        <Scene08FinalCup
          localProgressRef={p7}
          visibilityRef={v7}
          qualityTier={qualityTier}
        />
      )}

      <Preload all />

      {/* Razor-sharp postprocessing: SMAA + subtle highlight Bloom + Vignette */}
      <EffectComposer multisampling={0}>
        {pp.smaa ? <SMAA /> : <></>}
        {pp.bloom ? (
          <Bloom
            mipmapBlur
            luminanceThreshold={0.84}
            luminanceSmoothing={0.2}
            intensity={pp.bloomIntensity}
          />
        ) : (
          <></>
        )}
        <Vignette eskil={false} offset={0.28} darkness={0.56} />
      </EffectComposer>
    </>
  );
}

export function PersistentCanvas() {
  const {
    isWebGLSupported,
    isReducedMotion,
    qualityTier,
    qualitySettings,
    isPortrait,
  } = useScrollDirector();

  const [contextLost, setContextLost] = useState(false);
  const statsRef = useRef<LiveStatsSnapshot>({
    fps: 60,
    frameTimeMs: 16.7,
    p95Ms: 16.7,
    calls: 0,
    triangles: 0,
    textures: 0,
    geometries: 0,
  });

  if (!isWebGLSupported || isReducedMotion) {
    return null;
  }

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 h-[100dvh] w-screen"
      >
        <Canvas
          frameloop="demand"
          dpr={qualitySettings.dpr}
          camera={{
            position: [0, 0.08, isPortrait ? 6.4 : 5.4],
            fov: isPortrait ? 43 : 36,
            near: 0.1,
            far: 40,
          }}
          gl={{
            antialias: false,
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            canvas.addEventListener(
              "webglcontextlost",
              (e) => {
                e.preventDefault();
                setContextLost(true);
              },
              false
            );
            canvas.addEventListener(
              "webglcontextrestored",
              () => {
                setContextLost(false);
              },
              false
            );
          }}
        >
          <Suspense fallback={null}>
            <ScenePipeline statsRef={statsRef} contextLost={contextLost} />
          </Suspense>
        </Canvas>
      </div>

      <DevStatsOverlay statsRef={statsRef} qualityTier={qualityTier} />
    </>
  );
}
