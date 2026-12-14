# Project Plan — Beyond Experience

> Concept demonstration. A personal initiative, not an official company product or website.

## Goal

A cinematic, scroll-driven 3D website that tells one continuous story: a single ATM → its internal modules → a connected city of terminals → the supervision control center → AI-assisted operations (shown as a proposal) → solutions → closing.

Creative line: **Beyond Banking. Beyond Limits.**

## Constraints

- Frontend only. No backend, no connection to company systems, no real customer data.
- Every figure on screen is simulated and labelled that way. The site invents no company statistics, clients, addresses or contacts.
- AI capabilities are labelled "proposed capability", never presented as existing products.
- The original logo is used as supplied. It is never recoloured or redrawn.
- No public deployment without the owner's approval (`noindex` is set in `index.html`).

## Architecture

| Layer | Choice |
| --- | --- |
| Build | Vite 8, TypeScript 7, React 19 |
| 3D | three 0.187, React Three Fiber 9, Drei 10 |
| Motion | GSAP 3 + ScrollTrigger, Lenis smooth scroll (driven by the GSAP ticker) |
| Styling | Tailwind CSS 4 (`@theme` tokens in `src/styles/global.css`) |
| Fonts | Space Grotesk / Inter, self-hosted via Fontsource |
| Assets | Blender 5.3 Python (bpy) scripts → GLB |

**One WebGL context.** `SceneCanvas` is a single fixed canvas behind the DOM. Each scene is a Drei `<View>` that follows a DOM element, so the 3D content scrolls with the page without opening a new GL context per section. Scenes that are off screen skip their per-frame work (`scrollState.visible`).

**Scroll → 3D bridge.** ScrollTrigger writes progress values into a mutable `scrollState` object (`src/animations/scrollState.ts`). Scenes read it in `useFrame`, so scrolling never causes React re-renders.

**Code splitting.** The page shell (navigation, text, monitoring console) loads first. three.js and each scene load lazily. Without WebGL the page still works with illustrated fallbacks (test with `?nowebgl`).

## Folder map

```
src/
  animations/   gsap setup, Lenis, scrollState, ScrollTrigger helpers
  components/   layout/ navigation/ ui/ three/ (canvas, views, shared 3D pieces)
  config/       brand, model paths, navigation map
  data/         simulation store, city layout (shared with Blender)
  hooks/        media queries, WebGL detection, reveals, active section
  i18n/         en.ts, fr.ts, provider
  scenes/       HeroScene, ATMScene, BankingCityScene, ControlRoomScene, AIScene
  sections/     Introduction, Hero, ProductExperience, BankingEcosystem,
                ControlCenter, Intelligence, Solutions, About, Closing
  styles/       global.css (design tokens)
  utils/        math, formatting
blender/        generator scripts, source/*.blend, previews/*.png
public/models/  exported GLB files
scripts/        check-assets.mjs
docs/           this documentation
```

## Phases

| Phase | Scope | Status |
| --- | --- | --- |
| 1 | Workspace check, brand, design system, global styles, navigation | Done |
| 2 | Blender scripts, ATM model, exports, hero scene | Done |
| 3 | Pinned ATM story, exploded view, hotspots | Done |
| 4 | Banking city, data flows, terminal selection | Done |
| 5 | Control room, simulated monitoring console | Done |
| 6 | AI scene, solutions, closing | Done |
| 7 | FR/EN, responsive, accessibility, performance | Done (see status for limits) |
| 8 | QA, production build, documentation | Done |

The current state and open items are in [IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md).
