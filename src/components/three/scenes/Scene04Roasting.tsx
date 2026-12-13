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
import { createSteamShaderMaterial } from "../shaders/steamShader";

interface Scene04RoastingProps {
  localProgressRef: React.MutableRefObject<number>;
  visibilityRef: React.MutableRefObject<number>;
  qualityTier: QualityTier;
}

const GREEN_COLOR = new THREE.Color("#7E9168");
const CINNAMON_COLOR = new THREE.Color("#8B522D");
const ROASTED_COLOR = new THREE.Color("#331A10");

export function Scene04Roasting({
  localProgressRef,
  visibilityRef,
  qualityTier,
}: Scene04RoastingProps) {
  const settings = QUALITY_TIERS[qualityTier];
  const beanCount = settings.roastBeanCount;
  const emberCount = Math.min(100, settings.maxParticles);

  const groupRef = useRef<THREE.Group>(null);
  const drumRef = useRef<THREE.Group>(null);
  const beansInstRef = useRef<THREE.InstancedMesh>(null);
  const fireLightRef = useRef<THREE.PointLight>(null);
  const embersRef = useRef<THREE.Points>(null);

  const beanMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const shimmerMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const emberMatRef = useRef<THREE.PointsMaterial | null>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const beanGeo = useMemo(() => createCoffeeBeanGeometry(36, 28), []);
  const { bumpMap, roughnessMap } = useMemo(
    () => createBeanTextures(settings.textureSize, settings.anisotropy),
    [settings.textureSize, settings.anisotropy]
  );
  const emberTex = useMemo(() => createDustTexture(32), []);
  const shimmerMat = useMemo(
    () => createSteamShaderMaterial("#E8924C", 0.14),
    []
  );

  const beanMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: GREEN_COLOR.clone(),
        roughness: 0.65,
        metalness: 0.03,
        bumpMap,
        bumpScale: 0.022,
        roughnessMap,
      }),
    [bumpMap, roughnessMap]
  );

  const drumMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#231915"),
        roughness: 0.62,
        metalness: 0.45,
        side: THREE.DoubleSide,
      }),
    []
  );

  const copperRingMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#B77A4A"),
        roughness: 0.36,
        metalness: 0.72,
      }),
    []
  );

  const emberMat = useMemo(
    () =>
      new THREE.PointsMaterial({
        map: emberTex,
        color: new THREE.Color("#E8853D"),
        size: 0.065,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [emberTex]
  );

  const beanSeeds = useMemo(() => {
    return Array.from({ length: beanCount }, (_, i) => ({
      radius: 0.35 + ((i * 37) % 100) / 150,
      angleOffset: (i / beanCount) * Math.PI * 2,
      zOffset: (((i * 53) % 100) / 100 - 0.5) * 1.1,
      speed: 0.7 + ((i * 19) % 10) * 0.06,
    }));
  }, [beanCount]);

  const emberPositions = useMemo(() => {
    const arr = new Float32Array(emberCount * 3);
    for (let i = 0; i < emberCount; i++) {
      const s1 = Math.sin(i * 19.31) * 43758.5453;
      const s2 = Math.sin(i * 73.17) * 43758.5453;
      const s3 = Math.sin(i * 41.89) * 43758.5453;
      arr[i * 3] = (s1 - Math.floor(s1) - 0.5) * 3.8;
      arr[i * 3 + 1] = (s2 - Math.floor(s2) - 0.5) * 3.2;
      arr[i * 3 + 2] = (s3 - Math.floor(s3) - 0.5) * 2.2;
    }
    return arr;
  }, [emberCount]);

  useEffect(() => {
    beanMatRef.current = beanMat;
    shimmerMatRef.current = shimmerMat;
    emberMatRef.current = emberMat;
    return () => {
      beanGeo.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
      emberTex.dispose();
      shimmerMat.dispose();
      beanMat.dispose();
      drumMat.dispose();
      copperRingMat.dispose();
      emberMat.dispose();
    };
  }, [
    beanGeo,
    bumpMap,
    roughnessMap,
    emberTex,
    shimmerMat,
    beanMat,
    drumMat,
    copperRingMat,
    emberMat,
  ]);

  useFrame((state, delta) => {
    const p = localProgressRef.current;
    const vis = visibilityRef.current;
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);

    if (groupRef.current) {
      groupRef.current.visible = vis > 0.01;
    }

    if (beanMatRef.current) {
      if (p < 0.5) {
        beanMatRef.current.color.lerpColors(GREEN_COLOR, CINNAMON_COLOR, p * 2);
      } else {
        beanMatRef.current.color.lerpColors(
          CINNAMON_COLOR,
          ROASTED_COLOR,
          (p - 0.5) * 2
        );
      }
      beanMatRef.current.roughness = THREE.MathUtils.lerp(0.68, 0.48, p);
    }

    if (drumRef.current) {
      drumRef.current.rotation.z = -(t * 0.45 + p * 4.5);
    }

    if (beansInstRef.current) {
      for (let idx = 0; idx < beanSeeds.length; idx++) {
        const seed = beanSeeds[idx];
        const ang = seed.angleOffset + t * seed.speed + p * 5.0;
        const lift = Math.max(0, Math.sin(ang)) * 0.25;
        dummy.position.set(
          Math.cos(ang) * seed.radius,
          Math.sin(ang) * seed.radius * 0.72 - 0.28 + lift,
          seed.zOffset
        );
        dummy.rotation.set(ang * 1.3, t * 0.8 + idx, seed.angleOffset);
        dummy.scale.setScalar(0.18);
        dummy.updateMatrix();
        beansInstRef.current.setMatrixAt(idx, dummy.matrix);
      }
      beansInstRef.current.instanceMatrix.needsUpdate = true;
    }

    if (fireLightRef.current) {
      fireLightRef.current.intensity = (1.5 + p * 5.2) * vis;
    }

    if (shimmerMatRef.current) {
      shimmerMatRef.current.uniforms.uTime.value = t;
      shimmerMatRef.current.uniforms.uOpacity.value = (0.08 + p * 0.12) * vis;
    }

    if (embersRef.current) {
      if (emberMatRef.current) {
        emberMatRef.current.opacity = (0.25 + p * 0.45) * vis;
      }
      const posAttr = embersRef.current.geometry.attributes
        .position as THREE.BufferAttribute;
      for (let i = 0; i < emberCount; i++) {
        let y = posAttr.getY(i) + dt * (0.28 + (i % 4) * 0.09);
        const x = posAttr.getX(i) + Math.sin(t * 1.4 + i) * dt * 0.12;
        if (y > 1.7) y = -1.6;
        posAttr.setXY(i, x, y);
      }
      posAttr.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef}>
      <ambientLight color="#2B1B16" intensity={0.28} />
      <directionalLight position={[2.2, 2.4, 2.8]} color="#F3D6B3" intensity={1.1} />
      <pointLight
        ref={fireLightRef}
        position={[0, -1.5, 0.8]}
        color="#E27B35"
        intensity={2.0}
        distance={7}
      />

      <group ref={drumRef} rotation={[0.12, 0.2, 0]}>
        <mesh material={drumMat} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1.45, 1.45, 1.8, 32, 1, true]} />
        </mesh>
        <mesh material={copperRingMat} position={[0, 0, 0.9]}>
          <torusGeometry args={[1.45, 0.032, 12, 40]} />
        </mesh>
        <mesh material={copperRingMat} position={[0, 0, -0.9]}>
          <torusGeometry args={[1.45, 0.032, 12, 40]} />
        </mesh>
      </group>

      <group rotation={[0.12, 0.2, 0]}>
        <instancedMesh
          ref={beansInstRef}
          args={[beanGeo, beanMat, beanCount]}
        />
      </group>

      <mesh position={[0, 0.35, 0.95]} material={shimmerMat}>
        <planeGeometry args={[2.8, 2.2, 6, 8]} />
      </mesh>

      <points ref={embersRef} material={emberMat}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[emberPositions, 3]}
          />
        </bufferGeometry>
      </points>
    </group>
  );
}
