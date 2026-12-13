"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { QUALITY_TIERS, QualityTier } from "@/lib/qualityConfig";
import {
  createCeramicTextures,
  createHandmadeCupGeometry,
} from "../proceduralMaterials";
import {
  createLatteArtBakedTexture,
  createLatteArtShaderMaterial,
} from "../shaders/cremaShader";

interface Scene07LatteArtProps {
  localProgressRef: React.MutableRefObject<number>;
  visibilityRef: React.MutableRefObject<number>;
  qualityTier: QualityTier;
}

export function Scene07LatteArt({
  localProgressRef,
  visibilityRef,
  qualityTier,
}: Scene07LatteArtProps) {
  const settings = QUALITY_TIERS[qualityTier];
  const groupRef = useRef<THREE.Group>(null);
  const cupRigRef = useRef<THREE.Group>(null);
  const milkStreamRef = useRef<THREE.Mesh>(null);
  const pitcherSpoutRef = useRef<THREE.Group>(null);
  const milkStreamMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
  const latteMatRef = useRef<THREE.ShaderMaterial | null>(null);

  const cupGeo = useMemo(() => createHandmadeCupGeometry(1.38, 56), []);
  const ceramicTex = useMemo(
    () =>
      createCeramicTextures(settings.textureSize, "cream", settings.anisotropy),
    [settings.textureSize, settings.anisotropy]
  );
  const bakedLatteTex = useMemo(
    () =>
      createLatteArtBakedTexture(settings.heroTextureSize, settings.anisotropy),
    [settings.heroTextureSize, settings.anisotropy]
  );
  const latteMat = useMemo(
    () => createLatteArtShaderMaterial(bakedLatteTex),
    [bakedLatteTex]
  );

  const cupMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: ceramicTex.map,
        roughnessMap: ceramicTex.roughnessMap,
        bumpMap: ceramicTex.bumpMap,
        bumpScale: 0.015,
        roughness: 0.44,
        metalness: 0.02,
      }),
    [ceramicTex]
  );

  const milkStreamMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#F5EFE4"),
        roughness: 0.16,
        metalness: 0.0,
        clearcoat: 0.72,
        clearcoatRoughness: 0.14,
        transparent: true,
        opacity: 0.96,
      }),
    []
  );

  const pitcherMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#6D655E"),
        roughness: 0.28,
        metalness: 0.72,
      }),
    []
  );

  useEffect(() => {
    milkStreamMatRef.current = milkStreamMat;
    latteMatRef.current = latteMat;
    return () => {
      cupGeo.dispose();
      ceramicTex.map.dispose();
      ceramicTex.roughnessMap.dispose();
      ceramicTex.bumpMap.dispose();
      bakedLatteTex.dispose();
      latteMat.dispose();
      cupMat.dispose();
      milkStreamMat.dispose();
      pitcherMat.dispose();
    };
  }, [cupGeo, ceramicTex, bakedLatteTex, latteMat, cupMat, milkStreamMat, pitcherMat]);

  useFrame((state) => {
    const p = localProgressRef.current;
    const vis = visibilityRef.current;
    const t = state.clock.elapsedTime;

    if (groupRef.current) {
      groupRef.current.visible = vis > 0.01;
    }

    if (cupRigRef.current) {
      cupRigRef.current.rotation.x = THREE.MathUtils.lerp(1.26, 1.38, p);
      cupRigRef.current.rotation.z = Math.sin(t * 0.25) * 0.025;
      cupRigRef.current.position.y = -0.1;
    }

    const wiggleAmp =
      p > 0.2 && p < 0.78 ? Math.sin((p - 0.2) * Math.PI * 12) * 0.24 : 0;
    const pullZ =
      p > 0.75
        ? THREE.MathUtils.lerp(0.18, -0.58, (p - 0.75) / 0.25)
        : 0.18;
    const streamFade = 1 - THREE.MathUtils.smoothstep(p, 0.88, 0.99);

    if (milkStreamRef.current) {
      milkStreamRef.current.position.set(wiggleAmp, 1.72, pullZ * 0.35);
      milkStreamRef.current.rotation.z = -wiggleAmp * 0.45;
      milkStreamRef.current.visible = streamFade > 0.02;
      if (milkStreamMatRef.current) {
        milkStreamMatRef.current.opacity = 0.96 * streamFade * vis;
      }
    }

    if (pitcherSpoutRef.current) {
      pitcherSpoutRef.current.position.set(
        wiggleAmp + 0.32,
        2.38,
        pullZ * 0.35 + 0.15
      );
      pitcherSpoutRef.current.visible = streamFade > 0.02;
    }

    if (latteMatRef.current) {
      latteMatRef.current.uniforms.uTime.value = t;
      latteMatRef.current.uniforms.uPourProgress.value =
        THREE.MathUtils.smoothstep(p, 0.04, 0.94);
      latteMatRef.current.uniforms.uOpacity.value = vis;
    }
  });

  return (
    <group ref={groupRef}>
      <ambientLight color="#2B1B16" intensity={0.42} />
      <directionalLight position={[2.2, 4.2, 2.4]} color="#F6E8D5" intensity={2.15} />
      <spotLight
        position={[-2.6, 2.8, -1.8]}
        color="#D99B66"
        intensity={9.0}
        angle={0.55}
        penumbra={0.85}
      />

      <group ref={cupRigRef}>
        <mesh geometry={cupGeo} material={cupMat} position={[0, -0.35, 0]} />
        <mesh
          material={latteMat}
          position={[0, 0.95, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <circleGeometry args={[1.23, 64]} />
        </mesh>
        <mesh ref={milkStreamRef} material={milkStreamMat}>
          <cylinderGeometry args={[0.026, 0.018, 1.55, 20]} />
        </mesh>
        <group ref={pitcherSpoutRef} rotation={[0.45, 0, 0.55]}>
          <mesh material={pitcherMat}>
            <coneGeometry args={[0.18, 0.55, 24, 1, true]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
