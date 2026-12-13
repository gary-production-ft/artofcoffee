"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { QUALITY_TIERS, QualityTier } from "@/lib/qualityConfig";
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
import { createSteamShaderMaterial } from "../shaders/steamShader";

interface Scene08FinalCupProps {
  localProgressRef: React.MutableRefObject<number>;
  visibilityRef: React.MutableRefObject<number>;
  qualityTier: QualityTier;
}

export function Scene08FinalCup({
  localProgressRef,
  visibilityRef,
  qualityTier,
}: Scene08FinalCupProps) {
  const settings = QUALITY_TIERS[qualityTier];
  const groupRef = useRef<THREE.Group>(null);
  const tableRigRef = useRef<THREE.Group>(null);
  const sweepLightRef = useRef<THREE.SpotLight>(null);
  const latteMainRef = useRef<THREE.ShaderMaterial | null>(null);
  const latteSecondRef = useRef<THREE.ShaderMaterial | null>(null);
  const steam1Ref = useRef<THREE.ShaderMaterial | null>(null);
  const steam2Ref = useRef<THREE.ShaderMaterial | null>(null);

  const cupGeo = useMemo(() => createHandmadeCupGeometry(0.95, 48), []);
  const saucerGeo = useMemo(() => createSaucerGeometry(0.95, 48), []);
  const ceramicCreamTex = useMemo(
    () =>
      createCeramicTextures(settings.textureSize, "cream", settings.anisotropy),
    [settings.textureSize, settings.anisotropy]
  );
  const ceramicEspressoTex = useMemo(
    () =>
      createCeramicTextures(
        settings.textureSize,
        "espresso",
        settings.anisotropy
      ),
    [settings.textureSize, settings.anisotropy]
  );
  const walnutTex = useMemo(
    () => createWalnutTextures(settings.textureSize, settings.anisotropy),
    [settings.textureSize, settings.anisotropy]
  );
  const bakedLatteTex = useMemo(
    () => createLatteArtBakedTexture(settings.textureSize, settings.anisotropy),
    [settings.textureSize, settings.anisotropy]
  );

  const latteMatMain = useMemo(
    () => createLatteArtShaderMaterial(bakedLatteTex),
    [bakedLatteTex]
  );
  const latteMatSecond = useMemo(
    () => createLatteArtShaderMaterial(bakedLatteTex),
    [bakedLatteTex]
  );
  const steamMat1 = useMemo(
    () => createSteamShaderMaterial("#F3EBDD", 0.2),
    []
  );
  const steamMat2 = useMemo(
    () => createSteamShaderMaterial("#F3EBDD", 0.16),
    []
  );

  const creamCeramicMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: ceramicCreamTex.map,
        roughnessMap: ceramicCreamTex.roughnessMap,
        bumpMap: ceramicCreamTex.bumpMap,
        bumpScale: 0.015,
        roughness: 0.48,
        metalness: 0.02,
      }),
    [ceramicCreamTex]
  );

  const espressoCeramicMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: ceramicEspressoTex.map,
        roughnessMap: ceramicEspressoTex.roughnessMap,
        bumpMap: ceramicEspressoTex.bumpMap,
        bumpScale: 0.015,
        roughness: 0.45,
        metalness: 0.03,
      }),
    [ceramicEspressoTex]
  );

  const walnutMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: walnutTex.map,
        roughnessMap: walnutTex.roughnessMap,
        bumpMap: walnutTex.bumpMap,
        bumpScale: 0.022,
        roughness: 0.62,
        metalness: 0.02,
      }),
    [walnutTex]
  );

  const spoonMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#B77A4A"),
        roughness: 0.32,
        metalness: 0.72,
      }),
    []
  );

  useEffect(() => {
    latteMainRef.current = latteMatMain;
    latteSecondRef.current = latteMatSecond;
    steam1Ref.current = steamMat1;
    steam2Ref.current = steamMat2;
    return () => {
      cupGeo.dispose();
      saucerGeo.dispose();
      ceramicCreamTex.map.dispose();
      ceramicCreamTex.roughnessMap.dispose();
      ceramicCreamTex.bumpMap.dispose();
      ceramicEspressoTex.map.dispose();
      ceramicEspressoTex.roughnessMap.dispose();
      ceramicEspressoTex.bumpMap.dispose();
      walnutTex.map.dispose();
      walnutTex.roughnessMap.dispose();
      walnutTex.bumpMap.dispose();
      bakedLatteTex.dispose();
      latteMatMain.dispose();
      latteMatSecond.dispose();
      steamMat1.dispose();
      steamMat2.dispose();
      creamCeramicMat.dispose();
      espressoCeramicMat.dispose();
      walnutMat.dispose();
      spoonMat.dispose();
    };
  }, [
    cupGeo,
    saucerGeo,
    ceramicCreamTex,
    ceramicEspressoTex,
    walnutTex,
    bakedLatteTex,
    latteMatMain,
    latteMatSecond,
    steamMat1,
    steamMat2,
    creamCeramicMat,
    espressoCeramicMat,
    walnutMat,
    spoonMat,
  ]);

  useFrame((state) => {
    const p = localProgressRef.current;
    const vis = visibilityRef.current;
    const t = state.clock.elapsedTime;

    if (groupRef.current) {
      groupRef.current.visible = vis > 0.01;
    }

    if (tableRigRef.current) {
      const pull = THREE.MathUtils.smoothstep(p, 0.05, 0.92);
      const scale = THREE.MathUtils.lerp(1.55, 0.88, pull);
      tableRigRef.current.scale.setScalar(scale);
      tableRigRef.current.position.set(
        THREE.MathUtils.lerp(0.65, 0.0, pull),
        THREE.MathUtils.lerp(-0.95, -0.45, pull),
        THREE.MathUtils.lerp(1.15, -0.35, pull)
      );
      tableRigRef.current.rotation.x = THREE.MathUtils.lerp(0.92, 0.42, pull);
      tableRigRef.current.rotation.y =
        THREE.MathUtils.lerp(-0.1, 0.34, pull) + Math.sin(t * 0.16) * 0.03;
    }

    if (sweepLightRef.current) {
      sweepLightRef.current.position.x = THREE.MathUtils.lerp(-3.2, 3.2, p);
      sweepLightRef.current.intensity = 6.5 * vis;
    }

    if (latteMainRef.current) {
      latteMainRef.current.uniforms.uTime.value = t;
      latteMainRef.current.uniforms.uPourProgress.value = 1.0;
      latteMainRef.current.uniforms.uOpacity.value = vis;
    }

    if (latteSecondRef.current) {
      latteSecondRef.current.uniforms.uTime.value = t + 1.5;
      latteSecondRef.current.uniforms.uPourProgress.value = 0.92;
      latteSecondRef.current.uniforms.uOpacity.value = vis;
    }

    if (steam1Ref.current) {
      steam1Ref.current.uniforms.uTime.value = t;
      steam1Ref.current.uniforms.uOpacity.value =
        (qualityTier === "low" ? 0.14 : 0.22) * vis;
    }

    if (steam2Ref.current) {
      steam2Ref.current.uniforms.uTime.value = t + 2.2;
      steam2Ref.current.uniforms.uOpacity.value =
        (qualityTier === "low" ? 0.1 : 0.16) * vis;
    }
  });

  return (
    <group ref={groupRef}>
      <ambientLight color="#2B1B16" intensity={0.42} />
      <directionalLight position={[2.8, 3.8, 2.5]} color="#F5E3CB" intensity={1.95} />
      <spotLight
        ref={sweepLightRef}
        position={[-2.5, 3.0, 2.2]}
        color="#E5A86E"
        intensity={6.5}
        angle={0.48}
        penumbra={0.9}
      />

      <group ref={tableRigRef}>
        <mesh
          material={walnutMat}
          position={[0, -0.06, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[10, 8]} />
        </mesh>

        <group position={[-0.85, 0, 0.35]}>
          <mesh geometry={saucerGeo} material={creamCeramicMat} />
          <mesh
            geometry={cupGeo}
            material={creamCeramicMat}
            position={[0, 0.08, 0]}
          />
          <mesh
            material={latteMatMain}
            position={[0, 0.96, 0]}
            rotation={[-Math.PI / 2, 0, 0.2]}
          >
            <circleGeometry args={[0.85, 52]} />
          </mesh>

          <group position={[0.92, 0.18, 0.15]} rotation={[0.04, -0.4, 0]}>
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

          <mesh position={[0, 1.75, 0]} material={steamMat1}>
            <planeGeometry args={[1.3, 1.6, 6, 8]} />
          </mesh>
        </group>

        <group position={[1.05, 0, -0.45]} scale={0.92}>
          <mesh geometry={saucerGeo} material={espressoCeramicMat} />
          <mesh
            geometry={cupGeo}
            material={espressoCeramicMat}
            position={[0, 0.08, 0]}
          />
          <mesh
            material={latteMatSecond}
            position={[0, 0.96, 0]}
            rotation={[-Math.PI / 2, 0, -0.35]}
          >
            <circleGeometry args={[0.85, 52]} />
          </mesh>
          <mesh position={[0, 1.7, 0]} material={steamMat2}>
            <planeGeometry args={[1.15, 1.45, 6, 8]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
