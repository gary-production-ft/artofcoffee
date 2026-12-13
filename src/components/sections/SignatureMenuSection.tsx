"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  MENU_CATEGORIES,
  MenuCategory,
  SAMPLE_MENU_ITEMS,
} from "@/lib/menuData";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function SignatureMenuSection() {
  const [activeCategory, setActiveCategory] = useState<MenuCategory>("All");

  const filteredItems = useMemo(() => {
    if (activeCategory === "All") return SAMPLE_MENU_ITEMS;
    return SAMPLE_MENU_ITEMS.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  return (
    <section
      id="section-menu"
      aria-label="Signature Menu"
      className="cv-auto relative z-20 text-obsidian"
    >
      {/* Smooth dissolve out of the 3D Final Cup into Deep Espresso, then Warm Cream */}
      <div
        aria-hidden="true"
        className="h-36 w-full"
        style={{
          background:
            "linear-gradient(180deg, rgba(23,20,17,0) 0%, rgba(43,27,22,0.92) 55%, #2B1B16 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="h-24 w-full"
        style={{
          background:
            "linear-gradient(180deg, #2B1B16 0%, #6B3F2A 32%, #D8C6AC 72%, #F3EBDD 100%)",
        }}
      />

      <div className="bg-cream px-6 pb-28 pt-10 md:px-12 md:pb-36">
        <div className="mx-auto max-w-[1440px]">
          {/* Section Header */}
          <div className="flex flex-col justify-between gap-8 border-b border-copper/35 pb-10 lg:flex-row lg:items-end">
            <div>
              <div className="flex items-center gap-4">
                <span className="font-display text-4xl font-light italic text-copper md:text-5xl">
                  06
                </span>
                <span aria-hidden="true" className="h-px w-12 bg-copper/60" />
                <span className="label-editorial text-walnut">
                  Signature Menu · Sample Offerings
                </span>
              </div>

              <h2 className="mt-4 font-display text-[clamp(2.5rem,5.5vw,4.8rem)] font-light leading-[0.95] tracking-[-0.02em] text-obsidian">
                CRAFTED FOR{" "}
                <em className="font-light italic text-roasted">
                  UNHURRIED MORNINGS.
                </em>
              </h2>
            </div>

            <p className="max-w-md text-sm font-normal leading-relaxed text-walnut">
              [PLACEHOLDER] Sample menu showcasing espresso, pour-overs, and
              seasonal botanicals. Replace names, descriptions, prices, and
              allergens with your final café menu.
            </p>
          </div>

          {/* Category Filter */}
          <div
            role="tablist"
            aria-label="Filter menu by category"
            className="mt-10 flex flex-wrap items-center gap-3 md:gap-6"
          >
            {MENU_CATEGORIES.map((category) => {
              const isSelected = activeCategory === category;
              return (
                <button
                  key={category}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  data-cursor="interactive"
                  onClick={() => setActiveCategory(category)}
                  className={`relative min-h-[44px] px-3 py-2 label-editorial transition-colors duration-300 ${
                    isSelected
                      ? "text-obsidian"
                      : "text-walnut/70 hover:text-obsidian"
                  }`}
                >
                  {category}
                  {isSelected && (
                    <motion.span
                      layoutId="menu-category-underline"
                      transition={{ duration: 0.35, ease: EASE }}
                      className="absolute inset-x-3 bottom-1.5 h-px bg-copper"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Editorial Drink Cards — Swipeable on mobile, 2-col grid on desktop */}
          <div className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 md:grid md:grid-cols-2 md:gap-7 md:overflow-visible md:pb-0">
            {filteredItems.map((item, idx) => (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.6, delay: idx * 0.04, ease: EASE }}
                className="group flex w-[84vw] shrink-0 snap-center flex-col justify-between border border-oat bg-[#F8F2E7] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-copper/60 hover:shadow-[0_18px_40px_-20px_rgba(43,27,22,0.22)] sm:flex-row sm:gap-6 md:w-auto md:p-8"
              >
                {/* Stylized Image / 3D Render Placeholder */}
                <div
                  aria-label={`${item.name} visual placeholder`}
                  className="relative mb-5 flex h-36 w-full shrink-0 items-center justify-center overflow-hidden border border-oat/80 bg-espresso/95 sm:mb-0 sm:h-auto sm:w-36 md:w-44"
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 opacity-70"
                    style={{
                      background:
                        "radial-gradient(circle at 50% 45%, rgba(183,122,74,0.28) 0%, rgba(43,27,22,0.9) 75%)",
                    }}
                  />
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 80 80"
                    className="relative h-14 w-14 text-copper/80 transition-transform duration-500 group-hover:scale-105"
                  >
                    <circle
                      cx="40"
                      cy="40"
                      r="26"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1"
                    />
                    <circle
                      cx="40"
                      cy="40"
                      r="17"
                      fill="none"
                      stroke="#F3EBDD"
                      strokeOpacity="0.45"
                      strokeWidth="0.8"
                    />
                    <path
                      d="M40 24 C35 33, 45 47, 40 56"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="absolute bottom-2 left-2 right-2 text-center font-sans text-[9px] tracking-[0.2em] uppercase text-oat/70">
                    [Photo Placeholder]
                  </span>
                </div>

                {/* Card Copy & Pricing */}
                <div className="flex flex-1 flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className="label-editorial text-[10px] text-copper">
                          {item.category} · {item.size}
                        </span>
                        <h3 className="mt-1.5 font-display text-2xl font-normal leading-tight text-obsidian md:text-3xl">
                          {item.name}
                        </h3>
                      </div>

                      <span className="shrink-0 font-sans text-lg font-medium tracking-tight text-obsidian tabular-nums">
                        {item.price}
                      </span>
                    </div>

                    <div className="my-3.5 h-px w-full bg-oat/75" />

                    <p className="text-sm font-normal leading-relaxed text-espresso/85">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 pt-2">
                    <div className="flex flex-wrap gap-2">
                      {item.tags.map((tag) => (
                        <span
                          key={tag}
                          className="border border-oat px-2.5 py-1 font-sans text-[10px] font-medium tracking-[0.14em] uppercase text-walnut"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <span className="font-sans text-[11px] italic text-taupe">
                      {item.accentNote}
                    </span>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
