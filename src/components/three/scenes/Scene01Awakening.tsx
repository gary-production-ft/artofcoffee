"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { QUALITY_TIERS, QualityTier } from "@/lib/qualityConfig";
import {
  createBeanTextures,
  createCoffeeBeanGeometry,
  createDustTexture,
} from "../proceduralBean";

interface Scene01AwakeningProps {
  progressRef: React.MutableRefObject<number>;
  qualityTier: QualityTier;
  isPortrait: boolean;
  onFirstFrame?: () => void;
}

const SECONDARY_BEANS = [
  { pos: [-2.35, 0.95, -1.6], rot: [0.4, 0.8, -0.3], scale: 0.42, speed: 0.32, phase: 0.4, rSpeed: [0.06, 0.09, 0.03], delay: 0.15 },
  { pos: [2.45, -0.75, -1.9], rot: [-0.5, -0.4, 0.6], scale: 0.48, speed: 0.28, phase: 1.7, rSpeed: [-0.05, 0.07, 0.04], delay: 0.22 },
  { pos: [-1.75, -1.35, -2.5], rot: [0.9, 0.2, 0.4], scale: 0.34, speed: 0.25, phase: 2.9, rSpeed: [0.04, -0.06, 0.05], delay: 0.35 },
  { pos: [1.9, 1.45, -2.9], rot: [-0.3, 1.1, -0.5], scale: 0.36, speed: 0.3, phase: 4.1, rSpeed: [0.07, 0.04, -0.04], delay: 0.42 },
  { pos: [-3.2, -0.15, -3.4], rot: [0.2, -0.9, 0.8], scale: 0.29, speed: 0.22, phase: 5.0, rSpeed: [-0.04, 0.05, 0.02], delay: 0.55 },
  { pos: [3.1, 0.55, -3.8], rot: [0.7, 0.5, -0.7], scale: 0.31, speed: 0.24, phase: 3.3, rSpeed: [0.03, -0.05, 0.06], delay: 0.62 },
];

