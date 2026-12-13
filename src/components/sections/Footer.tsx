"use client";

import React, { useState } from "react";
import { useScrollDirector } from "@/context/ScrollDirectorContext";

export function Footer() {
  const { scrollToId } = useScrollDirector();
  const [legalNotice, setLegalNotice] = useState<"privacy" | "terms" | null>(
    null
  );

  return (
    <footer className="cv-auto relative z-20 border-t border-copper/20 bg-obsidian px-5 pb-12 pt-20 text-cream md:px-12">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid grid-cols-1 gap-12 pb-16 md:grid-cols-12">
          {/* Wordmark & Tagline */}
          <div className="md:col-span-5">
            <a
              href="#chapter-awakening"
              onClick={(e) => {
                e.preventDefault();
                scrollToId("chapter-awakening");
              }}
              className="inline-flex items-center gap-3 font-display text-2xl font-light tracking-[0.14em] uppercase text-cream"
            >
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-copper"
              />
              The Art of Coffee
            </a>
            <p className="mt-4 max-w-sm text-sm font-light leading-relaxed text-oat/80">
              From bean to bliss — a world within every cup.
            </p>
          </div>

          {/* Address & Hours */}
          <div className="md:col-span-4">
            <h3 className="label-editorial text-copper">Location &amp; Hours</h3>
            <p className="mt-3 text-sm font-light leading-relaxed text-oat/85">
              [PLACEHOLDER] 214 Walnut Row, Suite B, Portland, OR 97209
            </p>
            <p className="mt-2 text-sm font-light text-taupe">
              [PLACEHOLDER] Mon–Fri 7:00–18:00 · Sat–Sun 8:00–19:00
            </p>
          </div>

          {/* Contact & Socials */}
          <div className="md:col-span-3">
            <h3 className="label-editorial text-copper">Contact</h3>
            <p className="mt-3 text-sm font-light text-oat/85">
              [PLACEHOLDER] hello@theartofcoffee.example
            </p>
            <p className="mt-1 text-sm font-light text-oat/85">
              [PLACEHOLDER] +1 (503) 555-0148
            </p>
            <div className="mt-4 flex gap-5">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="label-editorial text-[10px] text-oat/80 hover:text-copper"
              >
                Instagram
              </a>
              <a
                href="https://pinterest.com"
                target="_blank"
                rel="noreferrer"
                className="label-editorial text-[10px] text-oat/80 hover:text-copper"
              >
                Pinterest
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Legal */}
        <div className="flex flex-col justify-between gap-4 border-t border-copper/20 pt-8 sm:flex-row sm:items-center">
          <p className="text-xs font-light text-taupe">
            © 2026 [PLACEHOLDER] The Art of Coffee. All rights reserved.
          </p>
          <div className="flex gap-6">
            <button
              type="button"
              onClick={() =>
                setLegalNotice((prev) => (prev === "privacy" ? null : "privacy"))
              }
              className="label-editorial text-[10px] text-taupe hover:text-cream"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() =>
                setLegalNotice((prev) => (prev === "terms" ? null : "terms"))
              }
              className="label-editorial text-[10px] text-taupe hover:text-cream"
            >
              Terms of Service
            </button>
          </div>
        </div>

        {legalNotice && (
          <div
            role="region"
            aria-label={
              legalNotice === "privacy" ? "Privacy Policy" : "Terms of Service"
            }
            className="mt-6 border border-copper/25 bg-espresso/60 p-5 text-xs font-light leading-relaxed text-oat/85"
          >
            <strong className="label-editorial text-[10px] text-copper">
              {legalNotice === "privacy" ? "Privacy Policy" : "Terms of Service"}
            </strong>
            <p className="mt-2">
              [PLACEHOLDER] Reservation details submitted on this site are used
              solely to manage your table booking. Replace this notice with your
              formal legal policy prior to production launch.
            </p>
          </div>
        )}
      </div>
    </footer>
  );
}
