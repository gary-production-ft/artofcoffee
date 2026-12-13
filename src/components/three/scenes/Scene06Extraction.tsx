"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { QUALITY_TIERS, QualityTier } from "@/lib/qualityConfig";
import {
  createCeramicTextures,
  createHandmadeCupGeometry,
} from "../proceduralMaterials";
import { createCremaShaderMaterial } from "../shaders/cremaShader";

interface Scene06ExtractionProps {
  localProgressRef: React.MutableRefObject<number>;
  visibilityRef: React.MutableRefObject<number>;
  qualityTier: QualityTier;
}

export function Scene06Extraction({
  localProgressRef,
  visibilityRef,
  qualityTier,
}: Scene06ExtractionProps) {
  const settings = QUALITY_TIERS[qualityTier];
  const groupRef = useRef<THREE.Group>(null);
  const rigRef = useRef<THREE.Group>(null);
  const streamRef = useRef<THREE.Mesh>(null);
  const liquidRef = useRef<THREE.Mesh>(null);
  const streamMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
  const cremaMatRef = useRef<THREE.ShaderMaterial | null>(null);

  const cupGeo = useMemo(() => createHandmadeCupGeometry(1.15, 48), []);
  const ceramicTex = useMemo(
    () =>
      createCeramicTextures(settings.textureSize, "cream", settings.anisotropy),
    [settings.textureSize, settings.anisotropy]
  );
  const cremaMat = useMemo(() => createCremaShaderMaterial(), []);

  const cupMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: ceramicTex.map,
        roughnessMap: ceramicTex.roughnessMap,
        bumpMap: ceramicTex.bumpMap,
        bumpScale: 0.014,
        roughness: 0.48,
        metalness: 0.02,
      }),
    [ceramicTex]
  );

  const streamMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#6B3618"),
        roughness: 0.14,
        clearcoat: 0.85,
        clearcoatRoughness: 0.1,
        transparent: true,
        opacity: 0.92,
      }),
    []
  );

  const spoutMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#4A423C"),
        roughness: 0.3,
        metalness: 0.78,
      }),
    []
  );

  useEffect(() => {
    streamMatRef.current = streamMat;
    cremaMatRef.current = cremaMat;
    return () => {
      cupGeo.dispose();
      ceramicTex.map.dispose();
      ceramicTex.roughnessMap.dispose();
      ceramicTex.bumpMap.dispose();
      cremaMat.dispose();
      cupMat.dispose();
      streamMat.dispose();
      spoutMat.dispose();
    };
  }, [cupGeo, ceramicTex, cremaMat, cupMat, streamMat, spoutMat]);

  useFrame((state) => {
    const p = localProgressRef.current;
    const vis = visibilityRef.current;
    const t = state.clock.elapsedTime;

    if (groupRef.current) {
      groupRef.current.visible = vis > 0.01;
    }

    if (rigRef.current) {
      const tiltX = THREE.MathUtils.lerp(
        0.18,
        1.18,
        THREE.MathUtils.smoothstep(p, 0.25, 0.88)
      );
      rigRef.current.rotation.x = tiltX;
      rigRef.current.position.y = THREE.MathUtils.lerp(-0.4, -0.1, p);
      rigRef.current.rotation.y = Math.sin(t * 0.22) * 0.05;
    }

    if (streamRef.current) {
      const streamFade = 1 - THREE.MathUtils.smoothstep(p, 0.65, 0.86);
      if (streamMatRef.current) {
        streamMatRef.current.opacity = 0.92 * streamFade * vis;
      }
      const pulse = 1 + Math.sin(t * 14) * 0.08;
      streamRef.current.scale.set(pulse * streamFade, 1, pulse * streamFade);
      streamRef.current.visible = streamFade > 0.02;
    }

    if (liquidRef.current) {
      const level = THREE.MathUtils.lerp(
        0.38,
        0.94,
        THREE.MathUtils.smoothstep(p, 0.05, 0.75)
      );
      liquidRef.current.position.y = level;
      const radiusScale = THREE.MathUtils.lerp(
        0.76,
        0.99,
        THREE.MathUtils.smoothstep(p, 0.05, 0.75)
      );
      liquidRef.current.scale.set(radiusScale, radiusScale, 1);
    }

    if (cremaMatRef.current) {
      cremaMatRef.current.uniforms.uTime.value = t;
      cremaMatRef.current.uniforms.uProgress.value = p;
      cremaMatRef.current.uniforms.uOpacity.value = vis;
    }
  });

  return (
    <group ref={groupRef}>
      <ambientLight color="#2B1B16" intensity={0.38} />
      <directionalLight position={[2.4, 3.6, 2.2]} color="#F3E2CA" intensity={1.9} />
      <pointLight position={[-1.8, 1.4, 1.6]} color="#B77A4A" intensity={1.8} distance={8} />

      <group ref={rigRef}>
        <mesh material={spoutMat} position={[0, 1.95, 0]}>
          <cylinderGeometry args={[0.14, 0.07, 0.38, 24]} />
        </mesh>
        <mesh ref={streamRef} material={streamMat} position={[0, 1.32, 0]}>
          <cylinderGeometry args={[0.022, 0.036, 1.28, 18]} />
        </mesh>
        <mesh geometry={cupGeo} material={cupMat} position={[0, 0, 0]} />
        <mesh
          ref={liquidRef}
          material={cremaMat}
          position={[0, 0.72, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <circleGeometry args={[1.0, 56]} />
        </mesh>
      </group>
    </group>
  );
}
