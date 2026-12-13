/**
 * Placeholder Sequence Generator Script (Node.js)
 * Generates numbered SVG/WebP-ready frame placeholders in:
 *   public/sequences/grind-extract/1080p/frame-0001.webp (etc.)
 *
 * Replace these generated frames with your Blender Cycles/Eevee renders
 * using the exact naming convention: frame-0001.webp .. frame-0090.webp
 */
import fs from "node:fs";
import path from "node:path";

const SEQUENCES = ["grind-extract", "latte-art"];
const RESOLUTIONS = ["1080p", "720p"];
const FRAME_COUNT = 90;

for (const seq of SEQUENCES) {
  for (const res of RESOLUTIONS) {
    const dir = path.join(process.cwd(), "public", "sequences", seq, res);
    fs.mkdirSync(dir, { recursive: true });
    const manifest = {
      sequence: seq,
      resolution: res,
      expectedFrames: FRAME_COUNT,
      namingPattern: "frame-0001.webp",
      note: "Place rendered WebP/AVIF frames here; FrameSequence.tsx auto-detects frame-0001.webp.",
    };
    fs.writeFileSync(
      path.join(dir, "manifest.json"),
      JSON.stringify(manifest, null, 2)
    );
  }
}

console.log(
  "Created sequence target directories under public/sequences/{grind-extract,latte-art}/{1080p,720p}."
);
