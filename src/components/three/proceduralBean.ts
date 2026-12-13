import * as THREE from "three";

/**
 * Deterministic hash-based 2D value noise for procedural roast textures.
 */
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
  let amplitude = 0.5;
  let frequency = 1;
  for (let i = 0; i < octaves; i++) {
    value += amplitude * smoothNoise2D(x * frequency, y * frequency);
    frequency *= 2.04;
    amplitude *= 0.5;
  }
  return value;
}

/**
 * Builds a procedural coffee bean BufferGeometry:
 * - Deformed sphere elongated along Y, narrowed along X
 * - Flattened ventral face (+Z) with a realistic S-curved center crease
 * - Convex dorsal dome (-Z) with subtle organic asymmetry
 */
export function createCoffeeBeanGeometry(
  widthSegments = 72,
  heightSegments = 54
): THREE.BufferGeometry {
  const geometry = new THREE.SphereGeometry(1, widthSegments, heightSegments);
  const pos = geometry.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // Base bean proportions
    x *= 0.86;
    y *= 1.28;
    z *= 0.68;

    // Taper ends slightly into an organic oval
    const tipTaper = 1 - 0.14 * Math.pow(Math.abs(y) / 1.28, 2.2);
    x *= tipTaper;
    z *= tipTaper;

    // Flatten the ventral side (+Z) and dome the dorsal side (-Z)
    if (z > 0) {
      z *= 0.42;
    } else {
      z *= 1.08;
    }

    // S-curved center crease along the ventral face (+Z)
    const sCurveOffset = Math.sin(y * 2.15) * 0.085;
    const distFromCrease = Math.abs(x - sCurveOffset);

    if (z > -0.05) {
      // Narrow deep cleft in the center
      const creaseProfile = Math.exp(-Math.pow(distFromCrease / 0.115, 2));
      const verticalMask = Math.max(0, 1 - Math.pow(Math.abs(y) / 1.18, 3.2));
      const creaseDepth = 0.34 * creaseProfile * verticalMask;
      z -= creaseDepth;

      // Subtle raised lip flanking the crease
      const lipProfile =
        Math.exp(-Math.pow((distFromCrease - 0.16) / 0.12, 2)) * verticalMask;
      z += 0.045 * lipProfile;
    }

    // Subtle organic surface undulation
    const micro =
      (fbm2D(x * 3.1 + 4.2, y * 2.7 + 1.9, 3) - 0.5) * 0.032;
    x += micro * 0.6;
    z += micro;

    pos.setXYZ(i, x, y, z);
  }

  pos.needsUpdate = true;
  geometry.computeVertexNormals();
  return geometry;
}

export interface BeanTextures {
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

/**
 * Generates procedural bump & roughness maps for roasted coffee beans.
 * Matte-satin roasted surface (no glossy plastic or metallic sheen).
 */
export function createBeanTextures(
  size = 512,
  anisotropy = 8
): BeanTextures {
  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bumpCtx = bumpCanvas.getContext("2d")!;
  const bumpImg = bumpCtx.createImageData(size, size);

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size;
  roughCanvas.height = size;
  const roughCtx = roughCanvas.getContext("2d")!;
  const roughImg = roughCtx.createImageData(size, size);

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const u = px / size;
      const v = py / size;

      // Multi-octave roast grain + longitudinal fiber
      const baseNoise = fbm2D(u * 14, v * 14, 4);
      const finePores = fbm2D(u * 48 + 11.3, v * 48 + 7.1, 3);
      const fiber = smoothNoise2D(u * 32, v * 6) * 0.25;

      const bumpVal = Math.max(
        0,
        Math.min(255, Math.floor((baseNoise * 0.55 + finePores * 0.3 + fiber) * 255))
      );

      // Roughness kept in realistic roasted bean range (~0.45 to ~0.78)
      const roughNorm = 0.45 + (1 - baseNoise) * 0.22 + finePores * 0.11;
      const roughVal = Math.max(
        110,
        Math.min(205, Math.floor(roughNorm * 255))
      );

      const idx = (py * size + px) * 4;
      bumpImg.data[idx] = bumpVal;
      bumpImg.data[idx + 1] = bumpVal;
      bumpImg.data[idx + 2] = bumpVal;
      bumpImg.data[idx + 3] = 255;

      roughImg.data[idx] = roughVal;
      roughImg.data[idx + 1] = roughVal;
      roughImg.data[idx + 2] = roughVal;
      roughImg.data[idx + 3] = 255;
    }
  }

  bumpCtx.putImageData(bumpImg, 0, 0);
  roughCtx.putImageData(roughImg, 0, 0);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = anisotropy;
  bumpMap.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.anisotropy = anisotropy;
  roughnessMap.needsUpdate = true;

  return { bumpMap, roughnessMap };
}

/**
 * Generates a soft radial bokeh sprite texture for floating dust particles.
 */
export function createDustTexture(size = 64): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  const half = size / 2;
  const gradient = ctx.createRadialGradient(half, half, 0, half, half, half);
  gradient.addColorStop(0, "rgba(243, 235, 221, 1)");
  gradient.addColorStop(0.28, "rgba(216, 198, 172, 0.65)");
  gradient.addColorStop(0.65, "rgba(183, 122, 74, 0.18)");
  gradient.addColorStop(1, "rgba(23, 20, 17, 0)");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}
