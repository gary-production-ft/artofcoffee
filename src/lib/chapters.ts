export interface ChapterDefinition {
  index: number;
  numeral: string;
  id: string;
  label: string;
  headlineTop: string;
  headlineBottom: string;
  headlineItalicWord?: string;
  caption: string;
  /** Normalized scroll range [start, end] across 0..1 */
  range: [number, number];
}

export const CHAPTERS: ChapterDefinition[] = [
  {
    index: 0,
    numeral: "01",
    id: "awakening",
    label: "Awakening",
    headlineTop: "EVERY GREAT",
    headlineBottom: "CUP BEGINS SOMEWHERE.",
    headlineItalicWord: "SOMEWHERE.",
    caption: "From bean to bliss — a world within every cup.",
    range: [0.0, 0.13],
  },
  {
    index: 1,
    numeral: "02",
    id: "origin",
    label: "Origin",
    headlineTop: "BORN FROM",
    headlineBottom: "NATURE.",
    headlineItalicWord: "NATURE.",
    caption:
      "Highland mist, volcanic soil, and sunlight ripened into crimson coffee cherries.",
    range: [0.13, 0.255],
  },
  {
    index: 2,
    numeral: "03",
    id: "selection",
    label: "Selection",
    headlineTop: "ONLY THE",
    headlineBottom: "EXCEPTIONAL.",
    headlineItalicWord: "EXCEPTIONAL.",
    caption:
      "Within every cherry lie two green seeds—sorted by density, clarity, and promise.",
    range: [0.255, 0.38],
  },
  {
    index: 3,
    numeral: "04",
    id: "roasting",
    label: "Roasting",
    headlineTop: "CHARACTER,",
    headlineBottom: "REVEALED BY FIRE.",
    headlineItalicWord: "FIRE.",
    caption:
      "Heat transforms raw green seed into caramelized depth, aroma, and warm oil.",
    range: [0.38, 0.505],
  },
  {
    index: 4,
    numeral: "05",
    id: "grinding",
    label: "Grinding",
    headlineTop: "PRECISION IN",
    headlineBottom: "EVERY DETAIL.",
    headlineItalicWord: "DETAIL.",
    caption:
      "Uniform burrs fracture each bean into calibrated grounds ready for water.",
    range: [0.505, 0.63],
  },
  {
    index: 5,
    numeral: "06",
    id: "extraction",
    label: "Extraction",
    headlineTop: "THE FIRST",
    headlineBottom: "POUR.",
    headlineItalicWord: "POUR.",
    caption:
      "Pressure coaxes out rich espresso and a tiger-striped crema that settles like silk.",
    range: [0.63, 0.755],
  },
  {
    index: 6,
    numeral: "07",
    id: "latte-art",
    label: "Milk & Latte Art",
    headlineTop: "CRAFTED,",
    headlineBottom: "NOT RUSHED.",
    headlineItalicWord: "RUSHED.",
    caption:
      "Steamed microfoam folds into dark crema—a steady hand drawing stillness.",
    range: [0.755, 0.88],
  },
  {
    index: 7,
    numeral: "08",
    id: "final-cup",
    label: "The Final Cup",
    headlineTop: "A WORLD WITHIN",
    headlineBottom: "EVERY CUP.",
    headlineItalicWord: "EVERY CUP.",
    caption:
      "Warm ceramic on walnut. Two cups, quiet steam, and an unhurried table.",
    range: [0.88, 1.0],
  },
];

export function getChapterForProgress(progress: number): ChapterDefinition {
  const clamped = Math.max(0, Math.min(1, progress));
  for (let i = CHAPTERS.length - 1; i >= 0; i--) {
    if (clamped >= CHAPTERS[i].range[0]) {
      return CHAPTERS[i];
    }
  }
  return CHAPTERS[0];
}

export function getSceneLocalProgress(
  globalProgress: number,
  chapterIndex: number,
  buffer = 0.035
): { local: number; isMounted: boolean; visibility: number } {
  const chapter = CHAPTERS[chapterIndex];
  if (!chapter) return { local: 0, isMounted: false, visibility: 0 };

  const [start, end] = chapter.range;
  const span = Math.max(0.001, end - start);
  const local = Math.max(0, Math.min(1, (globalProgress - start) / span));

  const isMounted =
    globalProgress >= start - buffer && globalProgress <= end + buffer;

  let visibility = 1;
  if (globalProgress < start) {
    visibility = Math.max(0, 1 - (start - globalProgress) / buffer);
  } else if (globalProgress > end) {
    visibility = Math.max(0, 1 - (globalProgress - end) / buffer);
  }

  return { local, isMounted, visibility };
}
