# Implementation Status

Last updated: 2026-12-11

## Summary

All eight sections, the navigation, FR/EN, the five Blender-generated models and the simulated monitoring console are built. The production build passes. The brand name and logo are configured locally (see below).

## Feature checklist

| Area | Status | Notes |
| --- | --- | --- |
| Navigation (anchors, active state, mobile menu, progress bar, FR/EN) | Done | Technology stays active across the ATM, ecosystem and control sections |
| Intro animation, skip, reduced motion | Done | |
| Hero with real 3D ATM, parallax, float, ribbons, shadow | Done | |
| Pinned ATM story (6 chapters), exploded view, 8 hotspots, part dialog | Done | |
| Banking city, 8 selectable terminals, data flows, list alternative | Done | |
| Control room fly-through, live video wall and monitors | Done | |
| Monitoring console (KPIs, filters, table, alerts, simulate, pause) | Done | Seeded simulation, no backend |
| AI scene, 6 interactive use cases labelled "proposed" | Done | |
| Solutions (5 areas, animated SVG visuals) | Done | |
| Closing ribbons, CTAs, demonstration contact form, footer | Done | The form sends nothing |
| Blender scripts + 5 GLBs + .blend sources + previews | Done | `npm.cmd run check:assets` passes |
| WebGL-unavailable mode | Done | Illustrated fallbacks, test with `?nowebgl` |
| French translation | Done | Complete dictionary, typed against English |
| Brand name and logo | Configured per machine | See below |

## Brand configuration

The repository is brand-neutral. The name and logo come from `VITE_BRAND_NAME` and `VITE_BRAND_LOGO` in `.env.local`, and the logo file lives in `public/branding/`. Neither is committed. Without a logo file the site shows a text wordmark, and the ATM screen and topper plate show text only. Once a logo is set, it appears automatically in the nav, intro, closing, footer, ATM screen and ATM topper.

The ribbon shapes are interpretations of "two curves" from the brief. They should be checked against the real logo.

## Verification performed

| Check | Result |
| --- | --- |
| `npm.cmd run build` (tsc -b + vite build) | Passes |
| `npm.cmd run lint` (oxlint) | Exit 0. It warns about the imperative mutation of three.js objects inside `useMemo`/`useFrame`, which is the normal React Three Fiber pattern |
| `npm.cmd run check:assets` | 5/5 GLBs valid |
| Headless Chrome, 1440×900, every section | Renders correctly; no page errors, no failed requests |
| Headless Chrome, 390×844 (mobile) | Hero, story, ecosystem, console, closing checked; layout fixes applied |
| FR switch | `<html lang="fr">`, all visible text translated |
| Reduced motion | Intro shortens, page usable |
| Contact form | Validation messages shown on empty submit, demo notice shown |
| `?nowebgl` | No canvas created, fallbacks shown, no errors |

Bundle: the main chunk is about 458 KB (151 KB gzip) and does not include three.js. three/R3F/Drei load lazily (~921 KB, 244 KB gzip), and each scene is a separate small chunk.

## Not verified / limits

- **Performance on real hardware was not measured.** The automated checks used software rendering (SwiftShader), whose frame rate says nothing about a real GPU. Check on the target laptop: Chrome DevTools → Performance, scroll the whole page, and watch for frames over 16 ms. The canvas already lowers resolution through `PerformanceMonitor` and caps DPR by device tier.
- Safari / iOS and Firefox were not tested.
- Touch interaction was tested only through emulation.
- The models are stylised, not photorealistic (see 3D_ASSETS.md).
- The internal ATM layout is conceptual.

## Possible next steps

1. Configure the logo and check the palette against it.
2. Test on the presentation laptop and projector.
3. Optional: baked AO and normal maps for more realism; Draco/meshopt compression for the city GLB (1.4 MB).
4. Replace the demo contact form with real contact details once they are approved.
