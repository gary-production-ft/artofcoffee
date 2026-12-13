import * as THREE from "three";

function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function smoothNoise2D(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm2D(x: number, y: number, octaves = 4): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    value += amp * smoothNoise2D(x * freq, y * freq);
    freq *= 2.03;
    amp *= 0.5;
  }
  return value;
}

export interface SurfaceTextures {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

/**
 * Tactile handmade ceramic stoneware textures:
 * warm cream-oat glaze with soft mineral speckles and gentle wheel-throwing rings.
 */
export function createCeramicTextures(
  size = 512,
  variant: "cream" | "espresso" = "cream",
  anisotropy = 8
): SurfaceTextures {
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const colorCtx = colorCanvas.getContext("2d")!;
  const colorImg = colorCtx.createImageData(size, size);

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size;
  roughCanvas.height = size;
  const roughCtx = roughCanvas.getContext("2d")!;
  const roughImg = roughCtx.createImageData(size, size);

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bumpCtx = bumpCanvas.getContext("2d")!;
  const bumpImg = bumpCtx.createImageData(size, size);

  const baseR = variant === "cream" ? 232 : 52;
  const baseG = variant === "cream" ? 220 : 35;
  const baseB = variant === "cream" ? 202 : 28;

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const u = px / size;
      const v = py / size;

      const clayVariation = fbm2D(u * 8, v * 8, 3);
      const wheelRing = Math.sin(v * Math.PI * 36) * 0.5 + 0.5;
      const speckleSeed = hash2(Math.floor(u * 140), Math.floor(v * 140));
      const isSpeckle = speckleSeed > 0.986 ? 1 : 0;

      const tone = (clayVariation - 0.5) * 18 + (wheelRing - 0.5) * 6;
      const speckDark = isSpeckle * (variant === "cream" ? 72 : 22);

      const r = Math.max(0, Math.min(255, baseR + tone - speckDark));
      const g = Math.max(0, Math.min(255, baseG + tone * 0.9 - speckDark));
      const b = Math.max(0, Math.min(255, baseB + tone * 0.8 - speckDark));

      // Satin-matte ceramic glaze (roughness ~0.34 - 0.55, never chrome)
      const rough = Math.floor(
        (0.36 + clayVariation * 0.14 + isSpeckle * 0.12) * 255
      );
      const bump = Math.floor(
        (0.45 + wheelRing * 0.25 + clayVariation * 0.2 - isSpeckle * 0.15) * 255
      );

      const idx = (py * size + px) * 4;
      colorImg.data[idx] = r;
      colorImg.data[idx + 1] = g;
      colorImg.data[idx + 2] = b;
      colorImg.data[idx + 3] = 255;

      roughImg.data[idx] = rough;
      roughImg.data[idx + 1] = rough;
      roughImg.data[idx + 2] = rough;
      roughImg.data[idx + 3] = 255;

      bumpImg.data[idx] = bump;
      bumpImg.data[idx + 1] = bump;
      bumpImg.data[idx + 2] = bump;
      bumpImg.data[idx + 3] = 255;
    }
  }

  colorCtx.putImageData(colorImg, 0, 0);
  roughCtx.putImageData(roughImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = anisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.anisotropy = anisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = anisotropy;

  return { map, roughnessMap, bumpMap };
}

/**
 * Warm walnut wood table texture with longitudinal grain and oiled satin roughness.
 */
export function createWalnutTextures(
  size = 512,
  anisotropy = 8
): SurfaceTextures {
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const colorCtx = colorCanvas.getContext("2d")!;
  const colorImg = colorCtx.createImageData(size, size);

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size;
  roughCanvas.height = size;
  const roughCtx = roughCanvas.getContext("2d")!;
  const roughImg = roughCtx.createImageData(size, size);

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bumpCtx = bumpCanvas.getContext("2d")!;
  const bumpImg = bumpCtx.createImageData(size, size);

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const u = px / size;
      const v = py / size;

      const warp = fbm2D(u * 4, v * 1.8, 3) * 0.4;
      const ring = Math.sin((u * 18 + warp * 8) * Math.PI) * 0.5 + 0.5;
      const fiber = fbm2D(u * 40, v * 5, 3);

      const grain = ring * 0.6 + fiber * 0.4;
      const r = Math.floor(44 + grain * 38);
      const g = Math.floor(28 + grain * 24);
      const b = Math.floor(21 + grain * 17);

      const rough = Math.floor((0.48 + (1 - grain) * 0.24) * 255);
      const bump = Math.floor((0.35 + grain * 0.45) * 255);

      const idx = (py * size + px) * 4;
      colorImg.data[idx] = r;
      colorImg.data[idx + 1] = g;
      colorImg.data[idx + 2] = b;
      colorImg.data[idx + 3] = 255;

      roughImg.data[idx] = rough;
      roughImg.data[idx + 1] = rough;
      roughImg.data[idx + 2] = rough;
      roughImg.data[idx + 3] = 255;

      bumpImg.data[idx] = bump;
      bumpImg.data[idx + 1] = bump;
      bumpImg.data[idx + 2] = bump;
      bumpImg.data[idx + 3] = 255;
    }
  }

  colorCtx.putImageData(colorImg, 0, 0);
  roughCtx.putImageData(roughImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  map.anisotropy = anisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2, 2);
  roughnessMap.anisotropy = anisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);
  bumpMap.anisotropy = anisotropy;

  return { map, roughnessMap, bumpMap };
}

/**
 * Handmade ceramic cup profile via LatheGeometry (thick organic rim & foot ring).
 */
export function createHandmadeCupGeometry(
  scale = 1,
  segments = 56
): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.46, 0.0),
    new THREE.Vector2(0.48, 0.04),
    new THREE.Vector2(0.56, 0.1),
    new THREE.Vector2(0.78, 0.34),
    new THREE.Vector2(0.92, 0.68),
    new THREE.Vector2(0.98, 0.94),
    new THREE.Vector2(0.99, 0.99),
    new THREE.Vector2(0.93, 1.0),
    new THREE.Vector2(0.89, 0.95),
    new THREE.Vector2(0.84, 0.68),
    new THREE.Vector2(0.7, 0.34),
    new THREE.Vector2(0.48, 0.14),
    new THREE.Vector2(0.0, 0.11),
  ].map((p) => p.multiplyScalar(scale));

  const geom = new THREE.LatheGeometry(pts, segments);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Matching handmade ceramic saucer profile.
 */
export function createSaucerGeometry(
  scale = 1,
  segments = 56
): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.62, 0.0),
    new THREE.Vector2(0.7, 0.03),
    new THREE.Vector2(1.18, 0.09),
    new THREE.Vector2(1.42, 0.17),
    new THREE.Vector2(1.44, 0.2),
    new THREE.Vector2(1.4, 0.22),
    new THREE.Vector2(1.14, 0.13),
    new THREE.Vector2(0.64, 0.07),
    new THREE.Vector2(0.0, 0.06),
  ].map((p) => p.multiplyScalar(scale));

  const geom = new THREE.LatheGeometry(pts, segments);
  geom.computeVertexNormals();
  return geom;
}
