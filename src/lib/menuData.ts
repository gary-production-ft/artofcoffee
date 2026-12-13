export type MenuCategory =
  | "All"
  | "Espresso"
  | "Pour-Over"
  | "Signature"
  | "Tea & Botanicals";

export interface MenuItem {
  id: string;
  name: string;
  category: Exclude<MenuCategory, "All">;
  description: string;
  size: string;
  price: string;
  tags: string[];
  accentNote: string;
}

export const MENU_CATEGORIES: MenuCategory[] = [
  "All",
  "Espresso",
  "Pour-Over",
  "Signature",
  "Tea & Botanicals",
];

/**
 * [PLACEHOLDER] Sample menu items — replace with actual café offerings, sizes, prices, and allergens.
 */
export const SAMPLE_MENU_ITEMS: MenuItem[] = [
  {
    id: "velvet-cortado",
    name: "[PLACEHOLDER] Velvet Cortado",
    category: "Espresso",
    description:
      "Double ristretto balanced with equal parts steamed whole milk for a syrupy, caramel-forward finish.",
    size: "4.5 oz",
    price: "$5.50",
    tags: ["Dairy", "Oat Option"],
    accentNote: "Sample · Roasted Hazelnut & Dark Cacao",
  },
  {
    id: "copper-tonic-espresso",
    name: "[PLACEHOLDER] Copper Citrus Espresso",
    category: "Signature",
    description:
      "Chilled double espresso layered over botanical tonic, charred blood orange peel, and demerara.",
    size: "10 oz",
    price: "$7.25",
    tags: ["Vegan", "Dairy-Free"],
    accentNote: "Sample · Bright & Effervescent",
  },
  {
    id: "single-origin-v60",
    name: "[PLACEHOLDER] Highland Pour-Over",
    category: "Pour-Over",
    description:
      "Hand-poured washed lot brewed to order in a ceramic dripper; delicate jasmine and stone-fruit clarity.",
    size: "10 oz",
    price: "$7.50",
    tags: ["Vegan", "Single Cup"],
    accentNote: "Sample · Bergamot & White Peach",
  },
  {
    id: "oat-flat-white",
    name: "[PLACEHOLDER] Oat Microfoam Flat White",
    category: "Espresso",
    description:
      "Silky barista oat milk folded into rich espresso crema, finished with a hand-poured rosetta.",
    size: "6 oz",
    price: "$6.25",
    tags: ["Vegan", "Contains Oats"],
    accentNote: "Sample · Toasted Almond & Molasses",
  },
  {
    id: "smoked-cardamom-latte",
    name: "[PLACEHOLDER] Smoked Cardamom Latte",
    category: "Signature",
    description:
      "Steamed milk infused with freshly crushed green cardamom pods, raw wildflower honey, and espresso.",
    size: "8 oz",
    price: "$6.75",
    tags: ["Dairy", "Almond Option"],
    accentNote: "Sample · Warm Spice & Honey",
  },
  {
    id: "kyoto-slow-drip",
    name: "[PLACEHOLDER] Cold Steep Reserve",
    category: "Pour-Over",
    description:
      "Twelve-hour slow cold extraction served over a hand-cut crystal sphere with dark cocoa aromatics.",
    size: "8 oz",
    price: "$7.00",
    tags: ["Vegan", "Zero Sugar"],
    accentNote: "Sample · Dark Cherry & Cacao Nib",
  },
  {
    id: "roasted-hojicha-latte",
    name: "[PLACEHOLDER] Roasted Hojicha & Oat",
    category: "Tea & Botanicals",
    description:
      "Slow-roasted green tea whisked to order with warm oat milk, offering gentle toasty sweetness.",
    size: "8 oz",
    price: "$6.00",
    tags: ["Vegan", "Low Caffeine"],
    accentNote: "Sample · Toasted Chestnut & Cocoa",
  },
];
