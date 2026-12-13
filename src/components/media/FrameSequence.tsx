"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";

interface FrameSequenceProps {
  sequenceId: "grind-extract" | "latte-art";
  basePath: string;
  frameCount?: number;
  resolution: "1080p" | "720p";
  isActive: boolean;
  showSteam?: boolean;
  isReducedMotion?: boolean;
}

function drawGrindExtractFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  p: number
) {
  ctx.clearRect(0, 0, w, h);

  // Warm radial studio backdrop
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.48, w * 0.04, w * 0.5, h * 0.5, w * 0.62);
  bg.addColorStop(0, "#3A2218");
  bg.addColorStop(0.5, "#221510");
  bg.addColorStop(1, "#171411");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const cx = w * 0.5;
  const cy = h * 0.52;
  const cupR = Math.min(w, h) * 0.27;

  // Ceramic cup rim
  ctx.beginPath();
  ctx.arc(cx, cy, cupR * 1.09, 0, Math.PI * 2);
  ctx.fillStyle = "#E5DAC8";
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, cupR, 0, Math.PI * 2);
  ctx.fillStyle = "#1B0F0A";
  ctx.fill();

  // Expanding tiger-stripe crema
  const spread = Math.min(1, p * 1.15);
  if (spread > 0.02) {
    const cremaGrad = ctx.createRadialGradient(
      cx,
      cy,
      cupR * 0.05,
      cx,
      cy,
      cupR * spread
    );
    cremaGrad.addColorStop(0, "#C5834B");
    cremaGrad.addColorStop(0.45, "#8C4E26");
    cremaGrad.addColorStop(0.82, "#4B2512");
    cremaGrad.addColorStop(1, "rgba(27,15,10,0)");
    ctx.fillStyle = cremaGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, cupR * 0.99, 0, Math.PI * 2);
    ctx.fill();

    // Tiger-stripe rings
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, cupR * 0.96, 0, Math.PI * 2);
    ctx.clip();
    for (let i = 0; i < 6; i++) {
      const rRing = cupR * ((0.18 + i * 0.14) * spread);
      ctx.beginPath();
      ctx.arc(cx + Math.sin(i * 1.9 + p * 4) * 6, cy, rRing, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(55, 25, 11, 0.35)";
      ctx.lineWidth = Math.max(2, cupR * 0.035);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Espresso pour stream entering center (fades as extraction completes)
  const streamAlpha = Math.max(0, 1 - Math.max(0, p - 0.72) / 0.25);
  if (streamAlpha > 0.02) {
    const streamGrad = ctx.createLinearGradient(cx, 0, cx, cy);
    streamGrad.addColorStop(0, `rgba(183, 122, 74, ${streamAlpha * 0.9})`);
    streamGrad.addColorStop(1, `rgba(107, 54, 24, ${streamAlpha * 0.95})`);
    ctx.fillStyle = streamGrad;
    ctx.fillRect(cx - 4, 0, 8, cy);
  }
}

function drawLatteArtFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  p: number
) {
  ctx.clearRect(0, 0, w, h);

  // Subtle pull-back scale at the climax end (0.78 -> 1.0)
  const pullBack = p > 0.78 ? 1 - ((p - 0.78) / 0.22) * 0.08 : 1;

  const bg = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.05, w * 0.5, h * 0.5, w * 0.62);
  bg.addColorStop(0, "#402519");
  bg.addColorStop(0.45, "#241610");
  bg.addColorStop(1, "#171411");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const cx = w * 0.5;
  const cy = h * 0.5;
  const cupR = Math.min(w, h) * 0.31 * pullBack;

  // Handmade stoneware cup rim
  ctx.beginPath();
  ctx.arc(cx, cy, cupR * 1.1, 0, Math.PI * 2);
  ctx.fillStyle = "#EAE0CF";
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, cupR * 1.02, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(183, 122, 74, 0.35)";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Rich caramelized crema base
  const crema = ctx.createRadialGradient(cx, cy, cupR * 0.1, cx, cy, cupR);
  crema.addColorStop(0, "#9F5E30");
  crema.addColorStop(0.65, "#6E3A1B");
  crema.addColorStop(0.92, "#452210");
  crema.addColorStop(1, "#2A1409");
  ctx.beginPath();
  ctx.arc(cx, cy, cupR, 0, Math.PI * 2);
  ctx.fillStyle = crema;
  ctx.fill();

  // Flow-and-fold Rosetta leaves revealed progressively
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, cupR * 0.96, 0, Math.PI * 2);
  ctx.clip();

  const leafCount = 7;
  const reveal = Math.min(1, p * 1.12);
  for (let i = 0; i < leafCount; i++) {
    const t = i / (leafCount - 1);
    const appear = Math.max(0, Math.min(1, (reveal - t * 0.65) / 0.3));
    if (appear <= 0) continue;

    const yPos = cy + cupR * (0.42 - t * 0.78);
    const leafW = cupR * (0.56 - Math.abs(t - 0.35) * 0.42) * appear;
    const leafH = cupR * 0.13 * appear;

    // Dark crema fold shadow beneath each ribbon
    ctx.beginPath();
    ctx.ellipse(cx, yPos + 3, leafW * 1.04, leafH * 1.15, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(48, 22, 10, 0.35)";
    ctx.fill();

    // Silky microfoam ribbon
    ctx.beginPath();
    ctx.ellipse(cx, yPos, leafW, leafH, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#F3EBDD";
    ctx.fill();
  }

  // Heart crown at top + center pull-through stem
  if (reveal > 0.65) {
    const stemP = Math.min(1, (reveal - 0.65) / 0.35);
    ctx.beginPath();
    ctx.moveTo(cx, cy - cupR * 0.55);
    ctx.lineTo(cx, cy - cupR * 0.55 + cupR * 1.05 * stemP);
    ctx.strokeStyle = "#5B2F16";
    ctx.lineWidth = Math.max(2, cupR * 0.025);
    ctx.stroke();
  }

  // Glossy specular highlight sweep
  const spec = ctx.createRadialGradient(
    cx - cupR * 0.3,
    cy - cupR * 0.3,
    4,
    cx - cupR * 0.3,
    cy - cupR * 0.3,
    cupR * 0.7
  );
  spec.addColorStop(0, "rgba(255, 250, 242, 0.24)");
  spec.addColorStop(1, "rgba(255, 250, 242, 0)");
  ctx.fillStyle = spec;
  ctx.fillRect(cx - cupR, cy - cupR, cupR * 2, cupR * 2);

  ctx.restore();
}

/**
 * Plays pre-rendered WebP/AVIF ImageBitmap sequence when available,
 * or falls back seamlessly to a crisp, time-based 2D canvas animation
 * with a poster first frame (zero blank state).
 */
export function FrameSequence({
  sequenceId,
  basePath,
  frameCount = 90,
  resolution,
  isActive,
  showSteam = false,
  isReducedMotion = false,
}: FrameSequenceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bitmapsRef = useRef<(ImageBitmap | null)[]>([]);
  const [hasExternalFrames, setHasExternalFrames] = useState(false);
  const progressObj = useRef({ value: isReducedMotion ? 1 : 0 });

  // Probe external pre-rendered sequence frames (/sequences/<id>/<res>/frame-0001.webp)
  useEffect(() => {
    let cancelled = false;
    const folder = `${basePath}/${resolution}`;
    const firstUrl = `${folder}/frame-0001.webp`;

    fetch(firstUrl, { method: "HEAD" })
      .then((res) => {
        if (!res.ok || cancelled) return;
        setHasExternalFrames(true);
        bitmapsRef.current = new Array(frameCount).fill(null);

        // Progressive ImageBitmap preload
        for (let i = 1; i <= frameCount; i++) {
          const num = String(i).padStart(4, "0");
          fetch(`${folder}/frame-${num}.webp`)
            .then((r) => (r.ok ? r.blob() : null))
            .then((blob) => (blob ? createImageBitmap(blob) : null))
            .then((bmp) => {
              if (!cancelled && bmp) {
                bitmapsRef.current[i - 1] = bmp;
              }
            })
            .catch(() => {});
        }
      })
      .catch(() => {
        // Fallback to built-in procedural 2D canvas sequence
      });

    return () => {
      cancelled = true;
      bitmapsRef.current.forEach((b) => b?.close?.());
      bitmapsRef.current = [];
    };
  }, [basePath, resolution, frameCount]);

  // Draw frame helper
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const renderFrame = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const rect = canvas.getBoundingClientRect();
      const targetW = Math.max(320, Math.round(rect.width * dpr));
      const targetH = Math.max(320, Math.round(rect.height * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const p = progressObj.current.value;
      if (hasExternalFrames) {
        const idx = Math.min(
          frameCount - 1,
          Math.max(0, Math.floor(p * (frameCount - 1)))
        );
        const bmp = bitmapsRef.current[idx];
        if (bmp) {
          ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
          return;
        }
      }

      if (sequenceId === "grind-extract") {
        drawGrindExtractFrame(ctx, canvas.width, canvas.height, p);
      } else {
        drawLatteArtFrame(ctx, canvas.width, canvas.height, p);
      }
    };

    // Always draw poster frame immediately
    renderFrame();

    if (isReducedMotion) {
      progressObj.current.value = 0.92;
      renderFrame();
      return;
    }

    if (!isActive) return;

    // Trigger smooth 2.8s time-based playback on chapter entry
    gsap.killTweensOf(progressObj.current);
    progressObj.current.value = 0.08;
    const tween = gsap.to(progressObj.current, {
      value: 1,
      duration: 2.8,
      ease: "power2.out",
      onUpdate: renderFrame,
    });

    return () => {
      tween.kill();
    };
  }, [isActive, hasExternalFrames, frameCount, sequenceId, isReducedMotion]);

  return (
    <div className="relative h-full w-full overflow-hidden">
      <canvas
        ref={canvasRef}
        aria-label={
          sequenceId === "grind-extract"
            ? "Espresso grinding and extraction sequence"
            : "Steamed milk pouring into rosetta latte art"
        }
        className="h-full w-full object-cover"
      />

      {/* Lightweight CSS Steam Layer (no particle system) */}
      {showSteam && !isReducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[18%] mx-auto h-48 w-48 rounded-full opacity-25 blur-2xl"
          style={{
            background:
              "radial-gradient(circle, rgba(243,235,221,0.5) 0%, rgba(243,235,221,0) 70%)",
          }}
        />
      )}
    </div>
  );
}
