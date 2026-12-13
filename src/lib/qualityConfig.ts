export type QualityTier = "high" | "medium" | "low";

export interface QualityTierSettings {
  tier: QualityTier;
  dpr: [number, number];
  anisotropy: number;
  textureSize: number;
  sequenceResolution: "1080p" | "720p";
  backdropBlur: boolean;
  contactShadows: boolean;
  envResolution: number;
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
    dpr: [1, 2],
    anisotropy: 16,
    textureSize: 1024,
    sequenceResolution: "1080p",
    backdropBlur: true,
    contactShadows: true,
    envResolution: 256,
    postprocessing: {
      smaa: true,
      bloom: true,
      bloomIntensity: 0.24,
      vignette: true,
    },
  },
  medium: {
    tier: "medium",
    dpr: [1, 1.5],
    anisotropy: 8,
    textureSize: 512,
    sequenceResolution: "720p",
    backdropBlur: false,
    contactShadows: true,
    envResolution: 128,
    postprocessing: {
      smaa: true,
      bloom: false,
      bloomIntensity: 0,
      vignette: true,
    },
  },
  low: {
    tier: "low",
    dpr: [1, 1.25],
    anisotropy: 4,
    textureSize: 512,
    sequenceResolution: "720p",
    backdropBlur: false,
    contactShadows: false,
    envResolution: 64,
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
export const EDITORIAL_EASE = [0.16, 1, 0.3, 1] as const; // expo.out equivalent
export const EDITORIAL_EASE_GSAP = "expo.out";
export const EDITORIAL_EASE_CSS = "cubic-bezier(0.16, 1, 0.3, 1)";
