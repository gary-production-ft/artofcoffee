"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import gsap from "gsap";
import { useScrollDirector } from "@/context/ScrollDirectorContext";

function subscribeFinePointer(callback: () => void) {
  const mq = window.matchMedia("(pointer: fine)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getFinePointerSnapshot() {
  return window.matchMedia("(pointer: fine)").matches;
}

/**
 * Subtle desktop-only custom cursor follower driven by gsap.ticker (no extra rAF loop).
 * Never hides the native cursor affordance.
 */
export function CustomCursor() {
  const { isReducedMotion, isTouchDevice } = useScrollDirector();
  const ringRef = useRef<HTMLDivElement>(null);
  const hasFinePointer = useSyncExternalStore(
    subscribeFinePointer,
    getFinePointerSnapshot,
    () => false
  );
  const isEnabled = hasFinePointer && !isReducedMotion && !isTouchDevice;
  const [isInteractive, setIsInteractive] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const interactiveRef = useRef(false);

  useEffect(() => {
    if (!isEnabled) return;

    let mouseX = -100;
    let mouseY = -100;
    let curX = -100;
    let curY = -100;

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      setIsVisible((prev) => (prev ? prev : true));

      const target = e.target as HTMLElement | null;
      const interactive = Boolean(
        target?.closest('a, button, [role="button"], [data-cursor="interactive"]')
      );
      if (interactive !== interactiveRef.current) {
        interactiveRef.current = interactive;
        setIsInteractive(interactive);
      }
    };

    const onLeave = () => {
      setIsVisible(false);
    };

    const tick = () => {
      if (document.hidden) return;
      curX += (mouseX - curX) * 0.2;
      curY += (mouseY - curY) * 0.2;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${curX}px, ${curY}px, 0) translate(-50%, -50%) scale(${
          interactiveRef.current ? 1.85 : 1
        })`;
      }
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [isEnabled]);

  if (!isEnabled) return null;

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-50 h-6 w-6 rounded-full border border-copper/75 transition-[opacity,background-color] duration-200 ease-out will-change-transform"
      style={{
        opacity: isVisible ? (isInteractive ? 0.9 : 0.55) : 0,
        backgroundColor: isInteractive
          ? "rgba(183, 122, 74, 0.1)"
          : "transparent",
      }}
    />
  );
}
