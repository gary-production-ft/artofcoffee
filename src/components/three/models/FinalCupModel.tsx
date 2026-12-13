"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import { QUALITY_TIERS, QualityTier, EDITORIAL_EASE_GSAP } from "@/lib/qualityConfig";
import {
  createCeramicTextures,
  createHandmadeCupGeometry,
  createSaucerGeometry,
  createWalnutTextures,
} from "../proceduralMaterials";
import {
  createLatteArtBakedTexture,
  createLatteArtShaderMaterial,
} from "../shaders/cremaShader";

interface FinalCupModelProps {
  sceneIndex: number;
  qualityTier: QualityTier;
  isPortrait: boolean;
}

/**
 * Persistent Model (b): Ceramic Cup, Saucer, Spoon & Walnut Surface.
 * Used exclusively in Chapter 05 (The Final Cup) with slow idle animation
 * and crisp tactile speckle ceramic glaze.
 */
export function FinalCupModel({
  sceneIndex,
  qualityTier,
  isPortrait,
}: FinalCupModelProps) {
  const settings = QUALITY_TIERS[qualityTier];
  const groupRef = useRef<THREE.Group>(null);
  const idleRef = useRef<THREE.Group>(null);
  const latteMatRef = useRef<THREE.ShaderMaterial | null>(null);

  const cupGeo = useMemo(() => createHandmadeCupGeometry(0.98, 52), []);
  const saucerGeo = useMemo(() => createSaucerGeometry(0.98, 52), []);

  const ceramicTex = useMemo(
    () =>
      createCeramicTextures(settings.textureSize, "cream", settings.anisotropy),
    [settings.textureSize, settings.anisotropy]
  );
  const walnutTex = useMemo(
    () => createWalnutTextures(settings.textureSize, settings.anisotropy),
    [settings.textureSize, settings.anisotropy]
  );
  const bakedLatteTex = useMemo(
    () =>
      createLatteArtBakedTexture(settings.textureSize, settings.anisotropy),
    [settings.textureSize, settings.anisotropy]
  );

  const ceramicMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: ceramicTex.map,
        roughnessMap: ceramicTex.roughnessMap,
        bumpMap: ceramicTex.bumpMap,
        bumpScale: 0.014,
        roughness: 0.42,
        metalness: 0.02,
      }),
    [ceramicTex]
  );

  const walnutMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: walnutTex.map,
        roughnessMap: walnutTex.roughnessMap,
        bumpMap: walnutTex.bumpMap,
        bumpScale: 0.02,
        roughness: 0.58,
        metalness: 0.02,
      }),
    [walnutTex]
  );

  const spoonMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#B77A4A"),
        roughness: 0.28,
        metalness: 0.78,
      }),
    []
  );

  const latteMat = useMemo(
    () => createLatteArtShaderMaterial(bakedLatteTex),
    [bakedLatteTex]
  );

  useEffect(() => {
    latteMatRef.current = latteMat;
    return () => {
      cupGeo.dispose();
      saucerGeo.dispose();
      ceramicTex.map.dispose();
      ceramicTex.roughnessMap.dispose();
      ceramicTex.bumpMap.dispose();
      walnutTex.map.dispose();
      walnutTex.roughnessMap.dispose();
      walnutTex.bumpMap.dispose();
      bakedLatteTex.dispose();
      ceramicMat.dispose();
      walnutMat.dispose();
      spoonMat.dispose();
      latteMat.dispose();
    };
  }, [
    cupGeo,
    saucerGeo,
    ceramicTex,
    walnutTex,
    bakedLatteTex,
    ceramicMat,
    walnutMat,
    spoonMat,
    latteMat,
  ]);

  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;

    const isVisible = sceneIndex === 4;
    group.visible = isVisible;
    if (!isVisible) return;

    gsap.killTweensOf(group.position);
    gsap.killTweensOf(group.rotation);
    gsap.killTweensOf(group.scale);

    gsap.fromTo(
      group.position,
      {
        x: isPortrait ? 0 : 0.45,
        y: isPortrait ? 0.1 : -0.55,
        z: -0.4,
      },
      {
        x: isPortrait ? 0 : 0.45,
        y: isPortrait ? 0.22 : -0.35,
        z: 0,
        duration: 0.9,
        ease: EDITORIAL_EASE_GSAP,
      }
    );

    gsap.fromTo(
      group.rotation,
      { x: 0.55, y: -0.45 },
      { x: 0.44, y: -0.18, duration: 0.95, ease: EDITORIAL_EASE_GSAP }
    );

    const targetScale = isPortrait ? 0.85 : 1.04;
    gsap.fromTo(
      group.scale,
      { x: targetScale * 0.92, y: targetScale * 0.92, z: targetScale * 0.92 },
      {
        x: targetScale,
        y: targetScale,
        z: targetScale,
        duration: 0.9,
        ease: EDITORIAL_EASE_GSAP,
      }
    );
  }, [sceneIndex, isPortrait]);

  useFrame((state) => {
    if (sceneIndex !== 4) return;
    const t = state.clock.elapsedTime;
    if (idleRef.current) {
      idleRef.current.rotation.y = Math.sin(t * 0.25) * 0.12;
    }
    if (latteMatRef.current) {
      latteMatRef.current.uniforms.uPourProgress.value = 1.0;
      latteMatRef.current.uniforms.uOpacity.value = 1.0;
    }
  });

  return (
    <group ref={groupRef} visible={false}>
      <group ref={idleRef}>
        {/* Walnut Table Disc */}
        <mesh
          material={walnutMat}
          position={[0, -0.04, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <circleGeometry args={[2.5, 48]} />
        </mesh>

        {/* Handmade Ceramic Saucer & Cup */}
        <mesh geometry={saucerGeo} material={ceramicMat} />
        <mesh
          geometry={cupGeo}
          material={ceramicMat}
          position={[0, 0.08, 0]}
        />

        {/* Crisp Rosetta Latte Art */}
        <mesh
          material={latteMat}
          position={[0, 0.98, 0]}
          rotation={[-Math.PI / 2, 0, 0.25]}
        >
          <circleGeometry args={[0.88, 52]} />
        </mesh>

        {/* Brushed Copper Tasting Spoon */}
        <group position={[0.96, 0.18, 0.14]} rotation={[0.04, -0.38, 0]}>
          <mesh material={spoonMat} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.018, 0.024, 0.85, 12]} />
          </mesh>
          <mesh
            material={spoonMat}
            position={[-0.45, 0, 0]}
            scale={[1.4, 0.35, 1.0]}
          >
            <sphereGeometry args={[0.085, 16, 12]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
