export type QualityTier = "high" | "medium" | "low";

export interface QualityTierSettings {
  tier: QualityTier;
  dpr: [number, number];
  maxParticles: number;
  roastBeanCount: number;
  anisotropy: number;
  textureSize: number;
  heroTextureSize: number;
  beanSegments: [number, number];
  backdropBlur: boolean;
  postprocessing: {
    smaa: boolean;
    bloom: boolean;
    bloomIntensity: number;
    vignette: boolean;
  };
}

/**
 * Single source of truth for all adaptive quality tier settings.
 * Auto-selected by device capability and stepped down smoothly if FPS < 50 for 2s.
 */
export const QUALITY_TIERS: Record<QualityTier, QualityTierSettings> = {
  high: {
    tier: "high",
    dpr: [1, 1.75],
    maxParticles: 240,
    roastBeanCount: 22,
    anisotropy: 16,
    textureSize: 1024,
    heroTextureSize: 1024,
    beanSegments: [64, 48],
    backdropBlur: true,
    postprocessing: {
      smaa: true,
      bloom: true,
      bloomIntensity: 0.28,
      vignette: true,
    },
  },
  medium: {
    tier: "medium",
    dpr: [1, 1.35],
    maxParticles: 120,
    roastBeanCount: 14,
    anisotropy: 8,
    textureSize: 512,
    heroTextureSize: 512,
    beanSegments: [44, 34],
    backdropBlur: false,
    postprocessing: {
      smaa: true,
      bloom: true,
      bloomIntensity: 0.2,
      vignette: true,
    },
  },
  low: {
    tier: "low",
    dpr: [1, 1.2],
    maxParticles: 70,
    roastBeanCount: 10,
    anisotropy: 4,
    textureSize: 256,
    heroTextureSize: 512,
    beanSegments: [32, 24],
    backdropBlur: false,
    postprocessing: {
      smaa: false,
      bloom: false,
      bloomIntensity: 0,
      vignette: true,
    },
  },
};

export function selectInitialQualityTier(): QualityTier {
  if (typeof window === "undefined") return "high";
  const narrow = window.innerWidth < 768;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const cores =
    typeof navigator !== "undefined" &&
    typeof navigator.hardwareConcurrency === "number"
      ? navigator.hardwareConcurrency
      : 8;
  const mem =
    typeof navigator !== "undefined" &&
    "deviceMemory" in navigator &&
    typeof (navigator as unknown as { deviceMemory?: number }).deviceMemory ===
      "number"
      ? (navigator as unknown as { deviceMemory: number }).deviceMemory
      : 8;

  if (narrow || coarse) {
    return cores <= 4 || mem <= 4 ? "low" : "medium";
  }
  if (cores <= 4 || mem <= 4) {
    return "medium";
  }
  return "high";
}

export function stepDownQualityTier(current: QualityTier): QualityTier {
  if (current === "high") return "medium";
  if (current === "medium") return "low";
  return "low";
}

/**
 * Shared editorial easing tokens across GSAP, Framer Motion, and CSS.
 */
export const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;
export const EDITORIAL_EASE_CSS = "cubic-bezier(0.22, 1, 0.36, 1)";
