"use client";

import React, { useEffect, useState } from "react";
import { useScrollDirector } from "@/context/ScrollDirectorContext";
import { MagneticButton } from "./MagneticButton";
import { SoundToggle } from "./SoundToggle";

interface NavItem {
  label: string;
  targetId: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Menu", targetId: "section-menu" },
  { label: "Our Story", targetId: "chapter-origin-roast" },
  { label: "The Café", targetId: "section-cafe" },
  { label: "Visit Us", targetId: "section-visit" },
];

export function Header() {
  const { isScrolled, qualitySettings, scrollToId } = useScrollDirector();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  const handleNavClick = (targetId: string) => {
    setMobileOpen(false);
    scrollToId(targetId);
  };

  const scrolledBg = qualitySettings.backdropBlur
    ? "border-b border-copper/20 bg-espresso/80 py-3.5 backdrop-blur-md"
    : "border-b border-copper/25 bg-espresso/95 py-3.5";

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
          isScrolled
            ? scrolledBg
            : "border-b border-transparent bg-transparent py-5 md:py-6"
        }`}
        style={{ paddingTop: "max(0.85rem, env(safe-area-inset-top))" }}
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 md:px-12">
          <a
            href="#chapter-awakening"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick("chapter-awakening");
            }}
            data-cursor="interactive"
            className="group inline-flex min-h-[48px] items-center gap-3 text-cream transition-opacity active:opacity-75 hover:opacity-90"
          >
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-copper transition-transform duration-300 group-hover:scale-125"
            />
            <span className="font-display text-lg font-light tracking-[0.14em] uppercase md:text-xl">
              The Art of Coffee
            </span>
          </a>

          <nav aria-label="Primary" className="hidden items-center gap-9 md:flex">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.label}
                type="button"
                data-cursor="interactive"
                onClick={() => handleNavClick(item.targetId)}
                className="group relative min-h-[44px] px-1 label-editorial text-oat/80 transition-colors duration-300 hover:text-cream"
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className="absolute inset-x-1 bottom-2.5 h-px origin-left scale-x-0 bg-copper transition-transform duration-300 ease-out group-hover:scale-x-100"
                />
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <SoundToggle />
            <MagneticButton
              onClick={() => handleNavClick("section-visit")}
              className="hidden sm:inline-flex"
              aria-label="Reserve a table"
            >
              Reserve
            </MagneticButton>

            <button
              type="button"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-overlay"
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center border border-copper/40 px-3 text-cream transition-transform active:scale-95 md:hidden"
            >
              <span className="label-editorial text-[10px]">
                {mobileOpen ? "Close" : "Menu"}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen One-Handed Mobile Menu Overlay */}
      {mobileOpen && (
        <div
          id="mobile-nav-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-obsidian px-6 pb-8 pt-6 md:hidden"
          style={{
            paddingTop: "max(1.5rem, env(safe-area-inset-top))",
            paddingBottom: "max(2rem, env(safe-area-inset-bottom))",
          }}
        >
          <div className="flex items-center justify-between border-b border-copper/20 pb-4">
            <span className="font-display text-lg font-light tracking-[0.14em] uppercase text-cream">
              The Art of Coffee
            </span>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center border border-copper/40 px-4 label-editorial text-[10px] text-cream active:scale-95"
            >
              Close
            </button>
          </div>

          <nav aria-label="Mobile" className="my-auto flex flex-col gap-3">
            {NAV_ITEMS.map((item, idx) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNavClick(item.targetId)}
                className="flex min-h-[56px] items-center justify-between border-b border-copper/15 py-3 text-left transition-colors active:bg-espresso/50"
              >
                <span className="flex items-baseline gap-4">
                  <span className="font-display text-xl italic text-copper">
                    0{idx + 1}
                  </span>
                  <span className="font-display text-3xl font-light text-cream">
                    {item.label}
                  </span>
                </span>
                <span className="text-copper">→</span>
              </button>
            ))}
          </nav>

          {/* Sticky Bottom One-Handed Reserve CTA */}
          <div className="border-t border-copper/20 pt-5">
            <button
              type="button"
              onClick={() => handleNavClick("section-visit")}
              className="flex min-h-[52px] w-full items-center justify-center border border-copper bg-copper/15 label-editorial text-cream transition-transform active:scale-[0.98]"
            >
              Reserve a Table
            </button>
          </div>
        </div>
      )}

      {/* Always-reachable Sticky Bottom Reserve Pill on Mobile */}
      {!mobileOpen && (
        <div
          className="fixed bottom-4 right-4 z-40 sm:hidden"
          style={{ bottom: "max(1rem, env(safe-area-inset-bottom))" }}
        >
          <button
            type="button"
            onClick={() => handleNavClick("section-visit")}
            className="flex min-h-[48px] items-center gap-2 border border-copper/80 bg-obsidian/95 px-5 py-2.5 label-editorial text-[10px] text-cream shadow-lg transition-transform active:scale-95"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-copper" />
            <span>Reserve</span>
          </button>
        </div>
      )}
    </>
  );
}
