# THE ART OF COFFEE

> **From bean to bliss — a world within every cup.**

An editorial, sensory 3D café web experience built with **Next.js (App Router)**, **TypeScript**, **React Three Fiber**, **GSAP**, **Framer Motion**, and **Tailwind CSS**.

---

## Architecture Overview

This project separates **interactive 3D hero/finale stages** from **pre-rendered macro sequences** and **commercial editorial sections**, all synchronized under a single `gsap.ticker` clock with zero per-frame React re-renders.

```mermaid
flowchart TB
    subgraph Client["ExperienceShell (Client Root)"]
        SD["ScrollDirectorContext\n(Native Scroll + ScrollTrigger Chapter Triggers)"]
        QC["qualityConfig.ts\n(High / Medium / Low + Live FPS Step-Down)"]
        LDR["CinematicLoader\n(Poster + Shader Warm-Up Progress)"]
        HDR["Header + Mobile Drawer + Sticky Reserve CTA"]
    end

    subgraph VisualLayer["Visual Experience Layer"]
        PC["PersistentCanvas (R3F frameloop='demand')\n1 Key Light + Warm IBL + ContactShadows + SMAA"]
        BM["BeanModel\n(Ch 01 Awakening & Ch 02 Origin/Roast)"]
        FC["FinalCupModel\n(Ch 05 Ceramic Cup, Saucer, Spoon, Walnut)"]
        FS["FrameSequence (2D Canvas)\n(Ch 03 Grind & Extract, Ch 04 Milk & Latte Art)"]
        SF["StaticFallbackView\n(prefers-reduced-motion / No-WebGL)"]
    end

    subgraph Commercial["Commercial Sections (Lazy-Loaded + content-visibility)"]
        MENU["SignatureMenuSection\n(Category Filter + Swipeable Mobile Cards)"]
        CAFE["TheCafeSection\n(Gallery + Hours + Address + Map)"]
        RES["ReservationSection\n(Form + Validation + Confirmation)"]
        API["POST /api/reservations\n(Repository Pattern -> PostgreSQL Ready)"]
        FTR["Footer\n(Obsidian Ground + Legal Notice)"]
    end

    SD --> PC
    SD --> FS
    SD --> SF
    QC --> PC
    QC --> FS
    PC --> BM
    PC --> FC
    RES --> API
```

---

## User Flow

```mermaid
flowchart LR
    Start([User Opens Site]) --> Check{"WebGL Supported &\nMotion Allowed?"}
    Check -- No --> Static["StaticFallbackView\n(5 Editorial Poster Frames)"]
    Check -- Yes --> Loader["CinematicLoader\n(Immediate Poster + Shader Compile)"]
    Loader --> Ch01["01 Awakening\n3D Bean + Giant Headline"]
    Ch01 --> Ch02["02 Origin & Roast\nGreen -> Dark Roast Tween"]
    Ch02 --> Ch03["03 Grind & Extract\nFrameSequence Macro Pour"]
    Ch03 --> Ch04["04 Milk & Latte Art\nRosetta Climax + Steam"]
    Ch04 --> Ch05["05 The Final Cup\n3D Cup on Walnut"]
    Static --> Menu
    Ch05 --> Menu["Signature Menu\nFilter & Swipeable Cards"]
    Menu --> Cafe["The Café\nGallery, Hours & Map"]
    Cafe --> Reserve["Visit / Reserve\nBooking Form -> /api/reservations"]
    Reserve --> Footer["Footer"]
```

---

## Animation & Rendering Architecture

- **One Shared Clock (`gsap.ticker`)**: Drives R3F `invalidate()` (`frameloop="demand"`) and desktop `CustomCursor` with `lagSmoothing(0)`.
- **Zero Scroll-Scrubbed Heavy 3D**: Native scroll + `ScrollTrigger` chapter entry callbacks trigger fast `0.65–0.95s` `expo.out` tweens (`BeanModel` color/pose, `FinalCupModel` entrance, `FrameSequence` playback, and mask-reveal typography).
- **Automatic Rendering Pause**: The 3D `<Canvas>` pauses `invalidate()` automatically during sequence chapters (`03` & `04`), when scrolled into commercial sections, when `document.hidden` is true, or on `webglcontextlost`.
- **3-Tier Adaptive Quality** (`src/lib/qualityConfig.ts`): Auto-selects `high`, `medium`, or `low` based on viewport, pointer type, CPU cores, and device memory—and steps down a tier if live FPS drops below `50` for 2 seconds.

