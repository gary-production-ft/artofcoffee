# THE ART OF COFFEE

> **From bean to bliss — a world within every cup.**

An editorial, sensory 3D café web experience built with **Next.js (App Router)**, **TypeScript**, **React Three Fiber**, **GSAP + ScrollTrigger**, **Lenis**, **Framer Motion**, and **Tailwind CSS**.

---

## Architecture Overview

The experience uses a **single persistent `<Canvas>`** (`frameloop="demand"`) driven by **one unified `gsap.ticker` clock** (Lenis + ScrollTrigger + R3F + Desktop Cursor), mounting only the active 3D scene ±1 (`Scenes 01–08`) with instanced geometry, pre-baked Latte Art shaders, `SMAA`, and automatic off-screen pausing.

```mermaid
flowchart TB
    subgraph Client["ExperienceShell (Client Root)"]
        SD["ScrollDirectorContext\n(Lenis + GSAP Ticker + Zero-Rerender Refs)"]
        QC["qualityConfig.ts\n(High / Medium / Low + Live FPS Step-Down)"]
        LDR["CinematicLoader\n(Editorial Poster + Shader Warm-Up)"]
        HDR["Header + Mobile Drawer + Sticky Reserve CTA"]
    end

    subgraph ThreeD["PersistentCanvas (R3F frameloop='demand')"]
        PP["EffectComposer (multisampling=0)\nSMAA + Highlight Bloom + Vignette"]
        S01["01 Awakening\n(Instanced Beans + Dust)"]
        S02["02 Origin\n(Waxy Cherry + Branch)"]
        S03["03 Selection\n(Opening Cherry + Instanced Beans)"]
        S04["04 Roasting\n(Drum + Instanced Tumbling Beans)"]
        S05["05 Grinding\n(Instanced Burrs + Grounds)"]
        S06["06 Extraction\n(Cup + Tiger-Stripe Crema Shader)"]
        S07["07 Milk & Latte Art\n(Pre-Baked Flow-and-Fold Rosetta)"]
        S08["08 The Final Cup\n(Two Cups + Walnut + Steam)"]
    end

    subgraph Commercial["Commercial Sections (Lazy-Loaded + content-visibility)"]
        MENU["SignatureMenuSection\n(Category Filter + Swipeable Mobile Cards)"]
        CAFE["TheCafeSection\n(Gallery + Hours + Address + Map)"]
        RES["ReservationSection\n(Form + Validation + Confirmation)"]
        API["POST /api/reservations\n(Repository Pattern -> PostgreSQL Ready)"]
        FTR["Footer\n(Obsidian Ground + Legal Notice)"]
    end

    SD --> ThreeD
    QC --> ThreeD
    S01 & S02 & S03 & S04 & S05 & S06 & S07 & S08 --> PP
    RES --> API
```

---

## User Flow

```mermaid
flowchart LR
    Start([User Opens Site]) --> Check{"WebGL Supported &\nMotion Allowed?"}
    Check -- No --> Static["StaticFallbackView\n(8 Static Editorial Frames)"]
    Check -- Yes --> Loader["CinematicLoader\n(Immediate Poster + Shader Compile)"]
    Loader --> Story["8-Scene 3D Scroll Film\n01 Awakening -> 08 The Final Cup"]
    Static --> Menu
    Story --> Menu["Signature Menu\nFilter & Swipeable Cards"]
    Menu --> Cafe["The Café\nGallery, Hours & Map"]
    Cafe --> Reserve["Visit / Reserve\nBooking Form -> /api/reservations"]
    Reserve --> Footer["Footer"]
```

---

## Smoothness & Sharpness Pipeline

- **One Shared Clock (`gsap.ticker`)**: Drives Lenis smooth scroll, `ScrollTrigger.update`, R3F `invalidate()`, and desktop `CustomCursor` with `lagSmoothing(0)`.
- **Zero React Re-renders on Scroll**: `progressRef` and `storyProgressRef` update silently; UI progress bars and hero opacity fade via direct DOM ref subscribers (`subscribeProgress`).
- **Instanced Geometry & Pre-Baked Shaders**: Secondary beans (`01`, `03`), roasting drum beans (`04`), and grinder burrs/beans (`05`) use `InstancedMesh` with pre-allocated `Object3D` transforms; Latte Art (`07`–`08`) samples a pre-baked `CanvasTexture` with `anisotropy` up to `16`.
- **Sharpness**: `SMAA` + `ACESFilmicToneMapping` + highlight-only `Bloom` + `Vignette` at `multisampling={0}` (no heavy per-frame Bokeh DOF pass).
- **3-Tier Adaptive Quality** (`src/lib/qualityConfig.ts`): Auto-selects `high`, `medium`, or `low` and steps down smoothly if FPS drops below `50` for 2s.

---

## Local Development & Deployment

```bash
npm install
npm run dev      # Includes bottom-left DevStatsOverlay (FPS, P95, Draw Calls, Tris)
npm run lint
npx tsc --noEmit
npm run build
```

Deploy directly to **Vercel** (Next.js App Router); append `?stats=1` to any URL to inspect live rendering telemetry.
