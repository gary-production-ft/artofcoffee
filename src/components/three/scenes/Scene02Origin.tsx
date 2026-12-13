"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { QualityTier } from "@/lib/qualityConfig";

interface Scene02OriginProps {
  localProgressRef: React.MutableRefObject<number>;
  visibilityRef: React.MutableRefObject<number>;
  qualityTier: QualityTier;
}

function createLeafGeometry(): THREE.ShapeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.32, 0.25, 0.36, 0.85, 0, 1.25);
  shape.bezierCurveTo(-0.36, 0.85, -0.32, 0.25, 0, 0);
  const geom = new THREE.ShapeGeometry(shape, 16);
  const pos = geom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const x = pos.getX(i);
    const arch = Math.sin((y / 1.25) * Math.PI) * 0.14 - Math.abs(x) * 0.18;
    pos.setZ(i, arch);
  }
  pos.needsUpdate = true;
  geom.computeVertexNormals();
  return geom;
}

function createBranchGeometry(): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.6, 0.85, -0.7),
    new THREE.Vector3(-1.1, 0.42, -0.25),
    new THREE.Vector3(0.0, 0.18, 0.0),
    new THREE.Vector3(1.2, -0.05, 0.2),
    new THREE.Vector3(2.4, -0.38, -0.15),
  ]);
  return new THREE.TubeGeometry(curve, 32, 0.065, 10, false);
}

export function Scene02Origin({
  localProgressRef,
  visibilityRef,
  qualityTier,
}: Scene02OriginProps) {
  const groupRef = useRef<THREE.Group>(null);
  const branchGroupRef = useRef<THREE.Group>(null);
  const heroCherryRef = useRef<THREE.Mesh>(null);
  const lightShaftRef = useRef<THREE.Mesh>(null);
  const shaftMatRef = useRef<THREE.MeshBasicMaterial | null>(null);

  const cherryGeo = useMemo(() => new THREE.SphereGeometry(0.42, 42, 32), []);
  const leafGeo = useMemo(() => createLeafGeometry(), []);
  const branchGeo = useMemo(() => createBranchGeometry(), []);
  const shaftGeo = useMemo(
    () => new THREE.ConeGeometry(1.9, 6.5, 20, 1, true),
    []
  );

  const cherryMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#7E1618"),
        roughness: 0.24,
        metalness: 0.0,
        clearcoat: 0.65,
        clearcoatRoughness: 0.22,
        sheen: 0.55,
        sheenRoughness: 0.35,
        sheenColor: new THREE.Color("#C93B2B"),
      }),
    []
  );

  const secondaryCherryMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#5E1012"),
        roughness: 0.3,
        clearcoat: 0.45,
        clearcoatRoughness: 0.28,
      }),
    []
  );

  const leafMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#1D2E1E"),
        roughness: 0.42,
        metalness: 0.02,
        side: THREE.DoubleSide,
      }),
    []
  );

  const branchMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#3D2B1F"),
        roughness: 0.85,
        metalness: 0.0,
      }),
    []
  );

  const shaftMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#E5A96E"),
        transparent: true,
        opacity: 0.055,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  useEffect(() => {
    shaftMatRef.current = shaftMat;
    return () => {
      cherryGeo.dispose();
      leafGeo.dispose();
      branchGeo.dispose();
      shaftGeo.dispose();
      cherryMat.dispose();
      secondaryCherryMat.dispose();
      leafMat.dispose();
      branchMat.dispose();
      shaftMat.dispose();
    };
  }, [
    cherryGeo,
    leafGeo,
    branchGeo,
    shaftGeo,
    cherryMat,
    secondaryCherryMat,
    leafMat,
    branchMat,
    shaftMat,
  ]);

  useFrame((state) => {
    const p = localProgressRef.current;
    const vis = visibilityRef.current;
    const t = state.clock.elapsedTime;

    if (groupRef.current) {
      groupRef.current.visible = vis > 0.01;
    }

    if (branchGroupRef.current) {
      const pullBackScale = THREE.MathUtils.lerp(1.42, 0.86, p);
      branchGroupRef.current.scale.setScalar(pullBackScale);
      branchGroupRef.current.position.set(
        THREE.MathUtils.lerp(0.0, -0.15, p),
        THREE.MathUtils.lerp(-0.18, 0.05, p),
        THREE.MathUtils.lerp(0.65, -0.45, p)
      );
      branchGroupRef.current.rotation.y =
        Math.sin(t * 0.25) * 0.04 + (p - 0.5) * 0.18;
      branchGroupRef.current.rotation.z = Math.cos(t * 0.2) * 0.02;
    }

    if (heroCherryRef.current) {
      heroCherryRef.current.rotation.y = t * 0.12;
    }

    if (lightShaftRef.current && shaftMatRef.current) {
      shaftMatRef.current.opacity =
        (qualityTier === "low" ? 0.035 : 0.06) *
        vis *
        THREE.MathUtils.smoothstep(p, 0.1, 0.65);
    }
  });

  return (
    <group ref={groupRef}>
      <ambientLight color="#2B1B16" intensity={0.35} />
      <directionalLight
        position={[2.5, 3.5, 2.2]}
        color="#F3D6B3"
        intensity={1.9}
      />
      <pointLight
        position={[-2.2, 0.6, 1.5]}
        color="#B77A4A"
        intensity={1.5}
        distance={8}
      />

      <mesh
        ref={lightShaftRef}
        geometry={shaftGeo}
        material={shaftMat}
        position={[0.6, 1.4, -1.2]}
        rotation={[0.1, 0, 0.42]}
      />

      <group ref={branchGroupRef}>
        <mesh geometry={branchGeo} material={branchMat} />
        <mesh
          ref={heroCherryRef}
          geometry={cherryGeo}
          material={cherryMat}
          position={[0.0, -0.12, 0.12]}
          scale={[0.92, 1.08, 0.92]}
        />
        <mesh
          geometry={cherryGeo}
          material={secondaryCherryMat}
          position={[-0.68, 0.16, -0.05]}
          scale={[0.72, 0.84, 0.72]}
        />
        <mesh
          geometry={cherryGeo}
          material={secondaryCherryMat}
          position={[0.62, -0.26, 0.22]}
          scale={[0.68, 0.8, 0.68]}
        />
        <mesh
          geometry={cherryGeo}
          material={cherryMat}
          position={[-0.36, 0.04, 0.28]}
          scale={[0.58, 0.68, 0.58]}
        />
        <mesh
          geometry={leafGeo}
          material={leafMat}
          position={[-0.85, 0.42, -0.18]}
          rotation={[0.3, 0.4, 0.9]}
          scale={0.95}
        />
        <mesh
          geometry={leafGeo}
          material={leafMat}
          position={[0.25, 0.2, -0.1]}
          rotation={[-0.25, -0.3, -0.65]}
          scale={1.05}
        />
        <mesh
          geometry={leafGeo}
          material={leafMat}
          position={[1.05, -0.04, 0.12]}
          rotation={[0.2, -0.5, -1.05]}
          scale={0.85}
        />
        <mesh
          geometry={leafGeo}
          material={leafMat}
          position={[-1.5, 0.58, -0.32]}
          rotation={[-0.35, 0.25, 1.15]}
          scale={0.82}
        />
      </group>
    </group>
  );
}
