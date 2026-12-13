"use client";

import React from "react";
import { motion } from "framer-motion";
import { CHAPTERS, ChapterDefinition } from "@/lib/chapters";
import { EDITORIAL_EASE } from "@/lib/qualityConfig";

function StoryChapterBlock({ chapter }: { chapter: ChapterDefinition }) {
  const isFinal = chapter.index === 7;
  const italicWord = chapter.headlineItalicWord;
  const hasItalic =
    italicWord && chapter.headlineBottom.includes(italicWord);

  const bottomBefore = hasItalic
    ? chapter.headlineBottom.replace(italicWord!, "")
    : chapter.headlineBottom;

  return (
    <section
      id={`chapter-${chapter.id}`}
      aria-label={`Chapter ${chapter.numeral}: ${chapter.label}`}
      className="relative flex min-h-[145svh] flex-col justify-end"
    >
      <div
        className="sticky bottom-0 mx-auto w-full max-w-[1440px] bg-gradient-to-t from-obsidian/90 via-obsidian/55 to-transparent px-5 pb-12 pt-16 md:bg-none md:px-12 md:pb-20 md:pt-8"
        style={{ paddingBottom: "max(3rem, env(safe-area-inset-bottom))" }}
      >
        <div className="flex items-center gap-4">
          <span className="font-display text-4xl font-light italic text-copper/85 md:text-5xl">
            {chapter.numeral}
          </span>
          <span aria-hidden="true" className="h-px w-12 bg-copper/50" />
          <span className="label-editorial text-oat/85">{chapter.label}</span>
        </div>

        <h2 className="mt-4 max-w-4xl font-display text-[clamp(2.5rem,6vw,5.4rem)] font-light leading-[0.94] tracking-[-0.02em] text-cream">
          <span className="block overflow-hidden">
            <motion.span
              className="block"
              initial={{ y: "105%", opacity: 0.01 }}
              whileInView={{ y: "0%", opacity: 1 }}
              viewport={{ once: false, amount: 0.45 }}
              transition={{ duration: 0.85, ease: EDITORIAL_EASE }}
            >
              {chapter.headlineTop}
            </motion.span>
          </span>
          <span className="block overflow-hidden">
            <motion.span
              className="block"
              initial={{ y: "105%", opacity: 0.01 }}
              whileInView={{ y: "0%", opacity: 1 }}
              viewport={{ once: false, amount: 0.45 }}
              transition={{ duration: 0.85, delay: 0.08, ease: EDITORIAL_EASE }}
            >
              {bottomBefore}
              {hasItalic && (
                <em className="font-light italic text-oat">{italicWord}</em>
              )}
            </motion.span>
          </span>
        </h2>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.45 }}
          transition={{ duration: 0.8, delay: 0.16, ease: EDITORIAL_EASE }}
          className="mt-5 max-w-[36ch] text-base font-light leading-relaxed tracking-wide text-oat/90 md:max-w-md"
        >
          {chapter.caption}
        </motion.p>

        {isFinal && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.5 }}
            transition={{ duration: 0.9, delay: 0.25, ease: EDITORIAL_EASE }}
            className="mt-10 border-t border-copper/30 pt-6"
          >
            <p className="font-display text-2xl font-light tracking-[0.14em] uppercase text-cream md:text-3xl">
              The Art of Coffee
            </p>
            <p className="mt-1.5 label-editorial text-[10px] text-copper">
              From bean to bliss — a world within every cup.
            </p>
          </motion.div>
        )}
      </div>
    </section>
  );
}

export function StorySections() {
  return (
    <div id="story-scroll-container" className="relative z-10">
      {CHAPTERS.slice(1).map((chapter) => (
        <StoryChapterBlock key={chapter.id} chapter={chapter} />
      ))}
    </div>
  );
}
