"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { QUALITY_TIERS, QualityTier } from "@/lib/qualityConfig";
import { createBeanTextures, createCoffeeBeanGeometry } from "../proceduralBean";

interface Scene03SelectionProps {
  localProgressRef: React.MutableRefObject<number>;
  visibilityRef: React.MutableRefObject<number>;
  qualityTier: QualityTier;
}

const SURROUNDING_GREEN_BEANS = [
  { pos: [-1.7, 0.75, -1.2], rot: [0.4, 0.8, 0.2], scale: 0.36 },
  { pos: [1.8, 0.62, -1.4], rot: [-0.3, 0.2, 0.7], scale: 0.34 },
  { pos: [-1.45, -0.82, -1.0], rot: [0.8, -0.4, 0.3], scale: 0.32 },
  { pos: [1.55, -0.78, -1.3], rot: [0.2, 1.1, -0.5], scale: 0.38 },
  { pos: [-2.2, -0.1, -1.8], rot: [-0.5, 0.4, 0.9], scale: 0.28 },
  { pos: [2.25, 0.05, -1.9], rot: [0.6, -0.7, 0.4], scale: 0.3 },
];

export function Scene03Selection({
  localProgressRef,
  visibilityRef,
  qualityTier,
}: Scene03SelectionProps) {
  const settings = QUALITY_TIERS[qualityTier];
  const groupRef = useRef<THREE.Group>(null);
  const leftShellRef = useRef<THREE.Mesh>(null);
  const rightShellRef = useRef<THREE.Mesh>(null);
  const selectedLeftRef = useRef<THREE.Mesh>(null);
  const selectedRightRef = useRef<THREE.Mesh>(null);
  const surroundingInstRef = useRef<THREE.InstancedMesh>(null);
  const shellMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
  const dimGreenMatRef = useRef<THREE.MeshStandardMaterial | null>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const beanGeo = useMemo(() => createCoffeeBeanGeometry(48, 36), []);
  const { bumpMap, roughnessMap } = useMemo(
    () => createBeanTextures(settings.textureSize, settings.anisotropy),
    [settings.textureSize, settings.anisotropy]
  );
  const leftShellGeo = useMemo(
    () => new THREE.SphereGeometry(0.62, 32, 24, 0, Math.PI),
    []
  );
  const rightShellGeo = useMemo(
    () => new THREE.SphereGeometry(0.62, 32, 24, Math.PI, Math.PI),
    []
  );

  const shellMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#731518"),
        roughness: 0.28,
        clearcoat: 0.55,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 1,
      }),
    []
  );

  const selectedGreenMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#7E9168"),
        roughness: 0.56,
        metalness: 0.02,
        bumpMap,
        bumpScale: 0.018,
        roughnessMap,
      }),
    [bumpMap, roughnessMap]
  );

  const dimGreenMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#4F5B42"),
        roughness: 0.72,
        transparent: true,
        opacity: 0.7,
      }),
    []
  );

  useEffect(() => {
    shellMatRef.current = shellMat;
    dimGreenMatRef.current = dimGreenMat;
    return () => {
      beanGeo.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
      leftShellGeo.dispose();
      rightShellGeo.dispose();
      shellMat.dispose();
      selectedGreenMat.dispose();
      dimGreenMat.dispose();
    };
  }, [
    beanGeo,
    bumpMap,
    roughnessMap,
    leftShellGeo,
    rightShellGeo,
    shellMat,
    selectedGreenMat,
    dimGreenMat,
  ]);

  useFrame((state) => {
    const p = localProgressRef.current;
    const vis = visibilityRef.current;
    const t = state.clock.elapsedTime;

    if (groupRef.current) {
      groupRef.current.visible = vis > 0.01;
    }

    const openP = THREE.MathUtils.smoothstep(p, 0.02, 0.42);
    const shellFade = 1 - THREE.MathUtils.smoothstep(p, 0.28, 0.52);
    if (shellMatRef.current) {
      shellMatRef.current.opacity = shellFade * vis;
    }

    if (leftShellRef.current) {
      leftShellRef.current.position.x = -openP * 0.95;
      leftShellRef.current.rotation.z = openP * 0.55;
      leftShellRef.current.visible = shellFade > 0.02;
    }
    if (rightShellRef.current) {
      rightShellRef.current.position.x = openP * 0.95;
      rightShellRef.current.rotation.z = -openP * 0.55;
      rightShellRef.current.visible = shellFade > 0.02;
    }

    const selectP = THREE.MathUtils.smoothstep(p, 0.3, 0.9);
    if (selectedLeftRef.current) {
      selectedLeftRef.current.position.set(
        THREE.MathUtils.lerp(-0.18, -0.52, selectP),
        THREE.MathUtils.lerp(0, 0.14, selectP) + Math.sin(t * 0.7) * 0.04,
        THREE.MathUtils.lerp(0, 0.65, selectP)
      );
      selectedLeftRef.current.rotation.set(
        0.2,
        0.35 + t * 0.15 + selectP * 0.4,
        -0.12
      );
      selectedLeftRef.current.scale.setScalar(0.42 + selectP * 0.14);
    }

    if (selectedRightRef.current) {
      selectedRightRef.current.position.set(
        THREE.MathUtils.lerp(0.18, 0.52, selectP),
        THREE.MathUtils.lerp(0, -0.06, selectP) + Math.cos(t * 0.65) * 0.04,
        THREE.MathUtils.lerp(0, 0.55, selectP)
      );
      selectedRightRef.current.rotation.set(
        -0.15,
        -0.45 + t * 0.14 - selectP * 0.3,
        0.16
      );
      selectedRightRef.current.scale.setScalar(0.42 + selectP * 0.14);
    }

    if (dimGreenMatRef.current) {
      dimGreenMatRef.current.opacity = (0.75 - selectP * 0.45) * vis;
    }

    if (surroundingInstRef.current) {
      for (let idx = 0; idx < SURROUNDING_GREEN_BEANS.length; idx++) {
        const cfg = SURROUNDING_GREEN_BEANS[idx];
        dummy.position.set(
          cfg.pos[0] * (1 + selectP * 0.3),
          cfg.pos[1] - selectP * 0.45 + Math.sin(t * 0.4 + idx) * 0.08,
          cfg.pos[2] - selectP * 0.9
        );
        dummy.rotation.set(
          cfg.rot[0] + t * 0.08,
          cfg.rot[1] + t * 0.1,
          cfg.rot[2]
        );
        dummy.scale.setScalar(cfg.scale);
        dummy.updateMatrix();
        surroundingInstRef.current.setMatrixAt(idx, dummy.matrix);
      }
      surroundingInstRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef}>
      <ambientLight color="#2B1B16" intensity={0.35} />
      <directionalLight
        position={[2.4, 2.8, 3.0]}
        color="#F3E5D0"
        intensity={1.7}
      />
      <spotLight
        position={[-2.2, 1.8, -1.8]}
        color="#B77A4A"
        intensity={8.5}
        angle={0.6}
        penumbra={0.85}
      />

      <mesh ref={leftShellRef} geometry={leftShellGeo} material={shellMat} />
      <mesh ref={rightShellRef} geometry={rightShellGeo} material={shellMat} />

      <mesh
        ref={selectedLeftRef}
        geometry={beanGeo}
        material={selectedGreenMat}
        position={[-0.18, 0, 0]}
        scale={0.42}
      />
      <mesh
        ref={selectedRightRef}
        geometry={beanGeo}
        material={selectedGreenMat}
        position={[0.18, 0, 0]}
        scale={0.42}
      />

      {/* Surrounding green beans — 1 instanced draw call */}
      <instancedMesh
        ref={surroundingInstRef}
        args={[beanGeo, dimGreenMat, SURROUNDING_GREEN_BEANS.length]}
      />
    </group>
  );
}
