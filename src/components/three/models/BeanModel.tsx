"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import { QUALITY_TIERS, QualityTier, EDITORIAL_EASE_GSAP } from "@/lib/qualityConfig";
import { createBeanTextures, createCoffeeBeanGeometry } from "../proceduralBean";

interface BeanModelProps {
  sceneIndex: number;
  qualityTier: QualityTier;
  isPortrait: boolean;
  onFirstFrame?: () => void;
}

const AWAKENING_COLOR = new THREE.Color("#3A2118");
const GREEN_SEED_COLOR = new THREE.Color("#7B8E64");
const ROAST_MID_COLOR = new THREE.Color("#8B522D");
const ROAST_DARK_COLOR = new THREE.Color("#2D160E");

/**
 * Persistent Model (a): Coffee Bean.
 * Shared across Chapter 01 (Awakening) and Chapter 02 (Origin & Roast).
 * Transitions via fast time-based GSAP tweens (0.7-0.9s, expo.out) — never scroll-scrubbed.
 */
export function BeanModel({
  sceneIndex,
  qualityTier,
  isPortrait,
  onFirstFrame,
}: BeanModelProps) {
  const settings = QUALITY_TIERS[qualityTier];
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const firstFrameRef = useRef(false);

  const geometry = useMemo(() => createCoffeeBeanGeometry(48, 36), []);
  const { bumpMap, roughnessMap } = useMemo(
    () => createBeanTextures(settings.textureSize, settings.anisotropy),
    [settings.textureSize, settings.anisotropy]
  );

  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: AWAKENING_COLOR.clone(),
        roughness: 0.56,
        metalness: 0.02,
        bumpMap,
        bumpScale: 0.028,
        roughnessMap,
      }),
    [bumpMap, roughnessMap]
  );

  useEffect(() => {
    matRef.current = material;
    return () => {
      geometry.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
      material.dispose();
    };
  }, [geometry, bumpMap, roughnessMap, material]);

  // Trigger time-based GSAP transitions on chapter entry
  useEffect(() => {
    const group = groupRef.current;
    const mat = matRef.current;
    if (!group || !mat) return;

    const isVisible = sceneIndex === 0 || sceneIndex === 1;
    group.visible = isVisible;
    if (!isVisible) return;

    gsap.killTweensOf(group.position);
    gsap.killTweensOf(group.scale);
    gsap.killTweensOf(mat);

    if (sceneIndex === 0) {
      // Chapter 01: Hero Awakening pose
      gsap.to(group.position, {
        x: isPortrait ? 0 : 0.45,
        y: isPortrait ? 0.35 : 0.05,
        z: 0,
        duration: 0.8,
        ease: EDITORIAL_EASE_GSAP,
      });
      gsap.to(group.scale, {
        x: isPortrait ? 0.85 : 1.05,
        y: isPortrait ? 0.85 : 1.05,
        z: isPortrait ? 0.85 : 1.05,
        duration: 0.8,
        ease: EDITORIAL_EASE_GSAP,
      });
      gsap.to(mat.color, {
        r: AWAKENING_COLOR.r,
        g: AWAKENING_COLOR.g,
        b: AWAKENING_COLOR.b,
        duration: 0.7,
        ease: EDITORIAL_EASE_GSAP,
      });
      gsap.to(mat, { roughness: 0.56, duration: 0.7 });
    } else if (sceneIndex === 1) {
      // Chapter 02: Origin & Roast — green seed transforms to dark roasted on the SAME model
      gsap.to(group.position, {
        x: isPortrait ? 0 : -0.55,
        y: isPortrait ? 0.3 : 0.0,
        z: 0.25,
        duration: 0.85,
        ease: EDITORIAL_EASE_GSAP,
      });
      gsap.to(group.scale, {
        x: isPortrait ? 0.92 : 1.12,
        y: isPortrait ? 0.92 : 1.12,
        z: isPortrait ? 0.92 : 1.12,
        duration: 0.85,
        ease: EDITORIAL_EASE_GSAP,
      });

      const tl = gsap.timeline();
      tl.set(mat.color, {
        r: GREEN_SEED_COLOR.r,
        g: GREEN_SEED_COLOR.g,
        b: GREEN_SEED_COLOR.b,
      })
        .to(mat.color, {
          r: ROAST_MID_COLOR.r,
          g: ROAST_MID_COLOR.g,
          b: ROAST_MID_COLOR.b,
          duration: 0.65,
          delay: 0.2,
          ease: "power2.inOut",
        })
        .to(mat.color, {
          r: ROAST_DARK_COLOR.r,
          g: ROAST_DARK_COLOR.g,
          b: ROAST_DARK_COLOR.b,
          duration: 0.85,
          ease: EDITORIAL_EASE_GSAP,
        });
      gsap.fromTo(
        mat,
        { roughness: 0.72 },
        { roughness: 0.48, duration: 1.5, ease: EDITORIAL_EASE_GSAP }
      );
    }
  }, [sceneIndex, isPortrait]);

  useFrame((state, delta) => {
    if (!firstFrameRef.current) {
      firstFrameRef.current = true;
      onFirstFrame?.();
    }
    if (!meshRef.current || (sceneIndex !== 0 && sceneIndex !== 1)) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    meshRef.current.rotation.y += dt * 0.24;
    meshRef.current.rotation.x = 0.22 + Math.sin(t * 0.45) * 0.08;
    meshRef.current.rotation.z = -0.18 + Math.cos(t * 0.35) * 0.05;
  });

  return (
    <group ref={groupRef}>
      <mesh ref={meshRef} geometry={geometry} material={material} />
    </group>
  );
}
