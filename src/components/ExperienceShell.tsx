"use client";

import React from "react";
import dynamic from "next/dynamic";
import {
  ScrollDirectorProvider,
  useScrollDirector,
} from "@/context/ScrollDirectorContext";
import { AtmosphereOverlays } from "@/components/overlays/AtmosphereOverlays";
import { Header } from "@/components/ui/Header";
import { CustomCursor } from "@/components/ui/CustomCursor";
import { CinematicLoader } from "@/components/ui/CinematicLoader";
import { ScrollProgressIndicator } from "@/components/ui/ScrollProgressIndicator";
import { HeroSection } from "@/components/sections/HeroSection";
import { StorySections } from "@/components/sections/StorySections";
import { StaticFallbackView } from "@/components/fallback/StaticFallbackView";

const PersistentCanvas = dynamic(
  () =>
    import("@/components/three/PersistentCanvas").then(
      (mod) => mod.PersistentCanvas
    ),
  { ssr: false }
);

const SignatureMenuSection = dynamic(() =>
  import("@/components/sections/SignatureMenuSection").then(
    (mod) => mod.SignatureMenuSection
  )
);

const TheCafeSection = dynamic(() =>
  import("@/components/sections/TheCafeSection").then(
    (mod) => mod.TheCafeSection
  )
);

const ReservationSection = dynamic(() =>
  import("@/components/sections/ReservationSection").then(
    (mod) => mod.ReservationSection
  )
);

const Footer = dynamic(() =>
  import("@/components/sections/Footer").then((mod) => mod.Footer)
);

function ExperienceContent() {
  const { isWebGLSupported, isReducedMotion } = useScrollDirector();
  const useStaticFallback = !isWebGLSupported || isReducedMotion;

  return (
    <div className="relative min-h-screen bg-obsidian text-cream">
      {/* Immediate poster/loader that fades into the scene */}
      <CinematicLoader />

      {/* Atmospheric grain, vignette, and warm light leaks */}
      <AtmosphereOverlays />

      {/* Persistent desktop cursor follower (never hides native cursor) */}
      <CustomCursor />

      {/* Fixed editorial header */}
      <Header />

      {/* Vertical chapter progress indicator (01–08) */}
      <ScrollProgressIndicator />

      {useStaticFallback ? (
        <>
          <main className="relative z-10">
            <StaticFallbackView />
            <SignatureMenuSection />
            <TheCafeSection />
            <ReservationSection />
          </main>
          <Footer />
        </>
      ) : (
        <>
          <PersistentCanvas />
          <main className="relative z-10">
            <div id="story-film-wrapper">
              <HeroSection />
              <StorySections />
            </div>
            <SignatureMenuSection />
            <TheCafeSection />
            <ReservationSection />
          </main>
          <Footer />
        </>
      )}
    </div>
  );
}

export function ExperienceShell() {
  return (
    <ScrollDirectorProvider>
      <ExperienceContent />
    </ScrollDirectorProvider>
  );
}
