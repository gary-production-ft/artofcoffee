"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, Preload } from "@react-three/drei";
import {
  Bloom,
  EffectComposer,
  SMAA,
  Vignette,
} from "@react-three/postprocessing";
import gsap from "gsap";
import { useScrollDirector } from "@/context/ScrollDirectorContext";
import {
  CanvasStatsCollector,
  DevStatsOverlay,
  LiveStatsSnapshot,
} from "./DevStatsOverlay";
import { BeanModel } from "./models/BeanModel";
import { FinalCupModel } from "./models/FinalCupModel";

function UnifiedClockDriver({
  is3DActiveRef,
  contextLost,
  onCompiled,
}: {
  is3DActiveRef: React.MutableRefObject<boolean>;
  contextLost: boolean;
  onCompiled: () => void;
}) {
  const { invalidate, gl, scene, camera } = useThree();

  // Warm up shaders & upload textures during loader so there is zero first-use stutter
  useEffect(() => {
    try {
      gl.compile(scene, camera);
    } catch {
      // Ignore partial compile notices
    }
    onCompiled();
  }, [gl, scene, camera, onCompiled]);

  // Single shared clock: gsap.ticker drives R3F invalidate() only when 3D is active
  useEffect(() => {
    const tick = () => {
      if (document.hidden || contextLost) return;
      if (!is3DActiveRef.current) return;
      invalidate();
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
    };
  }, [invalidate, is3DActiveRef, contextLost]);

  return null;
}

function SceneStage({
  statsRef,
  contextLost,
}: {
  statsRef: React.MutableRefObject<LiveStatsSnapshot>;
  contextLost: boolean;
}) {
  const {
    sceneIndex,
    is3DActiveRef,
    qualityTier,
    qualitySettings,
    isPortrait,
    stepDownQuality,
    setLoaderProgress,
    markSceneReady,
  } = useScrollDirector();

  const pp = qualitySettings.postprocessing;

  return (
    <>
      <UnifiedClockDriver
        is3DActiveRef={is3DActiveRef}
        contextLost={contextLost}
        onCompiled={() => {
          setLoaderProgress(90);
          markSceneReady();
        }}
      />

      <CanvasStatsCollector
        onUpdate={(s) => {
          statsRef.current = s;
        }}
        onLowFps={stepDownQuality}
      />

      {/* Baked / IBL Warm Studio Environment + 1 Key Light + ContactShadows (<= 2 lights, no shadow maps) */}
      <Environment resolution={qualitySettings.envResolution} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#F3DFC6"
          position={[3, 4, 2]}
          scale={[6, 4, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.8}
          color="#B77A4A"
          position={[-3.5, 2, -2.5]}
          scale={4}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={0.5}
          color="#2B1B16"
          position={[0, -3, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[10, 10, 1]}
        />
      </Environment>

      <directionalLight position={[2.8, 3.2, 3.0]} color="#F5E3CB" intensity={1.45} />

      {qualitySettings.contactShadows && (
        <ContactShadows
          position={[0, -1.1, 0]}
          opacity={0.45}
          scale={7}
          blur={2.2}
          far={3}
          resolution={256}
          frames={1}
          color="#171411"
        />
      )}

      {/* At most 2 real-time 3D models */}
      <BeanModel
        sceneIndex={sceneIndex}
        qualityTier={qualityTier}
        isPortrait={isPortrait}
        onFirstFrame={markSceneReady}
      />
      <FinalCupModel
        sceneIndex={sceneIndex}
        qualityTier={qualityTier}
        isPortrait={isPortrait}
      />

      <Preload all />

      {/* Razor-sharp postprocessing: SMAA, optional highlight-only Bloom, subtle Vignette */}
      <EffectComposer multisampling={0}>
        {pp.smaa ? <SMAA /> : <></>}
        {pp.bloom ? (
          <Bloom
            mipmapBlur
            luminanceThreshold={0.86}
            luminanceSmoothing={0.2}
            intensity={pp.bloomIntensity}
          />
        ) : (
          <></>
        )}
        <Vignette eskil={false} offset={0.3} darkness={0.52} />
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
    sceneIndex,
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

  // Hide 3D canvas cleanly during pre-rendered sequence chapters (03 & 04)
  const isSequenceChapter = sceneIndex === 2 || sceneIndex === 3;

  return (
    <>
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-10 h-[100dvh] w-screen transition-opacity duration-500 ${
          isSequenceChapter ? "opacity-0" : "opacity-100"
        }`}
      >
        <Canvas
          frameloop="demand"
          dpr={qualitySettings.dpr}
          camera={{
            position: [0, 0.1, isPortrait ? 5.6 : 4.6],
            fov: isPortrait ? 44 : 35,
            near: 0.1,
            far: 30,
          }}
          gl={{
            alpha: true,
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
            <SceneStage statsRef={statsRef} contextLost={contextLost} />
          </Suspense>
        </Canvas>
      </div>

      <DevStatsOverlay statsRef={statsRef} qualityTier={qualityTier} />
    </>
  );
}
