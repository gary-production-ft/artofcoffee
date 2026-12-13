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

/**
 * Pre-bakes the flow-and-fold Rosetta Latte Art + tiger-stripe crema into a single
 * high-contrast CanvasTexture once at mount, avoiding expensive per-pixel FBM loops
 * on every frame.
 */
export function createLatteArtBakedTexture(
  size = 512,
  anisotropy = 8
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(size, size);

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const u = px / size;
      const v = py / size;
      const x = (u - 0.5) * 2;
      const y = (v - 0.5) * 2;
      const r = Math.hypot(x, y);

      // 2-octave organic crema variation
      const n =
        smoothNoise2D(u * 9, v * 9) * 0.65 +
        smoothNoise2D(u * 22, v * 22) * 0.35;

      // Rich tiger-stripe crema base
      const cremaTone = Math.max(0, Math.min(1, (n - 0.25) / 0.55));
      let cr = 62 + cremaTone * 98;
      let cg = 29 + cremaTone * 62;
      let cb = 14 + cremaTone * 30;

      // Flow-and-fold rosetta geometry
      const stemPull = Math.exp(-Math.abs(x) * 8.5) * 0.4;
      const qy = y + stemPull;

      const envelope =
        Math.max(0, Math.min(1, (0.72 - Math.abs(qy)) / 0.52)) *
        Math.max(0, Math.min(1, (0.76 - Math.abs(x)) / 0.58));

      const foldWave = Math.sin((qy + 0.12) * 11.5 - Math.abs(x) * 5.2 + n * 1.1);
      const leafMask = Math.max(0, Math.min(1, (foldWave - 0.05) / 0.5)) * envelope;

      // Heart crown at top
      const hx = x;
      const hy = qy - 0.26 - Math.sqrt(Math.abs(hx)) * 0.38;
      const hDist = Math.hypot(hx, hy);
      const heartMask = Math.max(0, Math.min(1, (0.34 - hDist) / 0.16));

      const rosetta = Math.max(leafMask, heartMask * 0.95);

      // Dark crema fold outline for sharp micro-contrast
      const border =
        Math.max(0, Math.min(1, foldWave / 0.22)) *
        (1 - Math.max(0, Math.min(1, (foldWave - 0.22) / 0.28))) *
        envelope;
      cr *= 1 - border * 0.28;
      cg *= 1 - border * 0.28;
      cb *= 1 - border * 0.28;

      // Warm Cream microfoam (#F3EBDD)
      const mr = 243;
      const mg = 235;
      const mb = 221;

      let outR = cr + (mr - cr) * rosetta;
      let outG = cg + (mg - cg) * rosetta;
      let outB = cb + (mb - cb) * rosetta;

      // Slight rim meniscus darkening
      const meniscus = Math.max(0, Math.min(1, (r - 0.85) / 0.15));
      outR *= 1 - meniscus * 0.38;
      outG *= 1 - meniscus * 0.38;
      outB *= 1 - meniscus * 0.38;

      const idx = (py * size + px) * 4;
      img.data[idx] = Math.max(0, Math.min(255, Math.round(outR)));
      img.data[idx + 1] = Math.max(0, Math.min(255, Math.round(outG)));
      img.data[idx + 2] = Math.max(0, Math.min(255, Math.round(outB)));
      img.data[idx + 3] = Math.round(rosetta * 255); // Alpha channel stores reveal mask
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Scene 06 (Extraction): Lightweight 2-octave tiger-stripe crema shader.
 */
export function createCremaShaderMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uOpacity: { value: 1 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;

      void main() {
        vUv = uv;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPosition.xyz;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      precision mediump float;
      uniform float uTime;
      uniform float uProgress;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        float r = length(p);
        if (r > 1.0) discard;

        float angle = atan(p.y, p.x);
        float swirl = noise(p * 3.5 + vec2(uTime * 0.14, -uTime * 0.1)) * 0.65
                    + noise(p * 8.0 - uTime * 0.08) * 0.35;

        float spread = smoothstep(0.1, 0.85, uProgress) * 1.12;
        float stripe = sin(r * 16.0 - uProgress * 6.0 + swirl * 5.0 + sin(angle * 3.0) * 0.7);
        float tiger = smoothstep(-0.35, 0.65, stripe);

        vec3 darkEspresso = vec3(0.09, 0.045, 0.025);
        vec3 cremaCol = mix(vec3(0.38, 0.19, 0.08), vec3(0.72, 0.45, 0.22), tiger * 0.85 + swirl * 0.15);
        float cremaMask = smoothstep(spread, spread - 0.28, r + (swirl - 0.5) * 0.22);

        vec3 col = mix(darkEspresso, cremaCol, cremaMask);
        float meniscus = smoothstep(0.84, 1.0, r);
        col *= 1.0 - meniscus * 0.35;

        vec3 viewDir = normalize(vViewPos);
        vec3 halfDir = normalize(normalize(vec3(0.4, 0.8, 0.35)) + viewDir);
        float spec = pow(max(dot(normalize(vNormal), halfDir), 0.0), 40.0);
        col += vec3(0.95, 0.86, 0.72) * spec * (0.28 + 0.22 * meniscus);

        gl_FragColor = vec4(col, uOpacity);
      }
    `,
  });
}

/**
 * Scene 07 & 08: Samples pre-baked Rosetta texture and animates only the reveal mask,
 * glossy microfoam sheen, and rim meniscus — zero per-frame FBM loops.
 */
export function createLatteArtShaderMaterial(
  bakedTexture: THREE.Texture
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uPourProgress: { value: 0 },
      uOpacity: { value: 1 },
      uBakedMap: { value: bakedTexture },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;

      void main() {
        vUv = uv;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPosition.xyz;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      precision mediump float;
      uniform float uPourProgress;
      uniform float uOpacity;
      uniform sampler2D uBakedMap;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;

      void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        float r = length(p);
        if (r > 1.0) discard;

        vec4 baked = texture2D(uBakedMap, vUv);
        vec3 finalCol = baked.rgb;
        float rosettaAlpha = baked.a;

        // Progressive bottom-to-top pour reveal mask
        float revealSweep = smoothstep(-0.75 + uPourProgress * 1.55, -0.92 + uPourProgress * 1.55, -p.y);
        float cremaBaseMix = mix(0.25, 1.0, revealSweep);

        vec3 darkCrema = vec3(0.28, 0.14, 0.06);
        vec3 col = mix(darkCrema, finalCol, cremaBaseMix);

        // Glossy microfoam sheen & meniscus rim specular
        float meniscus = smoothstep(0.86, 1.0, r);
        vec3 viewDir = normalize(vViewPos);
        vec3 halfDir = normalize(normalize(vec3(0.45, 0.85, 0.35)) + viewDir);
        float spec = pow(max(dot(normalize(vNormal), halfDir), 0.0), 56.0);
        float sheen = mix(0.2, 0.45, rosettaAlpha * revealSweep) + meniscus * 0.3;
        col += vec3(0.98, 0.94, 0.86) * spec * sheen;

        float fresnel = pow(1.0 - max(dot(normalize(vNormal), viewDir), 0.0), 3.0);
        col += vec3(0.72, 0.48, 0.29) * fresnel * 0.14;

        gl_FragColor = vec4(col, uOpacity);
      }
    `,
  });
}