```mermaid
sequenceDiagram
    participant Scroll as Native Scroll + ScrollTrigger
    participant Dir as ScrollDirectorContext
    participant Clock as gsap.ticker
    participant R3F as PersistentCanvas (demand)
    participant Seq as FrameSequence (2D)

    Scroll->>Dir: Chapter Enter (01..05)
    Dir->>Dir: Update sceneIndex (discrete state only)
    alt Chapter 01, 02, or 05 (3D Mode)
        Dir->>R3F: GSAP expo.out tween (Bean / Cup)
        Clock->>R3F: invalidate() while visible & active
    else Chapter 03 or 04 (Sequence Mode)
        Dir->>R3F: Pause 3D invalidate()
        Dir->>Seq: Play ImageBitmap / 2D Canvas Sequence (2.8s)
    end
```

---

## Design System

| Token | Hex | Role |
| --- | --- | --- |
| **Obsidian** | `#171411` | Primary dark background & footer |
| **Deep Espresso** | `#2B1B16` | Elevated dark surfaces & café gallery |
| **Roasted Coffee** | `#6B3F2A` | Rich mid-tone accents & warm gradients |
| **Burnished Copper** | `#B77A4A` | Hairlines, active states, italic accents, focus rings |
| **Warm Cream** | `#F3EBDD` | Primary light text & menu card surface |
| **Oat Beige** | `#D8C6AC` | Secondary light text, borders, reservation band |
| **Walnut** | `#493126` | Structural dividers & warm wood tones |
| **Muted Taupe** | `#75675D` | Subtle metadata & captions |

- **Typography**: `Cormorant Garamond` (display headlines, `clamp(3.35rem, 10.2vw, 10.5rem)`, outlined numerals `01`–`05`) + `Manrope` (UI, body, uppercase `11px` labels with `0.24em` tracking).

---

## Project Structure

```text
src/
├── app/
│   ├── api/reservations/route.ts   # POST/GET reservation endpoint (PostgreSQL-ready interface)
│   ├── globals.css                 # Design tokens, safe areas, outlined numerals, snap stages
│   ├── layout.tsx                  # Fonts, Open Graph, CafeOrCoffeeShop JSON-LD
│   └── page.tsx                    # Entry point
├── components/
│   ├── ExperienceShell.tsx         # Root orchestrator + dynamic imports
│   ├── fallback/StaticFallbackView.tsx
│   ├── media/FrameSequence.tsx     # Progressive ImageBitmap + procedural 2D fallback
│   ├── overlays/AtmosphereOverlays.tsx
│   ├── sections/                   # StoryStageFilm, SignatureMenu, TheCafe, Reservation, Footer
│   ├── three/
│   │   ├── PersistentCanvas.tsx    # 2-model R3F Canvas + IBL + SMAA + Bloom + Vignette
│   │   ├── DevStatsOverlay.tsx     # Dev / ?stats=1 live FPS, P95, draw calls, memory HUD
│   │   ├── models/                 # BeanModel.tsx, FinalCupModel.tsx
│   │   ├── shaders/                # cremaShader.ts (pre-baked Rosetta + crema), steamShader.ts
│   │   └── procedural*.ts          # Procedural geometry & textures (anisotropy up to 16)
│   └── ui/                         # Header, CinematicLoader, ScrollProgressIndicator, CustomCursor, etc.
├── context/ScrollDirectorContext.tsx
└── lib/
    ├── chapters.ts                 # 5-chapter registry
    ├── menuData.ts                 # Sample [PLACEHOLDER] menu items
    └── qualityConfig.ts            # Single source of truth for High/Medium/Low tiers
scripts/
└── generate-placeholder-sequences.mjs
```

---

## Replacing `[PLACEHOLDER]` Assets & Production Setup

1. **Optional 3D GLBs**: Supply `public/models/bean.glb` and `public/models/final-cup.glb` (`< 1.5 MB` Draco/Meshopt).
2. **Pre-Rendered Sequences**: Run `node scripts/generate-placeholder-sequences.mjs` to scaffold directories, then place `frame-0001.webp`–`frame-0090.webp` under:
   - `public/sequences/grind-extract/{1080p,720p}/`
   - `public/sequences/latte-art/{1080p,720p}/`
3. **Copy & Business Details**: Replace `[PLACEHOLDER]` entries in `src/lib/menuData.ts`, `src/components/sections/TheCafeSection.tsx`, `src/components/sections/ReservationSection.tsx`, `src/components/sections/Footer.tsx`, and `src/app/layout.tsx`.
4. **Database**: Swap `inMemoryRepository` in `src/app/api/reservations/route.ts` with PostgreSQL (Prisma/Drizzle/`pg`).

---

## Local Development & Deployment

```bash
# Install dependencies
npm install

# Run development server (includes bottom-left DevStatsOverlay)
npm run dev

# Verify lint, types, and production build
npm run lint
npx tsc --noEmit
npm run build
```

Deploy directly to **Vercel** (Next.js App Router preset); append `?stats=1` to any URL to inspect live rendering telemetry.
