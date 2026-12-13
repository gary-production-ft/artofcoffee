"use client";

import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import { useScrollDirector } from "@/context/ScrollDirectorContext";

interface MagneticButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}

export function MagneticButton({
  children,
  strength = 0.28,
  className = "",
  onClick,
  ...props
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const { isReducedMotion, isTouchDevice } = useScrollDirector();
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const disableMagnet = isReducedMotion || isTouchDevice;

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disableMagnet || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    setOffset({
      x: (e.clientX - cx) * strength,
      y: (e.clientY - cy) * strength,
    });
  };

  const handleMouseLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  return (
    <motion.button
      ref={ref}
      type="button"
      data-cursor="interactive"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      animate={disableMagnet ? undefined : { x: offset.x, y: offset.y }}
      transition={{ type: "spring", stiffness: 260, damping: 22, mass: 0.4 }}
      className={`relative inline-flex min-h-[44px] items-center justify-center border border-copper/55 px-6 py-2.5 label-editorial text-cream transition-colors duration-300 hover:border-copper hover:bg-copper/10 focus-visible:outline-none ${className}`}
      {...(props as Record<string, unknown>)}
    >
      {children}
    </motion.button>
  );
}
