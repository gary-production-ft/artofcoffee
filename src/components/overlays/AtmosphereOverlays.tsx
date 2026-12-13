"use client";

import React, { useEffect, useRef } from "react";

/**
 * Generates a lightweight 128x128 static film-grain data URL once on mount.
 * Replaces expensive full-viewport animated SVG <feTurbulence> filters.
 */
function createStaticNoiseDataUrl(): string {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  const img = ctx.createImageData(size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.floor(Math.random() * 255);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 18;
  }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL("image/png");
}

/**
 * Lightweight layered depth overlays:
 * - Static pre-rendered tiled noise (zero GPU turbulence / animation cost)
 * - Soft radial vignette and warm light leaks (no CSS blur() filters)
 */
export function AtmosphereOverlays() {
  const grainRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const url = createStaticNoiseDataUrl();
    if (url && grainRef.current) {
      grainRef.current.style.backgroundImage = `url(${url})`;
    }
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      {/* Faint warm light leak — pure radial gradient (no expensive CSS blur) */}
      <div
        className="absolute inset-0 opacity-60"
        style={{
          background:
            "radial-gradient(circle at 88% 8%, rgba(183,122,74,0.09) 0%, rgba(107,63,42,0.03) 35%, rgba(23,20,17,0) 60%), radial-gradient(circle at 10% 92%, rgba(107,63,42,0.08) 0%, rgba(23,20,17,0) 55%)",
        }}
      />

      {/* Soft cinematic vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 75% at 50% 50%, rgba(23,20,17,0) 54%, rgba(23,20,17,0.5) 86%, rgba(23,20,17,0.84) 100%)",
        }}
      />

      {/* Static pre-rendered grain tile */}
      <div
        ref={grainRef}
        className="absolute inset-0 opacity-45"
        style={{
          backgroundRepeat: "repeat",
          backgroundSize: "128px 128px",
        }}
      />
    </div>
  );
}
