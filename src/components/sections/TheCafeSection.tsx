"use client";

import React from "react";
import { motion } from "framer-motion";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function TheCafeSection() {
  return (
    <section
      id="section-cafe"
      aria-label="The Café"
      className="cv-auto relative z-20 bg-espresso px-5 py-24 text-cream md:px-12 md:py-36"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-copper/25 pb-10 md:flex-row md:items-end">
          <div>
            <div className="flex items-center gap-4">
              <span className="font-display text-4xl font-light italic text-copper md:text-5xl">
                07
              </span>
              <span aria-hidden="true" className="h-px w-12 bg-copper/50" />
              <span className="label-editorial text-oat">The Café</span>
            </div>

            <h2 className="mt-4 font-display text-[clamp(2.5rem,5.5vw,4.8rem)] font-light leading-[0.95] tracking-[-0.02em] text-cream">
              ARCHITECTURE OF{" "}
              <em className="font-light italic text-oat">STILLNESS.</em>
            </h2>
          </div>

          <p className="max-w-md text-sm font-light leading-relaxed text-oat/85">
            [PLACEHOLDER] Warm walnut tables, hand-thrown stoneware, and soft
            morning light—crafted as a quiet sanctuary away from the rush.
          </p>
        </div>

        {/* Swipeable Mobile Gallery / Asymmetric Desktop Grid */}
        <div className="mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 md:mt-14 md:grid md:grid-cols-12 md:gap-6 md:overflow-visible md:pb-0">
          {/* Large Left Feature */}
          <motion.figure
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.75, ease: EASE }}
            className="relative flex min-h-[300px] w-[85vw] shrink-0 snap-center flex-col justify-end overflow-hidden border border-copper/25 bg-obsidian p-6 md:col-span-7 md:min-h-[460px] md:w-auto"
          >
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(circle at 35% 35%, rgba(183,122,74,0.2) 0%, rgba(43,27,22,0.55) 45%, rgba(23,20,17,0.98) 85%)",
              }}
            />
            <div className="relative z-10 flex items-end justify-between gap-4 border-t border-copper/25 pt-4">
              <figcaption className="text-sm font-light text-oat">
                [PLACEHOLDER PHOTO] Espresso Bar &amp; Walnut Counter
              </figcaption>
              <span className="label-editorial text-[10px] text-copper">
                01 / Interior
              </span>
            </div>
          </motion.figure>

          {/* Right Stacked Asymmetric Pair (Swipeable on mobile) */}
          <div className="flex shrink-0 gap-4 md:col-span-5 md:flex-col md:gap-6">
            <motion.figure
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.75, delay: 0.1, ease: EASE }}
              className="relative flex min-h-[300px] w-[80vw] shrink-0 snap-center flex-col justify-end overflow-hidden border border-copper/25 bg-walnut/40 p-6 md:min-h-[215px] md:w-auto"
            >
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background:
                    "radial-gradient(circle at 70% 30%, rgba(216,198,172,0.16) 0%, rgba(23,20,17,0.92) 78%)",
                }}
              />
              <div className="relative z-10 flex items-end justify-between gap-4 border-t border-copper/25 pt-3">
                <figcaption className="text-sm font-light text-oat">
                  [PLACEHOLDER PHOTO] Hand-Thrown Ceramics
                </figcaption>
                <span className="label-editorial text-[10px] text-copper">
                  02 / Craft
                </span>
              </div>
            </motion.figure>

            <motion.figure
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.75, delay: 0.18, ease: EASE }}
              className="relative flex min-h-[300px] w-[80vw] shrink-0 snap-center flex-col justify-end overflow-hidden border border-copper/25 bg-obsidian/80 p-6 md:min-h-[215px] md:w-auto"
            >
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background:
                    "radial-gradient(circle at 40% 60%, rgba(107,63,42,0.3) 0%, rgba(23,20,17,0.95) 78%)",
                }}
              />
              <div className="relative z-10 flex items-end justify-between gap-4 border-t border-copper/25 pt-3">
                <figcaption className="text-sm font-light text-oat">
                  [PLACEHOLDER PHOTO] Sunlit Reading Corner
                </figcaption>
                <span className="label-editorial text-[10px] text-copper">
                  03 / Ambience
                </span>
              </div>
            </motion.figure>
          </div>
        </div>

        {/* Address, Hours & Embedded Map Area */}
        <div className="mt-14 grid grid-cols-1 gap-8 border-t border-copper/25 pt-12 lg:grid-cols-12">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:col-span-5">
            <div>
              <h3 className="label-editorial text-copper">Address</h3>
              <p className="mt-3 text-base font-light leading-relaxed text-cream">
                [PLACEHOLDER] 214 Walnut Row, Suite B
                <br />
                Arts District, Portland, OR 97209
              </p>
              <p className="mt-3 text-xs font-light text-taupe">
                Complimentary bicycle courtyard · Street parking on Alder St.
              </p>
            </div>

            <div>
              <h3 className="label-editorial text-copper">Opening Hours</h3>
              <dl className="mt-3 space-y-2 text-sm font-light text-oat">
                <div className="flex justify-between gap-4 border-b border-copper/15 pb-1.5">
                  <dt>Mon – Fri</dt>
                  <dd className="text-cream">[PLACEHOLDER] 7:00 – 18:00</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-copper/15 pb-1.5">
                  <dt>Saturday</dt>
                  <dd className="text-cream">[PLACEHOLDER] 8:00 – 19:00</dd>
                </div>
                <div className="flex justify-between gap-4 pb-1.5">
                  <dt>Sunday</dt>
                  <dd className="text-cream">[PLACEHOLDER] 8:00 – 17:00</dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Embedded Map Area Placeholder */}
          <div className="relative flex min-h-[240px] flex-col justify-between overflow-hidden border border-copper/30 bg-obsidian p-6 lg:col-span-7">
            <svg
              aria-hidden="true"
              viewBox="0 0 600 220"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
              preserveAspectRatio="xMidYMid slice"
            >
              <path
                d="M0 70 L600 90 M0 155 L600 135 M160 0 L190 220 M410 0 L380 220"
                stroke="#B77A4A"
                strokeWidth="1"
                fill="none"
              />
              <circle
                cx="295"
                cy="112"
                r="18"
                stroke="#F3EBDD"
                strokeWidth="1"
                fill="none"
              />
              <circle cx="295" cy="112" r="4" fill="#B77A4A" />
            </svg>

            <div className="relative z-10 flex items-center justify-between">
              <span className="label-editorial text-[10px] text-copper">
                [PLACEHOLDER] Interactive Map Area
              </span>
              <span className="font-sans text-xs text-taupe">
                45.5231° N, 122.6765° W
              </span>
            </div>

            <div className="relative z-10 flex flex-wrap items-end justify-between gap-4">
              <p className="max-w-sm text-sm font-light text-oat/90">
                Embed your Google Maps / Mapbox iframe or custom map tile here
                before launch.
              </p>
              <a
                href="#section-visit"
                data-cursor="interactive"
                className="inline-flex min-h-[44px] items-center border border-copper/55 px-5 py-2 label-editorial text-cream transition-colors hover:border-copper hover:bg-copper/10"
              >
                Reserve a Table →
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
