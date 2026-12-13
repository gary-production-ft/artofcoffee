export interface ChapterDefinition {
  index: number;
  numeral: string;
  id: string;
  label: string;
  headlineTop: string;
  headlineBottom: string;
  italicWord: string;
  caption: string;
  mode: "3d-bean" | "sequence" | "3d-cup";
}

export const CHAPTERS: ChapterDefinition[] = [
  {
    index: 0,
    numeral: "01",
    id: "awakening",
    label: "Awakening",
    headlineTop: "EVERY GREAT",
    headlineBottom: "CUP BEGINS HERE.",
    italicWord: "HERE.",
    caption: "From bean to bliss, a world within every cup.",
    mode: "3d-bean",
  },
  {
    index: 1,
    numeral: "02",
    id: "origin-roast",
    label: "Origin & Roast",
    headlineTop: "GREEN SEED",
    headlineBottom: "TO DARK FIRE.",
    italicWord: "FIRE.",
    caption:
      "Born in highland mist, transformed by heat into caramelized depth and warm aroma.",
    mode: "3d-bean",
  },
  {
    index: 2,
    numeral: "03",
    id: "grind-extract",
    label: "Grind & Extract",
    headlineTop: "PRECISION",
    headlineBottom: "FIRST POUR.",
    italicWord: "POUR.",
    caption:
      "Calibrated burrs and steady pressure coaxing out tiger-striped crema.",
    mode: "sequence",
  },
  {
    index: 3,
    numeral: "04",
    id: "milk-latte-art",
    label: "Milk & Latte Art",
    headlineTop: "CRAFTED,",
    headlineBottom: "NOT RUSHED.",
    italicWord: "RUSHED.",
    caption:
      "Velvety microfoam folded into dark crema—a steady hand drawing stillness.",
    mode: "sequence",
  },
  {
    index: 4,
    numeral: "05",
    id: "final-cup",
    label: "The Final Cup",
    headlineTop: "A WORLD",
    headlineBottom: "WITHIN EVERY CUP.",
    italicWord: "EVERY CUP.",
    caption:
      "Hand-thrown ceramic on warm walnut. Unhurried, tactile, and ready to savor.",
    mode: "3d-cup",
  },
];