export function Scene01Awakening({
  progressRef,
  qualityTier,
  isPortrait,
  onFirstFrame,
}: Scene01AwakeningProps) {
  const settings = QUALITY_TIERS[qualityTier];
  const dustCount = Math.min(180, settings.maxParticles);

  const groupRef = useRef<THREE.Group>(null);
  const heroBeanRef = useRef<THREE.Mesh>(null);
  const secondaryInstRef = useRef<THREE.InstancedMesh>(null);
  const rimLightRef = useRef<THREE.SpotLight>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const dustRef = useRef<THREE.Points>(null);

  const secondaryMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const dustMatRef = useRef<THREE.PointsMaterial | null>(null);

  const elapsedRef = useRef(0);
  const firstFrameFired = useRef(false);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const beanGeometry = useMemo(
    () => createCoffeeBeanGeometry(...settings.beanSegments),
    [settings.beanSegments]
  );
  const { bumpMap, roughnessMap } = useMemo(
    () => createBeanTextures(settings.heroTextureSize, settings.anisotropy),
    [settings.heroTextureSize, settings.anisotropy]
  );
  const dustTexture = useMemo(() => createDustTexture(48), []);

  const heroMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#3A2118"),
        roughness: 0.62,
        metalness: 0.02,
        bumpMap,
        bumpScale: 0.025,
        roughnessMap,
      }),
    [bumpMap, roughnessMap]
  );

  const secondaryMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#2D1A13"),
        roughness: 0.68,
        metalness: 0.01,
        bumpMap,
        bumpScale: 0.018,
        roughnessMap,
        transparent: true,
        opacity: 0,
      }),
    [bumpMap, roughnessMap]
  );

  const { dustPositions, dustSeeds } = useMemo(() => {
    const positions = new Float32Array(dustCount * 3);
    const seeds = new Float32Array(dustCount);
    for (let i = 0; i < dustCount; i++) {
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 43758.5453;
      const s3 = Math.sin(i * 39.346) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);
      positions[i * 3] = (r1 - 0.5) * 7.5;
      positions[i * 3 + 1] = (r2 - 0.5) * 5.2;
      positions[i * 3 + 2] = (r3 - 0.5) * 5.5 - 0.5;
      seeds[i] = r1 * Math.PI * 2;
    }
    return { dustPositions: positions, dustSeeds: seeds };
  }, [dustCount]);

  const dustMaterial = useMemo(
    () =>
      new THREE.PointsMaterial({
        map: dustTexture,
        color: new THREE.Color("#E7C39B"),
        size: 0.075,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
      }),
    [dustTexture]
  );

  useEffect(() => {
    secondaryMatRef.current = secondaryMaterial;
    dustMatRef.current = dustMaterial;
    return () => {
      beanGeometry.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
      dustTexture.dispose();
      heroMaterial.dispose();
      secondaryMaterial.dispose();
      dustMaterial.dispose();
    };
  }, [
    beanGeometry,
    bumpMap,
    roughnessMap,
    dustTexture,
    heroMaterial,
    secondaryMaterial,
    dustMaterial,
  ]);

  useFrame((state, delta) => {
    if (!firstFrameFired.current) {
      firstFrameFired.current = true;
      onFirstFrame?.();
    }

    const dt = Math.min(delta, 0.05);
    elapsedRef.current += dt;
    const t = elapsedRef.current;

    const globalP = progressRef.current;
    const sceneP = Math.max(0, Math.min(1, globalP / 0.13));
    const sceneVisibility =
      globalP <= 0.13 ? 1 : Math.max(0, 1 - (globalP - 0.13) / 0.04);

    if (groupRef.current) {
      groupRef.current.visible = sceneVisibility > 0.01;
    }

    const intro = Math.min(1, t / 2.2);
    const easedIntro = 1 - Math.pow(1 - intro, 3);

    if (rimLightRef.current) {
      rimLightRef.current.intensity = 15.0 * easedIntro * sceneVisibility;
    }
    if (keyLightRef.current) {
      keyLightRef.current.intensity = 1.75 * easedIntro * sceneVisibility;
    }

    const baseZ = isPortrait ? 6.4 : 5.4;
    const targetZ = baseZ - easedIntro * 0.75 - sceneP * 1.45;
    const targetY = (isPortrait ? -0.15 : 0.08) - sceneP * 0.14;
    const targetX = Math.sin(t * 0.18) * 0.08;

    const cam = state.camera;
    cam.position.x = THREE.MathUtils.lerp(cam.position.x, targetX, 0.06);
    cam.position.y = THREE.MathUtils.lerp(cam.position.y, targetY, 0.06);
    cam.position.z = THREE.MathUtils.lerp(cam.position.z, targetZ, 0.07);
    cam.lookAt(0, isPortrait ? -0.2 : 0, 0);

    if (heroBeanRef.current) {
      heroBeanRef.current.rotation.y = 0.35 + t * 0.14 + sceneP * 1.1;
      heroBeanRef.current.rotation.x =
        0.22 + Math.sin(t * 0.28) * 0.08 + sceneP * 0.25;
      heroBeanRef.current.rotation.z = -0.18 + Math.cos(t * 0.22) * 0.05;
      heroBeanRef.current.position.y =
        Math.sin(t * 0.45) * 0.06 + sceneP * 0.35;
      heroBeanRef.current.scale.setScalar(0.88 + easedIntro * 0.14);
    }

    const secondaryReveal = Math.max(0, Math.min(1, (t - 0.8) / 1.8));
    if (secondaryMatRef.current) {
      secondaryMatRef.current.opacity =
        secondaryReveal * 0.92 * sceneVisibility;
    }

    if (secondaryInstRef.current) {
      for (let idx = 0; idx < SECONDARY_BEANS.length; idx++) {
        const cfg = SECONDARY_BEANS[idx];
        const localReveal = Math.max(
          0,
          Math.min(1, (t - 0.7 - cfg.delay) / 1.6)
        );
        const driftY = Math.sin(t * cfg.speed + cfg.phase) * 0.18;
        dummy.position.set(
          cfg.pos[0] * (isPortrait ? 0.65 : 1) * (1 + sceneP * 0.45),
          cfg.pos[1] + driftY + sceneP * 0.3,
          cfg.pos[2] - sceneP * 0.8
        );
        dummy.rotation.set(
          cfg.rot[0] + t * cfg.rSpeed[0],
          cfg.rot[1] + t * cfg.rSpeed[1],
          cfg.rot[2] + t * cfg.rSpeed[2]
        );
        dummy.scale.setScalar(cfg.scale * (0.65 + 0.35 * localReveal));
        dummy.updateMatrix();
        secondaryInstRef.current.setMatrixAt(idx, dummy.matrix);
      }
      secondaryInstRef.current.instanceMatrix.needsUpdate = true;
    }

    const dustReveal = Math.max(0, Math.min(1, (t - 0.9) / 1.6));
    if (dustMatRef.current) {
      dustMatRef.current.opacity = dustReveal * 0.44 * sceneVisibility;
    }

    if (dustRef.current) {
      const posAttr = dustRef.current.geometry.attributes
        .position as THREE.BufferAttribute;
      for (let i = 0; i < dustCount; i++) {
        const seed = dustSeeds[i];
        let y = posAttr.getY(i) + dt * (0.04 + (i % 5) * 0.008);
        const x = posAttr.getX(i) + Math.sin(t * 0.35 + seed) * dt * 0.025;
        if (y > 2.6) y = -2.6;
        posAttr.setXY(i, x, y);
      }
      posAttr.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef}>
      <ambientLight color="#2B1B16" intensity={0.28} />
      <hemisphereLight
        color="#6B3F2A"
        groundColor="#171411"
        intensity={0.22}
      />

      <spotLight
        ref={rimLightRef}
        position={[-2.6, 2.2, -2.4]}
        angle={0.55}
        penumbra={0.9}
        color="#E59B5E"
        intensity={0}
        distance={14}
        decay={1.6}
      />

      <directionalLight
        ref={keyLightRef}
        position={[2.8, 1.8, 3.2]}
        color="#F3DFC6"
        intensity={0}
      />

      <pointLight
        position={[0.4, -2.2, 1.4]}
        color="#8C4E2B"
        intensity={0.9}
        distance={7}
        decay={2}
      />

      <mesh
        ref={heroBeanRef}
        geometry={beanGeometry}
        material={heroMaterial}
        position={[0, 0, 0]}
      />

      <instancedMesh
        ref={secondaryInstRef}
        args={[beanGeometry, secondaryMaterial, SECONDARY_BEANS.length]}
      />

      <points ref={dustRef} material={dustMaterial}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[dustPositions, 3]}
          />
        </bufferGeometry>
      </points>
    </group>
  );
}
