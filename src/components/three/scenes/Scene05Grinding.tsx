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

interface Scene05GrindingProps {
  localProgressRef: React.MutableRefObject<number>;
  visibilityRef: React.MutableRefObject<number>;
  qualityTier: QualityTier;
}

export function Scene05Grinding({
  localProgressRef,
  visibilityRef,
  qualityTier,
}: Scene05GrindingProps) {
  const settings = QUALITY_TIERS[qualityTier];
  const groundCount = settings.maxParticles;

  const groupRef = useRef<THREE.Group>(null);
  const burrInstRef = useRef<THREE.InstancedMesh>(null);
  const fallingInstRef = useRef<THREE.InstancedMesh>(null);
  const groundsRef = useRef<THREE.Points>(null);
  const moundRef = useRef<THREE.Mesh>(null);
  const groundsPointsMatRef = useRef<THREE.PointsMaterial | null>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const beanGeo = useMemo(() => createCoffeeBeanGeometry(32, 24), []);
  const toothGeo = useMemo(() => new THREE.BoxGeometry(0.08, 0.28, 0.18), []);
  const { bumpMap, roughnessMap } = useMemo(
    () => createBeanTextures(settings.textureSize, settings.anisotropy),
    [settings.textureSize, settings.anisotropy]
  );
  const particleTex = useMemo(() => createDustTexture(32), []);

  const beanMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#331A10"),
        roughness: 0.55,
        bumpMap,
        bumpScale: 0.02,
        roughnessMap,
      }),
    [bumpMap, roughnessMap]
  );

  const steelMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#4A423C"),
        roughness: 0.34,
        metalness: 0.78,
      }),
    []
  );

  const copperMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#B77A4A"),
        roughness: 0.35,
        metalness: 0.72,
      }),
    []
  );

  const groundsMoundMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#3B2014"),
        roughness: 0.94,
        metalness: 0.0,
        bumpMap,
        bumpScale: 0.045,
      }),
    [bumpMap]
  );

  const groundsPointsMat = useMemo(
    () =>
      new THREE.PointsMaterial({
        map: particleTex,
        color: new THREE.Color("#5B3420"),
        size: 0.045,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      }),
    [particleTex]
  );

  const groundPositions = useMemo(() => {
    const arr = new Float32Array(groundCount * 3);
    for (let i = 0; i < groundCount; i++) {
      const s1 = Math.sin(i * 17.13) * 43758.5453;
      const s2 = Math.sin(i * 91.7) * 43758.5453;
      const s3 = Math.sin(i * 47.3) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);
      const angle = r1 * Math.PI * 2;
      const rad = r2 * 0.28;
      arr[i * 3] = Math.cos(angle) * rad;
      arr[i * 3 + 1] = 0.25 - r3 * 1.45;
      arr[i * 3 + 2] = Math.sin(angle) * rad;
    }
    return arr;
  }, [groundCount]);

  useEffect(() => {
    if (burrInstRef.current) {
      for (let idx = 0; idx < 12; idx++) {
        const ang = (idx / 12) * Math.PI * 2;
        dummy.position.set(Math.cos(ang) * 0.42, 0, Math.sin(ang) * 0.42);
        dummy.rotation.set(0, -ang, 0.25);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        burrInstRef.current.setMatrixAt(idx, dummy.matrix);
      }
      burrInstRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [dummy]);

  useEffect(() => {
    groundsPointsMatRef.current = groundsPointsMat;
    return () => {
      beanGeo.dispose();
      toothGeo.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
      particleTex.dispose();
      beanMat.dispose();
      steelMat.dispose();
      copperMat.dispose();
      groundsMoundMat.dispose();
      groundsPointsMat.dispose();
    };
  }, [
    beanGeo,
    toothGeo,
    bumpMap,
    roughnessMap,
    particleTex,
    beanMat,
    steelMat,
    copperMat,
    groundsMoundMat,
    groundsPointsMat,
  ]);

  useFrame((state, delta) => {
    const p = localProgressRef.current;
    const vis = visibilityRef.current;
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);

    if (groupRef.current) {
      groupRef.current.visible = vis > 0.01;
      groupRef.current.position.y = THREE.MathUtils.lerp(-0.45, 0.65, p);
    }

    if (burrInstRef.current) {
      burrInstRef.current.rotation.y = t * 2.2 + p * 8.0;
    }

    if (fallingInstRef.current) {
      for (let idx = 0; idx < 6; idx++) {
        const cycle = (t * 0.55 + idx * 0.18) % 1;
        const y = 1.65 - cycle * 1.35;
        const spread = (1 - cycle) * 0.35;
        dummy.position.set(
          Math.sin(idx * 2.1) * spread,
          y,
          Math.cos(idx * 2.1) * spread
        );
        dummy.rotation.set(t + idx, t * 1.2, idx);
        dummy.scale.setScalar(0.14 * (1 - cycle * 0.35));
        dummy.updateMatrix();
        fallingInstRef.current.setMatrixAt(idx, dummy.matrix);
      }
      fallingInstRef.current.instanceMatrix.needsUpdate = true;
    }

    if (groundsRef.current) {
      if (groundsPointsMatRef.current) {
        groundsPointsMatRef.current.opacity = 0.85 * vis;
      }
      const posAttr = groundsRef.current.geometry.attributes
        .position as THREE.BufferAttribute;
      for (let i = 0; i < groundCount; i++) {
        let y = posAttr.getY(i) - dt * (1.1 + (i % 5) * 0.16);
        if (y < -1.15) {
          y = 0.25;
        }
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;
    }

    if (moundRef.current) {
      const moundScale = 0.35 + p * 0.65;
      moundRef.current.scale.set(1, moundScale, 1);
    }
  });

  return (
    <group ref={groupRef}>
      <ambientLight color="#2B1B16" intensity={0.35} />
      <directionalLight position={[2.2, 3.0, 2.5]} color="#F3DEC4" intensity={1.8} />
      <pointLight position={[-1.8, -0.4, 1.5]} color="#B77A4A" intensity={1.8} distance={7} />

      <group position={[0, 0.55, 0]}>
        <mesh material={copperMat}>
          <cylinderGeometry args={[0.72, 0.55, 0.35, 32, 1, true]} />
        </mesh>
        <instancedMesh ref={burrInstRef} args={[toothGeo, steelMat, 12]} />
      </group>

      <instancedMesh ref={fallingInstRef} args={[beanGeo, beanMat, 6]} />

      <points ref={groundsRef} material={groundsPointsMat}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[groundPositions, 3]}
          />
        </bufferGeometry>
      </points>

      <group position={[0, -1.28, 0]}>
        <mesh material={steelMat}>
          <cylinderGeometry args={[0.68, 0.62, 0.42, 36]} />
        </mesh>
        <mesh material={copperMat} position={[0, 0.21, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.68, 0.028, 10, 36]} />
        </mesh>
        <mesh material={beanMat} position={[1.35, 0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.09, 0.12, 1.5, 16]} />
        </mesh>
        <mesh ref={moundRef} material={groundsMoundMat} position={[0, 0.18, 0]}>
          <sphereGeometry args={[0.6, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
      </group>
    </group>
  );
}
