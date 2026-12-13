"use client";

import React, { useEffect, useRef, useState } from "react";

/**
 * Subtle ambient sound toggle UI (off by default, zero external audio files).
 * Generates a gentle, low-volume warm ambient hum via Web Audio API when enabled.
 */
export function SoundToggle() {
  const [enabled, setEnabled] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  useEffect(() => {
    return () => {
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
        ctxRef.current = null;
      }
    };
  }, []);

  const toggleSound = () => {
    if (!enabled) {
      try {
        if (!ctxRef.current) {
          const AudioCtx =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext: typeof AudioContext })
              .webkitAudioContext;
          const ctx = new AudioCtx();
          const osc = ctx.createOscillator();
          const filter = ctx.createBiquadFilter();
          const gain = ctx.createGain();

          osc.type = "sine";
          osc.frequency.value = 110;
          filter.type = "lowpass";
          filter.frequency.value = 220;
          gain.gain.value = 0.018;

          osc.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);
          osc.start();

          ctxRef.current = ctx;
          gainRef.current = gain;
        } else if (ctxRef.current.state === "suspended") {
          ctxRef.current.resume().catch(() => {});
        }
        if (gainRef.current && ctxRef.current) {
          gainRef.current.gain.setTargetAtTime(
            0.018,
            ctxRef.current.currentTime,
            0.25
          );
        }
        setEnabled(true);
      } catch {
        setEnabled(false);
      }
    } else {
      if (gainRef.current && ctxRef.current) {
        gainRef.current.gain.setTargetAtTime(
          0.0,
          ctxRef.current.currentTime,
          0.2
        );
      }
      setEnabled(false);
    }
  };

  return (
    <button
      type="button"
      data-cursor="interactive"
      aria-pressed={enabled}
      aria-label={enabled ? "Mute ambient sound" : "Enable ambient sound"}
      onClick={toggleSound}
      className="hidden min-h-[44px] items-center gap-2 px-2 label-editorial text-[10px] text-oat/75 transition-colors hover:text-cream lg:inline-flex"
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full transition-colors ${
          enabled ? "bg-copper" : "bg-taupe/60"
        }`}
      />
      <span>{enabled ? "Sound On" : "Sound Off"}</span>
    </button>
  );
}
