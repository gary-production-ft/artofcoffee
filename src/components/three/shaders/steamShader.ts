import * as THREE from "three";

/**
 * Lightweight 2-octave procedural vapor shader for organic rising steam (Scene 08)
 * and subtle heat shimmer (Scene 04).
 */
export function createSteamShaderMaterial(
  tint = "#F3EBDD",
  opacity = 0.22
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.NormalBlending,
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: opacity },
      uTint: { value: new THREE.Color(tint) },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;

      void main() {
        vUv = uv;
        vec3 pos = position;
        float sway = sin(uv.y * 4.5 - uTime * 1.15 + pos.x * 2.0) * 0.08 * uv.y;
        pos.x += sway;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision mediump float;
      uniform float uTime;
      uniform float uOpacity;
      uniform vec3 uTint;
      varying vec2 vUv;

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
        vec2 uv = vUv;
        float rise = noise(vec2(uv.x * 3.4, uv.y * 2.8 - uTime * 0.45)) * 0.65
                   + noise(vec2(uv.x * 6.5 + 1.4, uv.y * 5.0 - uTime * 0.72)) * 0.35;

        float horizMask = smoothstep(0.0, 0.38, uv.x) * smoothstep(1.0, 0.62, uv.x);
        float vertMask = smoothstep(0.0, 0.2, uv.y) * smoothstep(1.0, 0.22, uv.y);

        float alpha = smoothstep(0.32, 0.78, rise) * horizMask * vertMask * uOpacity;
        gl_FragColor = vec4(uTint, alpha);
      }
    `,
  });
}
